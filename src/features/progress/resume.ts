import { TRACKS, flattenLessons, getTrack, lessonKey } from '@/content/registry';
import type { LessonMeta, Track } from '@/content/types';
import type { Progress } from './progressStore';

/**
 * Where a learner should pick up a course, worked out the same way everywhere
 * (home page, course page, the Courses menu), so the site never offers to
 * "continue" a lesson that's already finished.
 */
export interface CourseResume {
  kind: 'start' | 'continue' | 'finished';
  track: Track;
  /** The lesson to open: the next one to read, or the first lesson when the course is finished. */
  lesson: LessonMeta;
  /** "2.3": module number and lesson number within the module. */
  number: string;
  done: number;
  total: number;
}

/** "2.3" for the third lesson of the second module. */
export function lessonNumber(track: Track, slug: string): string {
  for (const [mi, module] of track.modules.entries()) {
    const li = module.lessons.findIndex((l) => l.slug === slug);
    if (li >= 0) return `${mi + 1}.${li + 1}`;
  }
  return '';
}

export function courseResume(track: Track, progress: Progress): CourseResume | null {
  const lessons = flattenLessons(track).map((e) => e.lesson);
  const first = lessons[0];
  if (!first) return null;
  const isDone = (l: LessonMeta) => progress.completed.includes(lessonKey(track.id, l.slug));
  const done = lessons.filter(isDone).length;
  const make = (kind: CourseResume['kind'], lesson: LessonMeta): CourseResume => ({
    kind,
    track,
    lesson,
    number: lessonNumber(track, lesson.slug),
    done,
    total: lessons.length,
  });

  if (done === lessons.length) return make('finished', first);

  // The lesson they last opened in this course, unless they finished it: then the next unfinished one after it.
  const [lastTrackId, lastSlug] = progress.lastVisited?.split('/') ?? [];
  const lastIndex = lastTrackId === track.id ? lessons.findIndex((l) => l.slug === lastSlug) : -1;
  if (lastIndex >= 0) {
    const last = lessons[lastIndex]!;
    if (!isDone(last)) return make('continue', last);
    const after = lessons.slice(lastIndex + 1).find((l) => !isDone(l)) ?? lessons.find((l) => !isDone(l));
    if (after) return make('continue', after);
  }

  const next = lessons.find((l) => !isDone(l)) ?? first;
  return make(done > 0 ? 'continue' : 'start', next);
}

/**
 * The single best next step across all courses, for the home page and the
 * Courses menu: the course they were last in (if not finished), then any
 * course they've started, then the first course they haven't. Null when
 * there's nothing in progress and nothing visited yet.
 */
export function overallResume(progress: Progress): CourseResume | null {
  const lastTrack = getTrack(progress.lastVisited?.split('/')[0]);
  if (lastTrack) {
    const r = courseResume(lastTrack, progress);
    if (r && r.kind !== 'finished') return r;
  }
  const all = TRACKS.map((t) => courseResume(t, progress)).filter((r): r is CourseResume => r !== null);
  const started = all.find((r) => r.kind === 'continue');
  if (started) return started;
  if (!progress.lastVisited && progress.completed.length === 0) return null;
  return all.find((r) => r.kind === 'start') ?? null;
}

/** The course to suggest after finishing one: the next course in order that isn't finished. */
export function nextCourse(track: Track, progress: Progress): Track | null {
  const i = TRACKS.findIndex((t) => t.id === track.id);
  for (let step = 1; step < TRACKS.length; step++) {
    const candidate = TRACKS[(i + step) % TRACKS.length]!;
    if (courseResume(candidate, progress)?.kind !== 'finished') return candidate;
  }
  return null;
}
