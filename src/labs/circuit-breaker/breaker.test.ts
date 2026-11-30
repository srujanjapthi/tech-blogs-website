import { describe, expect, it } from 'vitest';
import { createRandom } from '../kit/useSimulationClock';
import {
  BreakerSim,
  CALL_TIMEOUT_MS,
  HALF_OPEN_SUCCESSES,
  MIN_CALLS,
  POOL_SIZE,
  earnedMissions,
  type BreakerConfig,
  type MissionId,
  type Transition,
  type WindowMetrics,
} from './breakerModel';

const base: BreakerConfig = { dependency: 'healthy', breakerOn: true, threshold: 0.5, cooldownMs: 5000, fallback: false };

/** Runs the sim like the lab does (16 ms frames) and collects everything that happened. */
function run(sim: BreakerSim, config: BreakerConfig, ms: number, missions?: Set<MissionId>) {
  const windows: WindowMetrics[] = [];
  const transitions: Transition[] = [];
  let pending: Transition[] = [];
  for (let t = 0; t < ms; t += 16) {
    const out = sim.step(16, config);
    transitions.push(...out.transitions);
    pending.push(...out.transitions);
    if (out.metrics) {
      windows.push(out.metrics);
      if (missions) earnedMissions(out.metrics, pending, config).forEach((id) => missions.add(id));
      pending = [];
    }
  }
  return { windows, transitions };
}

const newSim = () => new BreakerSim(createRandom(3));

describe('BreakerSim: healthy dependency', () => {
  it('serves every request quickly with the breaker closed', () => {
    const sim = newSim();
    const { windows, transitions } = run(sim, base, 5000);
    expect(transitions).toEqual([]);
    expect(sim.state).toBe('closed');
    const last = windows.at(-1)!;
    expect(last.servedRate).toBe(1);
    expect(last.ok).toBeGreaterThan(15);
    expect(last.avgLatencyMs).toBeLessThan(70);
    expect(last.maxThreadsBusy).toBeLessThanOrEqual(3);
  });
});

