import { useRef, useState } from 'react';
import { useInView, usePrefersReducedMotion } from '@/lib/hooks';
import {
  ButtonRow,
  LabButton,
  LabFrame,
  Missions,
  Narration,
  Segmented,
  SimCanvas,
  SimDot,
  SimNode,
  Slider,
  Stat,
  StatRow,
  labStyles,
  lerp,
  useSimulationClock,
  type DotTone,
  type Mission,
  type SimTone,
  type StatTone,
} from '../kit';
import {
  INITIAL_BALANCE,
  MISSION_IDS,
  ReplicationModel,
  nodeValue,
  nodeVersion,
  type DbNode,
  type Message,
  type MissionId,
  type Mode,
  type NodeId,
  type ReadTarget,
} from './replicationModel';
import styles from './ReplicationLab.module.css';

const WIDTH = 740;
const HEIGHT = 370;
const CLIENT = { x: 70, y: 190, w: 112, h: 56 };
const NODE_X = 318;
const NODE_W = 196;
const NODE_H = 60;
const NODE_Y: Record<NodeId, number> = { a: 72, b: 190, c: 308 };
const NODE_RANK: Record<NodeId, number> = { a: 0, b: 1, c: 2 };
const NODE_LEFT = NODE_X - NODE_W / 2;
const NODE_RIGHT = NODE_X + NODE_W / 2;
const CLIENT_RIGHT = CLIENT.x + CLIENT.w / 2;
const ARC_X = NODE_RIGHT + 6;
const LOG_X = 512;
const SLOT_W = 40;
const SLOT_H = 40;
const SLOT_GAP = 4;
const LOG_SLOTS = 5;
const FLASH_MS = 700;

const MODES = [
  { value: 'async', label: 'Async' },
  { value: 'semi', label: 'Semi-sync' },
  { value: 'sync', label: 'Sync' },
] as const satisfies readonly { value: Mode; label: string }[];

const MISSION_TEXT: Record<MissionId, string> = {
  stale: 'Write, then read from a follower before the change reaches it (a stale read).',
  latency: 'Make a write in async mode, then switch to sync and write again. Compare the write latency.',
  lose: 'In async mode, write and then crash the leader (click it) before the followers catch up. A confirmed write disappears.',
  safe: 'In sync or semi-sync mode, crash the leader while a write is still replicating, without losing any confirmed write.',
  rejoin: 'After a failover, click the crashed node to restart it and watch it rejoin as a follower.',
};

const DEFAULT_LAG = 2000;

