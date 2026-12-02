import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useLocation } from 'react-router';
import type { Track } from '@/content/types';
import { CurriculumNav } from './CurriculumNav';
import { OnThisPage } from './OnThisPage';
import { readingStatus, useReadingProgress } from './useReadingProgress';
import type { LessonSection } from './sections';
import styles from './ReadingBar.module.css';

type Panel = 'outline' | 'lessons';

const PHONE = '(max-width: 960px)';

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, [query]);
  return matches;
}

interface ReadingBarProps {
  /** The lesson's outline, or null while the lesson is loading. */
  sections: readonly LessonSection[] | null;
  activeSection: string | null;
  minutes: number;
  track: Track;
  currentSlug: string;
}

/**
 * Where the right-hand outline doesn't fit (below 1241px), a slim bar under the
 * site header shows the section being read and the reading status
 * ("44% · 6 min left"). It opens the same "On this page" outline: as a popover
 * on tablets, as a bottom sheet on phones, where the sheet also holds the
 * course's lessons (with the course ring), since the sidebar isn't shown there.
 *
 * The bar is always the same height and is part of the page from the first
 * frame, so nothing moves when the lesson finishes loading or as it updates.
 */
export function ReadingBar({ sections, activeSection, minutes, track, currentSlug }: ReadingBarProps) {
  const progress = useReadingProgress();
  const status = readingStatus(progress, minutes, true);
  const phone = useMediaQuery(PHONE);
  const [open, setOpen] = useState<Panel | null>(null);
  const [position, setPosition] = useState<{ top: number; right: number } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const active = sections?.find((s) => s.id === activeSection);
  const sheet = phone;

  const close = useCallback(() => {
    // Closed right away (not after a render), so focus and scrolling go straight back to the page.
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    document.documentElement.style.removeProperty('overflow');
    setOpen(null);
  }, []);

  const show = (panel: Panel) => {
    if (!sheet) {
      const r = innerRef.current?.getBoundingClientRect();
      const bar = innerRef.current?.parentElement?.getBoundingClientRect();
      if (r && bar) setPosition({ top: Math.round(bar.bottom + 8), right: Math.max(12, Math.round(window.innerWidth - r.right)) });
    }
    setOpen(panel);
  };

  // Open the native modal dialog (focus stays inside, Esc closes, the page behind is inert).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    if (!dialog.open) dialog.showModal();
    // The page behind a bottom sheet doesn't scroll (the reserved scrollbar gutter keeps it from shifting).
    if (sheet) document.documentElement.style.overflow = 'hidden';
    const focusTarget =
      sheet && tabsRef.current
        ? tabsRef.current.querySelector<HTMLElement>('[aria-selected="true"]')
        : dialog.querySelector<HTMLElement>('a[aria-current="location"]') ?? dialog.querySelector<HTMLElement>('a, button');
    focusTarget?.focus({ preventScroll: true });
  }, [open, sheet]);

  useEffect(
    () => () => {
      document.documentElement.style.removeProperty('overflow');
    },
    [],
  );

  // Close on navigation, and when the window crosses between tablet and phone layouts.
  useEffect(() => close(), [pathname, phone, close]);

  // A popover is placed under the bar; if the window is resized, close it rather than leave it misplaced.
  useEffect(() => {
    if (!open || sheet) return;
    window.addEventListener('resize', close);
    return () => window.removeEventListener('resize', close);
  }, [open, sheet, close]);

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const next: Panel = open === 'outline' ? 'lessons' : 'outline';
    setOpen(next);
    window.requestAnimationFrame(() => tabsRef.current?.querySelector<HTMLElement>(`[data-panel="${next}"]`)?.focus());
  };

  const panel = sheet ? open : open && 'outline';

  return (
    <div className={styles.bar} data-reading-bar data-print-hide>
      <div className={styles.inner} ref={innerRef}>
        <button type="button" className={styles.lessons} aria-haspopup="dialog" onClick={() => show('lessons')}>
          <LessonsIcon />
          <span className={styles.lessonsLabel}>Lessons</span>
        </button>
        <button
          type="button"
          className={styles.outline}
          aria-haspopup="dialog"
          aria-expanded={open !== null}
          disabled={!sections || sections.length === 0}
          onClick={() => show('outline')}
        >
          <span className="visually-hidden">On this page: </span>
          <span className={styles.section}>{active?.title ?? 'On this page'}</span>
          <span className={styles.status} data-tone={status.tone}>
            {status.text}
          </span>
          <ChevronIcon />
        </button>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        data-mode={sheet ? 'sheet' : 'popover'}
        aria-label={panel === 'lessons' ? `${track.title} lessons` : 'On this page'}
        style={!sheet && position ? ({ '--pop-top': `${position.top}px`, '--pop-right': `${position.right}px` } as CSSProperties) : undefined}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          // A click on the backdrop lands on the dialog element itself.
          if (e.target === e.currentTarget) close();
        }}
      >
        {open && sheet && (
          <div className={styles.sheetHead}>
            <div className={styles.tabs} role="tablist" aria-label="Lesson navigation" ref={tabsRef}>
              {(['outline', 'lessons'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  role="tab"
                  data-panel={p}
                  className={styles.tab}
                  aria-selected={open === p}
                  tabIndex={open === p ? 0 : -1}
                  onClick={() => setOpen(p)}
                  onKeyDown={onTabKey}
                >
                  {p === 'outline' ? 'On this page' : 'Lessons'}
                </button>
              ))}
            </div>
            <button type="button" className={styles.close} onClick={close} aria-label="Close">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>
          </div>
        )}
        {panel === 'outline' && sections && (
          <div className={styles.outlinePanel} role={sheet ? 'tabpanel' : undefined}>
            <OnThisPage sections={sections} activeSection={activeSection} minutes={minutes} variant="panel" onNavigate={close} showTitle={!sheet} />
          </div>
        )}
        {panel === 'lessons' && (
          <div
            className={styles.lessonsPanel}
            role="tabpanel"
            onClickCapture={(e) => {
              // Picking a lesson closes the sheet first, so focus can move to the new lesson's title.
              const link = (e.target as Element).closest('a[href]');
              if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) close();
            }}
          >
            <CurriculumNav track={track} currentSlug={currentSlug} variant="sheet" />
          </div>
        )}
      </dialog>
    </div>
  );
}

function LessonsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M5.5 4h8M5.5 8h8M5.5 12h8" />
      <path d="M2.5 4h.01M2.5 8h.01M2.5 12h.01" strokeWidth="2" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg className={styles.chevron} width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}
