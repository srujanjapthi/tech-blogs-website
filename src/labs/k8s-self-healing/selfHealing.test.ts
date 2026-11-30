import { describe, expect, it } from 'vitest';
import {
  CREATE_MS,
  EVICT_MS,
  MAX_NODES,
  MISSION_IDS,
  POD_CPU,
  POD_MEM,
  SCHEDULE_MS,
  SelfHealingModel,
  TERMINATE_MS,
  UNREACHABLE_REASON,
  UNSCHEDULABLE_REASON,
  filterNodes,
  leastAllocatedScore,
  unschedulableMessage,
  type NodeView,
} from './selfHealingModel';

const node = (name: string, cpu: number, mem: number, pods: number, ready = true): NodeView => ({
  name,
  ready,
  cpu,
  mem,
  cpuRequested: pods * POD_CPU,
  memRequested: pods * POD_MEM,
});

/** Every bound Pod's requests fit inside its node's allocatable resources. */
function expectRequestsFit(m: SelfHealingModel) {
  for (const n of m.nodes) {
    const v = m.nodeView(n);
    expect(v.cpuRequested).toBeLessThanOrEqual(n.cpu);
    expect(v.memRequested).toBeLessThanOrEqual(n.mem);
  }
}

function run(m: SelfHealingModel, ms: number) {
  for (let t = 0; t < ms; t += 50) {
    m.advance(50);
    expectRequestsFit(m);
  }
}

describe('scheduler filter', () => {
  it('keeps nodes with enough free requested CPU and memory', () => {
    const { feasible } = filterNodes([node('a', 2000, 4096, 3), node('b', 2000, 4096, 4)]);
    expect(feasible.map((n) => n.name)).toEqual(['a']);
  });

  it('reports insufficient cpu and memory separately, per node', () => {
    const { feasible, reasons } = filterNodes([node('a', 2000, 4096, 4), node('b', 4000, 2048, 4)]);
    expect(feasible).toEqual([]);
    expect(reasons.get('a')).toEqual(['Insufficient cpu']);
    expect(reasons.get('b')).toEqual(['Insufficient memory']);
  });

  it('filters out a node that is not Ready, even if it is empty', () => {
    const { feasible, reasons } = filterNodes([node('a', 2000, 4096, 0, false)]);
    expect(feasible).toEqual([]);
    expect(reasons.get('a')).toEqual([UNREACHABLE_REASON]);
  });

  it('formats the FailedScheduling message like kube-scheduler', () => {
    const { reasons } = filterNodes([node('a', 2000, 4096, 4), node('b', 2000, 4096, 4), node('c', 4000, 2048, 4)]);
    expect(unschedulableMessage(3, reasons)).toBe('0/3 nodes are available: 1 Insufficient memory, 2 Insufficient cpu.');
  });
});

describe('scheduler score (LeastAllocated)', () => {
  it('prefers the node with the most free requested resources', () => {
    const empty = node('a', 2000, 4096, 0);
    const busy = node('b', 2000, 4096, 2);
    expect(leastAllocatedScore(empty)).toBeGreaterThan(leastAllocatedScore(busy));
  });

  it('averages CPU and memory with equal weight, counting the incoming Pod', () => {
    // CPU: (2000 - 500) * 100 / 2000 = 75. Memory: (4096 - 512) * 100 / 4096 = 87 (rounded down). Average 81.
    expect(leastAllocatedScore(node('a', 2000, 4096, 0))).toBe(81);
    // After two Pods: CPU 25, memory 62. Average 43.
    expect(leastAllocatedScore(node('a', 2000, 4096, 2))).toBe(43);
  });
});

