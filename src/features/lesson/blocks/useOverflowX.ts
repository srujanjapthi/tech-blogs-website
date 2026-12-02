import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Whether an element's content is wider than the element, so it scrolls
 * sideways. Used to make wide code and tables reachable by keyboard (they get
 * a Tab stop and a label only when there's actually something to scroll).
 */
export function useOverflowX<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [overflows, setOverflows] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setOverflows(el.scrollWidth > el.clientWidth + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return [ref, overflows] as const;
}
