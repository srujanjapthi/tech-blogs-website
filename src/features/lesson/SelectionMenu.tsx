import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { popoverContainer } from '@/lib/hooks';
import { openSearch } from '@/features/search/openSearch';
import { buildPassageUrl } from './textHighlight';
import styles from './SelectionMenu.module.css';

interface Position {
  top: number;
  left: number;
  /** Shown below the selection when there's no room above it. */
  below: boolean;
}

const MENU_OFFSET = 10;
const HEADER_CLEARANCE = 72;
const MIN_CHARS = 2;

/**
 * A small toolbar that appears above text the learner selects inside a
 * lesson: copy it, search the course for it, or copy a link that opens the
 * lesson scrolled to and highlighting exactly that passage.
 * It waits until the selection is finished (mouse or keyboard), follows the
 * selection while scrolling, and disappears when the selection is cleared.
 */
export function SelectionMenu({ containerRef }: { containerRef: RefObject<HTMLElement | null> }) {
  const [position, setPosition] = useState<Position | null>(null);
  const [copied, setCopied] = useState<'text' | 'link' | null>(null);
  // While the page scrolls the menu tracks the text instantly; it only glides when the selection changes.
  const [tracking, setTracking] = useState(false);
  const textRef = useRef('');
  const rangeRef = useRef<Range | null>(null);
  const selectingRef = useRef(false);

  const hide = useCallback(() => {
    setPosition(null);
    setCopied(null);
    rangeRef.current = null;
  }, []);

  const place = useCallback((range: Range) => {
    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return null;
    const below = rect.top < HEADER_CLEARANCE + 44;
    const left = Math.min(Math.max(rect.left + rect.width / 2, 120), window.innerWidth - 120);
    return { top: below ? rect.bottom + MENU_OFFSET : rect.top - MENU_OFFSET, left, below };
  }, []);

  /** Reads the current selection and shows the menu if it's lesson text. */
  const evaluate = useCallback(() => {
    const container = containerRef.current;
    const selection = window.getSelection();
    if (!container || !selection || selection.isCollapsed || selection.rangeCount === 0) {
      hide();
      return;
    }
    const range = selection.getRangeAt(0);
    const text = selection.toString().replace(/\s+/g, ' ').trim();
    if (text.length < MIN_CHARS || !container.contains(range.commonAncestorContainer)) {
      hide();
      return;
    }
    textRef.current = text;
    rangeRef.current = range.cloneRange();
    setCopied(null);
    setPosition(place(range));
  }, [containerRef, hide, place]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onPointerDown = () => {
      selectingRef.current = true;
    };
    // Show only once the drag ends, so the menu doesn't flicker while selecting.
    let showTimer = 0;
    const onPointerUp = () => {
      selectingRef.current = false;
      window.clearTimeout(showTimer);
      window.clearTimeout(trackTimer);
      showTimer = window.setTimeout(evaluate, 120);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.shiftKey || e.key === 'Shift' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a')) evaluate();
    };
    const onSelectionChange = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) hide();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide();
    };
    // Keep the menu attached to the selection while the page scrolls.
    let frame = 0;
    let trackTimer = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!rangeRef.current) return;
        setTracking(true);
        setPosition(place(rangeRef.current));
        window.clearTimeout(trackTimer);
        trackTimer = window.setTimeout(() => setTracking(false), 160);
      });
    };

    container.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('pointerup', onPointerUp);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('selectionchange', onSelectionChange);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(showTimer);
      container.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('selectionchange', onSelectionChange);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [containerRef, evaluate, hide, place]);

  const copy = async (value: string, kind: 'text' | 'link') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      window.setTimeout(() => setCopied((c) => (c === kind ? null : c)), 1400);
    } catch {
      /* Clipboard blocked (e.g. insecure context): the browser's own copy still works. */
    }
  };

  /** Copies a short link that opens the lesson at exactly the selected passage. */
  const copyPassageLink = () => {
    const container = containerRef.current;
    const range = rangeRef.current;
    const url = container && range ? buildPassageUrl(container, range) : null;
    void copy(url ?? `${window.location.origin}${window.location.pathname}`, 'link');
  };

  const search = () => {
    const query = textRef.current.split(' ').slice(0, 8).join(' ');
    window.getSelection()?.removeAllRanges();
    hide();
    openSearch(query);
  };

  if (!position) return null;

  return createPortal(
    <div
      className={styles.menu}
      data-below={position.below}
      data-tracking={tracking}
      style={{ top: position.top, left: position.left }}
      role="toolbar"
      aria-label="Selected text actions"
      // Keep the text selected when a button is pressed.
      onMouseDown={(e) => e.preventDefault()}
    >
      <button type="button" className={styles.action} onClick={() => copy(textRef.current, 'text')}>
        {copied === 'text' ? <CheckIcon /> : <CopyIcon />}
        {copied === 'text' ? 'Copied' : 'Copy'}
      </button>
      <span className={styles.divider} aria-hidden="true" />
      <button type="button" className={styles.action} onClick={search}>
        <SearchIcon />
        Search course
      </button>
      <span className={styles.divider} aria-hidden="true" />
      <button type="button" className={styles.action} onClick={() => copyPassageLink()}>
        {copied === 'link' ? <CheckIcon /> : <LinkIcon />}
        {copied === 'link' ? 'Link copied' : 'Copy link'}
      </button>
    </div>,
    popoverContainer(),
  );
}

function CopyIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
      <path d="M10.5 5.5V3.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L20 20" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M6.5 9.5l3-3" />
      <path d="M7 4.5l1-1a3 3 0 0 1 4.2 4.2l-1 1" />
      <path d="M9 11.5l-1 1a3 3 0 0 1-4.2-4.2l1-1" />
    </svg>
  );
}
