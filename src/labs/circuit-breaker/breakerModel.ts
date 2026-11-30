/**
 * Pure model of a service that calls a downstream dependency, optionally
 * through a circuit breaker. No React here, so it can be unit-tested.
 *
 * Scenario (all numbers are simplified, round values for teaching):
 * - Users send a steady REQUESTS_PER_SECOND to "our service".
 * - Our service has POOL_SIZE worker threads. Each request holds one thread
 *   while it waits for the dependency. With no free thread, the request is
 *   rejected at once with 503.
 * - Every dependency call has a CALL_TIMEOUT_MS timeout. A call that has not
 *   answered by then is abandoned and counted as a failure.
 * - The breaker (when on) looks at the last WINDOW_SIZE completed calls. Once
 *   it has at least MIN_CALLS outcomes and the failure rate is at or above
 *   the threshold, it opens. While open, calls fail fast without touching the
 *   dependency. After the cool-down it goes half-open and lets one trial call
 *   through at a time: HALF_OPEN_SUCCESSES successes in a row close it, any
 *   failure opens it again with a fresh cool-down.
 * - With the fallback on, a call that fails, times out or is short-circuited
 *   returns a cached/default answer instead of an error ("served, degraded").
 */

export type DependencyMode = 'healthy' | 'failing' | 'slow';
export type BreakerState = 'closed' | 'open' | 'half-open';

export interface BreakerConfig {
  dependency: DependencyMode;
  breakerOn: boolean;
  /** Failure rate (0..1) at or above which the breaker opens. */
  threshold: number;
  cooldownMs: number;
  fallback: boolean;
}

export const REQUESTS_PER_SECOND = 20;
export const POOL_SIZE = 10;
export const CALL_TIMEOUT_MS = 2000;
export const WINDOW_SIZE = 10;
export const MIN_CALLS = 5;
export const HALF_OPEN_SUCCESSES = 3;
export const METRICS_WINDOW_MS = 1000;
/** Time to answer without calling the dependency (short-circuit or pool rejection). */
export const FAST_FAIL_MS = 1;
const TICK_MS = 10;

export type CallResult = 'ok' | 'error' | 'timeout';

export interface InFlightCall {
  id: number;
  startedAt: number;
  endsAt: number;
  result: CallResult;
  /** A half-open trial call. */
  trial: boolean;
  /** Worker thread (0..POOL_SIZE - 1) the call holds, so the view can keep it in one place. */
  slot: number;
}

/** What happened to one user request, for the view to animate. */
export type SimEvent =
  | { kind: 'call'; id: number; trial: boolean }
  | { kind: 'short-circuit'; fallback: boolean }
  | { kind: 'rejected' }
  | { kind: 'done'; id: number; result: CallResult; fallback: boolean };

export type TransitionKind = 'opened' | 'half-open' | 'closed' | 'reopened';

export interface Transition {
  kind: TransitionKind;
  at: number;
  /** Failures and calls in the window when the breaker opened. */
  failures?: number;
  calls?: number;
  threshold?: number;
  cooldownMs?: number;
  /** For "reopened": why the trial failed. */
  trialResult?: CallResult;
}

export interface WindowMetrics {
  /** User requests answered in this window (any outcome). */
  total: number;
  /** Answered with real data from the dependency. */
  ok: number;
  /** Answered with fallback data. */
  degraded: number;
  /** Dependency errors and timeouts returned to users as errors. */
  failed: number;
  /** Short-circuited by the open breaker without a fallback. */
  shortCircuitErrors: number;
  /** Short-circuited calls in total (with or without fallback). */
  shortCircuited: number;
  /** Rejected because every thread was busy. */
  poolRejected: number;
  /** (ok + degraded) / total. 1 when nothing was answered. */
  servedRate: number;
  avgLatencyMs: number;
  /** Slowest answer in the window, or longer if a call still waiting has already waited longer. */
  maxLatencyMs: number;
  /** Average threads busy over the window. */
  avgThreadsBusy: number;
  maxThreadsBusy: number;
  /** Fraction of the window the breaker spent open. */
  openShare: number;
}

interface WindowAccumulator {
  ok: number;
  degraded: number;
  failed: number;
  shortCircuitErrors: number;
  shortCircuited: number;
  poolRejected: number;
  latencySum: number;
  maxLatency: number;
  threadMs: number;
  maxThreads: number;
  openMs: number;
  elapsed: number;
}

function emptyWindow(): WindowAccumulator {
  return { ok: 0, degraded: 0, failed: 0, shortCircuitErrors: 0, shortCircuited: 0, poolRejected: 0, latencySum: 0, maxLatency: 0, threadMs: 0, maxThreads: 0, openMs: 0, elapsed: 0 };
}

