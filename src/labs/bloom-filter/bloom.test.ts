import { describe, expect, it } from 'vitest';
import { createRandom } from '../kit/useSimulationClock';
import {
  ADD_PRESETS,
  BloomFilter,
  CHECK_PRESETS,
  MAX_BITS,
  MAX_K,
  MIN_BITS,
  MIN_K,
  PROBE_WORDS,
  RANDOM_POOL,
  bestIntegerK,
  isBestK,
  isUnderFive,
  normalizeWord,
  optimalK,
  pickRandomWords,
  positionsFor,
  theoreticalFpRate,
} from './bloomModel';

describe('hashing', () => {
  it('is deterministic and stays inside the bit array', () => {
    for (let m = MIN_BITS; m <= MAX_BITS; m += 8) {
      for (let k = MIN_K; k <= MAX_K; k++) {
        const a = positionsFor('apple', m, k);
        expect(a).toEqual(positionsFor('apple', m, k));
        expect(a).toHaveLength(k);
        for (const p of a) {
          expect(Number.isInteger(p)).toBe(true);
          expect(p).toBeGreaterThanOrEqual(0);
          expect(p).toBeLessThan(m);
        }
      }
    }
  });

  it('gives different words different positions', () => {
    expect(positionsFor('apple', 64, 3)).not.toEqual(positionsFor('apples', 64, 3));
  });
});

describe('Bloom filter', () => {
  it('never gives a false negative', () => {
    for (let m = MIN_BITS; m <= MAX_BITS; m += 8) {
      for (let k = MIN_K; k <= MAX_K; k++) {
        const f = new BloomFilter(m, k);
        for (const w of RANDOM_POOL) {
          f.add(w);
          // Every word added so far must still test positive.
          for (const added of f.added) expect(f.check(added).verdict).toBe('probably');
        }
      }
    }
  });

  it('answers "definitely not" for every word when empty', () => {
    const f = new BloomFilter(32, 3);
    for (const w of [...CHECK_PRESETS, ...PROBE_WORDS]) expect(f.check(w).verdict).toBe('definitely-not');
    expect(f.observedFpRate()).toBe(0);
  });

  it('counts each word once and reports which bits flipped', () => {
    const f = new BloomFilter(32, 3);
    const first = f.add('apple');
    expect(first.alreadyAdded).toBe(false);
    expect(first.newlySet.length).toBeGreaterThan(0);
    expect(f.bitsSet).toBe(first.newlySet.length);
    const again = f.add('apple');
    expect(again.alreadyAdded).toBe(true);
    expect(again.newlySet).toEqual([]);
    expect(f.n).toBe(1);
  });

  it('rebuilds with a new size and keeps every word', () => {
    const f = new BloomFilter(32, 3);
    ADD_PRESETS.forEach((w) => f.add(w));
    const g = BloomFilter.rebuild(f, 64, 2);
    expect(g.n).toBe(ADD_PRESETS.length);
    for (const w of ADD_PRESETS) expect(g.check(w).verdict).toBe('probably');
  });

  it('flags a positive answer for a word that was never added as a false positive', () => {
    const f = new BloomFilter(16, 1);
    RANDOM_POOL.slice(0, 30).forEach((w) => f.add(w));
    const fp = PROBE_WORDS.map((w) => f.check(w)).find((r) => r.verdict === 'probably');
    expect(fp).toBeDefined();
    expect(fp!.falsePositive).toBe(true);
    expect(fp!.actuallyAdded).toBe(false);
  });
});

describe('input validation', () => {
  it('normalises and accepts plain words', () => {
    expect(normalizeWord('  Apple  Pie ')).toEqual({ ok: true, word: 'apple pie' });
  });

  it('rejects empty, overlong and unusual input', () => {
    expect(normalizeWord('   ').ok).toBe(false);
    expect(normalizeWord('a'.repeat(21)).ok).toBe(false);
    expect(normalizeWord('<script>').ok).toBe(false);
    expect(normalizeWord('~probe-1').ok).toBe(false);
  });

  it('can never add a probe word', () => {
    for (const w of PROBE_WORDS.slice(0, 20)) expect(normalizeWord(w).ok).toBe(false);
  });
});

