/**
 * Elevator scheduling model. Pure TypeScript, no React, fully deterministic.
 *
 * One car serves a building with floors 0 to 9. Time moves in ticks of one
 * second. In one tick the car does exactly one thing: moves one floor, keeps
 * its doors open, or waits with nothing to do.
 *
 * Requests:
 * - A car call is a button pressed inside the car: "stop at floor 6".
 * - A hall call is a button pressed on a landing, with a direction: "I am on
 *   floor 4 and want to go down". Floor 9 has no up button, floor 0 no down.
 * - Pressing a button that is already lit adds nothing.
 *
 * Stops: when the car stops at a floor, its doors open in that same tick and
 * stay open for DOOR_TICKS more ticks. The wait of a request is the time from
 * the button press to the doors opening at its floor. A request made at the
 * car's floor while its doors are open (and that the strategy would serve
 * there) is served at once, with a wait of 0.
 *
 * Which floor to go to next is decided by a scheduling strategy (the Strategy
 * pattern): the car asks its strategy before every move and on arrival at
 * every floor, and the strategy can be swapped at run time.
 * - FCFS (first come, first served): go to the oldest request. Floors with
 *   newer requests are passed without stopping. When the doors open, everyone
 *   at that floor is served.
 * - SSTF (shortest seek time first): go to the nearest request, whatever its
 *   age. On a tie, keep the current direction; if idle, take the older one.
 * - LOOK: keep moving in the current direction while any request remains
 *   ahead, stopping for car calls and for hall calls going the same way. At
 *   the last request in that direction, reverse. A hall call going the other
 *   way is served on the way back, unless it is at the turning point. An idle
 *   car sets off toward the oldest request. SCAN is the same except that it
 *   always travels to the top or bottom floor before reversing.
 */

export type StrategyId = 'fcfs' | 'sstf' | 'look';
export type Direction = 'up' | 'down';
export type Motion = Direction | 'idle';
export type RequestKind = 'car' | 'hall';

export const FLOORS = 10;
export const TOP_FLOOR = FLOORS - 1;
/** Ticks the doors stay open after the car stops (the stop's own tick not counted). */
export const DOOR_TICKS = 2;

export interface ElevatorRequest {
  id: number;
  floor: number;
  kind: RequestKind;
  /** Hall calls only: the way the person wants to go. */
  dir: Direction | null;
  createdAt: number;
  /** Newer requests served before this one since the strategy was last chosen. */
  overtakenBy: number;
}

export interface ServedRequest extends ElevatorRequest {
  servedAt: number;
  wait: number;
}

/** What a strategy may look at. */
export interface CarView {
  floor: number;
  motion: Motion;
  /** Oldest first. */
  pending: readonly ElevatorRequest[];
}

export type Choice =
  | { kind: 'idle' }
  /** Open the doors here. `dir` is the way the car will leave (LOOK uses it to pick which hall calls board). */
  | { kind: 'serve'; dir: Motion }
  /** Move one floor in `dir`, heading for a stop at `target`. */
  | { kind: 'move'; dir: Direction; target: number };

/** The Strategy interface: one object per scheduling policy, swappable at run time. */
export interface SchedulingStrategy {
  readonly id: StrategyId;
  choose(car: CarView): Choice;
  /** The requests at the car's floor that are served when its doors open. */
  servedHere(car: CarView, dir: Motion): ElevatorRequest[];
}

const opposite = (d: Direction): Direction => (d === 'up' ? 'down' : 'up');
const toward = (from: number, to: number): Direction => (to > from ? 'up' : 'down');
const isBeyond = (floor: number, from: number, dir: Direction) => (dir === 'up' ? floor > from : floor < from);
const here = (car: CarView) => car.pending.filter((r) => r.floor === car.floor);

export const fcfs: SchedulingStrategy = {
  id: 'fcfs',
  choose(car) {
    const oldest = car.pending[0];
    if (!oldest) return { kind: 'idle' };
    if (oldest.floor === car.floor) return { kind: 'serve', dir: car.motion };
    return { kind: 'move', dir: toward(car.floor, oldest.floor), target: oldest.floor };
  },
  servedHere: here,
};

