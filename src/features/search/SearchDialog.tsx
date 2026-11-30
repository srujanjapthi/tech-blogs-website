import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router';
import { OPEN_SEARCH_EVENT } from './openSearch';
import { SEARCH_INDEX, searchLessons } from './searchIndex';
import styles from './Search.module.css';

/** Length of the close animation; keep in sync with `dialog-out` in Search.module.css. */
const CLOSE_MS = 170;

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/**
 * Header search button plus a modal lesson finder.
 * Opens with the button, Ctrl/Cmd+K, or "/" (when not typing in a field).
 */
export function Search() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const navigate = useNavigate();
  const listId = useId();
  const results = useMemo(() => searchLessons(query), [query]);

  const open = (initialQuery = '') => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    setQuery(initialQuery.slice(0, 80));
    setSelected(0);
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
        open();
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

  const onInputKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      const hit = results[selected];
      if (hit) go(hit.href);
    }
  };

  return (
    <>
      <button type="button" className={styles.trigger} onClick={() => open()} aria-label="Search lessons">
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
              placeholder={`Search ${SEARCH_INDEX.length} lessons, e.g. cache, raft, oauth`}
              value={query}
              maxLength={80}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelected(0);
              }}
              onKeyDown={onInputKey}
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={results[selected] ? `${listId}-${selected}` : undefined}
              autoComplete="off"
              spellCheck={false}
            />
            <kbd className={styles.kbd}>Esc</kbd>
          </div>

          {results.length > 0 ? (
            <ul id={listId} className={styles.results} role="listbox" aria-label="Matching lessons">
              {results.map((r, i) => (
                <li
                  key={r.href}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === selected}
                  className={styles.result}
                  data-selected={i === selected}
                  onMouseEnter={() => setSelected(i)}
                  onClick={() => go(r.href)}
                >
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
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>No lessons match “{query}”.</p>
          )}
          <p className={styles.footer}>
            <kbd className={styles.kbd}>↑</kbd> <kbd className={styles.kbd}>↓</kbd> to move · <kbd className={styles.kbd}>Enter</kbd> to open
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
