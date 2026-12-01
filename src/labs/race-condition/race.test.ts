import { describe, expect, it } from 'vitest';
import {
  MISSION_IDS,
  START_COUNT,
  THREADS,
  canStep,
  earnedMissions,
  initialRun,
  isFinished,
  outcomeOf,
  pickNext,
  programLines,
  runPolicy,
  runSequence,
  step,
  type MissionId,
  type Outcome,
  type RunState,
  type Scenario,
} from './raceModel';

/** Every reachable finished run, one per distinct interleaving of operations. */
function allRuns(start: RunState, check?: (before: RunState, after: RunState) => void): RunState[] {
  const finished: RunState[] = [];
  const visit = (s: RunState) => {
    if (isFinished(s)) {
      finished.push(s);
      return;
    }
    const runnable = THREADS.filter((id) => canStep(s, id));
    // With one lock, both threads can never be stuck at once.
    expect(runnable.length).toBeGreaterThan(0);
    for (const id of runnable) {
      const next = step(s, id);
      expect(next).not.toBe(s);
      check?.(s, next);
      visit(next);
    }
  };
  visit(start);
  return finished;
}

const tally = (runs: RunState[]) => {
  const counts = new Map<Outcome, number>();
  for (const r of runs) counts.set(outcomeOf(r), (counts.get(outcomeOf(r)) ?? 0) + 1);
  return counts;
};

describe('seat, no lock', () => {
  it('A then B books the seat once: B reads isFree = false and is told sold out', () => {
    const s = runPolicy(initialRun('seat', false), 'a-first');
    expect(s.log.map((e) => `${e.thread}:${e.op}`)).toEqual(['A:read', 'A:compute', 'A:write', 'B:read', 'B:compute']);
    expect(s.threads.A.outcome).toBe('booked');
    expect(s.threads.B.outcome).toBe('sold-out');
    expect(s.bookedBy).toBe('A');
    expect(outcomeOf(s)).toBe('one-booking');
  });

  it('A reads, B reads, A writes, B writes: a double booking where B overwrites A', () => {
    const s = runSequence(initialRun('seat', false), ['A', 'B', 'A', 'A', 'B', 'B']);
    expect(s.log.map((e) => `${e.thread}:${e.op}`)).toEqual(['A:read', 'B:read', 'A:compute', 'A:write', 'B:compute', 'B:write']);
    expect(s.threads.A.outcome).toBe('booked');
    expect(s.threads.B.outcome).toBe('booked');
    expect(s.bookedBy).toBe('B');
    expect(s.log.at(-1)!.lost).toBe(true);
    expect(outcomeOf(s)).toBe('double-booking');
  });

  it('taking turns produces a double booking', () => {
    const s = runPolicy(initialRun('seat', false), 'take-turns');
    expect(s.log.map((e) => `${e.thread}:${e.op}`)).toEqual(['A:read', 'B:read', 'A:compute', 'B:compute', 'A:write', 'B:write']);
    expect(outcomeOf(s)).toBe('double-booking');
  });

  it('a double booking happens exactly when both threads read before either writes', () => {
    const runs = allRuns(initialRun('seat', false));
    for (const r of runs) {
      const ops = r.log.map((e) => `${e.thread}:${e.op}`);
      const firstWrite = ops.findIndex((o) => o.endsWith(':write'));
      const bothReadFirst = ops.indexOf('A:read') < firstWrite && ops.indexOf('B:read') < firstWrite;
      expect(outcomeOf(r) === 'double-booking').toBe(bothReadFirst);
      // Someone always books: the first reader always sees a free seat.
      expect(r.bookedBy).not.toBeNull();
    }
    // Only the two fully serial orders are safe: 18 of the 20 interleavings double-book.
    expect(runs).toHaveLength(20);
    const counts = tally(runs);
    expect(counts.get('double-booking')).toBe(18);
    expect(counts.get('one-booking')).toBe(2);
  });
});