/** The request SSTF goes to next: nearest; on a tie the one in the current direction, else the older one. */
export function nearestRequest(car: CarView): ElevatorRequest | null {
  let best: ElevatorRequest | null = null;
  for (const r of car.pending) {
    if (!best) {
      best = r;
      continue;
    }
    const d = Math.abs(r.floor - car.floor);
    const bestD = Math.abs(best.floor - car.floor);
    if (d < bestD) best = r;
    else if (d === bestD && car.motion !== 'idle' && r.floor !== best.floor && isBeyond(r.floor, car.floor, car.motion)) best = r;
  }
  return best;
}

export const sstf: SchedulingStrategy = {
  id: 'sstf',
  choose(car) {
    const best = nearestRequest(car);
    if (!best) return { kind: 'idle' };
    if (best.floor === car.floor) return { kind: 'serve', dir: car.motion };
    return { kind: 'move', dir: toward(car.floor, best.floor), target: best.floor };
  },
  servedHere: here,
};

/** Requests strictly beyond `floor` in `dir`. */
export function requestsBeyond(pending: readonly ElevatorRequest[], floor: number, dir: Direction): ElevatorRequest[] {
  return pending.filter((r) => isBeyond(r.floor, floor, dir));
}

/** Would a LOOK car moving in `dir` stop at `floor`? */
function lookStopsAt(pending: readonly ElevatorRequest[], floor: number, dir: Direction): boolean {
  const turning = requestsBeyond(pending, floor, dir).length === 0;
  return pending.some((r) => r.floor === floor && (r.kind === 'car' || r.dir === dir || turning));
}

function lookFirstStop(car: CarView, dir: Direction): number | null {
  const step = dir === 'up' ? 1 : -1;
  for (let f = car.floor; f >= 0 && f <= TOP_FLOOR; f += step) {
    if (lookStopsAt(car.pending, f, dir)) return f;
  }
  return null;
}

export const look: SchedulingStrategy = {
  id: 'look',
  choose(car) {
    const oldest = car.pending[0];
    if (!oldest) return { kind: 'idle' };
    const dirs: Direction[] = [];
    if (car.motion === 'idle') {
      if (here(car).length > 0) return { kind: 'serve', dir: 'idle' };
      dirs.push(toward(car.floor, oldest.floor));
    } else {
      dirs.push(car.motion, opposite(car.motion));
    }
    for (const dir of dirs) {
      const stop = lookFirstStop(car, dir);
      if (stop === null) continue;
      if (stop === car.floor) return { kind: 'serve', dir };
      return { kind: 'move', dir, target: stop };
    }
    return { kind: 'idle' };
  },
  servedHere(car, dir) {
    const atFloor = here(car);
    if (dir === 'idle') return atFloor;
    const turning = requestsBeyond(car.pending, car.floor, dir).length === 0;
    return atFloor.filter((r) => r.kind === 'car' || r.dir === dir || turning);
  },
};

export const STRATEGIES: Record<StrategyId, SchedulingStrategy> = { fcfs, sstf, look };

export const STRATEGY_NAMES: Record<StrategyId, string> = { fcfs: 'FCFS', sstf: 'SSTF', look: 'LOOK' };

/* ---------------- Simulation ---------------- */

export interface ScheduledRequest {
  at: number;
  floor: number;
  kind: RequestKind;
  dir?: Direction;
}

export type NarrationTone = 'neutral' | 'ok' | 'warn';

export interface Narration {
  text: string;
  tone: NarrationTone;
}

export type TickEvent =
  | { kind: 'idle'; time: number; floor: number }
  | { kind: 'doors'; time: number; floor: number; closing: boolean }
  | { kind: 'serve'; time: number; floor: number; served: ServedRequest[] }
  | {
      kind: 'move';
      time: number;
      from: number;
      to: number;
      dir: Direction;
      /** The stop the car was heading for when it set off. */
      target: number;
      /** The car changed direction to make this move. */
      reversed: boolean;
      /** The car was idle before this move. */
      fromIdle: boolean;
      /** Served on arrival, or null if the car went past this floor. */
      stopped: ServedRequest[] | null;
      /** Requests left waiting at the floor the car just went past. */
      passed: ElevatorRequest[];
    };

export type AddResult = 'added' | 'duplicate' | 'served' | 'invalid';

export type MissionId = 'fcfs-pass' | 'sstf-starve' | 'look-on-the-way' | 'look-direction' | 'compare';

/** A request passed over by this many newer ones counts as starving. */
export const STARVE_OVERTAKES = 3;

