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
  SimLine,
  SimNode,
  Slider,
  Sparkline,
  Stat,
  StatRow,
  Toggle,
  labStyles,
  lerp,
  useSimulationClock,
  type Mission,
  type SimTone,
  type StatTone,
} from '../kit';
import {
  BURST_SIZE,
  HISTORY_MS,
  RateLimiterSim,
  STEADY_MIN_RPS,
  STEADY_TARGET_MS,
  WINDOW_MS,
  boundaryTarget,
  type Algorithm,
  type DecidedRequest,
  type LimiterSettings,
  type LimiterView,
  type MissionId,
} from './rateLimiterModel';
import styles from './RateLimiterLab.module.css';

const WIDTH = 680;
const HEIGHT = 320;
const ROW_Y = 66;
const CLIENT = { x: 90, w: 132 };
const LIMITER = { x: 340, w: 150 };
const API = { x: 590, w: 132 };
const GAP = 6;
const C_RIGHT = CLIENT.x + CLIENT.w / 2 + GAP;
const L_LEFT = LIMITER.x - LIMITER.w / 2 - GAP;
const L_RIGHT = LIMITER.x + LIMITER.w / 2 + GAP;
const A_LEFT = API.x - API.w / 2 - GAP;
const TRAVEL_MS = 250;
const PANEL_TOP = 150;
const TL_LEFT = 40;
const TL_RIGHT = 640;
const TL_WIDTH = TL_RIGHT - TL_LEFT;
const SAMPLE_MS = 100;
const HISTORY_SAMPLES = 60;
/** Each decision stays in the narration for at least this long (sim ms), so steady traffic does not flicker it. */
const NARRATION_HOLD_MS = 1000;

const ALGORITHMS = [
  { value: 'token-bucket', label: 'Token bucket' },
  { value: 'fixed-window', label: 'Fixed window' },
  { value: 'sliding-log', label: 'Sliding log' },
  { value: 'sliding-counter', label: 'Sliding counter' },
] as const satisfies readonly { value: Algorithm; label: string }[];

const INTRO: Record<Algorithm, string> = {
  'token-bucket': 'Token bucket: each request spends one token. The bucket starts full, so short bursts pass, then tokens trickle back at the refill rate. Send a few requests to see it.',
  'fixed-window': 'Fixed window: a counter per whole second. Up to the limit pass, the rest get 429 until the counter resets at the next boundary.',
  'sliding-log': 'Sliding log: the limiter remembers when each accepted request arrived and allows a new one only if fewer than the limit happened in the last 1000 ms.',
  'sliding-counter': 'Sliding window counter: it keeps only two counts (this window and the previous one) and estimates the last second by weighting the previous count.',
};

const MISSION_IDS: readonly MissionId[] = ['burst-reject', 'bucket-burst', 'boundary', 'steady'];

function missionText(id: MissionId, limit: number): string {
  switch (id) {
    case 'burst-reject':
      return `Press "Burst ×${BURST_SIZE}" and get at least one request rejected with 429.`;
    case 'bucket-burst':
      return `With the token bucket, raise the capacity to ${BURST_SIZE} and let a whole burst through with zero rejections. A 5-per-second fixed window would reject half of it.`;
    case 'boundary':
      return `Switch to fixed window. Burst late in one window, then again just after the counter resets, so at least 1.8× the limit (${boundaryTarget(limit)} at the current limit of ${limit}) passes within one second.`;
    case 'steady':
      return `Find a steady traffic rate of at least ${STEADY_MIN_RPS} req/s that runs for ${STEADY_TARGET_MS / 1000} seconds without a single 429.`;
  }
}

const INITIAL: LimiterSettings = { algorithm: 'token-bucket', limit: 5, capacity: 5 };

