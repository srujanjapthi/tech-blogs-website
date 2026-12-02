import { useRef, useState } from 'react';
import { useInView, usePrefersReducedMotion } from '@/lib/hooks';
import {
  ButtonRow,
  LabButton,
  LabFrame,
  Missions,
  Narration,
  StableHeight,
  Segmented,
  SimCanvas,
  SimNode,
  Slider,
  Sparkline,
  Stat,
  StatRow,
  Toggle,
  labStyles,
  useSimulationClock,
  type Mission,
  type SimTone,
  type StatTone,
} from '../kit';
import {
  DEPLOYMENT,
  MAX_REPLICAS,
  MIN_REPLICAS,
  MISSION_IDS,
  NEW_VERSION,
  OLD_VERSION,
  PROGRESS_DEADLINE_MS,
  RS_NAMES,
  RollingUpdateModel,
  STRATEGY_OPTIONS,
  parseIntOrPercent,
  type MissionId,
  type RsPod,
  type StrategyValue,
  type Version,
} from './rollingUpdateModel';
import styles from './RollingUpdateLab.module.css';

const WIDTH = 790;
const HEIGHT = 316;
const RS_X = 118;
const RS_W = 212;
const ROW_Y: Record<Version, number> = { [OLD_VERSION]: 128, [NEW_VERSION]: 210 };
const CHIP_X = 240;
const CHIP_W = 50;
const CHIP_H = 44;
const CHIP_GAP = 4;
const MAX_CHIPS = 10;
const SLOT = 18;
const SLOT_GAP = 4;
const BUDGET_Y = { pods: 262, available: 294 };

const OPTIONS = STRATEGY_OPTIONS.map((v) => ({ value: v, label: v }));

const MISSION_TEXT: Record<MissionId, string> = {
  complete: 'Roll out version 1.5.0 with the default 25% settings and let it finish.',
  surge: 'Raise maxSurge to 50% and roll out. Three or more new Pods start at the same time.',
  noDip: 'Set maxUnavailable to 0 and roll out. Available Pods never drop below the replica count.',
  stall: 'Mark version 1.5.0 as broken and roll out. It stalls above the floor until the progress deadline passes.',
  undo: 'Roll back the broken rollout until all 1.4.2 Pods are available again.',
};

function pods(n: number): string {
  return `${n} Pod${n === 1 ? '' : 's'}`;
}

function surgeHint(option: StrategyValue, replicas: number, surge: number): string {
  if (parseIntOrPercent(option).kind === 'int') return `Up to ${pods(surge)} above ${replicas}.`;
  return `${option} of ${replicas} = ${pods(surge)}, rounded up.`;
}

function unavailableHint(option: StrategyValue, replicas: number, unavailable: number, bumped: boolean): string {
  if (bumped) return 'Both limits are 0 after rounding, so Kubernetes uses maxUnavailable 1.';
  const parsed = parseIntOrPercent(option);
  if (parsed.kind === 'int') {
    return parsed.value > replicas ? `Capped at the replica count: ${unavailable}.` : `Up to ${pods(unavailable)} below ${replicas}.`;
  }
  return `${option} of ${replicas} = ${unavailable}, rounded down.`;
}

