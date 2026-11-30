import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { prefetchProps } from '@/content/prefetch';
import { lessonKey, lessonPath } from '@/content/registry';
import type { Track } from '@/content/types';
import { useProgress } from '@/features/progress/progressStore';
import styles from './CurriculumNav.module.css';

interface CurriculumNavProps {
  track: Track;
  currentSlug: string;
}

/**
 * Sidebar listing every module and lesson, numbered in order.
 * Collapses into a toggle on small screens.
 */
export function CurriculumNav({ track, currentSlug }: CurriculumNavProps) {
  const progress = useProgress();
  const location = useLocation();
  const currentModule = track.modules.find((m) => m.lessons.some((l) => l.slug === currentSlug))?.id;
  const [openModules, setOpenModules] = useState<ReadonlySet<string>>(() => new Set(currentModule ? [currentModule] : []));
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentRef = useRef<HTMLAnchorElement>(null);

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

  return (
    <aside className={styles.sidebar} data-open={mobileOpen}>
      <button type="button" className={styles.mobileToggle} aria-expanded={mobileOpen} onClick={() => setMobileOpen((o) => !o)}>
        {mobileOpen ? 'Hide curriculum' : 'Show curriculum'}
      </button>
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
                        <Link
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
    </aside>
  );
}
