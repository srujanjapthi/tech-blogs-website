import { dockerTrack } from './tracks/docker';
import { hldTrack } from './tracks/hld';
import { kubernetesTrack } from './tracks/kubernetes';
import { lldTrack } from './tracks/lld';
import type { LessonMeta, Module, Track } from './types';

/**
 * Every course ("track") on the site, in display order.
 * To add a subject such as Low-Level Design or AI concepts: create
 * `tracks/<name>/index.ts` exporting a Track and add it to this list.
 * Routing, navigation, progress and validation all pick it up automatically.
 */
export const TRACKS: readonly Track[] = [hldTrack, lldTrack, dockerTrack, kubernetesTrack];

export const DEFAULT_TRACK = hldTrack;

export function getTrack(id: string | undefined): Track | undefined {
  return TRACKS.find((t) => t.id === id);
}

export interface LessonLocation {
  lesson: LessonMeta;
  module: Module;
  /** Position in the whole track, 0-based. */
  index: number;
  previous: LessonMeta | null;
  next: LessonMeta | null;
}

export function flattenLessons(track: Track): { lesson: LessonMeta; module: Module }[] {
  return track.modules.flatMap((module) => module.lessons.map((lesson) => ({ lesson, module })));
}

export function locateLesson(track: Track, slug: string | undefined): LessonLocation | undefined {
  const all = flattenLessons(track);
  const index = all.findIndex((entry) => entry.lesson.slug === slug);
  const entry = all[index];
  if (!entry) return undefined;
  return {
    ...entry,
    index,
    previous: all[index - 1]?.lesson ?? null,
    next: all[index + 1]?.lesson ?? null,
  };
}

/**
 * Resolves a lesson link target to a path. `slug` links within `fromTrack`;
 * `track-id/slug` links to a lesson in another course.
 */
export function resolveLessonTarget(fromTrack: Track, target: string): string | null {
  const [trackId, slug] = target.includes('/') ? target.split('/', 2) : [fromTrack.id, target];
  const track = getTrack(trackId);
  return track && locateLesson(track, slug) ? lessonPath(track.id, slug!) : null;
}

export function lessonPath(trackId: string, slug: string): string {
  return `/learn/${trackId}/${slug}`;
}

export function trackPath(trackId: string): string {
  return `/learn/${trackId}`;
}

export function lessonKey(trackId: string, slug: string): string {
  return `${trackId}/${slug}`;
}
