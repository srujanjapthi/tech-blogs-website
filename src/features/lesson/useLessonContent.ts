import { useEffect, useState } from 'react';
import type { LessonContent, LessonMeta } from '@/content/types';

type State =
  | { status: 'loading' }
  | { status: 'ready'; content: LessonContent }
  | { status: 'error' };

/**
 * Lesson bodies already downloaded in this visit. A lesson found here renders
 * complete in its very first frame (no loading state), so going back to a
 * lesson or on to the prefetched next one never shows a placeholder, and the
 * page can be scrolled to where the reader was before anything is painted.
 */
const loaded = new WeakMap<LessonMeta, LessonContent>();

function load(lesson: LessonMeta): Promise<LessonContent> {
  return lesson.load().then((mod) => {
    loaded.set(lesson, mod.default);
    return mod.default;
  });
}

/** Downloads a lesson's body in the background (for "the next lesson") so it opens complete. */
export function preloadLessonContent(lesson: LessonMeta | null | undefined): () => void {
  if (!lesson || loaded.has(lesson)) return () => {};
  const run = () => {
    load(lesson).catch(() => {
      /* Offline or a failed chunk: it loads normally when opened. */
    });
  };
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(run, { timeout: 3000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(run, 1500);
  return () => window.clearTimeout(id);
}

/** Loads a lesson's body on demand; ignores stale results when the lesson changes mid-load. */
export function useLessonContent(lesson: LessonMeta | undefined): State {
  const [state, setState] = useState<{ slug: string | null; value: State }>({ slug: null, value: { status: 'loading' } });
  const cached = lesson ? loaded.get(lesson) : undefined;

  useEffect(() => {
    if (!lesson || loaded.has(lesson)) return;
    let cancelled = false;
    load(lesson)
      .then((content) => {
        if (!cancelled) setState({ slug: lesson.slug, value: { status: 'ready', content } });
      })
      .catch(() => {
        if (!cancelled) setState({ slug: lesson.slug, value: { status: 'error' } });
      });
    return () => {
      cancelled = true;
    };
  }, [lesson]);

  if (cached) return { status: 'ready', content: cached };
  if (!lesson || state.slug !== lesson.slug) return { status: 'loading' };
  return state.value;
}
