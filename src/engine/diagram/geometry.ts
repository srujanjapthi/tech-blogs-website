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
  if (node.members) {
    const auto = classBoxSize(node);
    return { w: node.w ?? auto.w, h: node.h ?? auto.h };
  }
  return { w: node.w ?? NODE_DEFAULT_WIDTH, h: node.h ?? NODE_DEFAULT_HEIGHT };
}

/** Layout of a UML class box: header height and the y of each member line and divider. */
export const CLASS_BOX = {
  /** Header height with and without a stereotype line. */
  header: 32,
  headerWithStereotype: 44,
  /** Height of one member line and the padding around each compartment. */
  line: 16,
  pad: 7,
  /** Monospace member text size and its approximate character width. */
  memberFont: 11,
  memberCharWidth: 6.6,
  minWidth: 120,
} as const;

/** Width of a member line in the class box's monospace font. */
export function memberTextWidth(text: string): number {
  return text.length * CLASS_BOX.memberCharWidth;
}

function classBoxSize(node: DiagramNode): { w: number; h: number } {
  const members = node.members ?? [];
  const lines = members.filter((m) => m !== '---');
  const compartments = members.length === 0 ? 0 : members.filter((m) => m === '---').length + 1;
  const header = node.stereotype ? CLASS_BOX.headerWithStereotype : CLASS_BOX.header;
  const widest = Math.max(
    estimateTextWidth(node.label, 13) + 28,
    node.stereotype ? estimateTextWidth(`«${node.stereotype}»`, 10.5) + 28 : 0,
    ...lines.map((m) => memberTextWidth(m) + 24),
  );
  const body = lines.length * CLASS_BOX.line + compartments * CLASS_BOX.pad * 2;
  return { w: Math.ceil(Math.max(CLASS_BOX.minWidth, widest)), h: Math.ceil(header + body) };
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

/** Room kept around a diagram's content: packet labels above, notes below, a little air at the sides. */
const PAD = { x: 28, top: 44, bottom: 26 };

/**
 * The part of the canvas a diagram actually uses: every node (with its badge
 * and note), group (with its label tab), edge and edge label, including those
 * that only appear in later steps, so the frame never changes between steps.
 * Drawing just this area makes diagrams fill the available width instead of
 * floating in empty space.
 */
export function contentBounds(spec: {
  width: number;
  height: number;
  nodes: readonly DiagramNode[];
  groups?: readonly { x: number; y: number; w: number; h: number }[];
  edges?: readonly { from: string; to: string; curve?: number; label?: string }[];
}): Rect {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const include = (x1: number, y1: number, x2: number, y2: number) => {
    minX = Math.min(minX, x1);
    minY = Math.min(minY, y1);
    maxX = Math.max(maxX, x2);
    maxY = Math.max(maxY, y2);
  };
  const byId = new Map(spec.nodes.map((n) => [n.id, n]));
  for (const n of spec.nodes) {
    const r = nodeRect(n);
    include(r.x, r.y - 12, r.x + r.w, r.y + r.h + 22);
  }
  for (const g of spec.groups ?? []) include(g.x, g.y - 9, g.x + g.w, g.y + g.h);
  for (const e of spec.edges ?? []) {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b) continue;
    const mid = segmentMidpoint(segmentBetween(a, b, e.curve ?? 0));
    const half = e.label ? estimateTextWidth(e.label, 11) / 2 + 8 : 0;
    include(mid.x - half, mid.y - 10, mid.x + half, mid.y + 10);
  }
  if (!Number.isFinite(minX)) return { x: 0, y: 0, w: spec.width, h: spec.height };
  const x = Math.max(0, minX - PAD.x);
  const y = Math.max(0, minY - PAD.top);
  const right = Math.min(spec.width, maxX + PAD.x);
  const bottom = Math.min(spec.height, maxY + PAD.bottom);
  return { x, y, w: right - x, h: bottom - y };
}

/**
 * How far the picture is panned (never zoomed) so the visible part of a
 * diagram that builds up step by step sits in the middle of its frame. Once
 * most of the picture is showing it stays put. In diagram units.
 */
export function cameraOffset(
  spec: {
    width: number;
    height: number;
    nodes: readonly DiagramNode[];
    groups?: readonly { id: string; x: number; y: number; w: number; h: number }[];
    edges?: readonly { id: string; from: string; to: string; curve?: number; label?: string }[];
  },
  visible: ReadonlySet<string>,
  bounds: Rect,
): Point {
  const shown = {
    width: spec.width,
    height: spec.height,
    nodes: spec.nodes.filter((n) => visible.has(n.id)),
    groups: (spec.groups ?? []).filter((g) => visible.has(g.id)),
    edges: (spec.edges ?? []).filter((e) => visible.has(e.id) && visible.has(e.from) && visible.has(e.to)),
  };
  if (shown.nodes.length === 0) return { x: 0, y: 0 };
  const part = contentBounds(shown);
  const offset = (whole: number, wholeSize: number, piece: number, pieceSize: number) =>
    pieceSize > wholeSize * 0.8 ? 0 : Math.round(whole + wholeSize / 2 - (piece + pieceSize / 2));
  return { x: offset(bounds.x, bounds.w, part.x, part.w), y: offset(bounds.y, bounds.h, part.y, part.h) };
}
