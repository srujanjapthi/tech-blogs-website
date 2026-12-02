import { useEffect, useMemo, useRef, useState } from 'react';
import { curveBetween, easeInOut, estimateTextWidth, nodeRect, pointOnSegment, segmentBetween, type Point, type Rect, type Segment } from './geometry';
import { useTextWidth } from './useTextWidth';
import { packetHops } from './timeline';
import type { DiagramEdge, DiagramNode, Packet } from './types';
import styles from './Diagram.module.css';

/**
 * Time for a packet to cross one edge: slow enough to follow it with your eyes
 * and read its label while it moves. The same at every playback speed.
 */
export const HOP_MS = 1300;
/** A packet stays at its destination this long (in hops), fading out, so its label can be read. */
const LINGER_HOPS = 0.7;
/** Pause after the last packet lands before the step counts as finished. */
const TAIL_MS = 120;
/** Points used to draw the trail behind a moving packet (enough for curved edges). */
const TRAIL_SAMPLES = 12;
/** Label text size, in diagram units. */
const LABEL_SIZE = 12;
const LABEL_HEIGHT = 22;
/** Space between a packet and its label. */
const LABEL_GAP = 14;
/** Keep labels at least this far from the canvas edges. */
const EDGE_MARGIN = 4;
/** Pause between loop iterations. */
const LOOP_GAP_MS = 500;
/** With reduced motion, each packet is drawn once, still, this far along its last hop (near its destination). */
const STILL_AT = 0.7;
/** Share of a hop over which a label eases from one hop's placement to the next one's. */
const BLEND = 0.15;

interface PacketLayerProps {
  packets: readonly Packet[];
  /** The visible part of the canvas, so labels can be kept inside it. */
  bounds: Rect;
  nodesById: ReadonlyMap<string, DiagramNode>;
  /** Nodes on screen this step: labels steer clear of them. */
  visibleNodes: ReadonlySet<string>;
  edges: readonly DiagramEdge[];
  playing: boolean;
  loop: boolean;
  reducedMotion: boolean;
  onDone: () => void;
  /** Moments (in ms at 1x) the canvas wants to hear about, such as a packet landing. */
  milestones?: readonly number[];
  /** Called with the latest milestone passed. Infinity means "all of them" (reduced motion). */
  onMilestone?: (ms: number) => void;
}

/**
 * Animates packets along their paths with a single requestAnimationFrame
 * clock. Mount with a new `key` to restart. Pausing freezes the clock.
 * With reduced motion, every packet is drawn once, still, near where it
 * lands, with its label, so the step still shows what travels where.
 */
