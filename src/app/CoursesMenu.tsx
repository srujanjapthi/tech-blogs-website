import { useCallback, useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { TRACKS, flattenLessons, lessonPath, trackPath } from '@/content/registry';
import { CourseIcon } from '@/components/CourseIcon';
import { SectionLink } from '@/lib/sectionLink';
import { useProgress } from '@/features/progress/progressStore';
import { overallResume } from '@/features/progress/resume';
import styles from './CoursesMenu.module.css';

/** Wait this long on hover before opening, so passing over the button doesn't flash the panel. */
const HOVER_OPEN_MS = 90;
/** Wait this long after the pointer leaves before closing, so a slightly wide path to the panel doesn't lose it. */
const HOVER_CLOSE_MS = 220;

type OpenedBy = 'hover' | 'click';

/**
 * The header's course switcher. With a mouse it opens on hover; a click (or
 * Enter, Space or the down arrow) opens it too and keeps it open until you
 * click elsewhere or press Escape. Touch screens use tap. The panel lists
 * every course with your progress in it, and offers a way back to the
 * lesson you last opened.
 */
export function CoursesMenu() {
  const [openedBy, setOpenedBy] = useState<OpenedBy | null>(null);
  const open = openedBy !== null;
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const focusFirst = useRef(false);
  const panelId = useId();
  const location = useLocation();
  const progress = useProgress();
  const currentId = location.pathname.match(/^\/learn\/([^/]+)/)?.[1];
  const current = TRACKS.find((t) => t.id === currentId);

  const clearTimer = () => window.clearTimeout(timer.current);
  const close = useCallback(() => {
    window.clearTimeout(timer.current);
    setOpenedBy(null);
  }, []);

  // Close after any navigation.
  useEffect(close, [location.pathname, location.hash, close]);
  useEffect(() => clearTimer, []);

  useEffect(() => {
    if (!open) return;
    if (focusFirst.current) {
      focusFirst.current = false;
      panelRef.current?.querySelector<HTMLElement>('a')?.focus();
    }
    const onPointer = (e: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        close();
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  const onPointerEnter = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    clearTimer();
    if (!open) timer.current = window.setTimeout(() => setOpenedBy('hover'), HOVER_OPEN_MS);
  };

  const onPointerLeave = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    clearTimer();
    // A menu opened by click stays until you click elsewhere; a hover menu follows the pointer.
    if (openedBy !== 'click') timer.current = window.setTimeout(close, HOVER_CLOSE_MS);
  };

  const onButtonClick = () => {
    clearTimer();
    // Clicking a menu that hover already opened keeps it open (and pinned) instead of snapping it shut.
    setOpenedBy((by) => (by === 'click' ? null : 'click'));
  };

  const onButtonKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusFirst.current = true;
      if (open) panelRef.current?.querySelector<HTMLElement>('a')?.focus();
      else setOpenedBy('click');
    }
  };

  // Up and down arrows move between the links in the panel.
  const onPanelKeyDown = (e: KeyboardEvent) => {
    const links = [...(panelRef.current?.querySelectorAll<HTMLElement>('a') ?? [])];
    const at = links.indexOf(document.activeElement as HTMLElement);
    let next = -1;
    if (e.key === 'ArrowDown') next = (at + 1) % links.length;
    else if (e.key === 'ArrowUp') next = at <= 0 ? links.length - 1 : at - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = links.length - 1;
    if (next < 0) return;
    e.preventDefault();
    links[next]?.focus();
  };

  // Tabbing out of the menu closes it.
  const onBlur = (e: FocusEvent) => {
    if (open && !rootRef.current?.contains(e.relatedTarget as Node | null)) close();
  };

  const resume = overallResume(progress);

  return (
    <div
      className={styles.root}
      data-open={open}
      ref={rootRef}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onBlur={onBlur}
    >
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onButtonClick}
        onKeyDown={onButtonKeyDown}
      >
        <span>Courses</span>
        {current && (
          <>
            <span className={styles.slash} aria-hidden="true">
              /
            </span>
            <span className={styles.current}>{current.shortTitle}</span>
          </>
        )}
        <svg className={styles.chevron} width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div
        id={panelId}
        ref={panelRef}
        className={styles.panel}
        data-open={open}
        hidden={!open}
        onKeyDown={onPanelKeyDown}
      >
        <ul className={styles.list}>
          {TRACKS.map((track) => {
            const lessons = flattenLessons(track);
            const done = lessons.filter(({ lesson }) => progress.completed.includes(`${track.id}/${lesson.slug}`)).length;
            const isCurrent = track.id === currentId;
            return (
              <li key={track.id}>
                <Link
                  viewTransition
                  to={trackPath(track.id)}
                  className={styles.item}
                  aria-current={isCurrent ? 'page' : undefined}
                >
                  <span className={styles.tile}>
                    <CourseIcon icon={track.icon} size="sm" />
                  </span>
                  <span className={styles.itemText}>
                    <span className={styles.itemHead}>
                      <span className={styles.itemTitle}>{track.title}</span>
                      {isCurrent && <span className={styles.here}>You’re here</span>}
                    </span>
                    <span className={styles.itemTagline}>{track.tagline}</span>
                    <span className={styles.itemMeta}>
                      {track.modules.length} modules · {lessons.length} lessons
                      {done > 0 && (
                        <span className={styles.itemDone}>
                          {' · '}
                          {done === lessons.length ? 'Finished' : `${Math.floor((done / lessons.length) * 100)}% done`}
                        </span>
                      )}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className={styles.foot}>
          {resume ? (
            <Link viewTransition to={lessonPath(resume.track.id, resume.lesson.slug)} className={styles.resume}>
              <span className={styles.resumeLabel}>
                {resume.kind === 'start' ? 'Start' : 'Continue'} · {resume.track.shortTitle}
              </span>
              <span className={styles.resumeTitle}>
                {resume.kind === 'start' ? resume.lesson.title : `${resume.number} ${resume.lesson.title}`}
              </span>
            </Link>
          ) : (
            <span />
          )}
          <SectionLink to="/#courses" className={styles.all} onJump={close}>
            All courses
            <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </SectionLink>
        </div>
      </div>
    </div>
  );
}
