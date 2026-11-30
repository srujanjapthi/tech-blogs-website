import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { popoverContainer } from '@/lib/hooks';
import { Link } from 'react-router';
import { lessonKey, lessonPath } from '@/content/registry';
import { prefetchLesson } from '@/content/prefetch';
import { LevelTag } from '@/components/LevelTag';
import { useProgress } from '@/features/progress/progressStore';
import { formatInline } from '@/lib/inline';
import { lessonRefFromPath, type LessonRef } from './lessonGraph';
import styles from './LessonPreview.module.css';

/** Hover this long before the preview opens, so passing the mouse over a link does nothing. */
const OPEN_DELAY_MS = 320;
/** Grace period for moving the mouse from the link into the card. */
const CLOSE_DELAY_MS = 160;
const CARD_WIDTH = 340;
const GAP = 10;
/** Minimum distance between the card and the window edges. */
const EDGE = 8;
/** How many of the lesson's "remember this" points to show. */
const POINTS = 2;

const pointsCache = new Map<string, string[]>();

/**
 * A link to another lesson that shows a small preview card on hover or
 * keyboard focus: where the lesson sits, what it covers, and the first
 * points it asks you to remember. On touch screens it is a plain link.
 */
export function LessonPreviewLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const ref = lessonRefFromPath(href);
  const anchorRef = useRef<HTMLAnchorElement>(null);
  const [open, setOpen] = useState(false);
  const timer = useRef(0);
  const cardId = useId();

  const schedule = useCallback((next: boolean, delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(next), delay);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onScroll = () => setOpen(false);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    };
  }, [open]);

  if (!ref) {
    return (
      <Link viewTransition to={href} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <>
      <Link
        ref={anchorRef}
        viewTransition
        to={href}
        className={className}
        aria-describedby={open ? cardId : undefined}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse') return;
          prefetchLesson(ref.lesson);
          schedule(true, OPEN_DELAY_MS);
        }}
        onPointerLeave={(e) => e.pointerType === 'mouse' && schedule(false, CLOSE_DELAY_MS)}
        onFocus={(e) => {
          if (!e.currentTarget.matches(':focus-visible')) return;
          prefetchLesson(ref.lesson);
          schedule(true, 0);
        }}
        onBlur={() => schedule(false, 0)}
        onClick={() => setOpen(false)}
      >
        {children}
      </Link>
      {open &&
        anchorRef.current &&
        createPortal(
          <PreviewCard
            id={cardId}
            lessonRef={ref}
            anchor={anchorRef.current}
            onEnter={() => schedule(true, 0)}
            onLeave={() => schedule(false, CLOSE_DELAY_MS)}
          />,
          popoverContainer(),
        )}
    </>
  );
}

function PreviewCard({
  id,
  lessonRef,
  anchor,
  onEnter,
  onLeave,
}: {
  id: string;
  lessonRef: LessonRef;
  anchor: HTMLElement;
  onEnter: () => void;
  onLeave: () => void;
}) {
  const { track, module, lesson, index } = lessonRef;
  const key = lessonKey(track.id, lesson.slug);
  const progress = useProgress();
  const cardRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number; placement: 'above' | 'below' } | null>(null);
  const [points, setPoints] = useState<string[] | null>(pointsCache.get(key) ?? null);

  // The lesson's own "remember this" points load with its code, which hovering has already started fetching.
  useEffect(() => {
    if (points) return;
    let live = true;
    lesson
      .load()
      .then(({ default: content }) => {
        const first = content.takeaways.slice(0, POINTS);
        pointsCache.set(key, first);
        if (live) setPoints(first);
      })
      .catch(() => live && setPoints([]));
    return () => {
      live = false;
    };
  }, [key, lesson, points]);

  // Place the card on the side of the link with more room, and always fully inside the window.
  useLayoutEffect(() => {
    const place = () => {
      const card = cardRef.current;
      if (!card) return;
      const rect = anchor.getClientRects()[0] ?? anchor.getBoundingClientRect();
      const viewportW = document.documentElement.clientWidth;
      const viewportH = window.innerHeight;
      const height = Math.min(card.offsetHeight, viewportH - 2 * EDGE);
      const spaceAbove = rect.top - GAP - EDGE;
      const spaceBelow = viewportH - rect.bottom - GAP - EDGE;
      const placement = spaceAbove >= height || spaceAbove > spaceBelow ? 'above' : 'below';
      const wanted = placement === 'above' ? rect.top - GAP - height : rect.bottom + GAP;
      const top = Math.min(Math.max(wanted, EDGE), viewportH - height - EDGE);
      const width = Math.min(CARD_WIDTH, viewportW - 2 * EDGE);
      const left = Math.min(Math.max(rect.left + rect.width / 2 - width / 2, EDGE), viewportW - width - EDGE);
      setPosition({ top, left, placement });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [anchor, points]);

  const status = progress.completed.includes(key) ? 'You finished this lesson' : progress.lastVisited === key ? 'You opened this lesson last' : null;

  return (
    <div
      ref={cardRef}
      id={id}
      role="tooltip"
      className={styles.card}
      data-placement={position?.placement ?? 'above'}
      data-ready={position !== null}
      style={position ? { top: position.top, left: position.left } : { top: -9999, left: -9999 }}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
    >
      <p className={styles.where}>
        {track.title} <span aria-hidden="true">·</span> {module.title} <span aria-hidden="true">·</span> Lesson {index + 1}
      </p>
      <p className={styles.title}>{lesson.title}</p>
      <p className={styles.summary}>{lesson.summary}</p>
      <div className={styles.points}>
        <p className={styles.pointsLabel}>Remember</p>
        {points === null ? (
          <>
            <span className={styles.skeleton} />
            <span className={styles.skeleton} data-short />
          </>
        ) : (
          <ul>
            {points.map((p, i) => (
              <li key={i}>{formatInline(p, null)}</li>
            ))}
          </ul>
        )}
      </div>
      <div className={styles.footer}>
        <p className={styles.meta}>
          <LevelTag level={lesson.level} />
          <span>{lesson.minutes} min</span>
          {status && <span className={styles.status}>{status}</span>}
        </p>
        <Link viewTransition to={lessonPath(track.id, lesson.slug)} className={styles.open} tabIndex={-1}>
          Open lesson <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
