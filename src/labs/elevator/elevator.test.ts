import { describe, expect, it } from 'vitest';
import { createRandom } from '../kit/useSimulationClock';
// Imported from the kit file directly (not the kit index) so the test does not load React components.
import {
  DOOR_TICKS,
  ElevatorSim,
  PRESET,
  STARVE_OVERTAKES,
  TOP_FLOOR,
  allStrategiesCompared,
  fcfs,
  look,
  newPresetSim,
  requestsBeyond,
  resultOf,
  runToEnd,
  sstf,
  type CarView,
  type Direction,
  type ElevatorRequest,
  type Motion,
  type PresetResult,
  type StrategyId,
  type TickEvent,
} from './elevatorModel';

/** Builds a car view by hand. Requests are listed oldest first. */
function car(floor: number, motion: Motion, requests: (number | [number, Direction])[]): CarView {
  const pending: ElevatorRequest[] = requests.map((r, i) => {
    const [f, dir] = typeof r === 'number' ? [r, null] : r;
    return { id: i + 1, floor: f, kind: dir ? 'hall' : 'car', dir, createdAt: i, overtakenBy: 0 };
  });
  return { floor, motion, pending };
}

const STRATEGY_IDS: StrategyId[] = ['fcfs', 'sstf', 'look'];

/** Steps until `done` is true (or a safety limit). */
function stepUntil(sim: ElevatorSim, done: (e: TickEvent) => boolean, limit = 100): void {
  for (let i = 0; i < limit; i++) if (done(sim.step())) return;
  throw new Error('condition never reached');
}

describe('FCFS: next stop', () => {
  it('goes to the oldest request, even when a newer one is nearer', () => {
    expect(fcfs.choose(car(5, 'idle', [8, 6]))).toEqual({ kind: 'move', dir: 'up', target: 8 });
    expect(fcfs.choose(car(5, 'up', [2, 6]))).toEqual({ kind: 'move', dir: 'down', target: 2 });
  });

  it('opens the doors when the oldest request is at the car, and idles with none', () => {
    expect(fcfs.choose(car(3, 'up', [3, 9])).kind).toBe('serve');
    expect(fcfs.choose(car(3, 'up', []))).toEqual({ kind: 'idle' });
  });

  it('serves everyone at the floor when the doors open', () => {
    const view = car(4, 'up', [4, [4, 'down'], 7]);
    expect(fcfs.servedHere(view, 'up').map((r) => r.id)).toEqual([1, 2]);
  });
});

describe('SSTF: next stop', () => {
  it('goes to the nearest request, whatever its age', () => {
    expect(sstf.choose(car(5, 'idle', [9, 3, 6]))).toEqual({ kind: 'move', dir: 'up', target: 6 });
    expect(sstf.choose(car(5, 'up', [9, 4]))).toEqual({ kind: 'move', dir: 'down', target: 4 });
  });

  it('on a tie keeps its current direction', () => {
    expect(sstf.choose(car(5, 'up', [3, 7]))).toEqual({ kind: 'move', dir: 'up', target: 7 });
    expect(sstf.choose(car(5, 'down', [7, 3]))).toEqual({ kind: 'move', dir: 'down', target: 3 });
  });

  it('on a tie while idle takes the older request', () => {
    expect(sstf.choose(car(5, 'idle', [7, 3]))).toEqual({ kind: 'move', dir: 'up', target: 7 });
    expect(sstf.choose(car(5, 'idle', [3, 7]))).toEqual({ kind: 'move', dir: 'down', target: 3 });
  });

  it('stops for a request at its own floor', () => {
    expect(sstf.choose(car(2, 'down', [8, 2])).kind).toBe('serve');
  });
});

