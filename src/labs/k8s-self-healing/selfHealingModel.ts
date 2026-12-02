/**
 * Pure model of a small Kubernetes cluster for the Self-Healing lab.
 *
 * A Deployment named notes-api owns one ReplicaSet. Three control loops run on
 * a simulated clock, each doing one small job:
 *
 * - The ReplicaSet controller compares desired replicas with the Pods that
 *   exist (not counting Pods that are terminating). It creates Pods when there
 *   are too few and deletes Pods when there are too many.
 * - The scheduler takes one Pending Pod per cycle. It filters out nodes that
 *   are not Ready or lack free requested CPU or memory, scores the rest with
 *   the default LeastAllocated strategy (most free requested resources wins,
 *   CPU and memory weighted equally) and binds the Pod to the best node.
 *   Ties are broken at random, as kube-scheduler does.
 * - The kubelet on each node starts bound Pods (ContainerCreating, then
 *   Running) and removes Pods that are terminating.
 *
 * When a node fails, its Pods stop being ready but still count as replicas,
 * so nothing is replaced until they are evicted.
 *
 * Draining a node (kubectl drain, then kubectl delete node) is the planned
 * opposite: the node is cordoned (spec.unschedulable, shown as
 * SchedulingDisabled), every Pod on it is evicted at once through the
 * Eviction API, the ReplicaSet controller replaces them right away, and the
 * node object is deleted once no Pods are left on it. There are no
 * PodDisruptionBudgets or DaemonSet Pods in this lab.
 *
 * Simplifications, on purpose:
 * - A real cluster marks a silent node unhealthy after missed heartbeats,
 *   then waits 5 minutes by default (tolerationSeconds=300 on the automatic
 *   not-ready and unreachable tolerations) before evicting its Pods. Here the
 *   whole wait is EVICT_MS.
 * - Running means ready (no readiness probes), and Pods on a failed node that
 *   are evicted disappear after a short delay instead of staying Terminating
 *   until the node comes back.
 * - Time runs much faster than in a real cluster, but slowly enough to watch
 *   each step.
 * - Only the NodeResourcesFit (LeastAllocated) score is modeled. The real
 *   scheduler adds other scores too, such as BalancedAllocation and the
 *   default topology spreading.
 * - Like kube-scheduler, a node fails at the first filter it does not pass:
 *   NodeUnschedulable, then TaintToleration, then NodeResourcesFit.
 *
 * Everything is deterministic for a given seed.
 */

import { createRandom } from '../kit/useSimulationClock';

export const DEPLOYMENT = 'notes-api';
/** ReplicaSet name: the Deployment name plus the pod-template-hash. */
export const REPLICASET = 'notes-api-6d8f9c7b45';
export const NAMESPACE = 'notes';
export const CONTAINER = 'notes-api';
/** CPU request per Pod, in millicores. */
export const POD_CPU = 500;
/** Memory request per Pod, in MiB. */
export const POD_MEM = 512;

/** One scheduling cycle per Pod, slowed down so each binding is visible. */
export const SCHEDULE_MS = 600;
/** ContainerCreating until Running (image pull and container start). */
export const CREATE_MS = 1600;
/** Graceful shutdown, shortened. */
export const TERMINATE_MS = 1200;
/** Stands in for "node marked unhealthy + 5 minutes of tolerationSeconds". */
export const EVICT_MS = 6000;
/** How soon the scheduler retries a Pod it could not place, without a cluster change. */
export const RETRY_MS = 3000;
export const STEP_MS = 50;
export const NARRATION_HOLD_MS = 3200;
export const MIN_REPLICAS = 1;
export const MAX_REPLICAS = 16;
export const DEFAULT_REPLICAS = 6;
export const MAX_NODES = 5;
const MAX_EVENTS = 40;
const MAX_SCORE = 100;

export interface NodeSpec {
  name: string;
  /** Allocatable CPU in millicores. */
  cpu: number;
  /** Allocatable memory in MiB. */
  mem: number;
}

export const INITIAL_NODES: readonly NodeSpec[] = [
  { name: 'node-1', cpu: 2000, mem: 4096 },
  { name: 'node-2', cpu: 2000, mem: 4096 },
  { name: 'node-3', cpu: 4000, mem: 2048 },
];
/** Size of each node added with "Add a node". */
export const ADDED_NODE_SIZE = { cpu: 2000, mem: 4096 } as const;

