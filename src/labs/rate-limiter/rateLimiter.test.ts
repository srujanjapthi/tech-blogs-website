import { describe, expect, it } from 'vitest';
import {
  BURST_SIZE,
  FixedWindow,
  RateLimiterSim,
  SlidingCounter,
  SlidingLog,
  TokenBucket,
  boundaryTarget,
  createLimiter,
  type Algorithm,
  type LimiterSettings,
} from './rateLimiterModel';
import { createRandom } from '../kit/useSimulationClock';

const allowedCount = (decide: () => { allowed: boolean }, n: number) => {
  let ok = 0;
  for (let i = 0; i < n; i++) if (decide().allowed) ok++;
  return ok;
};

describe('TokenBucket', () => {
  it('allows a burst up to its capacity, then rejects', () => {
    const b = new TokenBucket(5, 5);
    expect(allowedCount(() => b.decide(0), 8)).toBe(5);
    expect(b.tokens).toBe(0);
  });

  it('refills one token every 1000 / rate ms', () => {
    const b = new TokenBucket(5, 5);
    allowedCount(() => b.decide(0), 5);
    expect(b.decide(199).allowed).toBe(false);
    expect(b.decide(200).allowed).toBe(true);
    expect(b.decide(250).allowed).toBe(false);
    // 1 second after emptying, five tokens have arrived in total (one was used at 200 ms).
    expect(allowedCount(() => b.decide(1000), 10)).toBe(4);
  });

  it('never holds more than its capacity', () => {
    const b = new TokenBucket(3, 5);
    expect(allowedCount(() => b.decide(10_000), 10)).toBe(3);
  });

  it('reports when the next token arrives', () => {
    const b = new TokenBucket(2, 5);
    b.decide(0);
    b.decide(0);
    const rejection = b.decide(50);
    expect(rejection.allowed).toBe(false);
    expect(rejection.retryAfterMs).toBe(150);
    expect(rejection.reason).toContain('every 200 ms');
  });

  it('a steady rate at the refill rate is never rejected', () => {
    const b = new TokenBucket(1, 4);
    for (let t = 0; t < 10_000; t += 250) expect(b.decide(t).allowed).toBe(true);
  });
});

describe('FixedWindow', () => {
  it('allows the limit per aligned window and resets at the boundary', () => {
    const w = new FixedWindow(5);
    expect(allowedCount(() => w.decide(100), 7)).toBe(5);
    const r = w.decide(700);
    expect(r.allowed).toBe(false);
    expect(r.retryAfterMs).toBe(300);
    expect(w.decide(1000).allowed).toBe(true);
  });

  it('lets through up to twice the limit around a window boundary', () => {
    const w = new FixedWindow(5);
    const before = allowedCount(() => w.decide(990), 5);
    const after = allowedCount(() => w.decide(1010), 5);
    // 10 requests accepted within 20 ms, although the limit is 5 per second.
    expect(before + after).toBe(10);
  });
});

describe('SlidingLog', () => {
  it('never allows more than the limit in any 1000 ms span', () => {
    const log = new SlidingLog(5);
    const accepted: number[] = [];
    for (let t = 0; t < 5000; t += 37) if (log.decide(t).allowed) accepted.push(t);
    for (const t of accepted) {
      expect(accepted.filter((a) => a > t - 1000 && a <= t).length).toBeLessThanOrEqual(5);
    }
    expect(accepted.length).toBeGreaterThan(20);
  });

  it('blocks the boundary burst that a fixed window allows', () => {
    const log = new SlidingLog(5);
    expect(allowedCount(() => log.decide(990), 5) + allowedCount(() => log.decide(1010), 5)).toBe(5);
  });

  it('frees a slot exactly when the oldest timestamp is 1000 ms old', () => {
    const log = new SlidingLog(2);
    log.decide(100);
    log.decide(400);
    const r = log.decide(500);
    expect(r.allowed).toBe(false);
    expect(r.retryAfterMs).toBe(600);
    expect(log.decide(1099).allowed).toBe(false);
    expect(log.decide(1100).allowed).toBe(true);
  });
});

describe('SlidingCounter', () => {
  it('weights the previous window by how much of it still overlaps the last second', () => {
    const c = new SlidingCounter(10);
    for (let i = 0; i < 8; i++) c.decide(500); // previous window: 8 accepted
    for (let i = 0; i < 3; i++) expect(c.decide(1240).allowed).toBe(true); // current window: 3 accepted
    // At 1250 ms we are 25% into the current window: estimate = 3 + 8 × 0.75 = 9.
    expect(c.estimate(1250)).toBeCloseTo(9);
    expect(c.decide(1250).allowed).toBe(true); // 9 + 1 = 10, within the limit
    const r = c.decide(1250); // now 4 + 6 = 10, one more would be 11
    expect(r.allowed).toBe(false);
    // Allowed again once 4 + 8 × w + 1 <= 10, i.e. w <= 0.625, at 1375 ms.
    expect(r.retryAfterMs).toBe(125);
    expect(c.decide(1374).allowed).toBe(false);
    expect(c.decide(1375).allowed).toBe(true);
  });

  it('forgets windows older than the previous one', () => {
    const c = new SlidingCounter(3);
    allowedCount(() => c.decide(100), 3);
    expect(c.estimate(2500)).toBe(0);
  });

  it('smooths most of the fixed-window boundary burst', () => {
    const c = new SlidingCounter(5);
    const total = allowedCount(() => c.decide(990), 5) + allowedCount(() => c.decide(1010), 5);
    expect(total).toBe(5);
  });
});

/* ---------------- Simulation and missions ---------------- */

const run = (sim: RateLimiterSim, ms: number, frame = 16) => {
  for (let t = 0; t < ms; t += frame) sim.step(frame);
};

