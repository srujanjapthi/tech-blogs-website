import { Link, Outlet, ScrollRestoration } from 'react-router';
import { Search } from '@/features/search/SearchDialog';
import { ThemeToggle } from '@/features/theme/ThemeToggle';
import { TRACKS, trackPath } from '@/content/registry';
import type { MouseEvent } from 'react';
import { scrollToElement } from '@/lib/scroll';
import { SectionLink } from '@/lib/sectionLink';
import { CoursesMenu } from './CoursesMenu';
import styles from './Layout.module.css';

export function Layout() {
  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skip} onClick={skipToContent}>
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
      <main id="main" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>
      <SiteFooter />
      <ScrollRestoration />
    </div>
  );
}

/**
 * "Skip to content" goes past the header, and on a lesson page past the
 * course sidebar too, straight to the lesson itself.
 */
function skipToContent(e: MouseEvent<HTMLAnchorElement>) {
  const target = document.getElementById('lesson-content') ?? document.getElementById('main');
  if (!target) return;
  e.preventDefault();
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  scrollToElement(target, false);
}

/**
 * The site footer: what Blueprint is and where progress lives, links to every
 * course and to the main sections of the home page, and the trademark notice
 * for the products the courses teach.
 */
function SiteFooter() {
  return (
    <footer className={styles.footer} data-print-hide>
      <div className={styles.footerInner}>
        <div className={styles.about}>
          <Link viewTransition to="/" className={styles.footerBrand} aria-label="Blueprint home">
            <BrandMark />
            <span>Blueprint</span>
          </Link>
          <p className={styles.aboutText}>
            Learn how real systems are built, one small step at a time: diagrams you step through and labs you can
            play with.
          </p>
          <p className={styles.aboutNote}>Your progress is saved in this browser. No account needed.</p>
        </div>

        <nav className={styles.footerNav} aria-label="Courses">
          <h2 className={styles.footerTitle}>Courses</h2>
          <ul className={styles.footerLinks}>
            {TRACKS.map((track) => (
              <li key={track.id}>
                <Link viewTransition to={trackPath(track.id)}>
                  {track.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className={styles.footerNav} aria-label="Explore">
          <h2 className={styles.footerTitle}>Explore</h2>
          <ul className={styles.footerLinks}>
            <li>
              <SectionLink to="/#courses">All courses</SectionLink>
            </li>
            <li>
              <SectionLink to="/#concepts">Concepts</SectionLink>
            </li>
            <li>
              <SectionLink to="/#how-it-works">How you learn</SectionLink>
            </li>
            <li>
              <SectionLink to="/#projects">Projects</SectionLink>
            </li>
          </ul>
        </nav>
      </div>

      <div className={styles.footerBottom}>
        <p className={styles.legal}>
          Docker is a trademark or registered trademark of Docker, Inc. in the United States and/or other countries.
          Kubernetes is a registered trademark of The Linux Foundation in the United States and/or other countries.
          Blueprint is an independent learning site and is not affiliated with or endorsed by either.
        </p>
      </div>
    </footer>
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