export default function RollingUpdateLab() {
  const modelRef = useRef<RollingUpdateModel>(null);
  if (!modelRef.current) modelRef.current = new RollingUpdateModel();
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
    modelRef.current = new RollingUpdateModel();
    setPaused(false);
    rerender();
  };

  const { surge, unavailable, bumped } = model.fenceposts;
  const rolling = model.rolling;
  const available = model.availableCount;
  const total = model.totalPods;
  const status = model.status;
  const oldRS = model.rs(OLD_VERSION);
  const newRS = model.rs(NEW_VERSION);

  const stage = (
    <SimCanvas width={WIDTH} height={HEIGHT} label="A Deployment, its ReplicaSets for 1.4.2 and 1.5.0 with their Pods, and the rolling update limits">
      <SimNode
        x={RS_X}
        y={44}
        w={RS_W}
        kind="service"
        label="Deployment"
        sublabel={`${DEPLOYMENT} · image ${model.template}`}
        tone={rolling ? 'busy' : 'neutral'}
      />
      <text className={labStyles.svgText} x={CHIP_X} y={38}>
        At most {model.maxTotal} Pods: {model.replicas} replicas + maxSurge {surge}
      </text>
      <text className={labStyles.svgText} x={CHIP_X} y={56}>
        At least {model.minAvailable} available: {model.replicas} replicas - maxUnavailable {unavailable}
      </text>

      {([OLD_VERSION, NEW_VERSION] as const).map((version) => {
        const rs = model.rs(version);
        const y = ROW_Y[version];
        if (!rs) {
          return (
            <g key={version}>
              <SimNode x={RS_X} y={y} w={RS_W} h={60} kind="container" label={version} sublabel="no ReplicaSet yet" tone="off" />
              <text className={labStyles.svgText} x={CHIP_X} y={y + 4}>
                Created when the Pod template changes to {version}.
              </text>
            </g>
          );
        }
        const current = version === model.template;
        const ready = model.availableIn(rs);
        const ordered = [...rs.pods].sort((a, b) => Number(a.terminatingAt !== null) - Number(b.terminatingAt !== null) || a.createdAt - b.createdAt);
        const shown = ordered.slice(0, MAX_CHIPS);
        let tone: SimTone = 'neutral';
        if (rs.replicas === 0 && rs.pods.length === 0) tone = 'off';
        else if (current) tone = rolling ? 'busy' : 'ok';
        return (
          <g key={version}>
            <SimNode
              x={RS_X}
              y={y}
              w={RS_W}
              h={60}
              kind="container"
              label={`${version} · revision ${rs.revision}`}
              sublabel={`${rs.replicas} replicas, ${ready} available`}
              tone={tone}
            />
            <text className={labStyles.svgText} x={CHIP_X} y={y - CHIP_H / 2 - 6}>
              ReplicaSet {RS_NAMES[version]}
              {current ? ' (matches the template)' : ''}
              {ordered.length > shown.length ? `, +${ordered.length - shown.length} more` : ''}
            </text>
            {shown.map((p, i) => (
              <PodChip key={p.name} model={model} pod={p} x={CHIP_X + i * (CHIP_W + CHIP_GAP)} y={y - CHIP_H / 2} still={reducedMotion} />
            ))}
          </g>
        );
      })}

      <text className={labStyles.svgTextStrong} x={12} y={BUDGET_Y.pods + 4}>
        Pods
      </text>
      {Array.from({ length: model.maxTotal }, (_, i) => (
        <rect
          key={`p${i}`}
          className={styles.budget}
          data-filled={i < total}
          data-extra={i >= model.replicas}
          x={CHIP_X + i * (SLOT + SLOT_GAP)}
          y={BUDGET_Y.pods - 7}
          width={SLOT}
          height={14}
          rx={3}
        />
      ))}
      <text className={labStyles.svgMono} x={CHIP_X + model.maxTotal * (SLOT + SLOT_GAP) + 6} y={BUDGET_Y.pods + 4}>
        {total} of at most {model.maxTotal}
      </text>

      <text className={labStyles.svgTextStrong} x={12} y={BUDGET_Y.available + 4}>
        Available
      </text>
      {Array.from({ length: model.replicas }, (_, i) => (
        <rect
          key={`a${i}`}
          className={styles.budget}
          data-filled={i < available}
          data-tone="ok"
          x={CHIP_X + i * (SLOT + SLOT_GAP)}
          y={BUDGET_Y.available - 7}
          width={SLOT}
          height={14}
          rx={3}
        />
      ))}
      {model.minAvailable > 0 && (
        <line
          className={styles.floor}
          x1={CHIP_X + model.minAvailable * (SLOT + SLOT_GAP) - SLOT_GAP / 2}
          x2={CHIP_X + model.minAvailable * (SLOT + SLOT_GAP) - SLOT_GAP / 2}
          y1={BUDGET_Y.available - 12}
          y2={BUDGET_Y.available + 12}
        />
      )}
      <text className={labStyles.svgMono} x={CHIP_X + model.replicas * (SLOT + SLOT_GAP) + 6} y={BUDGET_Y.available + 4}>
        {available} available, floor {model.minAvailable}
      </text>
    </SimCanvas>
  );

  const controls = (
    <>
      <fieldset className={styles.fieldset} disabled={rolling}>
        <legend>{rolling ? 'Locked while the rollout runs.' : 'Deployment settings'}</legend>
        <Slider
          label="Replicas"
          value={model.replicas}
          min={MIN_REPLICAS}
          max={MAX_REPLICAS}
          onChange={(v) => act(() => model.setReplicas(v))}
        />
        <div className={styles.group}>
          <Segmented label="maxSurge" value={model.maxSurge} options={OPTIONS} onChange={(v) => act(() => model.setStrategy({ maxSurge: v }))} />
          <p className={styles.hint}>{surgeHint(model.maxSurge, model.replicas, surge)}</p>
        </div>
        <div className={styles.group}>
          <Segmented
            label="maxUnavailable"
            value={model.maxUnavailable}
            options={OPTIONS}
            onChange={(v) => act(() => model.setStrategy({ maxUnavailable: v }))}
          />
          <p className={styles.hint}>{unavailableHint(model.maxUnavailable, model.replicas, unavailable, bumped)}</p>
        </div>
        <Toggle
          label="Version 1.5.0 is broken"
          hint="Its Pods start but never pass the readiness check."
          checked={model.newVersionBroken}
          onChange={(v) => act(() => model.setBroken(v))}
        />
      </fieldset>
      {model.strategyError && <p className={styles.error}>{model.strategyError}</p>}
      <Slider
        label="Readiness delay"
        value={model.readyDelayMs}
        min={1000}
        max={8000}
        step={500}
        format={(v) => `${(v / 1000).toFixed(1)} s`}
        onChange={(v) => act(() => model.setReadyDelay(v))}
      />
      <div className={styles.group}>
        <ButtonRow>
          <LabButton variant="primary" onClick={() => act(() => model.rollOut())} disabled={!model.canRollOut || rolling}>
            Roll out {NEW_VERSION}
          </LabButton>
          <LabButton onClick={() => act(() => model.rollBack())} disabled={!model.canRollBack} ariaLabel="Roll back (kubectl rollout undo)">
            Roll back
          </LabButton>
          <LabButton onClick={() => setPaused((p) => !p)}>{paused ? 'Resume' : 'Pause'}</LabButton>
        </ButtonRow>
        <p className={styles.hint}>
          Rolling out changes the image in the Pod template, like kubectl set image. Roll back runs kubectl rollout undo. Time runs faster than in a real cluster: the progress deadline is {PROGRESS_DEADLINE_MS / 1000} s here instead of the default 600 s.
        </p>
      </div>
    </>
  );

  const missions: Mission[] = MISSION_IDS.map((id) => ({ id, text: MISSION_TEXT[id], done: model.missions.has(id) }));
  const availableTone: StatTone = available >= model.replicas ? 'ok' : available >= model.minAvailable ? 'warn' : 'error';

  const readout = (
    <>
      <StatRow>
        <Stat
          label={`${OLD_VERSION} Pods`}
          value={String(oldRS?.replicas ?? 0)}
          hint={oldRS ? `${model.availableIn(oldRS)} available` : 'no ReplicaSet'}
        />
        <Stat
          label={`${NEW_VERSION} Pods`}
          value={String(newRS?.replicas ?? 0)}
          hint={newRS ? `${model.availableIn(newRS)} available` : 'no ReplicaSet yet'}
        />
        <Stat label="Available" value={`${available} of ${model.replicas}`} tone={availableTone} hint={`never below ${model.minAvailable}`} />
      </StatRow>
      <Sparkline label="Available Pods over time (dashed line: the floor)" values={model.history} max={model.maxTotal} threshold={model.minAvailable} />
      <StableHeight>
        <div className={styles.statusBox} data-tone={status.tone}>
          <code>$ kubectl rollout status deployment/{DEPLOYMENT}</code>
          <span>{status.text}</span>
        </div>
      </StableHeight>
      <Missions missions={missions} />
    </>
  );

  return (
    <div ref={rootRef} className={styles.root} data-reduced={reducedMotion}>
      <LabFrame
        title="Rolling Update"
        goal="Choose maxSurge and maxUnavailable, roll out a new version, and watch the Deployment controller swap Pods without going past either limit. Then break the new version and roll back."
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

function PodChip({ model, pod, x, y, still }: { model: RollingUpdateModel; pod: RsPod; x: number; y: number; still: boolean }) {
  let tone: string;
  let label: string;
  let progress: number | null = null;
  if (pod.terminatingAt !== null) {
    tone = 'empty';
    label = 'Stopping';
  } else if (model.isAvailable(pod)) {
    tone = 'ok';
    label = 'Ready';
  } else if (pod.readyAt === Infinity) {
    tone = 'warn';
    label = 'Not ready';
  } else {
    tone = 'accent';
    const left = pod.readyAt - model.now;
    label = still ? `${Math.ceil(left / 1000)} s left` : 'Starting';
    progress = Math.max(0, Math.min(1, (model.now - pod.createdAt) / Math.max(1, pod.readyAt - pod.createdAt)));
  }
  return (
    <g className={styles.chip} transform={`translate(${x} ${y})`}>
      <rect className={labStyles.svgSlot} data-tone={tone} width={CHIP_W} height={CHIP_H} rx={5} />
      <text className={styles.chipName} x={CHIP_W / 2} y={17} textAnchor="middle">
        {pod.suffix}
      </text>
      <text className={styles.chipStatus} x={CHIP_W / 2} y={31} textAnchor="middle">
        {label}
      </text>
      {progress !== null && !still && (
        <>
          <rect className={styles.progressTrack} x={6} y={36} width={CHIP_W - 12} height={3} rx={1.5} />
          <rect className={styles.progressFill} x={6} y={36} width={(CHIP_W - 12) * progress} height={3} rx={1.5} />
        </>
      )}
    </g>
  );
}
