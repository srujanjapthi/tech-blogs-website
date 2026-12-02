import { useCallback, useEffect, useState } from 'react';
import { setLessonComplete } from '@/features/progress/progressStore';
import { readJson, writeJson } from '@/lib/storage';
import { EXPLAIN_SECTION_ID, REFERENCES_SECTION_ID, TAKEAWAYS_SECTION_ID } from './sections';

/* ---------------------------------------------------------------------------
 * Sidebar: width and collapsed state, remembered in this browser.
 * ------------------------------------------------------------------------- */

export const SIDEBAR_MIN = 220;
export const SIDEBAR_MAX = 440;
export const SIDEBAR_DEFAULT = 280;
/** Dragging the sidebar narrower than this collapses it. */
export const SIDEBAR_COLLAPSE_AT = 160;
const SIDEBAR_KEY = 'bp:sidebar:v1';

interface SidebarSettings {
  width: number;
  collapsed: boolean;
}

function isSidebarSettings(value: unknown): value is SidebarSettings {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.width === 'number' && Number.isFinite(v.width) && typeof v.collapsed === 'boolean';
}

export function clampSidebarWidth(width: number): number {
  return Math.round(Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, width)));
}

/** Width and collapsed state of the lesson sidebar, with Ctrl/⌘ + \ to toggle. */
export function useSidebar() {
  const [settings, setSettings] = useState<SidebarSettings>(() => {
    const saved = readJson(SIDEBAR_KEY, isSidebarSettings, { width: SIDEBAR_DEFAULT, collapsed: false });
    return { width: clampSidebarWidth(saved.width), collapsed: saved.collapsed };
  });

  useEffect(() => writeJson(SIDEBAR_KEY, settings), [settings]);

  const setWidth = useCallback((width: number) => setSettings((s) => ({ ...s, width: clampSidebarWidth(width) })), []);
  const setCollapsed = useCallback((collapsed: boolean) => setSettings((s) => ({ ...s, collapsed })), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === '\\') {
        e.preventDefault();
        setSettings((s) => ({ ...s, collapsed: !s.collapsed }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return { ...settings, setWidth, setCollapsed };
}

/* ---------------------------------------------------------------------------
 * Where the reader was in each lesson, so they can continue from there.
 * ------------------------------------------------------------------------- */

const POSITION_KEY = 'bp:reading-position:v1';
const MAX_POSITIONS = 300;

type Positions = Record<string, string>;

function isPositions(value: unknown): value is Positions {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.entries(value).every(([k, v]) => typeof k === 'string' && typeof v === 'string' && v.length < 200)
  );
}

export function readReadingPosition(lessonKey: string): string | null {
  return readJson(POSITION_KEY, isPositions, {})[lessonKey] ?? null;
}

/** The closing sections every lesson ends with; reaching one means the lesson itself has been read. */
const END_SECTIONS = new Set([EXPLAIN_SECTION_ID, TAKEAWAYS_SECTION_ID, REFERENCES_SECTION_ID]);

/**
 * The section to offer "Continue reading" for, or null: nothing is offered for
 * a lesson already marked complete, or when the reader had reached its closing
 * sections (there is nothing left to continue).
 */
export function resumeCandidate(lessonKey: string, complete: boolean): string | null {
  if (complete) return null;
  const id = readReadingPosition(lessonKey);
  return id && !END_SECTIONS.has(id) ? id : null;
}

export function saveReadingPosition(lessonKey: string, sectionId: string | null): void {
  const all = readJson(POSITION_KEY, isPositions, {});
  if (sectionId === null) delete all[lessonKey];
  else {
    // Re-insert so the most recent lessons stay when the list is trimmed.
    delete all[lessonKey];
    all[lessonKey] = sectionId;
  }
  const keys = Object.keys(all);
  for (const old of keys.slice(0, Math.max(0, keys.length - MAX_POSITIONS))) delete all[old];
  writeJson(POSITION_KEY, all);
}

/* ---------------------------------------------------------------------------
 * Marking lessons done. "Next lesson" marks the lesson it leaves as done, but
 * never one the reader deliberately marked as not done.
 * ------------------------------------------------------------------------- */

const UNMARKED_KEY = 'bp:unmarked:v1';
const MAX_UNMARKED = 300;

function isKeyList(value: unknown): value is string[] {
  return Array.isArray(value) && value.length <= MAX_UNMARKED * 2 && value.every((k) => typeof k === 'string' && k.length < 200);
}

/** Marks a lesson done or not done because the reader asked to, and remembers an "un-mark". */
export function setLessonCompleteByReader(lessonKey: string, complete: boolean): void {
  const unmarked = readJson(UNMARKED_KEY, isKeyList, []).filter((k) => k !== lessonKey);
  if (!complete) unmarked.push(lessonKey);
  writeJson(UNMARKED_KEY, unmarked.slice(-MAX_UNMARKED));
  setLessonComplete(lessonKey, complete);
}

/** True when the reader marked this lesson as not done themselves (so it is never marked done for them). */
export function wasUnmarkedByReader(lessonKey: string): boolean {
  return readJson(UNMARKED_KEY, isKeyList, []).includes(lessonKey);
}

/* ---------------------------------------------------------------------------
 * Briefly highlight a section after jumping to it.
 * ------------------------------------------------------------------------- */

const FLASH_MS = 1800;

/** Scrolls to a section and highlights its heading for a moment, so the reader sees where they landed. */
export function jumpToSection(id: string, reducedMotion: boolean): boolean {
  const target = document.getElementById(id);
  if (!target) return false;
  scrollPageTo(target, 'start', reducedMotion);
  window.history.replaceState(window.history.state, '', `#${id}`);
  // Move keyboard focus to the section for screen reader and keyboard users.
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  // A long smooth scroll can take longer than the highlight lasts, so it starts on arrival.
  flashOnArrival(target);
  return true;
}

/** Height covered at the top of the window: the site header, plus the lesson's reading bar where it is shown. */
export function pageTopInset(): number {
  const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 60;
  const bar = document.querySelector<HTMLElement>('[data-reading-bar]');
  return header + (bar && bar.offsetParent !== null ? bar.offsetHeight : 0);
}

/**
 * An element's distance from the top of the document, from layout alone: unlike
 * getBoundingClientRect it ignores transforms, such as the lesson body's short
 * entrance animation, which would otherwise put the landing spot a few pixels off.
 */
export function documentTop(el: HTMLElement): number {
  let top = 0;
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
  return top;
}

/**
 * Scrolls the page vertically so `target` is at the top (below the header) or in the middle.
 * Unlike scrollIntoView, it never scrolls sideways or moves other scroll areas.
 */
export function scrollPageTo(target: Element, where: 'start' | 'center', reducedMotion: boolean): void {
  const header = pageTopInset();
  const r = target.getBoundingClientRect();
  const top =
    where === 'start'
      ? (target instanceof HTMLElement ? documentTop(target) : window.scrollY + r.top) - header - 24
      : window.scrollY + r.top + r.height / 2 - (header + (window.innerHeight - header) / 2);
  window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion ? 'auto' : 'smooth' });
}

