import { useEffect, useRef, useState } from 'react';
import { curveBetween, easeInOut, estimateTextWidth, pointOnSegment, segmentBetween } from './geometry';
import { useTextWidth } from './useTextWidth';
import { packetHops } from './timeline';
import type { DiagramEdge, DiagramNode, Packet } from './types';
import styles from './Diagram.module.css';

/** Time for a packet to cross one edge at 1x speed: slow enough to follow with your eyes and read its label. */
export const HOP_MS = 560;
/** A packet stays at its destination this long (in hops), fading out, so its label can be read. */
const LINGER_HOPS = 0.7;
/** Pause after the last packet lands before the step counts as finished. */
const TAIL_MS = 120;
/** Points used to draw the trail behind a moving packet (enough for curved edges). */
const TRAIL_SAMPLES = 12;
/** Label text size, in diagram units. */
const LABEL_SIZE = 12;
/** Keep labels at least this far from the canvas edges. */
const EDGE_MARGIN = 4;
/** Pause between loop iterations. */
const LOOP_GAP_MS = 500;

interface PacketLayerProps {
  packets: readonly Packet[];
  /** The visible part of the canvas, so labels can be kept inside it. */
  bounds: { x: number; y: number; w: number; h: number };
  nodesById: ReadonlyMap<string, DiagramNode>;
  edges: readonly DiagramEdge[];
  playing: boolean;
  speed: number;
  loop: boolean;
  reducedMotion: boolean;
  onDone: () => void;
}

/**
 * Animates packets along their paths with a single requestAnimationFrame
 * clock. Mount with a new `key` to restart. Pausing freezes the clock.
 */
export function PacketLayer({
  packets,
  bounds,
  nodesById,
  edges,
  playing,
  speed,
  loop,
  reducedMotion,
  onDone,
}: PacketLayerProps) {
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const totalMs =
    packets.reduce((max, p) => Math.max(max, ((p.delay ?? 0) + packetHops(p) + LINGER_HOPS) * HOP_MS), 0) + TAIL_MS;

  useEffect(() => {
    if (reducedMotion || packets.length === 0) {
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
      let next = elapsedRef.current + dt * speed;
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
  }, [playing, speed, loop, reducedMotion, packets.length, totalMs]);

  if (reducedMotion) return null;

  return (
    <g className={styles.packets} aria-hidden="true">
      {packets.map((packet, i) => {
        const position = packetPosition(packet, elapsed, nodesById, edges);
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
            <PacketDot packet={packet} position={position} bounds={bounds} />
          </g>
        );
      })}
    </g>
  );
}

function packetPosition(
  packet: Packet,
  elapsed: number,
  nodesById: ReadonlyMap<string, DiagramNode>,
  edges: readonly DiagramEdge[],
): { x: number; y: number; opacity: number; trail: { x: number; y: number }[] } | null {
  const hops = packetHops(packet);
  const local = elapsed / HOP_MS - (packet.delay ?? 0);
  if (hops === 0 || local < 0 || local >= hops + LINGER_HOPS) return null;

  // After arriving, the packet rests at its destination and fades, so its label stays readable.
  const arrived = local >= hops;
  const hopIndex = arrived ? hops - 1 : Math.floor(local);
  const a = nodesById.get(packet.path[hopIndex] ?? '');
  const b = nodesById.get(packet.path[hopIndex + 1] ?? '');
  if (!a || !b) return null;

  const segment = segmentBetween(a, b, curveBetween(edges, a.id, b.id));
  const t = arrived ? 1 : easeInOut(local - hopIndex);
  const point = pointOnSegment(segment, t);
  const opacity = arrived ? Math.max(0, 1 - (local - hops) / LINGER_HOPS) : 1;
  // A short trail over the part of the current hop already travelled, so the direction is easy to follow.
  const trail = Array.from({ length: TRAIL_SAMPLES + 1 }, (_, i) => pointOnSegment(segment, (t * i) / TRAIL_SAMPLES));
  return { ...point, opacity, trail };
}

function PacketDot({
  packet,
  position,
  bounds,
}: {
  packet: Packet;
  position: { x: number; y: number; opacity: number };
  bounds: { x: number; y: number; w: number; h: number };
}) {
  const tone = packet.tone ?? 'request';
  const { x, y, opacity } = position;
  const [labelRef, labelTextWidth] = useTextWidth(packet.label, packet.label ? estimateTextWidth(packet.label, LABEL_SIZE) : 0);
  const labelWidth = packet.label ? labelTextWidth + 16 : 0;
  const labelHeight = 22;
  // Above the packet by default; below it when there is no room at the top. Always inside the canvas.
  const above = y - 16 - labelHeight >= bounds.y + EDGE_MARGIN;
  const labelY = above ? -16 - labelHeight : 16;
  const left =
    Math.min(Math.max(x - labelWidth / 2, bounds.x + EDGE_MARGIN), bounds.x + bounds.w - labelWidth - EDGE_MARGIN) - x;
  const clampedY = Math.min(labelY, bounds.y + bounds.h - EDGE_MARGIN - labelHeight - y);
  return (
    <g className={styles.packet} data-tone={tone} transform={`translate(${x} ${y})`} opacity={opacity}>
      <circle r={12} className={styles.packetHalo} />
      <circle r={6.5} />
      {packet.label && (
        <g className={styles.packetLabel} transform={`translate(${left} ${clampedY})`}>
          <rect width={labelWidth} height={labelHeight} rx={6} />
          <text ref={labelRef} x={labelWidth / 2} y={15}>
            {packet.label}
          </text>
        </g>
      )}
    </g>
  );
}
