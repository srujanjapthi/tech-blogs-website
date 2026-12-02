import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { getTrack, trackPath } from '@/content/registry';
import { openSearch } from '@/features/search/openSearch';
import styles from './Misc.module.css';

/**
 * Shown for any address that doesn't exist. For a broken lesson link it offers
 * the way back to that course and a search for the words in the link, since
 * the lesson most likely moved or was renamed.
 */
export function NotFoundPage() {
  const { pathname } = useLocation();
  const match = pathname.match(/^\/learn\/([^/]+)(?:\/([^/]+))?/);
  const track = getTrack(match?.[1]);
  const words = decodeURIComponent((track ? match?.[2] : match?.[1]) ?? '')
    .replace(/[-_]+/g, ' ')
    .trim();

  useEffect(() => {
    document.title = 'Page not found · Blueprint';
  }, [pathname]);

  return (
    <div className={styles.page}>
      <span className={styles.code}>404</span>
      <h1 className={styles.title}>This page doesn’t exist</h1>
      <p className={styles.text}>The link may be outdated, or the lesson may have moved.</p>
      <div className={styles.buttons}>
        {words && (
          <button type="button" className={styles.primary} onClick={() => openSearch(words)}>
            Search for “{words}”
          </button>
        )}
        {track && match?.[2] ? (
          <Link viewTransition to={trackPath(track.id)} className={words ? styles.secondary : styles.primary}>
            Back to {track.title}
          </Link>
        ) : (
          <Link viewTransition to="/#courses" className={words ? styles.secondary : styles.primary}>
            Browse the courses
          </Link>
        )}
      </div>
      <Link viewTransition to="/" className={styles.home}>
        Go home
      </Link>
    </div>
  );
}
