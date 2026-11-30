import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { usePrefersReducedMotion } from '@/lib/hooks';
import type { LessonSection } from './sections';
import styles from './OnThisPage.module.css';

interface OnThisPageProps {
  sections: readonly LessonSection[];
  activeSection: string | null;
}

/**
 * Right-hand outline of the current lesson. Clicking a section scrolls to it
 * smoothly; the section being read is highlighted as the reader scrolls.
 */
export function OnThisPage({ sections, activeSection }: OnThisPageProps) {
  const reducedMotion = usePrefersReducedMotion();
  const listRef = useRef<HTMLUListElement>(null);
  const [marker, setMarker] = useState<{ top: number; height: number } | null>(null);

  // Position the sliding marker over the active link.
  useLayoutEffect(() => {
    const list = listRef.current;
    const link = activeSection ? list?.querySelector<HTMLElement>(`a[href="#${CSS.escape(activeSection)}"]`) : null;
    setMarker(link ? { top: link.offsetTop, height: link.offsetHeight } : null);
  }, [activeSection, sections]);

  const jump = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    // Update the address bar so the section can be shared, without adding history entries.
    window.history.replaceState(window.history.state, '', `#${id}`);
    // Move keyboard focus to the section for screen reader and keyboard users.
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };

  if (sections.length === 0) return null;

  return (
    <nav className={styles.toc} aria-label="On this page">
      <span className={styles.label}>On this page</span>
      <ul ref={listRef} className={styles.list}>
        {marker && (
          <li
            className={styles.marker}
            aria-hidden="true"
            style={{ transform: `translateY(${marker.top}px)`, height: marker.height }}
          />
        )}
        {sections.map((section) => {
          const active = section.id === activeSection;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className={styles.link}
                data-active={active}
                aria-current={active ? 'location' : undefined}
                onClick={(e) => jump(e, section.id)}
              >
                {section.title}
              </a>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        className={styles.top}
        onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}
      >
        Back to top
      </button>
    </nav>
  );
}
