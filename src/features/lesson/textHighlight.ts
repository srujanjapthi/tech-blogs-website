import { useEffect, type RefObject } from 'react';
import { scrollPageTo } from './readingState';
import { chooseAnchor, isValidAnchor, resolveAnchor } from './passageAnchor';

/**
 * Links to a specific passage of a lesson, e.g.
 *   /learn/system-design/load-balancers#t=public-address~private-network
 *
 * The anchor lives in the URL fragment (never sent to the server, no effect on
 * caching) and holds only the few words needed to find the passage again
 * (see passageAnchor.ts). Opening such a link scrolls to the passage and
 * selects it. This works in every browser and with lessons that render after
 * the page loads, unlike native `#:~:text=` links, which pages cannot read.
 */

const PREFIX = '#t=';

interface FlatText {
  /** Normalized text: lowercase words of letters and digits, single spaces. */
  text: string;
  /** For each character of `text`, the DOM text node and offset it came from. */
  map: { node: Text; offset: number }[];
}

/** Readable text of a container, normalized, with a map back to the DOM. */
function flatten(root: HTMLElement): FlatText {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      // Skip inactive diagram steps, SVG labels, buttons and screen-reader-only text.
      if (parent.closest('[inert], svg, button, .visually-hidden, [aria-hidden="true"]')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let text = '';
  const map: FlatText['map'] = [];
  let pendingSpace = false;
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    const value = node.data.normalize('NFKD');
    for (let i = 0; i < value.length; i++) {
      const ch = value[i]!.toLowerCase();
      if (/[a-z0-9]/.test(ch)) {
        if (pendingSpace && text.length > 0) {
          text += ' ';
          map.push({ node, offset: i });
        }
        pendingSpace = false;
        text += ch;
        map.push({ node, offset: i });
      } else if (!/[̀-ͯ]/.test(ch)) {
        pendingSpace = true;
      }
    }
    pendingSpace = true;
  }
  return { text, map };
}

/** Normalized offset of a DOM position, or -1 if it isn't inside the flattened text. */
function offsetOf(flat: FlatText, node: Node, offset: number, edge: 'start' | 'end'): number {
  if (node.nodeType !== Node.TEXT_NODE) {
    // Selections can start or end on an element boundary; use its nearest text.
    const child = node.childNodes[edge === 'start' ? offset : Math.max(0, offset - 1)];
    if (!child) return -1;
    const walker = document.createTreeWalker(child, NodeFilter.SHOW_TEXT);
    const text = (edge === 'start' ? walker.nextNode() : lastTextNode(walker)) as Text | null;
    if (!text) return -1;
    return offsetOf(flat, text, edge === 'start' ? 0 : text.length, edge);
  }
  if (edge === 'start') {
    const i = flat.map.findIndex((m) => m.node === node && m.offset >= offset);
    return i;
  }
  let last = -1;
  flat.map.forEach((m, i) => {
    if (m.node === node && m.offset < offset) last = i;
  });
  return last < 0 ? -1 : last + 1;
}

function lastTextNode(walker: TreeWalker): Node | null {
  let last: Node | null = null;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) last = n;
  return last;
}

/** Builds a clean shareable URL that opens the lesson at the selected passage. */
export function buildPassageUrl(root: HTMLElement, range: Range): string | null {
  const flat = flatten(root);
  const from = offsetOf(flat, range.startContainer, range.startOffset, 'start');
  const to = offsetOf(flat, range.endContainer, range.endOffset, 'end');
  if (from < 0 || to <= from) return null;
  const anchor = chooseAnchor(flat.text, from, to);
  if (!anchor) return null;
  const { origin, pathname } = window.location;
  return `${origin}${pathname}${PREFIX}${anchor}`;
}

/** Turns normalized offsets back into a DOM range. */
function toRange(flat: FlatText, from: number, to: number): Range | null {
  const a = flat.map[from];
  const b = flat.map[to - 1];
  if (!a || !b) return null;
  const range = document.createRange();
  range.setStart(a.node, a.offset);
  range.setEnd(b.node, Math.min(b.offset + 1, b.node.length));
  return range;
}

/**
 * When a lesson opens from a passage link, scroll to the passage and select it.
 * Waits until the lesson content is rendered (`ready`).
 */
export function useHighlightFromUrl(rootRef: RefObject<HTMLElement | null>, ready: boolean, lessonKey: string): void {
  useEffect(() => {
    if (!ready || !window.location.hash.startsWith(PREFIX)) return;
    const anchor = decodeURIComponent(window.location.hash.slice(PREFIX.length));
    if (!isValidAnchor(anchor)) return;

    // Let the content finish laying out before measuring.
    const frame = requestAnimationFrame(() => {
      const root = rootRef.current;
      if (!root) return;
      const flat = flatten(root);
      const found = resolveAnchor(flat.text, anchor);
      const range = found && toRange(flat, found.from, found.to);
      if (!range) return;
      const target = range.startContainer.parentElement;
      if (target) scrollPageTo(target, 'center', window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    });
    return () => cancelAnimationFrame(frame);
  }, [ready, lessonKey, rootRef]);
}
