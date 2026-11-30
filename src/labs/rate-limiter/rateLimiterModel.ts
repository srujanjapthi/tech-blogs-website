/**
 * Rate limiter model. Pure TypeScript, no React, fully deterministic.
 *
 * Time is simulated milliseconds supplied by the caller. Every algorithm
 * enforces "at most `limit` requests per second" in its own way:
 *
 * - Token bucket: holds up to `capacity` tokens and starts full. Tokens arrive
 *   one at a time, every 1000 / limit ms (so `limit` is the refill rate). Each
 *   request takes one token; with no token left it is rejected. While the
 *   bucket is full, arriving tokens are discarded.
 * - Fixed window: a counter per 1-second window aligned to whole seconds
 *   (0–999 ms, 1000–1999 ms, …). Up to `limit` requests per window. The counter
 *   resets to zero at each boundary.
 * - Sliding log: a log of the timestamps of *accepted* requests. A request is
 *   allowed if fewer than `limit` timestamps fall in the last 1000 ms
 *   (timestamps exactly 1000 ms old have expired). Rejected requests are not logged.
 * - Sliding window counter: counts accepted requests in the current and the
 *   previous aligned window and estimates the last second as
 *   `current + previous × (1 − elapsed fraction of current window)`.
 *   A request is allowed only if `estimate + 1 <= limit`.
 */

export type Algorithm = 'token-bucket' | 'fixed-window' | 'sliding-log' | 'sliding-counter';

export const WINDOW_MS = 1000;
/** Small tolerance so floating point drift never flips a decision made exactly on a boundary. */
const EPS = 1e-6;

export interface LimiterSettings {
  algorithm: Algorithm;
  /** Requests per second. For the token bucket this is the refill rate. */
  limit: number;
  /** Token bucket only: the most tokens it can hold (the largest burst). */
  capacity: number;
}

export interface Decision {
  allowed: boolean;
  /** One plain sentence explaining the decision. */
  reason: string;
  /** For rejections: how long until a request would be allowed (what a `Retry-After` would say). */
  retryAfterMs: number | null;
}

export type LimiterView =
  | { algorithm: 'token-bucket'; tokens: number; capacity: number; intervalMs: number; nextTokenInMs: number | null; nextTokenProgress: number }
  | { algorithm: 'fixed-window'; count: number; limit: number; windowIndex: number; msRemaining: number }
  | { algorithm: 'sliding-log'; log: readonly number[]; limit: number; now: number }
  | { algorithm: 'sliding-counter'; previous: number; current: number; elapsedFraction: number; estimate: number; limit: number };

export interface Limiter {
  decide(now: number): Decision;
  view(now: number): LimiterView;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const ms = (value: number) => `${Math.max(0, Math.ceil(value - EPS))} ms`;

export class TokenBucket implements Limiter {
  tokens: number;
  private lastRefillAt: number;
  readonly intervalMs: number;

  constructor(
    readonly capacity: number,
    readonly refillPerSecond: number,
    now = 0,
  ) {
    this.tokens = capacity;
    this.lastRefillAt = now;
    this.intervalMs = WINDOW_MS / refillPerSecond;
  }

  private refill(now: number): void {
    if (this.tokens >= this.capacity) {
      this.lastRefillAt = now;
      return;
    }
    const arrived = Math.floor((now - this.lastRefillAt + EPS) / this.intervalMs);
    if (arrived <= 0) return;
    this.tokens = Math.min(this.capacity, this.tokens + arrived);
    this.lastRefillAt += arrived * this.intervalMs;
    if (this.tokens >= this.capacity) this.lastRefillAt = now;
  }

  nextTokenIn(now: number): number | null {
    this.refill(now);
    if (this.tokens >= this.capacity) return null;
    return Math.max(0, this.lastRefillAt + this.intervalMs - now);
  }

  decide(now: number): Decision {
    this.refill(now);
    const every = `one every ${ms(this.intervalMs)}`;
    if (this.tokens >= 1) {
      this.tokens -= 1;
      return { allowed: true, reason: `Allowed: the request took a token, ${this.tokens} of ${this.capacity} left. Tokens refill at ${this.refillPerSecond} per second (${every}).`, retryAfterMs: null };
    }
    const wait = this.nextTokenIn(now) ?? 0;
    return {
      allowed: false,
      reason: `Rejected with 429: the bucket is empty. A new token arrives every ${ms(this.intervalMs)}; the next one is due in ${ms(wait)}.`,
      retryAfterMs: Math.ceil(wait - EPS),
    };
  }

