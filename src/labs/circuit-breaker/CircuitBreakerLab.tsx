import { useRef, useState } from 'react';
import { useInView, usePrefersReducedMotion } from '@/lib/hooks';
import {
  LabFrame,
  Meter,
  Missions,
  Narration,
  Segmented,
  SimCanvas,
  SimDot,
  SimLine,
  SimNode,
  Slider,
  Sparkline,
  Stat,
  StatRow,
  Toggle,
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
  BreakerSim,
  CALL_TIMEOUT_MS,
  HALF_OPEN_SUCCESSES,
  MIN_CALLS,
  POOL_SIZE,
  REQUESTS_PER_SECOND,
  WINDOW_SIZE,
  earnedMissions,
  type BreakerConfig,
  type BreakerState,
  type DependencyMode,
  type MissionId,
  type SimEvent,
  type Transition,
  type WindowMetrics,
} from './breakerModel';
import styles from './CircuitBreakerLab.module.css';

/** 732, not 720: the Dependency box ends at 715, so this leaves the same margin as on the left. */
const WIDTH = 732;
const HEIGHT = 320;
const ROW_Y = 84;
const USERS = { x: 70, w: 110 };
const SERVICE = { x: 255, w: 150 };
const BREAKER = { x: 450, w: 140 };
const DEP = { x: 640, w: 150 };
const GAP = 6;
const SEG_MS = 220;
/** Slightly smaller than the kit default: at 20 req/s the short links carry several dots at once. */
const DOT_R = 3.5;
const HISTORY = 40;
/** How long (sim ms) a state transition stays in the narration. */
const TRANSITION_NARRATION_MS = 3000;

const SLOT_W = 30;
const SLOT_H = 22;
const SLOT_GAP = 6;
const SLOT_COLS = 5;

const DEPENDENCY_OPTIONS = [
  { value: 'healthy', label: 'Healthy' },
  { value: 'failing', label: 'Failing' },
  { value: 'slow', label: 'Slow' },
] as const satisfies readonly { value: DependencyMode; label: string }[];

const DEPENDENCY_SUBLABEL: Record<DependencyMode, string> = {
  healthy: 'healthy',
  failing: 'failing',
  slow: 'slow (hangs)',
};

const DEPENDENCY_DETAIL: Record<DependencyMode, string> = {
  healthy: 'answers in ~50 ms',
  failing: 'errors in ~30 ms',
  slow: 'never answers',
};

const MISSION_TEXT: Record<MissionId, string> = {
  exhaust: 'With the breaker off, make the dependency slow. Watch every worker thread get stuck and users get rejected.',
  trip: 'Turn the breaker on and break the dependency (failing or slow) until the breaker opens.',
  recover: 'While the breaker is open, heal the dependency. Watch it go half-open and then close again.',
  fallback: 'Turn on the fallback and keep at least 90% of users served while the breaker is open.',
  reopen: 'Leave the dependency broken through a whole cool-down and watch the half-open trial fail.',
};

const left = (n: { x: number; w: number }) => n.x - n.w / 2 - GAP;
const right = (n: { x: number; w: number }) => n.x + n.w / 2 + GAP;
const FWD_Y = ROW_Y - 7;
const BACK_Y = ROW_Y + 7;

interface Segment {
  x1: number;
  x2: number;
  y: number;
  tone: DotTone;
}

interface Dot {
  /** Negative while waiting to start. */
  age: number;
  segs: Segment[];
}

const seg = (x1: number, x2: number, y: number, tone: DotTone): Segment => ({ x1, x2, y, tone });
const TO_SERVICE = seg(right(USERS), left(SERVICE), FWD_Y, 'request');
const TO_BREAKER = seg(right(SERVICE), left(BREAKER), FWD_Y, 'request');
const TO_DEP = seg(right(BREAKER), left(DEP), FWD_Y, 'request');
const back = (x1: number, x2: number, tone: DotTone) => seg(x1, x2, BACK_Y, tone);

