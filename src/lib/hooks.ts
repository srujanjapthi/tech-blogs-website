import { useEffect, useState, type RefObject } from 'react';

/** Tracks the user's "reduce motion" OS setting. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

/** True while the element is at least `threshold` visible in the viewport. */
export function useInView(ref: RefObject<Element | null>, threshold = 0.35): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? false), {
      threshold,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, threshold]);
  return inView;
}

/** How long a scrollbar stays visible after the last scroll or pointer movement. */
const SCROLLBAR_IDLE_MS = 1200;

/**
 * Overlay-style scrollbars for a scroll area: the thumb shows while the user
 * scrolls or moves the pointer over the area, and fades away when idle.
 * Pair with the `data-autohide-scrollbar` styles in global.css.
 */
export function useAutoHideScrollbar(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.setAttribute('data-autohide-scrollbar', '');
    let timer = 0;
    const wake = () => {
      if (el.scrollHeight <= el.clientHeight) return;
      el.setAttribute('data-scrolling', 'true');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => el.removeAttribute('data-scrolling'), SCROLLBAR_IDLE_MS);
    };
    el.addEventListener('scroll', wake, { passive: true });
    el.addEventListener('pointermove', wake, { passive: true });
    return () => {
      window.clearTimeout(timer);
      el.removeEventListener('scroll', wake);
      el.removeEventListener('pointermove', wake);
    };
  }, [ref]);
}

/**
 * Where floating UI (popovers, menus) should be rendered: inside the element
 * that is full screen, if any, because browsers only draw the full-screen
 * element and its descendants; otherwise the document body.
 */
export function popoverContainer(): HTMLElement {
  return (document.fullscreenElement as HTMLElement | null) ?? document.body;
}
