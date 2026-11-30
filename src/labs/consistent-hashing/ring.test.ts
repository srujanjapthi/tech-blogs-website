import { describe, expect, it } from 'vitest';
import * as RM from './ringModel';
import {
  HASH_SPACE,
  KEYS,
  MAX_SERVERS,
  MIN_SERVERS,
  VNODE_OPTIONS,
  addServer,
  assign,
  buildPoints,
  fnv1a32,
  hashOf,
  initialState,
  isBalanced,
  keyCounts,
  missionsAchieved,
  movedKeys,
  ownerModulo,
  ownerOnRing,
  removeServer,
  ringShares,
  summarizeChange,
  type RingPoint,
  type RingState,
  type ServerName,
} from './ringModel';

const points = (entries: [ServerName, number][]): RingPoint[] =>
  entries.map(([server, position]) => ({ server, replica: 0, position })).sort((a, b) => a.position - b.position);

describe('hashing', () => {
  it('matches the published FNV-1a 32-bit test vectors', () => {
    expect(fnv1a32('')).toBe(0x811c9dc5);
    expect(fnv1a32('a')).toBe(0xe40c292c);
    expect(fnv1a32('foobar')).toBe(0xbf9cf968);
  });

  it('is deterministic and stays inside the ring', () => {
    for (const key of KEYS) {
      const h = hashOf(key);
      expect(h).toBe(hashOf(key));
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThan(HASH_SPACE);
    }
  });

  it('spreads keys over the whole ring', () => {
    const quarters = [0, 0, 0, 0];
    for (let i = 0; i < 4000; i++) quarters[Math.floor(hashOf(`key-${i}`) / (HASH_SPACE / 4))]!++;
    for (const q of quarters) expect(q).toBeGreaterThan(850);
  });
});

describe('ownership', () => {
  const ring = points([
    ['A', 100],
    ['B', 500],
    ['C', 900],
  ]);

  it('gives a key to the first server point clockwise', () => {
    expect(ownerOnRing(50, ring).server).toBe('A');
    expect(ownerOnRing(101, ring).server).toBe('B');
    expect(ownerOnRing(700, ring).server).toBe('C');
  });

  it('gives a key that sits exactly on a point to that point', () => {
    expect(ownerOnRing(500, ring).server).toBe('B');
  });

  it('wraps around past the last point to the first one', () => {
    expect(ownerOnRing(901, ring).server).toBe('A');
    expect(ownerOnRing(HASH_SPACE - 1, ring).server).toBe('A');
  });

  it('uses hash mod N in modulo mode', () => {
    expect(ownerModulo(10, ['A', 'B', 'C'])).toBe('B');
    expect(ownerModulo(12, ['A', 'B', 'C'])).toBe('A');
    expect(ownerModulo(12, ['A', 'B', 'C', 'D'])).toBe('A');
    expect(ownerModulo(13, ['A', 'B', 'C', 'D'])).toBe('B');
  });

  it('places vnodes * servers points, sorted clockwise', () => {
    const pts = buildPoints(['A', 'B', 'C'], 8);
    expect(pts).toHaveLength(24);
    for (let i = 1; i < pts.length; i++) expect(pts[i]!.position).toBeGreaterThanOrEqual(pts[i - 1]!.position);
  });

  it('assigns every key to exactly one current server', () => {
    const state: RingState = { servers: ['A', 'C', 'D'], vnodes: 4, mode: 'ring' };
    const a = assign(state);
    expect(a.size).toBe(KEYS.length);
    for (const owner of a.values()) expect(state.servers).toContain(owner);
    const counts = keyCounts(a, state.servers);
    expect([...counts.values()].reduce((x, y) => x + y, 0)).toBe(KEYS.length);
  });

  it('ring shares add up to the whole ring', () => {
    for (const vnodes of VNODE_OPTIONS) {
      const total = [...ringShares(['A', 'B', 'C', 'D'], vnodes).values()].reduce((x, y) => x + y, 0);
      expect(total).toBeCloseTo(1, 9);
    }
  });
});

