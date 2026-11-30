import { useEffect, useRef, useState, type RefObject } from 'react';
import styles from './SmoothSelection.module.css';

interface Box {
  /** Stable identity: the line's original top plus its column, so a line keeps its box while the selection changes. */
  id: string;
  top: number;
  left: number;
  width: number;
  height: number;
}

interface Rect {
  top: number;
  left: number;
  right: number;
  bottom: number;
}

/** Fragments on one line closer than this are joined into one box (so table cells side by side stay separate). */
const JOIN_GAP_PX = 24;
/** Gaps between lines smaller than this are filled, so a paragraph reads as one shape. */
const BRIDGE_GAP_PX = 16;
/** Upper bound on painted lines; high enough for Ctrl+A on the longest lesson. */
const MAX_BOXES = 5000;
/** Only lines within this distance of each other can be on the same line, which keeps merging fast. */
const NEARBY_PX = 40;

/**
 * Paints the text selection inside a container as soft, rounded,
 * line-merged shapes that ease as the selection grows, instead of the
 * browser's hard per-glyph rectangles.
 *
 * The real selection is untouched (copy, keyboard and the selection menu
 * work as normal); only its painting is replaced. The native highlight is
 * hidden only while this component is mounted, via `data-smooth-selection`.
 */
export function SmoothSelection({ containerRef }: { containerRef: RefObject<HTMLElement | null> }) {
  const [boxes, setBoxes] = useState<Box[]>([]);
  const frame = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.dataset.smoothSelection = '';
    // Inline code chips inside the selection, marked so CSS can drop their background while selected.
    let marked = new Set<Element>();
    const mark = (next: Set<Element>) => {
      for (const el of marked) if (!next.has(el)) el.removeAttribute('data-selected');
      for (const el of next) el.setAttribute('data-selected', '');
      marked = next;
    };

    const update = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const chips = new Set<Element>();
        setBoxes(measure(container, chips));
        mark(chips);
      });
    };

    document.addEventListener('selectionchange', update);
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame.current);
      document.removeEventListener('selectionchange', update);
      window.removeEventListener('resize', update);
      mark(new Set());
      delete container.dataset.smoothSelection;
    };
  }, [containerRef]);

  if (boxes.length === 0) return null;

  return (
    <div className={styles.layer} aria-hidden="true">
      {boxes.map((b) => (
        // Keyed by the line's position: a line keeps its own box, so boxes never slide between lines.
        <span key={b.id} className={styles.box} style={{ top: b.top, left: b.left, width: b.width, height: b.height }} />
      ))}
    </div>
  );
}

/**
 * Where text inside an element can be seen, in viewport coordinates, or
 * null when that text is never painted as selected (hidden, inert,
 * transparent or not selectable). Cached per element for one measurement.
 */
type Visibility = Rect | null;

function makeVisibility(container: HTMLElement) {
  const cache = new Map<Element, Visibility>();
  const everywhere: Rect = { top: -Infinity, left: -Infinity, right: Infinity, bottom: Infinity };

  const of = (el: Element): Visibility => {
    const cached = cache.get(el);
    if (cached !== undefined) return cached;

    let result: Visibility;
    const style = getComputedStyle(el);
    const parent = el === container ? null : el.parentElement;
    const inherited = parent && container.contains(parent) ? of(parent) : everywhere;

    if (
      inherited === null ||
      el.hasAttribute('inert') ||
      style.display === 'none' ||
      style.opacity === '0' ||
      style.userSelect === 'none' ||
      style.getPropertyValue('-webkit-user-select') === 'none'
    ) {
      result = null;
    } else if (style.overflowX !== 'visible' || style.overflowY !== 'visible') {
      // Scrolling or clipped boxes (code blocks, collapsed reveals) hide what lies outside them.
      const r = el.getBoundingClientRect();
      result = intersect(inherited, { top: r.top, left: r.left, right: r.right, bottom: r.bottom });
    } else {
      result = inherited;
    }
    cache.set(el, result);
    return result;
  };

  return of;
}

