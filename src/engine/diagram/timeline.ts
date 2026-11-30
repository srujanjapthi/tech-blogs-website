import type { DiagramSpec, DiagramStep, Packet } from './types';

/** Everything the canvas needs to render one step. */
export interface SceneState {
  visible: ReadonlySet<string>;
  step: DiagramStep;
}

/** Ids of every node, edge and group that starts visible. */
function initiallyVisible(spec: DiagramSpec): Set<string> {
  const visible = new Set<string>();
  for (const n of spec.nodes) if (!n.hidden) visible.add(n.id);
  for (const e of spec.edges ?? []) if (!e.hidden) visible.add(e.id);
  for (const g of spec.groups ?? []) if (!g.hidden) visible.add(g.id);
  return visible;
}

/**
 * Replays `show`/`hide` from step 0 up to and including `index`.
 * Visibility is cumulative; all other step properties apply to their own step only.
 */
export function resolveVisibility(spec: DiagramSpec, index: number): Set<string> {
  const visible = initiallyVisible(spec);
  const last = Math.min(index, spec.steps.length - 1);
  for (let i = 0; i <= last; i++) {
    const step = spec.steps[i];
    if (!step) continue;
    for (const id of step.show ?? []) visible.add(id);
    for (const id of step.hide ?? []) visible.delete(id);
  }
  return visible;
}

export function resolveScene(spec: DiagramSpec, index: number): SceneState {
  const clamped = Math.max(0, Math.min(index, spec.steps.length - 1));
  const step = spec.steps[clamped];
  if (!step) throw new Error('Diagram has no steps');
  return { visible: resolveVisibility(spec, clamped), step };
}

export function packetHops(packet: Packet): number {
  return Math.max(0, packet.path.length - 1);
}

/** Length of a step's packet animation, measured in hops. */
export function stepDurationInHops(step: DiagramStep): number {
  let max = 0;
  for (const p of step.packets ?? []) {
    max = Math.max(max, (p.delay ?? 0) + packetHops(p));
  }
  return max;
}
