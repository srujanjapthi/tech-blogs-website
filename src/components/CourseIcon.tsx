import styles from './CourseIcon.module.css';

/**
 * A small line drawing that represents a course: boxes talking to each other
 * for System Design, two class boxes for Low-Level Design, stacked image layers for Docker, nodes holding Pods for
 * Kubernetes, and a generic stack of pages for any course without its own.
 * Decorative only. To give a new course its own drawing, add a case below and
 * set the course's `icon` to that name.
 */
export function CourseIcon({ icon, size = 'md' }: { icon: string; size?: 'sm' | 'md' }) {
  return (
    <svg className={styles.icon} data-size={size} viewBox="0 0 96 56" aria-hidden="true">
      <Drawing icon={icon} />
    </svg>
  );
}

function Drawing({ icon }: { icon: string }) {
  switch (icon) {
    case 'system-design':
      return (
        <>
          <rect x="4" y="20" width="22" height="16" rx="3" className={styles.line} />
          <rect x="37" y="20" width="22" height="16" rx="3" className={styles.line} />
          <rect x="70" y="6" width="22" height="16" rx="3" className={styles.line} />
          <rect x="70" y="34" width="22" height="16" rx="3" className={styles.line} />
          <path d="M26 28h11M59 25l11-8M59 31l11 8" className={styles.line} />
          <circle cx="31.5" cy="28" r="2.5" className={styles.signal} />
        </>
      );
    case 'lld':
      return (
        <>
          {/* Two UML class boxes joined by an inheritance arrow. */}
          <rect x="6" y="8" width="32" height="40" rx="3" className={styles.line} />
          <path d="M6 20h32M6 34h32" className={styles.line} />
          <rect x="58" y="8" width="32" height="40" rx="3" className={styles.line} />
          <path d="M58 20h32M58 34h32" className={styles.line} />
          <path d="M38 28h10" className={styles.line} />
          <path d="M48 23.5 56.5 28 48 32.5Z" className={styles.signalLine} />
        </>
      );
    case 'docker':
      return (
        <>
          <path d="M48 8 84 22 48 36 12 22Z" className={styles.signalLine} />
          <path d="M12 30l36 14 36-14" className={styles.line} />
          <path d="M12 38l36 14 36-14" className={styles.line} />
        </>
      );
    case 'kubernetes':
      return (
        <>
          <rect x="6" y="6" width="38" height="44" rx="4" className={styles.line} />
          <rect x="52" y="6" width="38" height="44" rx="4" className={styles.line} />
          {[
            [14, 14],
            [28, 14],
            [14, 30],
            [60, 14],
            [74, 14],
            [60, 30],
          ].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="9" height="9" rx="2" className={styles.fill} />
          ))}
          <rect x="74" y="30" width="9" height="9" rx="2" className={styles.signal} />
        </>
      );
    default:
      return (
        <>
          <rect x="22" y="12" width="44" height="38" rx="4" className={styles.line} />
          <path d="M30 6h44a4 4 0 0 1 4 4v34" className={styles.line} />
          <path d="M30 24h28M30 32h20" className={styles.line} />
          <circle cx="58" cy="40" r="2.5" className={styles.signal} />
        </>
      );
  }
}
