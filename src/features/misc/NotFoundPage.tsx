import { Link } from 'react-router';
import styles from './Misc.module.css';

export function NotFoundPage() {
  return (
    <div className={styles.page}>
      <span className={styles.code}>404</span>
      <h1 className={styles.title}>This page doesn’t exist</h1>
      <p className={styles.text}>The link may be outdated, or the lesson may have moved.</p>
      <div className={styles.actions}>
        <Link viewTransition to="/#courses">Browse the courses</Link>
        <Link viewTransition to="/">Go home</Link>
      </div>
    </div>
  );
}
