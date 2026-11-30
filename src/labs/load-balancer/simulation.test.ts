import { describe, expect, it } from 'vitest';
import { createRandom } from '../kit/useSimulationClock';
import {
  LoadBalancerSim,
  SERVER_CAPACITY,
  createServer,
  describeLb,
  nextArrivalGapMs,
  serverStatus,
  type LbConfig,
  type WindowMetrics,
} from './simulation';

const base: LbConfig = { rps: 100, algorithm: 'round-robin', healthChecks: true, slowServer: false };

/** Runs the sim and returns every closed window. */
function run(sim: LoadBalancerSim, config: LbConfig, seconds: number, onRoute?: (server: number) => void): WindowMetrics[] {
  const windows: WindowMetrics[] = [];
  for (let t = 0; t < seconds * 1000; t += 16) {
    const { outcomes, metrics } = sim.step(16, config);
    if (onRoute) for (const o of outcomes) if (o.kind !== 'none') onRoute(o.server);
    if (metrics) windows.push(metrics);
  }
  return windows;
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

describe('LoadBalancerSim arrivals', () => {
  it('produces requests at the configured average rate', () => {
    const sim = new LoadBalancerSim(4, createRandom(3));
    let routed = 0;
    run(sim, { ...base, rps: 200 }, 20, () => routed++);
    // 4,000 expected; a Poisson count this large stays within a few percent.
    expect(routed).toBeGreaterThan(3800);
    expect(routed).toBeLessThan(4200);
  });

  it('is repeatable with the same seed', () => {
    const a = run(new LoadBalancerSim(2, createRandom(9)), base, 5).map((m) => m.throughput);
    const b = run(new LoadBalancerSim(2, createRandom(9)), base, 5).map((m) => m.throughput);
    expect(a).toEqual(b);
  });

  it('draws exponential gaps that average 1 / rps', () => {
    const random = createRandom(5);
    const gaps = Array.from({ length: 20_000 }, () => nextArrivalGapMs(50, random));
    expect(mean(gaps)).toBeGreaterThan(19);
    expect(mean(gaps)).toBeLessThan(21);
    expect(gaps.every((g) => Number.isFinite(g) && g >= 0)).toBe(true);
    expect(nextArrivalGapMs(0, random)).toBe(Infinity);
  });

  it('latency rises as a server gets close to its capacity, before any errors', () => {
    const light = run(new LoadBalancerSim(1, createRandom(1)), { ...base, rps: 40 }, 20).slice(4);
    const heavy = run(new LoadBalancerSim(1, createRandom(1)), { ...base, rps: 140 }, 20).slice(4);
    expect(mean(heavy.map((m) => m.avgLatencyMs))).toBeGreaterThan(mean(light.map((m) => m.avgLatencyMs)) + 20);
    expect(heavy.every((m) => m.errorRate < 0.05)).toBe(true);
  });
});

describe('LoadBalancerSim routing', () => {
  it('least busy takes turns between idle servers instead of always picking server 1', () => {
    const sim = new LoadBalancerSim(3, createRandom(2));
    const counts = [0, 0, 0];
    run(sim, { ...base, rps: 60, algorithm: 'least-connections' }, 10, (s) => counts[s]!++);
    const total = counts.reduce((a, b) => a + b, 0);
    for (const c of counts) expect(c / total).toBeGreaterThan(0.25);
  });

  it('least busy sends a slow server less traffic, in line with its speed', () => {
    const sim = new LoadBalancerSim(3, createRandom(4));
    sim.applySlowServer(true);
    const counts = [0, 0, 0];
    const windows = run(sim, { ...base, rps: 300, algorithm: 'least-connections', slowServer: true }, 10, (s) => counts[s]!++);
    const total = counts.reduce((a, b) => a + b, 0);
    // Server 1 does 60 of the pool's 360 req/s, about 17%; round robin would give it 33%.
    expect(counts[0]! / total).toBeLessThan(0.22);
    // It is not pinned at 100% busy either: its load is in line with the others.
    expect(sim.servers[0]!.utilization).toBeLessThan(0.95);
    expect(windows.slice(2).every((m) => m.errorRate === 0)).toBe(true);
  });

  it('round robin and random overload the slow server at 300 req/s', () => {
    for (const algorithm of ['round-robin', 'random'] as const) {
      const sim = new LoadBalancerSim(3, createRandom(6));
      sim.applySlowServer(true);
      const windows = run(sim, { ...base, rps: 300, algorithm, slowServer: true }, 6);
      expect(windows.slice(4).some((m) => m.overloadErrors > 0)).toBe(true);
    }
  });

  it('without health checks, least busy pours traffic into a dead server', () => {
    const sim = new LoadBalancerSim(3, createRandom(8));
    sim.toggleServer(1);
    const counts = [0, 0, 0];
    run(sim, { ...base, rps: 200, algorithm: 'least-connections', healthChecks: false }, 6, (s) => counts[s]!++);
    const total = counts.reduce((a, b) => a + b, 0);
    expect(counts[1]! / total).toBeGreaterThan(0.4);
  });

  it('drops requests queued on a removed server without breaking routing', () => {
    const sim = new LoadBalancerSim(3, createRandom(1));
    run(sim, { ...base, rps: 300 }, 1);
    sim.setServerCount(1, false);
    const windows = run(sim, { ...base, rps: 100 }, 2);
    expect(sim.servers).toHaveLength(1);
    expect(windows.at(-1)!.errorRate).toBe(0);
  });
});

describe('server status and narration', () => {
  it('never shows a server as more than 100% busy', () => {
    const s = createServer(0);
    s.utilization = 0.534;
    expect(serverStatus(s)).toBe('53% busy');
    s.utilization = 1.67;
    expect(serverStatus(s)).toBe('overloaded');
    s.alive = false;
    expect(serverStatus(s)).toBe('down');
  });

  it('smooths load so the busy figure does not jump between windows', () => {
    const sim = new LoadBalancerSim(1, createRandom(1));
    const seen: number[] = [];
    for (let t = 0; t < 20_000; t += 16) {
      if (sim.step(16, { ...base, rps: 90 }).metrics && t > 3000) seen.push(sim.servers[0]!.utilization);
    }
    const target = 90 / SERVER_CAPACITY;
    expect(Math.max(...seen.map((u) => Math.abs(u - target)))).toBeLessThan(0.15);
  });

  it('reports the latency the stats show when close to the limit', () => {
    const sim = new LoadBalancerSim(1, createRandom(1));
    const config = { ...base, rps: 135 };
    const windows = run(sim, config, 10);
    const last = windows.at(-1)!;
    const { text } = describeLb(last, config, sim);
    expect(last.errorRate).toBe(0);
    expect(sim.servers[0]!.utilization).toBeGreaterThanOrEqual(0.8);
    expect(text).toContain(`about ${Math.round(last.avgLatencyMs)} ms`);
  });

  it('explains the slow-server problem under round robin', () => {
    const sim = new LoadBalancerSim(3, createRandom(1));
    sim.applySlowServer(true);
    const config: LbConfig = { ...base, rps: 300, slowServer: true };
    const windows = run(sim, config, 6);
    const withErrors = windows.filter((m) => m.overloadErrors > 0).at(-1)!;
    expect(describeLb(withErrors, config, sim).text).toContain('server 1 is slow');
  });
});