export default function ReplicationLab() {
  const modelRef = useRef<ReplicationModel>(null);
  if (!modelRef.current) modelRef.current = new ReplicationModel({ lagMs: DEFAULT_LAG });
  const model = modelRef.current;

  const [readTarget, setReadTarget] = useState<ReadTarget>('b');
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
    modelRef.current = new ReplicationModel({ lagMs: DEFAULT_LAG });
    setReadTarget('b');
    setPaused(false);
    rerender();
  };

  const clickNode = (id: NodeId) => {
    const node = model.node(id);
    if (!node.up) act(() => model.restart(id));
    else if (model.leaderId === id) act(() => model.crashLeader());
  };

  const leader = model.leader;
  const failover = model.failover;
  const lastWrite = [...model.writes].reverse().find((w) => w.latencyMs !== undefined);
  const pendingWrite = model.writes.find((w) => w.status === 'sending' || w.status === 'replicating' || w.status === 'confirming');
  const lastRead = [...model.reads].reverse().find((r) => r.status === 'done' || r.status === 'failed');

  const stage = (
    <SimCanvas width={WIDTH} height={HEIGHT} label="A client, one leader database and two follower databases, with each node's replication log">
      {failover && failover.phase !== 'done' && (
        <text className={labStyles.svgTextStrong} x={14} y={24}>
          {failover.phase === 'detecting' ? 'Failover: waiting for a missed heartbeat timeout…' : `Failover: promoting ${model.node(failover.newLeader!).name}…`}
        </text>
      )}
      <text className={labStyles.svgText} x={LOG_X} y={24}>
        Replication log (newest on the right)
      </text>

      {model.nodes.map((n) => (
        <line
          key={`client-${n.id}`}
          className={labStyles.simLine}
          data-active={n.id === model.clientLeader && n.up}
          x1={CLIENT_RIGHT + 6}
          y1={CLIENT.y}
          x2={NODE_LEFT - 6}
          y2={NODE_Y[n.id]}
          strokeDasharray={n.id === model.clientLeader ? undefined : '5 5'}
        />
      ))}

      {leader &&
        model.followersOf(leader.id).map((f) => (
          <path key={`arc-${f.id}`} className={`${labStyles.simLine} ${styles.arc}`} d={arcPath(leader.id, f.id)} />
        ))}

      <SimNode x={CLIENT.x} y={CLIENT.y} w={CLIENT.w} h={CLIENT.h} kind="server" label="Client" sublabel="your app" />
      <text className={labStyles.svgText} x={CLIENT.x} y={CLIENT.y - 40} textAnchor="middle">
        writes go to {model.node(model.clientLeader).name}
      </text>
      {pendingWrite && (
        <text className={labStyles.svgMono} x={CLIENT.x} y={CLIENT.y + 46} textAnchor="middle">
          waiting {((model.now - pendingWrite.sentAt) / 1000).toFixed(1)} s
        </text>
      )}
      {lastRead && (
        <text className={labStyles.svgMono} x={CLIENT.x} y={CLIENT.y + 62} textAnchor="middle">
          {lastRead.status === 'failed' ? `last read: ${model.node(lastRead.target).name} failed` : `last read: v${lastRead.version} from ${model.node(lastRead.target).name}`}
        </text>
      )}
      {lastRead && lastRead.status === 'done' && lastRead.leaderVersion != null && lastRead.leaderVersion > (lastRead.version ?? 0) && (
        <text className={labStyles.svgTextStrong} x={CLIENT.x} y={CLIENT.y + 78} textAnchor="middle">
          stale by {lastRead.leaderVersion - (lastRead.version ?? 0)}
        </text>
      )}

      {model.nodes.map((n) => (
        <DbNodeView key={n.id} model={model} node={n} onClick={() => clickNode(n.id)} />
      ))}

      {model.messages.map((m) => (
        <MessageDot key={m.id} message={m} now={model.now} still={reducedMotion} />
      ))}
    </SimCanvas>
  );

  const readOptions = [
    { value: 'leader', label: 'Leader' },
    ...model.nodes.map((n) => ({ value: n.id, label: n.name })),
  ] as { value: ReadTarget; label: string }[];

  const controls = (
    <>
      <div className={styles.group}>
        <span className={labStyles.controlLabel}>Client</span>
        <ButtonRow>
          <LabButton variant="primary" onClick={() => act(() => model.write())} ariaLabel={`Write balance = ${model.nextValue}`}>
            Write {model.nextValue}
          </LabButton>
          <LabButton onClick={() => act(() => model.read(readTarget))}>Read</LabButton>
        </ButtonRow>
      </div>
      <Segmented label="Send reads to" value={readTarget} options={readOptions} onChange={setReadTarget} />
      <Segmented label="Replication" value={model.mode} options={MODES} onChange={(mode) => act(() => model.setMode(mode))} />
      <Slider
        label="Replication delay"
        value={model.lagMs}
        min={500}
        max={6000}
        step={500}
        format={(v) => `${(v / 1000).toFixed(1)} s`}
        onChange={(v) => act(() => model.setLag(v))}
      />
      <div className={styles.group}>
        <ButtonRow>
          <LabButton variant="danger" onClick={() => act(() => model.crashLeader())} disabled={!model.canCrashLeader}>
            Crash leader
          </LabButton>
          <LabButton onClick={() => setPaused((p) => !p)}>{paused ? 'Resume' : 'Pause'}</LabButton>
        </ButtonRow>
        <p className={styles.hint}>
          Click the leader to crash it, and a crashed node to restart it. Node C is further away, so its copy lags 1.6 times as much. Time is slowed down so you can watch each message.
        </p>
      </div>
    </>
  );

  const missions: Mission[] = MISSION_IDS.map((id) => ({ id, text: MISSION_TEXT[id], done: model.missions.has(id) }));

  const readout = (
    <>
      <StatRow>
        <Stat label="Leader" value={leader ? `${leader.name} · v${nodeVersion(leader)}` : 'none'} tone={leader ? 'ok' : 'error'} hint={leader ? `balance = ${nodeValue(leader)}` : 'failover in progress'} />
        <Stat
          label="Last write"
          value={lastWrite?.latencyMs !== undefined ? `${(lastWrite.latencyMs / 1000).toFixed(1)} s` : '—'}
          hint={lastWrite ? `latency, ${MODES.find((m) => m.value === lastWrite.mode)?.label.toLowerCase()}` : 'latency'}
        />
        <Stat label="Stale reads" value={String(model.staleReads)} tone={model.staleReads > 0 ? 'warn' : 'neutral'} hint="older than the leader" />
        <Stat label="Lost writes" value={String(model.lostWrites)} tone={model.lostWrites > 0 ? 'error' : 'neutral'} hint="confirmed, then lost" />
      </StatRow>
      <Missions missions={missions} />
    </>
  );

  return (
    <div ref={rootRef}>
      <LabFrame
        title="Replication Playground"
        goal="Write to the leader, read from any copy, change the replication mode, and crash the leader to see what a failover keeps and what it loses."
        stage={stage}
        stageAnchor="center"
        controls={controls}
        narrationLines={3}
        narration={<Narration tone={model.narration.tone as StatTone}>{model.narration.text}</Narration>}
        readout={readout}
        onReset={reset}
      />
    </div>
  );
}