export interface ElevatorOptions {
  strategy: StrategyId;
  startFloor?: number;
  script?: readonly ScheduledRequest[];
}

export class ElevatorSim {
  time = 0;
  floor: number;
  /** Where the car was before the last tick (the view animates from here). */
  prevFloor: number;
  /** The way the car is heading next: what its direction arrow shows. */
  motion: Motion = 'idle';
  doorTicks = 0;
  strategy: SchedulingStrategy;
  pending: ElevatorRequest[] = [];
  served: ServedRequest[] = [];
  floorsTraveled = 0;
  last: TickEvent | null = null;
  narration: Narration | null = null;
  /** Increases on every change, so the view can cache derived values. */
  version = 0;
  readonly achieved = new Set<MissionId>();
  readonly isScripted: boolean;

  private script: ScheduledRequest[];
  private serveDir: Motion = 'idle';
  /**
   * Direction of the last move, or null once the car has had nothing to do.
   * This is the "current direction" strategies see: LOOK decides whether to
   * reverse at the moment it leaves a floor, not while its doors are open.
   */
  private lastMoveDir: Direction | null = null;
  private nextId = 1;

  constructor(options: ElevatorOptions) {
    this.strategy = STRATEGIES[options.strategy];
    this.floor = options.startFloor ?? 0;
    this.prevFloor = this.floor;
    this.script = [...(options.script ?? [])].sort((a, b) => a.at - b.at);
    this.isScripted = this.script.length > 0;
    this.releaseDue();
  }

  get doorsOpen(): boolean {
    return this.doorTicks > 0;
  }

  /** Scheduled requests that have not been made yet. */
  get upcoming(): readonly ScheduledRequest[] {
    return this.script;
  }

  /** Nothing pending and nothing left to arrive. */
  get finished(): boolean {
    return this.script.length === 0 && this.pending.length === 0;
  }

  get avgWait(): number {
    return this.served.length ? this.served.reduce((s, r) => s + r.wait, 0) / this.served.length : 0;
  }

  get maxWait(): number {
    return this.served.reduce((m, r) => Math.max(m, r.wait), 0);
  }

  view(): CarView {
    return { floor: this.floor, motion: this.lastMoveDir ?? 'idle', pending: this.pending };
  }

  /** Swap the strategy (the Strategy pattern at run time). The car keeps its position, direction and requests. */
  setStrategy(id: StrategyId): void {
    if (id === this.strategy.id) return;
    this.strategy = STRATEGIES[id];
    for (const r of this.pending) r.overtakenBy = 0;
    this.refreshMotion();
    const n = this.pending.length;
    this.narration = {
      text: `Now using ${STRATEGY_NAMES[id]}. The car keeps its floor and its ${n} waiting request${n === 1 ? '' : 's'}; only the rule for choosing the next stop changed.`,
      tone: 'neutral',
    };
    this.version++;
  }

  addRequest(floor: number, kind: RequestKind, dir: Direction | null = null): AddResult {
    const result = this.add(floor, kind, kind === 'hall' ? dir : null, this.time);
    if (result !== 'invalid' && result !== 'duplicate') {
      this.refreshMotion();
      this.version++;
    }
    return result;
  }

  step(): TickEvent {
    this.time += 1;
    this.prevFloor = this.floor;
    const event = this.doorTicks > 0 ? this.doorTick() : this.act();
    this.releaseDue();
    this.refreshMotion();
    this.checkMissions(event);
    const narration = narrate(event, this);
    if (narration) this.narration = narration;
    this.last = event;
    this.version++;
    return event;
  }

  /** Stop floors in order if no new request arrives (scheduled ones are ignored). */
  plannedStops(limit = 8): number[] {
    const copy = this.clone();
    copy.script = [];
    const stops: number[] = [];
    for (let i = 0; i < 400 && copy.pending.length > 0 && stops.length < limit; i++) {
      const e = copy.step();
      if (e.kind === 'serve' || (e.kind === 'move' && e.stopped)) stops.push(copy.floor);
    }
    return stops;
  }

