import { describe, expect, it } from 'vitest';
import { createRandom } from '../kit/useSimulationClock';
import {
  BACKLOG_TARGET,
  MAX_DEPTH,
  QueueSim,
  SPIKE_MS,
  VISIBILITY_TIMEOUT_MS,
  describeQueue,
  expectedAttempts,
  type QueueConfig,
} from './queueModel';

const FRAME = 16;

const base: QueueConfig = { publishRate: 12, jobMs: 100, failureRate: 0, maxAttempts: 3 };

function run(sim: QueueSim, config: QueueConfig, ms: number): void {
  for (let t = 0; t < ms; t += FRAME) sim.step(FRAME, config);
}

/** Runs until `done` returns true, or fails after `limitMs`. */
function runUntil(sim: QueueSim, config: QueueConfig, done: () => boolean, limitMs = 120_000): void {
  for (let t = 0; t < limitMs; t += FRAME) {
    sim.step(FRAME, config);
    if (done()) return;
  }
  throw new Error('condition never became true');
}

/** Every job is somewhere: done, waiting, being processed, invisible or dead-lettered. */
function accountedFor(sim: QueueSim): number {
  return sim.completedTotal + sim.depth + sim.inFlight + sim.invisible.length + sim.deadLetteredTotal;
}

describe('QueueSim basics', () => {
  it('keeps the queue near empty when consumers are faster than producers', () => {
    const sim = new QueueSim(3, createRandom(1));
    run(sim, base, 10_000);
    expect(sim.depth).toBeLessThan(5);
    expect(sim.completedTotal).toBeGreaterThan(100);
    expect(describeQueue(sim, base).tone).toBe('ok');
  });

  it('grows the backlog by roughly publish rate minus capacity', () => {
    const sim = new QueueSim(1, createRandom(2));
    const config = { ...base, publishRate: 30 }; // one consumer finishes ~10/s
    run(sim, config, 10_000);
    expect(sim.depth).toBeGreaterThan(150);
    expect(sim.depth).toBeLessThan(250);
    expect(describeQueue(sim, config).text).toContain('backlog grows');
  });

  it('never loses a job, whatever happens', () => {
    const sim = new QueueSim(3, createRandom(3));
    const config = { ...base, publishRate: 40, failureRate: 0.3 };
    run(sim, config, 3_000);
    sim.toggleConsumer(0);
    run(sim, config, 2_000);
    sim.removeConsumer();
    run(sim, config, 6_000);
    expect(accountedFor(sim)).toBe(sim.publishedTotal);
  });

  it('holds jobs while there are no consumers and processes them later', () => {
    const sim = new QueueSim(0, createRandom(4));
    run(sim, base, 3_000);
    expect(sim.depth).toBeGreaterThan(30);
    sim.addConsumer();
    sim.addConsumer();
    sim.addConsumer();
    runUntil(sim, base, () => sim.depth === 0);
    expect(sim.completedTotal).toBeGreaterThan(30);
  });

  it('rejects new jobs once the queue is full (backpressure)', () => {
    const sim = new QueueSim(0, createRandom(5));
    run(sim, { ...base, publishRate: 100 }, 12_000);
    expect(sim.depth).toBe(MAX_DEPTH);
    expect(sim.rejectedTotal).toBeGreaterThan(0);
    expect(describeQueue(sim, base).text).toContain('backpressure');
  });

  it('retries failed jobs and dead-letters them after maxAttempts', () => {
    const sim = new QueueSim(2, createRandom(6));
    const config = { ...base, failureRate: 0.5, maxAttempts: 3 };
    runUntil(sim, config, () => sim.deadLetteredTotal > 0);
    expect(sim.deadLetters[0]!.attempts).toBe(3);
  });

  it('dead-letters on the first failure when only one attempt is allowed', () => {
    const sim = new QueueSim(2, createRandom(7));
    const config = { ...base, failureRate: 0.2, maxAttempts: 1 };
    runUntil(sim, config, () => sim.deadLetteredTotal > 0);
    expect(sim.deadLetters[0]!.attempts).toBe(1);
  });

  it('hides a crashed consumer’s job until the visibility timeout, then redelivers it', () => {
    const sim = new QueueSim(2, createRandom(8));
    runUntil(sim, base, () => sim.consumers[0]!.job !== null);
    const jobId = sim.consumers[0]!.job!.id;
    sim.toggleConsumer(0);
    expect(sim.invisible).toHaveLength(1);
    expect(describeQueue(sim, base).text).toContain('visibility timeout');

    run(sim, base, VISIBILITY_TIMEOUT_MS - 200);
    expect(sim.invisible).toHaveLength(1);
    expect(sim.queue.some((j) => j.id === jobId)).toBe(false);

    run(sim, base, 400);
    expect(sim.invisible).toHaveLength(0);
    expect(sim.redeliveredTotal).toBe(1);
  });

  it('a removed consumer hands its job back without counting a failed attempt', () => {
    const sim = new QueueSim(1, createRandom(9));
    runUntil(sim, base, () => sim.consumers[0]!.job !== null);
    const job = sim.consumers[0]!.job!;
    sim.removeConsumer();
    expect(sim.queue[0]).toBe(job);
    expect(job.attempts).toBe(0);
  });
});