const settings = (patch: Partial<LimiterSettings> = {}): LimiterSettings => ({ algorithm: 'token-bucket', limit: 5, capacity: 5, ...patch });

describe('RateLimiterSim', () => {
  it('decides a request when it reaches the limiter, not when it is sent', () => {
    const sim = new RateLimiterSim(settings(), 250);
    sim.send();
    run(sim, 200);
    expect(sim.allowed).toBe(0);
    run(sim, 100);
    expect(sim.allowed).toBe(1);
  });

  it('resolves instantly with zero travel time (reduced motion)', () => {
    const sim = new RateLimiterSim(settings(), 0);
    sim.send();
    expect(sim.allowed).toBe(1);
  });

  it('resets limiter state and counters when settings change', () => {
    const sim = new RateLimiterSim(settings(), 0);
    sim.burst();
    run(sim, 300);
    expect(sim.rejected).toBeGreaterThan(0);
    sim.configure(settings({ algorithm: 'fixed-window' }));
    expect(sim.allowed + sim.rejected).toBe(0);
    expect(sim.view()).toMatchObject({ algorithm: 'fixed-window', count: 0 });
  });

  it('a 5 per second fixed window rejects half of a fresh burst of 10', () => {
    const sim = new RateLimiterSim(settings({ algorithm: 'fixed-window' }), 250);
    run(sim, 1000); // start at a window boundary so the burst fits in one window
    sim.burst();
    run(sim, 600);
    expect(sim.allowed).toBe(5);
    expect(sim.rejected).toBe(5);
  });
});

describe('missions are achievable with the lab controls', () => {
  it('burst-reject: the default settings reject part of a burst', () => {
    const sim = new RateLimiterSim(settings());
    sim.burst();
    run(sim, 600);
    expect(sim.achieved.has('burst-reject')).toBe(true);
  });

  it('bucket-burst: a token bucket with capacity 10 lets a whole burst through', () => {
    const sim = new RateLimiterSim(settings());
    sim.configure(settings({ capacity: BURST_SIZE }));
    sim.burst();
    run(sim, 600);
    expect(sim.rejected).toBe(0);
    expect(sim.achieved.has('bucket-burst')).toBe(true);
  });

  it('bucket-burst is not earned when part of the burst is rejected', () => {
    const sim = new RateLimiterSim(settings());
    sim.burst();
    run(sim, 600);
    expect(sim.achieved.has('bucket-burst')).toBe(false);
  });

  it('boundary: two bursts on either side of a fixed-window boundary pass ~2x the limit', () => {
    const sim = new RateLimiterSim(settings());
    sim.configure(settings({ algorithm: 'fixed-window' }));
    // Learner waits until ~400 ms are left in the window (burst takes 250 ms to arrive).
    run(sim, 400);
    sim.burst();
    run(sim, 700); // now ~1100 ms: the counter has reset
    sim.burst();
    run(sim, 600);
    expect(sim.maxInAnySecond).toBeGreaterThanOrEqual(boundaryTarget(5));
    expect(sim.achieved.has('boundary')).toBe(true);
  });

  it('boundary cannot be earned with a sliding log', () => {
    const sim = new RateLimiterSim(settings({ algorithm: 'sliding-log' }));
    run(sim, 400);
    sim.burst();
    run(sim, 700);
    sim.burst();
    run(sim, 600);
    expect(sim.maxInAnySecond).toBeLessThanOrEqual(5);
    expect(sim.achieved.has('boundary')).toBe(false);
  });

  it('steady: 4 req/s through a 5 per second limiter runs 10 s with no rejections', () => {
    for (const algorithm of ['token-bucket', 'fixed-window', 'sliding-log', 'sliding-counter'] as const) {
      const sim = new RateLimiterSim(settings({ algorithm }));
      sim.setRate(4);
      run(sim, 10_500);
      expect(sim.rejected, algorithm).toBe(0);
      expect(sim.achieved.has('steady'), algorithm).toBe(true);
    }
  });

  it('steady is not earned when the rate is above the limit', () => {
    const sim = new RateLimiterSim(settings());
    sim.setRate(8);
    run(sim, 12_000);
    expect(sim.rejected).toBeGreaterThan(0);
    expect(sim.achieved.has('steady')).toBe(false);
  });

  it('a token bucket slightly above its refill rate drains, then starts rejecting', () => {
    const sim = new RateLimiterSim(settings());
    sim.setRate(6);
    run(sim, 3000);
    expect(sim.rejected).toBe(0);
    run(sim, 5000);
    expect(sim.rejected).toBeGreaterThan(0);
  });
});

describe('Retry-After hints', () => {
  const algorithms: Algorithm[] = ['token-bucket', 'fixed-window', 'sliding-log', 'sliding-counter'];
  for (const algorithm of algorithms) {
    it(`${algorithm}: a rejected request is allowed exactly when Retry-After says, not a millisecond earlier`, () => {
      for (const limit of [2, 5, 7]) {
        const random = createRandom(limit);
        const limiter = createLimiter({ algorithm, limit, capacity: limit + 1 });
        let now = 0;
        let checked = 0;
        for (let i = 0; i < 400; i++) {
          now += Math.floor(random() * 120);
          const d = limiter.decide(now);
          if (d.allowed) continue;
          const wait = d.retryAfterMs!;
          expect(wait).toBeGreaterThan(0);
          // Rejections do not change limiter state, so probing is safe.
          expect(limiter.decide(now + wait - 1).allowed).toBe(false);
          now += wait;
          expect(limiter.decide(now).allowed).toBe(true);
          checked++;
        }
        expect(checked).toBeGreaterThan(5);
      }
    });
  }
});
