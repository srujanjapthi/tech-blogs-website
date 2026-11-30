import { NODE_DEFAULT_HEIGHT, NODE_DEFAULT_WIDTH, type DiagramEdge, type DiagramNode } from './types';

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Gap between a node's border and where an edge starts or ends. */
const EDGE_GAP = 6;

export function nodeSize(node: DiagramNode): { w: number; h: number } {
  return { w: node.w ?? NODE_DEFAULT_WIDTH, h: node.h ?? NODE_DEFAULT_HEIGHT };
}

/** Top-left based rectangle for a centre-positioned node. */
export function nodeRect(node: DiagramNode): Rect {
  const { w, h } = nodeSize(node);
  return { x: node.x - w / 2, y: node.y - h / 2, w, h };
}

export function rectsOverlap(a: Rect, b: Rect, margin = 0): boolean {
  return (
    a.x < b.x + b.w + margin &&
    b.x < a.x + a.w + margin &&
    a.y < b.y + b.h + margin &&
    b.y < a.y + a.h + margin
  );
}

/**
 * Point where the ray from the node's centre towards `toward` leaves the
 * node's rectangle, pushed out by `gap`.
 */
export function boundaryPoint(node: DiagramNode, toward: Point, gap = EDGE_GAP): Point {
  const { w, h } = nodeSize(node);
  const dx = toward.x - node.x;
  const dy = toward.y - node.y;
  if (dx === 0 && dy === 0) return { x: node.x, y: node.y };
  const halfW = w / 2 + gap;
  const halfH = h / 2 + gap;
  const scale = 1 / Math.max(Math.abs(dx) / halfW, Math.abs(dy) / halfH);
  return { x: node.x + dx * scale, y: node.y + dy * scale };
}

/** Geometry of a connection between two nodes: straight line or quadratic curve. */
export interface Segment {
  start: Point;
  end: Point;
  /** Quadratic control point; absent for straight segments. */
  control?: Point;
}

export function segmentBetween(from: DiagramNode, to: DiagramNode, curve = 0): Segment {
  if (!curve) {
    return {
      start: boundaryPoint(from, to),
      end: boundaryPoint(to, from),
    };
  }
  // Offset the midpoint perpendicular to the centre line to get a control point.
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const control = { x: mx + (-dy / len) * curve, y: my + (dx / len) * curve };
  return {
    start: boundaryPoint(from, control),
    end: boundaryPoint(to, control),
    control,
  };
}

export function segmentToPath(seg: Segment): string {
  const { start, end, control } = seg;
  if (control) {
    return `M ${r(start.x)} ${r(start.y)} Q ${r(control.x)} ${r(control.y)} ${r(end.x)} ${r(end.y)}`;
  }
  return `M ${r(start.x)} ${r(start.y)} L ${r(end.x)} ${r(end.y)}`;
}

/** Point at parameter t (0..1) along a segment. */
export function pointOnSegment(seg: Segment, t: number): Point {
  const { start, end, control } = seg;
  if (!control) {
    return { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t };
  }
  const u = 1 - t;
  return {
    x: u * u * start.x + 2 * u * t * control.x + t * t * end.x,
    y: u * u * start.y + 2 * u * t * control.y + t * t * end.y,
  };
}

/** Midpoint used to place an edge label. */
export function segmentMidpoint(seg: Segment): Point {
  return pointOnSegment(seg, 0.5);
}

/**
 * Find the edge connecting two nodes in either direction, so packets can
 * follow curved edges. Returns the curve to use for the a→b direction.
 */
export function curveBetween(edges: readonly DiagramEdge[], a: string, b: string): number {
  const forward = edges.find((e) => e.from === a && e.to === b);
  if (forward) return forward.curve ?? 0;
  const backward = edges.find((e) => e.from === b && e.to === a);
  // Reversing direction flips which side "perpendicular" is on.
  if (backward) return -(backward.curve ?? 0);
  return 0;
}

/** Ease-in-out so packets accelerate away and settle into their target. */
export function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

/**
 * Rough rendered width of text in diagram units. The diagram uses a 13px
 * label font; average glyph width for the system sans stack is ~0.56em.
 * Used by validation to catch labels that would overflow their node.
 */
export function estimateTextWidth(text: string, fontSize: number): number {
  return text.length * fontSize * 0.56;
}

function r(n: number): number {
  return Math.round(n * 10) / 10;
}
