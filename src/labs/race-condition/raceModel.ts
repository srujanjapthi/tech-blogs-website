/**
 * Race condition lab model: two threads run the same short program against
 * shared state, one operation at a time, in whatever order the learner picks.
 *
 * Scenarios:
 * - seat: check-then-act. `boolean free = seat.isFree(); if (free) seat.bookedBy = me;`
 * - counter: read-modify-write. `count++` split into read, add, write.
 *
 * With the lock on, each program is wrapped in `lock.lock()` / `lock.unlock()`.
 * A thread that calls lock() while the other holds it is blocked (waiting)
 * until the holder releases it; then it is woken and takes the lock on its
 * next step. Pure and deterministic: no React, no timers.
 */

export type ThreadId = 'A' | 'B';
export const THREADS: readonly ThreadId[] = ['A', 'B'];

export type Scenario = 'seat' | 'counter';
/** compute = "decide" (seat: evaluate `if (free)`) or "add" (counter: tmp + 1). */
export type Op = 'lock' | 'read' | 'compute' | 'write' | 'unlock';
export type Policy = 'a-first' | 'take-turns' | 'b-first';
export type Tone = 'neutral' | 'ok' | 'warn' | 'error';

/** The counter scenario starts here; two increments should end at START_COUNT + 2. */
export const START_COUNT = 0;

export interface ThreadState {
  /** The next operation this thread will run; null once it has finished. */
  next: Op | null;
  /** Blocked inside lock() because the other thread holds the lock. */
  waiting: boolean;
  /** Has been blocked on the lock at some point in this run. */
  waitedForLock: boolean;
  /** Seat: the value of isFree this thread read (its local copy). */
  sawFree: boolean | null;
  /** Counter: the value of count this thread read into tmp. */
  readValue: number | null;
  /** Counter: tmp after adding 1. */
  newValue: number | null;
  /** Seat: booked = wrote bookedBy (the customer was told "booked"); sold-out = skipped. Counter: incremented. */
  outcome: 'booked' | 'sold-out' | 'incremented' | null;
}

export interface StepEvent {
  thread: ThreadId;
  op: Op;
  /** A lock() call that found the lock taken. */
  blocked: boolean;
  /** An unlock() that woke the other, waiting thread. */
  woke: boolean;
  /** A write that replaced another thread's write without noticing it. */
  lost: boolean;
  /** Short label for the history table, e.g. "read isFree → true". */
  label: string;
  /** Shared state right after this step, e.g. "bookedBy = A". */
  shared: string;
  /** Lock holder right after this step. */
  lockHolder: ThreadId | null;
  /** Plain-English explanation of what just happened. */
  text: string;
  tone: Tone;
}

export interface RunState {
  scenario: Scenario;
  lockOn: boolean;
  /** Seat: who the seat record says booked it (null = free). */
  bookedBy: ThreadId | null;
  /** Counter: the shared count. */
  count: number;
  lockHolder: ThreadId | null;
  threads: Record<ThreadId, ThreadState>;
  log: readonly StepEvent[];
}

export type Outcome = 'running' | 'double-booking' | 'one-booking' | 'lost-update' | 'correct-count';

export type MissionId = 'double-booking' | 'safe-order' | 'lock-wait' | 'lock-safe' | 'lost-update';

export const MISSION_IDS: readonly MissionId[] = ['double-booking', 'safe-order', 'lock-wait', 'lock-safe', 'lost-update'];

export const MISSION_TEXT: Record<MissionId, string> = {
  'double-booking': 'With the lock off, cause a double booking: both customers are told they got the last seat.',
  'safe-order': 'With the lock off, pick an order that books the seat only once.',
  'lock-wait': 'Turn on the lock and make a thread wait for it.',
  'lock-safe': 'With the lock on, try again to cause a double booking. Finish the run and see what happens.',
  'lost-update': 'Switch to count++ and lose an update: two increments, but count ends at 1.',
};

const other = (id: ThreadId): ThreadId => (id === 'A' ? 'B' : 'A');

function freshThread(lockOn: boolean): ThreadState {
  return { next: lockOn ? 'lock' : 'read', waiting: false, waitedForLock: false, sawFree: null, readValue: null, newValue: null, outcome: null };
}