export class BreakerSim {
  now = 0;
  state: BreakerState = 'closed';
  /** Outcomes of the most recent completed calls seen by the breaker; true = failure. */
  window: boolean[] = [];
  inFlight: InFlightCall[] = [];
  openedAt = 0;
  halfOpenSuccesses = 0;
  transitions: Transition[] = [];

  private nextId = 1;
  private arrivals = 0;
  private acc = emptyWindow();
  private random: () => number;

  constructor(random: () => number) {
    this.random = random;
  }

  get threadsBusy(): number {
    return this.inFlight.length;
  }

  /** Milliseconds left before an open breaker goes half-open. */
  cooldownRemaining(config: BreakerConfig): number {
    if (this.state !== 'open') return 0;
    return Math.max(0, this.openedAt + config.cooldownMs - this.now);
  }

  failuresInWindow(): number {
    return this.window.filter(Boolean).length;
  }

  /** Advance by dtMs of simulated time. */
  step(dtMs: number, config: BreakerConfig): { events: SimEvent[]; transitions: Transition[]; metrics: WindowMetrics | null } {
    const events: SimEvent[] = [];
    const transitions: Transition[] = [];
    let metrics: WindowMetrics | null = null;
    let remaining = dtMs;
    while (remaining > 0) {
      const dt = Math.min(TICK_MS, remaining);
      remaining -= dt;
      this.tick(dt, config, events, transitions);
      if (this.acc.elapsed >= METRICS_WINDOW_MS) metrics = this.closeWindow();
    }
    return { events, transitions, metrics };
  }

  private tick(dt: number, config: BreakerConfig, events: SimEvent[], transitions: Transition[]): void {
    this.now += dt;
    const record = (t: Transition) => {
      this.transitions.push(t);
      transitions.push(t);
    };

    if (!config.breakerOn && (this.state !== 'closed' || this.window.length > 0 || this.inFlight.some((c) => c.trial))) {
      this.state = 'closed';
      this.window = [];
      this.halfOpenSuccesses = 0;
      // A trial still in flight belongs to the old breaker; it must not judge a later half-open period.
      for (const c of this.inFlight) c.trial = false;
    }

    // 1. Calls that finish (answer or time out) during this tick.
    const finished = this.inFlight.filter((c) => c.endsAt <= this.now);
    if (finished.length) {
      this.inFlight = this.inFlight.filter((c) => c.endsAt > this.now);
      finished.sort((a, b) => a.endsAt - b.endsAt);
      for (const call of finished) this.finish(call, config, events, record);
    }

    // 2. Cool-down over: let a trial through.
    if (config.breakerOn && this.state === 'open' && this.now >= this.openedAt + config.cooldownMs) {
      this.state = 'half-open';
      this.halfOpenSuccesses = 0;
      record({ kind: 'half-open', at: this.now });
    }

    // 3. New user requests.
    this.arrivals += (REQUESTS_PER_SECOND * dt) / 1000;
    while (this.arrivals >= 1) {
      this.arrivals -= 1;
      this.arrive(config, events);
    }

    this.acc.elapsed += dt;
    this.acc.threadMs += this.inFlight.length * dt;
    this.acc.maxThreads = Math.max(this.acc.maxThreads, this.inFlight.length);
    if (this.state === 'open') this.acc.openMs += dt;
  }

  private arrive(config: BreakerConfig, events: SimEvent[]): void {
    let trial = false;
    if (config.breakerOn && this.state === 'open') {
      this.shortCircuit(config, events);
      return;
    }
    if (config.breakerOn && this.state === 'half-open') {
      if (this.inFlight.some((c) => c.trial)) {
        this.shortCircuit(config, events);
        return;
      }
      trial = true;
    }
    if (this.inFlight.length >= POOL_SIZE) {
      this.acc.poolRejected++;
      this.acc.latencySum += FAST_FAIL_MS;
      events.push({ kind: 'rejected' });
      return;
    }
    const { result, duration } = this.callOutcome(config.dependency);
    const used = new Set(this.inFlight.map((c) => c.slot));
    let slot = 0;
    while (used.has(slot)) slot++;
    const call: InFlightCall = { id: this.nextId++, startedAt: this.now, endsAt: this.now + duration, result, trial, slot };
    this.inFlight.push(call);
    events.push({ kind: 'call', id: call.id, trial });
  }

  private shortCircuit(config: BreakerConfig, events: SimEvent[]): void {
    this.acc.shortCircuited++;
    this.acc.latencySum += FAST_FAIL_MS;
    if (config.fallback) this.acc.degraded++;
    else this.acc.shortCircuitErrors++;
    events.push({ kind: 'short-circuit', fallback: config.fallback });
  }

