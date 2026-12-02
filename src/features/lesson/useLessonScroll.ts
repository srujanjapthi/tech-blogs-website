import { useLayoutEffect, useRef, type RefObject } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { documentTop, flash, pageTopInset } from './readingState';

/**
 * Where the page lands when a lesson opens, and keeping it there:
 *
 * - Back and Forward return to exactly where the reader was. The position is
 *   remembered per history entry as "block N of the lesson, this far below the
 *   header", so it survives diagrams and labs above it settling to a new height.
 * - A link to a section (`/learn/…/slug#section`) lands that heading just below
 *   the sticky header, even though the lesson body renders after the router's
 *   own hash scroll has already run.
 * - Moving to another lesson puts keyboard focus on its title, so screen readers
 *   announce the new page and a second Enter doesn't skip a lesson.
 *
 * Nothing here ever moves the page once the reader has scrolled, pressed a key
 * or touched the screen: their input always wins.
 */

interface SavedPosition {
  /** Plain scroll offset, used when the anchor block is missing. */
  y: number;
  /** Index of the first lesson block visible below the header, or -1. */
  block: number;
  /** That block's top, relative to the bottom of the header. */
  offset: number;
}

const STORAGE_KEY = 'bp:lesson-scroll:v1';
const MAX_SAVED = 80;
/** How long after landing the position is kept in place while late content settles. */
const SETTLE_MS = 1600;
const BODY_ATTR = 'data-lesson-body';

/** Marks the element whose children are the lesson's blocks (the anchors for saved positions). */
export const LESSON_BODY_ATTR = { [BODY_ATTR]: '' };

const saved = new Map<string, SavedPosition>(readSaved());

function readSaved(): [string, SavedPosition][] {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is [string, SavedPosition] =>
        Array.isArray(e) &&
        typeof e[0] === 'string' &&
        typeof e[1] === 'object' &&
        e[1] !== null &&
        Number.isFinite(e[1].y) &&
        Number.isFinite(e[1].block) &&
        Number.isFinite(e[1].offset),
    );
  } catch {
    return [];
  }
}

function persist(): void {
  try {
    const entries = [...saved.entries()].slice(-MAX_SAVED);
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    /* Storage unavailable: positions are kept for this page view only. */
  }
}

function lessonBlocks(): HTMLElement[] {
  const body = document.querySelector(`[${BODY_ATTR}]`);
  return body ? (Array.from(body.children) as HTMLElement[]) : [];
}

// Positions come from layout (documentTop), never from on-screen boxes, so transforms don't skew them.
function measure(): SavedPosition {
  const y = window.scrollY;
  const line = y + pageTopInset();
  const blocks = lessonBlocks();
  for (let i = 0; i < blocks.length; i++) {
    const el = blocks[i]!;
    const top = documentTop(el);
    if (top + el.offsetHeight <= line) continue;
    // Still above the first block (reading the title): the plain offset is exact.
    if (i === 0 && top >= line) break;
    return { y, block: i, offset: Math.round(top - line) };
  }
  return { y, block: -1, offset: 0 };
}

function offsetFor(position: SavedPosition): number {
  const block = position.block >= 0 ? lessonBlocks()[position.block] : undefined;
  if (!block) return position.y;
  return documentTop(block) - pageTopInset() - position.offset;
}

/** The scroll offset that puts a section heading just below the header (and reading bar). */
function offsetForHeading(el: HTMLElement): number {
  return documentTop(el) - pageTopInset() - 24;
}

function sectionFromHash(hash: string): HTMLElement | null {
  if (!hash || hash.startsWith('#t=')) return null;
  let id: string;
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    return null;
  }
  return id ? document.getElementById(id) : null;
}

let firstLocationHandled = false;

/** True when opening this history entry should return to a remembered position. */
export function willRestorePosition(locationKey: string, pathname: string, navigationType: string): boolean {
  if (navigationType !== 'POP') return false;
  if (!saved.has(`${locationKey}|${pathname}`)) return false;
  if (locationKey !== 'default' || firstLocationHandled) return true;
  // The very first page of the visit only has the shared "default" key: restore on reload or Back/Forward only.
  const entry = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined;
  return entry?.type === 'reload' || entry?.type === 'back_forward';
}

