import { describe, expect, it } from 'vitest';
import { createRandom } from '../kit/useSimulationClock';
import { CacheModel, CacheSession, KEYS, MAX_PENDING, PHASE_MS, WINDOW, zipfSampler, type EvictionPolicy, type Phase } from './cacheModel';

const MISS_PATH: Phase[] = ['to-cache', 'to-app-miss', 'to-db', 'db-work', 'db-to-app', 'to-cache-store'];
const MISS_MS = MISS_PATH.reduce((sum, p) => sum + PHASE_MS[p], 0);

/** Advance in small frames until nothing is in flight. */
function settle(s: CacheSession, frame = 16) {
  for (let i = 0; i < 100_000 && (s.flight || s.pending.length); i++) s.advance(frame);
}

describe('CacheModel eviction', () => {
  it('replays the lesson sequence: LRU and LFU evict user:2, FIFO evicts user:1', () => {
    const expected: Record<EvictionPolicy, string> = { lru: 'user:2', lfu: 'user:2', fifo: 'user:1' };
    for (const policy of ['lru', 'lfu', 'fifo'] as const) {
      const c = new CacheModel(3, policy);
      ['user:1', 'user:2', 'user:3', 'user:1'].forEach((k) => c.access(k));
      expect(c.victim()?.key).toBe(expected[policy]);
      expect(c.access('user:4').evicted?.key).toBe(expected[policy]);
    }
  });

  it('LFU still evicts the least used entry after a million accesses', () => {
    // A score of uses * 1e6 + lastUsed breaks once the clock passes a million.
    const c = new CacheModel(3, 'lfu');
    c.access('a');
    c.access('a');
    for (let i = 0; i < 1_000_001; i++) c.access('hot');
    c.access('b');
    expect(c.access('c').evicted?.key).toBe('b');
  });

  it('LFU breaks ties by recency', () => {
    const c = new CacheModel(2, 'lfu');
    c.access('a');
    c.access('b');
    expect(c.victim()?.key).toBe('a');
  });

  it('long-run hit rates match the lesson: size matters more than policy', () => {
    const rate = (capacity: number, policy: EvictionPolicy) => {
      let hits = 0;
      let total = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const c = new CacheModel(capacity, policy);
        const sample = zipfSampler(KEYS, createRandom(seed));
        for (let i = 0; i < 2000; i++) {
          const hit = c.access(sample()).hit;
          if (i >= 100) {
            total++;
            if (hit) hits++;
          }
        }
      }
      return hits / total;
    };
    const lru3 = rate(3, 'lru');
    const lfu3 = rate(3, 'lfu');
    const fifo3 = rate(3, 'fifo');
    const lru5 = rate(5, 'lru');
    // Stable popularity suits LFU.
    expect(lfu3).toBeGreaterThan(lru3);
    expect(lfu3).toBeGreaterThan(fifo3);
    // Going from 3 to 5 slots helps more than the best policy change at 3 slots.
    expect(lru5 - lru3).toBeGreaterThan(Math.max(lfu3, lru3, fifo3) - Math.min(lfu3, lru3, fifo3));
  });
});

