/**
 * Page scrolling for in-page section links. Section jumps are handled here
 * instead of by the browser's default anchor behaviour, which pushes a history
 * entry the router then reacts to (it could snap the page back), lands headings
 * under the sticky header and never animates.
 */

const GAP_BELOW_HEADER = 24;

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Scrolls the window so `target` sits just below the sticky header. Never scrolls sideways. */
export function scrollToElement(target: Element, smooth = !prefersReducedMotion()): void {
  const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 60;
  const top = window.scrollY + target.getBoundingClientRect().top - header - GAP_BELOW_HEADER;
  window.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' });
}

/**
 * Goes to the element with this id on the current page: scrolls to it, shows
 * the hash in the address bar without adding a history entry (so Back still
 * leaves the page, and the router isn't involved), and moves keyboard focus
 * there. Returns false when there's no such element.
 */
export function goToSection(id: string): boolean {
  const target = document.getElementById(id);
  if (!target) return false;
  scrollToElement(target);
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#${id}`);
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  return true;
}
