import { useRef, useState } from 'react';
import { useInView, usePrefersReducedMotion } from '@/lib/hooks';
import {
  ButtonRow,
  LabButton,
  LabFrame,
  Missions,
  Segmented,
  SimCanvas,
  SimDot,
  SimLine,
  SimNode,
  Slider,
  Sparkline,
  Stat,
  StatRow,
  Narration,
  createRandom,
  labStyles,
  lerp,
  useSimulationClock,
  type DotTone,
  type Mission,
  type SimTone,
  type StatTone,
} from '../kit';
import {
  BACKLOG_TARGET,
  MAX_CONSUMERS,
  MAX_DEPTH,
  MISSION_IDS,
  QueueSim,
  SPIKE_MS,
  SPIKE_MULTIPLIER,
  VISIBILITY_TIMEOUT_MS,
  describeQueue,
  type Consumer,
  type MissionId,
  type QueueConfig,
  type WindowMetrics,
} from './queueModel';
import styles from './MessageQueueLab.module.css';

const WIDTH = 720;
const HEIGHT = 360;

const PRODUCER = { x: 92, y: 150, w: 140 };
const FRAME = { x: 272, y: 62, w: 176, h: 166 };
const QUEUE_MID_Y = 150;
const COLS = 10;
const ROWS = 8;
const CELL = 13;
const CELL_GAP = 3;
const GRID_W = COLS * (CELL + CELL_GAP) - CELL_GAP;
const GRID_X = FRAME.x + (FRAME.w - GRID_W) / 2;
const GRID_BOTTOM = FRAME.y + 142;
const DLQ = { x: 360, y: 310, w: 186 };
const CONSUMER_X = 612;
const CONSUMER_W = 168;
const CONSUMER_H = 44;

const DOT_MS = 450;
const MAX_DOTS_PER_SECOND = 14;
const HISTORY = 60;
const SEED = 21;

const ATTEMPTS = [
  { value: '1', label: '1' },
  { value: '3', label: '3' },
  { value: '5', label: '5' },
] as const;

type AttemptsValue = (typeof ATTEMPTS)[number]['value'];

const MISSION_TEXT: Record<MissionId, string> = {
  backlog: `Publish faster than the consumers can keep up, and let the backlog grow past ${BACKLOG_TARGET} jobs.`,
  drain: `With a backlog of ${BACKLOG_TARGET}+ jobs, add consumers until it drains back to zero.`,
  spike: 'Fire a traffic spike that builds a backlog, then let it drain to zero without a single job rejected or dead-lettered.',
  dlq: 'Raise the failure rate until a job fails every attempt and lands in the dead-letter queue.',
  crash: 'Click a busy consumer to crash it mid-job. Watch its job reappear after the visibility timeout and get finished by another consumer.',
};

interface Dot {
  kind: 'publish' | 'deliver' | 'dead';
  consumer: number;
  age: number;
}

interface Settings {
  publishRate: number;
  jobMs: number;
  failurePercent: number;
  attempts: AttemptsValue;
}

const INITIAL: Settings = { publishRate: 12, jobMs: 100, failurePercent: 0, attempts: '3' };

function toConfig(s: Settings): QueueConfig {
  return { publishRate: s.publishRate, jobMs: s.jobMs, failureRate: s.failurePercent / 100, maxAttempts: Number(s.attempts) };
}

function consumerY(index: number, count: number): number {
  return 170 + (index - (count - 1) / 2) * 54;
}

