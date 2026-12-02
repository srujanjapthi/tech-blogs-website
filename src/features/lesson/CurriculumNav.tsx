import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { usePrefersReducedMotion } from '@/lib/hooks';
import { prefetchProps } from '@/content/prefetch';
import { lessonKey, lessonPath, trackPath } from '@/content/registry';
import type { Track } from '@/content/types';
import { useProgress } from '@/features/progress/progressStore';
import { SIDEBAR_COLLAPSE_AT, SIDEBAR_DEFAULT, SIDEBAR_MAX, SIDEBAR_MIN } from './readingState';
import styles from './CurriculumNav.module.css';

interface CurriculumNavProps {
  track: Track;
  currentSlug: string;
  /**
   * `sidebar`: the docked (resizable, collapsible) column on wide screens.
   * `sheet`: the same list inside the reading bar's sheet on phones.
   */
  variant?: 'sidebar' | 'sheet';
  /** Sidebar only: the sidebar can be resized and collapsed. */
  width?: number;
  collapsed?: boolean;
  onWidthChange?: (width: number) => void;
  onCollapse?: () => void;
  /** True while the width is being dragged, so layout transitions can pause. */
  onResizing?: (resizing: boolean) => void;
  /** Collapsed, but shown for a moment over the page (hovering the "show sidebar" button). */
  peek?: boolean;
  onPeekHover?: (inside: boolean) => void;
}

const noop = () => {};

/**
 * Sidebar listing every module and lesson, numbered in order. On phones the
 * same list opens from the reading bar (variant `sheet`).
 */
