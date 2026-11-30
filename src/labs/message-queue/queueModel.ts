/**
 * Pure model of a work queue: producers publish jobs, a queue holds them, and
 * a pool of consumers takes one job at a time, processes it and acknowledges
 * it. Kept free of React so it can be unit-tested and reasoned about directly.
 *
 * Simplified on purpose:
 * - A failed job goes straight back to the head of the queue to be retried.
 *   Real systems often wait (a retry delay or backoff) before retrying.
 * - Every delivery starts a visibility timeout, like Amazon SQS. The queue does
 *   not know when a consumer crashes; it only notices that no acknowledgement
 *   arrived before the timeout ran out, and then makes the job available again.
 *   Every delivery counts as an attempt; after `maxAttempts` failed attempts
 *   the job is dead-lettered.
 * - The queue has a maximum length. When it is full, new jobs are rejected and
 *   the producer has to deal with it (backpressure).
 */

export interface Job {
  id: number;
  /** Sim time (ms) the job was first published. */
  publishedAt: number;
  /** How many times the job has been delivered to a consumer. */
  attempts: number;
  /** True once the job came back after a consumer crashed holding it. */
  redelivered: boolean;
  /** Sim time the job (re)entered the queue. A consumer cannot start it earlier. */
  availableAt: number;
}

export interface Consumer {
  alive: boolean;
  job: Job | null;
  startedAt: number;
  finishAt: number;
  /** Sim time of the most recent failed job, so the view can flash it. */
  lastFailureAt: number | null;
}

/** A delivered but unacknowledged job whose consumer crashed. */
export interface InvisibleJob {
  job: Job;
  visibleAt: number;
  /** Index of the consumer that was holding it. */
  consumer: number;
}

export interface QueueConfig {
  /** Jobs per second the producers publish (before any spike). */
  publishRate: number;
  /** Average time one consumer spends on one job. */
  jobMs: number;
  /** Probability (0..1) that one processing attempt fails. */
  failureRate: number;
  /** Total attempts before a job is moved to the dead-letter queue. */
  maxAttempts: number;
}

export interface StepEvents {
  published: number;
  rejected: number;
  /** Consumer index for every delivery made during the step. */
  deliveries: number[];
  failures: number;
  deadLettered: number;
  redelivered: number;
}

export interface WindowMetrics {
  /** Jobs accepted into the queue per second (smoothed). */
  publishRate: number;
  /** Jobs completed and acknowledged per second (smoothed). */
  processRate: number;
  depth: number;
}

export type MissionId = 'backlog' | 'drain' | 'spike' | 'dlq' | 'crash';

export const MISSION_IDS: readonly MissionId[] = ['backlog', 'drain', 'spike', 'dlq', 'crash'];

export const MAX_CONSUMERS = 6;
export const MAX_DEPTH = 1000;
export const VISIBILITY_TIMEOUT_MS = 4000;
export const SPIKE_MULTIPLIER = 4;
export const SPIKE_MS = 5000;
export const WINDOW_MS = 500;
/** Backlog size that counts as "a backlog" for the missions. */
export const BACKLOG_TARGET = 100;
/** A spike must build at least this much backlog to count as absorbed. */
export const SPIKE_MIN_PEAK = 20;

function createConsumer(): Consumer {
  return { alive: true, job: null, startedAt: 0, finishAt: 0, lastFailureAt: null };
}

export class QueueSim {
  now = 0;
  /** Waiting jobs; index 0 is the head (delivered next). */
  queue: Job[] = [];
  consumers: Consumer[];
  invisible: InvisibleJob[] = [];
  /** Most recent dead-lettered jobs, newest first (capped for display). */
  deadLetters: Job[] = [];

  publishedTotal = 0;
  rejectedTotal = 0;
  completedTotal = 0;
  deadLetteredTotal = 0;
  redeliveredTotal = 0;

  spikeUntil = 0;
  lastDeadLetterAt: number | null = null;
  lastCrash: { consumer: number; jobId: number | null; at: number } | null = null;
  lastRejectAt: number | null = null;
  lastFailureAt: number | null = null;

  readonly missions = new Set<MissionId>();

  private nextId = 1;
  private arrivals = 0;
  private rr = 0;
  private random: () => number;
  private windowElapsed = 0;
  private windowPublished = 0;
  private windowCompleted = 0;
  private smoothedPublish = 0;
  private smoothedProcess = 0;
  /** Drain mission: smallest number of live consumers while the backlog was 100+. */
  private backlogConsumers: number | null = null;
  private spikeEpisode: { peak: number; deadLettered: number; rejected: number } | null = null;

