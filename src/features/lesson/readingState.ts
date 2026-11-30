import { useCallback, useEffect, useState } from 'react';
import { readJson, writeJson } from '@/lib/storage';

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
  flash(target);
  return true;
}

/**
 * Scrolls the page vertically so `target` is at the top (below the header) or in the middle.
 * Unlike scrollIntoView, it never scrolls sideways or moves other scroll areas.
 */
export function scrollPageTo(target: Element, where: 'start' | 'center', reducedMotion: boolean): void {
  const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 60;
  const r = target.getBoundingClientRect();
  const top =
    where === 'start'
      ? window.scrollY + r.top - header - 24
      : window.scrollY + r.top + r.height / 2 - (header + (window.innerHeight - header) / 2);
  window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion ? 'auto' : 'smooth' });
}

const timers = new WeakMap<Element, number>();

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