describe('BreakerSim: state transitions', () => {
  it('opens once the failure rate reaches the threshold', () => {
    const sim = newSim();
    const { transitions } = run(sim, { ...base, dependency: 'failing' }, 1000);
    const opened = transitions.find((t) => t.kind === 'opened');
    expect(opened).toBeDefined();
    expect(opened!.calls).toBe(MIN_CALLS);
    expect(opened!.failures! / opened!.calls!).toBeGreaterThanOrEqual(0.5);
    expect(sim.state).toBe('open');
  });

  it('does not open before it has seen the minimum number of calls', () => {
    const sim = newSim();
    // 20 req/s: in 200 ms only about 4 calls have completed.
    const { transitions } = run(sim, { ...base, dependency: 'failing' }, 200);
    expect(sim.window.length).toBeLessThan(MIN_CALLS);
    expect(transitions).toEqual([]);
    expect(sim.state).toBe('closed');
  });

  it('does not open while failures stay below the threshold', () => {
    const sim = newSim();
    // 8 healthy calls, then failures start: at 80% threshold it needs 8 of 10 failures.
    run(sim, base, 400);
    const { transitions } = run(sim, { ...base, dependency: 'failing', threshold: 0.8 }, 300);
    expect(transitions).toEqual([]);
    expect(sim.failuresInWindow()).toBeGreaterThan(0);
    expect(sim.state).toBe('closed');
  });

  it('short-circuits calls while open without using threads or touching the dependency', () => {
    const sim = newSim();
    run(sim, { ...base, dependency: 'failing' }, 1000);
    expect(sim.state).toBe('open');
    const out = sim.step(1000, { ...base, dependency: 'failing' });
    expect(out.events.every((e) => e.kind === 'short-circuit')).toBe(true);
    expect(out.events.length).toBe(20);
    expect(sim.threadsBusy).toBe(0);
  });

  it('goes half-open after the cool-down, and closes after enough successful trials', () => {
    const sim = newSim();
    run(sim, { ...base, dependency: 'failing', cooldownMs: 3000 }, 1000);
    expect(sim.state).toBe('open');
    const { transitions } = run(sim, { ...base, dependency: 'healthy', cooldownMs: 3000 }, 3500);
    const kinds = transitions.map((t) => t.kind);
    expect(kinds).toEqual(['half-open', 'closed']);
    const halfOpenAt = transitions[0]!.at;
    const closedAt = transitions[1]!.at;
    // Trials go one at a time, ~50 ms each, so closing takes a few hundred ms at most.
    expect(closedAt - halfOpenAt).toBeLessThan(400);
    expect(sim.state).toBe('closed');
  });

  it('lets only one trial call through at a time while half-open', () => {
    const sim = newSim();
    run(sim, { ...base, dependency: 'failing', cooldownMs: 2000 }, 1000);
    // Slow dependency: the first trial hangs, so everything else is short-circuited meanwhile.
    run(sim, { ...base, dependency: 'slow', cooldownMs: 2000 }, 1800);
    expect(sim.state).toBe('half-open');
    expect(sim.inFlight.filter((c) => c.trial).length).toBe(1);
    expect(sim.threadsBusy).toBe(1);
  });

  it('reopens with a fresh cool-down when a trial fails', () => {
    const sim = newSim();
    run(sim, { ...base, dependency: 'failing', cooldownMs: 2000 }, 1000);
    const { transitions } = run(sim, { ...base, dependency: 'failing', cooldownMs: 2000 }, 2000);
    expect(transitions.map((t) => t.kind)).toEqual(['half-open', 'reopened']);
    expect(sim.state).toBe('open');
    expect(sim.openedAt).toBe(transitions[1]!.at);
    expect(sim.cooldownRemaining({ ...base, cooldownMs: 2000 })).toBeCloseTo(sim.openedAt + 2000 - sim.now);
  });

  it(`needs ${HALF_OPEN_SUCCESSES} successes in a row: a failure in between reopens it`, () => {
    const sim = newSim();
    run(sim, { ...base, dependency: 'failing', cooldownMs: 2000 }, 1000);
    run(sim, { ...base, dependency: 'failing', cooldownMs: 2000 }, 1500);
    // Now half-open is close. One healthy trial, then failures again.
    let opened = false;
    let successes = 0;
    for (let t = 0; t < 2000 && !opened; t += 16) {
      const dep = successes >= 1 ? 'failing' : 'healthy';
      const out = sim.step(16, { ...base, dependency: dep, cooldownMs: 2000 });
      if (sim.state === 'half-open') successes = sim.halfOpenSuccesses;
      if (out.transitions.some((tr) => tr.kind === 'reopened')) opened = true;
      expect(out.transitions.some((tr) => tr.kind === 'closed')).toBe(false);
    }
    expect(opened).toBe(true);
  });

  it('turning the breaker off resets it to closed', () => {
    const sim = newSim();
    run(sim, { ...base, dependency: 'failing' }, 1000);
    expect(sim.state).toBe('open');
    run(sim, { ...base, dependency: 'failing', breakerOn: false }, 100);
    expect(sim.state).toBe('closed');
  });
});

describe('BreakerSim: details the view relies on', () => {
  it('a trial left over from before the breaker was switched off does not judge a later half-open period', () => {
    const sim = newSim();
    const slowCfg = { ...base, dependency: 'slow' as const, cooldownMs: 2000 };
    run(sim, { ...base, dependency: 'failing', cooldownMs: 2000 }, 1000);
    run(sim, slowCfg, 1800); // half-open; the trial now hangs for 2 s
    expect(sim.state).toBe('half-open');
    expect(sim.inFlight.some((c) => c.trial)).toBe(true);
    run(sim, { ...slowCfg, breakerOn: false }, 32);
    expect(sim.inFlight.some((c) => c.trial)).toBe(false);
  });

  it('keeps each call on the same worker thread until it ends', () => {
    const sim = newSim();
    const slots = new Map<number, number>();
    for (let t = 0; t < 4000; t += 16) {
      sim.step(16, { ...base, dependency: t < 2000 ? 'healthy' : 'slow', breakerOn: false });
      const used = new Set<number>();
      for (const c of sim.inFlight) {
        if (slots.has(c.id)) expect(c.slot).toBe(slots.get(c.id));
        slots.set(c.id, c.slot);
        expect(c.slot).toBeGreaterThanOrEqual(0);
        expect(c.slot).toBeLessThan(POOL_SIZE);
        expect(used.has(c.slot)).toBe(false);
        used.add(c.slot);
      }
    }
  });

  it('reports slow answers while calls are still hanging, not only once they time out', () => {
    const sim = newSim();
    const { windows } = run(sim, { ...base, dependency: 'slow', breakerOn: false }, 1500);
    // After one second, every thread has waited about a second and no call has finished yet.
    expect(windows[0]!.maxLatencyMs).toBeGreaterThan(400);
  });
});