describe('moving keys', () => {
  it('counts only keys whose owner changed', () => {
    const before = new Map<string, ServerName>([
      ['k1', 'A'],
      ['k2', 'B'],
      ['k3', 'C'],
    ]);
    const after = new Map<string, ServerName>([
      ['k1', 'A'],
      ['k2', 'D'],
      ['k3', 'C'],
    ]);
    expect(movedKeys(before, after)).toEqual(['k2']);
  });

  it('on the ring, adding a server only moves keys to the new server', () => {
    for (const vnodes of VNODE_OPTIONS) {
      const before: RingState = { ...initialState(), vnodes };
      const after = addServer(before);
      const change = summarizeChange(before, after, 'add');
      expect(change.server).toBe('D');
      expect(change.receivers.every((r) => r === 'D')).toBe(true);
    }
  });

  it('on the ring, removing a server only moves that server’s keys', () => {
    for (const vnodes of VNODE_OPTIONS) {
      const before: RingState = { servers: ['A', 'B', 'C', 'D'], vnodes, mode: 'ring' };
      const owned = [...assign(before)].filter(([, s]) => s === 'B').map(([k]) => k);
      const change = summarizeChange(before, removeServer(before, 'B'), 'remove');
      expect(change.moved.sort()).toEqual(owned.sort());
      expect(change.receivers).not.toContain('B');
    }
  });

  it('modulo moves far more keys than the ring when a server is added', () => {
    const before = initialState();
    const ring = summarizeChange(before, addServer(before), 'add');
    const modulo = summarizeChange({ ...before, mode: 'modulo' }, addServer({ ...before, mode: 'modulo' }), 'add');
    expect(modulo.moved.length).toBeGreaterThan(KEYS.length / 2);
    expect(ring.moved.length).toBeLessThan(modulo.moved.length);
    expect(ring.otherModeMoved).toBe(modulo.moved.length);
    expect(modulo.otherModeMoved).toBe(ring.moved.length);
  });

  it('respects the server limits', () => {
    let state = initialState();
    for (let i = 0; i < 10; i++) state = addServer(state);
    expect(state.servers).toHaveLength(MAX_SERVERS);
    for (const s of [...state.servers]) state = removeServer(state, s);
    expect(state.servers).toHaveLength(MIN_SERVERS);
  });

  it('reuses the first free name and keeps servers in order', () => {
    const state = addServer(removeServer({ servers: ['A', 'B', 'C', 'D'], vnodes: 1, mode: 'ring' }, 'B'));
    expect(state.servers).toEqual(['A', 'B', 'C', 'D']);
  });
});

describe('balance', () => {
  it('starts visibly unbalanced with one point per server', () => {
    expect(isBalanced(ringShares(initialState().servers, 1))).toBe(false);
  });

  it('gets every server within 20% of even with enough virtual nodes', () => {
    const sets: ServerName[][] = [
      ['A', 'B', 'C'],
      ['A', 'B', 'C', 'D'],
      ['A', 'B', 'C', 'D', 'E'],
      ['A', 'B', 'C', 'D', 'E', 'F'],
    ];
    for (const servers of sets) expect(isBalanced(ringShares(servers, 128))).toBe(true);
  });
});