export function PacketLayer({
  packets,
  bounds,
  nodesById,
  visibleNodes,
  edges,
  playing,
  loop,
  reducedMotion,
  onDone,
  milestones = [],
  onMilestone,
}: PacketLayerProps) {
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const onMilestoneRef = useRef(onMilestone);
  onMilestoneRef.current = onMilestone;
  const milestonesRef = useRef(milestones);
  milestonesRef.current = milestones;
  const reachedRef = useRef(0);

  const totalMs =
    packets.reduce((max, p) => Math.max(max, ((p.delay ?? 0) + packetHops(p) + LINGER_HOPS) * HOP_MS), 0) + TAIL_MS;

  // Where each label sits, decided once per step so labels never jump between frames.
  const plans = useMemo(
    () => planLabels(packets, nodesById, visibleNodes, edges, reducedMotion),
    [packets, nodesById, visibleNodes, edges, reducedMotion],
  );

  useEffect(() => {
    if (reducedMotion || packets.length === 0) {
      onMilestoneRef.current?.(Infinity);
      if (!doneRef.current) {
        doneRef.current = true;
        onDoneRef.current();
      }
      return;
    }
    if (!playing) return;

    let frame = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      const dt = last === null ? 0 : now - last;
      last = now;
      // Always the natural pace: the speed setting only changes how long autoplay waits between steps.
      let next = elapsedRef.current + dt;
      const marks = milestonesRef.current;
      let reached = reachedRef.current;
      while (reached < marks.length && (marks[reached] ?? Infinity) <= next) reached++;
      if (reached !== reachedRef.current) {
        reachedRef.current = reached;
        onMilestoneRef.current?.(marks[reached - 1] ?? 0);
      }
      if (next >= totalMs) {
        if (!doneRef.current) {
          doneRef.current = true;
          onDoneRef.current();
        }
        if (loop) {
          next = -LOOP_GAP_MS;
        } else {
          elapsedRef.current = totalMs;
          setElapsed(totalMs);
          return;
        }
      }
      elapsedRef.current = next;
      setElapsed(next);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, loop, reducedMotion, packets.length, totalMs]);

  return (
    <g className={styles.packets} aria-hidden="true">
      {packets.map((packet, i) => {
        const position = reducedMotion ? stillPosition(packet, nodesById, edges) : packetPosition(packet, elapsed, nodesById, edges);
        if (!position) return null;
        return (
          <g key={i}>
            {position.trail.length > 1 && (
              <polyline
                className={styles.packetTrail}
                data-tone={packet.tone ?? 'request'}
                points={position.trail.map((p) => `${p.x},${p.y}`).join(' ')}
                opacity={position.opacity}
              />
            )}
            <PacketDot packet={packet} position={position} plan={plans[i] ?? DEFAULT_PLAN} bounds={bounds} />
          </g>
        );
      })}
    </g>
  );
}

interface Position extends Point {
  opacity: number;
  trail: Point[];
  /** Which hop the packet is on, how far along it is (0..1, unwarped), and the hop geometry. */
  hop: number;
  progress: number;
  hops: Segment[];
}

/** The segments a packet travels, one per hop. */
function hopSegments(packet: Packet, nodesById: ReadonlyMap<string, DiagramNode>, edges: readonly DiagramEdge[]): Segment[] | null {
  const segments: Segment[] = [];
  for (let i = 0; i + 1 < packet.path.length; i++) {
    const a = nodesById.get(packet.path[i] ?? '');
    const b = nodesById.get(packet.path[i + 1] ?? '');
    if (!a || !b) return null;
    segments.push(segmentBetween(a, b, curveBetween(edges, a.id, b.id)));
  }
  return segments.length > 0 ? segments : null;
}

function packetPosition(
  packet: Packet,
  elapsed: number,
  nodesById: ReadonlyMap<string, DiagramNode>,
  edges: readonly DiagramEdge[],
): Position | null {
  const hopCount = packetHops(packet);
  const local = elapsed / HOP_MS - (packet.delay ?? 0);
  if (hopCount === 0 || local < 0 || local >= hopCount + LINGER_HOPS) return null;
  const hops = hopSegments(packet, nodesById, edges);
  if (!hops) return null;

  // After arriving, the packet rests at its destination and fades, so its label stays readable.
  const arrived = local >= hopCount;
  const hop = arrived ? hopCount - 1 : Math.floor(local);
  const progress = arrived ? 1 : local - hop;
  const segment = hops[hop]!;
  const t = easeInOut(progress);
  const point = pointOnSegment(segment, t);
  const opacity = arrived ? Math.max(0, 1 - (local - hopCount) / LINGER_HOPS) : 1;
  // A short trail over the part of the current hop already travelled, so the direction is easy to follow.
  const trail = Array.from({ length: TRAIL_SAMPLES + 1 }, (_, i) => pointOnSegment(segment, (t * i) / TRAIL_SAMPLES));
  return { ...point, opacity, trail, hop, progress, hops };
}

