/**
 * Pure model for the consistent hashing lab. No React, fully deterministic.
 *
 * Keys and servers are placed on a ring of 2^32 positions by hashing their
 * names. In "ring" mode a key belongs to the first server point at or after
 * its position, wrapping around at the end. In "modulo" mode a key belongs to
 * server number (hash mod N), which is what naive sharding does.
 */

export const HASH_SPACE = 2 ** 32;

export type Mode = 'ring' | 'modulo';

/** Server names, in the order they are added. Six keeps colours distinct. */
export const SERVER_NAMES = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
export type ServerName = (typeof SERVER_NAMES)[number];

export const MIN_SERVERS = 2;
export const MAX_SERVERS = SERVER_NAMES.length;
/** Virtual nodes per server the lab offers. Powers of two make the trend easy to see. */
export const VNODE_OPTIONS = [1, 2, 4, 8, 16, 32, 64, 128] as const;

/** Every server must be within this fraction of an even share to count as balanced. */
export const BALANCE_TOLERANCE = 0.2;

/** The keys placed on the ring. Fixed so the lab behaves the same every time. */
export const KEYS: readonly string[] = Array.from({ length: 32 }, (_, i) => `user:${i + 1}`);

/** 32-bit FNV-1a: simple, fast and deterministic. */
export function fnv1a32(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Final avalanche step (from MurmurHash3). FNV-1a alone spreads short names
 * that differ only in their last character ("A#1", "A#2") across a narrow
 * slice of the ring; this mix makes every input bit affect every output bit.
 */
function mix32(value: number): number {
  let h = value >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** Position on the ring (0 to 2^32 - 1) for a key or a server point. */
export function hashOf(text: string): number {
  return mix32(fnv1a32(text));
}

export interface RingPoint {
  server: ServerName;
  /** Which of the server's virtual nodes this is (0-based). */
  replica: number;
  position: number;
}

export interface RingState {
  servers: readonly ServerName[];
  vnodes: number;
  mode: Mode;
}

export function initialState(): RingState {
  return { servers: ['A', 'B', 'C'], vnodes: 1, mode: 'ring' };
}

/** Name of the virtual node used for hashing, e.g. "A#0", "A#1". */
export function pointName(server: ServerName, replica: number): string {
  return `${server}#${replica}`;
}

/** All server points, sorted clockwise by position. */
export function buildPoints(servers: readonly ServerName[], vnodes: number): RingPoint[] {
  const points: RingPoint[] = [];
  for (const server of servers) {
    for (let replica = 0; replica < vnodes; replica++) {
      points.push({ server, replica, position: hashOf(pointName(server, replica)) });
    }
  }
  return points.sort((a, b) => a.position - b.position || a.server.localeCompare(b.server));
}

/** Index of the first point at or after `position`, wrapping to 0. Binary search. */
export function ownerIndex(position: number, points: readonly RingPoint[]): number {
  if (points.length === 0) throw new Error('ring has no points');
  let lo = 0;
  let hi = points.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (points[mid]!.position < position) lo = mid + 1;
    else hi = mid;
  }
  return lo === points.length ? 0 : lo;
}

export function ownerOnRing(position: number, points: readonly RingPoint[]): RingPoint {
  return points[ownerIndex(position, points)]!;
}

export function ownerModulo(hash: number, servers: readonly ServerName[]): ServerName {
  if (servers.length === 0) throw new Error('no servers');
  return servers[hash % servers.length]!;
}

export type Assignment = ReadonlyMap<string, ServerName>;

export function assign(state: RingState, keys: readonly string[] = KEYS): Assignment {
  const result = new Map<string, ServerName>();
  if (state.mode === 'ring') {
    const points = buildPoints(state.servers, state.vnodes);
    for (const key of keys) result.set(key, ownerOnRing(hashOf(key), points).server);
  } else {
    for (const key of keys) result.set(key, ownerModulo(hashOf(key), state.servers));
  }
  return result;
}

/** Keys whose owner differs between two assignments. */
export function movedKeys(before: Assignment, after: Assignment): string[] {
  const moved: string[] = [];
  for (const [key, owner] of after) {
    if (before.get(key) !== owner) moved.push(key);
  }
  return moved;
}

/** Fraction of the ring (0..1) each server owns: the arcs that end at its points. */
export function ringShares(servers: readonly ServerName[], vnodes: number): Map<ServerName, number> {
  const shares = new Map<ServerName, number>(servers.map((s) => [s, 0]));
  const points = buildPoints(servers, vnodes);
  points.forEach((point, i) => {
    const previous = i === 0 ? points[points.length - 1]!.position - HASH_SPACE : points[i - 1]!.position;
    shares.set(point.server, (shares.get(point.server) ?? 0) + (point.position - previous) / HASH_SPACE);
  });
  return shares;
}

/**
 * Share of the work each server gets in the current mode. On the ring that is
 * its fraction of the hash space; with modulo every server gets exactly 1/N.
 */
export function loadShares(state: RingState): Map<ServerName, number> {
  if (state.mode === 'ring') return ringShares(state.servers, state.vnodes);
  return new Map(state.servers.map((s) => [s, 1 / state.servers.length]));
}

export function keyCounts(assignment: Assignment, servers: readonly ServerName[]): Map<ServerName, number> {
  const counts = new Map<ServerName, number>(servers.map((s) => [s, 0]));
  for (const owner of assignment.values()) counts.set(owner, (counts.get(owner) ?? 0) + 1);
  return counts;
}

/** True when every server's share is within `tolerance` of an even split. */
export function isBalanced(shares: ReadonlyMap<ServerName, number>, tolerance = BALANCE_TOLERANCE): boolean {
  const even = 1 / shares.size;
  for (const share of shares.values()) {
    if (Math.abs(share - even) > tolerance * even) return false;
  }
  return true;
}

export function nextServerName(servers: readonly ServerName[]): ServerName | null {
  return SERVER_NAMES.find((name) => !servers.includes(name)) ?? null;
}

export function addServer(state: RingState): RingState {
  const name = nextServerName(state.servers);
  if (!name || state.servers.length >= MAX_SERVERS) return state;
  return { ...state, servers: sortServers([...state.servers, name]) };
}

export function removeServer(state: RingState, server: ServerName): RingState {
  if (state.servers.length <= MIN_SERVERS || !state.servers.includes(server)) return state;
  return { ...state, servers: state.servers.filter((s) => s !== server) };
}

function sortServers(servers: ServerName[]): ServerName[] {
  return servers.sort((a, b) => SERVER_NAMES.indexOf(a) - SERVER_NAMES.indexOf(b));
}

export type ChangeKind = 'add' | 'remove' | 'vnodes';

export interface ChangeSummary {
  kind: ChangeKind;
  mode: Mode;
  /** The server added or removed. */
  server?: ServerName;
  moved: string[];
  total: number;
  /** How many keys the same change would have moved in the other mode. */
  otherModeMoved: number;
  /** Servers that received moved keys, sorted. */
  receivers: ServerName[];
  /** Servers that lost keys, sorted. */
  donors: ServerName[];
  /** For a removal: how many keys the removed server held. */
  removedHeld: number;
  serversBefore: number;
  serversAfter: number;
}

/** Describes what a change did, and what it would have done in the other mode. */
export function summarizeChange(before: RingState, after: RingState, kind: ChangeKind, keys: readonly string[] = KEYS): ChangeSummary {
  const beforeAssignment = assign(before, keys);
  const afterAssignment = assign(after, keys);
  const moved = movedKeys(beforeAssignment, afterAssignment);
  const otherMode: Mode = after.mode === 'ring' ? 'modulo' : 'ring';
  const otherModeMoved = movedKeys(assign({ ...before, mode: otherMode }, keys), assign({ ...after, mode: otherMode }, keys)).length;
  const receivers = [...new Set(moved.map((k) => afterAssignment.get(k)!))].sort();
  const donors = [...new Set(moved.map((k) => beforeAssignment.get(k)!))].sort();
  const server =
    kind === 'add'
      ? after.servers.find((s) => !before.servers.includes(s))
      : kind === 'remove'
        ? before.servers.find((s) => !after.servers.includes(s))
        : undefined;
  const removedHeld = kind === 'remove' && server ? [...beforeAssignment.values()].filter((s) => s === server).length : 0;
  return {
    kind,
    mode: after.mode,
    server,
    moved,
    total: keys.length,
    otherModeMoved,
    receivers,
    donors,
    removedHeld,
    serversBefore: before.servers.length,
    serversAfter: after.servers.length,
  };
}

export type MissionId = 'modulo-add' | 'ring-add' | 'spread' | 'balance';

export const MISSION_TEXT: Record<MissionId, string> = {
  'modulo-add': 'Switch to modulo mode and add a server. Watch most of the keys move.',
  'ring-add': 'On the hash ring, add a server and move fewer than a third of the keys.',
  spread: 'With 8 or more virtual nodes, remove a server on the ring. Its keys should spread over several servers instead of all landing on one neighbour.',
  balance: 'With at least 3 servers on the ring, use virtual nodes to get every server within 20% of an even share.',
};

/** Missions completed by a change (if any) and by the state it left behind. */
export function missionsAchieved(state: RingState, change: ChangeSummary | null): MissionId[] {
  const done: MissionId[] = [];
  if (change) {
    if (change.kind === 'add' && change.mode === 'modulo' && change.moved.length > change.total / 2) done.push('modulo-add');
    if (change.kind === 'add' && change.mode === 'ring' && change.moved.length < change.total / 3) done.push('ring-add');
    if (change.kind === 'remove' && change.mode === 'ring' && state.vnodes >= 8 && change.receivers.length >= 2) done.push('spread');
  }
  if (state.mode === 'ring' && state.servers.length >= 3 && isBalanced(ringShares(state.servers, state.vnodes))) done.push('balance');
  return done;
}

/* ---------- Narration ---------- */

export type LastAction = { type: 'change'; change: ChangeSummary; id: number } | { type: 'mode' } | null;
export type NarrationTone = 'neutral' | 'ok' | 'warn' | 'error';

export function pct(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

function list(names: readonly string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

function keysWord(n: number): string {
  return `${n} ${n === 1 ? 'key' : 'keys'}`;
}

/** One or two plain sentences on what the last action did. Every number comes from the model. */
export function describeRing(state: RingState, last: LastAction, shares: ReadonlyMap<ServerName, number>): { text: string; tone: NarrationTone } {
  const n = state.servers.length;
  if (!last) {
    return {
      text: `${KEYS.length} keys sit on the ring at the position their hash gives them. Each key belongs to the first server point clockwise from it. With one point per server the arcs are very uneven: look at the bars. Add or remove a server to see which keys move.`,
      tone: 'neutral',
    };
  }
  if (last.type === 'mode') {
    return state.mode === 'modulo'
      ? {
          text: `Modulo mode: each key goes to server number (hash mod ${n}), counting ${list(state.servers)} from 0. The load is even on average, but watch what happens when N changes.`,
          tone: 'neutral',
        }
      : { text: 'Hash ring mode: each key walks clockwise from its position to the first server point it meets.', tone: 'neutral' };
  }

  const c = last.change;
  const m = c.moved.length;
  const share = `${m} of ${c.total} keys (${pct(m / c.total)})`;

  if (c.kind === 'vnodes') {
    if (state.mode === 'modulo') {
      return { text: `Virtual nodes only matter on the ring. In modulo mode every key still goes to hash mod ${n}, so nothing moved.`, tone: 'neutral' };
    }
    const values = [...shares.values()];
    const balanced = isBalanced(shares);
    return {
      text: `Each server now has ${state.vnodes} ${state.vnodes === 1 ? 'point' : 'points'} on the ring (${state.vnodes * n} in all). Shares range from ${pct(Math.min(...values))} to ${pct(Math.max(...values))}, against an even ${pct(1 / n)}. Re-placing the points moved ${keysWord(m)}.${balanced ? ' Every server is now within 20% of an even share.' : ''}`,
      tone: balanced ? 'ok' : 'neutral',
    };
  }

  if (c.kind === 'add' && c.mode === 'ring') {
    if (m === 0) {
      return {
        text: `Adding server ${c.server} moved no keys: its arc of the ring happens to hold none of the ${c.total} keys. It will take a share of new keys. With modulo hashing, the same change would have moved ${c.otherModeMoved}.`,
        tone: 'ok',
      };
    }
    return {
      text: `Adding server ${c.server} moved ${share}, all of them to ${c.server}. It took them from ${list(c.donors)}. Every other key stayed put. With modulo hashing, the same change would have moved ${c.otherModeMoved}.`,
      tone: 'ok',
    };
  }
  if (c.kind === 'add') {
    return {
      text: `Adding server ${c.server} moved ${share}. Going from ${c.serversBefore} to ${c.serversAfter} servers changed hash mod N for most keys, so keys also moved between servers that already existed. On the ring, the same change would have moved ${c.otherModeMoved}.`,
      tone: m > c.total / 2 ? 'error' : 'warn',
    };
  }
  if (c.mode === 'ring') {
    if (m === 0) {
      return {
        text: `Removing server ${c.server} moved no keys, because it held none of the ${c.total} keys. With modulo hashing, the same change would have moved ${c.otherModeMoved}.`,
        tone: 'ok',
      };
    }
    const where =
      c.receivers.length > 1
        ? ` They spread across ${list(c.receivers)}, because ${c.server}'s points were scattered around the ring.`
        : ` ${m === 1 ? 'It' : 'They all'} went to ${c.receivers[0]}, the next server clockwise.`;
    return {
      text: `Removing server ${c.server} moved only the ${keysWord(m)} it held.${where} With modulo hashing, the same change would have moved ${c.otherModeMoved}.`,
      tone: 'ok',
    };
  }
  return {
    text: `Removing server ${c.server} moved ${share}, not just the ${c.removedHeld} that ${c.server} held. N went from ${c.serversBefore} to ${c.serversAfter}, so most keys got a new answer for hash mod N. On the ring, only ${c.server}'s keys would have moved (${c.otherModeMoved}).`,
    tone: m > c.total / 2 ? 'error' : 'warn',
  };
}