  clone(): ElevatorSim {
    const c = new ElevatorSim({ strategy: this.strategy.id, startFloor: this.floor });
    c.time = this.time;
    c.prevFloor = this.prevFloor;
    c.motion = this.motion;
    c.doorTicks = this.doorTicks;
    c.pending = this.pending.map((r) => ({ ...r }));
    c.served = this.served.map((r) => ({ ...r }));
    c.floorsTraveled = this.floorsTraveled;
    c.script = this.script.map((r) => ({ ...r }));
    c.serveDir = this.serveDir;
    c.lastMoveDir = this.lastMoveDir;
    c.nextId = this.nextId;
    return c;
  }

  private add(floor: number, kind: RequestKind, dir: Direction | null, createdAt: number): AddResult {
    if (!Number.isInteger(floor) || floor < 0 || floor > TOP_FLOOR) return 'invalid';
    if (kind === 'hall' && (dir === null || (dir === 'up' && floor === TOP_FLOOR) || (dir === 'down' && floor === 0))) return 'invalid';
    if (this.pending.some((r) => r.floor === floor && r.kind === kind && r.dir === dir)) return 'duplicate';
    const request: ElevatorRequest = { id: this.nextId++, floor, kind, dir, createdAt, overtakenBy: 0 };
    this.pending.push(request);
    if (this.doorTicks > 0 && floor === this.floor && this.strategy.servedHere(this.view(), this.serveDir).includes(request)) {
      this.complete([request]);
      return 'served';
    }
    return 'added';
  }

  private releaseDue(): void {
    while (this.script.length > 0 && this.script[0]!.at <= this.time) {
      const s = this.script.shift()!;
      this.add(s.floor, s.kind, s.kind === 'hall' ? (s.dir ?? null) : null, s.at);
    }
  }

  private doorTick(): TickEvent {
    this.doorTicks -= 1;
    return { kind: 'doors', time: this.time, floor: this.floor, closing: this.doorTicks === 0 };
  }

  private act(): TickEvent {
    const choice = this.strategy.choose(this.view());
    if (choice.kind === 'idle') {
      this.motion = 'idle';
      this.lastMoveDir = null;
      return { kind: 'idle', time: this.time, floor: this.floor };
    }
    if (choice.kind === 'serve') return { kind: 'serve', time: this.time, floor: this.floor, served: this.serve(choice.dir) };

    const from = this.floor;
    const fromIdle = this.lastMoveDir === null;
    const reversed = this.lastMoveDir !== null && this.lastMoveDir !== choice.dir;
    this.floor += choice.dir === 'up' ? 1 : -1;
    this.floorsTraveled += 1;
    this.motion = choice.dir;
    this.lastMoveDir = choice.dir;
    const arrival = this.strategy.choose(this.view());
    const stopped = arrival.kind === 'serve' ? this.serve(arrival.dir) : null;
    const passed = stopped ? [] : this.pending.filter((r) => r.floor === this.floor);
    return { kind: 'move', time: this.time, from, to: this.floor, dir: choice.dir, target: choice.target, reversed, fromIdle, stopped, passed };
  }

  private serve(dir: Motion): ServedRequest[] {
    const chosen = this.strategy.servedHere(this.view(), dir);
    this.serveDir = dir;
    this.doorTicks = DOOR_TICKS;
    return this.complete(chosen);
  }

  private complete(requests: readonly ElevatorRequest[]): ServedRequest[] {
    const ids = new Set(requests.map((r) => r.id));
    this.pending = this.pending.filter((r) => !ids.has(r.id));
    const served = requests.map((r) => ({ ...r, servedAt: this.time, wait: this.time - r.createdAt }));
    this.served.push(...served);
    for (const r of this.pending) r.overtakenBy += requests.filter((s) => s.id > r.id).length;
    return served;
  }

  /** Updates the direction arrow: the way the strategy would send the car if it left now. */
  private refreshMotion(): void {
    const choice = this.strategy.choose(this.view());
    this.motion = choice.kind === 'idle' ? 'idle' : choice.dir;
    if (choice.kind === 'idle') this.lastMoveDir = null;
  }

  private checkMissions(e: TickEvent): void {
    const id = this.strategy.id;
    if (e.kind === 'move' && e.passed.length > 0) {
      if (id === 'fcfs') this.achieved.add('fcfs-pass');
      if (id === 'look' && e.passed.some((r) => r.kind === 'hall' && r.dir !== e.dir)) this.achieved.add('look-direction');
    }
    if (id === 'look' && e.kind === 'move' && e.stopped && requestsBeyond(this.pending, e.to, e.dir).length > 0) this.achieved.add('look-on-the-way');
    if (id === 'sstf' && this.pending.some((r) => r.overtakenBy >= STARVE_OVERTAKES)) this.achieved.add('sstf-starve');
  }
}