describe('QueueSim rules that match real queues', () => {
  it('starts the visibility timeout at delivery, not at the crash', () => {
    const sim = new QueueSim(1, createRandom(20));
    const config = { ...base, publishRate: 0, jobMs: 500 };
    sim.queue.push({ id: 999, publishedAt: 0, attempts: 0, redelivered: false, availableAt: 0 });
    sim.step(FRAME, config);
    const consumer = sim.consumers[0]!;
    expect(consumer.job?.id).toBe(999);
    const deliveredAt = consumer.startedAt;
    sim.step(300, config); // crash about 300 ms into the job
    sim.toggleConsumer(0);
    expect(sim.invisible[0]!.visibleAt).toBe(deliveredAt + VISIBILITY_TIMEOUT_MS);
    // The queue cannot see the crash: the job reappears when the timeout that began at delivery ends.
    sim.step(deliveredAt + VISIBILITY_TIMEOUT_MS - sim.now - 1, config);
    expect(sim.invisible).toHaveLength(1);
    sim.step(2, config);
    expect(sim.invisible).toHaveLength(0);
    expect(sim.queue[0]!.id).toBe(999);
  });

  it('never starts a job before it reached the queue', () => {
    const sim = new QueueSim(3, createRandom(21));
    for (let t = 0; t < 5_000; t += FRAME) {
      const { events } = sim.step(FRAME, { ...base, failureRate: 0.3 });
      for (const index of events.deliveries) {
        const c = sim.consumers[index]!;
        if (c.job) expect(c.startedAt).toBeGreaterThanOrEqual(c.job.availableAt);
      }
    }
  });

  it('expected attempts per job follow 1 + f + … + f^(n-1)', () => {
    expect(expectedAttempts({ ...base, failureRate: 0 })).toBe(1);
    expect(expectedAttempts({ ...base, failureRate: 0.5, maxAttempts: 3 })).toBeCloseTo(1.75);
    expect(expectedAttempts({ ...base, failureRate: 0.5, maxAttempts: 1 })).toBe(1);
  });

  it('counts retries when it says whether the backlog grows', () => {
    // 6 consumers make 60 attempts/s, but at 50% failure with 3 attempts each job needs 1.75 attempts:
    // only ~34 jobs/s leave the queue, so 45 jobs/s is too many.
    const sim = new QueueSim(6, createRandom(22));
    const config = { ...base, publishRate: 45, failureRate: 0.5, maxAttempts: 3 };
    expect(sim.throughput(config)).toBeCloseTo(60 / 1.75);
    run(sim, config, 8_000);
    expect(sim.depth).toBeGreaterThan(40);
    sim.lastDeadLetterAt = null;
    sim.lastFailureAt = null;
    expect(describeQueue(sim, config).text).toContain('backlog grows');
    expect(describeQueue(sim, config).text).toContain('counting retries');
  });

  it('measured processing rate matches the throughput the narration quotes', () => {
    const sim = new QueueSim(2, createRandom(23));
    const config = { ...base, publishRate: 100, failureRate: 0.4, maxAttempts: 5 };
    run(sim, config, 2_000);
    const done0 = sim.completedTotal + sim.deadLetteredTotal;
    run(sim, config, 20_000);
    const perSecond = (sim.completedTotal + sim.deadLetteredTotal - done0) / 20;
    expect(perSecond).toBeGreaterThan(sim.throughput(config) * 0.9);
    expect(perSecond).toBeLessThan(sim.throughput(config) * 1.1);
  });
});

