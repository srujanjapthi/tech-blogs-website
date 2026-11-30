import { Link } from 'react-router';
import styles from './Misc.module.css';

/**
 * Shown when rendering a route throws. Error details are deliberately not
 * displayed to visitors; they remain available in the browser console.
 */
export function RouteError() {
  return (
    <div className={styles.page}>
      <span className={styles.code}>Error</span>
      <h1 className={styles.title}>Something went wrong</h1>
      <p className={styles.text}>Refreshing the page usually fixes this. If it keeps happening, try again later.</p>
      <div className={styles.actions}>
        <button type="button" onClick={() => window.location.reload()}>
          Refresh
        </button>
        <Link viewTransition to="/">Go home</Link>
      </div>
    </div>
  );
}