describe('missions are achievable', () => {
  it('modulo-add: adding a server in modulo mode moves most keys', () => {
    const before: RingState = { ...initialState(), mode: 'modulo' };
    const after = addServer(before);
    expect(missionsAchieved(after, summarizeChange(before, after, 'add'))).toContain('modulo-add');
  });

  it('ring-add: adding a server on the ring from the starting state moves under a third', () => {
    const before = initialState();
    const after = addServer(before);
    const change = summarizeChange(before, after, 'add');
    expect(change.moved.length).toBeLessThan(KEYS.length / 3);
    expect(missionsAchieved(after, change)).toContain('ring-add');
  });

  it('ring-add is not awarded in modulo mode', () => {
    const before: RingState = { ...initialState(), mode: 'modulo' };
    const after = addServer(before);
    expect(missionsAchieved(after, summarizeChange(before, after, 'add'))).not.toContain('ring-add');
  });

  it('spread: with 8+ virtual nodes a removed server’s keys go to several servers', () => {
    const before: RingState = { servers: ['A', 'B', 'C', 'D'], vnodes: 8, mode: 'ring' };
    const after = removeServer(before, 'B');
    const change = summarizeChange(before, after, 'remove');
    expect(change.receivers.length).toBeGreaterThanOrEqual(2);
    expect(missionsAchieved(after, change)).toContain('spread');
  });

  it('spread is not awarded with one point per server, where a single neighbour takes everything', () => {
    const before: RingState = { servers: ['A', 'B', 'C', 'D'], vnodes: 1, mode: 'ring' };
    const after = removeServer(before, 'B');
    const change = summarizeChange(before, after, 'remove');
    expect(change.receivers).toHaveLength(1);
    expect(missionsAchieved(after, change)).not.toContain('spread');
  });

  it('balance: raising virtual nodes on the starting servers balances the ring', () => {
    expect(missionsAchieved(initialState(), null)).not.toContain('balance');
    expect(missionsAchieved({ ...initialState(), vnodes: 128 }, null)).toContain('balance');
    expect(missionsAchieved({ ...initialState(), vnodes: 128, mode: 'modulo' }, null)).not.toContain('balance');
  });
});

describe('ring narration', () => {
  const narrate = (before: RM.RingState, after: RM.RingState, kind: RM.ChangeKind) =>
    RM.describeRing(after, { type: 'change', change: RM.summarizeChange(before, after, kind), id: 1 }, RM.loadShares(after));

  it('quotes the same counts as the change summary', () => {
    const before = RM.initialState();
    const after = RM.addServer(before);
    const change = RM.summarizeChange(before, after, 'add');
    const { text } = narrate(before, after, 'add');
    expect(text).toContain(`moved ${change.moved.length} of ${change.total} keys`);
    expect(text).toContain(`would have moved ${change.otherModeMoved}`);
  });

  it('never says "all of them" or "the 0 keys" when nothing moved', () => {
    // Find any add or remove on the ring that moves no keys, and check its wording.
    let checked = 0;
    for (const vnodes of RM.VNODE_OPTIONS) {
      for (let size = RM.MIN_SERVERS; size <= RM.MAX_SERVERS; size++) {
        const state: RM.RingState = { servers: RM.SERVER_NAMES.slice(0, size), vnodes, mode: 'ring' };
        const changes: [RM.RingState, RM.ChangeKind][] = [[RM.addServer(state), 'add'], ...state.servers.map((s) => [RM.removeServer(state, s), 'remove'] as [RM.RingState, RM.ChangeKind])];
        for (const [after, kind] of changes) {
          if (after === state) continue;
          const change = RM.summarizeChange(state, after, kind);
          const { text } = narrate(state, after, kind);
          if (change.moved.length === 0) {
            checked++;
            expect(text).toContain('moved no keys');
          }
          expect(text).not.toMatch(/\b0 keys\b|all of them to [A-F]\. It took them from \./);
        }
      }
    }
    // Such changes do happen with few keys, so the wording matters.
    expect(checked).toBeGreaterThan(0);
  });

  it('uses the singular for one moved key', () => {
    for (const vnodes of RM.VNODE_OPTIONS) {
      const state: RM.RingState = { servers: ['A', 'B', 'C', 'D', 'E'], vnodes, mode: 'ring' };
      for (const s of state.servers) {
        const after = RM.removeServer(state, s);
        const { text } = narrate(state, after, 'remove');
        expect(text).not.toMatch(/\b1 keys\b/);
      }
    }
  });
});
