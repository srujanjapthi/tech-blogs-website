import { Fragment, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { TRACKS, flattenLessons, getTrack, lessonPath, trackPath } from '@/content/registry';
import { useProgress } from '@/features/progress/progressStore';
import { OPEN_SEARCH_EVENT } from './openSearch';
import type { SearchOutcome } from './searchIndex';
import styles from './Search.module.css';

/** Length of the close animation; keep in sync with `dialog-out` in Search.module.css. */
const CLOSE_MS = 170;
/** Results shown at once; the rest are counted below the list. */
const LIMIT = 8;

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

type SearchModule = typeof import('./searchIndex');
let searchModule: SearchModule | null = null;
let searchRequest: Promise<SearchModule> | null = null;

/**
 * Loads the search index and its data (about 110 KB) the first time it is
 * needed: when the search button is hovered or focused, or search opens.
 * Keeping it out of the main bundle makes every page load lighter.
 */
function loadSearch(): Promise<SearchModule> {
  searchRequest ??= import('./searchIndex').then(
    (module) => (searchModule = module),
    (error: unknown) => {
      // Let the next open try again (for example after a dropped connection).
      searchRequest = null;
      throw error;
    },
  );
  return searchRequest;
}

function preloadSearch() {
  loadSearch().catch(() => {});
}

/** The four course pages, offered when the box is empty and when nothing matches. */
const COURSES = TRACKS.map((track) => ({
  href: trackPath(track.id),
  title: track.title,
  lessons: flattenLessons(track).length,
  tagline: track.tagline,
}));

/** The lesson the learner opened last ("track/slug"), with its place in the course. */
function resumeTarget(key: string | null) {
  if (!key) return null;
  const [trackId, slug] = key.split('/');
  const track = getTrack(trackId);
  if (!track || !slug) return null;
  for (const [mi, module] of track.modules.entries()) {
    const li = module.lessons.findIndex((lesson) => lesson.slug === slug);
    const lesson = module.lessons[li];
    if (lesson) {
      return {
        href: lessonPath(track.id, slug),
        courseTitle: track.title,
        number: `${mi + 1}.${li + 1}`,
        title: lesson.title,
        moduleTitle: module.title,
        summary: lesson.summary,
      };
    }
  }
  return null;
}

type Mode = 'start' | 'loading' | 'failed' | 'results' | 'none';

/**
 * Header search button plus a modal lesson finder.
 * Opens with the button, Ctrl/Cmd+K (which also closes it), or "/" (when not typing in a field).
 */
export function Search() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLParagraphElement>(null);
  /** Set by arrow keys, so only keyboard moves scroll the list (never the mouse). */
  const scrollToSelection = useRef(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [engine, setEngine] = useState<SearchModule | null>(() => searchModule);
  const [loadFailed, setLoadFailed] = useState(false);
  const navigate = useNavigate();
  const listId = useId();
  const { lastVisited } = useProgress();

  const trimmed = query.trim();
  const outcome: SearchOutcome | null = useMemo(() => (engine && trimmed ? engine.search(trimmed, LIMIT) : null), [engine, trimmed]);
  const resume = useMemo(() => resumeTarget(lastVisited), [lastVisited]);

  const mode: Mode = !trimmed ? 'start' : outcome ? (outcome.results.length > 0 ? 'results' : 'none') : loadFailed ? 'failed' : 'loading';
  /** Where each option in the list leads, in order; arrow keys move through these. */
  const options: string[] =
    mode === 'start'
      ? [...(resume ? [resume.href] : []), ...COURSES.map((c) => c.href)]
      : mode === 'results'
        ? outcome!.results.map((r) => r.href)
        : [];
  const active = Math.min(selected, options.length - 1);
  const more = outcome ? outcome.total - outcome.results.length : 0;

  const open = (initialQuery = '') => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    setQuery(initialQuery.slice(0, 80));
    setSelected(0);
    setLoadFailed(false);
    loadSearch().then(setEngine, () => setLoadFailed(true));
    dialog.showModal();
    inputRef.current?.focus();
    // Select any pre-filled text once it has rendered, so typing replaces it.
    requestAnimationFrame(() => inputRef.current?.select());
  };

  /** Plays the exit animation, then closes. Instant when the user prefers reduced motion. */
  const close = () => {
    const dialog = dialogRef.current;
    if (!dialog?.open || dialog.dataset.closing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dialog.close();
      return;
    }
    dialog.dataset.closing = '';
    window.setTimeout(() => {
      delete dialog.dataset.closing;
      dialog.close();
    }, CLOSE_MS);
  };

  const go = (path: string) => {
    close();
    navigate(path, { viewTransition: true });
  };

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (dialogRef.current?.open) close();
        else open();
      } else if (e.key === '/' && !typing) {
        e.preventDefault();
        open();
      }
    };
    const onOpenRequest = (e: Event) => open(String((e as CustomEvent<string>).detail ?? ''));
    window.addEventListener('keydown', onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, onOpenRequest);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpenRequest);
    };
  }, []);

  // New results start at the top.
  useLayoutEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [trimmed, engine]);

  // Keep the highlighted row in view as the arrow keys move it. On the last row, also reveal the
  // "more results" line under it.
  useEffect(() => {
    if (!scrollToSelection.current) return;
    scrollToSelection.current = false;
    const row = document.getElementById(`${listId}-${active}`);
    const target = active === options.length - 1 && moreRef.current ? moreRef.current : row;
    target?.scrollIntoView({ block: 'nearest' });
  }, [active, listId, options.length]);

  const onInputKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (options.length === 0) return;
      scrollToSelection.current = true;
      setSelected(e.key === 'ArrowDown' ? Math.min(active + 1, options.length - 1) : Math.max(active - 1, 0));
    } else if (e.key === 'Enter') {
      const href = options[active];
      if (href) go(href);
    }
  };

  /** One selectable row. `index` is its place in `options`. */
  const row = (index: number, content: ReactNode, plain = false) => (
    <li
      key={options[index]}
      id={`${listId}-${index}`}
      role="option"
      aria-selected={index === active}
      className={plain ? `${styles.result} ${styles.resultPlain}` : styles.result}
      data-selected={index === active}
      // Pointer movement, not mouseenter: rows scrolling under a resting mouse must not steal the highlight.
      onPointerMove={(e) => {
        if (e.pointerType === 'mouse') setSelected(index);
      }}
      onClick={() => go(options[index]!)}
    >
      {content}
    </li>
  );

  const status =
    mode === 'results'
      ? `${outcome!.total} ${outcome!.total === 1 ? 'result' : 'results'}${outcome!.correctedQuery ? ` for ${outcome!.correctedQuery}` : ''}`
      : mode === 'none'
        ? 'No results'
        : '';

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => open()}
        onPointerEnter={preloadSearch}
        onFocus={preloadSearch}
        aria-label="Search lessons"
      >
        <SearchIcon />
        <span className={styles.triggerText}>Search lessons</span>
        <kbd className={styles.kbd}>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-label="Search lessons"
        onCancel={(e) => {
          // Esc: animate out instead of disappearing instantly.
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          // Clicking the backdrop (the dialog element itself) closes it.
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className={styles.panel}>
          <div className={styles.inputRow}>
            <SearchIcon />
            <input
              ref={inputRef}
              className={styles.input}
              type="search"
              placeholder="Search lessons"
              value={query}
              maxLength={80}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelected(0);
              }}
              onKeyDown={onInputKey}
              role="combobox"
              aria-expanded={options.length > 0}
              aria-controls={options.length > 0 ? listId : undefined}
              aria-activedescendant={options.length > 0 ? `${listId}-${active}` : undefined}
              autoComplete="off"
              spellCheck={false}
            />
            <kbd className={`${styles.kbd} ${styles.escKey}`}>Esc</kbd>
            <button type="button" className={styles.cancel} onClick={close}>
              Cancel
            </button>
          </div>

          <div className={styles.body}>
            {mode === 'start' && (
              <div ref={scrollRef} className={styles.scroll}>
                <ul id={listId} className={styles.results} role="listbox" aria-label="Suggestions">
                  {resume &&
                    row(
                      0,
                      <span className={styles.resultText}>
                        <span className={styles.resultTitle}>
                          <span className={styles.resumeLabel}>Continue:</span> {resume.courseTitle} · {resume.number} {resume.title}
                        </span>
                        <span className={styles.resultMeta}>
                          {resume.moduleTitle} · {resume.summary}
                        </span>
                      </span>,
                      true,
                    )}
                  <li role="presentation" aria-hidden="true" className={styles.groupLabel}>
                    Courses
                  </li>
                  {COURSES.map((course, i) =>
                    row(
                      (resume ? 1 : 0) + i,
                      <span className={styles.resultText}>
                        <span className={styles.resultTitle}>{course.title}</span>
                        <span className={styles.resultMeta}>
                          {course.lessons} lessons · {course.tagline}
                        </span>
                      </span>,
                      true,
                    ),
                  )}
                </ul>
              </div>
            )}

            {mode === 'results' && (
              <div ref={scrollRef} className={styles.scroll}>
                {outcome!.correctedQuery && (
                  <p className={styles.note}>
                    Showing results for <span className={styles.noteQuery}>{outcome!.correctedQuery}</span>
                  </p>
                )}
                <ul id={listId} className={styles.results} role="listbox" aria-label="Matching lessons">
                  {outcome!.results.map((r, i) =>
                    row(
                      i,
                      <>
                        <span className={styles.resultNumber}>{r.number}</span>
                        <span className={styles.resultText}>
                          <span className={styles.resultTitle}>{r.title}</span>
                          <span className={styles.resultMeta}>
                            {r.section ? (
                              <>
                                <span className={styles.resultSection}>{r.section}</span> · {r.courseTitle} · {r.moduleTitle}
                              </>
                            ) : (
                              <>
                                {r.courseTitle} · {r.moduleTitle} · {r.summary}
                              </>
                            )}
                          </span>
                        </span>
                      </>,
                    ),
                  )}
                </ul>
                {more > 0 && (
                  <p ref={moreRef} className={styles.more}>
                    {more} more {more === 1 ? 'result' : 'results'}: keep typing to narrow
                  </p>
                )}
              </div>
            )}

            {mode === 'none' && (
              <div className={styles.message}>
                <p className={styles.messageText}>No lessons match “{trimmed}”. Try a broader word.</p>
                <p className={styles.courseLinks}>
                  {COURSES.map((course, i) => (
                    <Fragment key={course.href}>
                      {i > 0 && ' '}
                      <Link to={course.href} viewTransition onClick={close}>
                        {course.title}
                      </Link>
                    </Fragment>
                  ))}
                </p>
              </div>
            )}

            {mode === 'loading' && (
              <div className={styles.message}>
                <p className={styles.loading}>Loading lessons…</p>
              </div>
            )}

            {mode === 'failed' && (
              <div className={styles.message}>
                <p className={styles.messageText}>Search couldn’t load. Check your connection, then close and reopen it.</p>
              </div>
            )}

            {mode !== 'none' && mode !== 'failed' && (
              <p className={styles.footer}>
                <kbd className={styles.kbd}>↑</kbd> <kbd className={styles.kbd}>↓</kbd> to move · <kbd className={styles.kbd}>Enter</kbd> to open
              </p>
            )}
          </div>
          <p className="visually-hidden" aria-live="polite">
            {status}
          </p>
        </div>
      </dialog>
    </>
  );
}

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L20 20" />
    </svg>
  );
}