  private callOutcome(mode: DependencyMode): { result: CallResult; duration: number } {
    const r = this.random();
    if (mode === 'healthy') return { result: 'ok', duration: 40 + r * 20 };
    if (mode === 'failing') return { result: 'error', duration: 20 + r * 20 };
    return { result: 'timeout', duration: CALL_TIMEOUT_MS };
  }

  private finish(call: InFlightCall, config: BreakerConfig, events: SimEvent[], record: (t: Transition) => void): void {
    const failed = call.result !== 'ok';
    const fallback = failed && config.fallback;
    this.acc.latencySum += call.endsAt - call.startedAt;
    this.acc.maxLatency = Math.max(this.acc.maxLatency, call.endsAt - call.startedAt);
    if (!failed) this.acc.ok++;
    else if (fallback) this.acc.degraded++;
    else this.acc.failed++;
    events.push({ kind: 'done', id: call.id, result: call.result, fallback });

    if (!config.breakerOn) return;

    if (call.trial && this.state === 'half-open') {
      if (failed) {
        this.state = 'open';
        this.openedAt = call.endsAt;
        this.halfOpenSuccesses = 0;
        record({ kind: 'reopened', at: call.endsAt, cooldownMs: config.cooldownMs, trialResult: call.result });
        return;
      }
      this.halfOpenSuccesses++;
      if (this.halfOpenSuccesses >= HALF_OPEN_SUCCESSES) {
        this.state = 'closed';
        this.window = [];
        this.halfOpenSuccesses = 0;
        record({ kind: 'closed', at: call.endsAt });
      }
      return;
    }

    // Calls started before the breaker opened may finish while it is open: they no longer count.
    if (this.state !== 'closed') return;
    this.window.push(failed);
    if (this.window.length > WINDOW_SIZE) this.window.shift();
    const failures = this.failuresInWindow();
    if (this.window.length >= MIN_CALLS && failures / this.window.length >= config.threshold) {
      record({ kind: 'opened', at: call.endsAt, failures, calls: this.window.length, threshold: config.threshold, cooldownMs: config.cooldownMs });
      this.state = 'open';
      this.openedAt = call.endsAt;
      this.window = [];
    }
  }

  private closeWindow(): WindowMetrics {
    const a = this.acc;
    const total = a.ok + a.degraded + a.failed + a.shortCircuitErrors + a.poolRejected;
    // Calls still hanging count too: a user waiting 1.5 s is a slow answer even before it times out.
    const longestWait = this.inFlight.reduce((m, c) => Math.max(m, this.now - c.startedAt), 0);
    const metrics: WindowMetrics = {
      total,
      ok: a.ok,
      degraded: a.degraded,
      failed: a.failed,
      shortCircuitErrors: a.shortCircuitErrors,
      shortCircuited: a.shortCircuited,
      poolRejected: a.poolRejected,
      servedRate: total > 0 ? (a.ok + a.degraded) / total : 1,
      avgLatencyMs: total > 0 ? a.latencySum / total : 0,
      maxLatencyMs: Math.max(total > 0 ? Math.max(a.maxLatency, FAST_FAIL_MS) : 0, longestWait),
      avgThreadsBusy: a.elapsed > 0 ? a.threadMs / a.elapsed : 0,
      maxThreadsBusy: a.maxThreads,
      openShare: a.elapsed > 0 ? a.openMs / a.elapsed : 0,
    };
    this.acc = emptyWindow();
    return metrics;
  }
}

/** Mission ids, shared by the view and the tests. */
export type MissionId = 'exhaust' | 'trip' | 'recover' | 'fallback' | 'reopen';

/**
 * Pure mission check for one closed metrics window plus the transitions that
 * happened since the previous window.
 */
export function earnedMissions(m: WindowMetrics, transitions: readonly Transition[], config: BreakerConfig): MissionId[] {
  const earned: MissionId[] = [];
  if (!config.breakerOn && config.dependency === 'slow' && m.poolRejected > 0 && m.maxThreadsBusy >= POOL_SIZE) earned.push('exhaust');
  if (transitions.some((t) => t.kind === 'opened')) earned.push('trip');
  if (transitions.some((t) => t.kind === 'closed')) earned.push('recover');
  if (config.breakerOn && config.fallback && m.openShare >= 0.5 && m.servedRate >= 0.9 && m.total > 0) earned.push('fallback');
  if (transitions.some((t) => t.kind === 'reopened')) earned.push('reopen');
  return earned;
}
