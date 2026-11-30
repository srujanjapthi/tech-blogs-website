import { useEffect, useState } from 'react';
import type { LessonContent, LessonMeta } from '@/content/types';

type State =
  | { status: 'loading' }
  | { status: 'ready'; content: LessonContent }
  | { status: 'error' };

/** Loads a lesson's body on demand; ignores stale results when the lesson changes mid-load. */
export function useLessonContent(lesson: LessonMeta | undefined): State {
  const [state, setState] = useState<{ slug: string | null; value: State }>({ slug: null, value: { status: 'loading' } });

  useEffect(() => {
    if (!lesson) return;
    let cancelled = false;
    lesson
      .load()
      .then((mod) => {
        if (!cancelled) setState({ slug: lesson.slug, value: { status: 'ready', content: mod.default } });
      })
      .catch(() => {
        if (!cancelled) setState({ slug: lesson.slug, value: { status: 'error' } });
      });
    return () => {
      cancelled = true;
    };
  }, [lesson]);

  if (!lesson || state.slug !== lesson.slug) return { status: 'loading' };
  return state.value;
}