describe('LOOK: next stop', () => {
  it('keeps going while requests remain ahead', () => {
    expect(look.choose(car(5, 'up', [2, 7]))).toEqual({ kind: 'move', dir: 'up', target: 7 });
    expect(look.choose(car(5, 'down', [7, 4, 1]))).toEqual({ kind: 'move', dir: 'down', target: 4 });
  });

  it('reverses only when nothing is left ahead', () => {
    expect(look.choose(car(5, 'up', [2, 3]))).toEqual({ kind: 'move', dir: 'down', target: 3 });
  });

  it('passes a hall call going the other way while requests remain beyond it', () => {
    expect(look.choose(car(5, 'up', [[7, 'down'], 8]))).toEqual({ kind: 'move', dir: 'up', target: 8 });
  });

  it('stops for a hall call going the other way at the turning point', () => {
    expect(look.choose(car(5, 'up', [[7, 'down'], 2]))).toEqual({ kind: 'move', dir: 'up', target: 7 });
  });

  it('stops for car calls and same-direction hall calls on the way', () => {
    expect(look.choose(car(2, 'up', [9, [4, 'up']]))).toEqual({ kind: 'move', dir: 'up', target: 4 });
    expect(look.choose(car(2, 'up', [9, 6]))).toEqual({ kind: 'move', dir: 'up', target: 6 });
  });

  it('sets off from idle toward the oldest request, stopping on the way', () => {
    expect(look.choose(car(5, 'idle', [2, 8]))).toEqual({ kind: 'move', dir: 'down', target: 2 });
    expect(look.choose(car(5, 'idle', [8, 6]))).toEqual({ kind: 'move', dir: 'up', target: 6 });
  });

  it('at its own floor serves a same-direction call now and leaves an opposite one for later', () => {
    expect(look.choose(car(5, 'up', [[5, 'up'], 8]))).toEqual({ kind: 'serve', dir: 'up' });
    expect(look.choose(car(5, 'up', [[5, 'down'], 8]))).toEqual({ kind: 'move', dir: 'up', target: 8 });
  });

  it('boards only riders going its way, unless it turns around here', () => {
    const onTheWay = car(5, 'up', [5, [5, 'up'], [5, 'down'], 8]);
    expect(look.servedHere(onTheWay, 'up').map((r) => r.id)).toEqual([1, 2]);
    const turning = car(5, 'up', [5, [5, 'up'], [5, 'down'], 2]);
    expect(look.servedHere(turning, 'up').map((r) => r.id)).toEqual([1, 2, 3]);
  });

  it('turns at the last request, not at the end of the building (that would be SCAN)', () => {
    const sim = new ElevatorSim({ strategy: 'look', startFloor: 2 });
    sim.addRequest(6, 'car');
    sim.addRequest(1, 'car');
    let highest = sim.floor;
    runToEnd(sim);
    for (const r of sim.served) highest = Math.max(highest, r.floor);
    expect(highest).toBe(6);
    expect(sim.served.map((r) => r.floor)).toEqual([6, 1]);
    expect(sim.floorsTraveled).toBe(4 + 5);
  });
});

describe('ElevatorSim: clock, doors and waits', () => {
  it('moves one floor per tick and keeps the doors open for the door time', () => {
    const sim = new ElevatorSim({ strategy: 'fcfs' });
    sim.addRequest(3, 'car');
    expect(sim.motion).toBe('up');
    const floors: number[] = [];
    for (let i = 0; i < 3; i++) {
      sim.step();
      floors.push(sim.floor);
    }
    expect(floors).toEqual([1, 2, 3]);
    expect(sim.doorsOpen).toBe(true);
    expect(sim.served).toHaveLength(1);
    expect(sim.served[0]!.wait).toBe(3);
    for (let i = 0; i < DOOR_TICKS; i++) expect(sim.step().kind).toBe('doors');
    expect(sim.doorsOpen).toBe(false);
    expect(sim.step().kind).toBe('idle');
    expect(sim.motion).toBe('idle');
    expect(sim.floorsTraveled).toBe(3);
  });

  it('counts a stop on the way as door time for everyone behind it', () => {
    const sim = new ElevatorSim({ strategy: 'look' });
    sim.addRequest(6, 'car');
    sim.addRequest(3, 'car');
    runToEnd(sim);
    const waits = Object.fromEntries(sim.served.map((r) => [r.floor, r.wait]));
    expect(waits).toEqual({ 3: 3, 6: 3 + DOOR_TICKS + 3 });
  });

  it('ignores a button that is already lit and rejects buttons that do not exist', () => {
    const sim = new ElevatorSim({ strategy: 'sstf', startFloor: 5 });
    expect(sim.addRequest(8, 'car')).toBe('added');
    expect(sim.addRequest(8, 'car')).toBe('duplicate');
    expect(sim.addRequest(8, 'hall', 'down')).toBe('added');
    expect(sim.addRequest(TOP_FLOOR, 'hall', 'up')).toBe('invalid');
    expect(sim.addRequest(0, 'hall', 'down')).toBe('invalid');
    expect(sim.addRequest(10, 'car')).toBe('invalid');
    expect(sim.pending).toHaveLength(2);
  });

  it('serves a request at once when it is made at the floor where the doors are open', () => {
    const sim = new ElevatorSim({ strategy: 'fcfs' });
    sim.addRequest(1, 'car');
    sim.step();
    expect(sim.doorsOpen).toBe(true);
    expect(sim.addRequest(1, 'hall', 'up')).toBe('served');
    expect(sim.served.at(-1)!.wait).toBe(0);
  });

  it('LOOK does not board a rider going the other way while it still has work ahead', () => {
    const sim = new ElevatorSim({ strategy: 'look' });
    sim.addRequest(1, 'car');
    sim.addRequest(5, 'car');
    sim.step();
    expect(sim.doorsOpen).toBe(true);
    expect(sim.addRequest(1, 'hall', 'down')).toBe('added');
  });

  it('keeps position, direction and requests when the strategy is swapped', () => {
    const sim = new ElevatorSim({ strategy: 'fcfs' });
    sim.addRequest(8, 'car');
    sim.addRequest(2, 'car');
    sim.step();
    sim.setStrategy('sstf');
    expect(sim.floor).toBe(1);
    expect(sim.pending.map((r) => r.floor)).toEqual([8, 2]);
    sim.step();
    expect(sim.floor).toBe(2);
    expect(sim.served.map((r) => r.floor)).toEqual([2]);
  });

  it('predicts the stop order if nothing new arrives', () => {
    const fcfsSim = new ElevatorSim({ strategy: 'fcfs', startFloor: 5 });
    [9, 2, 6].forEach((f) => fcfsSim.addRequest(f, 'car'));
    expect(fcfsSim.plannedStops()).toEqual([9, 2, 6]);
    const sstfSim = new ElevatorSim({ strategy: 'sstf', startFloor: 5 });
    [9, 2, 6].forEach((f) => sstfSim.addRequest(f, 'car'));
    expect(sstfSim.plannedStops()).toEqual([6, 9, 2]);
    const lookSim = new ElevatorSim({ strategy: 'look', startFloor: 5 });
    [9, 2, 6].forEach((f) => lookSim.addRequest(f, 'car'));
    expect(lookSim.plannedStops()).toEqual([6, 9, 2]);
    // Planning does not change the real car.
    expect(lookSim.time).toBe(0);
    expect(lookSim.pending).toHaveLength(3);
  });
});

