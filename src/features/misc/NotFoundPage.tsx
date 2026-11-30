import { Link } from 'react-router';
import { DEFAULT_TRACK, trackPath } from '@/content/registry';
import styles from './Misc.module.css';

export function NotFoundPage() {
  return (
    <div className={styles.page}>
      <span className={styles.code}>404</span>
      <h1 className={styles.title}>This page doesn’t exist</h1>
      <p className={styles.text}>The link may be outdated, or the lesson may have moved.</p>
      <div className={styles.actions}>
        <Link to={trackPath(DEFAULT_TRACK.id)}>Browse the curriculum</Link>
        <Link to="/">Go home</Link>
      </div>
    </div>
  );
}