/* ---------------- Preset: same requests, different strategy ---------------- */

export const PRESET_START_FLOOR = 4;

/** One fixed list of requests, replayed under each strategy. */
export const PRESET: readonly ScheduledRequest[] = [
  { at: 0, floor: 9, kind: 'car' },
  { at: 0, floor: 3, kind: 'car' },
  { at: 2, floor: 5, kind: 'car' },
  { at: 4, floor: 2, kind: 'car' },
  { at: 6, floor: 4, kind: 'hall', dir: 'up' },
  { at: 8, floor: 6, kind: 'car' },
  { at: 10, floor: 3, kind: 'hall', dir: 'down' },
  { at: 12, floor: 5, kind: 'hall', dir: 'up' },
];

export interface PresetResult {
  floorsTraveled: number;
  avgWait: number;
  maxWait: number;
  /** Time the last request was served. */
  finishedAt: number;
}

export function newPresetSim(strategy: StrategyId): ElevatorSim {
  return new ElevatorSim({ strategy, startFloor: PRESET_START_FLOOR, script: PRESET });
}

export function resultOf(sim: ElevatorSim): PresetResult {
  return {
    floorsTraveled: sim.floorsTraveled,
    avgWait: sim.avgWait,
    maxWait: sim.maxWait,
    finishedAt: sim.served.reduce((m, r) => Math.max(m, r.servedAt), 0),
  };
}

/** Steps until every request (including scheduled ones) is served. */
export function runToEnd(sim: ElevatorSim, maxTicks = 500): ElevatorSim {
  for (let i = 0; i < maxTicks && !sim.finished; i++) sim.step();
  return sim;
}

export function allStrategiesCompared(results: Partial<Record<StrategyId, PresetResult>>): boolean {
  return (Object.keys(STRATEGIES) as StrategyId[]).every((id) => results[id] !== undefined);
}

/* ---------------- Narration ---------------- */

const floorWord = (n: number) => `floor ${n}`;
const floorsWord = (n: number) => `${n} floor${n === 1 ? '' : 's'}`;
const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function requestLabel(r: ElevatorRequest): string {
  return r.kind === 'car' ? 'car call' : `${r.dir} call`;
}

function servedText(served: readonly ServedRequest[]): string {
  if (served.length === 1) return `${upper(requestLabel(served[0]!))} served after ${served[0]!.wait} s.`;
  if (served.length === 2) return `2 requests served, after ${served[0]!.wait} s and ${served[1]!.wait} s.`;
  return `${served.length} requests served, the longest after ${Math.max(...served.map((r) => r.wait))} s.`;
}

/** "Floor 2 waits" or "Floors 2 and 1 wait", nearest first. */
function waitingFloors(floors: number[], from: number): string {
  const unique = [...new Set(floors)].sort((a, b) => Math.abs(a - from) - Math.abs(b - from));
  if (unique.length === 0) return '';
  if (unique.length === 1) return `Floor ${unique[0]} waits`;
  return `Floors ${unique[0]} and ${unique[1]}${unique.length > 2 ? ' and others' : ''} wait`;
}

/** One or two plain sentences explaining the tick that just happened, or null to keep the previous one. */
export function narrate(e: TickEvent, sim: ElevatorSim): Narration | null {
  const id = sim.strategy.id;
  switch (e.kind) {
    case 'doors':
      return null;
    case 'idle':
      // Only when the car has just run out of work, so an idle car keeps the previous explanation.
      return sim.last && sim.last.kind !== 'idle' ? { text: `No requests left. The car waits at ${floorWord(e.floor)} with its doors closed.`, tone: 'neutral' } : null;
    case 'serve':
      return { text: `Doors open at ${floorWord(e.floor)}. ${servedText(e.served)}`, tone: 'ok' };
    case 'move':
      return id === 'fcfs' ? narrateFcfs(e, sim) : id === 'sstf' ? narrateSstf(e, sim) : narrateLook(e, sim);
  }
}

type MoveEvent = Extract<TickEvent, { kind: 'move' }>;

