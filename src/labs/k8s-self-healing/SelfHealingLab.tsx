import { useRef, useState, type KeyboardEvent } from 'react';
import { useInView, usePrefersReducedMotion } from '@/lib/hooks';
import {
  ButtonRow,
  LabButton,
  LabFrame,
  Missions,
  Narration,
  SimCanvas,
  SimNode,
  Slider,
  StableHeight,
  Stat,
  StatRow,
  labStyles,
  useSimulationClock,
  type Mission,
  type SimTone,
} from '../kit';
import {
  EVICT_MS,
  MAX_REPLICAS,
  MIN_REPLICAS,
  MISSION_IDS,
  POD_CPU,
  POD_MEM,
  SelfHealingModel,
  type MissionId,
  type Pod,
  type WorkerNode,
} from './selfHealingModel';
import styles from './SelfHealingLab.module.css';

const WIDTH = 720;
const HEIGHT = 356;
const PLANE = { x: 12, y: 12, w: 696, h: 104 };
const QUEUE_X = 400;
const QUEUE_CHIP_W = 46;
const QUEUE_CHIP_H = 28;
const QUEUE_GAP = 4;
const QUEUE_PER_ROW = 6;
const NODE_TOP = 134;
const NODE_W = 132;
const NODE_H = 206;
const NODE_GAP = 9;
const BAR_W = NODE_W - 24;
const CHIP_W = 52;
const CHIP_H = 40;

const MISSION_TEXT: Record<MissionId, string> = {
  replace: 'Delete a Pod (click it) and watch the ReplicaSet create a replacement.',
  pending: 'Raise the replicas until a Pod stays Pending because no node has room.',
  room: 'While a Pod is Pending, add a node so the scheduler can place it.',
  heal: 'Fail a node and wait until every replica is running again on the other nodes.',
  recover: 'Recover the failed node after its Pods were replaced. Do they move back?',
};

function formatTime(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}

function nodeX(index: number, count: number): number {
  const row = count * NODE_W + (count - 1) * NODE_GAP;
  return (WIDTH - row) / 2 + index * (NODE_W + NODE_GAP);
}