/** Reduced motion: the packet, still, most of the way along its last hop, with no trail. */
function stillPosition(packet: Packet, nodesById: ReadonlyMap<string, DiagramNode>, edges: readonly DiagramEdge[]): Position | null {
  const hops = hopSegments(packet, nodesById, edges);
  if (!hops) return null;
  const hop = hops.length - 1;
  const point = pointOnSegment(hops[hop]!, STILL_AT);
  return { ...point, opacity: 1, trail: [], hop, progress: STILL_AT, hops };
}

/* ---------- Label placement ---------- */

/**
 * Per packet: which side of the path its label uses (above or right, or the
 * opposite side) and how many label-heights it steps further out. Chosen once
 * per step, so it never flips mid-flight.
 */
interface LabelPlan {
  side: 1 | -1;
  stack: number;
}

const DEFAULT_PLAN: LabelPlan = { side: 1, stack: 0 };

/**
 * The label's top-left corner relative to the packet, on hop `hop` at eased
 * progress `t`. Labels lead the packet as it leaves and trail it as it
 * arrives, so they stay clear of the boxes at both ends; on a vertical hop the
 * label sits beside the line instead of on it.
 */
function hopLabelOffset(hops: readonly Segment[], hop: number, t: number, width: number, plan: LabelPlan): Point {
  const segment = hops[hop]!;
  const dx = segment.end.x - segment.start.x;
  const dy = segment.end.y - segment.start.y;
  const count = hops.length;
  // +1 = label ahead of the packet, -1 = behind it, 0 = centred. Only the trip's ends need clearance.
  const slide = count === 1 ? 1 - 2 * t : hop === 0 ? 1 - t : hop === count - 1 ? -t : 0;
  const step = plan.stack * (LABEL_HEIGHT + 3);
  if (Math.abs(dx) >= Math.abs(dy)) {
    const centre = slide * (width / 2 - 6) * Math.sign(dx);
    const top = plan.side === 1 ? -(LABEL_GAP + LABEL_HEIGHT) - step : LABEL_GAP + step;
    return { x: centre - width / 2, y: top };
  }
  const top = -LABEL_HEIGHT / 2 + slide * (LABEL_HEIGHT / 2 + 2) * Math.sign(dy) + (plan.side === 1 ? step : -step);
  return { x: plan.side === 1 ? LABEL_GAP : -LABEL_GAP - width, y: top };
}

/** As above, blended across hop boundaries so the label glides around corners instead of jumping. */
function labelOffset(position: Pick<Position, 'hops' | 'hop' | 'progress'>, width: number, plan: LabelPlan): Point {
  const { hops, hop, progress } = position;
  const here = hopLabelOffset(hops, hop, easeInOut(progress), width, plan);
  if (hops.length < 2) return here;
  if (progress < BLEND && hop > 0) {
    const before = hopLabelOffset(hops, hop - 1, 1, width, plan);
    return mix(before, here, 0.5 + (0.5 * progress) / BLEND);
  }
  if (progress > 1 - BLEND && hop < hops.length - 1) {
    const after = hopLabelOffset(hops, hop + 1, 0, width, plan);
    return mix(here, after, (0.5 * (progress - (1 - BLEND))) / BLEND);
  }
  return here;
}

function mix(a: Point, b: Point, k: number): Point {
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}

function overlapArea(a: Rect, b: Rect): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

const CANDIDATES: readonly (LabelPlan & { cost: number })[] = [
  { side: 1, stack: 0, cost: 0 },
  { side: -1, stack: 0, cost: 220 },
  { side: 1, stack: 1, cost: 700 },
  { side: -1, stack: 1, cost: 820 },
  { side: 1, stack: 2, cost: 1400 },
];

/**
 * Picks each label's plan by sampling where it will be over its whole trip
 * and scoring how much it would cover components and the labels already
 * placed for packets travelling at the same time (or, with reduced motion,
 * at its single still position).
 */