function narrateFcfs(e: MoveEvent, sim: ElevatorSim): Narration {
  if (e.stopped) return { text: `FCFS reaches ${floorWord(e.to)}, the oldest request. ${servedText(e.stopped)}`, tone: 'ok' };
  if (e.passed.length > 0) {
    return { text: `FCFS passes ${floorWord(e.to)} without stopping. That request is newer than ${floorWord(e.target)}, so it waits its turn.`, tone: 'warn' };
  }
  const others = sim.pending.some((r) => r.floor !== e.target);
  return {
    text: `FCFS heads ${e.dir} to ${floorWord(e.target)} because it is the oldest request.${others ? ' Newer requests wait their turn, however close they are.' : ''}`,
    tone: 'neutral',
  };
}

function narrateSstf(e: MoveEvent, sim: ElevatorSim): Narration {
  if (e.stopped) return { text: `SSTF stops at ${floorWord(e.to)}, the nearest request. ${servedText(e.stopped)}`, tone: 'ok' };
  const distance = Math.abs(e.target - e.from);
  const others = sim.pending.filter((r) => r.floor !== e.target);
  if (others.length === 0) return { text: `SSTF goes ${e.dir} to ${floorWord(e.target)}, the only request left.`, tone: 'neutral' };
  const lead = e.reversed
    ? `SSTF turns ${e.dir}: ${floorWord(e.target)} is now the nearest request, ${floorsWord(distance)} away.`
    : `SSTF goes ${e.dir} to ${floorWord(e.target)}, the nearest request (${floorsWord(distance)} away).`;
  const starving = others.reduce<ElevatorRequest | null>((m, r) => (r.overtakenBy >= 2 && (!m || r.overtakenBy > m.overtakenBy) ? r : m), null);
  if (starving) {
    return { text: `${lead} Floor ${starving.floor} has waited ${sim.time - starving.createdAt} s while ${starving.overtakenBy} newer requests went first.`, tone: 'warn' };
  }
  const farthest = others.reduce((m, r) => (Math.abs(r.floor - e.to) > Math.abs(m.floor - e.to) ? r : m));
  return { text: `${lead} Floor ${farthest.floor} is ${floorsWord(Math.abs(farthest.floor - e.to))} away, so it waits.`, tone: 'neutral' };
}

function narrateLook(e: MoveEvent, sim: ElevatorSim): Narration {
  const side = e.dir === 'up' ? 'above' : 'below';
  if (e.stopped) {
    const next = sim.strategy.choose(sim.view());
    if (requestsBeyond(sim.pending, e.to, e.dir).length > 0 && next.kind === 'move' && next.dir === e.dir) {
      return { text: `LOOK stops at ${floorWord(e.to)} on the way ${e.dir}: ${floorWord(next.target)} is still ahead. ${servedText(e.stopped)}`, tone: 'ok' };
    }
    const end = e.dir === 'up' ? TOP_FLOOR : 0;
    const turn = sim.pending.length > 0 ? (e.to === end ? ' LOOK turns around here.' : ` LOOK turns around here; SCAN would first go on to ${floorWord(end)}.`) : '';
    return { text: `${upper(floorWord(e.to))} is the last request ${side}. ${servedText(e.stopped)}${turn}`, tone: 'ok' };
  }
  const opposing = e.passed.find((r) => r.kind === 'hall' && r.dir !== e.dir);
  if (opposing) {
    return { text: `LOOK passes ${floorWord(e.to)}: that person wants to go ${opposing.dir}, and the car is going ${e.dir}. It stops there on the way back.`, tone: 'warn' };
  }
  if (e.fromIdle) {
    const oldest = sim.pending[0];
    return { text: `The car was idle, so LOOK sets off ${e.dir} toward the oldest request${oldest ? ` on ${floorWord(oldest.floor)}` : ''}.`, tone: 'neutral' };
  }
  if (e.reversed) {
    return { text: `Nothing is left ${e.dir === 'up' ? 'below' : 'above'} ${floorWord(e.from)}, so LOOK now heads ${e.dir}. Next stop: ${floorWord(e.target)}.`, tone: 'neutral' };
  }
  const behind = requestsBeyond(sim.pending, e.to, opposite(e.dir)).map((r) => r.floor);
  const waits = waitingFloors(behind, e.to);
  return { text: `LOOK keeps going ${e.dir}: ${floorWord(e.target)} is still ahead.${waits ? ` ${waits} until the car turns around.` : ''}`, tone: 'neutral' };
}
