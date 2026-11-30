import { TRACKS, flattenLessons, getTrack } from '@/content/registry';
import type { LessonMeta, Module, Track } from '@/content/types';
import { SEARCH_EXTRAS } from '@/features/search/searchExtras.generated';

/**
 * How lessons connect, built from the links inside lesson text (extracted
 * ahead of time into the generated search extras).
 *
 * - "Builds on": earlier lessons this lesson links back to, so a learner can
 *   refresh what it relies on.
 * - "Comes up again in": later lessons that link to this one, so a learner
 *   sees where the idea is used next.
 */

export interface LessonRef {
  track: Track;
  module: Module;
  lesson: LessonMeta;
  /** Position in its course, 0-based. */
  index: number;
}

const BY_KEY = new Map<string, LessonRef>(
  TRACKS.flatMap((track) => flattenLessons(track).map(({ lesson, module }, index) => [`${track.id}/${lesson.slug}`, { track, module, lesson, index }] as const)),
);

/** Finds a lesson by "track/slug". */
export function lessonRef(key: string): LessonRef | undefined {
  return BY_KEY.get(key);
}

/** Finds a lesson from an in-app path such as /learn/docker/images-and-containers. */
export function lessonRefFromPath(path: string): LessonRef | undefined {
  const match = /^\/learn\/([^/]+)\/([^/#?]+)/.exec(path);
  if (!match) return undefined;
  const track = getTrack(match[1]);
  return track ? BY_KEY.get(`${track.id}/${match[2]}`) : undefined;
}

function linksOf(key: string): string[] {
  return SEARCH_EXTRAS[key]?.links ?? [];
}

/** Earlier lessons (in this course, or in another course) that this lesson relies on, in order of first mention. */
export function buildsOn(trackId: string, slug: string, limit = 4): LessonRef[] {
  const self = BY_KEY.get(`${trackId}/${slug}`);
  if (!self) return [];
  return linksOf(`${trackId}/${slug}`)
    .map((key) => BY_KEY.get(key))
    .filter((ref): ref is LessonRef => !!ref && (ref.track.id !== trackId || ref.index < self.index))
    .slice(0, limit);
}

/** Later lessons in this course that link back to this one, nearest first. */
export function comesUpIn(trackId: string, slug: string, limit = 4): LessonRef[] {
  const key = `${trackId}/${slug}`;
  const self = BY_KEY.get(key);
  if (!self) return [];
  const result: LessonRef[] = [];
  for (const [otherKey, ref] of BY_KEY) {
    if (ref.track.id !== trackId || ref.index <= self.index) continue;
    if (linksOf(otherKey).includes(key)) result.push(ref);
  }
  return result.sort((a, b) => a.index - b.index).slice(0, limit);
}
