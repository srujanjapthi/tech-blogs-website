import type { LessonContent } from '@/content/types';
import { ALIASES, stemOf } from './searchText';

/**
 * Pulls the searchable vocabulary out of a lesson's prose: product and tech
 * names ("Kafka", "PostgreSQL", "gRPC"), acronyms ("TCP", "SOLID") and code
 * identifiers written inline (`kubectl`, `OrderPlaced`). Ordinary English is
 * skipped, so a lesson that mentions Kafka in passing can still be found by
 * "kafka" without indexing every word it contains. Abbreviations from the
 * search aliases are added when the prose spells them out ("gc" for a
 * "garbage-collection pause").
 *
 * Used only by the search index generator (searchExtras.test.ts), never at runtime.
 */

/** Common words that show up capitalised (sentence starts, labels, titles) but are not names. */
const COMMON = new Set(
  `a about above across after again against all almost also always am among an and another any anything anyone are around as ask at
  away back bad be because been before being below best better between big both but by call called can cannot case cases change
  check clear close come could day days did different do does doing done down during each early easy either else end enough even
  ever every everything example examples fact far fast few find first fix for found four free from full get gets give given go
  goes going good great had half hand happen happens hard has have having he her here high him his hold how however i idea if
  imagine important in instead into is it its itself just keep kind know large last later least left less let lets like likely
  little long look looks lot low made main make makes many may maybe me mean means might more most much must my need needs never
  new next no none nor not note nothing now number of off often old on once one only open or order other others our out over own
  part per pick picture place plain point put quick quite rather read real really right run same say says second see seen set
  several shall she short should show side simple since single small so some something sometimes soon start step steps still
  stop such suppose sure take tell than that the their them then there these they thing things think third this those though
  three through time times tip to today together too top true try turn two under until up upon us use used uses using usually
  very want was way ways we well were what whatever when where whether which while who whole why will with within without
  word words work works would yes yet you your yours zero
  monday tuesday wednesday thursday friday saturday sunday january february march april june july august september october
  november december
  alice bob carol dave eve frank grace mallory sam
  ok okay etc vs eg ie am pm
  kb mb gb tb pb kib mib gib ms ns
  true false null undefined none nil void return new this self var let const int long double float bool boolean string char
  byte public private protected static final class interface function def fn func get set put post delete patch head
  if else for while do switch case break continue throw try catch finally import export from package main args value
  key id name type data item items list map foo bar baz`.split(/\s+/),
);

/** Every prose string in a lesson, with code and link targets left inline for the tokenizer to handle. */
function proseOf(content: LessonContent): string[] {
  const out: string[] = [];
  for (const b of content.blocks) {
    switch (b.kind) {
      case 'text':
        out.push(b.text);
        break;
      case 'callout':
        if (b.title) out.push(b.title);
        out.push(b.text);
        break;
      case 'list':
        out.push(...b.items);
        break;
      case 'table':
        out.push(...b.columns, ...b.rows.flat());
        if (b.caption) out.push(b.caption);
        break;
      case 'terms':
        out.push(...b.items.map((t) => t.meaning));
        break;
      case 'think':
        out.push(b.question, b.answer);
        break;
      case 'code':
        if (b.caption) out.push(b.caption);
        break;
      case 'diagram': {
        const d = b.diagram;
        if (d.title) out.push(d.title);
        for (const n of d.nodes) {
          out.push(n.label);
          // A sublabel is usually a technology name ("Redis", "Kafka"); read it as mid-sentence.
          if (n.sublabel) out.push(`, ${n.sublabel}`);
          if (n.info) out.push(n.info);
        }
        for (const e of d.edges ?? []) if (e.label) out.push(e.label);
        for (const g of d.groups ?? []) out.push(g.label);
        for (const s of d.steps) out.push(s.title, s.caption);
        break;
      }
      case 'heading':
      case 'lab':
        break;
    }
  }
  out.push(...content.takeaways);
  if (content.explainIt) out.push(content.explainIt);
  return out;
}