  view(now: number): LimiterView {
    const next = this.nextTokenIn(now);
    return {
      algorithm: 'token-bucket',
      tokens: this.tokens,
      capacity: this.capacity,
      intervalMs: this.intervalMs,
      nextTokenInMs: next,
      nextTokenProgress: next === null ? 0 : 1 - next / this.intervalMs,
    };
  }
}

function windowStartOf(now: number): number {
  return Math.floor((now + EPS) / WINDOW_MS) * WINDOW_MS;
}

export class FixedWindow implements Limiter {
  count = 0;
  private windowStart = 0;

  constructor(readonly limit: number) {}

  private roll(now: number): void {
    const start = windowStartOf(now);
    if (start !== this.windowStart) {
      this.windowStart = start;
      this.count = 0;
    }
  }

  decide(now: number): Decision {
    this.roll(now);
    const remaining = this.windowStart + WINDOW_MS - now;
    if (this.count < this.limit) {
      this.count += 1;
      return { allowed: true, reason: `Allowed: ${this.count} of ${this.limit} requests used in this window. The counter resets in ${ms(remaining)}.`, retryAfterMs: null };
    }
    return {
      allowed: false,
      reason: `Rejected with 429: this window has already used all ${this.limit} requests. The counter resets to zero in ${ms(remaining)}.`,
      retryAfterMs: Math.ceil(remaining - EPS),
    };
  }

  view(now: number): LimiterView {
    this.roll(now);
    return { algorithm: 'fixed-window', count: this.count, limit: this.limit, windowIndex: this.windowStart / WINDOW_MS, msRemaining: this.windowStart + WINDOW_MS - now };
  }
}

export class SlidingLog implements Limiter {
  log: number[] = [];

  constructor(readonly limit: number) {}

  private prune(now: number): void {
    while (this.log.length > 0 && this.log[0]! <= now - WINDOW_MS + EPS) this.log.shift();
  }

  decide(now: number): Decision {
    this.prune(now);
    if (this.log.length < this.limit) {
      this.log.push(now);
      return { allowed: true, reason: `Allowed: the log now holds ${this.log.length} of ${this.limit} timestamps from the last second.`, retryAfterMs: null };
    }
    const wait = this.log[0]! + WINDOW_MS - now;
    return {
      allowed: false,
      reason: `Rejected with 429: ${plural(this.limit, 'request')} already logged in the last second. The oldest one drops out in ${ms(wait)}. Rejected requests are not logged.`,
      retryAfterMs: Math.ceil(wait - EPS),
    };
  }

  view(now: number): LimiterView {
    this.prune(now);
    return { algorithm: 'sliding-log', log: [...this.log], limit: this.limit, now };
  }
}

export class SlidingCounter implements Limiter {
  previous = 0;
  current = 0;
  private windowStart = 0;

  constructor(readonly limit: number) {}

  private roll(now: number): void {
    const start = windowStartOf(now);
    if (start === this.windowStart) return;
    this.previous = start === this.windowStart + WINDOW_MS ? this.current : 0;
    this.current = 0;
    this.windowStart = start;
  }

  private fraction(now: number): number {
    return Math.min(1, Math.max(0, (now - this.windowStart) / WINDOW_MS));
  }

  estimate(now: number): number {
    this.roll(now);
    return this.current + this.previous * (1 - this.fraction(now));
  }

  decide(now: number): Decision {
    const estimate = this.estimate(now);
    const weight = 1 - this.fraction(now);
    const sum = `${this.current} + ${this.previous} × ${weight.toFixed(2)} = ${round1(estimate)}`;
    if (estimate + 1 <= this.limit + EPS) {
      this.current += 1;
      return { allowed: true, reason: `Allowed: estimate ${sum}, plus this request makes ${round1(estimate + 1)}, within the limit of ${this.limit}.`, retryAfterMs: null };
    }
    return {
      allowed: false,
      reason: `Rejected with 429: estimate ${sum}, so one more would make ${round1(estimate + 1)}, over the limit of ${this.limit}.`,
      retryAfterMs: this.retryAfter(now),
    };
  }