export default function MessageQueueLab() {
  const simRef = useRef<QueueSim>(null);
  if (!simRef.current) simRef.current = new QueueSim(3, createRandom(SEED));
  const sim = simRef.current;

  const [settings, setSettings] = useState<Settings>(INITIAL);
  const [metrics, setMetrics] = useState<WindowMetrics | null>(null);
  const [depthHistory, setDepthHistory] = useState<number[]>([]);
  const [, setFrame] = useState(0);

  const dots = useRef<Dot[]>([]);
  const dotBudget = useRef({ publish: 0, deliver: 0 });
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.2);
  const reducedMotion = usePrefersReducedMotion();
  const config = toConfig(settings);

  useSimulationClock((dt) => {
    const { events, metrics: closed } = sim.step(dt, config);

    if (!reducedMotion) {
      const budget = dotBudget.current;
      budget.publish = Math.min(budget.publish + (MAX_DOTS_PER_SECOND * dt) / 1000, 2);
      budget.deliver = Math.min(budget.deliver + (MAX_DOTS_PER_SECOND * dt) / 1000, 2);
      if (events.published > 0 && budget.publish >= 1) {
        dots.current.push({ kind: 'publish', consumer: 0, age: 0 });
        budget.publish -= 1;
      }
      for (const consumer of events.deliveries) {
        if (budget.deliver < 1) break;
        dots.current.push({ kind: 'deliver', consumer, age: 0 });
        budget.deliver -= 1;
      }
      if (events.deadLettered > 0) dots.current.push({ kind: 'dead', consumer: 0, age: 0 });
      for (const d of dots.current) d.age += dt;
      dots.current = dots.current.filter((d) => d.age < DOT_MS);
    } else if (dots.current.length) {
      dots.current = [];
    }

    if (closed) {
      setMetrics(closed);
      setDepthHistory((h) => [...h, closed.depth].slice(-HISTORY));
    }
    setFrame((f) => (f + 1) % 1_000_000);
  }, inView);

  const update = (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }));

  const reset = () => {
    simRef.current = new QueueSim(3, createRandom(SEED));
    dots.current = [];
    setSettings(INITIAL);
    setMetrics(null);
    setDepthHistory([]);
  };

  const depth = sim.depth;
  const perCell = depth <= COLS * ROWS ? 1 : depth <= COLS * ROWS * 5 ? 5 : 25;
  const filled = Math.ceil(depth / perCell);
  const target = sim.targetRate(config);
  const count = sim.consumers.length;
  const hasRetry = perCell === 1 && sim.queue.some((j) => j.attempts > 0);
  const nextVisible = sim.invisible.length ? Math.max(0, (sim.invisible[0]!.visibleAt - sim.now) / 1000) : null;

  const stage = (
    <SimCanvas width={WIDTH} height={HEIGHT} label="Producers publishing jobs into a queue that a pool of consumers works through">
      <SimLine x1={PRODUCER.x + PRODUCER.w / 2 + 6} y1={PRODUCER.y} x2={FRAME.x - 6} y2={QUEUE_MID_Y} active={target > 0} />
      {sim.consumers.map((c, i) => (
        <SimLine
          key={i}
          x1={FRAME.x + FRAME.w + 6}
          y1={QUEUE_MID_Y}
          x2={CONSUMER_X - CONSUMER_W / 2 - 6}
          y2={consumerY(i, count)}
          active={Boolean(c.job)}
          dashed={!c.alive}
        />
      ))}
      <SimLine x1={DLQ.x} y1={FRAME.y + FRAME.h + 24} x2={DLQ.x} y2={DLQ.y - 29} dashed />

      <SimNode
        x={PRODUCER.x}
        y={PRODUCER.y}
        w={PRODUCER.w}
        kind="service"
        label="Producers"
        sublabel={`${Math.round(target)} jobs/s${sim.spikeActive ? ' · spike' : ''}`}
        tone={sim.spikeActive ? 'warn' : 'neutral'}
      />

      <text className={labStyles.svgTextStrong} x={FRAME.x + FRAME.w / 2} y={FRAME.y - 10} textAnchor="middle">
        Queue · {depth} waiting
      </text>
      <rect className={labStyles.svgSlot} x={FRAME.x} y={FRAME.y} width={FRAME.w} height={FRAME.h} rx={10} />
      {Array.from({ length: COLS * ROWS }, (_, k) => {
        const row = Math.floor(k / COLS);
        const col = COLS - 1 - (k % COLS);
        const x = GRID_X + col * (CELL + CELL_GAP);
        const y = GRID_BOTTOM - CELL - row * (CELL + CELL_GAP);
        const state = k >= filled ? 'empty' : perCell === 1 && (sim.queue[k]?.attempts ?? 0) > 0 ? 'retry' : 'job';
        return <rect key={k} className={styles.cell} data-state={state} x={x} y={y} width={CELL} height={CELL} rx={3} />;
      })}
      <text className={labStyles.svgText} x={FRAME.x + FRAME.w / 2} y={FRAME.y + FRAME.h - 9} textAnchor="middle">
        {perCell > 1 ? `1 block = ${perCell} jobs` : hasRetry ? 'red = retry · next out ↘' : '1 block = 1 job · next out ↘'}
      </text>
      <text className={labStyles.svgMono} x={FRAME.x + FRAME.w / 2} y={FRAME.y + FRAME.h + 18} textAnchor="middle">
        {nextVisible !== null ? `${sim.invisible.length} invisible · back in ${nextVisible.toFixed(1)} s` : `${sim.inFlight} in flight (unacked)`}
      </text>

      <SimNode
        x={DLQ.x}
        y={DLQ.y}
        w={DLQ.w}
        h={46}
        kind="queue"
        label="Dead-letter queue"
        sublabel={`${sim.deadLetteredTotal} ${sim.deadLetteredTotal === 1 ? 'job' : 'jobs'}${sim.deadLetters[0] ? ` · last #${sim.deadLetters[0].id}` : ''}`}
        tone={sim.deadLetteredTotal > 0 ? 'error' : 'neutral'}
      />

      {sim.consumers.map((c, i) => (
        <ConsumerNode key={i} index={i} count={count} consumer={c} now={sim.now} onToggle={() => sim.toggleConsumer(i)} />
      ))}
      {count === 0 && (
        <text className={labStyles.svgText} x={CONSUMER_X} y={170} textAnchor="middle">
          No consumers running
        </text>
      )}

      {dots.current.map((d, i) => (
        <MessageDot key={i} dot={d} count={count} />
      ))}
    </SimCanvas>
  );

  const spikeLeft = sim.spikeRemainingMs;
  const controls = (
    <>
      <Slider label="Publish rate" value={settings.publishRate} min={0} max={100} step={2} format={(v) => `${v} jobs/s`} onChange={(publishRate) => update({ publishRate })} />
      <LabButton onClick={() => sim.triggerSpike()} disabled={sim.spikeActive} variant="primary">
        {sim.spikeActive ? `Spike running: ${(spikeLeft / 1000).toFixed(1)} s left` : `Traffic spike (${SPIKE_MULTIPLIER}× for ${SPIKE_MS / 1000} s)`}
      </LabButton>
      <div>
        <span className={labStyles.controlLabel}>Consumers: {count}</span>
        <ButtonRow>
          <LabButton onClick={() => sim.removeConsumer()} disabled={count <= 0} ariaLabel="Remove a consumer">
            − Remove
          </LabButton>
          <LabButton onClick={() => sim.addConsumer()} disabled={count >= MAX_CONSUMERS} variant="primary" ariaLabel="Add a consumer">
            + Add
          </LabButton>
        </ButtonRow>
      </div>
      <Slider
        label="Time per job"
        value={settings.jobMs}
        min={50}
        max={500}
        step={10}
        format={(v) => `${v} ms`}
        onChange={(jobMs) => update({ jobMs })}
      />
      <Slider label="Job failure rate" value={settings.failurePercent} min={0} max={60} step={5} format={(v) => `${v}%`} onChange={(failurePercent) => update({ failurePercent })} />
      <Segmented label="Attempts before dead-letter" value={settings.attempts} options={ATTEMPTS} onChange={(attempts) => update({ attempts })} />
      <p className={labStyles.toggleHint}>
        Click a consumer to crash it. Its unacknowledged job reappears when the {VISIBILITY_TIMEOUT_MS / 1000} s visibility timeout, which started at delivery, runs out. Click again to restart it.
      </p>
    </>
  );

  const narration = describeQueue(sim, config);
  const oldest = sim.oldestAgeMs;
  const missions: Mission[] = MISSION_IDS.map((id) => ({ id, text: MISSION_TEXT[id], done: sim.missions.has(id) }));

  const readout = (
    <>
      <StatRow columns={3}>
        <Stat label="Publish rate" value={metrics ? `${Math.round(metrics.publishRate)}/s` : '—'} hint="jobs accepted" />
        <Stat label="Processing rate" value={metrics ? `${Math.round(metrics.processRate)}/s` : '—'} hint="jobs acknowledged" />
        <Stat label="Queue depth" value={String(depth)} tone={depthTone(depth)} hint={`max ${MAX_DEPTH}`} />
        <Stat label="Oldest message" value={`${(oldest / 1000).toFixed(1)} s`} tone={ageTone(oldest)} hint="how long it has waited" />
        <Stat label="Dead-lettered" value={String(sim.deadLetteredTotal)} tone={sim.deadLetteredTotal > 0 ? 'error' : 'neutral'} />
        <Stat label="Rejected" value={String(sim.rejectedTotal)} tone={sim.rejectedTotal > 0 ? 'error' : 'neutral'} hint="queue was full" />
      </StatRow>
      <StatRow>
        <Sparkline label="Queue depth (last 30 s)" values={depthHistory} threshold={BACKLOG_TARGET} />
      </StatRow>
      <Missions missions={missions} />
    </>
  );

  return (
    <div ref={rootRef}>
      <LabFrame
        title="Message Queue Simulator"
        goal="Producers publish jobs, the queue holds them, consumers work through them. Change the rates, fire a spike, make jobs fail and crash consumers to see what the queue does."
        stage={stage}
        stageAnchor="center"
        controls={controls}
        narrationLines={3}
        narration={<Narration tone={narration.tone}>{narration.text}</Narration>}
        readout={readout}
        onReset={reset}
      />
    </div>
  );
}