describe('SelfHealingModel: reconciliation', () => {
  it('starts settled with every replica running and no events', () => {
    const m = new SelfHealingModel({ replicas: 6 });
    expect(m.activePods).toHaveLength(6);
    expect(m.readyCount).toBe(6);
    expect(m.events).toEqual([]);
    expectRequestsFit(m);
    // LeastAllocated spreads the Pods: no node is left empty.
    for (const n of m.nodes) expect(m.podsOn(n.name).length).toBeGreaterThan(0);
  });

  it('creates Pods as Pending, then binds them one per scheduling cycle', () => {
    const m = new SelfHealingModel({ replicas: 2 });
    m.setReplicas(4);
    m.advance(50);
    expect(m.activePods).toHaveLength(4);
    expect(m.unscheduled).toHaveLength(2);
    m.advance(SCHEDULE_MS);
    expect(m.unscheduled).toHaveLength(1);
    m.advance(SCHEDULE_MS);
    expect(m.unscheduled).toHaveLength(0);
    expect(m.events.filter((e) => e.reason === 'Scheduled')).toHaveLength(2);
  });

  it('a bound Pod goes ContainerCreating, then Running', () => {
    const m = new SelfHealingModel({ replicas: 1 });
    m.setReplicas(2);
    m.advance(SCHEDULE_MS + 50);
    const pod = m.activePods.find((p) => p.status !== 'Running')!;
    expect(pod.status).toBe('ContainerCreating');
    m.advance(CREATE_MS);
    expect(pod.status).toBe('Running');
    expect(m.readyCount).toBe(2);
  });

  it('binds each new Pod to the node with the highest score', () => {
    const m = new SelfHealingModel({ replicas: 1 });
    for (let i = 0; i < 8; i++) {
      const before = new Map(m.nodes.map((n) => [n.name, leastAllocatedScore(m.nodeView(n))]));
      const best = Math.max(...before.values());
      m.setReplicas(m.desired + 1);
      m.advance(SCHEDULE_MS + 100);
      const placed = m.pods.find((p) => p.name === m.lastScheduled)!;
      expect(before.get(placed.node!)).toBe(best);
    }
  });

  it('replaces a deleted Pod', () => {
    const m = new SelfHealingModel({ replicas: 4 });
    const victim = m.deletePod()!;
    expect(victim.status).toBe('Terminating');
    m.advance(50);
    expect(m.activePods).toHaveLength(4);
    run(m, SCHEDULE_MS + CREATE_MS + 200);
    expect(m.readyCount).toBe(4);
    expect(m.pods.find((p) => p.name === victim.name)).toBeUndefined();
    expect(m.missions.has('replace')).toBe(true);
  });

  it('deletes extra Pods when scaled down, unscheduled ones first', () => {
    const m = new SelfHealingModel({ replicas: 12 });
    m.setReplicas(14);
    m.advance(50);
    // 12 Pods fill all three nodes; the 2 new ones cannot be placed yet.
    m.setReplicas(12);
    m.advance(50);
    const deleted = m.events.filter((e) => e.reason === 'SuccessfulDelete');
    expect(deleted).toHaveLength(2);
    expect(m.activePods.every((p) => p.status === 'Running')).toBe(true);
  });
});

describe('SelfHealingModel: no room', () => {
  it('keeps Pods Pending with an "Insufficient" reason when the cluster is full', () => {
    const m = new SelfHealingModel({ replicas: 12 });
    m.setReplicas(13);
    run(m, SCHEDULE_MS * 3);
    const [pending] = m.unscheduled;
    expect(pending).toBeDefined();
    expect(pending!.reason).toBe(
      '0/3 nodes are available: 1 Insufficient memory, 2 Insufficient cpu. preemption: 0/3 nodes are available: 3 No preemption victims found for incoming pod.',
    );
    expect(m.events.some((e) => e.reason === 'FailedScheduling' && e.type === 'Warning')).toBe(true);
    expect(m.missions.has('pending')).toBe(true);
  });

  it('places the Pending Pod as soon as a node is added', () => {
    const m = new SelfHealingModel({ replicas: 12 });
    m.setReplicas(13);
    run(m, SCHEDULE_MS * 3);
    m.addNode();
    run(m, SCHEDULE_MS + CREATE_MS + 100);
    expect(m.unscheduled).toHaveLength(0);
    expect(m.readyCount).toBe(13);
    expect(m.podsOn('node-4')).toHaveLength(1);
    expect(m.missions.has('room')).toBe(true);
  });

  it('places a Pending Pod when deleting another Pod frees room', () => {
    const m = new SelfHealingModel({ replicas: 12 });
    m.setReplicas(13);
    run(m, SCHEDULE_MS * 3);
    m.setReplicas(12);
    m.advance(50);
    expect(m.unscheduled).toHaveLength(0);
  });

  it('caps the number of nodes', () => {
    const m = new SelfHealingModel();
    while (m.addNode());
    expect(m.nodes).toHaveLength(MAX_NODES);
  });
});