describe('BreakerSim: thread pool', () => {
  it('a slow dependency with no breaker exhausts every thread and requests get rejected', () => {
    const sim = newSim();
    const { windows } = run(sim, { ...base, dependency: 'slow', breakerOn: false }, 6000);
    const last = windows.at(-1)!;
    expect(last.maxThreadsBusy).toBe(POOL_SIZE);
    expect(last.avgThreadsBusy).toBeGreaterThan(POOL_SIZE - 0.5);
    expect(last.poolRejected).toBeGreaterThanOrEqual(10);
    expect(last.servedRate).toBe(0);
  });

  it('with the breaker on, a slow dependency trips it and frees the threads', () => {
    const sim = newSim();
    const { windows, transitions } = run(sim, { ...base, dependency: 'slow' }, 7000);
    expect(transitions[0]?.kind).toBe('opened');
    // First timeouts arrive after the call timeout; the breaker opens soon after.
    expect(transitions[0]!.at).toBeGreaterThanOrEqual(CALL_TIMEOUT_MS);
    expect(transitions[0]!.at).toBeLessThan(CALL_TIMEOUT_MS + 500);
    const last = windows.at(-1)!;
    expect(last.maxThreadsBusy).toBe(0);
    expect(last.poolRejected).toBe(0);
    expect(last.avgLatencyMs).toBeLessThan(5);
  });

  it('the fallback keeps users served while the breaker is open', () => {
    const sim = newSim();
    const config = { ...base, dependency: 'slow' as const, fallback: true };
    const { windows } = run(sim, config, 5000);
    const last = windows.at(-1)!;
    expect(last.openShare).toBe(1);
    expect(last.servedRate).toBe(1);
    expect(last.degraded).toBe(last.total);
  });

  it('without the fallback, users get fast errors while the breaker is open', () => {
    const sim = newSim();
    const { windows } = run(sim, { ...base, dependency: 'slow' }, 5000);
    const last = windows.at(-1)!;
    expect(last.servedRate).toBe(0);
    expect(last.shortCircuitErrors).toBe(last.total);
  });
});

describe('BreakerSim: every mission is achievable with the lab controls', () => {
  it('exhaust: slow dependency, breaker off', () => {
    const done = new Set<MissionId>();
    run(newSim(), { ...base, breakerOn: false, dependency: 'slow' }, 4000, done);
    expect(done.has('exhaust')).toBe(true);
  });

  it('trip: make the dependency fail with the breaker on', () => {
    const done = new Set<MissionId>();
    run(newSim(), { ...base, dependency: 'failing' }, 2000, done);
    expect(done.has('trip')).toBe(true);
  });

  it('recover: heal the dependency and wait out the cool-down', () => {
    const done = new Set<MissionId>();
    const sim = newSim();
    run(sim, { ...base, dependency: 'slow' }, 3500, done);
    run(sim, { ...base, dependency: 'healthy' }, 7000, done);
    expect(done.has('trip')).toBe(true);
    expect(done.has('recover')).toBe(true);
  });

  it('fallback: keep 90%+ of users served while open', () => {
    const done = new Set<MissionId>();
    const sim = newSim();
    run(sim, { ...base, dependency: 'failing' }, 1000, done);
    run(sim, { ...base, dependency: 'failing', fallback: true }, 3000, done);
    expect(done.has('fallback')).toBe(true);
  });

  it('reopen: leave the dependency broken through a cool-down', () => {
    const done = new Set<MissionId>();
    run(newSim(), { ...base, dependency: 'failing', cooldownMs: 2000 }, 4000, done);
    expect(done.has('reopen')).toBe(true);
  });

  it('missions are not earned by a healthy system', () => {
    const done = new Set<MissionId>();
    run(newSim(), { ...base, fallback: true }, 10000, done);
    run(newSim(), { ...base, breakerOn: false }, 10000, done);
    expect([...done]).toEqual([]);
  });
});