function DbNodeView({ model, node, onClick }: { model: ReplicationModel; node: DbNode; onClick: () => void }) {
  const y = NODE_Y[node.id];
  const leader = model.leader;
  const isLeader = model.leaderId === node.id;
  const promoting = model.failover?.phase === 'promoting' && model.failover.newLeader === node.id;
  const behind = leader && !isLeader && node.up && nodeVersion(node) < nodeVersion(leader);

  let role = 'follower';
  let tone: SimTone = 'neutral';
  if (!node.up) {
    role = 'down';
    tone = 'error';
  } else if (isLeader) {
    role = 'leader';
    tone = 'ok';
  } else if (promoting) {
    role = 'promoting';
    tone = 'busy';
  } else if (node.rejoining) {
    role = 'rejoining';
    tone = 'warn';
  } else if (behind) {
    tone = 'warn';
  }

  const sublabel = node.up ? `v${nodeVersion(node)} · balance ${nodeValue(node)}` : 'down · click to restart';
  const clickable = !node.up || (isLeader && model.canCrashLeader);
  const action = !node.up ? 'Restart this node.' : 'Crash the leader.';

  // Show the base state (v0) followed by the log, keeping only the newest slots.
  const slots: { index: number; value: number; tone?: string }[] = [{ index: 0, value: INITIAL_BALANCE }];
  const everywhere = model.replicatedEverywhere();
  node.log.forEach((entry, i) => {
    let slotTone: string | undefined;
    const onLeader = leader ? leader.log[entry.index - 1] : undefined;
    const lost = model.failover?.phase === 'done' && !node.up && !(onLeader && onLeader.term === entry.term && onLeader.writeId === entry.writeId);
    if (lost) slotTone = 'error';
    else if (isLeader && entry.index > everywhere) slotTone = 'warn';
    else if (i === node.log.length - 1 && model.now - node.lastAppliedAt < FLASH_MS) slotTone = 'accent';
    slots.push({ index: entry.index, value: entry.value, tone: slotTone });
  });
  const visible = slots.slice(-LOG_SLOTS);

  return (
    <g>
      <SimNode
        x={NODE_X}
        y={y}
        w={NODE_W}
        h={NODE_H}
        kind="database"
        label={`Node ${node.name} · ${role}`}
        sublabel={sublabel}
        tone={tone}
        onClick={clickable ? onClick : undefined}
        ariaLabel={`Node ${node.name}, ${role}, version ${nodeVersion(node)}. ${action}`}
      />
      {visible.map((s, i) => (
        <g key={`${s.index}-${s.value}-${i}`} transform={`translate(${LOG_X + i * (SLOT_W + SLOT_GAP)} ${y - SLOT_H / 2})`}>
          <rect className={labStyles.svgSlot} data-tone={node.up || s.tone === 'error' ? s.tone : 'empty'} width={SLOT_W} height={SLOT_H} rx={6} />
          <text className={labStyles.svgTextStrong} x={SLOT_W / 2} y={17} textAnchor="middle">
            v{s.index}
          </text>
          <text className={labStyles.svgMono} x={SLOT_W / 2} y={32} textAnchor="middle">
            {s.value}
          </text>
        </g>
      ))}
    </g>
  );
}

