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

const OUTCOME_TONES = new Set(['ok', 'warn', 'error']);

/**
 * Nodes whose state in this step is caused by a packet, and when (in hops
 * from the start of the step) that packet lands. Until then the node keeps
 * the previous step's look, so a badge like "write OK" never appears before
 * the acknowledgements that cause it arrive.
 *
 * - A node that a packet travels to changes when the last such packet lands,
 *   unless it is also the node starting the step's first exchange and its
 *   state is not an outcome (a client showing "waiting" or "attempt 2/4").
 * - A node that only sends a failing (error) packet and shows an outcome
 *   (a monitor marking "db-1 down") changes when that packet lands.
 */
export function deferredStates(step: DiagramStep): Map<string, number> {
  const deferred = new Map<string, number>();
  const packets = step.packets ?? [];
  if (packets.length === 0) return deferred;
  const arrival = (p: Packet) => (p.delay ?? 0) + packetHops(p);
  for (const [id, state] of Object.entries(step.nodeState ?? {})) {
    const outcome = OUTCOME_TONES.has(state.tone ?? 'neutral');
    const incoming = packets.filter((p) => p.path.length > 1 && p.path[p.path.length - 1] === id);
    if (incoming.length > 0) {
      const initiator = packets.some((p) => p.path[0] === id && (p.delay ?? 0) === 0);
      if (initiator && !outcome) continue;
      deferred.set(id, Math.max(...incoming.map(arrival)));
      continue;
    }
    const failing = packets.filter((p) => p.path.length > 1 && p.path[0] === id && p.tone === 'error');
    if (failing.length > 0 && outcome) deferred.set(id, Math.max(...failing.map(arrival)));
  }
  return deferred;
}
