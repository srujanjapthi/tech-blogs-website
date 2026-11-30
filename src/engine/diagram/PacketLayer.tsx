import { useEffect, useRef, useState } from 'react';
import { curveBetween, easeInOut, estimateTextWidth, pointOnSegment, segmentBetween } from './geometry';
import { packetHops } from './timeline';
import type { DiagramEdge, DiagramNode, Packet } from './types';
import styles from './Diagram.module.css';

/** Time for a packet to cross one edge at 1x speed: quick, but slow enough to follow. */
export const HOP_MS = 315;
/** Pause after the last packet lands before the step counts as finished. */
const TAIL_MS = 90;
/** Pause between loop iterations. */
const LOOP_GAP_MS = 500;

interface PacketLayerProps {
  packets: readonly Packet[];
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
    packets.reduce((max, p) => Math.max(max, ((p.delay ?? 0) + packetHops(p)) * HOP_MS), 0) + TAIL_MS;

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
        return <PacketDot key={i} packet={packet} x={position.x} y={position.y} />;
      })}
    </g>
  );
}

function packetPosition(
  packet: Packet,
  elapsed: number,
  nodesById: ReadonlyMap<string, DiagramNode>,
  edges: readonly DiagramEdge[],
): { x: number; y: number } | null {
  const hops = packetHops(packet);
  const local = elapsed / HOP_MS - (packet.delay ?? 0);
  if (hops === 0 || local < 0 || local >= hops) return null;

  const hopIndex = Math.floor(local);
  const a = nodesById.get(packet.path[hopIndex] ?? '');
  const b = nodesById.get(packet.path[hopIndex + 1] ?? '');
  if (!a || !b) return null;

  const segment = segmentBetween(a, b, curveBetween(edges, a.id, b.id));
  return pointOnSegment(segment, easeInOut(local - hopIndex));
}

function PacketDot({ packet, x, y }: { packet: Packet; x: number; y: number }) {
  const tone = packet.tone ?? 'request';
  const width = packet.label ? estimateTextWidth(packet.label, 10.5) + 14 : 0;
  return (
    <g className={styles.packet} data-tone={tone} transform={`translate(${x} ${y})`}>
      <circle r={11} className={styles.packetHalo} />
      <circle r={6} />
      {packet.label && (
        <g transform={`translate(${-width / 2} -27)`}>
          <rect width={width} height={18} rx={4} />
          <text x={width / 2} y={12.5}>
            {packet.label}
          </text>
        </g>
      )}
    </g>
  );
}
