import { useEffect, useState } from 'react';

/** Marks the element whose reading progress is measured (the lesson article). */
export const READING_TARGET_ATTR = 'data-reading-target';

/**
 * How far the reader is through the lesson, from 0 to 1. It is 0 while the
 * lesson's start is at the top of the screen and 1 once its end is in view, so
 * the page footer and links after the lesson do not count.
 */
export function useReadingProgress(): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      const target = document.querySelector<HTMLElement>(`[${READING_TARGET_ATTR}]`);
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const header = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 0;
      const visible = window.innerHeight - header;
      const scrollable = rect.height - visible;
      const read = header - rect.top;
      const next = scrollable > 0 ? Math.min(1, Math.max(0, read / scrollable)) : 1;
      setProgress((prev) => (Math.abs(prev - next) < 0.001 ? prev : next));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Lessons load their content and diagrams after the first paint; re-measure when the page grows.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
    };
  }, []);

  return progress;
}

/** "42%" style label; never shows 100% until the end is really reached. */
export function percentLabel(progress: number): string {
  const pct = progress >= 1 ? 100 : Math.min(99, Math.floor(progress * 100));
  return `${pct}%`;
}

/** Below this the reader hasn't really started, so the status shows the reading time instead of "0% read". */
const STARTED_AT = 0.005;

export type ReadingStatusTone = 'idle' | 'reading' | 'done';

/**
 * The reading status shown in the outline: "7 min read" before the reader
 * starts, then "44% read · 6 min left", then "Finished reading". `short` drops
 * the word "read" for the compact reading bar ("44% · 6 min left").
 */
export function readingStatus(progress: number, minutes: number | undefined, short = false): { text: string; tone: ReadingStatusTone } {
  if (progress >= 1) return { text: 'Finished reading', tone: 'done' };
  if (progress < STARTED_AT) return { text: minutes ? `${minutes} min read` : short ? 'On this page' : '', tone: 'idle' };
  const left = minutes ? Math.max(1, Math.ceil(minutes * (1 - progress))) : null;
  const pct = percentLabel(progress);
  const head = short ? pct : `${pct} read`;
  return { text: left ? `${head} · ${left} min left` : head, tone: 'reading' };
}
