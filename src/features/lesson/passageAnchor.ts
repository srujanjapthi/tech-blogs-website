/**
 * Short, readable anchors for linking to a passage of text.
 *
 * Text is normalized to lowercase words of letters and digits (punctuation,
 * quotes and dashes become spaces). A passage is identified by the fewest
 * words needed to find its start uniquely, plus a few words for its end when
 * it is long. The result is URL-safe as-is, e.g. `public-address~private-network`.
 */

const MIN_START_WORDS = 2;
const MAX_START_WORDS = 10;
const MIN_END_WORDS = 2;
const MAX_END_WORDS = 8;
/** Passages up to this many words are stored in full (no end anchor needed). */
const FULL_PASSAGE_WORDS = 6;

/** Lowercase letters/digits only; everything else becomes a single space. */
export function normalizeText(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

interface Word {
  text: string;
  start: number;
  /** Exclusive end index in the normalized text. */
  end: number;
}

function wordsOf(normalized: string): Word[] {
  const words: Word[] = [];
  const re = /[a-z0-9]+/g;
  for (let m = re.exec(normalized); m; m = re.exec(normalized)) {
    words.push({ text: m[0], start: m.index, end: m.index + m[0].length });
  }
  return words;
}

/** Index of the first occurrence of a phrase that starts on a word boundary, at or after `from`. */
function findPhrase(haystack: string, phrase: string, from = 0): number {
  let i = haystack.indexOf(phrase, from);
  while (i >= 0) {
    const before = i === 0 || haystack[i - 1] === ' ';
    const afterIdx = i + phrase.length;
    const after = afterIdx === haystack.length || haystack[afterIdx] === ' ';
    if (before && after) return i;
    i = haystack.indexOf(phrase, i + 1);
  }
  return -1;
}

/**
 * Chooses the anchor for the passage covering normalized offsets [from, to).
 * The selection is widened to whole words first. Returns `null` if the
 * passage contains no words.
 */
export function chooseAnchor(normalized: string, from: number, to: number): string | null {
  const words = wordsOf(normalized);
  const first = words.findIndex((w) => w.end > from);
  let last = -1;
  for (let i = words.length - 1; i >= 0; i--) {
    if (words[i]!.start < to) {
      last = i;
      break;
    }
  }
  if (first < 0 || last < first) return null;

  const phrase = (a: number, b: number) => words.slice(a, b + 1).map((w) => w.text).join(' ');
  const passageStart = words[first]!.start;
  const passageEnd = words[last]!.end;
  const count = last - first + 1;

  // Short passages: store all of it.
  if (count <= FULL_PASSAGE_WORDS) return phrase(first, last).replace(/ /g, '-');

  // Start: the fewest words whose first match in the lesson is this passage.
  let startWords = MIN_START_WORDS;
  while (startWords < MAX_START_WORDS && findPhrase(normalized, phrase(first, first + startWords - 1)) !== passageStart) {
    startWords++;
  }
  const start = phrase(first, first + startWords - 1);

  // End: the fewest words ending the passage whose first match after the start is the true end.
  let endWords = MIN_END_WORDS;
  const endsAt = (n: number) => {
    const p = phrase(last - n + 1, last);
    const at = findPhrase(normalized, p, passageStart + start.length);
    return at >= 0 && at + p.length === passageEnd;
  };
  while (endWords < MAX_END_WORDS && endWords < count - startWords && !endsAt(endWords)) endWords++;
  const end = phrase(last - endWords + 1, last);

  return `${start.replace(/ /g, '-')}~${end.replace(/ /g, '-')}`;
}

/**
 * Locates the passage an anchor describes, as normalized offsets [from, to).
 * Returns `null` when the text is no longer in the lesson.
 */
export function resolveAnchor(normalized: string, anchor: string): { from: number; to: number } | null {
  const [startPart, endPart] = anchor.split('~');
  const start = (startPart ?? '').split('-').filter(Boolean).join(' ');
  if (!start) return null;
  const from = findPhrase(normalized, start);
  if (from < 0) return null;
  if (!endPart) return { from, to: from + start.length };
  const end = endPart.split('-').filter(Boolean).join(' ');
  const at = findPhrase(normalized, end, from + start.length);
  return { from, to: at >= 0 ? at + end.length : from + start.length };
}

/** Anchors may only contain characters `chooseAnchor` produces. */
export function isValidAnchor(anchor: string): boolean {
  return /^[a-z0-9]+(-[a-z0-9]+)*(~[a-z0-9]+(-[a-z0-9]+)*)?$/.test(anchor) && anchor.length <= 300;
}
