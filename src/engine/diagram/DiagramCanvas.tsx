import { useId, useMemo, useState, type KeyboardEvent } from 'react';

import { NodeIcon } from './icons';
import {
  CLASS_BOX,
  cameraOffset,
  contentBounds,
  estimateTextWidth,
  nodeRect,
  segmentBetween,
  segmentMidpoint,
  segmentToPath,
} from './geometry';
import { HOP_MS, PacketLayer } from './PacketLayer';
import { deferredStates, type SceneState } from './timeline';
import type { DiagramEdge, DiagramGroup, DiagramNode, DiagramSpec, DiagramStep, NodeState } from './types';
import styles from './Diagram.module.css';
import { useTextWidth } from './useTextWidth';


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
  /** Components that appeared or changed state since the previous step; they pulse once. */
  changedIds?: ReadonlySet<string>;
  /** The step before this one: components keep its look until the packet that changes them lands. */
  previousStep?: DiagramStep;
}

/** Which way packets cross an active edge this step. */
type EdgeDirection = 'forward' | 'back' | 'both';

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
  changedIds,
  previousStep,
}: DiagramCanvasProps) {
  // Hovering a component highlights it and its direct connections, and fades the rest.
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const uid = useId().replace(/:/g, '');
  const { visible, step } = scene;
  const nodesById = useMemo(() => new Map(spec.nodes.map((n) => [n.id, n])), [spec.nodes]);
  const edges = spec.edges ?? [];
  // Draw only the area the diagram uses (stable across steps), so it fills the width.
  const bounds = useMemo(() => contentBounds(spec), [spec]);
  // Diagrams that build up step by step reserve room for the finished picture.
  // Pan (never zoom) so whatever is visible now sits in the middle instead of
  // off to one side; once most of the picture is showing, stay put.
  const camera = useMemo(() => cameraOffset(spec, visible, bounds), [spec, visible, bounds]);
  const focus = step.focus && step.focus.length > 0 ? new Set(step.focus) : null;
  // Edges a packet travels this step stay highlighted after it lands, so the
  // learner can still see what just happened once the animation is over. The
  // arrowhead points the way this step's packets travel (a reply flips it).
  const activeEdges = useMemo(() => {
    const active = new Map<string, EdgeDirection>();
    for (const id of step.activeEdges ?? []) active.set(id, 'forward');
    const fromPackets = new Map<string, EdgeDirection>();
    for (const packet of step.packets ?? []) {
      for (let i = 1; i < packet.path.length; i++) {
        const a = packet.path[i - 1];
        const b = packet.path[i];
        const edge = edges.find((e) => (e.from === a && e.to === b) || (e.from === b && e.to === a));
        if (!edge) continue;
        const way: EdgeDirection = edge.from === a ? 'forward' : 'back';
        const before = fromPackets.get(edge.id);
        fromPackets.set(edge.id, before && before !== way ? 'both' : way);
      }
    }
    for (const [id, way] of fromPackets) active.set(id, way);
    return active;
  }, [step, edges]);

  // A component whose new state is caused by a packet keeps its previous look until that packet lands.
  const deferred = useMemo(() => {
    const byNode = new Map<string, number>();
    for (const [id, hops] of deferredStates(step)) byNode.set(id, hops * HOP_MS);
    return byNode;
  }, [step]);
  const milestones = useMemo(() => [...new Set(deferred.values())].sort((a, b) => a - b), [deferred]);
  const [reached, setReached] = useState({ key: runKey, ms: -1 });
  const reachedMs = reducedMotion ? Infinity : reached.key === runKey ? reached.ms : -1;
  const landed = (id: string) => {
    const at = deferred.get(id);
    return at === undefined || reachedMs >= at;
  };
  const visibleNodes = useMemo(() => new Set(spec.nodes.filter((n) => visible.has(n.id)).map((n) => n.id)), [spec.nodes, visible]);

  const related = useMemo(() => {
    if (!hoveredId) return null;
    const nodes = new Set([hoveredId]);
    const edgeIds = new Set<string>();
    for (const e of edges) {
      if (!visible.has(e.id)) continue;
      if (e.from === hoveredId || e.to === hoveredId) {
        edgeIds.add(e.id);
        nodes.add(e.from);
        nodes.add(e.to);
      }
    }
    return { nodes, edgeIds };
  }, [hoveredId, edges, visible]);

  return (
    <svg
      className={styles.canvas}
      viewBox={`${bounds.x} ${bounds.y} ${bounds.w} ${bounds.h}`}
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
      data-hovering={related !== null}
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
        {/* UML relationship markers, plain and active. */}
        {(['', '-active'] as const).map((variant) => (
          <g key={variant}>
            <marker id={`${uid}-tri${variant}`} viewBox="0 0 14 14" refX="13" refY="7" markerWidth="13" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
              <path d="M 1 1 L 13 7 L 1 13 z" className={variant ? styles.umlMarkerActive : styles.umlMarker} />
            </marker>
            <marker id={`${uid}-diamond${variant}`} viewBox="0 0 20 12" refX="19" refY="6" markerWidth="22" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
              <path d="M 1 6 L 10 1 L 19 6 L 10 11 z" className={variant ? styles.umlFillActive : styles.umlFill} />
            </marker>
            <marker id={`${uid}-odiamond${variant}`} viewBox="0 0 20 12" refX="19" refY="6" markerWidth="22" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
              <path d="M 1 6 L 10 1 L 19 6 L 10 11 z" className={variant ? styles.umlMarkerActive : styles.umlMarker} />
            </marker>
            <marker id={`${uid}-open${variant}`} viewBox="0 0 12 12" refX="11" refY="6" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
              <path d="M 1 1 L 11 6 L 1 11" className={variant ? styles.umlOpenActive : styles.umlOpen} />
            </marker>
          </g>
        ))}
      </defs>

      <rect className={styles.gridRect} x={bounds.x} y={bounds.y} width={bounds.w} height={bounds.h} fill={`url(#${uid}-grid)`} />

      <g className={styles.camera} data-instant={reducedMotion || undefined} style={{ transform: `translate(${camera.x}px, ${camera.y}px)` }}>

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
            direction={activeEdges.get(e.id)}
            faded={related !== null && !related.edgeIds.has(e.id)}
            markerId={`${uid}-arrow`}
            uid={uid}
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
          state={landed(n.id) ? step.nodeState?.[n.id] : previousStep?.nodeState?.[n.id]}
          selected={selectedNodeId === n.id}
          onSelect={n.info ? onNodeSelect : undefined}
          faded={related !== null && !related.nodes.has(n.id)}
          pulse={!reducedMotion && (changedIds?.has(n.id) ?? false) && landed(n.id)}
          pulseKey={runKey}
          onHover={reducedMotion ? undefined : setHoveredId}
        />
      ))}

      <PacketLayer
        key={runKey}
        packets={step.packets ?? []}
        // Labels stay inside the visible frame, which moves with the camera.
        bounds={{ ...bounds, x: bounds.x - camera.x, y: bounds.y - camera.y }}
        nodesById={nodesById}
        visibleNodes={visibleNodes}
        edges={edges}
        playing={playing}
        speed={speed}
        loop={step.loop ?? false}
        reducedMotion={reducedMotion}
        onDone={onAnimationDone}
        milestones={milestones}
        onMilestone={(ms) => setReached((prev) => ({ key: runKey, ms: Math.max(prev.key === runKey ? prev.ms : -1, ms) }))}
      />
      </g>
    </svg>
  );
}