function initialConfig(): BreakerConfig {
  return { dependency: 'healthy', breakerOn: false, threshold: 0.5, cooldownMs: 5000, fallback: false };
}

export default function CircuitBreakerLab() {
  const simRef = useRef<BreakerSim>(null);
  if (!simRef.current) simRef.current = new BreakerSim(createRandom(5));
  const sim = simRef.current;

  const [config, setConfig] = useState<BreakerConfig>(initialConfig);
  const [metrics, setMetrics] = useState<WindowMetrics | null>(null);
  const [history, setHistory] = useState<{ served: number[]; threads: number[] }>({ served: [], threads: [] });
  const [lastTransition, setLastTransition] = useState<Transition | null>(null);
  const [done, setDone] = useState<ReadonlySet<MissionId>>(new Set());
  const [, setFrame] = useState(0);

  const dots = useRef<Dot[]>([]);
  /** UI time (ms) at which each call's forward dot reaches the dependency. */
  const arrivesAt = useRef(new Map<number, number>());
  const uiNow = useRef(0);
  const pendingTransitions = useRef<Transition[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.2);
  const reducedMotion = usePrefersReducedMotion();

  const spawn = (e: SimEvent) => {
    const fallbackTone: DotTone = 'data';
    switch (e.kind) {
      case 'call': {
        dots.current.push({ age: 0, segs: [TO_SERVICE, TO_BREAKER, TO_DEP] });
        arrivesAt.current.set(e.id, uiNow.current + 3 * SEG_MS);
        return;
      }
      case 'short-circuit': {
        const tone = e.fallback ? fallbackTone : 'error';
        dots.current.push({ age: 0, segs: [TO_SERVICE, TO_BREAKER, back(left(BREAKER), right(SERVICE), tone), back(left(SERVICE), right(USERS), tone)] });
        return;
      }
      case 'rejected': {
        dots.current.push({ age: 0, segs: [TO_SERVICE, back(left(SERVICE), right(USERS), 'error')] });
        return;
      }
      case 'done': {
        const arrival = arrivesAt.current.get(e.id) ?? uiNow.current;
        arrivesAt.current.delete(e.id);
        const delay = Math.max(0, arrival - uiNow.current);
        const tone: DotTone = e.result === 'ok' ? 'response' : e.fallback ? fallbackTone : 'error';
        if (e.result === 'timeout') {
          // The service gives up waiting; the dependency never answered.
          dots.current.push({ age: -delay, segs: [back(left(SERVICE), right(USERS), tone)] });
        } else {
          dots.current.push({
            age: -delay,
            segs: [back(left(DEP), right(BREAKER), e.result === 'ok' ? 'response' : 'error'), back(left(BREAKER), right(SERVICE), e.result === 'ok' ? 'response' : 'error'), back(left(SERVICE), right(USERS), tone)],
          });
        }
      }
    }
  };

  useSimulationClock((dt) => {
    uiNow.current += dt;
    const out = sim.step(dt, config);

    if (!reducedMotion) {
      for (const e of out.events) spawn(e);
      for (const d of dots.current) d.age += dt;
      dots.current = dots.current.filter((d) => d.age < d.segs.length * SEG_MS);
    } else if (dots.current.length) {
      dots.current = [];
    }

    if (out.transitions.length) {
      pendingTransitions.current.push(...out.transitions);
      setLastTransition(out.transitions.at(-1)!);
    }

    if (out.metrics) {
      const m = out.metrics;
      setMetrics(m);
      setHistory((h) => ({
        served: [...h.served, m.servedRate * 100].slice(-HISTORY),
        threads: [...h.threads, m.avgThreadsBusy].slice(-HISTORY),
      }));
      const earned = earnedMissions(m, pendingTransitions.current, config);
      pendingTransitions.current = [];
      if (earned.length) setDone((prev) => (earned.every((id) => prev.has(id)) ? prev : new Set([...prev, ...earned])));
    }
    setFrame((f) => (f + 1) % 1_000_000);
  }, inView);

  const update = (patch: Partial<BreakerConfig>) => setConfig((c) => ({ ...c, ...patch }));

  const reset = () => {
    simRef.current = new BreakerSim(createRandom(5));
    dots.current = [];
    arrivesAt.current.clear();
    pendingTransitions.current = [];
    setConfig(initialConfig());
    setMetrics(null);
    setHistory({ served: [], threads: [] });
    setLastTransition(null);
    setDone(new Set());
  };

  const state: BreakerState = sim.state;
  const busy = sim.threadsBusy;
  const poolFull = busy >= POOL_SIZE;
  const remaining = sim.cooldownRemaining(config);
  const missions: Mission[] = (Object.keys(MISSION_TEXT) as MissionId[]).map((id) => ({ id, text: MISSION_TEXT[id], done: done.has(id) }));

  const stateTone = !config.breakerOn ? 'neutral' : state === 'closed' ? 'ok' : state === 'open' ? 'error' : 'warn';
  const breakerNodeTone: SimTone = !config.breakerOn ? 'off' : state === 'closed' ? 'ok' : state === 'open' ? 'error' : 'warn';
  const serviceTone: SimTone = poolFull ? 'error' : busy >= POOL_SIZE * 0.7 ? 'warn' : busy > 0 ? 'busy' : 'neutral';
  const depTone: SimTone = config.dependency === 'healthy' ? 'ok' : config.dependency === 'failing' ? 'error' : 'warn';
  const depReachable = !config.breakerOn || state !== 'open';

  const gridLeft = SERVICE.x - (SLOT_COLS * SLOT_W + (SLOT_COLS - 1) * SLOT_GAP) / 2;
  const stripW = 12;
  const stripGap = 3;
  const stripLeft = BREAKER.x - (WINDOW_SIZE * stripW + (WINDOW_SIZE - 1) * stripGap) / 2;
  const recent = sim.window.slice(-WINDOW_SIZE);

  const stage = (
    <SimCanvas width={WIDTH} height={HEIGHT} label="Users call our service, which calls a dependency through a circuit breaker">
      <SimLine x1={right(USERS)} y1={ROW_Y} x2={left(SERVICE)} y2={ROW_Y} active />
      <SimLine x1={right(SERVICE)} y1={ROW_Y} x2={left(BREAKER)} y2={ROW_Y} active={busy > 0} />
      <SimLine x1={right(BREAKER)} y1={ROW_Y} x2={left(DEP)} y2={ROW_Y} dashed={!depReachable} active={depReachable && busy > 0} />

      <SimNode x={USERS.x} y={ROW_Y} w={USERS.w} kind="user" label="Users" sublabel={`${REQUESTS_PER_SECOND} req/s`} />
      <SimNode x={SERVICE.x} y={ROW_Y} w={SERVICE.w} kind="service" label="Our service" sublabel={`timeout ${CALL_TIMEOUT_MS / 1000} s`} tone={serviceTone} />
      <SimNode x={BREAKER.x} y={ROW_Y} w={BREAKER.w} kind="gateway" label="Breaker" sublabel={config.breakerOn ? 'on' : 'off: calls pass'} tone={breakerNodeTone} />
      <SimNode x={DEP.x} y={ROW_Y} w={DEP.w} kind="service" label="Dependency" sublabel={DEPENDENCY_SUBLABEL[config.dependency]} tone={depTone} />

      {/* Worker thread pool */}
      <text className={labStyles.svgTextStrong} x={SERVICE.x} y={150} textAnchor="middle">
        Worker threads {busy}/{POOL_SIZE}
      </text>
      {Array.from({ length: POOL_SIZE }, (_, i) => {
        const call = sim.inFlight.find((c) => c.slot === i);
        const x = gridLeft + (i % SLOT_COLS) * (SLOT_W + SLOT_GAP);
        const y = 162 + Math.floor(i / SLOT_COLS) * (SLOT_H + SLOT_GAP);
        const waited = call ? sim.now - call.startedAt : 0;
        const slotTone = !call ? 'empty' : poolFull ? 'error' : waited > 500 ? 'warn' : 'ok';
        const fill = call ? Math.min(1, waited / CALL_TIMEOUT_MS) : 0;
        return (
          <g key={i}>
            <rect className={labStyles.svgSlot} data-tone={slotTone} x={x} y={y} width={SLOT_W} height={SLOT_H} rx={4} />
            {call && fill > 0.02 && <rect className={labStyles.svgBarFill} data-tone={poolFull ? 'error' : 'warn'} x={x + 3} y={y + SLOT_H - 6} width={(SLOT_W - 6) * fill} height={3} rx={1.5} />}
          </g>
        );
      })}
      <text className={labStyles.svgText} x={SERVICE.x} y={234} textAnchor="middle">
        {poolFull ? 'pool full: new requests get 503' : 'each call holds a thread until it ends'}
      </text>

      {/* Breaker state */}
      <text className={styles.stateText} data-tone={stateTone} x={BREAKER.x} y={154} textAnchor="middle">
        {!config.breakerOn ? 'NO BREAKER' : state === 'closed' ? 'CLOSED' : state === 'open' ? 'OPEN' : 'HALF-OPEN'}
      </text>
      <text className={labStyles.svgText} x={BREAKER.x} y={176} textAnchor="middle">
        {breakerDetail(config, state, sim.failuresInWindow(), recent.length, remaining, sim.halfOpenSuccesses)}
      </text>
      {config.breakerOn && state === 'closed' && (
        <>
          {Array.from({ length: WINDOW_SIZE }, (_, i) => {
            const outcome = recent[i];
            const tone = outcome === undefined ? 'empty' : outcome ? 'error' : 'ok';
            return <rect key={i} className={labStyles.svgSlot} data-tone={tone} x={stripLeft + i * (stripW + stripGap)} y={188} width={stripW} height={stripW} rx={2} />;
          })}
          <text className={labStyles.svgText} x={BREAKER.x} y={218} textAnchor="middle">
            last {WINDOW_SIZE} calls · opens at {Math.round(config.threshold * 100)}%
          </text>
        </>
      )}
      {config.breakerOn && state === 'open' && (
        <text className={labStyles.svgText} x={BREAKER.x} y={198} textAnchor="middle">
          {config.fallback ? 'callers get the fallback' : 'callers get 503 at once'}
        </text>
      )}

      {/* Dependency */}
      <text className={labStyles.svgText} x={DEP.x} y={150} textAnchor="middle">
        {DEPENDENCY_DETAIL[config.dependency]}
      </text>
      {!depReachable && (
        <text className={labStyles.svgText} x={DEP.x} y={168} textAnchor="middle">
          not being called
        </text>
      )}

      {dots.current.map((d, i) => (
        <DotView key={i} dot={d} />
      ))}

      <Legend />
    </SimCanvas>
  );

  const controls = (
    <>
      <Segmented label="Dependency" value={config.dependency} options={DEPENDENCY_OPTIONS} onChange={(dependency) => update({ dependency })} />
      <Toggle label="Circuit breaker" hint="Stop calling the dependency when too many calls fail." checked={config.breakerOn} onChange={(breakerOn) => update({ breakerOn })} />
      <Slider label="Failure threshold" value={Math.round(config.threshold * 100)} min={20} max={80} step={10} format={(v) => `${v}%`} onChange={(v) => update({ threshold: v / 100 })} />
      <Slider label="Cool-down" value={config.cooldownMs / 1000} min={2} max={10} step={1} format={(v) => `${v} s`} onChange={(v) => update({ cooldownMs: v * 1000 })} />
      <Toggle label="Fallback" hint="On failure or fast-fail, return a cached or default answer instead of an error." checked={config.fallback} onChange={(fallback) => update({ fallback })} />
    </>
  );

  const narration = describe(sim, config, lastTransition, metrics);
  const degradedShare = metrics && metrics.total > 0 ? metrics.degraded / metrics.total : 0;

  const readout = (
    <>
      <StatRow>
        <Stat
          label="Users served"
          value={metrics ? `${Math.round(metrics.servedRate * 100)}%` : '—'}
          tone={servedTone(metrics?.servedRate)}
          hint={metrics && degradedShare > 0 ? `${Math.round(degradedShare * 100)}% from fallback` : 'last second'}
        />
        <Stat
          label="Avg latency"
          value={metrics ? formatMs(metrics.avgLatencyMs) : '—'}
          tone={latencyTone(metrics)}
          hint={metrics && metrics.maxLatencyMs > 0 ? `slowest ${formatMs(metrics.maxLatencyMs)}` : undefined}
        />
        <div>
          <Stat label="Threads busy" value={`${busy}/${POOL_SIZE}`} tone={poolFull ? 'error' : busy >= POOL_SIZE * 0.7 ? 'warn' : 'neutral'} />
          <Meter value={busy / POOL_SIZE} label="Worker threads in use" />
        </div>
        <Stat label="Breaker" value={!config.breakerOn ? 'off' : state} tone={!config.breakerOn ? 'neutral' : state === 'closed' ? 'ok' : state === 'open' ? 'error' : 'warn'} />
      </StatRow>
      <StatRow>
        <Sparkline label="Users served (%)" values={history.served} max={100} />
        <Sparkline label="Threads busy" values={history.threads} max={POOL_SIZE} threshold={POOL_SIZE} />
      </StatRow>
      <Missions missions={missions} />
    </>
  );

  return (
    <div ref={rootRef}>
      <LabFrame
        title="Circuit Breaker Simulator"
        goal="Break the dependency, then watch what happens to our service's threads and its users, with and without a circuit breaker."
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

function DotView({ dot }: { dot: Dot }) {
  if (dot.age < 0) return null;
  const index = Math.min(dot.segs.length - 1, Math.floor(dot.age / SEG_MS));
  const s = dot.segs[index]!;
  const t = Math.min(1, (dot.age - index * SEG_MS) / SEG_MS);
  return <SimDot x={lerp(s.x1, s.x2, t)} y={s.y} tone={s.tone} r={DOT_R} />;
}

const LEGEND: readonly { tone: DotTone; label: string; w: number }[] = [
  { tone: 'request', label: 'request', w: 78 },
  { tone: 'response', label: 'real answer', w: 98 },
  { tone: 'data', label: 'fallback answer', w: 122 },
  { tone: 'error', label: 'error', w: 60 },
];

/** Colour key drawn with the same dots the animation uses, so it reads correctly in both themes. */
function Legend() {
  let x = 18;
  return (
    <g aria-hidden="true">
      {LEGEND.map((item) => {
        const at = x;
        x += item.w;
        return (
          <g key={item.tone}>
            <SimDot x={at} y={HEIGHT - 16} tone={item.tone} r={DOT_R} />
            <text className={labStyles.svgText} x={at + 9} y={HEIGHT - 12}>
              {item.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function breakerDetail(config: BreakerConfig, state: BreakerState, failures: number, calls: number, remainingMs: number, successes: number): string {
  if (!config.breakerOn) return 'every call goes through';
  if (state === 'open') return `fails fast · half-open in ${(remainingMs / 1000).toFixed(1)} s`;
  if (state === 'half-open') return `trial successes ${successes}/${HALF_OPEN_SUCCESSES}`;
  return `failures ${failures}/${calls}`;
}

function formatMs(ms: number): string {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms)} ms`;
}

function servedTone(rate: number | undefined): StatTone {
  if (rate === undefined) return 'neutral';
  return rate >= 0.95 ? 'ok' : rate >= 0.7 ? 'warn' : 'error';
}

function latencyTone(m: WindowMetrics | null): StatTone {
  if (!m || m.total === 0) return 'neutral';
  // Fast answers are only good news if they are real answers.
  if (m.servedRate < 0.5) return 'neutral';
  const ms = Math.max(m.avgLatencyMs, m.maxLatencyMs / 4);
  return ms > 500 ? 'error' : ms > 150 ? 'warn' : 'ok';
}

function describe(sim: BreakerSim, config: BreakerConfig, last: Transition | null, metrics: WindowMetrics | null): { text: string; tone: StatTone } {
  const timeout = `${CALL_TIMEOUT_MS / 1000} s`;
  if (config.breakerOn && last && sim.now - last.at < TRANSITION_NARRATION_MS) {
    const cooldown = `${(last.cooldownMs ?? config.cooldownMs) / 1000} s`;
    switch (last.kind) {
      case 'opened': {
        const pct = Math.round(((last.failures ?? 0) / (last.calls ?? 1)) * 100);
        return {
          text: `Breaker opened: ${last.failures} of the last ${last.calls} calls failed (${pct}%, threshold ${Math.round((last.threshold ?? 0) * 100)}%). For the next ${cooldown}, calls fail fast instead of waiting on the dependency${config.fallback ? ', and users get the fallback answer' : ''}.`,
          tone: 'error',
        };
      }
      case 'half-open':
        if (sim.state === 'half-open') {
          return { text: `Cool-down over. The breaker is half-open: it lets one trial call through to test the dependency and short-circuits everything else until the trial ends.`, tone: 'warn' };
        }
        break;
      case 'closed':
        return { text: `Breaker closed: after the cool-down it went half-open, and ${HALF_OPEN_SUCCESSES} trial calls in a row succeeded. Normal traffic flows to the dependency again.`, tone: 'ok' };
      case 'reopened':
        return {
          text: `The trial call ${last.trialResult === 'timeout' ? `timed out after ${timeout}` : 'failed'}, so the dependency is still broken. The breaker opened again for another ${cooldown}.`,
          tone: 'error',
        };
    }
  }

  if (config.breakerOn && sim.state === 'open') {
    const secs = (sim.cooldownRemaining(config) / 1000).toFixed(1);
    return {
      text: `Open: calls are short-circuited in about 1 ms without touching the dependency, so no threads are tied up. ${config.fallback ? 'Users get the fallback answer.' : 'Users get an immediate error (503).'} Half-open in ${secs} s.`,
      tone: config.fallback ? 'warn' : 'error',
    };
  }
  if (config.breakerOn && sim.state === 'half-open') {
    return { text: 'Half-open: one trial call at a time is testing the dependency. Everything else is short-circuited until the trial ends.', tone: 'warn' };
  }

  const busy = sim.threadsBusy;
  if (config.dependency === 'slow') {
    if (busy >= POOL_SIZE) {
      return {
        text: `All ${POOL_SIZE} worker threads are stuck waiting on the slow dependency, each for up to ${timeout}. New requests find no free thread and are rejected with 503.${config.breakerOn ? ' The breaker can only count a failure when a call times out, so this first wave still has to wait.' : ''}`,
        tone: 'error',
      };
    }
    return {
      text: `Calls to the dependency are hanging. Each one holds a worker thread until it times out after ${timeout}, and new requests keep arriving.`,
      tone: 'warn',
    };
  }
  if (config.dependency === 'failing') {
    return {
      text: config.fallback
        ? 'Every call fails after ~30 ms. The fallback hides the errors from users, but every request still hits the struggling dependency.'
        : 'Every call fails after ~30 ms, and the service keeps calling anyway. Users see errors.',
      tone: config.fallback ? 'warn' : 'error',
    };
  }
  if (metrics && metrics.failed + metrics.poolRejected > 0) {
    return { text: 'The dependency is healthy again. The last stuck calls are finishing and threads are freeing up.', tone: 'warn' };
  }
  return {
    text: config.breakerOn
      ? `Healthy. The breaker is closed and counting outcomes: ${sim.failuresInWindow()} of the last ${sim.window.length} calls failed. It needs at least ${MIN_CALLS} calls before it can open.`
      : `Healthy: calls take about 50 ms, so only one or two of the ${POOL_SIZE} threads are busy at a time.`,
    tone: 'ok',
  };
}
