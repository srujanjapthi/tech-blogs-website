import type { MouseEvent, ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { goToSection } from './scroll';

interface SectionLinkProps {
  /** "#id" for a section on this page, or "/path#id" for a section on another page. */
  to: string;
  className?: string;
  children: ReactNode;
  /** Called after an in-page jump (for example to close the menu the link sits in). */
  onJump?: () => void;
}

/**
 * A link to a section. On the same page it scrolls there smoothly, below the
 * header, without a router navigation or a new history entry. On another page
 * it navigates normally (with the page transition) and the router lands on the
 * section. Modified clicks (new tab, new window) keep their usual meaning.
 */
export function SectionLink({ to, className, children, onJump }: SectionLinkProps) {
  const { pathname } = useLocation();
  const hashAt = to.indexOf('#');
  const path = hashAt >= 0 ? to.slice(0, hashAt) : to;
  const id = hashAt >= 0 ? to.slice(hashAt + 1) : '';
  const samePage = !path || path === pathname;

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (samePage && id && goToSection(id)) {
      e.preventDefault();
      onJump?.();
    }
  };

  return (
    <Link to={samePage ? `${pathname}#${id}` : to} viewTransition={!samePage} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
