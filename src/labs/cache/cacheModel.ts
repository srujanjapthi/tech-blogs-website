/** Pure cache model with pluggable eviction policies. */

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
    const by = (score: (e: CacheEntry) => number) =>
      this.entries.reduce((worst, e) => (score(e) < score(worst) ? e : worst));
    switch (this.policy) {
      case 'lru':
        return by((e) => e.lastUsed);
      case 'fifo':
        return by((e) => e.insertedAt);
      case 'lfu':
        // Ties broken by recency so the result is deterministic.
        return by((e) => e.uses * 1e6 + e.lastUsed);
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