const ACRONYM = /^[A-Z][A-Z0-9]+$/;
/** An upper-case letter after the first character: PostgreSQL, gRPC, OAuth, ReplicaSet. */
const MIXED_CASE = /^[A-Za-z][a-z0-9]*[A-Z]/;
const CAPITALISED = /^[A-Z][a-z0-9]+$/;

/** Splits a word into search tokens the same way the runtime search does ("Node.js" -> node, js). */
function normalise(word: string): string[] {
  return word
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && /[a-z]/.test(w));
}

export interface WordTally {
  /** How strongly the lesson uses it: one point per clear mention, half for a capitalised sentence start. */
  weight: number;
  /** Order of first appearance, used to break ties. */
  first: number;
  /**
   * Seen as an acronym or a mixed-case name (TCP, PostgreSQL, gRPC). Otherwise it was only seen
   * capitalised ("Kafka") or as a lowercase identifier in code (`kubectl`), which ordinary English
   * words can be too, so those are checked against how often the course writes them in lowercase prose.
   */
  distinctive: boolean;
}

export interface LessonWords {
  candidates: Map<string, WordTally>;
  /** How many times this lesson uses each word in ordinary lowercase prose. */
  lowercase: Map<string, number>;
}

/** For each alias, a pattern that finds any of its phrases in lowercase prose, allowing other word endings. */
const ALIAS_PATTERNS = Object.entries(ALIASES).map(([abbreviation, phrases]) => {
  const words = (phrase: string) => phrase.split(' ').map((w) => `${stemOf(w)}[a-z0-9]*`).join(' ');
  return [abbreviation, new RegExp(String.raw`\b(?:${phrases.map(words).join('|')})\b`, 'g')] as const;
});