export type PodStatus = 'Pending' | 'ContainerCreating' | 'Running' | 'Terminating';
export type PodCause = 'initial' | 'scale' | 'deleted' | 'evicted' | 'drained';
export type Tone = 'neutral' | 'ok' | 'warn' | 'error';
export type MissionId = 'replace' | 'pending' | 'room' | 'heal' | 'recover';
export const MISSION_IDS: readonly MissionId[] = ['replace', 'pending', 'room', 'heal', 'recover'];

export interface Pod {
  name: string;
  /** The random 5-character suffix, used as a short name. */
  suffix: string;
  status: PodStatus;
  node: string | null;
  createdAt: number;
  /** When the current status started. */
  since: number;
  /** Earliest time the scheduler will try this Pod again. */
  nextAttemptAt: number;
  /** The scheduler's last FailedScheduling message, while the Pod is Pending. */
  reason: string | null;
  /** The scheduler has failed to place this Pod at least once. */
  failedScheduling: boolean;
  /** Why the ReplicaSet created it. */
  cause: PodCause;
  /** Deleted by the taint-based eviction of a failed node. */
  evicted: boolean;
}

export interface WorkerNode extends NodeSpec {
  ready: boolean;
  /** Cordoned by a drain: spec.unschedulable is true (kubectl shows SchedulingDisabled). */
  unschedulable: boolean;
  /** Being drained; the node object is deleted once it has no Pods left. */
  draining: boolean;
  downSince: number | null;
  /** Pods were evicted during the current outage. */
  evicted: boolean;
  /** Added by the learner. */
  added: boolean;
}

export interface ClusterEvent {
  at: number;
  type: 'Normal' | 'Warning';
  reason: string;
  /** e.g. `pod/notes-api-6d8f9c7b45-x7k2p`. */
  object: string;
  message: string;
}

export interface Narration {
  text: string;
  tone: Tone;
  priority: number;
  holdUntil: number;
  /** Pods the message is about. A later message about one of them moves the story on, whatever its priority. */
  subjects?: readonly string[];
}

/** A node's state as the scheduler sees it, for filtering and scoring. */
export interface NodeView {
  name: string;
  ready: boolean;
  /** Cordoned (spec.unschedulable). Optional so plain test fixtures stay short. */
  unschedulable?: boolean;
  cpu: number;
  mem: number;
  /** Sum of requests of every Pod bound to the node, including terminating ones. */
  cpuRequested: number;
  memRequested: number;
}

export interface FilterResult {
  feasible: NodeView[];
  /** Why each node was filtered out. A node can fail more than one check. */
  reasons: Map<string, string[]>;
}

/** Kubernetes 1.37 wording; older versions named the taint, e.g. {node.kubernetes.io/unreachable: }. */
export const UNREACHABLE_REASON = 'node(s) had untolerated taint(s)';
/** The NodeUnschedulable filter's reason for a cordoned node (Kubernetes 1.37). */
export const UNSCHEDULABLE_REASON = 'node(s) were unschedulable';

/**
 * The filter step: a node passes if it is schedulable (not cordoned), Ready
 * (an unreachable node is tainted) and its free requested CPU and memory both
 * fit the Pod. Checks run in kube-scheduler's order and stop at the first
 * failing plugin.
 */
export function filterNodes(nodes: readonly NodeView[], cpu = POD_CPU, mem = POD_MEM): FilterResult {
  const feasible: NodeView[] = [];
  const reasons = new Map<string, string[]>();
  for (const n of nodes) {
    const failed: string[] = [];
    if (n.unschedulable) {
      failed.push(UNSCHEDULABLE_REASON);
    } else if (!n.ready) {
      failed.push(UNREACHABLE_REASON);
    } else {
      if (n.cpuRequested + cpu > n.cpu) failed.push('Insufficient cpu');
      if (n.memRequested + mem > n.mem) failed.push('Insufficient memory');
    }
    if (failed.length === 0) feasible.push(n);
    else reasons.set(n.name, failed);
  }
  return { feasible, reasons };
}

/**
 * The score step with the default LeastAllocated strategy: for each resource,
 * (allocatable - requested) * 100 / allocatable, where requested includes the
 * incoming Pod. CPU and memory have equal weight. Integer maths, like
 * kube-scheduler.
 */