export function CurriculumNav({
  track,
  currentSlug,
  variant = 'sidebar',
  width = SIDEBAR_DEFAULT,
  collapsed: collapsedProp = false,
  onWidthChange = noop,
  onCollapse = noop,
  onResizing = noop,
  peek: peekProp = false,
  onPeekHover = noop,
}: CurriculumNavProps) {
  const sheet = variant === 'sheet';
  const collapsed = !sheet && collapsedProp;
  const peek = !sheet && peekProp;
  const reducedMotion = usePrefersReducedMotion();
  const progress = useProgress();
  const courseTotal = track.modules.reduce((n, m) => n + m.lessons.length, 0);
  const courseDone = track.modules.reduce(
    (n, m) => n + m.lessons.filter((l) => progress.completed.includes(lessonKey(track.id, l.slug))).length,
    0,
  );
  const location = useLocation();
  const currentModule = track.modules.find((m) => m.lessons.some((l) => l.slug === currentSlug))?.id;
  const [openModules, setOpenModules] = useState<ReadonlySet<string>>(() => new Set(currentModule ? [currentModule] : []));
  const currentRef = useRef<HTMLAnchorElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  // "Find a lesson": matches titles and numbers such as "3.2"; matching modules open automatically.
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const matches = (moduleIndex: number, lessonIndex: number, title: string) =>
    !needle || title.toLowerCase().includes(needle) || `${moduleIndex + 1}.${lessonIndex + 1}`.startsWith(needle);
  const anyMatch = track.modules.some((m, mi) => m.lessons.some((l, li) => matches(mi, li, l.title)));

  // Where the current lesson is relative to the visible part of the list, for the "Current lesson" button.
  const [currentPosition, setCurrentPosition] = useState<'visible' | 'above' | 'below'>('visible');
  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller || !currentModule) return;
    const measure = () => {
      const open = openModules.has(currentModule);
      const target = open
        ? currentRef.current
        : navRef.current?.querySelector<HTMLElement>(`[data-module="${CSS.escape(currentModule)}"]`);
      if (!target) return;
      const box = scroller.getBoundingClientRect();
      const pinned = pinnedTop(scroller);
      const r = target.getBoundingClientRect();
      // "Visible" means clear of the pinned header and find box, and of the bottom edge.
      const next = r.top < box.top + pinned - 2 ? 'above' : r.bottom > box.bottom + 2 ? 'below' : open ? 'visible' : r.top < box.top + box.height / 2 ? 'above' : 'below';
      setCurrentPosition(open || next !== 'visible' ? next : 'below');
    };
    measure();
    scroller.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    // Module open/close animates its height, so measure again once it settles.
    const settle = window.setTimeout(measure, 320);
    return () => {
      scroller.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      window.clearTimeout(settle);
    };
  }, [currentModule, openModules, currentSlug, collapsed, peek, needle]);
  const currentHidden = currentModule !== undefined && !openModules.has(currentModule);
  const currentFiltered =
    needle !== '' && !track.modules.some((m, mi) => m.lessons.some((l, li) => l.slug === currentSlug && matches(mi, li, l.title)));
  // The locate button has something to do only when the current lesson is out of view
  // (scrolled away, inside a closed module, or hidden by the filter).
  const currentOutOfView = currentFiltered || (needle === '' && currentHidden) || currentPosition !== 'visible';

  const allOpen = track.modules.every((m) => openModules.has(m.id));
  const toggleAll = () => setOpenModules(allOpen ? new Set() : new Set(track.modules.map((m) => m.id)));

  /**
   * "Show current lesson": clears a filter that hides it, opens its module, scrolls
   * the list (never the page) so it sits in the middle, and flashes its row.
   */
  const locateTimers = useRef<number[]>([]);
  useEffect(() => () => locateTimers.current.forEach((t) => window.clearTimeout(t)), []);
  const locateCurrent = () => {
    locateTimers.current.forEach((t) => window.clearTimeout(t));
    locateTimers.current = [];
    // A module opening animates its height, so measure once it has settled.
    const opening = currentFiltered || currentHidden;
    if (needle) setQuery('');
    if (currentModule) setOpenModules((prev) => (prev.has(currentModule) ? prev : new Set([...prev, currentModule])));
    locateTimers.current.push(
      window.setTimeout(
        () => {
          const link = currentRef.current;
          const scroller = scrollRef.current;
          if (!link || !scroller) return;
          scrollWithin(scroller, link, reducedMotion ? 'auto' : 'smooth');
          link.removeAttribute('data-located');
          void link.offsetWidth;
          link.setAttribute('data-located', 'true');
          locateTimers.current.push(window.setTimeout(() => link.removeAttribute('data-located'), 1400));
        },
        opening ? (reducedMotion ? 30 : 270) : 0,
      ),
    );
  };

  // Expand the module of the lesson being viewed on navigation.
  useEffect(() => {
    if (currentModule) setOpenModules((prev) => (prev.has(currentModule) ? prev : new Set([...prev, currentModule])));
  }, [currentModule, location.pathname]);

  // Keep the current lesson visible in a long sidebar, including whenever the sidebar is shown again.
  const shown = !collapsed || peek;
  useEffect(() => {
    if (!shown) return;
    // Only inside the sidebar list, and only when the lesson is out of view, so nothing else ever moves.
    const frame = requestAnimationFrame(() => {
      const link = currentRef.current;
      const scroller = scrollRef.current;
      if (link && scroller && !isVisibleWithin(scroller, link)) scrollWithin(scroller, link, 'auto');
    });
    return () => cancelAnimationFrame(frame);
  }, [currentSlug, shown]);

  const toggle = (id: string) =>
    setOpenModules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // Dragging the right edge resizes the sidebar.
  const drag = useRef<{ startX: number; startWidth: number } | null>(null);
  const [resizing, setResizing] = useState(false);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startX: e.clientX, startWidth: width };
    setResizing(true);
    onResizing(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const next = drag.current.startWidth + e.clientX - drag.current.startX;
    // Dragging well past the minimum width snaps the sidebar closed, as in code editors.
    if (next < SIDEBAR_COLLAPSE_AT) {
      drag.current = null;
      setResizing(false);
      onResizing(false);
      onCollapse();
      return;
    }
    onWidthChange(next);
  };
  const endDrag = () => {
    if (!drag.current) return;
    drag.current = null;
    setResizing(false);
    onResizing(false);
  };
  const onHandleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 48 : 16;
    if (e.key === 'ArrowLeft') onWidthChange(width - step);
    else if (e.key === 'ArrowRight') onWidthChange(width + step);
    else if (e.key === 'Home') onWidthChange(SIDEBAR_MIN);
    else if (e.key === 'End') onWidthChange(SIDEBAR_MAX);
    else return;
    e.preventDefault();
  };

  return (
    <aside
      data-print-hide
      aria-label="Course lessons"
      className={styles.sidebar}
      data-variant={variant}
      data-collapsed={collapsed}
      data-peek={peek}
      data-resizing={resizing}
      inert={collapsed && !peek}
      onPointerEnter={(e) => peek && e.pointerType === 'mouse' && onPeekHover(true)}
      onPointerLeave={(e) => peek && e.pointerType === 'mouse' && onPeekHover(false)}
    >
      <div className={styles.scroll} ref={scrollRef}>
      {/* The course header and the find row are pinned together as one block, so neither moves while the list scrolls. */}
      <div className={styles.pinned} data-sidebar-pinned>
      <div className={styles.head} data-sidebar-head>
        <Link viewTransition to={trackPath(track.id)} className={styles.headTitle}>
          {track.title}
        </Link>
        <CourseRing done={courseDone} total={courseTotal} />
        <span className={styles.headActions}>
        <button
          type="button"
          className={styles.collapse}
          onClick={toggleAll}
          aria-label={allOpen ? 'Collapse all modules' : 'Expand all modules'}
          title={allOpen ? 'Collapse all modules' : 'Expand all modules'}
        >
          <ExpandAllIcon open={allOpen} />
        </button>
        {/* While peeking, the "Pin sidebar" button floats above the panel (see LessonPage), so no second pin here. */}
        {!peek && !sheet && (
          <button type="button" className={styles.collapse} onClick={onCollapse} aria-label="Hide sidebar" title="Hide sidebar (Ctrl+\)">
            <PanelIcon />
          </button>
        )}
        </span>
      </div>
      <div className={styles.findRow} data-sidebar-find>
      <div className={styles.find}>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5L14 14" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          className={styles.findInput}
          placeholder="Find a lesson"
          aria-label={`Find a lesson in ${track.title}`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              setQuery('');
            }
          }}
        />
      </div>
      {/* "Show current lesson", like an editor's "reveal the open file": always here, livelier when it has something to do. */}
      <button
        type="button"
        className={styles.locate}
        data-active={currentOutOfView}
        onClick={locateCurrent}
        aria-label="Show current lesson"
        title="Show current lesson"
      >
        <LocateIcon />
      </button>
      </div>
      </div>
      <nav ref={navRef} className={styles.nav} aria-label={`${track.title} curriculum`}>
        {!anyMatch && <p className={styles.noMatch}>No lessons match “{query.trim()}”.</p>}
        {track.modules.map((module, mi) => {
          const done = module.lessons.filter((l) => progress.completed.includes(lessonKey(track.id, l.slug))).length;
          const moduleMatches = module.lessons.some((l, li) => matches(mi, li, l.title));
          if (!moduleMatches) return null;
          const open = needle ? true : openModules.has(module.id);
          const isCurrentModule = module.id === currentModule;
          return (
            <div key={module.id} className={styles.module}>
              <button
                type="button"
                className={styles.moduleButton}
                aria-expanded={open}
                data-module={module.id}
                data-current={isCurrentModule}
                onClick={() => toggle(module.id)}
                title={isCurrentModule ? 'The lesson you are reading is in this module' : undefined}
              >
                <span className={styles.moduleNumber}>{String(mi + 1).padStart(2, '0')}</span>
                <span className={styles.moduleTitle}>{module.title}</span>
                <span className={styles.moduleCount} data-started={done > 0} data-finished={done === module.lessons.length}>
                  {done}/{module.lessons.length}
                  {done === module.lessons.length && <span aria-hidden="true"> ✓</span>}
                </span>
              </button>
              {/* Always rendered so open/close can animate; `inert` hides closed lists from keyboard and screen readers. */}
              <div className={styles.lessonsWrap} data-open={open} inert={!open}>
                <ol className={styles.lessons}>
                  {module.lessons.map((lesson, li) => {
                    if (!matches(mi, li, lesson.title)) return null;
                    const complete = progress.completed.includes(lessonKey(track.id, lesson.slug));
                    const current = lesson.slug === currentSlug;
                    return (
                      <li key={lesson.slug}>
                        <Link viewTransition
                          ref={current ? currentRef : undefined}
                          to={lessonPath(track.id, lesson.slug)}
                          className={styles.lesson}
                          data-current={current}
                          data-complete={complete}
                          aria-current={current ? 'page' : undefined}
                          {...prefetchProps(lesson)}
                        >
                          {complete ? (
                            <span className={styles.doneBadge} aria-hidden="true">
                              <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3.5 8.5l3 3 6-7" />
                              </svg>
                            </span>
                          ) : (
                            <span className={styles.lessonNumber}>
                              {mi + 1}.{li + 1}
                            </span>
                          )}
                          <span>{lesson.title}</span>
                          {complete && <span className="visually-hidden">(completed)</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          );
        })}
      </nav>
      </div>
      {!sheet && (
      <div
        className={styles.resizer}
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
        aria-valuemin={SIDEBAR_MIN}
        aria-valuemax={SIDEBAR_MAX}
        aria-valuenow={width}
        tabIndex={0}
        title="Drag to resize. Double-click to reset."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onDoubleClick={() => onWidthChange(SIDEBAR_DEFAULT)}
        onKeyDown={onHandleKey}
      />
      )}
    </aside>
  );
}

/**
 * Space at the top of the list covered by the pinned header and "Find a lesson"
 * box. Measured, because it differs between the docked sidebar, the peek panel and the sheet.
 */
function pinnedTop(scroller: HTMLElement): number {
  const pinned = scroller.querySelector<HTMLElement>('[data-sidebar-pinned]');
  if (!pinned || pinned.offsetParent === null) return 0;
  return Math.max(0, pinned.getBoundingClientRect().bottom - scroller.getBoundingClientRect().top);
}

function isVisibleWithin(scroller: HTMLElement, el: HTMLElement): boolean {
  const box = scroller.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return r.top >= box.top + pinnedTop(scroller) && r.bottom <= box.bottom - 8;
}

/** Scrolls the sidebar list (and nothing else) so `el` sits in the middle of its visible part, below the find box. */
function scrollWithin(scroller: HTMLElement, el: HTMLElement, behavior: ScrollBehavior): void {
  const box = scroller.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const pinned = pinnedTop(scroller);
  const visibleMiddle = box.top + pinned + (box.height - pinned) / 2;
  const top = scroller.scrollTop + (r.top + r.height / 2 - visibleMiddle);
  scroller.scrollTo({ top: Math.max(0, Math.min(top, scroller.scrollHeight - scroller.clientHeight)), behavior });
}

/** A target: "show the lesson I'm reading in the list". */
function LocateIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="8" cy="8" r="4.75" />
      <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2" />
      <circle cx="8" cy="8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Two chevrons pointing apart (expand all) or together (collapse all). */
function ExpandAllIcon({ open }: { open: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {open ? <path d="M5 3l3 3 3-3M5 13l3-3 3 3" /> : <path d="M5 6l3-3 3 3M5 10l3 3 3-3" />}
    </svg>
  );
}

/** A pin: keep the peeking sidebar open. */
export function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.5 2.5l4 4-2 1-2.5 2.5.5 2.5-1 1-6-6 1-1 2.5.5L8.5 4.5z" />
      <path d="M5 11l-2.5 2.5" />
    </svg>
  );
}

/** A panel with a sidebar: the usual "toggle sidebar" symbol. */
export function PanelIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <rect x="1.75" y="2.75" width="12.5" height="10.5" rx="2" />
      <path d="M6 2.75v10.5" />
    </svg>
  );
}

const RING_RADIUS = 9;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/** Course progress beside the course title: a small ring that fills in green, with the percentage. */
function CourseRing({ done, total }: { done: number; total: number }) {
  if (total === 0) return null;
  const share = done / total;
  const pct = done === total ? 100 : Math.floor(share * 100);
  return (
    <span
      className={styles.courseRing}
      data-started={done > 0}
      role="img"
      aria-label={`${done} of ${total} lessons finished, ${pct}%`}
      title={`${done} of ${total} lessons finished`}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <circle className={styles.courseRingTrack} cx="12" cy="12" r={RING_RADIUS} />
        <circle
          className={styles.courseRingFill}
          cx="12"
          cy="12"
          r={RING_RADIUS}
          style={{ strokeDasharray: RING_LENGTH, strokeDashoffset: RING_LENGTH * (1 - share) }}
        />
      </svg>
      <span className={styles.courseRingPct} aria-hidden="true">
        {pct}%
      </span>
    </span>
  );
}