  constructor(consumerCount: number, random: () => number) {
    this.consumers = Array.from({ length: consumerCount }, createConsumer);
    this.random = random;
  }

  get depth(): number {
    return this.queue.length;
  }

  get inFlight(): number {
    return this.consumers.reduce((n, c) => n + (c.job ? 1 : 0), 0);
  }

  get aliveConsumers(): number {
    return this.consumers.filter((c) => c.alive).length;
  }

  get spikeActive(): boolean {
    return this.now < this.spikeUntil;
  }

  get spikeRemainingMs(): number {
    return Math.max(0, this.spikeUntil - this.now);
  }

  /** Age of the oldest waiting job in ms (0 when the queue is empty). */
  get oldestAgeMs(): number {
    let oldest = Infinity;
    for (const job of this.queue) if (job.publishedAt < oldest) oldest = job.publishedAt;
    return oldest === Infinity ? 0 : this.now - oldest;
  }

  /** The rate producers are trying to publish at right now, including a spike. */
  targetRate(config: QueueConfig): number {
    return config.publishRate * (this.spikeActive ? SPIKE_MULTIPLIER : 1);
  }

  /** Processing attempts per second the live consumers can make. */
  capacity(config: QueueConfig): number {
    return (this.aliveConsumers * 1000) / config.jobMs;
  }

  /**
   * Jobs per second the live consumers can clear from the queue (acknowledged
   * or dead-lettered), counting the extra attempts that retries cost.
   */
  throughput(config: QueueConfig): number {
    return this.capacity(config) / expectedAttempts(config);
  }

  /** Advance the simulation by dt milliseconds. */
  step(dtMs: number, config: QueueConfig): { events: StepEvents; metrics: WindowMetrics | null } {
    const start = this.now;
    this.now += dtMs;
    const events: StepEvents = { published: 0, rejected: 0, deliveries: [], failures: 0, deadLettered: 0, redelivered: 0 };

    // 1. Jobs held by crashed consumers become visible again once their timeout expires.
    if (this.invisible.length > 0) {
      const expired = this.invisible.filter((m) => m.visibleAt <= this.now);
      this.invisible = this.invisible.filter((m) => m.visibleAt > this.now);
      for (const m of expired.reverse()) {
        m.job.redelivered = true;
        m.job.availableAt = m.visibleAt;
        this.redeliveredTotal++;
        events.redelivered++;
        if (m.job.attempts >= config.maxAttempts) this.deadLetter(m.job, events);
        else this.queue.unshift(m.job);
      }
    }

    // 2. Producers publish.
    this.arrivals += (this.targetRate(config) * dtMs) / 1000;
    while (this.arrivals >= 1) {
      this.arrivals -= 1;
      if (this.queue.length >= MAX_DEPTH) {
        this.rejectedTotal++;
        this.lastRejectAt = this.now;
        events.rejected++;
        continue;
      }
      this.queue.push({ id: this.nextId++, publishedAt: this.now, attempts: 0, redelivered: false, availableAt: this.now });
      this.publishedTotal++;
      this.windowPublished++;
      events.published++;
    }

    // 3. Consumers finish jobs and take new ones. Rotate who goes first so work is shared.
    const count = this.consumers.length;
    if (count > 0) this.rr = (this.rr + 1) % count;
    for (let k = 0; k < count; k++) {
      const index = (this.rr + k) % count;
      const c = this.consumers[index]!;
      if (!c.alive) continue;
      let cursor = start;
      for (let guard = 0; guard < 1000; guard++) {
        if (c.job) {
          if (c.finishAt > this.now) break;
          cursor = c.finishAt;
          this.finish(c, config, events);
        }
        const next = this.queue.shift();
        if (!next) break;
        // An idle consumer cannot start a job before the job reached the queue.
        cursor = Math.max(cursor, next.availableAt);
        next.attempts++;
        c.job = next;
        c.startedAt = cursor;
        c.finishAt = cursor + config.jobMs * (0.7 + 0.6 * this.random());
        events.deliveries.push(index);
      }
    }

    this.updateMissions();

    this.windowElapsed += dtMs;
    if (this.windowElapsed < WINDOW_MS) return { events, metrics: null };
    return { events, metrics: this.closeWindow() };
  }