describe('seat, with the lock', () => {
  it('no interleaving produces a double booking, and only the lock holder touches the seat', () => {
    const runs = allRuns(initialRun('seat', true), (before, after) => {
      const e = after.log.at(-1)!;
      if (e.op === 'read' || e.op === 'compute' || e.op === 'write' || e.op === 'unlock') {
        expect(before.lockHolder).toBe(e.thread);
      }
      // Mutual exclusion: never both threads past lock() and before unlock().
      const inside = THREADS.filter((id) => {
        const n = after.threads[id].next;
        return n === 'read' || n === 'compute' || n === 'write' || n === 'unlock';
      });
      expect(inside.length).toBeLessThanOrEqual(1);
    });
    expect(runs).toHaveLength(10);
    for (const r of runs) {
      expect(outcomeOf(r)).toBe('one-booking');
      const booked = THREADS.filter((id) => r.threads[id].outcome === 'booked');
      expect(booked).toHaveLength(1);
      expect(r.bookedBy).toBe(booked[0]);
      expect(r.threads[booked[0] === 'A' ? 'B' : 'A'].outcome).toBe('sold-out');
      expect(r.lockHolder).toBeNull();
      expect(r.log.some((e) => e.lost)).toBe(false);
    }
  });

  it('a thread that calls lock() while the other holds it waits, then gets the lock after unlock()', () => {
    let s = runSequence(initialRun('seat', true), ['A', 'B']);
    expect(s.log.at(-1)!.blocked).toBe(true);
    expect(s.threads.B.waiting).toBe(true);
    expect(canStep(s, 'B')).toBe(false);
    expect(step(s, 'B')).toBe(s);
    s = runSequence(s, ['A', 'A', 'A', 'A']);
    expect(s.log.at(-1)!.op).toBe('unlock');
    expect(s.log.at(-1)!.woke).toBe(true);
    expect(s.threads.B.waiting).toBe(false);
    s = step(s, 'B');
    expect(s.lockHolder).toBe('B');
    expect(s.log.at(-1)!.text).toContain('it was waiting for');
    s = runSequence(s, ['B', 'B', 'B']);
    expect(isFinished(s)).toBe(true);
    expect(s.threads.B.outcome).toBe('sold-out');
  });

  it('taking turns shows the second thread blocked on the lock', () => {
    const s = runPolicy(initialRun('seat', true), 'take-turns');
    expect(s.log.map((e) => `${e.thread}:${e.op}${e.blocked ? '(blocked)' : ''}`)).toEqual([
      'A:lock',
      'B:lock(blocked)',
      'A:read',
      'A:compute',
      'A:write',
      'A:unlock',
      'B:lock',
      'B:read',
      'B:compute',
      'B:unlock',
    ]);
  });
});

describe('count++, read-add-write', () => {
  it('without the lock, 18 of the 20 interleavings lose an update', () => {
    const runs = allRuns(initialRun('counter', false));
    expect(runs).toHaveLength(20);
    const counts = tally(runs);
    expect(counts.get('lost-update')).toBe(18);
    expect(counts.get('correct-count')).toBe(2);
    for (const r of runs) expect(r.count).toBe(outcomeOf(r) === 'lost-update' ? START_COUNT + 1 : START_COUNT + 2);
  });

  it('taking turns loses an update and flags the overwriting write', () => {
    const s = runPolicy(initialRun('counter', false), 'take-turns');
    expect(s.count).toBe(START_COUNT + 1);
    expect(s.log.at(-1)!.lost).toBe(true);
    expect(s.log.at(-1)!.text).toContain('lost update');
  });

  it('with the lock, every interleaving ends at count = 2', () => {
    const runs = allRuns(initialRun('counter', true));
    expect(runs).toHaveLength(10);
    for (const r of runs) {
      expect(r.count).toBe(START_COUNT + 2);
      expect(outcomeOf(r)).toBe('correct-count');
    }
  });
});