export function leastAllocatedScore(n: NodeView, cpu = POD_CPU, mem = POD_MEM): number {
  const part = (alloc: number, requested: number) => (requested > alloc ? 0 : Math.floor(((alloc - requested) * MAX_SCORE) / alloc));
  return Math.floor((part(n.cpu, n.cpuRequested + cpu) + part(n.mem, n.memRequested + mem)) / 2);
}

/** "0/3 nodes are available: 1 Insufficient memory, 2 Insufficient cpu.": counts per reason, sorted as strings, like kube-scheduler's FitError. */
function histogram(total: number, reasons: string[]): string {
  const counts = new Map<string, number>();
  for (const r of reasons) counts.set(r, (counts.get(r) ?? 0) + 1);
  const parts = [...counts.entries()].map(([r, c]) => `${c} ${r}`).sort();
  return `0/${total} nodes are available: ${parts.join(', ')}.`;
}

/** The filter part of the FailedScheduling message: "0/3 nodes are available: 1 Insufficient memory, 2 Insufficient cpu." */
export function unschedulableMessage(total: number, reasons: Map<string, string[]>): string {
  return histogram(total, [...reasons.values()].flat());
}

/**
 * The preemption part that DefaultPreemption appends. Every notes-api Pod has the
 * same priority, so no node has victims. Cordoned and tainted (unreachable)
 * nodes fail as UnschedulableAndUnresolvable, so preemption is not even tried
 * there.
 */
export function preemptionMessage(total: number, reasons: Map<string, string[]>): string {
  const perNode = [...reasons.values()].map((list) =>
    list.includes(UNREACHABLE_REASON) || list.includes(UNSCHEDULABLE_REASON) ? 'Preemption is not helpful for scheduling' : 'No preemption victims found for incoming pod',
  );
  return `preemption: ${histogram(total, perNode)}`;
}

/** The full FailedScheduling event message, as in Kubernetes 1.37. */
export function failedSchedulingMessage(total: number, reasons: Map<string, string[]>): string {
  return `${unschedulableMessage(total, reasons)} ${preemptionMessage(total, reasons)}`;
}

/** Short, plain-English version of the filter reasons, for narration. */
function shortReason(reasons: Map<string, string[]>): string {
  const all = [...reasons.values()].flat();
  const cpu = all.includes('Insufficient cpu');
  const mem = all.includes('Insufficient memory');
  const down = all.includes(UNREACHABLE_REASON);
  const cordoned = all.includes(UNSCHEDULABLE_REASON);
  const bits: string[] = [];
  if (cpu && mem) bits.push('the Ready nodes are out of requested CPU or memory');
  else if (cpu) bits.push('the Ready nodes are out of requested CPU');
  else if (mem) bits.push('the Ready nodes are out of requested memory');
  if (down) bits.push(bits.length ? 'the failed node is tainted' : 'every node has failed');
  if (cordoned) bits.push(bits.length ? 'the draining node is cordoned' : 'the only other node is cordoned');
  return bits.join(', and ');
}

const NAME_ALPHABET = 'bcdfghjklmnpqrstvwxz2456789';

function plural(n: number, word: string, many = `${word}s`): string {
  return `${n} ${n === 1 ? word : many}`;
}

function isActive(p: Pod): boolean {
  return p.status !== 'Terminating';
}

export class SelfHealingModel {
  now = 0;
  desired: number;
  nodes: WorkerNode[];
  pods: Pod[] = [];
  events: ClusterEvent[] = [];
  missions = new Set<MissionId>();
  narration: Narration;
  /** The Pod the scheduler placed or tried most recently, for highlighting. */
  lastScheduled: string | null = null;

  private random: () => number;
  private nextScheduleAt = 0;
  /** Why the next Pods the ReplicaSet creates are needed. */
  private replaceCause: PodCause | null = null;
  private steadyAnnounced = false;
  /** Number for the next added node, so a removed node's name is never reused. */
  private nextNodeNumber: number;