export function useLessonScroll({
  ready,
  lessonId,
  titleRef,
}: {
  /** The lesson body is rendered. */
  ready: boolean;
  /** "track/slug" of the lesson shown. */
  lessonId: string | null;
  titleRef: RefObject<HTMLElement | null>;
}): void {
  const location = useLocation();
  const navigationType = useNavigationType();
  const entryKey = `${location.key}|${location.pathname}`;

  const recording = useRef(false);
  const currentEntry = useRef(entryKey);
  const handledEntry = useRef<string | null>(null);
  const interacted = useRef(false);
  const previousLesson = useRef<string | null>(null);

  // Remember the position of the entry being read, on every scroll (one measurement per frame).
  useLayoutEffect(() => {
    let frame = 0;
    const record = () => {
      frame = 0;
      if (!recording.current) return;
      // Re-insert so the most recent entries are the ones kept when the list is trimmed.
      saved.delete(currentEntry.current);
      saved.set(currentEntry.current, measure());
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(record);
    };
    const onHide = () => {
      if (recording.current) saved.set(currentEntry.current, measure());
      persist();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', onHide);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', onHide);
      persist();
    };
  }, []);

  // Any input from the reader since this entry opened means "leave the page where I put it".
  useLayoutEffect(() => {
    interacted.current = false;
    const onInput = (e: Event) => {
      // Modifier keys alone, or keys typed into a field, don't scroll the page.
      if (e instanceof KeyboardEvent && (['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key) || e.target instanceof HTMLInputElement)) return;
      interacted.current = true;
    };
    const opts = { capture: true, passive: true } as const;
    window.addEventListener('wheel', onInput, opts);
    window.addEventListener('touchstart', onInput, opts);
    window.addEventListener('keydown', onInput, opts);
    window.addEventListener('pointerdown', onInput, opts);
    return () => {
      window.removeEventListener('wheel', onInput, opts);
      window.removeEventListener('touchstart', onInput, opts);
      window.removeEventListener('keydown', onInput, opts);
      window.removeEventListener('pointerdown', onInput, opts);
    };
  }, [entryKey]);

  // A new history entry: stop recording until the page has landed, so scrolls made by the
  // router or by the old page's height going away are never saved as the reader's position.
  useLayoutEffect(() => {
    if (currentEntry.current !== entryKey) {
      persist();
      currentEntry.current = entryKey;
    }
    recording.current = false;
  }, [entryKey]);

  useLayoutEffect(() => {
    if (!ready || handledEntry.current === entryKey) return;
    const hash = location.hash;
    const { key, pathname } = location;

    let cancelled = false;
    let observer: ResizeObserver | undefined;
    let settle = 0;

    // Run after the router's own scroll handling, which happens later in this same commit
    // (and only once per entry, even when effects run twice in development).
    queueMicrotask(() => {
      if (cancelled || handledEntry.current === entryKey) return;
      handledEntry.current = entryKey;
      const restore = willRestorePosition(key, pathname, navigationType);
      const position = restore ? saved.get(entryKey) : undefined;
      const lessonChanged = previousLesson.current !== null && previousLesson.current !== lessonId;
      previousLesson.current = lessonId;
      firstLocationHandled = true;
      const heading = position ? null : sectionFromHash(hash);
      let target: (() => number) | null = null;
      if (position) target = () => offsetFor(position);
      else if (heading) target = () => offsetForHeading(heading);

      if (lessonChanged && !heading) titleRef.current?.focus({ preventScroll: true });

      if (!target || interacted.current) {
        recording.current = true;
        return;
      }
      const go = () => {
        const top = Math.max(0, Math.round(target!()));
        if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: 'instant' });
      };
      go();
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
        flash(heading);
      }
      recording.current = true;

      // Diagrams, labs and code above the target can still change height for a moment;
      // keep the same content in view until they settle or the reader takes over.
      const body = document.querySelector(`[${BODY_ATTR}]`);
      if (body && typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(() => {
          if (!interacted.current) go();
        });
        observer.observe(body);
        settle = window.setTimeout(() => observer?.disconnect(), SETTLE_MS);
      }
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      window.clearTimeout(settle);
    };
  }, [ready, entryKey, location, navigationType, lessonId, titleRef]);
}
