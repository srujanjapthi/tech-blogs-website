/** Pure cache model with pluggable eviction policies, plus the lab's request flow. No React. */

import { createRandom } from '../kit/useSimulationClock';

export type EvictionPolicy = 'lru' | 'lfu' | 'fifo';

export interface CacheEntry {
  key: string;
  /** Monotonic counter value when the entry was inserted. */
  insertedAt: number;
  /** Counter value when the entry was last read or written. */
  lastUsed: number;
  /** Number of reads since insertion (including the insert). */
  uses: number;
}

export interface AccessResult {
  hit: boolean;
  evicted: CacheEntry | null;
}

export class CacheModel {
  private clock = 0;
  entries: CacheEntry[] = [];

  constructor(
    public capacity: number,
    public policy: EvictionPolicy,
  ) {}

  /** Number of accesses so far; used to show how long ago an entry was touched. */
  get now(): number {
    return this.clock;
  }

  has(key: string): boolean {
    return this.entries.some((e) => e.key === key);
  }

  /** Read a key; on a miss, load it into the cache (evicting if full). */
  access(key: string): AccessResult {
    this.clock++;
    const existing = this.entries.find((e) => e.key === key);
    if (existing) {
      existing.lastUsed = this.clock;
      existing.uses++;
      return { hit: true, evicted: null };
    }
    let evicted: CacheEntry | null = null;
    if (this.entries.length >= this.capacity) {
      evicted = this.victim();
      this.entries = this.entries.filter((e) => e !== evicted);
    }
    this.entries.push({ key, insertedAt: this.clock, lastUsed: this.clock, uses: 1 });
    return { hit: false, evicted };
  }

  /** The entry the current policy would evict next. */
  victim(): CacheEntry | null {
    if (this.entries.length === 0) return null;
    const lowest = (better: (a: CacheEntry, b: CacheEntry) => boolean) => this.entries.reduce((worst, e) => (better(e, worst) ? e : worst));
    switch (this.policy) {
      case 'lru':
        return lowest((a, b) => a.lastUsed < b.lastUsed);
      case 'fifo':
        return lowest((a, b) => a.insertedAt < b.insertedAt);
      case 'lfu':
        // Fewest uses; ties go to the least recently used, so the result is deterministic.
        return lowest((a, b) => a.uses < b.uses || (a.uses === b.uses && a.lastUsed < b.lastUsed));
    }
  }

  resize(capacity: number): CacheEntry[] {
    this.capacity = capacity;
    const evicted: CacheEntry[] = [];
    while (this.entries.length > capacity) {
      const v = this.victim();
      if (!v) break;
      evicted.push(v);
      this.entries = this.entries.filter((e) => e !== v);
    }
    return evicted;
  }
}

/**
 * Samples keys with a Zipf-like distribution: the first key is the most
 * popular, the second half as popular, and so on. Real traffic looks like this.
 */
export function zipfSampler(keys: readonly string[], random: () => number): () => string {
  const weights = keys.map((_, i) => 1 / (i + 1));
  const total = weights.reduce((a, b) => a + b, 0);
  return () => {
    let r = random() * total;
    for (let i = 0; i < keys.length; i++) {
      r -= weights[i]!;
      if (r <= 0) return keys[i]!;
    }
    return keys[keys.length - 1]!;
  };
}

/* ---------- The lab's request flow (cache-aside), kept out of React ---------- */

export const KEYS = ['user:1', 'user:2', 'user:3', 'user:4', 'user:5', 'user:6', 'user:7', 'user:8'] as const;
export const HIT_MS = 1;
export const MISS_MS = 50;
/** The hit rate and average latency cover this many recent requests. */
export const WINDOW = 20;
/** Clicks queued while a request is still on screen. */
export const MAX_PENDING = 4;
/** Realistic traffic plays faster so the hit rate settles in reasonable time. */
export const AUTO_SPEED = 2.6;
/** Pause between generated requests, in ms of lab time. */
export const AUTO_GAP_MS = 120;
export const MIN_CAPACITY = 2;
export const MAX_CAPACITY = 6;
export const TRAFFIC_SEED = 11;

/**
 * Cache-aside read path, exactly as taught in the caching lessons:
 * the app asks the cache; on a miss the cache only says "not found", and the
 * app itself reads the database and then writes the value into the cache.
 */
export type Phase = 'to-cache' | 'to-app-hit' | 'to-app-miss' | 'to-db' | 'db-work' | 'db-to-app' | 'to-cache-store';

export const PHASE_MS: Record<Phase, number> = {
  'to-cache': 420,
  'to-app-hit': 420,
  'to-app-miss': 420,
  'to-db': 520,
  'db-work': 380,
  'db-to-app': 520,
  'to-cache-store': 420,
};

export interface Flight {
  key: string;
  phase: Phase;
  elapsed: number;
}

export type CacheEvent =
  | { kind: 'request'; key: string; hit: boolean; evicted: string | null }
  | { kind: 'resize'; capacity: number; evicted: string[] };

export type MissionId = 'hit' | 'evict' | 'hit-rate' | 'small';

export const MISSION_TEXT: Record<MissionId, string> = {
  hit: 'Request the same user twice to get a cache hit.',
  evict: 'Fill every slot, then request a new user to force an eviction.',
  'hit-rate': 'Turn on realistic traffic and tune the cache to reach a 60%+ hit rate.',
  small: 'Under realistic traffic, shrink the cache to 2 slots. What happens to the hit rate?',
};

/** Requests needed at 2 slots under realistic traffic before the "small" mission counts. */
const SMALL_REQUESTS = 12;