  constructor(options: { replicas?: number; seed?: number } = {}) {
    this.random = createRandom(options.seed ?? 11);
    this.desired = options.replicas ?? DEFAULT_REPLICAS;
    this.nodes = INITIAL_NODES.map((n) => ({ ...n, ready: true, unschedulable: false, draining: false, downSince: null, evicted: false, added: false }));
    this.nextNodeNumber = INITIAL_NODES.length + 1;
    this.narration = { text: '', tone: 'neutral', priority: 0, holdUntil: 0 };
    // Start from a settled cluster: every replica scheduled and running.
    this.replaceCause = 'initial';
    this.settle();
    this.events = [];
    this.lastScheduled = null;
    this.narration = {
      text: `The Deployment wants ${this.desired} replicas of notes-api, and ${this.desired} Pods are running across 3 nodes. Delete a Pod, fail a node or change the replica count, and watch the controllers repair the difference.`,
      tone: 'neutral',
      priority: 0,
      holdUntil: 0,
    };
    this.steadyAnnounced = true;
  }

  // ---------- Queries ----------

  node(name: string): WorkerNode {
    const n = this.nodes.find((x) => x.name === name);
    if (!n) throw new Error(`unknown node ${name}`);
    return n;
  }

  podsOn(name: string): Pod[] {
    return this.pods.filter((p) => p.node === name);
  }

  get activePods(): Pod[] {
    return this.pods.filter(isActive);
  }

  /** Pods with no node yet. */
  get unscheduled(): Pod[] {
    return this.pods.filter((p) => p.status === 'Pending');
  }

  /** Pods in the Pending phase: not on a node yet, or on a node but still starting. */
  get pendingPhase(): number {
    return this.pods.filter((p) => p.status === 'Pending' || p.status === 'ContainerCreating').length;
  }

  isReady(p: Pod): boolean {
    return p.status === 'Running' && p.node !== null && this.node(p.node).ready;
  }

  get readyCount(): number {
    return this.pods.filter((p) => this.isReady(p)).length;
  }

  get readyNodes(): number {
    return this.nodes.filter((n) => n.ready).length;
  }

  nodeView(n: WorkerNode): NodeView {
    const bound = this.podsOn(n.name).length;
    return { name: n.name, ready: n.ready, unschedulable: n.unschedulable, cpu: n.cpu, mem: n.mem, cpuRequested: bound * POD_CPU, memRequested: bound * POD_MEM };
  }

  fullName(p: Pod): string {
    return `${REPLICASET}-${p.suffix}`;
  }

  get canAddNode(): boolean {
    return this.nodes.length < MAX_NODES;
  }

  /** The node "Fail a node" picks: the Ready node running the most Pods (not one being drained). */
  get nodeToFail(): WorkerNode | null {
    let best: WorkerNode | null = null;
    for (const n of this.nodes) {
      if (!n.ready || n.draining) continue;
      if (!best || this.podsOn(n.name).filter(isActive).length > this.podsOn(best.name).filter(isActive).length) best = n;
    }
    return best;
  }

  /** At least one node must stay, so the last node that is not being drained cannot be drained. */
  get canDrain(): boolean {
    return this.nodes.filter((n) => !n.draining).length > 1;
  }

  /** The node "Drain and remove" picks: the Ready node running the most Pods. */
  get nodeToDrain(): WorkerNode | null {
    return this.canDrain ? this.nodeToFail : null;
  }

  /** The node "Recover node" picks: the one that failed first. */
  get nodeToRecover(): WorkerNode | null {
    const down = this.nodes.filter((n) => !n.ready);
    down.sort((a, b) => (a.downSince ?? 0) - (b.downSince ?? 0));
    return down[0] ?? null;
  }

  /** The Pod "Delete a Pod" picks: a random running Pod. */
  pickPodToDelete(): Pod | null {
    const running = this.pods.filter((p) => this.isReady(p));
    const candidates = running.length ? running : this.activePods;
    if (!candidates.length) return null;
    return candidates[Math.floor(this.random() * candidates.length)] ?? null;
  }

  // ---------- Actions ----------

  setReplicas(n: number): void {
    const clamped = Math.max(MIN_REPLICAS, Math.min(MAX_REPLICAS, Math.round(n)));
    if (clamped === this.desired) return;
    this.desired = clamped;
    this.replaceCause = 'scale';
    this.steadyAnnounced = false;
  }

  deletePod(name?: string): Pod | null {
    const pod = name ? this.pods.find((p) => p.name === name) : this.pickPodToDelete();
    if (!pod || !isActive(pod)) return null;
    this.terminate(pod);
    this.replaceCause = 'deleted';
    this.steadyAnnounced = false;
    this.say(
      `You deleted Pod ${pod.suffix}. The ReplicaSet controller no longer counts it, so it sees ${this.activePods.length} of ${this.desired} replicas and creates a replacement.`,
      'warn',
      2,
    );
    return pod;
  }

