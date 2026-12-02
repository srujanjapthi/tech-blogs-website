import { TRACKS, lessonPath } from '@/content/registry';
import { lessonOutline } from '@/features/lesson/sections';
import { SEARCH_DATA } from './searchData.generated';
import { ALIASES, stemOf, tokens } from './searchText';

/*
 * The lesson search. This module and the generated data it reads are loaded
 * on demand (see SearchDialog), so they stay out of the main bundle.
 */

export interface SearchEntry {
  path: string;
  /** Position in the course, e.g. "2.3". */
  number: string;
  title: string;
  summary: string;
  moduleTitle: string;
  /** The course this lesson belongs to, e.g. "Kubernetes". */
  courseTitle: string;
  terms: string[];
  sections: { id: string; title: string }[];
  /** Names, acronyms and code identifiers from the lesson's prose, most-mentioned first. */
  body: string[];
}

export interface SearchResult extends SearchEntry {
  /** Where to go: the lesson, or the best-matching section inside it. */
  href: string;
  /** The section the link points at, if any. */
  section?: string;
}

export interface SearchOutcome {
  results: SearchResult[];
  /** How many lessons matched in all, including those past the limit. */
  total: number;
  /** Set when a misspelt query was corrected: the query that was searched instead, e.g. "kubernetes". */
  correctedQuery?: string;
}

/** Section anchors, computed exactly as the lesson page computes them from its headings. */
function sectionsOf(titles: string[]): { id: string; title: string }[] {
  const { headingIds } = lessonOutline({ blocks: titles.map((text) => ({ kind: 'heading', text })), takeaways: [] });
  return titles.map((title, i) => ({ id: headingIds.get(i)!, title }));
}

/** Every lesson in course order, with the pre-extracted terms, headings and body words. */
export const SEARCH_INDEX: readonly SearchEntry[] = TRACKS.flatMap((track) =>
  track.modules.flatMap((module, mi) =>
    module.lessons.map((lesson, li) => {
      const data = SEARCH_DATA[`${track.id}/${lesson.slug}`];
      return {
        path: lessonPath(track.id, lesson.slug),
        number: `${mi + 1}.${li + 1}`,
        title: lesson.title,
        summary: lesson.summary,
        moduleTitle: module.title,
        courseTitle: track.title,
        terms: data?.terms ?? [],
        sections: sectionsOf(data?.sections ?? []),
        body: data?.body ? data.body.split(' ') : [],
      };
    }),
  ),
);

interface Field {
  text: string;
  words: string[];
}

function field(text: string): Field {
  const lower = text.toLowerCase();
  return { text: lower, words: lower.split(/[^a-z0-9]+/).filter(Boolean) };
}

interface Word {
  word: string;
  stem: string;
}

/** Strength of a match that is only inside a longer word ("service" in "microservices", but also "server" in "observer"). */
const MID_WORD = 0.5;

/**
 * How well a query word matches a field: 1 when a word in the field starts
 * with it or its stem ("cache" finds "caching"), MID_WORD when it only
 * appears inside a longer word, 0 for no match. Two-letter words ("lb", "ci")
 * must be whole words and three-letter words ("pod", "dns") must start a
 * word, so they never match inside unrelated words.
 */
function strength(f: Field, { word, stem }: Word): number {
  if (word.length <= 2) return f.words.some((w) => w === word || w === `${word}s`) ? 1 : 0;
  if (f.words.some((w) => w.startsWith(word) || w.startsWith(stem))) return 1;
  if (word.length === 3) return 0;
  return f.text.includes(word) || f.text.includes(stem) ? MID_WORD : 0;
}

/** Body words are matched at the start only: "postgres" finds "postgresql", "raft" does not find "draft". */
function bodyStrength(body: readonly string[], { word, stem }: Word): number {
  if (word.length <= 2) return body.includes(word) ? 1 : 0;
  return body.some((w) => w.startsWith(word) || w.startsWith(stem)) ? 1 : 0;
}

