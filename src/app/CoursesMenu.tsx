import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { TRACKS, flattenLessons, trackPath } from '@/content/registry';
import { CourseIcon } from '@/components/CourseIcon';
import styles from './CoursesMenu.module.css';

/**
 * The header's course switcher. One button opens a panel listing every
 * course, so the header stays the same size however many courses exist.
 */
export function CoursesMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const location = useLocation();
  const currentId = location.pathname.match(/^\/learn\/([^/]+)/)?.[1];
  const current = TRACKS.find((t) => t.id === currentId);

  // Close after any navigation.
  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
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

      <div id={panelId} className={styles.panel} data-open={open} hidden={!open}>
        <ul className={styles.list}>
          {TRACKS.map((track) => (
            <li key={track.id}>
              <Link
                viewTransition
                to={trackPath(track.id)}
                className={styles.item}
                aria-current={track.id === currentId ? 'page' : undefined}
              >
                <CourseIcon icon={track.icon} size="sm" />
                <span className={styles.itemText}>
                  <span className={styles.itemTitle}>{track.title}</span>
                  <span className={styles.itemTagline}>{track.tagline}</span>
                </span>
                <span className={styles.itemCount}>{flattenLessons(track).length} lessons</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link viewTransition to="/#courses" className={styles.all}>
          All courses on the home page
        </Link>
      </div>
    </div>
  );
}
