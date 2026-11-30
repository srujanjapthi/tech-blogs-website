/**
 * Declarative diagram specification.
 *
 * A diagram is a fixed set of nodes, edges and groups plus an ordered list of
 * steps. Each step describes *what changes* (what becomes visible, what is in
 * focus, which packets travel where). The engine replays steps to compute the
 * scene for any step index, so authors never write animation code.
 */

export type NodeKind =
  | 'user'
  | 'browser'
  | 'mobile'
  | 'server'
  | 'service'
  | 'database'
  | 'cache'
  | 'queue'
  | 'loadbalancer'
  | 'gateway'
  | 'cdn'
  | 'storage'
  | 'dns'
  | 'worker'
  | 'function'
  | 'internet'
  | 'llm'
  | 'vector'
  | 'search'
  | 'monitor'
  | 'auth'
  | 'git'
  | 'container'
  | 'file'
  | 'clock'
  | 'generic';

export type Tone = 'neutral' | 'ok' | 'warn' | 'error' | 'busy';

export type PacketTone = 'request' | 'response' | 'data' | 'error' | 'event';

export interface DiagramNode {
  id: string;
  label: string;
  /** Second line under the label (e.g. a technology name). Keep it short. */
  sublabel?: string;
  kind: NodeKind;
  /** Centre position in viewBox coordinates. */
  x: number;
  y: number;
  /** Box size; defaults to NODE_DEFAULT_WIDTH x NODE_DEFAULT_HEIGHT. */
  w?: number;
  h?: number;
  /** Start invisible; reveal later with a step's `show`. */
  hidden?: boolean;
  /** Shown when the learner clicks the node: what this component is and why it is here. */
  info?: string;
}

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
  /** Draw arrowheads on both ends. */
  both?: boolean;
  /** Bend the edge sideways by this many units (useful for parallel request/response lines). */
  curve?: number;
  hidden?: boolean;
}

/** A labelled background region, e.g. "Region us-east-1" or "Private network". */
export interface DiagramGroup {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  hidden?: boolean;
}

export interface Packet {
  /** Node ids to travel through, in order. Must contain at least two. */
  path: string[];
  label?: string;
  tone?: PacketTone;
  /** Start delay measured in hops (1 = the time a packet takes to cross one edge). */
  delay?: number;
}

export interface NodeState {
  tone?: Tone;
  /** Small pill shown on the node's top-right corner, e.g. "CPU 95%". */
  badge?: string;
  /** One-line annotation shown under the node. */
  note?: string;
}

export interface DiagramStep {
  title: string;
  caption: string;
  /** Element ids (nodes, edges, groups) that become visible from this step on. */
  show?: string[];
  /** Element ids that become hidden from this step on. */
  hide?: string[];
  /** Node ids to emphasise; all other nodes are dimmed during this step. */
  focus?: string[];
  /** Edge ids to emphasise during this step. */
  activeEdges?: string[];
  /** Per-step node decorations. Not carried over to later steps. */
  nodeState?: Record<string, NodeState>;
  packets?: Packet[];
  /** Repeat the packet animation until the learner moves on (for continuous traffic). */
  loop?: boolean;
  /**
   * The concrete data at this moment: the HTTP request on the wire, the SQL
   * query, the row that comes back, a cache entry. Shown under the caption so
   * learners see exactly what changes from one step to the next.
   */
  inspect?: InspectPanel[];
}

export interface InspectPanel {
  /** Short heading, e.g. "HTTP request" or "Row returned". */
  label: string;
  /** Monospace content. Keep it short and realistic. */
  content: string;
  /**
   * Language for syntax colours (e.g. 'http', 'sql', 'yaml', 'bash', 'json', 'dockerfile').
   * Optional: clear cases such as HTTP messages, SQL and JSON are detected automatically.
   */
  language?: string;
}

export interface DiagramSpec {
  /** Optional heading shown above the canvas. */
  title?: string;
  /** viewBox width and height. Use around 800 x 360 unless the content needs more room. */
  width: number;
  height: number;
  nodes: DiagramNode[];
  edges?: DiagramEdge[];
  groups?: DiagramGroup[];
  steps: DiagramStep[];
}

export const NODE_DEFAULT_WIDTH = 132;
export const NODE_DEFAULT_HEIGHT = 56;
