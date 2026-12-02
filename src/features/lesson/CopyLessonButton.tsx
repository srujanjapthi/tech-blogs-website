import { useEffect, useRef, useState } from 'react';
import type { LessonContent, LessonMeta } from '@/content/types';
import { lessonToMarkdown } from './lessonMarkdown';
import styles from './LessonPage.module.css';

/** Copies the whole lesson as clean Markdown (diagrams become numbered step lists). */
export function CopyLessonButton({ lesson, content }: { lesson: LessonMeta; content: LessonContent | null }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    if (!content) return;
    const url = `${window.location.origin}${window.location.pathname}`;
    try {
      await navigator.clipboard.writeText(lessonToMarkdown(lesson, content, url));
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* Clipboard unavailable; nothing else to do. */
    }
  };

  return (
    <button
      type="button"
      className={styles.copyLesson}
      data-copied={copied}
      onClick={copy}
      disabled={!content}
      title="Copy the whole lesson as text"
      aria-label={copied ? 'Lesson copied' : 'Copy the whole lesson as text'}
    >
      {copied ? (
        <svg key="ok" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      ) : (
        <svg key="copy" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
          <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
          <path d="M10.5 5.5V3.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
        </svg>
      )}
      {copied ? 'Copied' : 'Copy lesson'}
    </button>
  );
}