function arcControl(from: NodeId, to: NodeId): { x: number; y: number } {
  const distance = Math.abs(NODE_RANK[from] - NODE_RANK[to]);
  return { x: ARC_X + 50 * distance, y: (NODE_Y[from] + NODE_Y[to]) / 2 };
}

function arcPath(from: NodeId, to: NodeId): string {
  const c = arcControl(from, to);
  return `M ${ARC_X} ${NODE_Y[from]} Q ${c.x} ${c.y} ${ARC_X} ${NODE_Y[to]}`;
}

function arcPoint(from: NodeId, to: NodeId, t: number): { x: number; y: number } {
  const c = arcControl(from, to);
  const y0 = NODE_Y[from];
  const y1 = NODE_Y[to];
  const u = 1 - t;
  return { x: u * u * ARC_X + 2 * u * t * c.x + t * t * ARC_X, y: u * u * y0 + 2 * u * t * c.y + t * t * y1 };
}

const DOT_STYLE: Record<Message['kind'], { tone: DotTone; label: (m: Message) => string }> = {
  write: { tone: 'request', label: () => 'write' },
  'write-ok': { tone: 'response', label: () => 'ok' },
  'write-fail': { tone: 'error', label: () => 'failed' },
  read: { tone: 'request', label: () => 'read' },
  'read-reply': { tone: 'response', label: () => 'reply' },
  entry: { tone: 'data', label: (m) => (m.kind === 'entry' ? `v${m.entry.index}` : '') },
  ack: { tone: 'response', label: () => 'ack' },
};

function MessageDot({ message: m, now, still }: { message: Message; now: number; still: boolean }) {
  const span = Math.max(1, m.arriveAt - m.sentAt);
  const t = still ? 0.5 : Math.max(0, Math.min(1, (now - m.sentAt) / span));
  const style = DOT_STYLE[m.kind];
  const tone: DotTone = m.kind === 'read-reply' && !m.ok ? 'error' : style.tone;
  let x: number;
  let y: number;
  if (m.from === 'client' || m.to === 'client') {
    const node = (m.from === 'client' ? m.to : m.from) as NodeId;
    const nodeEnd = { x: NODE_LEFT - 6, y: NODE_Y[node] };
    const clientEnd = { x: CLIENT_RIGHT + 6, y: CLIENT.y };
    const [a, b] = m.from === 'client' ? [clientEnd, nodeEnd] : [nodeEnd, clientEnd];
    x = lerp(a.x, b.x, t);
    y = lerp(a.y, b.y, t);
  } else {
    ({ x, y } = arcPoint(m.from as NodeId, m.to as NodeId, t));
  }
  return (
    <g>
      <SimDot x={x} y={y} tone={tone} r={5.5} />
      <text className={labStyles.svgMono} x={x + 8} y={y - 6}>
        {style.label(m)}
      </text>
    </g>
  );
}
