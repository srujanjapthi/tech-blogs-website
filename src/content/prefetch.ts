import type { LessonMeta } from './types';

const started = new WeakSet<LessonMeta>();

/**
 * Starts downloading a lesson's code in the background so that opening it
 * feels instant. Safe to call repeatedly; the browser module cache keeps the
 * result, so the later real `load()` resolves immediately.
 */
export function prefetchLesson(lesson: LessonMeta | null | undefined): void {
  if (!lesson || started.has(lesson)) return;
  started.add(lesson);
  lesson.load().catch(() => {
    // Offline or a failed chunk: allow a retry on the next hover.
    started.delete(lesson);
  });
}

/** Props that prefetch a lesson when a link is hovered, focused or touched. */
export function prefetchProps(lesson: LessonMeta | null | undefined) {
  const run = () => prefetchLesson(lesson);
  return { onMouseEnter: run, onFocus: run, onTouchStart: run };
}

/** Prefetch when the browser is idle (used for "the next lesson"). */
export function prefetchWhenIdle(lesson: LessonMeta | null | undefined): () => void {
  if (!lesson) return () => {};
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(() => prefetchLesson(lesson), { timeout: 3000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(() => prefetchLesson(lesson), 1500);
  return () => window.clearTimeout(id);
}