function intersect(a: Rect, b: Rect): Rect | null {
  const r = {
    top: Math.max(a.top, b.top),
    left: Math.max(a.left, b.left),
    right: Math.min(a.right, b.right),
    bottom: Math.min(a.bottom, b.bottom),
  };
  return r.right - r.left > 0.5 && r.bottom - r.top > 0.5 ? r : null;
}

/**
 * The on-screen rectangles of the selected text only. Unlike
 * `range.getClientRects()`, this skips the border boxes of fully selected
 * blocks and any text that is laid out but not visibly selectable, such as
 * hidden diagram step captions or collapsed answers.
 */
function selectedTextRects(range: Range, container: HTMLElement, chips: Set<Element>): Rect[] {
  const visibility = makeVisibility(container);
  const root = range.commonAncestorContainer;
  const rects: Rect[] = [];

  const add = (node: Text) => {
    const start = node === range.startContainer ? range.startOffset : 0;
    const end = node === range.endContainer ? range.endOffset : node.length;
    if (end <= start || node.data.slice(start, end).trim() === '') return;
    const parent = node.parentElement;
    if (!parent || !container.contains(parent)) return;
    const clip = visibility(parent);
    if (!clip || getComputedStyle(parent).visibility !== 'visible') return;

    const piece = document.createRange();
    piece.setStart(node, start);
    piece.setEnd(node, end);
    // Inline code chips have padding beyond their glyphs; cover the whole chip so it never pokes out.
    const isChip = parent.tagName === 'CODE' && !parent.closest('pre');
    if (isChip) chips.add(parent);
    const chip = isChip ? Array.from(parent.getClientRects()) : [];
    const pieces = Array.from(piece.getClientRects());
    pieces.forEach((r, i) => {
      const rect = { top: r.top, left: r.left, right: r.right, bottom: r.bottom };
      const box = chip.find((c) => (r.top + r.bottom) / 2 > c.top && (r.top + r.bottom) / 2 < c.bottom);
      if (box) {
        rect.top = Math.min(rect.top, box.top);
        rect.bottom = Math.max(rect.bottom, box.bottom);
        if (i === 0 && start === 0) rect.left = Math.min(rect.left, box.left);
        if (i === pieces.length - 1 && end === node.length) rect.right = Math.max(rect.right, box.right);
      }
      const visible = intersect(clip, rect);
      if (visible) rects.push(visible);
    });
  };

  if (root.nodeType === Node.TEXT_NODE) {
    add(root as Text);
    return rects;
  }

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (range.intersectsNode(node)) add(node as Text);
    if (rects.length > MAX_BOXES * 4) break;
  }
  return rects;
}