describe('SelfHealingModel: node failure', () => {
  it('does not replace Pods on a failed node until the eviction timeout', () => {
    const m = new SelfHealingModel({ replicas: 6 });
    const failed = m.failNode()!;
    const onNode = m.podsOn(failed.name).length;
    expect(onNode).toBeGreaterThan(0);
    m.advance(50);
    expect(m.readyCount).toBe(6 - onNode);
    // Still counted as replicas, so the ReplicaSet creates nothing.
    expect(m.activePods).toHaveLength(6);
    run(m, EVICT_MS - 200);
    expect(m.activePods.filter((p) => p.node === failed.name)).toHaveLength(onNode);
    expect(m.events.some((e) => e.reason === 'SuccessfulCreate')).toBe(false);
  });

  it('evicts and replaces them on the healthy nodes after the timeout', () => {
    const m = new SelfHealingModel({ replicas: 6 });
    const failed = m.failNode()!;
    run(m, EVICT_MS + 200);
    expect(m.events.some((e) => e.reason === 'TaintManagerEviction')).toBe(true);
    run(m, SCHEDULE_MS * 4 + CREATE_MS + 1500);
    expect(m.readyCount).toBe(6);
    expect(m.activePods.every((p) => p.node !== failed.name)).toBe(true);
    expect(m.missions.has('heal')).toBe(true);
  });

  it('never schedules onto a failed node', () => {
    const m = new SelfHealingModel({ replicas: 3 });
    const failed = m.failNode('node-1')!;
    m.setReplicas(8);
    run(m, 10_000);
    expect(m.pods.filter((p) => p.node === failed.name && p.status !== 'Terminating' && p.createdAt > 0)).toHaveLength(0);
  });

  it('reports the taint when Pods cannot fit anywhere and a node is down', () => {
    const m = new SelfHealingModel({ replicas: 8 });
    m.failNode('node-3');
    run(m, EVICT_MS + 6000);
    m.setReplicas(9);
    run(m, SCHEDULE_MS * 3);
    expect(m.unscheduled[0]?.reason).toBe(
      '0/3 nodes are available: 1 node(s) had untolerated taint(s), 2 Insufficient cpu. preemption: 0/3 nodes are available: 1 Preemption is not helpful for scheduling, 2 No preemption victims found for incoming pod.',
    );
  });

  it('a node recovered before the timeout keeps its Pods', () => {
    const m = new SelfHealingModel({ replicas: 6 });
    const failed = m.failNode()!;
    const pods = m.podsOn(failed.name).map((p) => p.name);
    run(m, EVICT_MS / 2);
    m.recoverNode(failed.name);
    run(m, EVICT_MS);
    expect(m.podsOn(failed.name).map((p) => p.name)).toEqual(pods);
    expect(m.readyCount).toBe(6);
    expect(m.missions.has('recover')).toBe(false);
  });

  it('a node recovered after eviction stays empty: running Pods do not move back', () => {
    const m = new SelfHealingModel({ replicas: 6 });
    const failed = m.failNode()!;
    run(m, EVICT_MS + 6000);
    m.recoverNode();
    expect(failed.ready).toBe(true);
    run(m, 5000);
    expect(m.podsOn(failed.name)).toHaveLength(0);
    expect(m.readyCount).toBe(6);
    expect(m.missions.has('recover')).toBe(true);
  });
});

