import type { ReactNode } from 'react';
import styles from './ConceptArt.module.css';

/**
 * Small line drawings of core concepts for the home page, drawn in the same
 * visual language as the lesson diagrams (boxes, arrows, one amber signal).
 * Decorative only: each one sits next to a title that says what it shows.
 */
export type ConceptArtName =
  | 'load-balancing'
  | 'caching'
  | 'image-layers'
  | 'build-cache'
  | 'self-healing'
  | 'rolling-update'
  | 'strategy'
  | 'observer';

export function ConceptArt({ name }: { name: ConceptArtName }) {
  return (
    <svg className={styles.art} viewBox="0 0 200 110" aria-hidden="true">
      {ART[name]}
    </svg>
  );
}

const box = (x: number, y: number, w = 36, h = 20, className = styles.line) => (
  <rect x={x} y={y} width={w} height={h} rx="4" className={className} />
);

const pod = (x: number, y: number, className = styles.pod) => <rect x={x} y={y} width="18" height="18" rx="3" className={className} />;

const ART: Record<ConceptArtName, ReactNode> = {
  // One class plugged into whichever of three interchangeable strategies is chosen.
  strategy: (
    <>
      {box(12, 40, 58, 30)}
      <path d="M24 55h20" className={styles.faint} />
      {box(134, 10, 52, 22, styles.faint)}
      {box(134, 44, 52, 22, styles.signalLine)}
      {box(134, 78, 52, 22, styles.faint)}
      <path d="M70 55h60" className={styles.line} />
      <path d="M126 51l4 4-4 4" className={styles.line} />
      <path d="M104 55l26-34M104 55l26 34" className={styles.dashed} />
      <circle cx="90" cy="55" r="3" className={styles.signal} />
    </>
  ),
  // One subject telling every subscriber about a change.
  observer: (
    <>
      {box(14, 42, 52, 26, styles.signalLine)}
      {box(146, 10)}
      {box(146, 45)}
      {box(146, 80)}
      <path d="M66 50l76-30M66 55h76M66 60l76 30" className={styles.dashed} />
      <circle cx="104" cy="35" r="2.5" className={styles.signal} />
      <circle cx="104" cy="55" r="2.5" className={styles.signal} />
      <circle cx="104" cy="75" r="2.5" className={styles.signal} />
    </>
  ),
  'load-balancing': (
    <>
      {box(8, 45)}
      {box(82, 45, 36, 20, styles.signalLine)}
      {box(156, 12)}
      {box(156, 45)}
      {box(156, 78)}
      <path d="M44 55h34M118 52l36-28M118 55h36M118 58l36 28" className={styles.line} />
      <path d="M74 51l4 4-4 4" className={styles.line} />
      <circle cx="137" cy="38" r="3" className={styles.signal} />
    </>
  ),
  caching: (
    <>
      {box(14, 45, 44, 20)}
      {box(128, 14, 52, 22, styles.signalLine)}
      {box(128, 74, 52, 22)}
      <path d="M58 50l66-22" className={styles.line} />
      <path d="M58 60l66 22" className={styles.dashed} />
      <circle cx="96" cy="39" r="3" className={styles.signal} />
      <path d="M140 25h28M140 85h28" className={styles.faint} />
    </>
  ),
  'image-layers': (
    <>
      <path d="M100 12 158 30 100 48 42 30Z" className={styles.signalDashed} />
      <path d="M42 46l58 18 58-18" className={styles.line} />
      <path d="M42 62l58 18 58-18" className={styles.line} />
      <path d="M42 78l58 18 58-18" className={styles.line} />
      <circle cx="100" cy="30" r="3" className={styles.signal} />
    </>
  ),
  'build-cache': (
    <>
      {[16, 34, 52, 70, 88].map((y, i) => (
        <g key={y}>
          <rect x="34" y={y - 6} width="12" height="12" rx="2" className={i < 3 ? styles.fill : i === 3 ? styles.signal : styles.signalLine} />
          <path d={`M56 ${y}h${[96, 72, 104, 64, 84][i]}`} className={i < 3 ? styles.faint : styles.line} />
        </g>
      ))}
      <path d="M37 16l2.5 2.5 4-5M37 34l2.5 2.5 4-5M37 52l2.5 2.5 4-5" className={styles.check} />
    </>
  ),
  'self-healing': (
    <>
      <rect x="20" y="14" width="160" height="82" rx="6" className={styles.line} />
      {pod(40, 46)}
      {pod(72, 46)}
      {pod(104, 46, styles.podGone)}
      <path d="M107 49l12 12M119 49l-12 12" className={styles.line} />
      <path d="M128 55h16" className={styles.line} />
      <path d="M140 51l4 4-4 4" className={styles.line} />
      {pod(150, 46, styles.signal)}
    </>
  ),
  'rolling-update': (
    <>
      {pod(36, 26, styles.signal)}
      {pod(68, 26, styles.signal)}
      {pod(100, 26)}
      {pod(132, 26)}
      <path d="M36 64h114" className={styles.faint} />
      <path d="M36 64h56" className={styles.signalLine} />
      <circle cx="92" cy="64" r="3.5" className={styles.signal} />
      <path d="M36 82h18M68 82h18" className={styles.signalLine} />
      <path d="M100 82h18M132 82h18" className={styles.line} />
    </>
  ),
};

/** Icons for the "How you learn here" principles. */
export function PrincipleIcon({ name }: { name: 'step' | 'lab' | 'explain' }) {
  return (
    <svg className={styles.principle} viewBox="0 0 48 32" aria-hidden="true">
      {name === 'step' && (
        <>
          <circle cx="8" cy="16" r="3" className={styles.fill} />
          <rect x="15" y="13" width="14" height="6" rx="3" className={styles.signal} />
          <circle cx="36" cy="16" r="3" className={styles.fill} />
          <path d="M42 12l4 4-4 4" className={styles.line} />
        </>
      )}
      {name === 'lab' && (
        <>
          <path d="M4 22h40" className={styles.line} />
          <path d="M4 22h24" className={styles.signalLine} />
          <circle cx="28" cy="22" r="4" className={styles.signal} />
          <path d="M8 12h6M18 8h6M28 12h6" className={styles.faint} />
        </>
      )}
      {name === 'explain' && (
        <>
          <path d="M6 6h36a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H18l-7 5v-5H6a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3Z" className={styles.line} />
          <path d="M11 13h20" className={styles.signalLine} />
          <path d="M11 18h14" className={styles.faint} />
        </>
      )}
    </svg>
  );
}
