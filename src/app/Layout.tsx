import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router';
import { DEFAULT_TRACK, trackPath } from '@/content/registry';
import { Search } from '@/features/search/SearchDialog';
import { ThemeToggle } from '@/features/theme/ThemeToggle';
import styles from './Layout.module.css';

export function Layout() {
  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skip}>
        Skip to content
      </a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand} aria-label="Blueprint home">
            <BrandMark />
            <span>Blueprint</span>
          </Link>
          <nav className={styles.nav} aria-label="Main">
            <NavLink to={trackPath(DEFAULT_TRACK.id)} className={styles.navLink}>
              Curriculum
            </NavLink>
          </nav>
          <Search />
          <ThemeToggle />
        </div>
      </header>
      <main id="main" className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span>Blueprint: system design, one small step at a time.</span>
          <span>Progress is saved only in this browser.</span>
        </div>
      </footer>
      <ScrollRestoration />
    </div>
  );
}

function BrandMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="7" className={styles.markBg} />
      <rect x="7" y="8" width="8" height="6" rx="1.5" fill="none" className={styles.markLine} strokeWidth="2" />
      <rect x="17" y="18" width="8" height="6" rx="1.5" fill="none" className={styles.markLine} strokeWidth="2" />
      <path d="M11 14v7h6" fill="none" className={styles.markSignal} strokeWidth="2" />
    </svg>
  );
}