describe('CacheSession (cache-aside flow)', () => {
  it('a miss goes app → cache → app → database → app → cache, and only then stores the key', () => {
    const s = new CacheSession();
    s.request('user:1');
    const seen: Phase[] = [];
    for (let t = 0; t < MISS_MS + 100 && s.flight; t += 10) {
      if (seen.at(-1) !== s.flight.phase) seen.push(s.flight.phase);
      if (s.flight.phase !== 'to-cache-store') expect(s.model.has('user:1')).toBe(false);
      s.advance(10);
    }
    expect(seen).toEqual(MISS_PATH);
    expect(s.model.has('user:1')).toBe(true);
    expect(s.last).toEqual({ kind: 'request', key: 'user:1', hit: false, evicted: null });
    expect(s.dbReads).toBe(1);
  });

  it('a hit returns from the cache without touching the database', () => {
    const s = new CacheSession();
    s.request('user:1');
    settle(s);
    s.request('user:1');
    settle(s);
    expect(s.requests).toBe(2);
    expect(s.dbReads).toBe(1);
    expect(s.hitRate).toBe(0.5);
    expect(s.avgLatencyMs).toBe((1 + 51) / 2);
  });

  it('counts every request exactly once, however the frames are sliced', () => {
    const clicks = ['user:1', 'user:2', 'user:1', 'user:3', 'user:4'];
    const tiny = new CacheSession();
    const big = new CacheSession();
    for (const k of clicks) {
      tiny.request(k);
      big.request(k);
    }
    settle(tiny, 1);
    settle(big, 100);
    for (const s of [tiny, big]) {
      expect(s.requests).toBe(clicks.length);
      expect(s.recent).toHaveLength(clicks.length);
    }
    expect(tiny.dbReads).toBe(big.dbReads);
    expect(tiny.model.entries.map((e) => e.key)).toEqual(big.model.entries.map((e) => e.key));
  });

  it('queues at most a few clicks while a request is on screen', () => {
    const s = new CacheSession();
    for (let i = 0; i < 10; i++) s.request('user:1');
    expect(s.pending).toHaveLength(MAX_PENDING);
    settle(s);
    expect(s.requests).toBe(MAX_PENDING + 1);
  });

  it('resolves at once with reduced motion', () => {
    const s = new CacheSession();
    s.request('user:5', true);
    expect(s.flight).toBeNull();
    expect(s.requests).toBe(1);
    expect(s.model.has('user:5')).toBe(true);
  });

  it('reports which entries a smaller cache evicted', () => {
    const s = new CacheSession(4);
    ['user:1', 'user:2', 'user:3', 'user:4'].forEach((k) => s.request(k, true));
    s.setCapacity(2);
    expect(s.last).toEqual({ kind: 'resize', capacity: 2, evicted: ['user:1', 'user:2'] });
    expect(s.model.entries).toHaveLength(2);
  });

  it('clamps the cache size to the slider range', () => {
    const s = new CacheSession();
    s.setCapacity(99);
    expect(s.model.capacity).toBe(6);
    s.setCapacity(0);
    expect(s.model.capacity).toBe(2);
  });

  it('realistic traffic keeps generating requests and keeps the window at 20', () => {
    const s = new CacheSession();
    s.setAuto(true);
    for (let t = 0; t < 60_000; t += 16) s.advance(16);
    expect(s.requests).toBeGreaterThan(40);
    expect(s.recent).toHaveLength(WINDOW);
  });
});

describe('Cache missions are achievable', () => {
  it('hit and evict by clicking', () => {
    const s = new CacheSession();
    ['user:1', 'user:1'].forEach((k) => s.request(k, true));
    expect(s.missions.has('hit')).toBe(true);
    ['user:2', 'user:3', 'user:4'].forEach((k) => s.request(k, true));
    expect(s.missions.has('evict')).toBe(true);
  });

  it('hit-rate: realistic traffic with a bigger cache reaches 60%', () => {
    const s = new CacheSession();
    s.setCapacity(5);
    s.setAuto(true);
    for (let t = 0; t < 120_000 && !s.missions.has('hit-rate'); t += 16) s.advance(16);
    expect(s.missions.has('hit-rate')).toBe(true);
  });

  it('small: realistic traffic at 2 slots', () => {
    const s = new CacheSession();
    s.setAuto(true);
    s.setCapacity(2);
    for (let t = 0; t < 60_000 && !s.missions.has('small'); t += 16) s.advance(16);
    expect(s.missions.has('small')).toBe(true);
  });

  it('hit-rate is not awarded for clicking alone', () => {
    const s = new CacheSession(6);
    for (let i = 0; i < 30; i++) s.request('user:1', true);
    expect(s.missions.has('hit-rate')).toBe(false);
  });
});
