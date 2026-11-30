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

/**
 * Where floating UI (popovers, menus) should be rendered: inside the element
 * that is full screen, if any, because browsers only draw the full-screen
 * element and its descendants; otherwise the document body.
 */
export function popoverContainer(): HTMLElement {
  return (document.fullscreenElement as HTMLElement | null) ?? document.body;
}
