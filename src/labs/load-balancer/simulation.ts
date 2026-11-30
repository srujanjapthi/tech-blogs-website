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
  /** Offered load: smoothed arrival rate / capacity. Above 1 means overloaded. */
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
/** Weight of the newest window when smoothing each server's load, so the display does not flicker. */
const LOAD_SMOOTHING = 0.5;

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

/** Time until the next request in a Poisson process with this rate (exponential gap). */
export function nextArrivalGapMs(rps: number, random: () => number): number {
  if (rps <= 0) return Infinity;
  // 1 - random() is in (0, 1], so the log is always finite.
  return (-Math.log(1 - random()) / rps) * 1000;
}

export class LoadBalancerSim {
  servers: ServerState[];
  now = 0;
  private rrCursor = 0;
  /** Rotates through tied servers so least-connections does not always favour server 1. */
  private tieCursor = 0;
  /** Milliseconds until the next request arrives; null until the first step picks one. */
  private untilNextArrival: number | null = null;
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
      // How long this request would take to clear if added: (queued + 1) / speed. An idle fast
      // server beats an idle slow one, so traffic follows capacity. Ties take turns, as in nginx's least_conn.
      const score = (s: ServerState) => (s.queue + 1) / s.capacity;
      const best = Math.min(...candidates.map(score));
      const tied = candidates.filter((s) => score(s) === best);
      target = tied[this.tieCursor % tied.length]!;
      this.tieCursor = (this.tieCursor + 1) % 1_000_000;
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

    // Requests arrive as a Poisson process: random gaps that average 1/rps. Real traffic is
    // bursty like this, which is why queues (and latency) grow before a server is at 100%.
    if (this.untilNextArrival === null) this.untilNextArrival = nextArrivalGapMs(config.rps, this.random);
    this.untilNextArrival -= dtMs;
    while (this.untilNextArrival <= 0) {
      this.untilNextArrival += nextArrivalGapMs(config.rps, this.random);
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
      const load = s.windowRouted / seconds / s.capacity;
      s.utilization = s.alive ? s.utilization + (load - s.utilization) * LOAD_SMOOTHING : 0;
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
    s.utilization = 0;
  }
}

/* ---------- Text shown in the lab ---------- */

/** Short status under a server's name. A server cannot be more than 100% busy, so overload is named. */
export function serverStatus(server: ServerState): string {
  if (!server.alive) return 'down';
  if (server.utilization >= 1) return 'overloaded';
  return `${Math.round(server.utilization * 100)}% busy`;
}

export type NarrationTone = 'neutral' | 'ok' | 'warn' | 'error';

/** One or two plain sentences on what is happening right now. */
export function describeLb(m: WindowMetrics | null, config: LbConfig, sim: LoadBalancerSim): { text: string; tone: NarrationTone } {
  const count = sim.servers.length;
  if (!m) return { text: 'Traffic is starting to flow.', tone: 'neutral' };
  if (m.noServerErrors > 0) {
    return { text: 'Every server is down or marked unhealthy. The load balancer has nowhere to send requests, so users get errors.', tone: 'error' };
  }
  if (m.deadServerErrors > 0) {
    if (config.healthChecks) {
      return { text: 'A server just died. Health checks take a moment to notice, so a few requests fail before traffic is rerouted.', tone: 'error' };
    }
    if (config.algorithm === 'least-connections') {
      return {
        text: 'A server is down and, without health checks, the load balancer does not know. Least busy makes it worse: failed requests end at once, so the dead server always looks idle and gets more than its share.',
        tone: 'error',
      };
    }
    return { text: 'A server is down, but without health checks the load balancer does not know. It keeps sending that server its share of requests, and they all fail.', tone: 'error' };
  }
  if (m.overloadErrors > 0) {
    const slow = sim.servers[0];
    const slowOverloaded = config.slowServer && slow !== undefined && slow.utilization >= 1 && sim.servers.slice(1).some((s) => s.alive && s.utilization < 0.9);
    if (slowOverloaded && config.algorithm !== 'least-connections') {
      return {
        text: `${config.algorithm === 'round-robin' ? 'Round robin' : 'Random'} gives every server an equal share, but server 1 is slow. Its queue overflows while the others have spare room.`,
        tone: 'error',
      };
    }
    return {
      text:
        count === 1
          ? 'One server can only do so much. Its queue is full, so new requests are rejected (HTTP 503). Add servers to scale out.'
          : 'Total traffic is above what the pool can handle. Queues are full and requests are being rejected.',
      tone: 'error',
    };
  }
  const busiest = Math.max(...sim.servers.map((s) => (s.alive ? s.utilization : 0)));
  if (busiest >= 0.8) {
    return {
      text: `Close to the limit: the busiest server is ${Math.round(busiest * 100)}% busy. Bursts of requests now wait in its queue (average latency about ${Math.round(m.avgLatencyMs)} ms), and there is little room left for a spike or a failed server.`,
      tone: 'warn',
    };
  }
  return { text: 'Healthy: every request is answered quickly and servers have room to spare.', tone: 'ok' };
}