  private finish(c: Consumer, config: QueueConfig, events: StepEvents): void {
    const job = c.job!;
    c.job = null;
    if (this.random() < config.failureRate) {
      events.failures++;
      c.lastFailureAt = c.finishAt;
      this.lastFailureAt = c.finishAt;
      job.availableAt = c.finishAt;
      if (job.attempts >= config.maxAttempts) this.deadLetter(job, events);
      else this.queue.unshift(job);
      return;
    }
    this.completedTotal++;
    this.windowCompleted++;
    if (job.redelivered) this.missions.add('crash');
  }

  private deadLetter(job: Job, events: StepEvents): void {
    this.deadLetteredTotal++;
    this.lastDeadLetterAt = this.now;
    this.deadLetters = [job, ...this.deadLetters].slice(0, 20);
    events.deadLettered++;
  }

  private closeWindow(): WindowMetrics {
    const seconds = this.windowElapsed / 1000;
    const publish = this.windowPublished / seconds;
    const process = this.windowCompleted / seconds;
    this.smoothedPublish += (publish - this.smoothedPublish) * 0.5;
    this.smoothedProcess += (process - this.smoothedProcess) * 0.5;
    this.windowElapsed = 0;
    this.windowPublished = 0;
    this.windowCompleted = 0;
    return { publishRate: this.smoothedPublish, processRate: this.smoothedProcess, depth: this.depth };
  }

  private updateMissions(): void {
    const depth = this.depth;
    const alive = this.aliveConsumers;

    if (depth >= BACKLOG_TARGET) {
      this.missions.add('backlog');
      this.backlogConsumers = this.backlogConsumers === null ? alive : Math.min(this.backlogConsumers, alive);
    }
    if (depth === 0 && this.backlogConsumers !== null) {
      if (alive > this.backlogConsumers) this.missions.add('drain');
      this.backlogConsumers = null;
    }

    if (this.deadLetteredTotal > 0) this.missions.add('dlq');

    const episode = this.spikeEpisode;
    if (episode) {
      episode.peak = Math.max(episode.peak, depth);
      if (!this.spikeActive && depth === 0) {
        const clean = episode.deadLettered === this.deadLetteredTotal && episode.rejected === this.rejectedTotal;
        if (clean && episode.peak >= SPIKE_MIN_PEAK) this.missions.add('spike');
        this.spikeEpisode = null;
      }
    }
  }

  /** Producers publish SPIKE_MULTIPLIER times faster for SPIKE_MS. */
  triggerSpike(): void {
    if (this.spikeActive) return;
    this.spikeUntil = this.now + SPIKE_MS;
    this.spikeEpisode = { peak: this.depth, deadLettered: this.deadLetteredTotal, rejected: this.rejectedTotal };
  }

  addConsumer(): void {
    if (this.consumers.length >= MAX_CONSUMERS) return;
    this.consumers.push(createConsumer());
  }

  /**
   * Stops the last consumer gracefully: a job it was holding is handed back
   * to the head of the queue and does not count as a failed attempt.
   */
  removeConsumer(): void {
    const c = this.consumers.pop();
    if (c?.job) {
      c.job.attempts--;
      c.job.availableAt = this.now;
      this.queue.unshift(c.job);
    }
  }

  /**
   * Crash a live consumer, or restart a crashed one. A crash loses the job in
   * memory without an acknowledgement. The queue cannot tell: the job simply
   * stays invisible until the visibility timeout that started when it was
   * delivered runs out, and is then offered to another consumer.
   */
  toggleConsumer(index: number): void {
    const c = this.consumers[index];
    if (!c) return;
    if (!c.alive) {
      c.alive = true;
      return;
    }
    c.alive = false;
    this.lastCrash = { consumer: index, jobId: c.job?.id ?? null, at: this.now };
    if (c.job) {
      this.invisible.push({ job: c.job, visibleAt: c.startedAt + VISIBILITY_TIMEOUT_MS, consumer: index });
      c.job = null;
    }
  }
}

/**
 * Average deliveries one job needs before it is acknowledged or dead-lettered:
 * 1 + f + f² + … + f^(maxAttempts − 1), where f is the failure rate.
 */
export function expectedAttempts(config: QueueConfig): number {
  const f = Math.min(Math.max(config.failureRate, 0), 1);
  let total = 0;
  for (let i = 0; i < config.maxAttempts; i++) total += f ** i;
  return Math.max(1, total);
}