/** One meaningful query word and what it can match: itself, or any phrase it is short for. */
interface QueryUnit {
  word: string;
  alternatives: Word[][];
}

function toWord(word: string): Word {
  return { word, stem: stemOf(word) };
}

function parseQuery(query: string): QueryUnit[] {
  return [...new Set(tokens(query))].map((word) => {
    // "llms" uses the alias for "llm".
    const phrases = ALIASES[word] ?? (word.endsWith('s') ? ALIASES[word.slice(0, -1)] : undefined) ?? [];
    return { word, alternatives: [[toWord(word)], ...phrases.map((phrase) => tokens(phrase).map(toWord))] };
  });
}

const WEIGHTS = { title: 8, term: 5, section: 3, summary: 2, module: 1.5, bodyTop: 1, body: 0.5 } as const;
/** Body words this far up the list (the lesson's most-mentioned names) count a little more. */
const BODY_TOP = 5;
/** Added when the title holds every query word, plus up to TITLE_FIT for how much of the title the query covers. */
const TITLE_BONUS = 20;
const TITLE_FIT = 4;

interface Prepared {
  entry: SearchEntry;
  title: Field;
  /** The title's meaningful words, each as its own field. */
  titleWords: Field[];
  terms: Field;
  summary: Field;
  module: Field;
  sections: Field[];
  bodyTop: string[];
  body: string[];
}

let prepared: Prepared[] | undefined;
function preparedIndex(): Prepared[] {
  prepared ??= SEARCH_INDEX.map((entry) => ({
    entry,
    title: field(entry.title),
    titleWords: tokens(entry.title).map(field),
    terms: field(entry.terms.join(' | ')),
    summary: field(entry.summary),
    // The course name counts like a module name, so "docker volumes" prefers the Docker course.
    module: field(`${entry.moduleTitle} ${entry.courseTitle}`),
    sections: entry.sections.map((s) => field(s.title)),
    bodyTop: entry.body.slice(0, BODY_TOP),
    body: entry.body,
  }));
  return prepared;
}

/** How well a phrase matches one field: its weakest word. */
function phraseStrength(phrase: Word[], test: (w: Word) => number): number {
  let weakest = 1;
  for (const w of phrase) {
    weakest = Math.min(weakest, test(w));
    if (weakest === 0) break;
  }
  return weakest;
}

/** How well a query unit matches one field: its best alternative. */
function unitStrength(unit: QueryUnit, test: (w: Word) => number): number {
  let best = 0;
  for (const phrase of unit.alternatives) {
    best = Math.max(best, phraseStrength(phrase, test));
    if (best === 1) break;
  }
  return best;
}

/** A unit's score in one lesson: the weight of the best field it matches, scaled by match strength. */
function unitScore(p: Prepared, unit: QueryUnit, inTitle: number): number {
  let best = WEIGHTS.title * inTitle;
  const consider = (weight: number, s: () => number) => {
    if (weight > best) best = Math.max(best, weight * s());
  };
  consider(WEIGHTS.term, () => unitStrength(unit, (w) => strength(p.terms, w)));
  consider(WEIGHTS.section, () => Math.max(0, ...p.sections.map((f) => unitStrength(unit, (w) => strength(f, w)))));
  consider(WEIGHTS.summary, () => unitStrength(unit, (w) => strength(p.summary, w)));
  consider(WEIGHTS.module, () => unitStrength(unit, (w) => strength(p.module, w)));
  consider(WEIGHTS.bodyTop, () => unitStrength(unit, (w) => bodyStrength(p.bodyTop, w)));
  consider(WEIGHTS.body, () => unitStrength(unit, (w) => bodyStrength(p.body, w)));
  return best;
}

