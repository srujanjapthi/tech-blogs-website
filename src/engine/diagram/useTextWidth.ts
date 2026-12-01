import { useLayoutEffect, useRef, useState } from 'react';

/**
 * The rendered width of an SVG text label, for sizing the pill drawn behind it
 * (group tabs, edge labels, badges, packet labels). Starts from an estimate so
 * the first paint is close, then measures the real text once it is laid out
 * (and again when web fonts finish loading), so the pill always fits the text
 * exactly, whatever the font, letter spacing or capitalization.
 */
export function useTextWidth(text: string | undefined, estimate: number) {
  const ref = useRef<SVGTextElement>(null);
  const [width, setWidth] = useState(estimate);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !text) return;
    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      // Zero while not laid out (for example inside a hidden element): keep the estimate.
      const measured = el.getComputedTextLength();
      if (measured > 0) setWidth((prev) => (Math.abs(prev - measured) < 0.5 ? prev : measured));
    };
    measure();
    void document.fonts?.ready.then(measure);
    return () => {
      cancelled = true;
    };
  }, [text]);

  return [ref, width] as const;
}