  failNode(name?: string): WorkerNode | null {
    const node = name ? this.node(name) : this.nodeToFail;
    if (!node || !node.ready || node.draining) return null;
    node.ready = false;
    node.downSince = this.now;
    node.evicted = false;
    this.steadyAnnounced = false;
    this.event('Normal', 'NodeNotReady', `node/${node.name}`, `Node ${node.name} status is now: NodeNotReady`);
    const count = this.podsOn(node.name).filter(isActive).length;
    this.say(
      count > 0
        ? `${node.name} stopped responding. Its ${plural(count, 'Pod')} ${count === 1 ? 'is' : 'are'} no longer ready but still ${count === 1 ? 'counts' : 'count'} as ${count === 1 ? 'a replica' : 'replicas'}, so nothing is replaced yet. ${count === 1 ? 'It is' : 'They are'} evicted after a timeout: ${EVICT_MS / 1000} s here, about 6 minutes by default in a real cluster (50 s to mark the node NotReady, then 5 minutes).`
        : `${node.name} stopped responding. It ran no Pods, so no replica is affected. The scheduler stops placing Pods on it.`,
      'error',
      3,
    );
    return node;
  }

  recoverNode(name?: string): WorkerNode | null {
    const node = name ? this.node(name) : this.nodeToRecover;
    if (!node || node.ready) return null;
    const wasEvicted = node.evicted;
    node.ready = true;
    node.downSince = null;
    node.evicted = false;
    this.steadyAnnounced = false;
    this.event('Normal', 'NodeReady', `node/${node.name}`, `Node ${node.name} status is now: NodeReady`);
    this.retryPending();
    const running = this.podsOn(node.name).filter((p) => p.status === 'Running').length;
    if (wasEvicted) {
      this.missions.add('recover');
      this.say(
        `${node.name} is Ready again, but its old Pods were already replaced elsewhere. It stays empty: the scheduler only places new Pods and never moves running ones.`,
        'ok',
        3,
      );
    } else {
      this.say(
        running > 0
          ? `${node.name} came back before the eviction timeout. Its ${plural(running, 'Pod')} ${running === 1 ? 'is' : 'are'} ready again and nothing was replaced.`
          : `${node.name} is Ready again. The scheduler can place Pods on it.`,
        'ok',
        3,
      );
    }
    return node;
  }

  /**
   * kubectl drain: cordon the node, then evict every Pod on it. Once the node
   * is empty it is deleted (kubectl delete node) in nodeLifecycle().
   */
  drainNode(name?: string): WorkerNode | null {
    const node = name ? this.node(name) : this.nodeToDrain;
    if (!node || !node.ready || node.draining || !this.canDrain) return null;
    node.unschedulable = true;
    node.draining = true;
    this.steadyAnnounced = false;
    this.event('Normal', 'NodeNotSchedulable', `node/${node.name}`, `Node ${node.name} status is now: NodeNotSchedulable`);
    const victims = this.podsOn(node.name).filter(isActive);
    for (const p of victims) this.terminate(p);
    if (victims.length > 0) this.replaceCause = 'drained';
    this.say(
      victims.length > 0
        ? `kubectl drain cordons ${node.name} (SchedulingDisabled) and evicts its ${plural(victims.length, 'Pod')} at once. The ReplicaSet controller creates replacements right away: a planned drain does not wait for the eviction timeout that a failed node does.`
        : `kubectl drain cordons ${node.name} (SchedulingDisabled). It runs no Pods, so there is nothing to evict, and the node can be deleted.`,
      'warn',
      3,
    );
    return node;
  }

  addNode(): WorkerNode | null {
    if (!this.canAddNode) return null;
    const node: WorkerNode = {
      name: `node-${this.nextNodeNumber++}`,
      ...ADDED_NODE_SIZE,
      ready: true,
      unschedulable: false,
      draining: false,
      downSince: null,
      evicted: false,
      added: true,
    };
    this.nodes.push(node);
    this.steadyAnnounced = false;
    this.event('Normal', 'NodeReady', `node/${node.name}`, `Node ${node.name} status is now: NodeReady`);
    this.retryPending();
    const waiting = this.unscheduled.length;
    this.say(
      waiting > 0
        ? `${node.name} joined with 2 CPU and 4Gi of memory. The scheduler retries the ${plural(waiting, 'Pending Pod')} right away.`
        : `${node.name} joined with 2 CPU and 4Gi of memory. Running Pods stay where they are; new Pods can now land here.`,
      'ok',
      2,
    );
    return node;
  }