describe('schedules and program text', () => {
  it('pickNext follows the policy and falls back to the only runnable thread', () => {
    const s = initialRun('seat', false);
    expect(pickNext(s, 'a-first')).toBe('A');
    expect(pickNext(s, 'b-first')).toBe('B');
    expect(pickNext(s, 'take-turns')).toBe('A');
    expect(pickNext(step(s, 'A'), 'take-turns')).toBe('B');
    const blocked = runSequence(initialRun('seat', true), ['A', 'B']);
    expect(pickNext(blocked, 'b-first')).toBe('A');
    expect(pickNext(runPolicy(s, 'a-first'), 'a-first')).toBeNull();
  });

  it('B first mirrors A first', () => {
    const s = runPolicy(initialRun('seat', false), 'b-first');
    expect(s.bookedBy).toBe('B');
    expect(s.threads.A.outcome).toBe('sold-out');
  });

  it('every operation a thread runs appears in its program listing', () => {
    for (const scenario of ['seat', 'counter'] as Scenario[]) {
      for (const lockOn of [false, true]) {
        const ops = new Set(programLines(scenario, lockOn).map((l) => l.op));
        for (const r of allRuns(initialRun(scenario, lockOn))) for (const e of r.log) expect(ops.has(e.op)).toBe(true);
      }
    }
  });
});

describe('narration', () => {
  it('explains the stale read in plain words', () => {
    const s = runSequence(initialRun('seat', false), ['A', 'B']);
    expect(s.log.at(-1)!.text).toBe('Thread B reads isFree = true. It does not know Thread A is about to book the seat.');
  });

  it('calls out the double booking and the blocked thread', () => {
    const dbl = runPolicy(initialRun('seat', false), 'take-turns');
    expect(dbl.log.at(-1)!.text).toContain('double booking');
    expect(dbl.log.at(-1)!.tone).toBe('error');
    const wait = runSequence(initialRun('seat', true), ['A', 'B']);
    expect(wait.log.at(-1)!.text).toContain('is blocked');
    expect(wait.log.at(-1)!.tone).toBe('warn');
  });

  it('never uses em dashes or exclamation marks', () => {
    for (const scenario of ['seat', 'counter'] as Scenario[]) {
      for (const lockOn of [false, true]) {
        for (const r of allRuns(initialRun(scenario, lockOn))) {
          for (const e of r.log) expect(e.text).not.toMatch(/[—–!]/);
        }
      }
    }
  });
});

describe('missions', () => {
  const earnedFrom = (states: RunState[]) => {
    const done = new Set<MissionId>();
    for (const s of states) earnedMissions(s).forEach((m) => done.add(m));
    return done;
  };

  it('each mission is achievable', () => {
    const doubleBooking = runPolicy(initialRun('seat', false), 'take-turns');
    expect(earnedMissions(doubleBooking)).toContain('double-booking');

    const safeOrder = runPolicy(initialRun('seat', false), 'a-first');
    expect(earnedMissions(safeOrder)).toContain('safe-order');

    const waiting = runSequence(initialRun('seat', true), ['A', 'B']);
    expect(earnedMissions(waiting)).toContain('lock-wait');

    const lockSafe = runPolicy(initialRun('seat', true), 'take-turns');
    expect(earnedMissions(lockSafe)).toContain('lock-safe');

    const lost = runPolicy(initialRun('counter', false), 'take-turns');
    expect(earnedMissions(lost)).toContain('lost-update');

    expect([...earnedFrom([doubleBooking, safeOrder, waiting, lockSafe, lost])].sort()).toEqual([...MISSION_IDS].sort());
  });

  it('missions do not tick early or for the wrong reason', () => {
    expect(earnedMissions(initialRun('seat', false))).toEqual([]);
    // A run in progress earns nothing, even when it is heading for a double booking.
    expect(earnedMissions(runSequence(initialRun('seat', false), ['A', 'B', 'A', 'B', 'A']))).toEqual([]);
    // The lock never earns the no-lock missions.
    for (const r of allRuns(initialRun('seat', true))) {
      expect(earnedMissions(r)).not.toContain('safe-order');
      expect(earnedMissions(r)).not.toContain('double-booking');
    }
    // A correct count is not a lost update.
    expect(earnedMissions(runPolicy(initialRun('counter', false), 'a-first'))).toEqual([]);
  });
});
