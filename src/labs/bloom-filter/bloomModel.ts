/**
 * Pure Bloom filter model for the Bloom Filter Explorer lab.
 *
 * Hashing is deterministic. Hash function i (i = 0..k-1) is 32-bit FNV-1a
 * started from its own offset basis (a per-function seed), passed through a
 * final bit mixer, then taken mod m. So the k functions behave like the
 * independent hash functions the false-positive formula assumes.
 *
 * Many libraries instead derive k positions from two hashes with
 * (h1 + i * h2) mod m (Kirsch and Mitzenmacher). That works well for large,
 * prime-sized arrays, but on this lab's tiny arrays (16 to 96 bits, all
 * multiples of 8) its positions repeat and correlate often enough to push the
 * observed false-positive rate well above (1 - e^(-kn/m))^k at k = 5.
 */

export const MIN_BITS = 16;
export const MAX_BITS = 96;
export const BITS_STEP = 8;
export const MIN_K = 1;
export const MAX_K = 5;
export const MAX_WORD_LENGTH = 20;

/** Words offered as one-click "add" buttons. */
export const ADD_PRESETS = ['apple', 'banana', 'cherry', 'grape', 'lemon', 'mango'] as const;

/** Words offered as one-click "check" buttons. None of them is in ADD_PRESETS. */
export const CHECK_PRESETS = ['kiwi', 'plum', 'peach', 'melon', 'fig', 'lime'] as const;

/** Pool the "fill with random words" button draws from. */
export const RANDOM_POOL = [
  'river', 'stone', 'cloud', 'tiger', 'piano', 'candle', 'garden', 'rocket', 'silver', 'forest',
  'window', 'bridge', 'castle', 'pencil', 'island', 'mirror', 'winter', 'planet', 'basket', 'dragon',
  'harbor', 'jacket', 'lantern', 'meadow', 'needle', 'orange', 'parrot', 'quartz', 'saddle', 'thunder',
  'violin', 'walnut', 'yogurt', 'zebra', 'anchor', 'beacon', 'cactus', 'dolphin', 'ember', 'falcon',
  'glacier', 'hammock', 'igloo', 'jungle', 'kettle', 'lobster', 'magnet', 'nectar', 'oyster', 'pepper',
  'quiver', 'raven', 'spruce', 'tulip', 'umbrella', 'velvet', 'wagon', 'yarrow', 'zipper', 'acorn',
] as const;

/**
 * Words used only to measure the observed false-positive rate. They start
 * with "~", which the input validation does not allow, so a learner can never
 * add one: every positive answer for them is a genuine false positive.
 */
export const PROBE_WORDS: readonly string[] = Array.from({ length: 200 }, (_, i) => `~probe-${i}`);

const FNV_PRIME = 16777619;
const FNV_OFFSET_BASIS = 0x811c9dc5;
/** Spreads the per-function seeds apart (the 32-bit golden ratio constant). */
const SEED_STEP = 0x9e3779b9;

function fnv1a(text: string, offsetBasis: number): number {
  let h = offsetBasis >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, FNV_PRIME) >>> 0;
  }
  return h >>> 0;
}

/** Final avalanche step (from MurmurHash3) so short words spread across small arrays. */
function mix(h: number): number {
  let x = h >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x85ebca6b) >>> 0;
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35) >>> 0;
  x ^= x >>> 16;
  return x >>> 0;
}

/** Hash function number `i` applied to `word`: a full 32-bit value before the mod m. */
export function hashWord(word: string, i: number): number {
  return mix(fnv1a(word, (FNV_OFFSET_BASIS + Math.imul(i, SEED_STEP)) >>> 0));
}

/**
 * The k bit positions for a word. Positions can occasionally repeat (two hash
 * functions landing on the same bit); real Bloom filters allow that too.
 */
export function positionsFor(word: string, m: number, k: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < k; i++) out.push(hashWord(word, i) % m);
  return out;
}

export type WordCheck = { ok: true; word: string } | { ok: false; reason: string };

/** Normalises and validates learner input. Treated as plain text only. */
export function normalizeWord(raw: string): WordCheck {
  const word = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  if (word.length === 0) return { ok: false, reason: 'Type a word first.' };
  if (word.length > MAX_WORD_LENGTH) return { ok: false, reason: `Keep it to ${MAX_WORD_LENGTH} characters or fewer.` };
  if (!/^[a-z0-9][a-z0-9 -]*$/.test(word)) return { ok: false, reason: 'Use letters, digits, spaces or hyphens.' };
  return { ok: true, word };
}

/** p ≈ (1 − e^(−kn/m))^k. An approximation that is very close for realistic sizes. */
export function theoreticalFpRate(m: number, k: number, n: number): number {
  if (n <= 0) return 0;
  return Math.pow(1 - Math.exp((-k * n) / m), k);
}

/** The real-valued k that minimises the approximate false-positive rate: (m / n) · ln 2. */
export function optimalK(m: number, n: number): number {
  if (n <= 0) return Infinity;
  return (m / n) * Math.LN2;
}