export interface Narration {
  text: string;
  tone: 'neutral' | 'ok' | 'warn' | 'error';
}

const RECENT_MS = 2500;

function fmt(n: number): string {
  return String(Math.round(n));
}

/** One or two plain sentences explaining what the simulation is doing right now. */
export function describeQueue(sim: QueueSim, config: QueueConfig): Narration {
  const target = sim.targetRate(config);
  const capacity = sim.throughput(config);
  const retries = config.failureRate > 0 ? ', counting retries' : '';
  const depth = sim.depth;
  const recent = (at: number | null) => at !== null && sim.now - at < RECENT_MS;

  if (sim.invisible.length > 0) {
    const m = sim.invisible[0]!;
    const left = Math.max(0, (m.visibleAt - sim.now) / 1000).toFixed(1);
    return {
      text: `Consumer ${m.consumer + 1} crashed before acknowledging job #${m.job.id}. The queue keeps that job invisible until its visibility timeout runs out (${left} s left), then delivers it again.`,
      tone: 'warn',
    };
  }
  const crash = sim.lastCrash;
  if (crash && crash.jobId === null && recent(crash.at) && sim.consumers[crash.consumer]?.alive === false) {
    return {
      text: `Consumer ${crash.consumer + 1} crashed while it was idle, so no job was lost. Click it again to restart it, or crash a busy one to see a redelivery.`,
      tone: 'warn',
    };
  }
  if (recent(sim.lastDeadLetterAt) && sim.deadLetters[0]) {
    const job = sim.deadLetters[0];
    return {
      text: `Job #${job.id} failed on ${job.attempts === 1 ? 'its only attempt' : `all ${job.attempts} attempts`}, so the queue moved it to the dead-letter queue instead of retrying it forever. A person or a tool can inspect it later.`,
      tone: 'error',
    };
  }
  if (recent(sim.lastRejectAt)) {
    return {
      text: `The queue is full (${MAX_DEPTH} jobs), so new jobs are being rejected. Producers must slow down, retry later or drop work. This push back is called backpressure.`,
      tone: 'error',
    };
  }
  if (sim.consumers.length === 0 || sim.aliveConsumers === 0) {
    return {
      text:
        depth > 0
          ? `No consumers are running, but producers keep publishing and the queue holds every job (${depth} waiting). Start consumers and the work gets done.`
          : 'No consumers are running. Producers can still publish: the queue will hold the jobs until a consumer starts.',
      tone: 'warn',
    };
  }
  if (sim.spikeActive) {
    return {
      text: `Traffic spike: producers are publishing ${fmt(target)} jobs/s, ${SPIKE_MULTIPLIER} times the normal rate. The queue absorbs the burst, so producers never wait for consumers.`,
      tone: 'warn',
    };
  }
  if (target > capacity * 1.05) {
    return {
      text: `Producers add ${fmt(target)} jobs/s but consumers can clear only about ${fmt(capacity)}/s${retries}: the backlog grows by about ${fmt(target - capacity)} every second. Add consumers or speed them up.`,
      tone: depth >= BACKLOG_TARGET ? 'error' : 'warn',
    };
  }
  if (depth > 10) {
    const net = capacity - target;
    const seconds = net > 0 ? Math.ceil(depth / net) : null;
    return {
      text:
        seconds !== null
          ? `Consumers can clear about ${fmt(capacity)} jobs/s${retries} and producers add ${fmt(target)}/s, so the backlog shrinks. About ${seconds} s until it is empty.`
          : `Consumers are only just keeping up, so the backlog of ${depth} jobs is not shrinking. Add a consumer to drain it.`,
      tone: 'neutral',
    };
  }
  if (recent(sim.lastFailureAt)) {
    return {
      text: `Some jobs fail and go back to the queue to be tried again. A job that fails ${config.maxAttempts} ${config.maxAttempts === 1 ? 'time' : 'times'} is moved to the dead-letter queue.`,
      tone: 'warn',
    };
  }
  if (target === 0) {
    return { text: 'Producers are idle, so the queue is empty and consumers are waiting for work.', tone: 'neutral' };
  }
  return {
    text: `Healthy: consumers can clear about ${fmt(capacity)} jobs/s${retries} and producers add ${fmt(target)}/s, so jobs barely wait in the queue.`,
    tone: 'ok',
  };
}