  // ---------- Time ----------

  advance(dtMs: number): void {
    let remaining = dtMs;
    while (remaining > 0) {
      const step = Math.min(STEP_MS, remaining);
      this.now += step;
      remaining -= step;
      this.tick();
    }
  }

  /** Run until nothing is left to do (bounded), used for the initial state and in tests. */
  settle(maxMs = 120_000): void {
    let elapsed = 0;
    do {
      this.advance(STEP_MS * 4);
      elapsed += STEP_MS * 4;
    } while (!this.isSettled() && elapsed < maxMs);
  }

  isSettled(): boolean {
    const active = this.activePods;
    const placeable = active.every((p) => p.status === 'Running' || (p.status === 'Pending' && p.failedScheduling && this.now < p.nextAttemptAt));
    const noEvictionDue = this.nodes.every((n) => n.ready || n.evicted || this.podsOn(n.name).filter(isActive).length === 0);
    const noDrain = this.nodes.every((n) => !n.draining);
    return active.length === this.desired && placeable && this.pods.every(isActive) && noEvictionDue && noDrain;
  }

  private tick(): void {
    this.nodeLifecycle();
    this.kubelets();
    this.reconcile();
    if (this.now >= this.nextScheduleAt) this.scheduleOne();
    this.checkMissions();
    this.checkSteady();
  }

  /**
   * Taint-based eviction: Pods on a node down for EVICT_MS are deleted.
   * A drained node with no Pods left is deleted from the cluster.
   */
  private nodeLifecycle(): void {
    for (const n of [...this.nodes]) {
      if (n.draining && this.podsOn(n.name).length === 0) {
        this.nodes = this.nodes.filter((x) => x !== n);
        this.event('Normal', 'RemovingNode', `node/${n.name}`, `Node ${n.name} event: Removing Node ${n.name} from Controller`);
        this.say(`${n.name} is empty, so it is deleted (kubectl delete node) and leaves the cluster.`, 'neutral', 2);
        continue;
      }
      if (n.ready || n.evicted || n.downSince === null || this.now - n.downSince < EVICT_MS) continue;
      n.evicted = true;
      const victims = this.podsOn(n.name).filter(isActive);
      for (const p of victims) {
        p.evicted = true;
        this.event('Normal', 'TaintManagerEviction', `pod/${this.fullName(p)}`, `Marking for deletion Pod ${NAMESPACE}/${this.fullName(p)}`);
        this.terminate(p);
      }
      if (victims.length > 0) {
        this.replaceCause = 'evicted';
        this.say(
          `${n.name} stayed down past the eviction timeout, so its ${plural(victims.length, 'Pod')} ${victims.length === 1 ? 'is' : 'are'} deleted. Now the ReplicaSet controller sees too few replicas and creates replacements.`,
          'warn',
          3,
        );
      }
    }
  }

  private kubelets(): void {
    const gone: Pod[] = [];
    for (const p of this.pods) {
      if (p.status === 'Terminating') {
        if (this.now - p.since >= TERMINATE_MS) gone.push(p);
        continue;
      }
      if (p.status !== 'ContainerCreating' || !p.node) continue;
      const node = this.node(p.node);
      if (!node.ready || this.now - p.since < CREATE_MS) continue;
      p.status = 'Running';
      p.since = this.now;
      this.event('Normal', 'Started', `pod/${this.fullName(p)}`, 'Container started');
      if (p.cause === 'deleted') this.missions.add('replace');
      if (p.cause !== 'initial') {
        const what = p.cause === 'scale' ? 'Pod' : 'The replacement Pod';
        this.say(`${what} ${p.suffix} is Running on ${p.node}. Ready: ${this.readyCount} of ${this.desired}.`, 'ok', 1, [p.name]);
      }
    }
    if (gone.length) {
      this.pods = this.pods.filter((p) => !gone.includes(p));
      // Freed resources: Pods that could not fit may fit now.
      this.retryPending();
    }
  }