  /** Time until `estimate + 1 <= limit`, assuming no other requests are accepted meanwhile. */
  private retryAfter(now: number): number {
    const room = this.limit - 1 - this.current;
    let at: number;
    if (room >= 0 && this.previous > 0) {
      // Wait for the previous window's weight to shrink enough within this window.
      at = this.windowStart + (1 - room / this.previous) * WINDOW_MS;
    } else {
      // Next window: today's count becomes "previous" and must shrink below limit - 1.
      const f = this.current > 0 ? Math.max(0, 1 - (this.limit - 1) / this.current) : 0;
      at = this.windowStart + WINDOW_MS + f * WINDOW_MS;
    }
    return Math.max(0, Math.ceil(at - now - EPS));
  }

  view(now: number): LimiterView {
    const estimate = this.estimate(now);
    return { algorithm: 'sliding-counter', previous: this.previous, current: this.current, elapsedFraction: this.fraction(now), estimate, limit: this.limit };
  }
}

function round1(n: number): string {
  return (Math.round(n * 10) / 10).toString();
}

export function createLimiter(settings: LimiterSettings, now = 0): Limiter {
  switch (settings.algorithm) {
    case 'token-bucket':
      return new TokenBucket(settings.capacity, settings.limit, now);
    case 'fixed-window':
      return new FixedWindow(settings.limit);
    case 'sliding-log':
      return new SlidingLog(settings.limit);
    case 'sliding-counter':
      return new SlidingCounter(settings.limit);
  }
}

/* ------------------------------------------------------------------ */
/* Simulation: a client sending requests through the limiter           */
/* ------------------------------------------------------------------ */

export type MissionId = 'burst-reject' | 'bucket-burst' | 'boundary' | 'steady';

export const BURST_SIZE = 10;
/** Gap between the requests of one burst. */
export const BURST_SPACING_MS = 20;
/** Simulated rate must be at least this for the "steady" mission. */
export const STEADY_MIN_RPS = 2;
export const STEADY_TARGET_MS = 10_000;
export const BOUNDARY_FACTOR = 1.8;
export const HISTORY_MS = 3000;

export interface InFlight {
  id: number;
  sentAt: number;
  /** When it reaches the limiter and is decided. */
  arrivesAt: number;
  burstId: number | null;
}

export interface DecidedRequest extends Decision {
  id: number;
  sentAt: number;
  decidedAt: number;
  algorithm: Algorithm;
}

interface BurstTally {
  algorithm: Algorithm;
  size: number;
  allowed: number;
  rejected: number;
}

export function boundaryTarget(limit: number): number {
  return Math.ceil(BOUNDARY_FACTOR * limit - EPS);
}

export class RateLimiterSim {
  now = 0;
  settings: LimiterSettings;
  limiter: Limiter;
  /** Client to limiter travel time. 0 resolves requests the moment they are sent. */
  travelMs: number;
  rps = 0;

  inFlight: InFlight[] = [];
  /** Recently decided requests, kept a short while for animation. */
  recent: DecidedRequest[] = [];
  last: DecidedRequest | null = null;
  /** Every decision in the last HISTORY_MS, oldest first, for timelines. */
  history: { t: number; allowed: boolean }[] = [];

  allowed = 0;
  rejected = 0;
  /** Most accepted requests seen inside any rolling 1000 ms span since the settings last changed. */
  maxInAnySecond = 0;
  /** Simulated ms of steady traffic (≥ STEADY_MIN_RPS) without a single rejection. */
  steadyCleanMs = 0;
  readonly achieved = new Set<MissionId>();

  private acceptedTimes: number[] = [];
  private nextId = 1;
  private nextBurstId = 1;
  private bursts = new Map<number, BurstTally>();
  private nextSteadyAt: number | null = null;

  constructor(settings: LimiterSettings, travelMs = 250) {
    this.settings = { ...settings };
    this.travelMs = travelMs;
    this.limiter = createLimiter(this.settings, 0);
  }

  /** Change algorithm or limits. Resets limiter state, counters and in-flight requests; keeps missions. */
  configure(settings: LimiterSettings): void {
    this.settings = { ...settings };
    this.limiter = createLimiter(this.settings, this.now);
    this.inFlight = [];
    this.recent = [];
    this.history = [];
    this.last = null;
    this.allowed = 0;
    this.rejected = 0;
    this.maxInAnySecond = 0;
    this.steadyCleanMs = 0;
    this.acceptedTimes = [];
    this.bursts.clear();
  }

