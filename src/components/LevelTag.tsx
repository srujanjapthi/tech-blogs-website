import type { Level } from '@/content/types';
import styles from './LevelTag.module.css';

const LABEL: Record<Level, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

/** Difficulty marker: one, two or three filled bars. */
export function LevelTag({ level }: { level: Level }) {
  const filled = level === 'beginner' ? 1 : level === 'intermediate' ? 2 : 3;
  return (
    <span className={styles.tag}>
      <span className={styles.bars} aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <span key={i} data-filled={i <= filled} />
        ))}
      </span>
      {LABEL[level]}
    </span>
  );
}
