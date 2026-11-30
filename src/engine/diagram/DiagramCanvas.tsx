import { useId, useMemo, type KeyboardEvent } from 'react';
import { NodeIcon } from './icons';
import {
  estimateTextWidth,
  nodeRect,
  segmentBetween,
  segmentMidpoint,
  segmentToPath,
} from './geometry';
import { PacketLayer } from './PacketLayer';
import type { SceneState } from './timeline';
import type { DiagramEdge, DiagramGroup, DiagramNode, DiagramSpec, NodeState } from './types';
import styles from './Diagram.module.css';

interface DiagramCanvasProps {
  spec: DiagramSpec;
  scene: SceneState;
  /** Changing this restarts the packet animation. */
  runKey: number;
  playing: boolean;
  speed: number;
  reducedMotion: boolean;
  onAnimationDone: () => void;
  label: string;
  selectedNodeId: string | null;
  onNodeSelect: (id: string) => void;
}

export function DiagramCanvas({
  spec,
  scene,
  runKey,
  playing,
  speed,
  reducedMotion,
  onAnimationDone,
  label,
  selectedNodeId,
  onNodeSelect,
}: DiagramCanvasProps) {
  const uid = useId().replace(/:/g, '');
  const { visible, step } = scene;
  const nodesById = useMemo(() => new Map(spec.nodes.map((n) => [n.id, n])), [spec.nodes]);
  const edges = spec.edges ?? [];
  const focus = step.focus && step.focus.length > 0 ? new Set(step.focus) : null;
  // Edges a packet travels this step stay highlighted after it lands, so the
  // learner can still see what just happened once the animation is over.
  const activeEdges = useMemo(() => {
    const active = new Set(step.activeEdges ?? []);
    for (const packet of step.packets ?? []) {
      for (let i = 1; i < packet.path.length; i++) {
        const a = packet.path[i - 1];
        const b = packet.path[i];
        const edge = edges.find((e) => (e.from === a && e.to === b) || (e.from === b && e.to === a));
        if (edge) active.add(edge.id);
      }
    }
    return active;
  }, [step, edges]);

  return (
    <svg
      className={styles.canvas}
      viewBox={`0 0 ${spec.width} ${spec.height}`}
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <pattern id={`${uid}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" className={styles.gridDot} />
        </pattern>
        <marker
          id={`${uid}-arrow`}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" className={styles.arrow} />
        </marker>
        <marker
          id={`${uid}-arrow-active`}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" className={styles.arrowActive} />
        </marker>
      </defs>

      <rect width={spec.width} height={spec.height} fill={`url(#${uid}-grid)`} />

      {(spec.groups ?? []).map((g) => (
        <GroupBox key={g.id} group={g} visible={visible.has(g.id)} />
      ))}

      {edges.map((e) => {
        const from = nodesById.get(e.from);
        const to = nodesById.get(e.to);
        if (!from || !to) return null;
        const shown = visible.has(e.id) && visible.has(from.id) && visible.has(to.id);
        return (
          <EdgeLine
            key={e.id}
            edge={e}
            from={from}
            to={to}
            visible={shown}
            active={activeEdges.has(e.id)}
            markerId={`${uid}-arrow`}
          />
        );
      })}

      {spec.nodes.map((n) => (
        <NodeBox
          key={n.id}
          node={n}
          visible={visible.has(n.id)}
          dimmed={visible.has(n.id) && focus !== null && !focus.has(n.id)}
          focused={focus?.has(n.id) ?? false}
          state={step.nodeState?.[n.id]}
          selected={selectedNodeId === n.id}
          onSelect={n.info ? onNodeSelect : undefined}
        />
      ))}

      <PacketLayer
        key={runKey}
        packets={step.packets ?? []}
        nodesById={nodesById}
        edges={edges}
        playing={playing}
        speed={speed}
        loop={step.loop ?? false}
        reducedMotion={reducedMotion}
        onDone={onAnimationDone}
      />
    </svg>
  );
}

function GroupBox({ group, visible }: { group: DiagramGroup; visible: boolean }) {
  return (
    <g className={styles.group} data-visible={visible}>
      <rect x={group.x} y={group.y} width={group.w} height={group.h} rx={12} />
      <text x={group.x + 12} y={group.y + 18}>
        {group.label}
      </text>
    </g>
  );
}

interface EdgeLineProps {
  edge: DiagramEdge;
  from: DiagramNode;
  to: DiagramNode;
  visible: boolean;
  active: boolean;
  markerId: string;
}

function EdgeLine({ edge, from, to, visible, active, markerId }: EdgeLineProps) {
  const seg = segmentBetween(from, to, edge.curve);
  const marker = `url(#${markerId}${active ? '-active' : ''})`;
  const mid = segmentMidpoint(seg);
  const labelWidth = edge.label ? estimateTextWidth(edge.label, 11) + 12 : 0;

  return (
    <g className={styles.edge} data-visible={visible} data-active={active}>
      <path
        d={segmentToPath(seg)}
        className={edge.dashed ? undefined : styles.drawable}
        pathLength={edge.dashed ? undefined : 1}
        strokeDasharray={edge.dashed ? '5 5' : undefined}
        markerEnd={marker}
        markerStart={edge.both ? marker : undefined}
      />
      {edge.label && (
        <g className={styles.edgeLabel}>
          <rect x={mid.x - labelWidth / 2} y={mid.y - 9} width={labelWidth} height={18} rx={9} />
          <text x={mid.x} y={mid.y + 4}>
            {edge.label}
          </text>
        </g>
      )}
    </g>
  );
}

interface NodeBoxProps {
  node: DiagramNode;
  visible: boolean;
  dimmed: boolean;
  focused: boolean;
  state: NodeState | undefined;
  selected: boolean;
  onSelect: ((id: string) => void) | undefined;
}

function NodeBox({ node, visible, dimmed, focused, state, selected, onSelect }: NodeBoxProps) {
  const rect = nodeRect(node);
  const tone = state?.tone ?? 'neutral';
  const hasSub = Boolean(node.sublabel);
  const labelY = rect.h / 2 + (hasSub ? -3 : 4.5);
  const badgeWidth = state?.badge ? estimateTextWidth(state.badge, 10.5) + 14 : 0;
  const interactive = Boolean(onSelect) && visible;
  const select = () => onSelect?.(node.id);

  return (
    <g
      className={styles.node}
      data-visible={visible}
      data-dimmed={dimmed}
      data-focused={focused}
      data-tone={tone}
      data-selected={selected}
      data-interactive={interactive}
      transform={`translate(${rect.x} ${rect.y})`}
      {...(interactive && {
        role: 'button',
        tabIndex: 0,
        'aria-label': `${node.label}: show details`,
        'aria-pressed': selected,
        onClick: select,
        onKeyDown: (e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            select();
          }
        },
      })}
    >
      <g className={styles.nodeInner}>
      <rect className={styles.nodeBox} width={rect.w} height={rect.h} rx={10} />
      <g className={styles.nodeIcon}>
        <NodeIcon kind={node.kind} x={12} y={rect.h / 2 - 10} />
      </g>
      <text className={styles.nodeLabel} x={40} y={labelY}>
        {node.label}
      </text>
      {hasSub && (
        <text className={styles.nodeSublabel} x={40} y={labelY + 15}>
          {node.sublabel}
        </text>
      )}
      {state?.badge && (
        <g key={state.badge} className={styles.badge} transform={`translate(${rect.w - badgeWidth + 8} -9)`}>
          <rect width={badgeWidth} height={18} rx={9} />
          <text x={badgeWidth / 2} y={12.5}>
            {state.badge}
          </text>
        </g>
      )}
      {state?.note && (
        <text key={state.note} className={styles.nodeNote} x={rect.w / 2} y={rect.h + 17}>
          {state.note}
        </text>
      )}
      </g>
    </g>
  );
}
