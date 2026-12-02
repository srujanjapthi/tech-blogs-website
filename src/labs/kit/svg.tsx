import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { NodeIcon } from '@/engine/diagram/icons';
import type { NodeKind } from '@/engine/diagram/types';
import styles from './Lab.module.css';

export type SimTone = 'neutral' | 'ok' | 'warn' | 'error' | 'busy' | 'off';

interface SimNodeProps {
  /** Centre position. */
  x: number;
  y: number;
  w?: number;
  h?: number;
  kind: NodeKind;
  label: string;
  sublabel?: string;
  tone?: SimTone;
  /** Makes the node a button (e.g. "click to crash this server"). */
  onClick?: () => void;
  ariaLabel?: string;
  /** Extra SVG drawn inside the node's coordinate space (bars, counters). */
  children?: ReactNode;
}

/** A node drawn in the same visual language as the story diagrams. */
export function SimNode({ x, y, w = 132, h = 56, kind, label, sublabel, tone = 'neutral', onClick, ariaLabel, children }: SimNodeProps) {
  const interactive = Boolean(onClick);
  const labelY = h / 2 + (sublabel ? -3 : 4.5);
  return (
    <g
      className={styles.simNode}
      data-tone={tone}
      data-interactive={interactive}
      transform={`translate(${x - w / 2} ${y - h / 2})`}
      {...(interactive && {
        role: 'button',
        tabIndex: 0,
        'aria-label': ariaLabel ?? label,
        onClick,
        onKeyDown: (e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick?.();
          }
        },
      })}
    >
      <rect className={styles.simNodeBox} width={w} height={h} rx={10} />
      <g className={styles.simNodeIcon}>
        <NodeIcon kind={kind} x={12} y={h / 2 - 10} />
      </g>
      <text className={styles.simNodeLabel} x={40} y={labelY}>
        {label}
      </text>
      {sublabel && (
        <text className={styles.simNodeSublabel} x={40} y={labelY + 15}>
          {sublabel}
        </text>
      )}
      {children}
    </g>
  );
}

export type DotTone = 'request' | 'response' | 'error' | 'data' | 'event';

export function SimDot({ x, y, tone = 'request', r = 4.5 }: { x: number; y: number; tone?: DotTone; r?: number }) {
  return <circle className={styles.simDot} data-tone={tone} cx={x} cy={y} r={r} />;
}

export function SimLine({ x1, y1, x2, y2, active = false, dashed = false }: { x1: number; y1: number; x2: number; y2: number; active?: boolean; dashed?: boolean }) {
  return (
    <line
      className={styles.simLine}
      data-active={active}
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      strokeDasharray={dashed ? '5 5' : undefined}
    />
  );
}

/** Root SVG with the blueprint dot-grid background. `className` can replace the default sizing (e.g. a narrow layout). */
export function SimCanvas({ width, height, label, className, children }: { width: number; height: number; label: string; className?: string; children: ReactNode }) {
  const gridId = useId().replace(/:/g, '') + '-grid';
  return (
    <svg className={className ? `${styles.simCanvas} ${className}` : styles.simCanvas} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
      <defs>
        <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" className={styles.gridDot} />
        </pattern>
      </defs>
      <rect width={width} height={height} fill={`url(#${gridId})`} />
      {children}
    </svg>
  );
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