export default function RateLimiterLab() {
  const reducedMotion = usePrefersReducedMotion();
  const simRef = useRef<RateLimiterSim>(null);
  if (!simRef.current) simRef.current = new RateLimiterSim(INITIAL, reducedMotion ? 0 : TRAVEL_MS);
  const sim = simRef.current;
  sim.travelMs = reducedMotion ? 0 : TRAVEL_MS;

  const [settings, setSettings] = useState<LimiterSettings>(INITIAL);
  const [rps, setRps] = useState(0);
  const [slow, setSlow] = useState(false);
  const [rateHistory, setRateHistory] = useState<number[]>([]);
  const [, setFrame] = useState(0);
  const sampleClock = useRef(0);
  const shown = useRef<{ decision: DecidedRequest; at: number } | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.2);

  useSimulationClock((dt) => {
    const simDt = dt * (slow ? 0.25 : 1);
    sim.step(simDt);
    // Hold each explained decision for a moment; a fresh rejection still replaces an allowed one at once.
    const latest = sim.last;
    const held = shown.current;
    if (!latest) shown.current = null;
    else if (latest.id !== held?.decision.id) {
      const stale = !held || sim.now - held.at >= NARRATION_HOLD_MS || held.decision.algorithm !== latest.algorithm;
      if (stale || (held.decision.allowed && !latest.allowed)) shown.current = { decision: latest, at: sim.now };
    }
    sampleClock.current += simDt;
    if (sampleClock.current >= SAMPLE_MS) {
      sampleClock.current %= SAMPLE_MS;
      const rate = sim.currentRate();
      setRateHistory((h) => [...h, rate].slice(-HISTORY_SAMPLES));
    }
    setFrame((f) => (f + 1) % 1_000_000);
  }, inView);

  const apply = (patch: Partial<LimiterSettings>) => {
    const next = { ...settings, ...patch };
    sim.configure(next);
    setSettings(next);
    setRateHistory([]);
  };

  const changeRate = (value: number) => {
    sim.setRate(value);
    setRps(value);
  };

  const reset = () => {
    simRef.current = new RateLimiterSim(INITIAL, reducedMotion ? 0 : TRAVEL_MS);
    setSettings(INITIAL);
    setRps(0);
    setSlow(false);
    setRateHistory([]);
    sampleClock.current = 0;
    shown.current = null;
  };

  const view = sim.view();
  const last = sim.last;
  const isBucket = settings.algorithm === 'token-bucket';
  const limiterTone: SimTone = !last ? 'neutral' : sim.now - last.decidedAt < 400 ? (last.allowed ? 'ok' : 'error') : 'neutral';

  const stage = (
    <SimCanvas width={WIDTH} height={HEIGHT} label="A client sending requests through a rate limiter to an API">
      <SimLine x1={C_RIGHT} y1={ROW_Y} x2={L_LEFT} y2={ROW_Y} active={sim.inFlight.length > 0 || rps > 0} />
      <SimLine x1={L_RIGHT} y1={ROW_Y} x2={A_LEFT} y2={ROW_Y} active={sim.recent.some((r) => r.allowed)} />
      <SimNode x={CLIENT.x} y={ROW_Y} w={CLIENT.w} kind="user" label="Client" sublabel={rps > 0 ? `${rps} req/s steady` : 'idle'} />
      <SimNode x={LIMITER.x} y={ROW_Y} w={LIMITER.w} kind="gateway" label="Rate limiter" sublabel={ALGORITHMS.find((a) => a.value === settings.algorithm)?.label} tone={limiterTone} />
      <SimNode x={API.x} y={ROW_Y} w={API.w} kind="server" label="API" sublabel="does the work" />

      {!reducedMotion && <Dots sim={sim} />}

      <StatePanel view={view} sim={sim} />
    </SimCanvas>
  );

  const limitLabel = isBucket ? 'Refill rate' : 'Limit';
  const limitFormat = (v: number) => (isBucket ? `${v} tokens/s` : `${v} per second`);

  const controls = (
    <>
      <div>
        <span className={labStyles.controlLabel}>Send traffic</span>
        <ButtonRow>
          <LabButton variant="primary" onClick={() => sim.send()}>
            Send 1 request
          </LabButton>
          <LabButton onClick={() => sim.burst()} ariaLabel={`Send a burst of ${BURST_SIZE} requests`}>
            Burst ×{BURST_SIZE}
          </LabButton>
        </ButtonRow>
      </div>
      <Slider label="Steady traffic" value={rps} min={0} max={20} format={(v) => (v === 0 ? 'off' : `${v} req/s`)} onChange={changeRate} />
      <Segmented label="Algorithm" value={settings.algorithm} options={ALGORITHMS} onChange={(algorithm) => apply({ algorithm })} />
      <Slider label={limitLabel} value={settings.limit} min={2} max={10} format={limitFormat} onChange={(limit) => apply({ limit })} />
      {isBucket && <Slider label="Bucket capacity" value={settings.capacity} min={1} max={20} format={(v) => `${v} tokens`} onChange={(capacity) => apply({ capacity })} />}
      <Toggle label="Slow motion" hint="Run time at a quarter speed to watch each decision." checked={slow} onChange={setSlow} />
    </>
  );

  const narration = describe(shown.current?.decision ?? null, settings.algorithm);
  const overLimit = sim.maxInAnySecond > settings.limit;
  const missions: Mission[] = MISSION_IDS.map((id) => ({ id, text: missionText(id, settings.limit), done: sim.achieved.has(id) }));

  const readout = (
    <>
      <StatRow>
        <Stat label="Allowed" value={String(sim.allowed)} tone={sim.allowed > 0 ? 'ok' : 'neutral'} hint="2xx responses" />
        <Stat label="Rejected" value={String(sim.rejected)} tone={sim.rejected > 0 ? 'error' : 'neutral'} hint="429 responses" />
        <Stat label="Current rate" value={`${sim.currentRate()}/s`} hint="accepted, last second" />
        <Stat label="Max in any 1 s" value={String(sim.maxInAnySecond)} tone={overLimit ? 'warn' : 'neutral'} hint={`limit is ${settings.limit} per second`} />
        {rps >= STEADY_MIN_RPS && <Stat label="No-429 streak" value={`${(Math.min(sim.steadyCleanMs, 99_999) / 1000).toFixed(1)} s`} tone={sim.steadyCleanMs >= STEADY_TARGET_MS ? 'ok' : 'neutral'} hint="at this steady rate" />}
      </StatRow>
      <Sparkline label="Accepted in the last second (dashed line: limit)" values={rateHistory} threshold={settings.limit} max={Math.max(settings.limit * 2, settings.capacity)} />
      <Missions missions={missions} />
    </>
  );

  return (
    <div ref={rootRef}>
      <LabFrame
        title="Rate Limiter Playground"
        goal="Send requests through a rate limiter and watch each algorithm decide: pass it on to the API, or answer 429 Too Many Requests."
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

/* ---------------- Request dots ---------------- */

function Dots({ sim }: { sim: RateLimiterSim }) {
  const now = sim.now;
  const travel = sim.travelMs || 1;
  const dots: { key: string; x: number; y: number; tone: 'request' | 'response' | 'error' }[] = [];

  for (const req of sim.inFlight) {
    if (req.sentAt > now) continue;
    const t = Math.min(1, (now - req.sentAt) / travel);
    dots.push({ key: `f${req.id}`, x: lerp(C_RIGHT, L_LEFT, t), y: ROW_Y - 7, tone: 'request' });
  }
  for (const r of sim.recent) {
    const age = now - r.decidedAt;
    if (r.allowed) {
      if (age < travel) dots.push({ key: `a${r.id}`, x: lerp(L_RIGHT, A_LEFT, age / travel), y: ROW_Y - 7, tone: 'request' });
      else if (age < travel * 3) {
        const x = lerp(A_LEFT, C_RIGHT, (age - travel) / (travel * 2));
        if (x > L_RIGHT || x < L_LEFT) dots.push({ key: `a${r.id}`, x, y: ROW_Y + 7, tone: 'response' });
      }
    } else if (age < travel * 1.5) {
      dots.push({ key: `r${r.id}`, x: lerp(L_LEFT, C_RIGHT, age / (travel * 1.5)), y: ROW_Y + 7, tone: 'error' });
    }
  }

  const newestReject = [...sim.recent].reverse().find((r) => !r.allowed && now - r.decidedAt < travel * 1.5);

  return (
    <g>
      {dots.map((d) => (
        <SimDot key={d.key} x={d.x} y={d.y} tone={d.tone} r={5} />
      ))}
      {newestReject && (
        <text className={labStyles.svgTextStrong} x={(C_RIGHT + L_LEFT) / 2} y={ROW_Y + 50} textAnchor="middle">
          429 Too Many Requests
        </text>
      )}
    </g>
  );
}

/* ---------------- Algorithm state ---------------- */

function StatePanel({ view, sim }: { view: LimiterView; sim: RateLimiterSim }) {
  switch (view.algorithm) {
    case 'token-bucket':
      return <BucketPanel view={view} />;
    case 'fixed-window':
      return <FixedWindowPanel view={view} sim={sim} />;
    case 'sliding-log':
      return <SlidingLogPanel view={view} sim={sim} />;
    case 'sliding-counter':
      return <SlidingCounterPanel view={view} sim={sim} />;
  }
}

function Title({ children }: { children: string }) {
  return (
    <text className={labStyles.svgTextStrong} x={TL_LEFT} y={PANEL_TOP}>
      {children}
    </text>
  );
}

function Line({ y, children }: { y: number; children: string }) {
  return (
    <text className={labStyles.svgText} x={TL_LEFT} y={y}>
      {children}
    </text>
  );
}

function BucketPanel({ view }: { view: Extract<LimiterView, { algorithm: 'token-bucket' }> }) {
  const gap = 6;
  const slotW = Math.min(44, (TL_WIDTH - (view.capacity - 1) * gap) / view.capacity);
  const slotH = 36;
  const y = PANEL_TOP + 22;
  const interval = Math.round(view.intervalMs);
  return (
    <g>
      <Title>{`Bucket: ${view.tokens} of ${view.capacity} tokens`}</Title>
      {Array.from({ length: view.capacity }, (_, i) => {
        const x = TL_LEFT + i * (slotW + gap);
        const filled = i < view.tokens;
        const refilling = i === view.tokens && view.nextTokenInMs !== null;
        return (
          <g key={i}>
            <rect className={styles.token} data-filled={filled} x={x} y={y} width={slotW} height={slotH} rx={6} />
            {refilling && <rect className={labStyles.svgBarFill} data-tone="ok" opacity={0.55} x={x + 2} y={y + slotH - 2 - (slotH - 4) * view.nextTokenProgress} width={slotW - 4} height={(slotH - 4) * view.nextTokenProgress} rx={4} />}
          </g>
        );
      })}
      <Line y={y + slotH + 26}>{`Refill: one token every ${interval} ms. Each request spends one token; with none left, the answer is 429.`}</Line>
      <Line y={y + slotH + 46}>
        {view.nextTokenInMs === null ? 'The bucket is full. Tokens that arrive now are thrown away, so idle time cannot be saved up beyond the capacity.' : `Next token arrives in ${Math.ceil(view.nextTokenInMs)} ms (the slot filling up in green).`}
      </Line>
    </g>
  );
}

const xAt = (t: number, from: number, span: number) => TL_LEFT + ((t - from) / span) * TL_WIDTH;

/** Ticks for recent decisions: accepted on the upper row, rejected on the lower row. */
function DecisionTicks({ sim, from, span, y, showRejected = true }: { sim: RateLimiterSim; from: number; span: number; y: number; showRejected?: boolean }) {
  return (
    <g>
      {sim.history
        .filter((h) => h.t >= from && (h.allowed || showRejected))
        .map((h, i) => {
          const x = xAt(h.t, from, span);
          return h.allowed ? (
            <rect key={i} className={labStyles.svgBarFill} data-tone="ok" x={x - 1.5} y={y} width={3} height={18} />
          ) : (
            <rect key={i} className={labStyles.svgBarFill} data-tone="error" x={x - 1.5} y={y + 24} width={3} height={10} />
          );
        })}
    </g>
  );
}

function FixedWindowPanel({ view, sim }: { view: Extract<LimiterView, { algorithm: 'fixed-window' }>; sim: RateLimiterSim }) {
  const span = HISTORY_MS;
  const from = sim.now - span;
  const tlY = PANEL_TOP + 52;
  const boundaries: number[] = [];
  for (let b = Math.ceil(from / WINDOW_MS) * WINDOW_MS; b <= sim.now; b += WINDOW_MS) boundaries.push(b);
  const currentStart = view.windowIndex * WINDOW_MS;
  const windowX = Math.min(TL_RIGHT, Math.max(TL_LEFT, xAt(currentStart, from, span)));
  const full = view.count >= view.limit;
  return (
    <g>
      <Title>{`This window: ${view.count} of ${view.limit} used · resets in ${Math.ceil(view.msRemaining)} ms`}</Title>
      <rect className={labStyles.svgBarTrack} x={TL_LEFT} y={PANEL_TOP + 12} width={TL_WIDTH} height={8} rx={4} />
      <rect className={labStyles.svgBarFill} data-tone={full ? 'error' : 'ok'} x={TL_LEFT} y={PANEL_TOP + 12} width={TL_WIDTH * Math.min(1, view.count / view.limit)} height={8} rx={4} />
      <rect className={styles.window} x={windowX} y={tlY - 6} width={Math.max(0, TL_RIGHT - windowX)} height={46} rx={4} />
      {boundaries.map((b) => {
        const x = xAt(b, from, span);
        return (
          <g key={b}>
            <line x1={x} x2={x} y1={tlY - 10} y2={tlY + 44} className={labStyles.simLine} strokeDasharray="4 3" />
            <text className={labStyles.svgMono} x={x + 4} y={tlY + 58}>
              {`${b / 1000}.0 s`}
            </text>
          </g>
        );
      })}
      <DecisionTicks sim={sim} from={from} span={span} y={tlY} />
      <Line y={tlY + 82}>{'Last 3 seconds. Dashed lines are window boundaries; the shaded area is the current window.'}</Line>
      <Line y={tlY + 100}>{'Green ticks were allowed, red ticks got 429. Clusters on both sides of a line can exceed the limit.'}</Line>
    </g>
  );
}

function SlidingLogPanel({ view, sim }: { view: Extract<LimiterView, { algorithm: 'sliding-log' }>; sim: RateLimiterSim }) {
  const from = view.now - WINDOW_MS;
  const tlY = PANEL_TOP + 30;
  const oldest = view.log[0];
  return (
    <g>
      <Title>{`Log: ${view.log.length} of ${view.limit} timestamps in the last 1000 ms`}</Title>
      <rect className={styles.window} x={TL_LEFT} y={tlY - 6} width={TL_WIDTH} height={46} rx={4} />
      <DecisionTicks sim={sim} from={from} span={WINDOW_MS} y={tlY} />
      <text className={labStyles.svgMono} x={TL_LEFT} y={tlY + 58}>
        −1000 ms
      </text>
      <text className={labStyles.svgMono} x={TL_RIGHT} y={tlY + 58} textAnchor="end">
        now
      </text>
      <Line y={tlY + 82}>{'Green ticks are logged timestamps. They slide left and drop off once they are 1000 ms old.'}</Line>
      <Line y={tlY + 100}>
        {view.log.length >= view.limit && oldest !== undefined
          ? `Full: the next request is allowed in ${Math.ceil(oldest + WINDOW_MS - view.now)} ms, when the oldest timestamp expires.`
          : 'Red ticks below were rejected. They are not logged, so they do not count against the limit.'}
      </Line>
    </g>
  );
}

function SlidingCounterPanel({ view, sim }: { view: Extract<LimiterView, { algorithm: 'sliding-counter' }>; sim: RateLimiterSim }) {
  const currentStart = sim.now - view.elapsedFraction * WINDOW_MS;
  const from = currentStart - WINDOW_MS;
  const span = WINDOW_MS * 2;
  const tlY = PANEL_TOP + 30;
  const mid = xAt(currentStart, from, span);
  const nowX = xAt(sim.now, from, span);
  const windowLeft = xAt(sim.now - WINDOW_MS, from, span);
  const weight = 1 - view.elapsedFraction;
  const est = Math.round(view.estimate * 100) / 100;
  return (
    <g>
      <Title>{`Estimate = ${view.current} + ${view.previous} × ${weight.toFixed(2)} = ${est} (limit ${view.limit})`}</Title>
      <rect className={labStyles.svgSlot} x={TL_LEFT} y={tlY - 6} width={mid - TL_LEFT} height={46} rx={4} />
      <rect className={labStyles.svgSlot} x={mid} y={tlY - 6} width={TL_RIGHT - mid} height={46} rx={4} />
      <rect className={styles.window} x={windowLeft} y={tlY - 10} width={Math.max(0, nowX - windowLeft)} height={54} rx={4} />
      <line x1={nowX} x2={nowX} y1={tlY - 14} y2={tlY + 48} className={labStyles.simLine} data-active="true" />
      <DecisionTicks sim={sim} from={from} span={span} y={tlY} showRejected={false} />
      <text className={labStyles.svgMono} x={TL_LEFT + 6} y={tlY + 58}>
        {`previous window: ${view.previous}`}
      </text>
      <text className={labStyles.svgMono} x={mid + 6} y={tlY + 58}>
        {`current window: ${view.current}`}
      </text>
      <Line y={tlY + 82}>{`The shaded box is the last 1000 ms. It still covers ${Math.round(weight * 100)}% of the previous window, so that count is weighted by ${weight.toFixed(2)}.`}</Line>
      <Line y={tlY + 100}>{'A request is allowed only if estimate + 1 stays within the limit. Only two numbers are stored.'}</Line>
    </g>
  );
}

/* ---------------- Narration ---------------- */

function describe(last: DecidedRequest | null, algorithm: Algorithm): { text: string; tone: StatTone } {
  if (!last || last.algorithm !== algorithm) return { text: INTRO[algorithm], tone: 'neutral' };
  return { text: last.reason, tone: last.allowed ? 'ok' : 'error' };
}