export default function SelfHealingLab() {
  const modelRef = useRef<SelfHealingModel>(null);
  if (!modelRef.current) modelRef.current = new SelfHealingModel();
  const model = modelRef.current;

  const [paused, setPaused] = useState(false);
  const [, setFrame] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.2);
  const reducedMotion = usePrefersReducedMotion();

  const rerender = () => setFrame((f) => (f + 1) % 1_000_000);

  useSimulationClock((dt) => {
    model.advance(dt);
    rerender();
  }, inView && !paused);

  const act = (fn: () => void) => {
    fn();
    rerender();
  };

  const reset = () => {
    modelRef.current = new SelfHealingModel();
    setPaused(false);
    rerender();
  };

  const toggleNode = (n: WorkerNode) => {
    if (n.draining) return;
    act(() => (n.ready ? model.failNode(n.name) : model.recoverNode(n.name)));
  };

  const active = model.activePods.length;
  const unscheduled = model.unscheduled;
  const ready = model.readyCount;
  const allGood = active === model.desired && ready === model.desired;

  const rsTone: SimTone = allGood ? 'ok' : unscheduled.some((p) => p.failedScheduling) ? 'warn' : 'busy';
  const schedulerTone: SimTone = unscheduled.length === 0 ? 'neutral' : unscheduled.every((p) => p.failedScheduling) ? 'warn' : 'busy';
  const queueShown = unscheduled.slice(0, QUEUE_PER_ROW * 2);

  const stage = (
    <SimCanvas width={WIDTH} height={HEIGHT} label="A Kubernetes control plane with a ReplicaSet controller and a scheduler, a queue of Pending Pods, and worker nodes with the Pods bound to them">
      <rect className={styles.plane} x={PLANE.x} y={PLANE.y} width={PLANE.w} height={PLANE.h} rx={10} />
      <text className={styles.groupLabel} x={PLANE.x + 12} y={PLANE.y + 16}>
        Control plane
      </text>
      <SimNode
        x={112}
        y={70}
        w={176}
        kind="service"
        label="ReplicaSet"
        sublabel={`want ${model.desired} · have ${active}`}
        tone={rsTone}
      />
      <SimNode
        x={300}
        y={70}
        w={160}
        kind="generic"
        label="Scheduler"
        sublabel={unscheduled.length === 0 ? 'nothing to place' : `${unscheduled.length} to place`}
        tone={schedulerTone}
      />
      <text className={labStyles.svgText} x={QUEUE_X} y={PLANE.y + 16}>
        Pending, no node yet
      </text>
      {queueShown.map((p, i) => (
        <PodChip
          key={p.name}
          model={model}
          pod={p}
          x={QUEUE_X + (i % QUEUE_PER_ROW) * (QUEUE_CHIP_W + QUEUE_GAP)}
          y={PLANE.y + 26 + Math.floor(i / QUEUE_PER_ROW) * (QUEUE_CHIP_H + QUEUE_GAP)}
          w={QUEUE_CHIP_W}
          h={QUEUE_CHIP_H}
          compact
          onDelete={() => act(() => model.deletePod(p.name))}
        />
      ))}
      {unscheduled.length > queueShown.length && (
        <text className={labStyles.svgMono} x={QUEUE_X} y={PLANE.y + PLANE.h - 4}>
          +{unscheduled.length - queueShown.length} more
        </text>
      )}
      {unscheduled.length === 0 && (
        <text className={labStyles.svgText} x={QUEUE_X} y={PLANE.y + 46}>
          (empty)
        </text>
      )}

      {model.nodes.map((n, i) => (
        <NodeView
          key={n.name}
          model={model}
          node={n}
          x={nodeX(i, model.nodes.length)}
          onToggle={() => toggleNode(n)}
          onDeletePod={(name) => act(() => model.deletePod(name))}
        />
      ))}
    </SimCanvas>
  );

  const toFail = model.nodeToFail;
  const toRecover = model.nodeToRecover;
  const toDrain = model.nodeToDrain;

  const controls = (
    <>
      <Slider
        label="Replicas"
        value={model.desired}
        min={MIN_REPLICAS}
        max={MAX_REPLICAS}
        onChange={(v) => act(() => model.setReplicas(v))}
      />
      <div className={styles.group}>
        <span className={labStyles.controlLabel}>Pods</span>
        <ButtonRow>
          <LabButton variant="danger" onClick={() => act(() => model.deletePod())} disabled={active === 0}>
            Delete a Pod
          </LabButton>
        </ButtonRow>
      </div>
      <div className={styles.group}>
        <span className={labStyles.controlLabel}>Nodes</span>
        <ButtonRow>
          <LabButton
            variant="danger"
            onClick={() => act(() => model.failNode())}
            disabled={!toFail}
            ariaLabel={toFail ? `Fail a node (${toFail.name})` : 'Fail a node'}
          >
            Fail a node
          </LabButton>
          <LabButton onClick={() => act(() => model.recoverNode())} disabled={!toRecover} ariaLabel={toRecover ? `Recover ${toRecover.name}` : 'Recover node'}>
            Recover node
          </LabButton>
          <LabButton
            onClick={() => act(() => model.drainNode())}
            disabled={!toDrain}
            ariaLabel={toDrain ? `Drain and remove a node (${toDrain.name})` : 'Drain and remove a node'}
          >
            Drain and remove a node
          </LabButton>
          <LabButton onClick={() => act(() => model.addNode())} disabled={!model.canAddNode}>
            Add a node
          </LabButton>
        </ButtonRow>
      </div>
      <div className={styles.group}>
        <ButtonRow>
          <LabButton onClick={() => setPaused((p) => !p)}>{paused ? 'Resume' : 'Pause'}</LabButton>
        </ButtonRow>
      </div>
    </>
  );

  const help = (
    <>
      <p>
        Click a Pod to delete it and a node to fail or recover it. Drain and remove runs kubectl drain, then kubectl delete node. The last node cannot be removed. Each Pod requests {POD_CPU}m CPU and {POD_MEM}Mi memory. The bars show how much of each node is already requested.
      </p>
      <p>
        Simplified: a real cluster first marks a silent node unhealthy after missed heartbeats, then by default waits 5 minutes before evicting its Pods (taint-based eviction). Here the whole wait is {EVICT_MS / 1000} seconds.
      </p>
    </>
  );

  const missions: Mission[] = MISSION_IDS.map((id) => ({ id, text: MISSION_TEXT[id], done: model.missions.has(id) }));
  const recent = [...model.events].slice(-5).reverse();
  const downNodes = model.nodes.length - model.readyNodes;

  const readout = (
    <>
      <StatRow>
        <Stat label="Desired" value={String(model.desired)} hint="spec.replicas" />
        <Stat label="Ready" value={`${ready} of ${model.desired}`} tone={ready === model.desired ? 'ok' : 'warn'} hint="running on a Ready node" />
        <Stat
          label="Pending"
          value={String(model.pendingPhase)}
          tone={unscheduled.some((p) => p.failedScheduling) ? 'warn' : 'neutral'}
          hint={unscheduled.length > 0 ? `${unscheduled.length} with no node yet` : 'created, not running yet'}
        />
        <Stat
          label="Nodes ready"
          value={`${model.readyNodes} of ${model.nodes.length}`}
          tone={downNodes > 0 ? 'error' : 'neutral'}
          hint={downNodes > 0 ? `${downNodes} not responding` : 'all responding'}
        />
      </StatRow>
      <div className={styles.group}>
        <span className={styles.logTitle}>Cluster events (kubectl get events)</span>
        <StableHeight>
          <ol className={styles.log} aria-label="Cluster events, newest first">
            {recent.length === 0 && <li className={styles.empty}>No events yet.</li>}
            {recent.map((e, i) => (
              <li key={`${e.at}-${i}-${e.message}`} data-type={e.type}>
                <time>{formatTime(e.at)}</time>
                <span>
                  <strong>{e.reason}</strong> {e.message}
                </span>
              </li>
            ))}
          </ol>
        </StableHeight>
      </div>
      <Missions missions={missions} />
    </>
  );

  return (
    <div ref={rootRef} className={styles.root} data-reduced={reducedMotion}>
      <LabFrame
        title="Self-Healing Cluster"
        goal="Change the replica count, delete Pods and fail nodes. Watch the ReplicaSet controller, the scheduler and the kubelets bring the cluster back to the desired state."
        help={help}
        helpLabel="How to use it, and what is simplified"
        stage={stage}
        controls={controls}
        narrationLines={3}
        narration={<Narration tone={model.narration.tone}>{model.narration.text}</Narration>}
        readout={readout}
        onReset={reset}
      />
    </div>
  );
}