describe('ElevatorSim: invariants under random traffic', () => {
  function randomRun(id: StrategyId, seed: number) {
    const random = createRandom(seed);
    const sim = new ElevatorSim({ strategy: id, startFloor: Math.floor(random() * 10) });
    const moves: { e: Extract<TickEvent, { kind: 'move' }>; aheadBefore: number; lastDir: Direction | null }[] = [];
    /** For every stop: the ids served, and the oldest request waiting just before that tick. */
    const stops: { served: number[]; oldestBefore: number | undefined }[] = [];
    let lastDir: Direction | null = null;
    for (let t = 0; t < 400 && (t < 60 || !sim.finished); t++) {
      if (t < 60 && random() < 0.35) {
        const floor = Math.floor(random() * 10);
        if (random() < 0.5) sim.addRequest(floor, 'car');
        else sim.addRequest(floor, 'hall', floor === TOP_FLOOR ? 'down' : floor === 0 ? 'up' : random() < 0.5 ? 'up' : 'down');
      }
      const aheadBefore = lastDir ? requestsBeyond(sim.pending, sim.floor, lastDir).length : 0;
      const oldestBefore = sim.pending[0]?.id;
      const e = sim.step();
      const served = e.kind === 'serve' ? e.served : e.kind === 'move' ? e.stopped : null;
      if (served) stops.push({ served: served.map((r) => r.id), oldestBefore });
      if (e.kind === 'move') {
        moves.push({ e, aheadBefore, lastDir });
        lastDir = e.dir;
      } else if (e.kind === 'idle') lastDir = null;
    }
    return { sim, moves, stops };
  }

  it('every strategy moves one floor at a time, stays in the building and eventually serves everything', () => {
    for (const id of STRATEGY_IDS) {
      for (let seed = 1; seed <= 20; seed++) {
        const { sim, moves } = randomRun(id, seed);
        expect(sim.finished).toBe(true);
        for (const { e } of moves) {
          expect(Math.abs(e.to - e.from)).toBe(1);
          expect(e.to).toBeGreaterThanOrEqual(0);
          expect(e.to).toBeLessThanOrEqual(TOP_FLOOR);
        }
        expect(sim.floorsTraveled).toBe(moves.length);
        for (const r of sim.served) expect(r.wait).toBe(r.servedAt - r.createdAt);
      }
    }
  });

  it('LOOK only reverses when no request is left ahead', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const { moves } = randomRun('look', seed);
      for (const { e, aheadBefore } of moves) if (e.reversed) expect(aheadBefore).toBe(0);
      expect(moves.some((m) => m.e.reversed)).toBe(true);
    }
  });

  it('FCFS stops only for the oldest waiting request (others at that floor board with it)', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const { stops } = randomRun('fcfs', seed);
      expect(stops.length).toBeGreaterThan(3);
      for (const stop of stops) expect(stop.served).toContain(stop.oldestBefore);
    }
  });

  it('SSTF never passes a waiting request: every floor it reaches with a request is a stop', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const { moves } = randomRun('sstf', seed);
      for (const { e } of moves) expect(e.passed).toEqual([]);
    }
  });
});

