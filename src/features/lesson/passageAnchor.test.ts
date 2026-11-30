import { describe, expect, it } from 'vitest';
import { chooseAnchor, isValidAnchor, normalizeText, resolveAnchor } from './passageAnchor';

const lesson = normalizeText(
  'Users type one name, api.example.com, at the load balancer’s public address. ' +
    'The app servers sit on a private network with no public address of their own. ' +
    'A load balancer receives every request and passes it to a server that is up.',
);

/** Offsets of a plain phrase inside the normalized lesson text. */
function span(phrase: string): [number, number] {
  const p = normalizeText(phrase);
  const i = lesson.indexOf(p);
  return [i, i + p.length];
}

describe('normalizeText', () => {
  it('keeps only lowercase words, dropping punctuation and smart quotes', () => {
    expect(normalizeText('The load balancer’s “public” address!')).toBe('the load balancer s public address');
  });
});

describe('chooseAnchor', () => {
  it('stores short passages in full, as readable words', () => {
    const [a, b] = span('public address');
    expect(chooseAnchor(lesson, a, b)).toBe('public-address');
  });

  it('uses a short unique start and end for long passages', () => {
    const [a, b] = span('The app servers sit on a private network with no public address of their own');
    const anchor = chooseAnchor(lesson, a, b)!;
    expect(anchor).toContain('~');
    expect(anchor.length).toBeLessThan(60);
    expect(isValidAnchor(anchor)).toBe(true);
  });

  it('widens a mid-word selection to whole words', () => {
    const [a] = span('balancer s public');
    // "lanc", from the middle of "balancer", widens to the whole word.
    expect(chooseAnchor(lesson, a + 2, a + 6)).toBe('balancer');
    // "lancer s" spans two words and keeps both.
    expect(chooseAnchor(lesson, a + 2, a + 10)).toBe('balancer-s');
  });

  it('makes repeated phrases unique by adding words', () => {
    // "a load balancer" appears twice; the second occurrence needs more words.
    const [a, b] = span('A load balancer receives every request and passes it to a server that is up');
    const anchor = chooseAnchor(lesson, a, b)!;
    const found = resolveAnchor(lesson, anchor)!;
    expect(found.from).toBe(a);
  });
});

describe('resolveAnchor', () => {
  it('round-trips: the anchor finds exactly the original passage', () => {
    for (const phrase of [
      'public address',
      'The app servers sit on a private network with no public address of their own',
      'passes it to a server that is up',
    ]) {
      const [a, b] = span(phrase);
      const found = resolveAnchor(lesson, chooseAnchor(lesson, a, b)!)!;
      expect(lesson.slice(found.from, found.to)).toBe(normalizeText(phrase));
    }
  });

  it('returns null when the text is gone', () => {
    expect(resolveAnchor(lesson, 'no-such-words-here')).toBeNull();
  });

  it('rejects anything that is not a plain anchor', () => {
    expect(isValidAnchor('<script>')).toBe(false);
    expect(isValidAnchor('public-address~private-network')).toBe(true);
  });
});