describe('Missions are achievable', () => {
  it('backlog: grows past 100 jobs', () => {
    const sim = new QueueSim(1, createRandom(10));
    runUntil(sim, { ...base, publishRate: 40 }, () => sim.missions.has('backlog'));
    expect(sim.depth).toBeGreaterThanOrEqual(BACKLOG_TARGET);
  });

  it('drain: adding consumers drains a backlog of 100+', () => {
    const sim = new QueueSim(1, createRandom(11));
    const config = { ...base, publishRate: 30 };
    runUntil(sim, config, () => sim.depth >= 150);
    for (let i = 0; i < 5; i++) sim.addConsumer();
    runUntil(sim, config, () => sim.missions.has('drain'));
    expect(sim.depth).toBe(0);
  });

  it('drain: does not count if the backlog empties without extra consumers', () => {
    const sim = new QueueSim(2, createRandom(12));
    run(sim, { ...base, publishRate: 60 }, 5_000);
    expect(sim.depth).toBeGreaterThanOrEqual(BACKLOG_TARGET);
    runUntil(sim, { ...base, publishRate: 0 }, () => sim.depth === 0);
    expect(sim.missions.has('drain')).toBe(false);
  });

  it('spike: the default setup absorbs a spike and drains without losing a job', () => {
    const sim = new QueueSim(3, createRandom(13));
    run(sim, base, 2_000);
    sim.triggerSpike();
    run(sim, base, SPIKE_MS);
    expect(sim.depth).toBeGreaterThan(40);
    runUntil(sim, base, () => sim.missions.has('spike'), 30_000);
    expect(sim.rejectedTotal).toBe(0);
    expect(sim.deadLetteredTotal).toBe(0);
  });

  it('spike: does not count when jobs are rejected', () => {
    const sim = new QueueSim(0, createRandom(14));
    const config = { ...base, publishRate: 100 };
    sim.triggerSpike();
    run(sim, config, SPIKE_MS);
    expect(sim.rejectedTotal).toBeGreaterThan(0);
    for (let i = 0; i < 6; i++) sim.addConsumer();
    runUntil(sim, { ...config, publishRate: 0 }, () => sim.depth === 0);
    run(sim, config, 100);
    expect(sim.missions.has('spike')).toBe(false);
  });

  it('dlq: a job reaches the dead-letter queue', () => {
    const sim = new QueueSim(3, createRandom(15));
    runUntil(sim, { ...base, failureRate: 0.4 }, () => sim.missions.has('dlq'));
  });

  it('crash: a crashed consumer’s job is redelivered and completed by another consumer', () => {
    const sim = new QueueSim(3, createRandom(16));
    runUntil(sim, base, () => sim.consumers[1]!.job !== null);
    sim.toggleConsumer(1);
    runUntil(sim, base, () => sim.missions.has('crash'), VISIBILITY_TIMEOUT_MS + 3_000);
    expect(sim.redeliveredTotal).toBe(1);
  });
});
