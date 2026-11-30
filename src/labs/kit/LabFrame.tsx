import { useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './Lab.module.css';

interface LabFrameProps {
  title: string;
  /** What the learner should explore, in one sentence. */
  goal: string;
  /** The live visual (usually an SVG). */
  stage: ReactNode;
  /** Sliders, toggles and buttons. */
  controls: ReactNode;
  /** Live numbers, narration and missions shown under the stage. */
  readout?: ReactNode;
  onReset?: () => void;
}

/** Consistent layout shared by every lab. */
export function LabFrame({ title, goal, stage, controls, readout, onReset }: LabFrameProps) {
  return (
    <section className={styles.frame} aria-label={`Interactive lab: ${title}`}>
      <header className={styles.frameHeader}>
        <div>
          <span className={styles.eyebrow}>Interactive lab</span>
          <h3 className={styles.frameTitle}>{title}</h3>
          <p className={styles.goal}>{goal}</p>
        </div>
        {onReset && (
          <button type="button" className={styles.resetButton} onClick={onReset}>
            Reset
          </button>
        )}
      </header>
      <div className={styles.body}>
        <ScrollableStage>{stage}</ScrollableStage>
        <div className={styles.controls}>{controls}</div>
      </div>
      {readout && <div className={styles.readout}>{readout}</div>}
    </section>
  );
}

/**
 * The stage scrolls sideways when the drawing is wider than the screen (small
 * phones), because shrinking it would make its text unreadable. A fade on the
 * edge that has more, plus a one-time hint, makes that scroll obvious.
 */
function ScrollableStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState<{ left: boolean; right: boolean }>({ left: false, right: false });
  const [hinted, setHinted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setMore({ left: el.scrollLeft > 4, right: max > 4 && el.scrollLeft < max - 4 });
    };
    const onScroll = () => {
      update();
      if (el.scrollLeft > 4) setHinted(true);
    };
    update();
    el.addEventListener('scroll', onScroll, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <div className={styles.stageWrap} data-more-left={more.left} data-more-right={more.right}>
      <div ref={ref} className={styles.stage}>
        {children}
      </div>
      {more.right && !hinted && (
        <button
          type="button"
          className={styles.scrollHint}
          onClick={() => {
            const el = ref.current;
            el?.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
          }}
        >
          Swipe to see the whole lab <span aria-hidden="true">→</span>
        </button>
      )}
    </div>
  );
}