export function initialRun(scenario: Scenario, lockOn: boolean): RunState {
  return {
    scenario,
    lockOn,
    bookedBy: null,
    count: START_COUNT,
    lockHolder: null,
    threads: { A: freshThread(lockOn), B: freshThread(lockOn) },
    log: [],
  };
}

/** The code each thread runs, one line per operation, in program order. */
export function programLines(scenario: Scenario, lockOn: boolean): readonly { op: Op; code: string }[] {
  const body: { op: Op; code: string }[] =
    scenario === 'seat'
      ? [
          { op: 'read', code: 'boolean free = seat.isFree();' },
          { op: 'compute', code: 'if (free)' },
          { op: 'write', code: '  seat.bookedBy = me;' },
        ]
      : [
          { op: 'read', code: 'int tmp = count;' },
          { op: 'compute', code: 'tmp = tmp + 1;' },
          { op: 'write', code: 'count = tmp;' },
        ];
  return lockOn ? [{ op: 'lock', code: 'lock.lock();' }, ...body, { op: 'unlock', code: 'lock.unlock();' }] : body;
}

export function canStep(state: RunState, id: ThreadId): boolean {
  const t = state.threads[id];
  return t.next !== null && !t.waiting;
}

export function isFinished(state: RunState): boolean {
  return state.threads.A.next === null && state.threads.B.next === null;
}

export function sharedLabel(state: Pick<RunState, 'scenario' | 'bookedBy' | 'count'>): string {
  return state.scenario === 'seat' ? `bookedBy = ${state.bookedBy ?? 'null'}` : `count = ${state.count}`;
}

/**
 * Runs the next operation of thread `id`. Returns the same state object when
 * the thread cannot run (finished, or blocked waiting for the lock).
 */
export function step(state: RunState, id: ThreadId): RunState {
  if (!canStep(state, id)) return state;
  const me = state.threads[id];
  const peer = state.threads[other(id)];
  const op = me.next!;
  const t: ThreadState = { ...me };
  let o: ThreadState = { ...peer };
  let { bookedBy, count, lockHolder } = state;
  let blocked = false;
  let woke = false;
  let lost = false;
  let label = '';

  switch (op) {
    case 'lock':
      if (lockHolder === null) {
        lockHolder = id;
        t.waiting = false;
        t.next = 'read';
        label = t.waitedForLock ? 'lock() → gets it after waiting' : 'lock() → gets it';
      } else {
        blocked = true;
        t.waiting = true;
        t.waitedForLock = true;
        label = 'lock() → blocked, waits';
      }
      break;
    case 'read':
      if (state.scenario === 'seat') {
        t.sawFree = bookedBy === null;
        label = `read isFree → ${t.sawFree}`;
      } else {
        t.readValue = count;
        label = `read count → ${count}`;
      }
      t.next = 'compute';
      break;
    case 'compute':
      if (state.scenario === 'seat') {
        if (t.sawFree) {
          t.next = 'write';
          label = 'if (free) → book';
        } else {
          t.outcome = 'sold-out';
          t.next = state.lockOn ? 'unlock' : null;
          label = 'if (free) → sold out';
        }
      } else {
        t.newValue = (t.readValue ?? 0) + 1;
        t.next = 'write';
        label = `tmp = ${t.readValue} + 1 → ${t.newValue}`;
      }
      break;
    case 'write':
      if (state.scenario === 'seat') {
        lost = bookedBy !== null;
        bookedBy = id;
        t.outcome = 'booked';
        label = `write bookedBy = ${id}`;
      } else {
        lost = count !== t.readValue;
        count = t.newValue ?? count;
        t.outcome = 'incremented';
        label = `write count = ${count}`;
      }
      t.next = state.lockOn ? 'unlock' : null;
      break;
    case 'unlock':
      lockHolder = null;
      if (o.waiting) {
        o = { ...o, waiting: false };
        woke = true;
      }
      t.next = null;
      label = woke ? `unlock() → wakes ${other(id)}` : 'unlock()';
      break;
  }

  const threads = { [id]: t, [other(id)]: o } as Record<ThreadId, ThreadState>;
  const after: RunState = { ...state, bookedBy, count, lockHolder, threads, log: state.log };
  const { text, tone } = narrate(state, after, id, op, { blocked, woke, lost });
  const event: StepEvent = { thread: id, op, blocked, woke, lost, label, shared: sharedLabel(after), lockHolder, text, tone };
  return { ...after, log: [...state.log, event] };
}

