import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { usePrefersReducedMotion } from '@/lib/hooks';
import { jumpToSection } from './readingState';
import { readingStatus, useReadingProgress } from './useReadingProgress';
import type { LessonSection } from './sections';
import styles from './OnThisPage.module.css';

interface OnThisPageProps {
  sections: readonly LessonSection[];
  activeSection: string | null;
  /** The lesson's reading time, for the "about N min left" line. */
  minutes?: number;
  /** `rail`: the sticky right-hand column. `panel`: inside the reading bar's popover or sheet. */
  variant?: 'rail' | 'panel';
  /** Called after the reader picks a section or "Back to top" (the panel closes). */
  onNavigate?: () => void;
  /** Show the "On this page" title (the phone sheet already has it as its tab). */
  showTitle?: boolean;
}

/** The nearest element between `el` and the page that scrolls by itself (never the page). */
function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let node: HTMLElement | null = el.parentElement; node && node !== document.body; node = node.parentElement) {
    const overflow = getComputedStyle(node).overflowY;
    if ((overflow === 'auto' || overflow === 'scroll') && node.scrollHeight > node.clientHeight + 1) return node;
  }
  return null;
}

/**
 * Outline of the current lesson. Clicking a section scrolls to it smoothly;
 * the section being read is highlighted as the reader scrolls. It also shows
 * reading progress: the reading time or percentage read next to the title,
 * and a check beside each section already read.
 *
 * Nothing in it changes size while reading: the check has its own reserved
 * space and the active entry is marked by colour, not weight, so lines never
 * re-wrap. A long outline scrolls itself (never the page) to keep the active
 * entry in view.
 */
export function OnThisPage({ sections, activeSection, minutes, variant = 'rail', onNavigate, showTitle = true }: OnThisPageProps) {
  const reducedMotion = usePrefersReducedMotion();
  const listRef = useRef<HTMLUListElement>(null);
  const [marker, setMarker] = useState<{ top: number; height: number } | null>(null);
  const progress = useReadingProgress();
  const status = readingStatus(progress, minutes);
  const firstPosition = useRef(true);

  // Position the sliding marker over the active link, and keep that link in view in a long outline.
  // Measured again whenever the list changes size (for example when the panel it sits in opens).
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const place = () => {
      const link = activeSection ? list.querySelector<HTMLElement>(`a[href="#${CSS.escape(activeSection)}"]`) : null;
      if (!link || link.offsetHeight === 0) {
        setMarker(null);
        return;
      }
      setMarker((m) => (m && m.top === link.offsetTop && m.height === link.offsetHeight ? m : { top: link.offsetTop, height: link.offsetHeight }));
      const scroller = scrollParent(link);
      if (scroller) {
        const box = scroller.getBoundingClientRect();
        const r = link.getBoundingClientRect();
        const margin = 48;
        if (r.top < box.top + margin || r.bottom > box.bottom - margin) {
          const top = scroller.scrollTop + r.top - box.top - (box.height - r.height) / 2;
          scroller.scrollTo({ top: Math.max(0, top), behavior: firstPosition.current || reducedMotion ? 'auto' : 'smooth' });
        }
      }
      firstPosition.current = false;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(list);
    return () => observer.disconnect();
  }, [activeSection, sections, reducedMotion]);

  const jump = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    // Close a panel first, so focus and scrolling happen on the page itself.
    onNavigate?.();
    // Scrolls there, updates the address bar for sharing, moves focus, and briefly highlights the heading.
    jumpToSection(id, reducedMotion);
  };

  if (sections.length === 0) return null;

  const activeIndex = sections.findIndex((s) => s.id === activeSection);

  return (
    <nav className={styles.toc} data-variant={variant} aria-label="On this page">
      <div className={styles.head}>
        {showTitle && <span className={styles.label}>On this page</span>}
        <span className={styles.status} data-tone={status.tone}>
          {status.text}
        </span>
      </div>
      <ul ref={listRef} className={styles.list}>
        {marker && (
          <li
            className={styles.marker}
            aria-hidden="true"
            style={{ transform: `translateY(${marker.top}px)`, height: marker.height }}
          />
        )}
        {sections.map((section, index) => {
          const active = section.id === activeSection;
          const read = activeIndex >= 0 && index < activeIndex;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className={styles.link}
                data-active={active}
                data-read={read}
                aria-current={active ? 'location' : undefined}
                onClick={(e) => jump(e, section.id)}
              >
                {section.title}
                {read && <span className="visually-hidden"> (read)</span>}
              </a>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        className={styles.top}
        onClick={() => {
          onNavigate?.();
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        }}
      >
        Back to top
      </button>
    </nav>
  );
}
