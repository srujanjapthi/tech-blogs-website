import { describe, expect, it } from 'vitest';
import { createRandom } from '../kit/useSimulationClock';
import {
  DEFAULT_CAPACITY,
  INSERT_WRITES,
  KEYS,
  LruCache,
  MAX_CAPACITY,
  MIN_CAPACITY,
  MISSING,
  MISSION_IDS,
  UNLINK_WRITES,
  parseValue,
} from './lruModel';

const order = (c: LruCache) => c.entries().map((e) => e.key);

/**
 * Reference LRU built on a JavaScript Map, which iterates in insertion order:
 * the first key is the least recently used. Deleting and re-setting a key
 * moves it to the end (most recently used).
 */
class ReferenceLru {
  private readonly map = new Map<string, number>();
  constructor(private capacity: number) {}

  get(key: string): number {
    const value = this.map.get(key);
    if (value === undefined) return -1;
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }

  /** Returns the evicted key, if any. */
  put(key: string, value: number): string | null {
    let evicted: string | null = null;
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.capacity) {
      evicted = this.map.keys().next().value!;
      this.map.delete(evicted);
    }
    this.map.set(key, value);
    return evicted;
  }

  resize(capacity: number): string[] {
    this.capacity = capacity;
    const evicted: string[] = [];
    while (this.map.size > capacity) {
      const oldest = this.map.keys().next().value!;
      this.map.delete(oldest);
      evicted.push(oldest);
    }
    return evicted;
  }

  /** Most recently used first, to match the lab's head-to-tail order. */
  entries(): { key: string; value: number }[] {
    return [...this.map.entries()].reverse().map(([key, value]) => ({ key, value }));
  }
}

describe('LruCache basics', () => {
  it('starts empty with the default capacity of 3 and a valid list', () => {
    const c = new LruCache();
    expect(c.capacity).toBe(DEFAULT_CAPACITY);
    expect(DEFAULT_CAPACITY).toBe(3);
    expect(c.size).toBe(0);
    expect(c.lruKey()).toBeNull();
    expect(c.checkIntegrity()).toBeNull();
  });

  it('keeps the most recently used key first and the least recently used last', () => {
    const c = new LruCache(3);
    c.put('A', 1);
    c.put('B', 2);
    c.put('C', 3);
    expect(order(c)).toEqual(['C', 'B', 'A']);
    expect(c.lruKey()).toBe('A');
  });

  it('get on a hit returns the value and moves the key to the front', () => {
    const c = new LruCache(3);
    c.put('A', 1);
    c.put('B', 2);
    c.put('C', 3);
    const r = c.get('A');
    expect(r.outcome).toBe('hit');
    expect(r.returned).toBe(1);
    expect(r.wasFront).toBe(false);
    expect(order(c)).toEqual(['A', 'C', 'B']);
  });

  it('get on a miss returns -1 and changes nothing', () => {
    const c = new LruCache(3);
    c.put('A', 1);
    c.put('B', 2);
    const before = c.snapshot();
    const r = c.get('F');
    expect(MISSING).toBe(-1);
    expect(r.outcome).toBe('miss');
    expect(r.returned).toBe(-1);
    expect(r.pointerWrites).toBe(0);
    expect(c.snapshot()).toEqual(before);
  });

  it('put on an existing key updates the value, moves it to the front and evicts nothing', () => {
    const c = new LruCache(3);
    c.put('A', 1);
    c.put('B', 2);
    c.put('C', 3);
    const r = c.put('A', 9);
    expect(r.outcome).toBe('update');
    expect(r.previousValue).toBe(1);
    expect(r.evicted).toBeNull();
    expect(c.entries()).toEqual([
      { key: 'A', value: 9 },
      { key: 'C', value: 3 },
      { key: 'B', value: 2 },
    ]);
  });

  it('a full cache evicts the node before tail when a new key is put', () => {
    const c = new LruCache(3);
    c.put('A', 1);
    c.put('B', 2);
    c.put('C', 3);
    const r = c.put('D', 4);
    expect(r.evicted).toEqual({ key: 'A', value: 1 });
    expect(c.has('A')).toBe(false);
    expect(order(c)).toEqual(['D', 'C', 'B']);
    expect(c.evictions).toBe(1);
  });

  it('with capacity 1 every new key evicts the previous one', () => {
    const c = new LruCache(1);
    c.put('A', 1);
    expect(c.put('B', 2).evicted?.key).toBe('A');
    expect(order(c)).toEqual(['B']);
    expect(c.checkIntegrity()).toBeNull();
  });

  it('clamps the capacity to 1..5', () => {
    expect(new LruCache(0).capacity).toBe(MIN_CAPACITY);
    expect(new LruCache(9).capacity).toBe(MAX_CAPACITY);
    const c = new LruCache();
    expect(c.setCapacity(7).to).toBe(MAX_CAPACITY);
  });

  it('shrinking the capacity evicts from the least recently used end', () => {
    const c = new LruCache(5);
    for (const k of ['A', 'B', 'C', 'D', 'E']) c.put(k, 1);
    c.get('A');
    const r = c.setCapacity(2);
    expect(r.evicted.map((e) => e.key)).toEqual(['B', 'C', 'D']);
    expect(order(c)).toEqual(['A', 'E']);
    expect(c.checkIntegrity()).toBeNull();
  });

  it('growing the capacity evicts nothing', () => {
    const c = new LruCache(2);
    c.put('A', 1);
    c.put('B', 2);
    expect(c.setCapacity(5).evicted).toEqual([]);
    expect(order(c)).toEqual(['B', 'A']);
  });
});