function NodeView({
  model,
  node,
  x,
  onToggle,
  onDeletePod,
}: {
  model: SelfHealingModel;
  node: WorkerNode;
  x: number;
  onToggle: () => void;
  onDeletePod: (name: string) => void;
}) {
  const view = model.nodeView(node);
  const pods = model.podsOn(node.name);
  const cpuShare = view.cpuRequested / node.cpu;
  const memShare = view.memRequested / node.mem;
  const evictIn = node.downSince !== null && !node.evicted ? Math.max(0, EVICT_MS - (model.now - node.downSince)) : null;
  const status = !node.ready ? 'NotReady' : node.unschedulable ? 'SchedulingDisabled' : 'Ready';
  const statusLong = !node.ready ? 'NotReady' : node.unschedulable ? 'Ready,SchedulingDisabled, draining' : 'Ready';
  const countdown = evictIn !== null && pods.some((p) => p.status !== 'Terminating') ? `evict in ${Math.ceil(evictIn / 1000)}s` : null;
  const size = `${node.cpu / 1000} CPU, ${node.mem / 1024}Gi`;
  const action = node.draining ? 'Being drained.' : node.ready ? 'Fail this node.' : 'Recover this node.';
  const interactive = !node.draining;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggle();
    }
  };

  return (
    <g transform={`translate(${x} ${NODE_TOP})`}>
      <g
        className={labStyles.simNode}
        data-tone={!node.ready ? 'error' : node.draining ? 'warn' : 'neutral'}
        data-interactive={interactive ? 'true' : 'false'}
        role={interactive ? 'button' : 'group'}
        tabIndex={interactive ? 0 : undefined}
        aria-label={`${node.name}, ${statusLong}${countdown ? `, Pods ${countdown}` : ''}, ${size}, ${pods.length} Pods. ${action}`}
        onClick={interactive ? onToggle : undefined}
        onKeyDown={interactive ? onKeyDown : undefined}
      >
        <rect className={labStyles.simNodeBox} width={NODE_W} height={NODE_H} rx={10} />
        <text className={labStyles.simNodeLabel} x={12} y={21}>
          {node.name}
        </text>
        <text className={labStyles.svgText} x={NODE_W - 12} y={21} textAnchor="end">
          {countdown ?? (node.draining ? 'draining' : size)}
        </text>
        <text className={node.unschedulable ? labStyles.svgText : labStyles.svgTextStrong} x={12} y={38}>
          {status}
        </text>
      </g>
      <g className={styles.passive}>
        <Bar y={52} label={`CPU ${view.cpuRequested}/${node.cpu}m`} share={cpuShare} />
        <Bar y={80} label={`Mem ${view.memRequested}/${node.mem}Mi`} share={memShare} />
      </g>
      {pods.slice(0, 4).map((p, i) => (
        <PodChip
          key={p.name}
          model={model}
          pod={p}
          x={12 + (i % 2) * (CHIP_W + 4)}
          y={110 + Math.floor(i / 2) * (CHIP_H + 6)}
          w={CHIP_W}
          h={CHIP_H}
          onDelete={() => onDeletePod(p.name)}
        />
      ))}
      {pods.length === 0 && (
        <text className={`${labStyles.svgText} ${styles.passive}`} x={NODE_W / 2} y={156} textAnchor="middle">
          no Pods
        </text>
      )}
    </g>
  );
}