/** Tallies the candidate vocabulary of one lesson. */
export function lessonWords(content: LessonContent): LessonWords {
  const candidates = new Map<string, WordTally>();
  const lowercase = new Map<string, number>();
  const tally = (word: string, weight: number, distinctive: boolean) => {
    let entry = candidates.get(word);
    if (!entry) {
      entry = { weight: 0, first: candidates.size, distinctive };
      candidates.set(word, entry);
    }
    entry.weight += weight;
    entry.distinctive ||= distinctive;
  };
  const add = (raw: string, weight: number, distinctive: boolean) => {
    for (const word of normalise(raw)) if (isCandidate(word, raw)) tally(word, weight, distinctive);
  };

  const texts = proseOf(content);
  // Abbreviations whose phrase the lesson spells out, once per mention.
  const flat = texts.map((t) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ')).join(' | ');
  for (const [abbreviation, pattern] of ALIAS_PATTERNS) {
    const mentions = flat.match(pattern)?.length ?? 0;
    if (mentions > 0) tally(abbreviation, mentions, true);
  }

  for (const text of texts) {
    // Link targets are dropped; their visible text stays.
    const withoutLinks = text.replace(/\]\((?:lesson:|https?:)[^)]*\)/g, ']');
    // Inline code: every identifier counts.
    for (const [, span] of withoutLinks.matchAll(/`([^`]+)`/g)) {
      for (const id of span!.match(/[A-Za-z_][A-Za-z0-9_.+#-]*/g) ?? []) add(id, 1, ACRONYM.test(id) || MIXED_CASE.test(id));
    }
    const prose = withoutLinks.replace(/`[^`]+`/g, ' , ').replace(/[*_[\]]/g, '');
    // Each word with whatever came before it, to tell sentence starts from mid-sentence capitals.
    for (const m of prose.matchAll(/([^A-Za-z0-9]*)([A-Za-z][A-Za-z0-9]*(?:[.+#][A-Za-z0-9]+)*)/g)) {
      const before = m[1]!;
      const word = m[2]!;
      const sentenceStart = m.index === 0 ? !before.includes(',') : /[.!?:;\n]\s*["“‘(]?$/.test(before);
      if (ACRONYM.test(word) || MIXED_CASE.test(word)) add(word, 1, true);
      else if (CAPITALISED.test(word)) add(word, sentenceStart ? 0.5 : 1, false);
      else for (const w of normalise(word)) lowercase.set(w, (lowercase.get(w) ?? 0) + 1);
    }
  }
  return { candidates, lowercase };
}

/** Example people and places in lesson stories: capitalised, never English, but not what anyone searches for. */
const STORY_NAMES = new Set(
  `aarav aditi ananya anil arjun asha deepa divya farah fatima imran joseph kabir lakshmi maya meera neha nikhil
  priya rahul ravi riya rohan sara suresh tara vikram zara
  acme bengaluru bangalore chennai delhi goa hyderabad jaipur kochi kolkata mumbai mysuru pune malgudi diwali`.split(/\s+/),
);

/** Short code words that say nothing about a lesson's topic. */
const CODE_NOISE = new Set('com www info msg ref conn dest tmp lib conf proc stat seq org txt util utils lang args obj val str res req ctx err'.split(' '));

/**
 * Drops words that cannot be useful search terms: common English, story names,
 * generic code words, and machine-made tokens such as hashes ("7f3a", "x2k4p").
 * One run of up to three digits is fine: k8s, s3, ec2, sha256, neo4j, ipv6.
 */
function isCandidate(word: string, raw: string): boolean {
  if (COMMON.has(word) || STORY_NAMES.has(word) || CODE_NOISE.has(word)) return false;
  if (word.length < 3 && !ACRONYM.test(raw)) return false;
  return /^[a-z]+(?:\d{1,3}[a-z]*)?$/.test(word);
}

/**
 * Chooses each lesson's body vocabulary, most-mentioned first, at most `cap`
 * words per lesson. `known` holds the words the index already stores for that
 * lesson (title, terms, headings, summary, module), which are left out.
 *
 * - A word that is neither an acronym nor mixed case must be written
 *   capitalised or as code more often than as plain lowercase prose, across
 *   the course and in the lesson. That keeps "Kafka" and `kubectl`, and drops
 *   "Orders" and `status`.
 * - A word found in more than `maxShare` of all lessons says little about any
 *   one of them ("TypeScript" in every code tab), so it is dropped.
 * - A plural is dropped when its singular is kept ("apis" after "api"); search
 *   matches the start of a word, so the singular finds both.
 */
export function chooseBodyVocabulary(
  lessons: readonly { words: LessonWords; known: ReadonlySet<string> }[],
  { cap = 30, maxShare = 0.2 } = {},
): string[][] {
  const lower = new Map<string, number>();
  const marked = new Map<string, number>();
  const lessonsWith = new Map<string, number>();
  for (const { words } of lessons) {
    for (const [w, n] of words.lowercase) lower.set(w, (lower.get(w) ?? 0) + n);
    for (const [w, t] of words.candidates) {
      marked.set(w, (marked.get(w) ?? 0) + t.weight);
      lessonsWith.set(w, (lessonsWith.get(w) ?? 0) + 1);
    }
  }
  const tooCommon = lessons.length * maxShare;

  return lessons.map(({ words, known }) => {
    const chosen = [...words.candidates]
      .filter(
        ([word, t]) =>
          t.weight >= 1 &&
          !known.has(word) &&
          lessonsWith.get(word)! <= tooCommon &&
          (t.distinctive || ((lower.get(word) ?? 0) < marked.get(word)! && (words.lowercase.get(word) ?? 0) < t.weight)),
      )
      .sort(([, a], [, b]) => b.weight - a.weight || a.first - b.first)
      .map(([word]) => word);
    const kept = new Set(chosen);
    return chosen.filter((w) => !(w.endsWith('s') && kept.has(w.slice(0, -1)))).slice(0, cap);
  });
}
