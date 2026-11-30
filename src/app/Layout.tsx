import { Link, Outlet, ScrollRestoration } from 'react-router';
import { Search } from '@/features/search/SearchDialog';
import { ThemeToggle } from '@/features/theme/ThemeToggle';
import { CoursesMenu } from './CoursesMenu';
import styles from './Layout.module.css';

export function Layout() {
  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skip}>
        Skip to content
      </a>
      <header className={styles.header} data-print-hide>
        <div className={styles.headerInner}>
          <Link viewTransition to="/" className={styles.brand} aria-label="Blueprint home">
            <BrandMark />
            <span>Blueprint</span>
          </Link>
          <nav className={styles.nav} aria-label="Main">
            <CoursesMenu />
          </nav>
          <Search />
          <ThemeToggle />
        </div>
      </header>
      <main id="main" className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer} data-print-hide>
        <div className={styles.footerInner}>
          <span>Blueprint: learn to build systems, one small step at a time.</span>
          <span>Progress is saved only in this browser.</span>
        </div>
      </footer>
      <ScrollRestoration />
    </div>
  );
}

/**
 * The Blueprint mark: a "B" built from system parts. A spine (the network)
 * joins two blocks (services), and the amber dot is a request, the same
 * colour requests have in every diagram. On hover it travels down the spine.
 */
function BrandMark() {
  return (
    <svg className={styles.mark} width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" className={styles.markBg} />
      <path d="M10.5 7.4v17.2" fill="none" className={styles.markLine} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M10.5 7.6h8a3.6 3.6 0 0 1 0 7.2h-8M10.5 14.8h9.4a4.1 4.1 0 0 1 0 8.2H10.5" fill="none" className={styles.markLine} strokeWidth="2.3" strokeLinejoin="round" />
      <circle cx="10.5" cy="11.2" r="2.8" className={styles.markSignal} />
    </svg>
  );
}