describe('O(1) work per operation', () => {
  it('uses a fixed number of pointer writes whatever the size', () => {
    for (let cap = MIN_CAPACITY; cap <= MAX_CAPACITY; cap++) {
      const c = new LruCache(cap);
      for (const k of KEYS.slice(0, cap)) expect(c.put(k, 1).pointerWrites).toBe(INSERT_WRITES);
      const last = KEYS[cap - 1]!;
      expect(c.get(KEYS[0]).pointerWrites).toBe(UNLINK_WRITES + INSERT_WRITES);
      expect(c.put(last, 2).pointerWrites).toBe(UNLINK_WRITES + INSERT_WRITES);
      expect(c.get('Z').pointerWrites).toBe(0);
      // A new key in a full cache: unlink the tail-side node, then insert the new one.
      expect(c.put(KEYS[5], 3).pointerWrites).toBe(UNLINK_WRITES + INSERT_WRITES);
    }
  });
});

describe('steps', () => {
  it('records each pointer change with the real neighbor names', () => {
    const c = new LruCache(3);
    c.put('A', 1);
    c.put('B', 2);
    c.put('C', 3);
    const r = c.get('B');
    expect(r.steps.map((s) => s.kind)).toEqual(['lookup-hit', 'unlink', 'insert', 'return']);
    expect(r.steps[1]!.code).toBe('C.next = A; A.prev = C');
    expect(r.steps[2]!.code).toBe('B.prev = head; B.next = C; C.prev = B; head.next = B');
    // While unlinked, B is outside the list but the map still points at it.
    expect(r.steps[1]!.snapshot.list.map((n) => n.key)).toEqual(['C', 'A']);
    expect(r.steps[1]!.snapshot.detached?.key).toBe('B');
    expect(r.steps[1]!.snapshot.map.map((m) => m.key)).toContain('B');
  });

  it('a put that evicts unlinks the tail-side node, deletes its key, then creates, stores and inserts', () => {
    const c = new LruCache(2);
    c.put('A', 1);
    c.put('B', 2);
    const r = c.put('C', 3);
    expect(r.steps.map((s) => s.kind)).toEqual(['lookup-miss', 'evict', 'map-remove', 'create', 'map-put', 'insert']);
    expect(r.steps[1]!.code).toBe('B.next = tail; tail.prev = B');
    expect(r.steps[2]!.code).toBe('map.remove("A")');
    expect(r.steps[2]!.snapshot.map.map((m) => m.key)).toEqual(['B']);
    expect(r.steps[4]!.snapshot.detached?.key).toBe('C');
    expect(r.steps[4]!.snapshot.map.map((m) => m.key)).toEqual(['B', 'C']);
  });

  it('inserting into an empty cache links the node between head and tail', () => {
    const c = new LruCache();
    const r = c.put('A', 5);
    expect(r.steps.at(-1)!.code).toBe('A.prev = head; A.next = tail; tail.prev = A; head.next = A');
  });

  it('the last step snapshot matches the cache state', () => {
    const c = new LruCache(3);
    const random = createRandom(3);
    for (let i = 0; i < 200; i++) {
      const key = KEYS[Math.floor(random() * KEYS.length)]!;
      const r = random() < 0.5 ? c.get(key) : c.put(key, i % 100);
      expect(r.steps.at(-1)!.snapshot).toEqual(c.snapshot());
    }
  });
});