describe('Preset: same requests, different strategy', () => {
  const results = Object.fromEntries(STRATEGY_IDS.map((id) => [id, resultOf(runToEnd(newPresetSim(id)))])) as Record<StrategyId, PresetResult>;

  it('every strategy serves every preset request (no button is pressed twice)', () => {
    for (const id of STRATEGY_IDS) {
      const sim = runToEnd(newPresetSim(id));
      expect(sim.finished).toBe(true);
      expect(sim.served).toHaveLength(PRESET.length);
    }
  });

  it('is deterministic', () => {
    for (const id of STRATEGY_IDS) expect(resultOf(runToEnd(newPresetSim(id)))).toEqual(results[id]);
  });

  it('matches the hand-checked totals', () => {
    expect(results.fcfs).toEqual({ floorsTraveled: 20, avgWait: 101 / 8, maxWait: 22, finishedAt: 30 });
    expect(results.sstf).toEqual({ floorsTraveled: 13, avgWait: 65 / 8, maxWait: 27, finishedAt: 27 });
    expect(results.look).toEqual({ floorsTraveled: 15, avgWait: 91 / 8, maxWait: 18, finishedAt: 27 });
  });

  it('tells the textbook story: FCFS wanders, SSTF is quick on average but starves floor 9, LOOK is fair', () => {
    expect(results.fcfs.floorsTraveled).toBeGreaterThan(results.look.floorsTraveled);
    expect(results.sstf.floorsTraveled).toBeLessThan(results.fcfs.floorsTraveled);
    expect(results.sstf.avgWait).toBeLessThan(results.look.avgWait);
    expect(results.look.avgWait).toBeLessThan(results.fcfs.avgWait);
    expect(results.sstf.maxWait).toBeGreaterThan(results.fcfs.maxWait);
    expect(results.look.maxWait).toBeLessThan(results.sstf.maxWait);
    const sstfSim = runToEnd(newPresetSim('sstf'));
    expect(sstfSim.served.at(-1)!.floor).toBe(9);
  });
});

describe('Missions are achievable with the lab controls', () => {
  it('fcfs-pass: a far request, then a nearer one on the way', () => {
    const sim = new ElevatorSim({ strategy: 'fcfs' });
    sim.addRequest(8, 'car');
    sim.step();
    sim.addRequest(3, 'car');
    runToEnd(sim);
    expect(sim.achieved.has('fcfs-pass')).toBe(true);
    expect(sim.served.map((r) => r.floor)).toEqual([8, 3]);
  });

  it('sstf-starve: a far request, then requests near the car keep jumping ahead', () => {
    const sim = new ElevatorSim({ strategy: 'sstf' });
    sim.addRequest(9, 'car');
    sim.addRequest(2, 'car');
    for (const floor of [1, 3]) {
      const before = sim.served.length;
      stepUntil(sim, () => sim.served.length > before);
      sim.addRequest(floor, 'car');
    }
    stepUntil(sim, () => sim.served.length === 3);
    expect(sim.served.map((r) => r.floor)).toEqual([2, 1, 3]);
    const far = sim.pending.find((r) => r.floor === 9)!;
    expect(far.overtakenBy).toBe(STARVE_OVERTAKES);
    expect(sim.achieved.has('sstf-starve')).toBe(true);
  });

  it('sstf-starve is not earned by a far request with no competition', () => {
    const sim = new ElevatorSim({ strategy: 'sstf' });
    sim.addRequest(9, 'car');
    sim.addRequest(2, 'car');
    runToEnd(sim);
    expect(sim.achieved.has('sstf-starve')).toBe(false);
  });

  it('look-on-the-way: a far request, then one between the car and it', () => {
    const sim = new ElevatorSim({ strategy: 'look' });
    sim.addRequest(8, 'car');
    sim.step();
    sim.addRequest(4, 'car');
    runToEnd(sim);
    expect(sim.achieved.has('look-on-the-way')).toBe(true);
    expect(sim.served.map((r) => r.floor)).toEqual([4, 8]);
  });

  it('look-direction: a down call on a floor the car passes on its way up', () => {
    const sim = new ElevatorSim({ strategy: 'look' });
    sim.addRequest(8, 'car');
    sim.addRequest(5, 'hall', 'down');
    runToEnd(sim);
    expect(sim.achieved.has('look-direction')).toBe(true);
    expect(sim.served.map((r) => r.floor)).toEqual([8, 5]);
  });

  it('the same request lists do not earn another strategy its missions', () => {
    const sim = new ElevatorSim({ strategy: 'sstf' });
    sim.addRequest(8, 'car');
    sim.addRequest(5, 'hall', 'down');
    runToEnd(sim);
    expect([...sim.achieved]).toEqual([]);
  });

  it('compare: the preset run under all three strategies', () => {
    const results: Partial<Record<StrategyId, PresetResult>> = {};
    for (const id of STRATEGY_IDS) {
      expect(allStrategiesCompared(results)).toBe(false);
      results[id] = resultOf(runToEnd(newPresetSim(id)));
    }
    expect(allStrategiesCompared(results)).toBe(true);
  });

  it('running the preset shows each strategy its own lesson', () => {
    expect(runToEnd(newPresetSim('fcfs')).achieved.has('fcfs-pass')).toBe(true);
    expect(runToEnd(newPresetSim('sstf')).achieved.has('sstf-starve')).toBe(true);
    const lookSim = runToEnd(newPresetSim('look'));
    expect(lookSim.achieved.has('look-on-the-way')).toBe(true);
    expect(lookSim.achieved.has('look-direction')).toBe(true);
  });
});