function ConsumerNode({ index, count, consumer, now, onToggle }: { index: number; count: number; consumer: Consumer; now: number; onToggle: () => void }) {
  const y = consumerY(index, count);
  const { job } = consumer;
  const failedRecently = consumer.lastFailureAt !== null && now - consumer.lastFailureAt < 400;
  const tone: SimTone = !consumer.alive ? 'error' : failedRecently ? 'warn' : job ? 'busy' : 'neutral';
  const sublabel = !consumer.alive ? 'crashed' : job ? `job #${job.id}${job.attempts > 1 ? ` · try ${job.attempts}` : ''}` : 'idle';
  const progress = job ? Math.min(1, Math.max(0, (now - consumer.startedAt) / (consumer.finishAt - consumer.startedAt || 1))) : 0;
  const barWidth = CONSUMER_W - 52;
  return (
    <SimNode
      x={CONSUMER_X}
      y={y}
      w={CONSUMER_W}
      h={CONSUMER_H}
      kind="worker"
      label={`Consumer ${index + 1}`}
      sublabel={sublabel}
      tone={tone}
      onClick={onToggle}
      ariaLabel={`Consumer ${index + 1}, ${sublabel}. ${consumer.alive ? 'Crash' : 'Restart'} this consumer.`}
    >
      {consumer.alive && (
        <>
          <rect className={labStyles.svgBarTrack} x={40} y={CONSUMER_H - 6} width={barWidth} height={3} rx={1.5} />
          <rect className={labStyles.svgBarFill} data-tone="ok" x={40} y={CONSUMER_H - 6} width={barWidth * progress} height={3} rx={1.5} />
        </>
      )}
    </SimNode>
  );
}

