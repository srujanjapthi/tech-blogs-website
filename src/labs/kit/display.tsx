import type { ReactNode } from 'react';
import styles from './Lab.module.css';

export type StatTone = 'neutral' | 'ok' | 'warn' | 'error';

interface StatProps {
  label: string;
  value: string;
  tone?: StatTone;
  hint?: string;
}

/** A single live number, e.g. "Error rate 3.2%". */
export function Stat({ label, value, tone = 'neutral', hint }: StatProps) {
  return (
    <div className={styles.stat} data-tone={tone}>
      <span className={styles.statLabel}>{label}</span>
      <span className={styles.statValue}>{value}</span>
      {hint && <span className={styles.statHint}>{hint}</span>}
    </div>
  );
}

/** A row of stats. `columns={3}` keeps six tiles in two even rows instead of five and one. */
export function StatRow({ children, columns }: { children: ReactNode; columns?: 3 }) {
  return (
    <div className={styles.statRow} data-columns={columns}>
      {children}
    </div>
  );
}

interface MeterProps {
  /** 0..1; values above 1 render as full and red. */
  value: number;
  label?: string;
}

/** Horizontal utilisation bar that shifts colour as it fills. */
export function Meter({ value, label }: MeterProps) {
  const clamped = Math.max(0, Math.min(1, value));
  const tone = value >= 1 ? 'error' : value >= 0.8 ? 'warn' : 'ok';
  return (
    <div
      className={styles.meter}
      data-tone={tone}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      aria-label={label}
    >
      <span style={{ width: `${clamped * 100}%` }} />
    </div>
  );
}

interface SparklineProps {
  values: readonly number[];
  /** Fixed upper bound; defaults to the max of the series. */
  max?: number;
  label: string;
  /** Draw a dashed reference line at this value (e.g. an SLO). */
  threshold?: number;
}

/** Tiny line chart for a metric's recent history. */
export function Sparkline({ values, max, label, threshold }: SparklineProps) {
  const width = 200;
  const height = 44;
  const top = Math.max(max ?? 0, ...values, threshold ?? 0, 1);
  const points = values
    .map((v, i) => {
      const x = values.length > 1 ? (i / (values.length - 1)) * width : 0;
      const y = height - (Math.min(v, top) / top) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const thresholdY = threshold !== undefined ? height - (threshold / top) * (height - 4) - 2 : null;

  return (
    <figure className={styles.sparkline}>
      <figcaption>{label}</figcaption>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label={label}>
        {thresholdY !== null && <line x1={0} x2={width} y1={thresholdY} y2={thresholdY} className={styles.sparkThreshold} />}
        {values.length > 1 && <polyline points={points} className={styles.sparkLine} />}
      </svg>
    </figure>
  );
}

export interface Mission {
  id: string;
  text: string;
  done: boolean;
}

/**
 * "Things to try" — experiments that tick themselves off when the learner
 * actually makes them happen in the simulation.
 */
export function Missions({ missions }: { missions: readonly Mission[] }) {
  return (
    <div className={styles.missions}>
      <span className={styles.missionsTitle}>Things to try</span>
      <ul>
        {missions.map((m) => (
          <li key={m.id} data-done={m.done}>
            <span className={styles.missionCheck} aria-hidden="true">
              {m.done && (
                <svg viewBox="0 0 16 16" width="12" height="12">
                  <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
            <span>
              {m.text}
              <span className="visually-hidden">{m.done ? ' (done)' : ''}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One-line explanation of what is happening right now, updated live. */
export function Narration({ children, tone = 'neutral' }: { children: ReactNode; tone?: StatTone }) {
  return (
    <p className={styles.narration} data-tone={tone} aria-live="polite">
      {children}
    </p>
  );
}