export function planLabels(
  packets: readonly Packet[],
  nodesById: ReadonlyMap<string, DiagramNode>,
  visibleNodes: ReadonlySet<string>,
  edges: readonly DiagramEdge[],
  still: boolean,
): LabelPlan[] {
  const boxes = [...visibleNodes].map((id) => nodesById.get(id)).filter((n): n is DiagramNode => Boolean(n)).map(nodeRect);
  const placed: { at: number; rect: Rect }[] = [];
  return packets.map((packet) => {
    if (!packet.label) return DEFAULT_PLAN;
    const hops = hopSegments(packet, nodesById, edges);
    if (!hops) return DEFAULT_PLAN;
    const width = estimateTextWidth(packet.label, LABEL_SIZE) + 16;
    const delay = packet.delay ?? 0;
    // Sample moments, in hops since the step began.
    const samples: { at: number; position: Pick<Position, 'hops' | 'hop' | 'progress'> & Point }[] = [];
    if (still) {
      const hop = hops.length - 1;
      samples.push({ at: 0, position: { ...pointOnSegment(hops[hop]!, STILL_AT), hops, hop, progress: STILL_AT } });
    } else {
      const steps = Math.max(6, hops.length * 6);
      for (let k = 0; k <= steps; k++) {
        const local = (k / steps) * hops.length;
        const hop = Math.min(hops.length - 1, Math.floor(local));
        const progress = local - hop;
        samples.push({ at: delay + local, position: { ...pointOnSegment(hops[hop]!, easeInOut(progress)), hops, hop, progress } });
      }
    }
    let best = CANDIDATES[0]!;
    let bestScore = Infinity;
    for (const candidate of CANDIDATES) {
      let score = candidate.cost;
      for (const { at, position } of samples) {
        const offset = labelOffset(position, width, candidate);
        const rect = { x: position.x + offset.x, y: position.y + offset.y, w: width, h: LABEL_HEIGHT };
        for (const box of boxes) score += overlapArea(rect, box) / samples.length;
        for (const other of placed) {
          if (Math.abs(other.at - at) < 0.2) score += (1.5 * overlapArea(rect, other.rect)) / samples.length;
        }
      }
      if (score < bestScore) {
        bestScore = score;
        best = candidate;
      }
    }
    for (const { at, position } of samples) {
      const offset = labelOffset(position, width, best);
      placed.push({ at, rect: { x: position.x + offset.x, y: position.y + offset.y, w: width, h: LABEL_HEIGHT } });
    }
    return { side: best.side, stack: best.stack };
  });
}

function PacketDot({ packet, position, plan, bounds }: { packet: Packet; position: Position; plan: LabelPlan; bounds: Rect }) {
  const tone = packet.tone ?? 'request';
  const { x, y, opacity } = position;
  const [labelRef, labelTextWidth] = useTextWidth(packet.label, packet.label ? estimateTextWidth(packet.label, LABEL_SIZE) : 0);
  const labelWidth = packet.label ? labelTextWidth + 16 : 0;
  const offset = packet.label ? labelOffset(position, labelWidth, plan) : { x: 0, y: 0 };
  // Always inside the visible frame.
  const left = Math.min(Math.max(x + offset.x, bounds.x + EDGE_MARGIN), bounds.x + bounds.w - labelWidth - EDGE_MARGIN) - x;
  const top = Math.min(Math.max(y + offset.y, bounds.y + EDGE_MARGIN), bounds.y + bounds.h - EDGE_MARGIN - LABEL_HEIGHT) - y;
  return (
    <g className={styles.packet} data-tone={tone} transform={`translate(${x} ${y})`} opacity={opacity}>
      <circle r={12} className={styles.packetHalo} />
      <circle r={6.5} />
      {packet.label && (
        <g className={styles.packetLabel} transform={`translate(${left} ${top})`}>
          <rect width={labelWidth} height={LABEL_HEIGHT} rx={6} />
          <text ref={labelRef} x={labelWidth / 2} y={15}>
            {packet.label}
          </text>
        </g>
      )}
    </g>
  );
}