function MessageDot({ dot, count }: { dot: Dot; count: number }) {
  const t = dot.age / DOT_MS;
  let x: number;
  let y: number;
  let tone: DotTone;
  if (dot.kind === 'publish') {
    x = lerp(PRODUCER.x + PRODUCER.w / 2 + 6, FRAME.x - 6, t);
    y = PRODUCER.y;
    tone = 'request';
  } else if (dot.kind === 'deliver') {
    if (dot.consumer >= count) return null;
    x = lerp(FRAME.x + FRAME.w + 6, CONSUMER_X - CONSUMER_W / 2 - 6, t);
    y = lerp(QUEUE_MID_Y, consumerY(dot.consumer, count), t);
    tone = 'request';
  } else {
    x = DLQ.x;
    y = lerp(FRAME.y + FRAME.h + 24, DLQ.y - 29, t);
    tone = 'error';
  }
  return <SimDot x={x} y={y} tone={tone} />;
}

function depthTone(depth: number): StatTone {
  if (depth >= MAX_DEPTH) return 'error';
  if (depth >= BACKLOG_TARGET) return 'warn';
  return depth > 20 ? 'neutral' : 'ok';
}

function ageTone(ms: number): StatTone {
  if (ms > 10_000) return 'error';
  if (ms > 2_000) return 'warn';
  return 'ok';
}