/** Measures the current selection as merged, non-overlapping line boxes, relative to the container. */
function measure(container: HTMLElement, chips: Set<Element>): Box[] {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return [];
  const range = selection.getRangeAt(0);
  if (!container.contains(range.commonAncestorContainer) && !range.intersectsNode(container)) return [];

  const origin = container.getBoundingClientRect();
  const raw = selectedTextRects(range, container, chips);
  if (raw.length === 0) return [];

  // Merge fragments on the same line (and close together) into one box. Inline code, bold text and
  // links sit a little higher or lower than plain text, so lines are matched by vertical centre.
  const lines: Rect[] = [];
  for (const r of raw.sort((a, b) => a.top - b.top || a.left - b.left)) {
    // Rects arrive top to bottom, so only the last few lines can match; search backwards and stop early.
    let line: Rect | undefined;
    for (let k = lines.length - 1; k >= 0; k--) {
      const l = lines[k]!;
      if (l.bottom < r.top - NEARBY_PX) break;
      if (sameLine(l, r) && joinable(l, r)) {
        line = l;
        break;
      }
    }
    if (line) union(line, r);
    else if (lines.length < MAX_BOXES) lines.push({ ...r });
  }
  // Unions can bring neighbouring boxes close enough to join; repeat until nothing changes.
  for (let merged = true; merged; ) {
    merged = false;
    lines.sort((a, b) => a.top - b.top);
    for (let i = 0; i < lines.length; i++) {
      for (let j = i + 1; j < lines.length && lines[j]!.top < lines[i]!.bottom + NEARBY_PX; j++) {
        if (sameLine(lines[i]!, lines[j]!) && joinable(lines[i]!, lines[j]!)) {
          union(lines[i]!, lines[j]!);
          lines.splice(j, 1);
          merged = true;
          j--;
        }
      }
    }
  }

  lines.sort((a, b) => a.top - b.top || a.left - b.left);
  // Stable identity: the line's top before gap-filling plus its column on that line.
  const columnsAtTop = new Map<number, number>();
  const withIds = lines.map((l) => {
    const topKey = Math.round(l.top - origin.top);
    const column = columnsAtTop.get(topKey) ?? 0;
    columnsAtTop.set(topKey, column + 1);
    return { ...l, id: `${topKey}:${column}` };
  });

  // Close small gaps to the next line below in the same column, so a paragraph reads as one shape.
  for (let i = 0; i < withIds.length; i++) {
    const current = withIds[i]!;
    for (let j = i + 1; j < withIds.length; j++) {
      const next = withIds[j]!;
      if (!overlapsHorizontally(current, next) || next.top < current.bottom - 0.5) continue;
      const gap = next.top - current.bottom;
      if (gap > 0 && gap < BRIDGE_GAP_PX) {
        const middle = current.bottom + gap / 2;
        current.bottom = middle;
        next.top = middle;
      }
      break;
    }
  }

  // No two boxes may overlap: overlapping translucent boxes would paint a darker double colour.
  for (let i = 0; i < withIds.length; i++) {
    for (let j = i + 1; j < withIds.length; j++) {
      const a = withIds[i]!;
      const b = withIds[j]!;
      // Sorted by top: once a box starts well below this one, no later box can overlap it.
      if (b.top > a.bottom + NEARBY_PX) break;
      if (!overlapsHorizontally(a, b) || b.top >= a.bottom || a.top >= b.bottom) continue;
      const middle = (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2;
      if (a.top <= b.top) {
        a.bottom = Math.min(a.bottom, middle);
        b.top = Math.max(b.top, middle);
      } else {
        b.bottom = Math.min(b.bottom, middle);
        a.top = Math.max(a.top, middle);
      }
    }
  }

  // A little breathing room around the glyphs (1px each side; boxes in one column never share a line).
  return withIds
    .filter((l) => l.bottom - l.top > 0.5)
    .map((l) => ({
      id: l.id,
      top: l.top - origin.top,
      left: l.left - origin.left - 1,
      width: l.right - l.left + 2,
      height: l.bottom - l.top,
    }));
}

function sameLine(a: Rect, b: Rect): boolean {
  const centreA = (a.top + a.bottom) / 2;
  const centreB = (b.top + b.bottom) / 2;
  return (centreA > b.top && centreA < b.bottom) || (centreB > a.top && centreB < a.bottom);
}

function joinable(a: Rect, b: Rect): boolean {
  return b.left - a.right < JOIN_GAP_PX && a.left - b.right < JOIN_GAP_PX;
}

function union(into: Rect, r: Rect): void {
  into.top = Math.min(into.top, r.top);
  into.left = Math.min(into.left, r.left);
  into.right = Math.max(into.right, r.right);
  into.bottom = Math.max(into.bottom, r.bottom);
}

function overlapsHorizontally(a: Rect, b: Rect): boolean {
  // Include the 1px padding added at the end, so padded neighbours count as overlapping too.
  return a.left - 1 < b.right + 1 && b.left - 1 < a.right + 1;
}
