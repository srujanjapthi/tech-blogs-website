import { describe, expect, it } from 'vitest';
import { CacheModel, zipfSampler } from './cache/cacheModel';
import { LoadBalancerSim, SERVER_CAPACITY, type LbConfig, type WindowMetrics } from './load-balancer/simulation';
import { createRandom } from './kit/useSimulationClock';

describe('CacheModel', () => {
  it('evicts the least recently used entry under LRU', () => {
    const c = new CacheModel(2, 'lru');
    c.access('a');
    c.access('b');
    c.access('a');
    expect(c.access('c').evicted?.key).toBe('b');
  });

  it('evicts the oldest entry under FIFO even if it was used recently', () => {
    const c = new CacheModel(2, 'fifo');
    c.access('a');
    c.access('b');
    c.access('a');
    expect(c.access('c').evicted?.key).toBe('a');
  });

  it('evicts the least frequently used entry under LFU', () => {
    const c = new CacheModel(2, 'lfu');
    c.access('a');
    c.access('a');
    c.access('b');
    expect(c.access('c').evicted?.key).toBe('b');
  });

  it('reports hits and shrinks correctly', () => {
    const c = new CacheModel(3, 'lru');
    ['a', 'b', 'c'].forEach((k) => c.access(k));
    expect(c.access('b').hit).toBe(true);
    expect(c.resize(1).map((e) => e.key)).toEqual(['a', 'c']);
    expect(c.entries.map((e) => e.key)).toEqual(['b']);
  });

  it('samples popular keys more often', () => {
    const sample = zipfSampler(['hot', 'mid', 'cold'], createRandom(1));
    const counts = new Map<string, number>();
    for (let i = 0; i < 3000; i++) {
      const k = sample();
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    expect(counts.get('hot')!).toBeGreaterThan(counts.get('mid')!);
    expect(counts.get('mid')!).toBeGreaterThan(counts.get('cold')!);
  });
});

describe('LoadBalancerSim', () => {
  const run = (sim: LoadBalancerSim, config: LbConfig, seconds: number): WindowMetrics => {
    let last: WindowMetrics | null = null;
    for (let t = 0; t < seconds * 1000; t += 16) {
      const { metrics } = sim.step(16, config);
      if (metrics) last = metrics;
    }
    if (!last) throw new Error('no metrics window closed');
    return last;
  };
  const base: LbConfig = { rps: 100, algorithm: 'round-robin', healthChecks: true, slowServer: false };

  it('serves traffic below capacity with no errors', () => {
    const m = run(new LoadBalancerSim(1, createRandom()), base, 3);
    expect(m.errorRate).toBe(0);
    expect(m.throughput).toBeGreaterThan(80);
  });

  it('rejects requests when a single server is overloaded', () => {
    const m = run(new LoadBalancerSim(1, createRandom()), { ...base, rps: SERVER_CAPACITY * 2 }, 3);
    expect(m.overloadErrors).toBeGreaterThan(0);
  });

  it('keeps sending to a dead server without health checks', () => {
    const sim = new LoadBalancerSim(2, createRandom());
    sim.toggleServer(0);
    const m = run(sim, { ...base, healthChecks: false }, 2);
    expect(m.deadServerErrors).toBeGreaterThan(0);
  });

  it('routes around a dead server once health checks notice', () => {
    const sim = new LoadBalancerSim(2, createRandom());
    sim.toggleServer(0);
    const m = run(sim, base, 3);
    expect(m.errorRate).toBe(0);
  });

  it('least-connections avoids overloading a slow server that round robin overloads', () => {
    const config: LbConfig = { ...base, rps: 300, slowServer: true };
    const rr = new LoadBalancerSim(3, createRandom());
    rr.applySlowServer(true);
    expect(run(rr, config, 4).errorRate).toBeGreaterThan(0);
    const lc = new LoadBalancerSim(3, createRandom());
    lc.applySlowServer(true);
    expect(run(lc, { ...config, algorithm: 'least-connections' }, 4).errorRate).toBe(0);
  });

  it('can serve 500 req/s with four servers', () => {
    const sim = new LoadBalancerSim(4, createRandom());
    const m = run(sim, { ...base, rps: 500 }, 3);
    expect(m.errorRate).toBe(0);
    expect(m.throughput).toBeGreaterThan(450);
  });
});
