import { useEffect, type RefObject } from 'react';

/** How long the entrance takes, including the longest stagger delay, before the attributes are cleaned up. */
const SETTLE_MS = 1000;
/** At most this many children get their own stagger step. */
const MAX_STAGGER = 6;
const STAGGER_MS = 45;

/**
 * Fades in the direct children of a container that are on screen when the
 * page first renders, in quick succession.
 *
 * Children below the first screen are never hidden: there is no
 * scroll-triggered reveal, so content is always there however fast the
 * reader scrolls or wherever they land on the page. Skipped entirely when
 * the user prefers reduced motion.
 *
 * Pair with CSS for `[data-reveal='pending']` and `[data-reveal='shown']`
 * (see global.css).
 */
export function useRevealChildren(ref: RefObject<HTMLElement | null>, deps: readonly unknown[] = []): void {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Only on the first page load; later pages arrive with the page transition instead.
    if (!document.documentElement.hasAttribute('data-first-load')) return;

    const viewportBottom = window.innerHeight;
    const entering = (Array.from(root.children) as HTMLElement[]).filter((el) => {
      const box = el.getBoundingClientRect();
      return box.top < viewportBottom && box.bottom > 0;
    });
    if (entering.length === 0) return;

    entering.forEach((el, i) => {
      el.style.setProperty('--reveal-delay', `${Math.min(i, MAX_STAGGER) * STAGGER_MS}ms`);
      el.dataset.reveal = 'pending';
    });

    // Two frames so the hidden state is painted before the transition starts.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        for (const el of entering) el.dataset.reveal = 'shown';
      });
    });

    const clean = () => {
      for (const el of entering) {
        delete el.dataset.reveal;
        el.style.removeProperty('--reveal-delay');
      }
    };
    const settle = window.setTimeout(clean, SETTLE_MS);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      clean();
    };
  }, deps);
}