function rank(units: QueryUnit[]): { entry: SearchEntry; score: number; order: number; section?: { id: string; title: string } }[] {
  return preparedIndex().map((p, order) => {
    let score = 0;
    let matched = 0;
    let titleHits = 0;
    for (const unit of units) {
      const inTitle = unitStrength(unit, (w) => strength(p.title, w));
      if (inTitle === 1) titleHits++;
      const best = unitScore(p, unit, inTitle);
      if (best > 0) matched++;
      score += best;
    }
    // Lessons matching more of the query rank higher.
    score *= 0.5 + matched / units.length;
    // A title that holds every query word gets a boost, a little more when the query covers most of the
    // title ("Pods" before "kubectl and Your First Pod"). Equal scores keep course order (see run).
    if (titleHits === units.length) {
      const titlePhrases = units.flatMap((u) => u.alternatives.filter((ph) => phraseStrength(ph, (w) => strength(p.title, w)) === 1));
      const covered = p.titleWords.filter((t) => titlePhrases.some((ph) => ph.some((w) => strength(t, w) === 1))).length;
      score += TITLE_BONUS + (TITLE_FIT * covered) / Math.max(p.titleWords.length, 1);
    }

    // Link to a section only when the title does not match, or the heading matches more query words than it.
    let section: { id: string; title: string } | undefined;
    let sectionHits = titleHits;
    p.sections.forEach((f, i) => {
      const hits = units.filter((unit) => unitStrength(unit, (w) => strength(f, w)) === 1).length;
      if (hits > sectionHits) {
        sectionHits = hits;
        section = p.entry.sections[i];
      }
    });
    return { entry: p.entry, score, order, section };
  });
}

function run(units: QueryUnit[], limit: number): Omit<SearchOutcome, 'correctedQuery'> {
  const hits = rank(units)
    .filter((r) => r.score > 0)
    // Ties keep course order: the lesson that comes first in its course wins.
    .sort((a, b) => b.score - a.score || a.order - b.order);
  return {
    total: hits.length,
    results: hits.slice(0, limit).map(({ entry, section }) => ({
      ...entry,
      href: section ? `${entry.path}#${section.id}` : entry.path,
      section: section?.title,
    })),
  };
}

/** Every word the index knows, with the number of lessons it appears in. */
let vocabulary: Map<string, number> | undefined;
function indexVocabulary(): Map<string, number> {
  if (vocabulary) return vocabulary;
  vocabulary = new Map();
  for (const e of SEARCH_INDEX) {
    const text = [e.title, e.summary, e.moduleTitle, e.courseTitle, ...e.terms, ...e.sections.map((s) => s.title), ...e.body].join(' ');
    for (const w of new Set(tokens(text))) vocabulary.set(w, (vocabulary.get(w) ?? 0) + 1);
  }
  return vocabulary;
}

/** True when one letter is wrong, missing, extra, or two neighbouring letters are swapped. */
export function oneEditApart(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) {
    return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

/** The closest index word to a misspelt one (5+ letters, one edit away), preferring the most common. */
function correction(word: string): string | undefined {
  if (word.length < 5) return undefined;
  let best: string | undefined;
  let bestCount = 0;
  for (const [candidate, count] of indexVocabulary()) {
    if (count > bestCount && oneEditApart(word, candidate)) {
      best = candidate;
      bestCount = count;
    }
  }
  return best;
}

/**
 * Ranks lessons by how many meaningful query words they match, weighted by
 * where each word appears. Works for a couple of words typed in the box and
 * for a whole sentence selected in a lesson. When nothing matches, words with
 * one wrong letter are corrected and the search runs again.
 */
export function search(query: string, limit = 8): SearchOutcome {
  const units = parseQuery(query);
  if (units.length === 0) return { results: [], total: 0 };
  const outcome = run(units, limit);
  if (outcome.total > 0) return outcome;

  const corrected = units.map((u) => correction(u.word) ?? u.word);
  if (corrected.every((w, i) => w === units[i]!.word)) return outcome;
  const correctedQuery = corrected.join(' ');
  const retry = run(parseQuery(correctedQuery), limit);
  return retry.total > 0 ? { ...retry, correctedQuery } : outcome;
}

/** The ranked results alone. */
export function searchLessons(query: string, limit = 8): SearchResult[] {
  return search(query, limit).results;
}