/** The whole-number k in [MIN_K, MAX_K] with the lowest approximate false-positive rate. */
export function bestIntegerK(m: number, n: number): number {
  let best = MIN_K;
  for (let k = MIN_K + 1; k <= MAX_K; k++) {
    if (theoreticalFpRate(m, k, n) < theoreticalFpRate(m, best, n)) best = k;
  }
  return best;
}

export interface AddResult {
  word: string;
  positions: number[];
  /** Positions that flipped from 0 to 1 because of this add (deduplicated). */
  newlySet: number[];
  alreadyAdded: boolean;
}

export interface CheckResult {
  word: string;
  positions: number[];
  /** Positions whose bit is 0. Any one of them proves the word was never added. */
  zeroPositions: number[];
  verdict: 'definitely-not' | 'probably';
  /** Whether the word really was added (the lab knows; a real filter does not). */
  actuallyAdded: boolean;
  falsePositive: boolean;
}

export class BloomFilter {
  readonly bits: Uint8Array;
  private readonly words: string[] = [];
  private readonly wordSet = new Set<string>();

  constructor(
    readonly m: number,
    readonly k: number,
  ) {
    this.bits = new Uint8Array(m);
  }

  /** Builds a filter of a new size by re-inserting every word, as a real system would have to. */
  static rebuild(from: BloomFilter, m: number, k: number): BloomFilter {
    const next = new BloomFilter(m, k);
    for (const w of from.added) next.add(w);
    return next;
  }

  get n(): number {
    return this.words.length;
  }

  get added(): readonly string[] {
    return this.words;
  }

  get bitsSet(): number {
    let count = 0;
    for (const b of this.bits) count += b;
    return count;
  }

  has(word: string): boolean {
    return this.wordSet.has(word);
  }

  add(word: string): AddResult {
    const positions = positionsFor(word, this.m, this.k);
    const alreadyAdded = this.wordSet.has(word);
    const newlySet: number[] = [];
    for (const p of positions) {
      if (this.bits[p] === 0) {
        this.bits[p] = 1;
        newlySet.push(p);
      }
    }
    if (!alreadyAdded) {
      this.wordSet.add(word);
      this.words.push(word);
    }
    return { word, positions, newlySet, alreadyAdded };
  }

  check(word: string): CheckResult {
    const positions = positionsFor(word, this.m, this.k);
    const zeroPositions = [...new Set(positions.filter((p) => this.bits[p] === 0))];
    const verdict = zeroPositions.length > 0 ? 'definitely-not' : 'probably';
    const actuallyAdded = this.wordSet.has(word);
    return { word, positions, zeroPositions, verdict, actuallyAdded, falsePositive: verdict === 'probably' && !actuallyAdded };
  }

  /** Share of never-added probe words that the filter wrongly reports as "probably present". */
  observedFpRate(probes: readonly string[] = PROBE_WORDS): number {
    let positives = 0;
    let total = 0;
    for (const w of probes) {
      if (this.wordSet.has(w)) continue;
      total++;
      if (this.check(w).verdict === 'probably') positives++;
    }
    return total === 0 ? 0 : positives / total;
  }
}

/**
 * Picks up to `count` words from the random pool that are not in the filter
 * yet, using the supplied random source so the order is repeatable.
 */
export function pickRandomWords(filter: BloomFilter, count: number, random: () => number): string[] {
  const remaining = RANDOM_POOL.filter((w) => !filter.has(w));
  const picked: string[] = [];
  while (picked.length < count && remaining.length > 0) {
    const i = Math.floor(random() * remaining.length);
    picked.push(remaining.splice(i, 1)[0]!);
  }
  return picked;
}

// ---------- Missions ----------

export type MissionId = 'definitely-not' | 'false-positive' | 'best-k' | 'under-five';

export const MISSION_TEXT: Record<MissionId, string> = {
  'definitely-not': 'Check a word and get a "definitely not present" answer.',
  'false-positive': 'Trigger a false positive: a word you never added that the filter says is probably present. (Hint: fill the filter first.)',
  'best-k': 'With at least 5 words added, move the hash-function slider to the k that gives the lowest theoretical false-positive rate for the current size.',
  'under-five': 'Add at least 10 words and keep both the theoretical and the observed false-positive rates under 5%.',
};

export const MIN_WORDS_FOR_BEST_K = 5;
export const MIN_WORDS_FOR_UNDER_FIVE = 10;

/** True when the "best k" mission is satisfied for this filter (the learner must also have moved k). */
export function isBestK(filter: BloomFilter): boolean {
  return filter.n >= MIN_WORDS_FOR_BEST_K && filter.k === bestIntegerK(filter.m, filter.n);
}

export function isUnderFive(filter: BloomFilter): boolean {
  return (
    filter.n >= MIN_WORDS_FOR_UNDER_FIVE &&
    theoreticalFpRate(filter.m, filter.k, filter.n) < 0.05 &&
    filter.observedFpRate() < 0.05
  );
}