describe('SelfHealingModel: drain and remove a node', () => {
  it('filters out a cordoned node before any other check', () => {
    const { feasible, reasons } = filterNodes([{ ...node('a', 2000, 4096, 0), unschedulable: true }]);
    expect(feasible).toEqual([]);
    expect(reasons.get('a')).toEqual([UNSCHEDULABLE_REASON]);
  });

  it('cordons the node so nothing new is scheduled on it', () => {
    const m = new SelfHealingModel({ replicas: 6 });
    const drained = m.drainNode('node-1')!;
    expect(drained.unschedulable).toBe(true);
    expect(m.events.some((e) => e.reason === 'NodeNotSchedulable')).toBe(true);
    m.setReplicas(8);
    run(m, TERMINATE_MS - 100);
    expect(m.nodes.some((n) => n.name === 'node-1')).toBe(true);
    expect(m.pods.filter((p) => p.node === 'node-1' && p.status !== 'Terminating')).toHaveLength(0);
  });

  it('replaces evicted Pods elsewhere without waiting for the eviction timeout', () => {
    const m = new SelfHealingModel({ replicas: 6 });
    const before = m.podsOn('node-1').length;
    expect(before).toBeGreaterThan(0);
    m.drainNode('node-1');
    expect(m.podsOn('node-1').every((p) => p.status === 'Terminating')).toBe(true);
    m.advance(50);
    expect(m.events.filter((e) => e.reason === 'SuccessfulCreate')).toHaveLength(before);
    run(m, 4000);
    expect(4000).toBeLessThan(EVICT_MS);
    expect(m.readyCount).toBe(6);
    expect(m.activePods.every((p) => p.node !== 'node-1')).toBe(true);
  });

  it('leaves replacements Pending when no other node has room', () => {
    const m = new SelfHealingModel({ replicas: 12 });
    m.drainNode('node-1');
    run(m, SCHEDULE_MS * 2);
    const tried = m.unscheduled.find((p) => p.failedScheduling);
    expect(tried).toBeDefined();
    expect(tried!.reason).toBe(
      '0/3 nodes are available: 1 Insufficient cpu, 1 Insufficient memory, 1 node(s) were unschedulable. preemption: 0/3 nodes are available: 1 Preemption is not helpful for scheduling, 2 No preemption victims found for incoming pod.',
    );
    run(m, 10_000);
    expect(m.unscheduled).toHaveLength(4);
    expect(m.readyCount).toBe(8);
  });

  it('deletes the node only once it has no Pods left', () => {
    const m = new SelfHealingModel({ replicas: 6 });
    m.drainNode('node-2');
    m.advance(TERMINATE_MS - 100);
    expect(m.nodes.map((n) => n.name)).toContain('node-2');
    m.advance(200);
    expect(m.podsOn('node-2')).toHaveLength(0);
    expect(m.nodes.map((n) => n.name)).not.toContain('node-2');
    expect(m.events.some((e) => e.reason === 'RemovingNode' && e.message === 'Node node-2 event: Removing Node node-2 from Controller')).toBe(true);
  });

  it('never removes the last node, and does not reuse a removed name', () => {
    const m = new SelfHealingModel({ replicas: 2 });
    expect(m.drainNode('node-1')).not.toBeNull();
    expect(m.drainNode('node-2')).not.toBeNull();
    expect(m.canDrain).toBe(false);
    expect(m.nodeToDrain).toBeNull();
    expect(m.drainNode('node-3')).toBeNull();
    run(m, 5000);
    expect(m.nodes.map((n) => n.name)).toEqual(['node-3']);
    expect(m.readyCount).toBe(2);
    expect(m.addNode()!.name).toBe('node-4');
  });

  it('cannot fail a node that is being drained', () => {
    const m = new SelfHealingModel({ replicas: 6 });
    m.drainNode('node-1');
    expect(m.failNode('node-1')).toBeNull();
    expect(m.nodeToFail?.name).not.toBe('node-1');
  });
});

describe('SelfHealingModel: things to try', () => {
  it('every mission is achievable in one session', () => {
    const m = new SelfHealingModel();
    m.deletePod();
    run(m, 4000);
    m.setReplicas(13);
    run(m, 5000);
    m.addNode();
    run(m, 4000);
    // With 13 replicas there is no room left once a node fails; scale down first.
    m.setReplicas(8);
    m.failNode();
    run(m, EVICT_MS + 8000);
    m.recoverNode();
    run(m, 1000);
    for (const id of MISSION_IDS) expect(m.missions.has(id), id).toBe(true);
  });

  it('is deterministic for a seed', () => {
    const a = new SelfHealingModel({ seed: 3 });
    const b = new SelfHealingModel({ seed: 3 });
    a.failNode();
    b.failNode();
    a.advance(EVICT_MS + 5000);
    b.advance(EVICT_MS + 5000);
    expect(a.pods.map((p) => `${p.name}@${p.node}`)).toEqual(b.pods.map((p) => `${p.name}@${p.node}`));
  });
});