  /** The ReplicaSet controller: make the number of Pods match the desired count. */
  private reconcile(): void {
    const active = this.activePods;
    const diff = this.desired - active.length;
    if (diff > 0) {
      const cause = this.replaceCause ?? 'scale';
      const created: Pod[] = [];
      for (let i = 0; i < diff; i++) created.push(this.createPod(cause));
      this.replaceCause = null;
      if (cause === 'initial') return;
      const names = created.map((p) => p.suffix).join(', ');
      const text =
        cause === 'scale'
          ? `ReplicaSet controller: ${this.desired} wanted, ${active.length} exist. It creates ${plural(diff, 'Pod')} (${names}). New Pods start as Pending, with no node yet.`
          : `ReplicaSet controller: ${this.desired} wanted, ${active.length} exist. It creates ${plural(diff, 'replacement')} (${names}), Pending until the scheduler finds a node.`;
      this.say(text, 'neutral', 2, created.map((p) => p.name));
    } else if (diff < 0) {
      const victims = this.rankForDeletion(active).slice(0, -diff);
      for (const p of victims) {
        this.event('Normal', 'SuccessfulDelete', `replicaset/${REPLICASET}`, `Deleted pod: ${this.fullName(p)}`);
        this.terminate(p);
      }
      this.replaceCause = null;
      this.say(
        `ReplicaSet controller: ${this.desired} wanted, ${active.length} exist. It deletes ${plural(victims.length, 'Pod')}, choosing Pods that are not running yet first, then Pods on the busiest node.`,
        'neutral',
        2,
      );
    }
  }

  /**
   * Which Pods the ReplicaSet deletes first when scaling down (simplified from
   * the real ranking): unscheduled before scheduled, not running before
   * running, not ready before ready, Pods on more crowded nodes first, then
   * the newest.
   */
  private rankForDeletion(pods: Pod[]): Pod[] {
    const crowd = (p: Pod) => (p.node ? this.podsOn(p.node).filter(isActive).length : 0);
    const rank = (p: Pod): number[] => [
      p.node === null ? 0 : 1,
      p.status === 'Running' ? 1 : 0,
      this.isReady(p) ? 1 : 0,
      -crowd(p),
      -p.createdAt,
    ];
    return [...pods].sort((a, b) => {
      const ra = rank(a);
      const rb = rank(b);
      for (let i = 0; i < ra.length; i++) {
        const d = (ra[i] ?? 0) - (rb[i] ?? 0);
        if (d !== 0) return d;
      }
      return a.name < b.name ? -1 : 1;
    });
  }

  /** One scheduling cycle: take the oldest Pending Pod that is due and try to bind it. */
  private scheduleOne(): void {
    const queue = this.unscheduled.filter((p) => p.nextAttemptAt <= this.now).sort((a, b) => a.createdAt - b.createdAt || (a.name < b.name ? -1 : 1));
    const pod = queue[0];
    if (!pod) return;
    this.nextScheduleAt = this.now + SCHEDULE_MS;
    this.lastScheduled = pod.name;

    const views = this.nodes.map((n) => this.nodeView(n));
    const { feasible, reasons } = filterNodes(views);
    if (feasible.length === 0) {
      const message = failedSchedulingMessage(views.length, reasons);
      if (message !== pod.reason) {
        this.event('Warning', 'FailedScheduling', `pod/${this.fullName(pod)}`, message);
      }
      pod.reason = message;
      pod.failedScheduling = true;
      pod.nextAttemptAt = this.now + RETRY_MS;
      const insufficient = [...reasons.values()].flat().some((r) => r.startsWith('Insufficient'));
      if (insufficient) this.missions.add('pending');
      this.say(
        `Scheduler: no node can take Pod ${pod.suffix} (${POD_CPU}m CPU, ${POD_MEM}Mi memory requested): ${shortReason(reasons)}. It stays Pending.`,
        'warn',
        2,
      );
      return;
    }

    const scored = feasible.map((n) => ({ name: n.name, score: leastAllocatedScore(n) }));
    const best = Math.max(...scored.map((s) => s.score));
    const top = scored.filter((s) => s.score === best);
    const chosen = top[Math.floor(this.random() * top.length)] ?? top[0]!;
    pod.node = chosen.name;
    pod.status = 'ContainerCreating';
    pod.since = this.now;
    pod.reason = null;
    this.event('Normal', 'Scheduled', `pod/${this.fullName(pod)}`, `Successfully assigned ${NAMESPACE}/${this.fullName(pod)} to ${chosen.name}`);
    if (pod.failedScheduling && this.node(chosen.name).added) this.missions.add('room');

    if (pod.cause === 'initial') return;
    const filtered = views.length - feasible.length;
    const filterText = filtered === 0 ? `all ${views.length} nodes have room` : `${feasible.length} of ${views.length} nodes have room`;
    const scoreText = scored.map((s) => `${s.name} ${s.score}`).join(', ');
    const tie = top.length > 1 ? ' (a tie, broken at random)' : '';
    this.say(
      feasible.length === 1
        ? `Scheduler: only ${chosen.name} has room for Pod ${pod.suffix}, so the Pod is bound there. Its kubelet now starts the container.`
        : `Scheduler: ${filterText} for Pod ${pod.suffix}. Scores (more free requested CPU and memory is better): ${scoreText}. It binds the Pod to ${chosen.name}${tie}. Its kubelet now starts the container.`,
      'neutral',
      1,
      [pod.name],
    );
  }