describe('Narration', () => {
  it('explains LOOK keeping its direction and who waits', () => {
    const sim = new ElevatorSim({ strategy: 'look', startFloor: 4 });
    sim.addRequest(7, 'car');
    sim.step();
    sim.addRequest(2, 'car');
    sim.step();
    expect(sim.narration?.text).toBe('LOOK keeps going up: floor 7 is still ahead. Floor 2 waits until the car turns around.');
  });

  it('mentions SCAN when LOOK turns before the end of the building', () => {
    const sim = new ElevatorSim({ strategy: 'look', startFloor: 4 });
    sim.addRequest(6, 'car');
    sim.addRequest(1, 'car');
    stepUntil(sim, () => sim.doorsOpen);
    expect(sim.narration?.text).toContain('SCAN would first go on to floor 9');
  });

  it('explains FCFS passing a newer request', () => {
    const sim = new ElevatorSim({ strategy: 'fcfs' });
    sim.addRequest(8, 'car');
    sim.addRequest(1, 'car');
    sim.step();
    expect(sim.narration?.text).toBe('FCFS passes floor 1 without stopping. That request is newer than floor 8, so it waits its turn.');
  });

  it('explains SSTF picking the nearest request', () => {
    const sim = new ElevatorSim({ strategy: 'sstf', startFloor: 5 });
    sim.addRequest(9, 'car');
    sim.addRequest(3, 'car');
    sim.step();
    expect(sim.narration?.text).toBe('SSTF goes down to floor 3, the nearest request (2 floors away). Floor 9 is 5 floors away, so it waits.');
  });

  it('keeps the previous explanation while an idle car has nothing to do', () => {
    const sim = new ElevatorSim({ strategy: 'fcfs' });
    for (let i = 0; i < 5; i++) sim.step();
    expect(sim.narration).toBeNull();
    sim.addRequest(1, 'car');
    stepUntil(sim, (e) => e.kind === 'idle');
    expect(sim.narration?.text).toBe('No requests left. The car waits at floor 1 with its doors closed.');
  });

  it('explains a strategy swap', () => {
    const sim = new ElevatorSim({ strategy: 'fcfs' });
    sim.addRequest(4, 'car');
    sim.addRequest(7, 'car');
    sim.setStrategy('look');
    expect(sim.narration?.text).toBe('Now using LOOK. The car keeps its floor and its 2 waiting requests; only the rule for choosing the next stop changed.');
  });

  it('uses plain punctuation (no em dashes, no exclamation marks)', () => {
    for (const id of STRATEGY_IDS) {
      const sim = newPresetSim(id);
      while (!sim.finished) {
        sim.step();
        expect(sim.narration?.text ?? '').not.toMatch(/[—–!]/);
      }
    }
  });
});