describe('false-positive rate', () => {
  it('matches (1 - e^(-kn/m))^k', () => {
    expect(theoreticalFpRate(32, 3, 0)).toBe(0);
    expect(theoreticalFpRate(64, 4, 10)).toBeCloseTo(Math.pow(1 - Math.exp(-40 / 64), 4), 12);
    // Well-known reference point: 10 bits per item with k = 7 gives about 0.8%.
    expect(theoreticalFpRate(1000, 7, 100)).toBeCloseTo(0.0082, 3);
  });

  it('grows as more items are added', () => {
    let previous = 0;
    for (let n = 1; n <= 30; n++) {
      const p = theoreticalFpRate(32, 3, n);
      expect(p).toBeGreaterThan(previous);
      previous = p;
    }
  });

  it('finds the integer k closest to the optimum', () => {
    expect(optimalK(96, 10)).toBeCloseTo(6.65, 2);
    expect(bestIntegerK(96, 10)).toBe(5); // capped at MAX_K
    expect(bestIntegerK(32, 16)).toBe(1);
    const k = bestIntegerK(48, 12);
    for (let other = MIN_K; other <= MAX_K; other++) {
      expect(theoreticalFpRate(48, k, 12)).toBeLessThanOrEqual(theoreticalFpRate(48, other, 12));
    }
  });

  it('the hash functions are independent enough for the formula to hold, even at k = 5', () => {
    // Average over many random word sets so the comparison is about the hashing, not luck.
    const cases = [
      { m: 32, k: 3, n: 5 },
      { m: 64, k: 5, n: 10 },
      { m: 96, k: 5, n: 10 },
      { m: 96, k: 5, n: 5 },
    ];
    for (const { m, k, n } of cases) {
      let positives = 0;
      let probes = 0;
      for (let t = 0; t < 300; t++) {
        const f = new BloomFilter(m, k);
        for (let j = 0; j < n; j++) f.add(`w${t}-${j}`);
        for (let q = 0; q < 200; q++) {
          probes++;
          if (f.check(`~probe-${t}-${q}`).verdict === 'probably') positives++;
        }
      }
      const observed = positives / probes;
      const theory = theoreticalFpRate(m, k, n);
      expect(Math.abs(observed / theory - 1), `m=${m} k=${k} n=${n}: observed ${observed}, theory ${theory}`).toBeLessThan(0.25);
    }
  });

  it('observed rate tracks the theoretical rate', () => {
    const f = new BloomFilter(64, 3);
    RANDOM_POOL.slice(0, 16).forEach((w) => f.add(w));
    const theory = theoreticalFpRate(64, 3, 16);
    expect(Math.abs(f.observedFpRate() - theory)).toBeLessThan(0.12);
  });
});

describe('missions are achievable', () => {
  it('"definitely not present": check a preset on a lightly filled filter', () => {
    const f = new BloomFilter(32, 3);
    f.add('apple');
    expect(CHECK_PRESETS.some((w) => f.check(w).verdict === 'definitely-not')).toBe(true);
  });

  it('"trigger a false positive": fill with random words, then check presets', () => {
    // Default lab settings: m = 32, k = 3, random fill uses seed 7.
    const f = new BloomFilter(32, 3);
    const random = createRandom(7);
    for (let round = 0; round < 3; round++) pickRandomWords(f, 5, random).forEach((w) => f.add(w));
    const fp = CHECK_PRESETS.map((w) => f.check(w)).filter((r) => r.falsePositive);
    expect(fp.length).toBeGreaterThan(0);
  });

  it('"best k": some k in range is the best for the default size with 5 words', () => {
    const f = new BloomFilter(32, bestIntegerK(32, 5));
    ADD_PRESETS.slice(0, 5).forEach((w) => f.add(w));
    expect(isBestK(f)).toBe(true);
    const wrong = BloomFilter.rebuild(f, 32, f.k === 1 ? 2 : 1);
    expect(isBestK(wrong)).toBe(false);
  });

  it('"under 5% with 10 words": reachable with a large filter', () => {
    const base = new BloomFilter(32, 3);
    pickRandomWords(base, 10, createRandom(7)).forEach((w) => base.add(w));
    expect(isUnderFive(base)).toBe(false);
    const big = BloomFilter.rebuild(base, MAX_BITS, bestIntegerK(MAX_BITS, base.n));
    expect(big.n).toBe(10);
    expect(isUnderFive(big)).toBe(true);
  });
});