const timers = new WeakMap<Element, number>();

/** Quiet time after the last scroll event that counts as "the scroll has finished". */
const SCROLL_SETTLE_MS = 120;
/** Never wait longer than this for a scroll to finish (for example while the reader keeps scrolling). */
const ARRIVAL_TIMEOUT_MS = 3000;
let cancelPendingFlash: (() => void) | null = null;

/**
 * Highlights an element once the page has stopped scrolling to it, so the
 * reader sees the highlight on arrival however far the jump was. A newer jump
 * cancels a highlight still waiting for its scroll to finish.
 */
export function flashOnArrival(element: HTMLElement): void {
  cancelPendingFlash?.();
  let settle = 0;
  const finish = () => {
    cleanup();
    flash(element);
  };
  const onScroll = () => {
    window.clearTimeout(settle);
    settle = window.setTimeout(finish, SCROLL_SETTLE_MS);
  };
  const timeout = window.setTimeout(finish, ARRIVAL_TIMEOUT_MS);
  const cleanup = () => {
    window.clearTimeout(settle);
    window.clearTimeout(timeout);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('scrollend', finish);
    if (cancelPendingFlash === cleanup) cancelPendingFlash = null;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scrollend', finish);
  // Covers a jump that needs no scrolling (already in place, or an instant scroll).
  settle = window.setTimeout(finish, SCROLL_SETTLE_MS + 30);
  cancelPendingFlash = cleanup;
}

export function flash(element: HTMLElement): void {
  window.clearTimeout(timers.get(element));
  element.removeAttribute('data-flash');
  // Force a reflow so the animation restarts when the same heading is chosen twice.
  void element.offsetWidth;
  element.setAttribute('data-flash', 'true');
  timers.set(
    element,
    window.setTimeout(() => element.removeAttribute('data-flash'), FLASH_MS),
  );
}
