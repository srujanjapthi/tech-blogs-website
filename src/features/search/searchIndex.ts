import { TRACKS, lessonPath } from '@/content/registry';
import { SEARCH_EXTRAS } from './searchExtras.generated';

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
}

export interface SearchResult extends SearchEntry {
  /** Where to go: the lesson, or the best-matching section inside it. */
  href: string;
  /** The section the query matched best, if any. */
  section?: string;
}

/** Built once from the course manifests plus the pre-extracted terms and headings. */
export const SEARCH_INDEX: readonly SearchEntry[] = TRACKS.flatMap((track) =>
  track.modules.flatMap((module, mi) =>
    module.lessons.map((lesson, li) => {
      const extras = SEARCH_EXTRAS[`${track.id}/${lesson.slug}`];
      return {
        path: lessonPath(track.id, lesson.slug),
        number: `${mi + 1}.${li + 1}`,
        title: lesson.title,
        summary: lesson.summary,
        moduleTitle: module.title,
        courseTitle: track.title,
        terms: extras?.terms ?? [],
        sections: extras?.sections ?? [],
      };
    }),
  ),
);

/** Common words that carry no meaning for search. */
const STOP_WORDS = new Set(
  'a an and are as at be but by can do does for from has have how i if in into is it its of on or so than that the their them then there these they this to was we what when where which while who why will with you your not no all any each more most other some such only own same too very just also may might must should would could our out up down over under again'.split(
    ' ',
  ),
);

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

/** Loose word match: "balancer" matches "balancers", "cache" matches "caching". */
function matches(haystack: string, word: string): boolean {
  if (haystack.includes(word)) return true;
  const stem = word.length > 5 ? word.slice(0, -2) : word.length > 4 ? word.slice(0, -1) : word;
  return stem.length >= 4 && haystack.includes(stem);
}

const WEIGHTS = { title: 8, term: 5, section: 3, summary: 2, module: 1 } as const;

/**
 * Ranks lessons by how many meaningful query words they match, weighted by
 * where each word appears. Works for a couple of words typed in the box and
 * for a whole sentence selected in a lesson.
 */
export function searchLessons(query: string, limit = 8): SearchResult[] {
  const words = [...new Set(tokens(query))];
  if (words.length === 0) {
    return SEARCH_INDEX.slice(0, limit).map((e) => ({ ...e, href: e.path }));
  }

  const scored = SEARCH_INDEX.map((entry, order) => {
    const title = entry.title.toLowerCase();
    const summary = entry.summary.toLowerCase();
    // The course name counts like a module name, so "docker volumes" prefers the Docker course.
    const module = `${entry.moduleTitle} ${entry.courseTitle}`.toLowerCase();
    const terms = entry.terms.join(' | ').toLowerCase();

    let score = 0;
    let matched = 0;
    for (const w of words) {
      let best = 0;
      if (matches(title, w)) best = Math.max(best, WEIGHTS.title);
      if (matches(terms, w)) best = Math.max(best, WEIGHTS.term);
      if (entry.sections.some((s) => matches(s.title.toLowerCase(), w))) best = Math.max(best, WEIGHTS.section);
      if (matches(summary, w)) best = Math.max(best, WEIGHTS.summary);
      if (matches(module, w)) best = Math.max(best, WEIGHTS.module);
      if (best > 0) matched++;
      score += best;
    }
    // Lessons matching more of the query rank higher; an exact title phrase gets a boost.
    score *= 0.5 + matched / words.length;
    if (title.includes(query.toLowerCase().trim())) score += 20;

    // Point at the section whose heading matches the most query words.
    let section: { id: string; title: string } | undefined;
    let sectionHits = 0;
    for (const s of entry.sections) {
      const t = s.title.toLowerCase();
      const hits = words.filter((w) => matches(t, w)).length;
      if (hits > sectionHits) {
        sectionHits = hits;
        section = s;
      }
    }
    return { entry, score, order, section };
  });

  return scored
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map(({ entry, section }) => ({
      ...entry,
      href: section ? `${entry.path}#${section.id}` : entry.path,
      section: section?.title,
    }));
}
