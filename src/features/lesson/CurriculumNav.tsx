import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { prefetchProps } from '@/content/prefetch';
import { lessonKey, lessonPath, trackPath } from '@/content/registry';
import type { Track } from '@/content/types';
import { useProgress } from '@/features/progress/progressStore';
import { useAutoHideScrollbar } from '@/lib/hooks';
import { SIDEBAR_COLLAPSE_AT, SIDEBAR_DEFAULT, SIDEBAR_MAX, SIDEBAR_MIN } from './readingState';
import styles from './CurriculumNav.module.css';

interface CurriculumNavProps {
  track: Track;
  currentSlug: string;
  /** Desktop only: the sidebar can be resized and collapsed. */
  width: number;
  collapsed: boolean;
  onWidthChange: (width: number) => void;
  onCollapse: () => void;
  /** True while the width is being dragged, so layout transitions can pause. */
  onResizing: (resizing: boolean) => void;
}

/**
 * Sidebar listing every module and lesson, numbered in order.
 * Collapses into a toggle on small screens.
 */
export function CurriculumNav({ track, currentSlug, width, collapsed, onWidthChange, onCollapse, onResizing }: CurriculumNavProps) {
  const progress = useProgress();
  const location = useLocation();
  const currentModule = track.modules.find((m) => m.lessons.some((l) => l.slug === currentSlug))?.id;
  const [openModules, setOpenModules] = useState<ReadonlySet<string>>(() => new Set(currentModule ? [currentModule] : []));
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentRef = useRef<HTMLAnchorElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  useAutoHideScrollbar(scrollRef);

  // Expand the module of the lesson being viewed, and close the mobile menu on navigation.
  useEffect(() => {
    if (currentModule) setOpenModules((prev) => (prev.has(currentModule) ? prev : new Set([...prev, currentModule])));
    setMobileOpen(false);
  }, [currentModule, location.pathname]);

  // Keep the current lesson visible in a long sidebar.
  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'nearest' });
  }, [currentSlug]);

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
    <aside data-print-hide className={styles.sidebar} data-open={mobileOpen} data-collapsed={collapsed} data-resizing={resizing} inert={collapsed}>
      <div className={styles.scroll} ref={scrollRef}>
      <button type="button" className={styles.mobileToggle} aria-expanded={mobileOpen} onClick={() => setMobileOpen((o) => !o)}>
        {mobileOpen ? 'Hide curriculum' : 'Show curriculum'}
      </button>
      <div className={styles.head}>
        <Link viewTransition to={trackPath(track.id)} className={styles.headTitle}>
          {track.title}
        </Link>
        <button type="button" className={styles.collapse} onClick={onCollapse} aria-label="Hide sidebar" title="Hide sidebar (Ctrl+\)">
          <PanelIcon />
        </button>
      </div>
      <nav className={styles.nav} aria-label={`${track.title} curriculum`}>
        {track.modules.map((module, mi) => {
          const done = module.lessons.filter((l) => progress.completed.includes(lessonKey(track.id, l.slug))).length;
          const open = openModules.has(module.id);
          return (
            <div key={module.id} className={styles.module}>
              <button type="button" className={styles.moduleButton} aria-expanded={open} onClick={() => toggle(module.id)}>
                <span className={styles.moduleNumber}>{String(mi + 1).padStart(2, '0')}</span>
                <span className={styles.moduleTitle}>{module.title}</span>
                <span className={styles.moduleCount}>
                  {done}/{module.lessons.length}
                </span>
              </button>
              {/* Always rendered so open/close can animate; `inert` hides closed lists from keyboard and screen readers. */}
              <div className={styles.lessonsWrap} data-open={open} inert={!open}>
                <ol className={styles.lessons}>
                  {module.lessons.map((lesson, li) => {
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
                          <span className={styles.lessonNumber}>
                            {mi + 1}.{li + 1}
                          </span>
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
    </aside>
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
