/**
 * Overlay-style scrollbars for the whole site: every scrollbar (the page, the
 * sidebar, the outline, code blocks, data panels, menus, dialogs) stays
 * hidden until it is needed. It shows while that area scrolls, or while the
 * pointer is near the area's scrollbar edge, and fades away when idle.
 *
 * The scrolled element (the <html> element for the page) gets
 * `data-scrolling="true"`; global.css shows the thumb only then.
 */

/** How long a scrollbar stays visible after the last scroll or pointer movement near it. */
const IDLE_MS = 1100;
/** Pointer this close (px) to an area's right or bottom edge reveals its scrollbar. */
const EDGE_PX = 16;

const timers = new WeakMap<Element, number>();

function wake(el: Element): void {
  el.setAttribute('data-scrolling', 'true');
  window.clearTimeout(timers.get(el));
  timers.set(
    el,
    window.setTimeout(() => el.removeAttribute('data-scrolling'), IDLE_MS),
  );
}

function scrollsVertically(el: Element): boolean {
  return el.scrollHeight > el.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowY);
}

function scrollsHorizontally(el: Element): boolean {
  return el.scrollWidth > el.clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowX);
}

export function installAutoHideScrollbars(): void {
  const root = document.documentElement;

  // Any scroll, anywhere. Scroll events don't bubble, but they can be caught on the way down.
  document.addEventListener(
    'scroll',
    (e) => {
      const target = e.target;
      wake(target === document || target === document.body ? root : (target as Element));
    },
    { capture: true, passive: true },
  );

  // Pointer near a scrollbar edge: reveal it so it can be found and dragged.
  let frame = 0;
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // The page's own scrollbar sits at the right edge of the window.
        if (e.clientX >= root.clientWidth - EDGE_PX && root.scrollHeight > root.clientHeight) wake(root);
        // Inner scroll areas under the pointer.
        let el = e.target instanceof Element ? e.target : null;
        for (let depth = 0; el && el !== root && depth < 12; depth++, el = el.parentElement) {
          const r = el.getBoundingClientRect();
          if (scrollsVertically(el) && e.clientX >= r.right - EDGE_PX && e.clientX <= r.right) wake(el);
          else if (scrollsHorizontally(el) && e.clientY >= r.bottom - EDGE_PX && e.clientY <= r.bottom) wake(el);
        }
      });
    },
    { passive: true },
  );
}