describe('matches a reference LRU on random operations', () => {
  for (const seed of [1, 2, 3, 7, 42, 99, 1234, 2024]) {
    it(`seed ${seed}`, () => {
      const random = createRandom(seed);
      let capacity = MIN_CAPACITY + Math.floor(random() * MAX_CAPACITY);
      const lab = new LruCache(capacity);
      const ref = new ReferenceLru(capacity);
      for (let i = 0; i < 2000; i++) {
        const roll = random();
        const key = KEYS[Math.floor(random() * KEYS.length)]!;
        if (roll < 0.45) {
          expect(lab.get(key).returned).toBe(ref.get(key));
        } else if (roll < 0.95) {
          const value = Math.floor(random() * 100);
          expect(lab.put(key, value).evicted?.key ?? null).toBe(ref.put(key, value));
        } else {
          capacity = MIN_CAPACITY + Math.floor(random() * MAX_CAPACITY);
          expect(lab.setCapacity(capacity).evicted.map((e) => e.key)).toEqual(ref.resize(capacity));
        }
        expect(lab.entries()).toEqual(ref.entries());
        expect(lab.checkIntegrity()).toBeNull();
      }
    });
  }
});

describe('missions are achievable with the lab controls', () => {
  const fill = (c: LruCache, keys: readonly string[]) => keys.forEach((k, i) => c.put(k, i + 1));

  it('every mission has text and starts undone', () => {
    const c = new LruCache();
    expect(MISSION_IDS).toHaveLength(4);
    expect(c.achieved.size).toBe(0);
  });

  it('evict: fill the default cache, then put a fourth key', () => {
    const c = new LruCache();
    fill(c, ['A', 'B', 'C']);
    expect(c.achieved.has('evict')).toBe(false);
    c.put('D', 4);
    expect(c.achieved.has('evict')).toBe(true);
  });

  it('evict is not earned by shrinking the capacity', () => {
    const c = new LruCache();
    fill(c, ['A', 'B', 'C']);
    c.setCapacity(1);
    expect(c.achieved.has('evict')).toBe(false);
  });

  it('save: read the key before tail while full, then put a new key', () => {
    const c = new LruCache();
    fill(c, ['A', 'B', 'C']);
    expect(c.lruKey()).toBe('A');
    c.get('A');
    const r = c.put('D', 4);
    expect(r.evicted?.key).toBe('B');
    expect(r.saved).toBe('A');
    expect(c.has('A')).toBe(true);
    expect(c.achieved.has('save')).toBe(true);
  });

  it('save is not earned without reading the least recently used key', () => {
    const c = new LruCache();
    fill(c, ['A', 'B', 'C']);
    c.get('B');
    expect(c.put('D', 4).saved).toBeNull();
    expect(c.achieved.has('save')).toBe(false);
  });

  it('save is not earned when the read key is evicted anyway', () => {
    const c = new LruCache(3);
    fill(c, ['A', 'B', 'C']);
    c.get('A'); // A, C, B
    c.put('B', 5); // B, A, C (an update, not a read of the key before tail)
    c.put('C', 6); // C, B, A: A has drifted back to the tail end
    const r = c.put('D', 4);
    expect(r.evicted?.key).toBe('A');
    expect(r.saved).toBeNull();
    expect(c.achieved.has('save')).toBe(false);
  });

  it('save is not earned with capacity 1, where the only key is always next to go', () => {
    const c = new LruCache(1);
    c.put('A', 1);
    c.get('A');
    c.put('B', 2);
    expect(c.achieved.has('save')).toBe(false);
  });

  it('update: put a new value for a stored key that is not first', () => {
    const c = new LruCache();
    fill(c, ['A', 'B']);
    c.put('B', 7); // already first: no move
    expect(c.achieved.has('update')).toBe(false);
    const r = c.put('A', 7);
    expect(r.wasFront).toBe(false);
    expect(order(c)[0]).toBe('A');
    expect(c.achieved.has('update')).toBe(true);
  });

  it('miss: get a key that was never put', () => {
    const c = new LruCache();
    c.get('E');
    expect(c.achieved.has('miss')).toBe(true);
  });

  it('all four missions in one session at the default capacity', () => {
    const c = new LruCache();
    c.get('A');
    fill(c, ['A', 'B', 'C']);
    c.put('B', 20);
    c.get('A');
    c.put('D', 4);
    expect([...c.achieved].sort()).toEqual([...MISSION_IDS].sort());
  });
});

describe('parseValue', () => {
  it('accepts whole numbers from 0 to 99', () => {
    expect(parseValue('0')).toEqual({ ok: true, value: 0 });
    expect(parseValue(' 42 ')).toEqual({ ok: true, value: 42 });
    expect(parseValue('99')).toEqual({ ok: true, value: 99 });
  });

  it('rejects empty, negative, decimal and large input', () => {
    for (const raw of ['', ' ', '-1', '1.5', '100', 'abc', '1e2']) expect(parseValue(raw).ok).toBe(false);
  });
});