  private checkMissions(): void {
    if (!this.missions.has('heal')) {
      const healedAround = this.nodes.some((n) => !n.ready && n.evicted);
      if (healedAround && this.readyCount === this.desired && this.activePods.length === this.desired) this.missions.add('heal');
    }
  }

  private checkSteady(): void {
    if (this.steadyAnnounced) return;
    const active = this.activePods;
    if (active.length !== this.desired || !active.every((p) => this.isReady(p)) || this.pods.some((p) => !isActive(p))) return;
    this.steadyAnnounced = true;
    const down = this.nodes.filter((n) => !n.ready).length;
    this.say(
      `Desired and actual match: ${this.desired} of ${this.desired} Pods are running${down ? ` on the ${this.readyNodes} healthy nodes` : ''}. The controllers keep checking, and do nothing while the two agree.`,
      'ok',
      1,
    );
  }

  // ---------- Helpers ----------

  private createPod(cause: PodCause): Pod {
    let suffix = '';
    do {
      suffix = Array.from({ length: 5 }, () => NAME_ALPHABET[Math.floor(this.random() * NAME_ALPHABET.length)]).join('');
    } while (this.pods.some((p) => p.suffix === suffix));
    const pod: Pod = {
      name: suffix,
      suffix,
      status: 'Pending',
      node: null,
      createdAt: this.now,
      since: this.now,
      nextAttemptAt: this.now + SCHEDULE_MS,
      reason: null,
      failedScheduling: false,
      cause,
      evicted: false,
    };
    this.pods.push(pod);
    this.event('Normal', 'SuccessfulCreate', `replicaset/${REPLICASET}`, `Created pod: ${this.fullName(pod)}`);
    return pod;
  }

  /** Mark a Pod for deletion. The kubelet stops its container and removes it after TERMINATE_MS. */
  private terminate(pod: Pod): void {
    // Only a reachable kubelet stops the container and reports it.
    if (pod.node && this.node(pod.node).ready) this.event('Normal', 'Killing', `pod/${this.fullName(pod)}`, `Stopping container ${CONTAINER}`);
    pod.status = 'Terminating';
    pod.since = this.now;
    pod.reason = null;
  }

  /** A cluster change can make unschedulable Pods fit, so the scheduler retries them now. */
  private retryPending(): void {
    for (const p of this.unscheduled) if (p.failedScheduling) p.nextAttemptAt = Math.min(p.nextAttemptAt, this.now);
  }

  private event(type: ClusterEvent['type'], reason: string, object: string, message: string): void {
    this.events.push({ at: this.now, type, reason, object, message });
    if (this.events.length > MAX_EVENTS) this.events.splice(0, this.events.length - MAX_EVENTS);
  }

  private say(text: string, tone: Tone, priority: number, subjects: readonly string[] = []): void {
    // A newer step for a Pod the current message is about (Pending, then bound, then Running) always
    // replaces it, so the narration never describes a phase the Pod has already left.
    const followsOn = subjects.some((s) => this.narration.subjects?.includes(s));
    if (followsOn || priority >= this.narration.priority || this.now >= this.narration.holdUntil) {
      this.narration = { text, tone, priority, holdUntil: this.now + NARRATION_HOLD_MS, subjects };
    }
  }
}