/**
 * Everything the cache lab shows: the cache, the one request on screen, queued
 * clicks, recent hits and totals. The view calls these methods and re-renders,
 * so a request is applied exactly once whatever the frame timing.
 */
export class CacheSession {
  model: CacheModel;
  flight: Flight | null = null;
  pending: string[] = [];
  recent: boolean[] = [];
  requests = 0;
  dbReads = 0;
  last: CacheEvent | null = null;
  /** The slot that just changed, for a brief highlight. */
  flash: { key: string; tone: 'ok' | 'accent' } | null = null;
  auto = false;
  missions = new Set<MissionId>();

  private idleMs = 0;
  private smallRequests = 0;
  private sample: () => string;

  constructor(capacity = 3, policy: EvictionPolicy = 'lru', seed = TRAFFIC_SEED) {
    this.model = new CacheModel(capacity, policy);
    this.sample = zipfSampler(KEYS, createRandom(seed));
  }

  get hitRate(): number | null {
    if (this.recent.length === 0) return null;
    return this.recent.filter(Boolean).length / this.recent.length;
  }

  /** Average over the same window as the hit rate: 1 ms per hit, 1 + 50 ms per miss. */
  get avgLatencyMs(): number | null {
    if (this.recent.length === 0) return null;
    return this.recent.reduce((sum, hit) => sum + (hit ? HIT_MS : HIT_MS + MISS_MS), 0) / this.recent.length;
  }

  /** A click on a user. `instant` resolves it at once (reduced motion). */
  request(key: string, instant = false): void {
    if (instant) {
      this.resolveInstantly(key);
      return;
    }
    if (!this.flight) this.flight = { key, phase: 'to-cache', elapsed: 0 };
    else if (this.pending.length < MAX_PENDING) this.pending.push(key);
  }

  setAuto(on: boolean): void {
    this.auto = on;
    this.idleMs = 0;
    this.smallRequests = 0;
  }

  setPolicy(policy: EvictionPolicy): void {
    this.model.policy = policy;
  }

  setCapacity(capacity: number): void {
    const next = Math.max(MIN_CAPACITY, Math.min(MAX_CAPACITY, capacity));
    if (next === this.model.capacity) return;
    const evicted = this.model.resize(next);
    this.smallRequests = 0;
    if (evicted.length > 0) this.last = { kind: 'resize', capacity: next, evicted: evicted.map((e) => e.key) };
  }

  /** Move time forward. `instant` is true when the learner prefers reduced motion. */
  advance(dtMs: number, instant = false): void {
    let budget = dtMs * (this.auto ? AUTO_SPEED : 1);
    if (this.flight) {
      let f: Flight | null = { ...this.flight, elapsed: this.flight.elapsed + budget };
      while (f && f.elapsed >= PHASE_MS[f.phase]) {
        const overflow = f.elapsed - PHASE_MS[f.phase];
        f = this.nextPhase(f);
        if (f) f.elapsed = overflow;
      }
      this.flight = f;
      if (f) return;
      this.idleMs = 0;
      budget = 0;
    }
    const next = this.pending.shift();
    if (next !== undefined) {
      this.request(next, instant);
      return;
    }
    if (!this.auto) return;
    this.idleMs += budget;
    if (this.idleMs <= AUTO_GAP_MS) return;
    this.idleMs = 0;
    this.request(this.sample(), instant);
  }

  private resolveInstantly(key: string): void {
    const hit = this.model.has(key);
    const { evicted } = this.model.access(key);
    this.flash = { key, tone: hit ? 'ok' : 'accent' };
    this.finish(key, hit, evicted?.key ?? null);
  }

  /** Moves a request to its next phase and applies cache changes at the right moment. */
  private nextPhase(f: Flight): Flight | null {
    switch (f.phase) {
      case 'to-cache':
        if (this.model.has(f.key)) {
          this.model.access(f.key);
          this.flash = { key: f.key, tone: 'ok' };
          return { ...f, phase: 'to-app-hit', elapsed: 0 };
        }
        return { ...f, phase: 'to-app-miss', elapsed: 0 };
      case 'to-app-hit':
        this.finish(f.key, true, null);
        return null;
      case 'to-app-miss':
        return { ...f, phase: 'to-db', elapsed: 0 };
      case 'to-db':
        return { ...f, phase: 'db-work', elapsed: 0 };
      case 'db-work':
        return { ...f, phase: 'db-to-app', elapsed: 0 };
      case 'db-to-app':
        return { ...f, phase: 'to-cache-store', elapsed: 0 };
      case 'to-cache-store': {
        // The app stores the value; this is when a full cache must evict.
        const { evicted } = this.model.access(f.key);
        this.flash = { key: f.key, tone: 'accent' };
        this.finish(f.key, false, evicted?.key ?? null);
        return null;
      }
    }
  }

  private finish(key: string, hit: boolean, evicted: string | null): void {
    this.recent = [...this.recent, hit].slice(-WINDOW);
    this.requests++;
    if (!hit) this.dbReads++;
    this.last = { kind: 'request', key, hit, evicted };
    if (hit) this.missions.add('hit');
    if (evicted) this.missions.add('evict');
    if (this.auto && this.recent.length >= WINDOW && (this.hitRate ?? 0) >= 0.6) this.missions.add('hit-rate');
    if (this.auto && this.model.capacity === MIN_CAPACITY) {
      this.smallRequests++;
      if (this.smallRequests >= SMALL_REQUESTS) this.missions.add('small');
    } else {
      this.smallRequests = 0;
    }
  }
}