function GroupBox({ group, visible }: { group: DiagramGroup; visible: boolean }) {
  // Uppercase with letter spacing: estimate generously, then fit the tab to the measured text.
  const [labelRef, labelWidth] = useTextWidth(group.label, estimateTextWidth(group.label.toUpperCase(), 10.5) + group.label.length * 0.42);
  const tabY = Math.max(group.y - 9, 2);
  return (
    <g className={styles.group} data-visible={visible}>
      <rect className={styles.groupBox} x={group.x} y={group.y} width={group.w} height={group.h} rx={12} />
      {/* The label sits on a small tab on the group's top edge, clear of the content inside. */}
      <rect className={styles.groupTab} x={group.x + 12} y={tabY} width={labelWidth + 16} height={18} rx={5} />
      <text ref={labelRef} x={group.x + 20} y={tabY + 12.5}>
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
  direction: EdgeDirection | undefined;
  faded: boolean;
  markerId: string;
  uid: string;
}

/** Markers and line style for each UML relationship (see UmlRelation in types.ts). */
function umlStyle(relation: NonNullable<DiagramEdge['relation']>, uid: string, active: boolean) {
  const v = active ? '-active' : '';
  switch (relation) {
    case 'inherits':
      return { dashed: false, end: `url(#${uid}-tri${v})`, start: undefined };
    case 'implements':
      return { dashed: true, end: `url(#${uid}-tri${v})`, start: undefined };
    case 'composition':
      return { dashed: false, end: undefined, start: `url(#${uid}-diamond${v})` };
    case 'aggregation':
      return { dashed: false, end: undefined, start: `url(#${uid}-odiamond${v})` };
    case 'association':
      return { dashed: false, end: `url(#${uid}-open${v})`, start: undefined };
    case 'dependency':
      return { dashed: true, end: `url(#${uid}-open${v})`, start: undefined };
  }
}

function EdgeLine({ edge, from, to, visible, active, direction, faded, markerId, uid }: EdgeLineProps) {
  const seg = segmentBetween(from, to, edge.curve);
  const marker = `url(#${markerId}${active ? '-active' : ''})`;
  // Plain arrows point where this step's packets go: at "from" when a reply travels back, at both ends when both ways.
  const way = active && !edge.both ? (direction ?? 'forward') : null;
  const markerEnd = way === 'back' ? undefined : marker;
  const markerStart = edge.both || way === 'back' || way === 'both' ? marker : undefined;
  const uml = edge.relation ? umlStyle(edge.relation, uid, active) : null;
  const dashed = uml ? uml.dashed : edge.dashed;
  const mid = segmentMidpoint(seg);
  const [labelRef, labelTextWidth] = useTextWidth(edge.label, edge.label ? estimateTextWidth(edge.label, 11) : 0);
  const labelWidth = edge.label ? labelTextWidth + 12 : 0;
  // Multiplicity labels sit just off each end of the line.
  const endLabel = (text: string | undefined, at: 'start' | 'end') => {
    if (!text) return null;
    const a = at === 'start' ? seg.start : seg.end;
    const b = at === 'start' ? seg.end : seg.start;
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const ux = (b.x - a.x) / len;
    const uy = (b.y - a.y) / len;
    // Close to its own end, and never past the middle of a short line.
    const along = Math.min(20, len * 0.28);
    return (
      <text className={styles.multiplicity} x={a.x + ux * along - uy * 15} y={a.y + uy * along + ux * 15 + 4}>
        {text}
      </text>
    );
  };

  return (
    <g className={styles.edge} data-visible={visible} data-active={active} data-faded={faded} data-relation={edge.relation}>
      <path
        d={segmentToPath(seg)}
        className={dashed ? undefined : styles.drawable}
        pathLength={dashed ? undefined : 1}
        strokeDasharray={dashed ? '5 5' : undefined}
        markerEnd={uml ? uml.end : markerEnd}
        markerStart={uml ? uml.start : markerStart}
      />
      {endLabel(edge.fromLabel, 'start')}
      {endLabel(edge.toLabel, 'end')}
      {edge.label && (
        <g className={styles.edgeLabel}>
          <rect x={mid.x - labelWidth / 2} y={mid.y - 9} width={labelWidth} height={18} rx={9} />
          <text ref={labelRef} x={mid.x} y={mid.y + 4}>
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
  faded: boolean;
  pulse: boolean;
  pulseKey: number;
  onHover: ((id: string | null) => void) | undefined;
}

function NodeBox({ node, visible, dimmed, focused, state, selected, onSelect, faded, pulse, pulseKey, onHover }: NodeBoxProps) {
  const rect = nodeRect(node);
  const tone = state?.tone ?? 'neutral';
  const hasSub = Boolean(node.sublabel);
  const labelY = rect.h / 2 + (hasSub ? -3 : 4.5);
  const [badgeRef, badgeTextWidth] = useTextWidth(state?.badge, state?.badge ? estimateTextWidth(state.badge, 10.5) : 0);
  const badgeWidth = state?.badge ? badgeTextWidth + 14 : 0;
  const interactive = Boolean(onSelect) && visible;
  const select = () => onSelect?.(node.id);

  return (
    <g
      className={styles.node}
      data-node-id={node.id}
      data-visible={visible}
      data-dimmed={dimmed}
      data-focused={focused}
      data-tone={tone}
      data-selected={selected}
      data-interactive={interactive}
      data-faded={faded}
      transform={`translate(${rect.x} ${rect.y})`}
      onPointerEnter={(e) => visible && e.pointerType === 'mouse' && onHover?.(node.id)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onHover?.(null)}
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
      {pulse && visible && <rect key={pulseKey} className={styles.pulse} x={-4} y={-4} width={rect.w + 8} height={rect.h + 8} rx={13} />}
      {node.members ? (
        <ClassBox node={node} w={rect.w} h={rect.h} />
      ) : (
        <>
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
        </>
      )}
      {state?.badge && (
        <g key={state.badge} className={styles.badge} transform={`translate(${rect.w - badgeWidth + 8} -9)`}>
          <rect width={badgeWidth} height={18} rx={9} />
          <text ref={badgeRef} x={badgeWidth / 2} y={12.5}>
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

/**
 * A UML class box: the name (with an optional «stereotype») in the header,
 * then compartments of members separated by "---" (fields, then methods).
 */
function ClassBox({ node, w, h }: { node: DiagramNode; w: number; h: number }) {
  const header = node.stereotype ? CLASS_BOX.headerWithStereotype : CLASS_BOX.header;
  const rows: { kind: 'line' | 'divider'; text: string; y: number }[] = [];
  let y = header;
  const members = node.members ?? [];
  if (members.length > 0) {
    rows.push({ kind: 'divider', text: '', y });
    y += CLASS_BOX.pad;
    for (const m of members) {
      if (m === '---') {
        y += CLASS_BOX.pad;
        rows.push({ kind: 'divider', text: '', y });
        y += CLASS_BOX.pad;
      } else {
        rows.push({ kind: 'line', text: m, y: y + CLASS_BOX.line - 4 });
        y += CLASS_BOX.line;
      }
    }
  }
  return (
    <>
      <rect className={styles.nodeBox} width={w} height={h} rx={8} />
      {node.stereotype && (
        <text className={styles.classStereotype} x={w / 2} y={16}>
          «{node.stereotype}»
        </text>
      )}
      <text
        className={styles.className}
        data-abstract={node.stereotype === 'abstract' || undefined}
        x={w / 2}
        y={node.stereotype ? 33 : 21}
      >
        {node.label}
      </text>
      {rows.map((r, i) =>
        r.kind === 'divider' ? (
          <line key={i} className={styles.classDivider} x1={0} x2={w} y1={r.y} y2={r.y} />
        ) : (
          <ClassMember key={i} text={r.text} y={r.y} />
        ),
      )}
    </>
  );
}

/**
 * One member line. UML underlines static members and italicizes abstract ones;
 * authors write them as "+ static count(): number" or "+ abstract area(): number"
 * and the keyword is replaced by the UML styling.
 */
function ClassMember({ text, y }: { text: string; y: number }) {
  const match = /^([+\-#~]\s+)?(static|abstract)\s+(.*)$/.exec(text);
  const modifier = match?.[2];
  const shown = match ? `${match[1] ?? ''}${match[3]}` : text;
  return (
    <text className={styles.classMember} data-modifier={modifier} x={12} y={y}>
      {shown}
    </text>
  );
}