/** Which thread a schedule runs next, or null when neither can run. */
export function pickNext(state: RunState, policy: Policy): ThreadId | null {
  const runnable = THREADS.filter((id) => canStep(state, id));
  if (runnable.length === 0) return null;
  if (runnable.length === 1) return runnable[0]!;
  if (policy === 'a-first') return 'A';
  if (policy === 'b-first') return 'B';
  const last = state.log.at(-1)?.thread;
  return last === 'A' ? 'B' : 'A';
}

/** Runs a schedule from the given state until both threads finish. */
export function runPolicy(state: RunState, policy: Policy): RunState {
  let s = state;
  for (let guard = 0; guard < 50; guard++) {
    const id = pickNext(s, policy);
    if (id === null) return s;
    s = step(s, id);
  }
  return s;
}

/** Runs an explicit order of thread picks; picks that cannot run are skipped. */
export function runSequence(state: RunState, picks: readonly ThreadId[]): RunState {
  return picks.reduce(step, state);
}

export function outcomeOf(state: RunState): Outcome {
  if (!isFinished(state)) return 'running';
  if (state.scenario === 'seat') {
    const booked = THREADS.filter((id) => state.threads[id].outcome === 'booked').length;
    return booked >= 2 ? 'double-booking' : 'one-booking';
  }
  return state.count === START_COUNT + THREADS.length ? 'correct-count' : 'lost-update';
}

/** Missions the current state proves (the lab adds them to the ones already done). */
export function earnedMissions(state: RunState): MissionId[] {
  const earned: MissionId[] = [];
  const outcome = outcomeOf(state);
  if (outcome === 'double-booking') earned.push('double-booking');
  if (outcome === 'one-booking' && !state.lockOn) earned.push('safe-order');
  if (outcome === 'one-booking' && state.lockOn) earned.push('lock-safe');
  if (state.lockOn && state.log.some((e) => e.blocked)) earned.push('lock-wait');
  if (outcome === 'lost-update') earned.push('lost-update');
  return earned;
}

/** Narration before any step has run. */
export function introText(scenario: Scenario, lockOn: boolean): string {
  if (scenario === 'seat') {
    return lockOn
      ? 'The lock is on. Each thread must take the lock before it checks the seat, and release it after. Try to cause a double booking now.'
      : 'Two customers try to book the last seat at the same moment. Step each thread one operation at a time, or press Auto to run a schedule.';
  }
  return lockOn
    ? `The lock is on. Each thread must take the lock before it reads count, and release it after the write. Try to lose an update now.`
    : `Two threads each run count++ once, starting from count = ${START_COUNT}. count++ looks like one step, but it is three: read, add, write.`;
}

/* ---------------- Narration ---------------- */

interface Flags {
  blocked: boolean;
  woke: boolean;
  lost: boolean;
}