  setRate(rps: number): void {
    if (rps === this.rps) return;
    this.rps = rps;
    this.steadyCleanMs = 0;
    this.nextSteadyAt = rps > 0 ? this.now + WINDOW_MS / rps : null;
  }

  /** Send one request now. */
  send(): void {
    this.enqueue(this.now, null);
  }

  /** Send BURST_SIZE requests, BURST_SPACING_MS apart. */
  burst(): void {
    const burstId = this.nextBurstId++;
    this.bursts.set(burstId, { algorithm: this.settings.algorithm, size: BURST_SIZE, allowed: 0, rejected: 0 });
    for (let i = 0; i < BURST_SIZE; i++) this.enqueue(this.now + i * BURST_SPACING_MS, burstId);
  }

  private enqueue(sentAt: number, burstId: number | null): void {
    const req: InFlight = { id: this.nextId++, sentAt, arrivesAt: sentAt + this.travelMs, burstId };
    this.inFlight.push(req);
    this.inFlight.sort((a, b) => a.arrivesAt - b.arrivesAt || a.id - b.id);
    // With no travel time, requests due now are decided immediately.
    if (this.travelMs === 0) this.processDue(this.now);
  }

  private processDue(until: number): void {
    while (this.inFlight.length > 0 && this.inFlight[0]!.arrivesAt <= until + EPS) {
      const req = this.inFlight.shift()!;
      this.decide(req, Math.max(req.arrivesAt, this.now));
    }
  }

  /** Advance simulated time by dt ms, generating steady traffic and deciding arrivals in order. */
  step(dt: number): void {
    const target = this.now + dt;
    for (;;) {
      const arrival = this.inFlight[0]?.arrivesAt ?? Infinity;
      const steady = this.nextSteadyAt ?? Infinity;
      const next = Math.min(arrival, steady);
      if (next > target + EPS) break;
      this.now = Math.max(this.now, next);
      if (steady <= arrival) {
        this.nextSteadyAt = steady + WINDOW_MS / this.rps;
        this.enqueue(steady, null);
      } else {
        const req = this.inFlight.shift()!;
        this.decide(req, req.arrivesAt);
      }
    }
    this.now = target;
    if (this.rps >= STEADY_MIN_RPS) {
      this.steadyCleanMs += dt;
      if (this.steadyCleanMs >= STEADY_TARGET_MS) this.achieved.add('steady');
    }
    const keepFor = Math.max(this.travelMs * 3, 1) + 50;
    this.recent = this.recent.filter((r) => this.now - r.decidedAt < keepFor);
    this.history = this.history.filter((h) => this.now - h.t < HISTORY_MS);
  }

  private decide(req: InFlight, at: number): void {
    const decision = this.limiter.decide(at);
    const decided: DecidedRequest = { ...decision, id: req.id, sentAt: req.sentAt, decidedAt: at, algorithm: this.settings.algorithm };
    this.recent.push(decided);
    this.history.push({ t: at, allowed: decision.allowed });
    this.last = decided;

    if (decision.allowed) {
      this.allowed += 1;
      this.acceptedTimes = this.acceptedTimes.filter((t) => t > at - WINDOW_MS + EPS);
      this.acceptedTimes.push(at);
      this.maxInAnySecond = Math.max(this.maxInAnySecond, this.acceptedTimes.length);
      if (this.settings.algorithm === 'fixed-window' && this.maxInAnySecond >= boundaryTarget(this.settings.limit)) {
        this.achieved.add('boundary');
      }
    } else {
      this.rejected += 1;
      this.steadyCleanMs = 0;
    }

    if (req.burstId !== null) {
      const tally = this.bursts.get(req.burstId);
      if (tally) {
        if (decision.allowed) tally.allowed += 1;
        else tally.rejected += 1;
        if (tally.allowed + tally.rejected === tally.size) {
          if (tally.rejected > 0) this.achieved.add('burst-reject');
          if (tally.algorithm === 'token-bucket' && tally.rejected === 0) this.achieved.add('bucket-burst');
          this.bursts.delete(req.burstId);
        }
      }
    }
  }

  /** Accepted requests in the last second. */
  currentRate(): number {
    return this.acceptedTimes.filter((t) => t > this.now - WINDOW_MS + EPS).length;
  }

  view(): LimiterView {
    return this.limiter.view(this.now);
  }
}
