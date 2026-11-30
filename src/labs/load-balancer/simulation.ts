/**
 * Pure model of a load balancer in front of a pool of servers.
 * Kept free of React so it can be unit-tested and reasoned about directly.
 */

export type Algorithm = 'round-robin' | 'least-connections' | 'random';

export interface ServerState {
  id: number;
  alive: boolean;
  /** Requests per second this server can complete. */
  capacity: number;
  /** Requests waiting or in progress. */
  queue: number;
  /** Fractional processing carried between frames. */
  progress: number;
  /** Time (ms of sim time) the server died; used for health-check detection delay. */
  diedAt: number | null;
  /** Requests routed here during the current metrics window. */
  windowRouted: number;
  /** Smoothed arrival rate / capacity. Can exceed 1. */
  utilization: number;
}

export interface LbConfig {
  rps: number;
  algorithm: Algorithm;
  healthChecks: boolean;
  slowServer: boolean;
}

export interface WindowMetrics {
  throughput: number;
  errorRate: number;
  avgLatencyMs: number;
  /** Requests rejected because a queue was full. */
  overloadErrors: number;
  /** Requests sent to a server that was down. */
  deadServerErrors: number;
  /** Requests with no healthy server to go to. */
  noServerErrors: number;
}

export type RouteOutcome = { kind: 'ok'; server: number } | { kind: 'overload'; server: number } | { kind: 'dead'; server: number } | { kind: 'none' };

export const SERVER_CAPACITY = 150;
export const SLOW_SERVER_CAPACITY = 60;
/** A server queues at most this many seconds of work before rejecting requests. */
const MAX_QUEUE_SECONDS = 0.5;
const BASE_LATENCY_MS = 40;
export const HEALTH_CHECK_DELAY_MS = 1500;
export const WINDOW_MS = 500;

export function createServer(id: number, slow = false): ServerState {
  return {
    id,
    alive: true,
    capacity: slow ? SLOW_SERVER_CAPACITY : SERVER_CAPACITY,
    queue: 0,
    progress: 0,
    diedAt: null,
    windowRouted: 0,
    utilization: 0,
  };
}

export function serverLatencyMs(server: ServerState): number {
  return BASE_LATENCY_MS + (server.queue / server.capacity) * 1000;
}

/** Servers the load balancer believes are healthy right now. */
export function routableServers(servers: readonly ServerState[], config: LbConfig, now: number): ServerState[] {
  if (!config.healthChecks) return [...servers];
  return servers.filter((s) => s.alive || (s.diedAt !== null && now - s.diedAt < HEALTH_CHECK_DELAY_MS));
}

export class LoadBalancerSim {
  servers: ServerState[];
  now = 0;
  private rrCursor = 0;
  private arrivals = 0;
  private windowElapsed = 0;
  private windowServed = 0;
  private windowErrors = { overload: 0, dead: 0, none: 0 };
  private windowLatencySum = 0;
  private random: () => number;

  constructor(serverCount: number, random: () => number) {
    this.servers = Array.from({ length: serverCount }, (_, i) => createServer(i));
    this.random = random;
  }

  /** Route a single request according to the configured algorithm. */
  route(config: LbConfig): RouteOutcome {
    const candidates = routableServers(this.servers, config, this.now);
    if (candidates.length === 0) return { kind: 'none' };

    let target: ServerState;
    if (config.algorithm === 'least-connections') {
      target = candidates.reduce((best, s) => (s.queue / s.capacity < best.queue / best.capacity ? s : best));
    } else if (config.algorithm === 'random') {
      target = candidates[Math.floor(this.random() * candidates.length)] ?? candidates[0]!;
    } else {
      target = candidates[this.rrCursor % candidates.length]!;
      this.rrCursor = (this.rrCursor + 1) % 1_000_000;
    }

    target.windowRouted++;
    if (!target.alive) return { kind: 'dead', server: target.id };
    if (target.queue >= target.capacity * MAX_QUEUE_SECONDS) return { kind: 'overload', server: target.id };
    target.queue++;
    this.windowLatencySum += serverLatencyMs(target);
    return { kind: 'ok', server: target.id };
  }

  /**
   * Advance the simulation by dt milliseconds. Returns the routing outcomes
   * of every request that arrived, so the view can animate a sample of them,
   * plus metrics whenever a window closes.
   */
  step(dtMs: number, config: LbConfig): { outcomes: RouteOutcome[]; metrics: WindowMetrics | null } {
    this.now += dtMs;
    const outcomes: RouteOutcome[] = [];

    this.arrivals += (config.rps * dtMs) / 1000;
    while (this.arrivals >= 1) {
      this.arrivals -= 1;
      const outcome = this.route(config);
      outcomes.push(outcome);
      if (outcome.kind === 'overload') this.windowErrors.overload++;
      else if (outcome.kind === 'dead') this.windowErrors.dead++;
      else if (outcome.kind === 'none') this.windowErrors.none++;
    }

    for (const s of this.servers) {
      if (!s.alive) {
        s.queue = 0;
        continue;
      }
      s.progress += (s.capacity * dtMs) / 1000;
      const done = Math.min(Math.floor(s.progress), s.queue);
      s.progress -= Math.floor(s.progress);
      s.queue -= done;
      this.windowServed += done;
    }

    this.windowElapsed += dtMs;
    if (this.windowElapsed < WINDOW_MS) return { outcomes, metrics: null };
    return { outcomes, metrics: this.closeWindow() };
  }

  private closeWindow(): WindowMetrics {
    const seconds = this.windowElapsed / 1000;
    const errors = this.windowErrors.overload + this.windowErrors.dead + this.windowErrors.none;
    const accepted = this.servers.reduce((sum, s) => sum + s.windowRouted, 0) - this.windowErrors.overload - this.windowErrors.dead;
    for (const s of this.servers) {
      const rate = s.windowRouted / seconds;
      s.utilization = s.alive ? rate / s.capacity : 0;
      s.windowRouted = 0;
    }
    const total = accepted + errors;
    const metrics: WindowMetrics = {
      throughput: this.windowServed / seconds,
      errorRate: total > 0 ? errors / total : 0,
      avgLatencyMs: accepted > 0 ? this.windowLatencySum / accepted : 0,
      overloadErrors: this.windowErrors.overload,
      deadServerErrors: this.windowErrors.dead,
      noServerErrors: this.windowErrors.none,
    };
    this.windowElapsed = 0;
    this.windowServed = 0;
    this.windowLatencySum = 0;
    this.windowErrors = { overload: 0, dead: 0, none: 0 };
    return metrics;
  }

  setServerCount(count: number, slowServer: boolean): void {
    while (this.servers.length < count) this.servers.push(createServer(this.servers.length));
    this.servers.length = count;
    this.applySlowServer(slowServer);
  }

  applySlowServer(slow: boolean): void {
    this.servers.forEach((s, i) => {
      s.capacity = slow && i === 0 ? SLOW_SERVER_CAPACITY : SERVER_CAPACITY;
    });
  }

  toggleServer(id: number): void {
    const s = this.servers[id];
    if (!s) return;
    s.alive = !s.alive;
    s.diedAt = s.alive ? null : this.now;
    s.queue = 0;
  }
}