function narrate(before: RunState, after: RunState, id: ThreadId, op: Op, flags: Flags): { text: string; tone: Tone } {
  const me = `Thread ${id}`;
  const peerId = other(id);
  const peer = `Thread ${peerId}`;
  const p = before.threads[peerId];
  const t = after.threads[id];
  const finished = isFinished(after);
  const section = before.scenario === 'seat' ? 'check and the booking' : 'read, add and write';

  switch (op) {
    case 'lock': {
      if (flags.blocked) {
        return { text: `${me} calls lock(), but ${peer} holds it. ${me} is blocked: it waits and runs nothing until ${peer} releases the lock.`, tone: 'warn' };
      }
      if (before.threads[id].waitedForLock) {
        const sees = before.scenario === 'seat' ? 'the real state of the seat' : `the count ${peer} wrote`;
        return { text: `${me} takes the lock it was waiting for. ${peer} has finished, so ${me} will see ${sees}.`, tone: 'neutral' };
      }
      return { text: `${me} takes the lock. Until it releases the lock, any other thread that calls lock() has to wait.`, tone: 'neutral' };
    }

    case 'unlock': {
      if (flags.woke) return { text: `${me} releases the lock. ${peer} was waiting, so it wakes up and can take the lock now.`, tone: 'neutral' };
      if (finished) {
        return before.scenario === 'seat'
          ? { text: `${me} releases the lock. One booking and one sold out: with the lock, every order ends this way.`, tone: 'ok' }
          : { text: `${me} releases the lock. count = ${after.count}: with the lock, no order can lose an update.`, tone: 'ok' };
      }
      return { text: `${me} releases the lock and finishes. The ${section} were done while no one else could interfere.`, tone: 'neutral' };
    }

    case 'read':
      if (before.scenario === 'seat') {
        if (!t.sawFree) return { text: `${me} reads isFree = false, because ${peer} already wrote bookedBy = ${peerId}.`, tone: 'neutral' };
        if (before.lockOn) return { text: `${me} reads isFree = true. It holds the lock, so no other thread can book the seat before ${me} writes.`, tone: 'neutral' };
        if (p.sawFree === true) return { text: `${me} reads isFree = true. It does not know ${peer} is about to book the seat.`, tone: 'warn' };
        return { text: `${me} reads isFree = true and keeps it in a local variable. ${peer} can still read the same value before ${me} writes.`, tone: 'neutral' };
      } else {
        const v = t.readValue;
        if (before.lockOn) return { text: `${me} reads count = ${v} into tmp. It holds the lock, so no other thread can change count before ${me} writes.`, tone: 'neutral' };
        if (p.outcome === 'incremented') return { text: `${me} reads count = ${v}, the value ${peer} wrote.`, tone: 'neutral' };
        if (p.readValue === v) return { text: `${me} reads count = ${v}, the same value ${peer} read. ${peer} has not written its result yet.`, tone: 'warn' };
        return { text: `${me} reads count = ${v} into its local variable tmp. The shared count does not change yet.`, tone: 'neutral' };
      }

    case 'compute':
      if (before.scenario === 'seat') {
        if (t.outcome === 'sold-out') {
          if (before.lockOn) return { text: `${me} sees free is false and skips the booking. Customer ${id} is told it is sold out, and ${me} still has to release the lock.`, tone: 'neutral' };
          if (finished) return { text: `${me} sees free is false and stops: sold out. This order was safe by luck: nothing in the code forced ${peer} to finish first.`, tone: 'ok' };
          return { text: `${me} sees free is false and skips the booking. Customer ${id} is told it is sold out.`, tone: 'neutral' };
        }
        if (after.bookedBy !== null) {
          return { text: `${me} decides to book because its local copy says free is true. That copy is stale: ${peer} booked the seat after ${me} read it.`, tone: 'error' };
        }
        if (before.lockOn) return { text: `${me} checks its local copy: free is true, so it will book. The lock keeps the seat unchanged until it writes.`, tone: 'neutral' };
        return { text: `${me} checks its local copy: free is true, so it will book. The shared seat can still change before it writes.`, tone: 'neutral' };
      } else {
        const sum = `tmp = ${t.readValue} + 1 = ${t.newValue}`;
        if (after.count !== t.readValue) return { text: `${me} adds 1 to its local copy: ${sum}. That copy is stale: count is already ${after.count}.`, tone: 'error' };
        return { text: `${me} adds 1 to its local copy: ${sum}. The shared count is still ${after.count}.`, tone: 'neutral' };
      }

    case 'write':
      if (before.scenario === 'seat') {
        if (flags.lost) {
          return { text: `${me} writes bookedBy = ${id} and silently replaces ${peer}'s booking. Both customers were told they got the last seat: a double booking.`, tone: 'error' };
        }
        if (!before.lockOn && p.sawFree === true && p.outcome === null) {
          return { text: `${me} writes bookedBy = ${id}. But ${peer} already read isFree = true, so it will book the seat too.`, tone: 'warn' };
        }
        return { text: `${me} writes bookedBy = ${id}. Customer ${id} gets the seat.`, tone: before.lockOn ? 'neutral' : 'ok' };
      } else {
        if (flags.lost) {
          return { text: `${me} writes count = ${after.count} over ${peer}'s ${before.count}. Two increments ran, but count went up by only one: a lost update.`, tone: 'error' };
        }
        if (p.outcome === 'incremented') {
          return { text: `${me} writes count = ${after.count}. Both increments count, because ${me} read after ${peer} wrote.`, tone: 'ok' };
        }
        if (!before.lockOn && p.readValue !== null) {
          return { text: `${me} writes count = ${after.count}. ${peer} already read the old value ${p.readValue}, so its write will be wrong.`, tone: 'warn' };
        }
        return { text: `${me} writes count = ${after.count}.`, tone: 'neutral' };
      }
  }
}
