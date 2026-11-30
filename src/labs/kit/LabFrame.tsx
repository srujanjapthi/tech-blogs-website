import type { ReactNode } from 'react';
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
        <div className={styles.stage}>{stage}</div>
        <div className={styles.controls}>{controls}</div>
      </div>
      {readout && <div className={styles.readout}>{readout}</div>}
    </section>
  );
}