function Bar({ y, label, share }: { y: number; label: string; share: number }) {
  const clamped = Math.max(0, Math.min(1, share));
  return (
    <g>
      <text className={labStyles.svgMono} x={12} y={y}>
        {label}
      </text>
      <rect className={labStyles.svgBarTrack} x={12} y={y + 6} width={BAR_W} height={6} rx={3} />
      {clamped > 0 && (
        <rect className={labStyles.svgBarFill} data-tone={clamped >= 1 ? 'warn' : 'ok'} x={12} y={y + 6} width={BAR_W * clamped} height={6} rx={3} />
      )}
    </g>
  );
}

function podLook(model: SelfHealingModel, pod: Pod): { tone: string | undefined; label: string; long: string } {
  const nodeReady = pod.node === null || model.node(pod.node).ready;
  switch (pod.status) {
    case 'Terminating':
      return { tone: 'empty', label: 'Stopping', long: 'Terminating' };
    case 'Pending':
      return pod.failedScheduling
        ? { tone: 'warn', label: 'Pending', long: `Pending. ${pod.reason ?? ''}` }
        : { tone: undefined, label: 'Pending', long: 'Pending, waiting for the scheduler' };
    case 'ContainerCreating':
      return nodeReady ? { tone: 'accent', label: 'Creating', long: 'ContainerCreating' } : { tone: 'warn', label: 'Not ready', long: 'ContainerCreating on a node that is not responding' };
    case 'Running':
      return nodeReady ? { tone: 'ok', label: 'Running', long: 'Running and ready' } : { tone: 'warn', label: 'Not ready', long: 'Running, not ready: its node is not responding' };
  }
}

function PodChip({
  model,
  pod,
  x,
  y,
  w,
  h,
  compact = false,
  onDelete,
}: {
  model: SelfHealingModel;
  pod: Pod;
  x: number;
  y: number;
  w: number;
  h: number;
  compact?: boolean;
  onDelete: () => void;
}) {
  const look = podLook(model, pod);
  const interactive = pod.status !== 'Terminating';
  const where = pod.node ? ` on ${pod.node}` : '';
  return (
    <g
      className={styles.chip}
      data-interactive={interactive}
      transform={`translate(${x} ${y})`}
      {...(interactive && {
        role: 'button',
        tabIndex: 0,
        'aria-label': `Pod ${model.fullName(pod)}, ${look.long}${where}. Delete this Pod.`,
        onClick: onDelete,
        onKeyDown: (e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onDelete();
          }
        },
      })}
    >
      <rect className={labStyles.svgSlot} data-tone={look.tone} width={w} height={h} rx={5} />
      {compact ? (
        <text className={styles.chipName} x={w / 2} y={h / 2 + 4} textAnchor="middle">
          {pod.suffix}
        </text>
      ) : (
        <>
          <text className={styles.chipName} x={w / 2} y={17} textAnchor="middle">
            {pod.suffix}
          </text>
          <text className={styles.chipStatus} x={w / 2} y={31} textAnchor="middle">
            {look.label}
          </text>
        </>
      )}
    </g>
  );
}
