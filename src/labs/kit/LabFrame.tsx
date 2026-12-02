import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/lib/hooks';
import styles from './Lab.module.css';

/** Where a stage that is wider than the screen starts scrolled to. */
export type StageAnchor = 'start' | 'center' | 'end';

interface LabFrameProps {
  title: string;
  /** What the learner should explore, in one sentence. */
  goal: string;
  /** Longer how-to notes, folded into a short disclosure under the goal so they don't stretch the lab. */
  help?: ReactNode;
  /** The disclosure's label. */
  helpLabel?: string;
  /** The live visual (usually an SVG). */
  stage: ReactNode;
  /**
   * On narrow screens the stage scrolls sideways. This picks the part shown
   * first: the start (default), the middle or the end of the drawing.
   */
  stageAnchor?: StageAnchor;
  /**
   * What is happening right now (a `Narration`). It sits directly under the
   * stage, where the eye already is, in a slot that never gets shorter, so
   * changing messages never move the controls below.
   */
  narration?: ReactNode;
  /**
   * Lines of narration to reserve on wide screens (default 2; phones get two
   * more). Labs whose messages often run to three lines pass 3, so the
   * controls below never move when a longer message arrives.
   */
  narrationLines?: number;
  /** Sliders, toggles and buttons. */
  controls: ReactNode;
  /** Live numbers and missions shown under the controls. */
  readout?: ReactNode;
  onReset?: () => void;
}

/** Consistent layout shared by every lab. */
export function LabFrame({
  title,
  goal,
  help,
  helpLabel = 'How it works',
  stage,
  stageAnchor = 'start',
  narration,
  narrationLines = 2,
  controls,
  readout,
  onReset,
}: LabFrameProps) {
  return (
    <section className={styles.frame} aria-label={`Interactive lab: ${title}`}>
      <header className={styles.frameHeader}>
        <div>
          <span className={styles.eyebrow}>Interactive lab</span>
          <h3 className={styles.frameTitle}>{title}</h3>
          <p className={styles.goal}>{goal}</p>
          {help && (
            <details className={styles.help}>
              <summary>{helpLabel}</summary>
              <div className={styles.helpBody}>{help}</div>
            </details>
          )}
        </div>
        {onReset && (
          <button type="button" className={styles.resetButton} onClick={onReset}>
            Reset
          </button>
        )}
      </header>
      <div className={styles.body} data-narrated={narration ? true : undefined}>
        <ScrollableStage anchor={stageAnchor} label={title}>
          {stage}
        </ScrollableStage>
        {narration && (
          <div className={styles.narrationSlot} style={{ '--narration-lines': narrationLines } as CSSProperties}>
            <StableHeight>{narration}</StableHeight>
          </div>
        )}
        <div className={styles.controls}>{controls}</div>
      </div>
      {readout && <div className={styles.readout}>{readout}</div>}
    </section>
  );
}

/**
 * A box whose height only ever grows (to the tallest content seen at this
 * width), so content that gets shorter never pulls what is below it up, and
 * content that gets taller moves it at most once. Used for the narration and
 * for live logs in labs.
 */
export function StableHeight({ children, className }: { children: ReactNode; className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [minHeight, setMinHeight] = useState(0);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let width = box.clientWidth;
    const contentHeight = () => [...box.children].reduce((sum, child) => sum + child.getBoundingClientRect().height, 0);
    const observer = new ResizeObserver(() => {
      const height = Math.ceil(contentHeight());
      const widthChanged = Math.abs(box.clientWidth - width) > 1;
      width = box.clientWidth;
      // A new width re-wraps everything, so start over from the current content.
      setMinHeight((prev) => (widthChanged ? height : Math.max(prev, height)));
    });
    for (const child of box.children) observer.observe(child);
    observer.observe(box);
    // Children that come and go (a log's rows) are watched as they appear.
    const mutations = new MutationObserver(() => {
      observer.disconnect();
      for (const child of box.children) observer.observe(child);
      observer.observe(box);
    });
    mutations.observe(box, { childList: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  return (
    <div ref={boxRef} className={className ? `${styles.stableHeight} ${className}` : styles.stableHeight} style={minHeight ? { minHeight } : undefined}>
      {children}
    </div>
  );
}

/**
 * The stage scrolls sideways when the drawing is wider than the screen (small
 * phones), because shrinking it would make its text unreadable. It starts at
 * the part the lab asks for, fades the edge that has more, and a caption
 * under it (never over the drawing) says it can be swiped.
 */
function ScrollableStage({ children, anchor, label }: { children: ReactNode; anchor: StageAnchor; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState<{ left: boolean; right: boolean }>({ left: false, right: false });
  const reducedMotion = usePrefersReducedMotion();
  // Until the learner scrolls, keep showing the anchored part (also after the window is resized).
  const touched = useRef(false);

  // Before the first paint: start at the anchor and know whether the caption row is needed.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const place = () => {
      const max = el.scrollWidth - el.clientWidth;
      if (!touched.current && max > 4) el.scrollLeft = anchor === 'end' ? max : anchor === 'center' ? max / 2 : 0;
      setMore((prev) => {
        const next = { left: el.scrollLeft > 4, right: max > 4 && el.scrollLeft < max - 4 };
        return prev.left === next.left && prev.right === next.right ? prev : next;
      });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [anchor]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      setMore((prev) => {
        const next = { left: el.scrollLeft > 4, right: max > 4 && el.scrollLeft < max - 4 };
        return prev.left === next.left && prev.right === next.right ? prev : next;
      });
    };
    const onUser = () => {
      touched.current = true;
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('pointerdown', onUser, { passive: true });
    el.addEventListener('wheel', onUser, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('pointerdown', onUser);
      el.removeEventListener('wheel', onUser);
    };
  }, []);

  const scrollable = more.left || more.right;
  const scrollBy = (direction: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    touched.current = true;
    el.scrollTo({ left: direction > 0 ? el.scrollWidth : 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div className={styles.stageWrap} data-more-left={more.left} data-more-right={more.right}>
      <div
        ref={ref}
        className={styles.stage}
        // A stage that scrolls sideways can be scrolled from the keyboard too.
        {...(scrollable && { tabIndex: 0, role: 'region', 'aria-label': `${label} (scrolls sideways)` })}
      >
        {children}
      </div>
      {scrollable && (
        <div className={styles.scrollCaption}>
          <button type="button" className={styles.scrollNudge} onClick={() => scrollBy(-1)} disabled={!more.left} aria-label="Scroll to the start of the drawing">
            <span aria-hidden="true">←</span>
          </button>
          <span>Swipe sideways to see the whole lab</span>
          <button type="button" className={styles.scrollNudge} onClick={() => scrollBy(1)} disabled={!more.right} aria-label="Scroll to the end of the drawing">
            <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </div>
  );
}
