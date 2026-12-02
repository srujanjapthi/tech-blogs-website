import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useInView, usePrefersReducedMotion } from '@/lib/hooks';
import {
  ButtonRow,
  LabButton,
  LabFrame,
  Missions,
  Narration,
  Segmented,
  SimCanvas,
  Stat,
  StatRow,
  labStyles,
  lerp,
  useSimulationClock,
  type Mission,
  type StatTone,
} from '../kit';
import {
  DOOR_TICKS,
  ElevatorSim,
  FLOORS,
  PRESET,
  PRESET_START_FLOOR,
  STRATEGY_NAMES,
  TOP_FLOOR,
  allStrategiesCompared,
  newPresetSim,
  requestLabel,
  resultOf,
  type Direction,
  type ElevatorRequest,
  type MissionId,
  type PresetResult,
  type RequestKind,
  type StrategyId,
} from './elevatorModel';
import styles from './ElevatorLab.module.css';

type Mode = 'free' | 'preset';
type Speed = 'slow' | 'normal' | 'fast';

const WIDTH = 680;
const HEIGHT = 384;
const TOP = 36;
const ROW_H = 31;
const FLOOR_X = 44;
const FLOOR_BTN = { w: 40, h: 24 };
const SHAFT_X = 112;
const SHAFT_W = 62;
const CAR = { w: 50, h: 25 };
const UP_X = 166;
const DOWN_X = 190;
const HALL_R = 9;
const WAIT_X = 208;
const PANEL_X = 372;
/** Share of a tick the car spends moving; the rest of the tick it sits at the new floor. */
const MOVE_SHARE = 0.6;
/** A wait this long is shown in the warning colour. */
const LONG_WAIT = 15;
const MAX_LISTED = 5;

const TICK_MS: Record<Speed, number> = { slow: 1200, normal: 700, fast: 300 };

const STRATEGY_OPTIONS = [
  { value: 'fcfs', label: 'FCFS' },
  { value: 'sstf', label: 'SSTF' },
  { value: 'look', label: 'LOOK' },
] as const satisfies readonly { value: StrategyId; label: string }[];

const MODE_OPTIONS = [
  { value: 'free', label: 'Free play' },
  { value: 'preset', label: 'Preset' },
] as const satisfies readonly { value: Mode; label: string }[];

const SPEED_OPTIONS = [
  { value: 'slow', label: 'Slow' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Fast' },
] as const satisfies readonly { value: Speed; label: string }[];

const STRATEGY_INFO: Record<StrategyId, { title: string; rule: string; hint: string }> = {
  fcfs: {
    title: 'FCFS: first come, first served',
    rule: 'Go to the oldest request. Pass every other floor.',
    hint: 'Serves requests strictly in the order they were made. Fair, but the car zigzags.',
  },
  sstf: {
    title: 'SSTF: shortest seek time first',
    rule: 'Go to the nearest request, however new it is.',
    hint: 'Always picks the nearest request. Little travel, but a far request can wait a long time.',
  },
  look: {
    title: 'LOOK: sweep, then turn back',
    rule: 'Keep going while requests remain ahead, then reverse.',
    hint: 'Like SCAN, but SCAN always travels to the top or bottom floor before reversing. LOOK reverses at the last request.',
  },
};

const MISSION_TEXT: Record<MissionId, string> = {
  'fcfs-pass': 'With FCFS, add a far request and then a nearer one on the way. Watch the car pass the nearer floor without stopping.',
  'sstf-starve': 'With SSTF, add a far request, then keep adding requests near the car until 3 newer ones have gone ahead of it.',
  'look-on-the-way': 'With LOOK, add a far request and then one between the car and it. Watch the car stop on the way without turning back.',
  'look-direction': 'With LOOK, add a down call on a floor the car will pass on its way up. Watch it pass and come back for it.',
  compare: 'Switch to Preset and run the same requests under FCFS, SSTF and LOOK. Compare them in the table.',
};
const MISSION_IDS = Object.keys(MISSION_TEXT) as MissionId[];

const rowY = (floor: number) => TOP + (TOP_FLOOR - floor) * ROW_H + ROW_H / 2;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const seconds = (v: number) => `${Number.isInteger(v) ? v : v.toFixed(1)} s`;
const PRESET_LAST_AT = PRESET.reduce((m, r) => Math.max(m, r.at), 0);

function newFreeSim(strategy: StrategyId): ElevatorSim {
  return new ElevatorSim({ strategy, startFloor: 0 });
}

export default function ElevatorLab() {
  const [strategy, setStrategy] = useState<StrategyId>('fcfs');
  const [mode, setMode] = useState<Mode>('free');
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<Speed>('normal');
  const [results, setResults] = useState<Partial<Record<StrategyId, PresetResult>>>({});
  const [done, setDone] = useState<ReadonlySet<MissionId>>(new Set());
  const [, setFrame] = useState(0);

  const simRef = useRef<ElevatorSim>(null);
  if (!simRef.current) simRef.current = newFreeSim('fcfs');
  const sim = simRef.current;
  const acc = useRef(0);
  const plan = useRef<{ sim: ElevatorSim; version: number; stops: number[] } | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.2);
  const reducedMotion = usePrefersReducedMotion();
  const presetDone = sim.isScripted && sim.finished;
  const tickMs = TICK_MS[speed];

  const rerender = () => setFrame((f) => (f + 1) % 1_000_000);

  const step = () => {
    const current = simRef.current!;
    if (current.isScripted && current.finished) return;
    current.step();
    const achieved = [...current.achieved];
    if (achieved.length) setDone((prev) => (achieved.every((id) => prev.has(id)) ? prev : new Set([...prev, ...achieved])));
    if (current.isScripted && current.finished) {
      const result = resultOf(current);
      setResults((r) => ({ ...r, [current.strategy.id]: result }));
      setPlaying(false);
    }
  };

  useSimulationClock((dt) => {
    acc.current += dt;
    while (acc.current >= tickMs) {
      acc.current -= tickMs;
      step();
      if (simRef.current!.isScripted && simRef.current!.finished) {
        acc.current = 0;
        break;
      }
    }
    rerender();
  }, inView && playing && !presetDone);

  const replace = (next: ElevatorSim) => {
    simRef.current = next;
    acc.current = 0;
    plan.current = null;
  };

  const chooseStrategy = (id: StrategyId) => {
    setStrategy(id);
    if (mode === 'preset') {
      replace(newPresetSim(id));
      setPlaying(true);
    } else sim.setStrategy(id);
    rerender();
  };

  const chooseMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    replace(next === 'preset' ? newPresetSim(strategy) : newFreeSim(strategy));
    setPlaying(next === 'free');
  };

  const restartPreset = () => {
    replace(newPresetSim(strategy));
    setPlaying(true);
  };

  const press = (floor: number, kind: RequestKind, dir: Direction | null = null) => {
    if (mode !== 'free') return;
    sim.addRequest(floor, kind, dir);
    rerender();
  };

  const reset = () => {
    replace(newFreeSim('fcfs'));
    setStrategy('fcfs');
    setMode('free');
    setPlaying(true);
    setSpeed('normal');
    setResults({});
    setDone(new Set());
  };

  if (!plan.current || plan.current.sim !== sim || plan.current.version !== sim.version) {
    plan.current = { sim, version: sim.version, stops: sim.plannedStops(MAX_LISTED + 1) };
  }
  const planned = plan.current.stops;

  /* ---------- Car position and doors for this frame ---------- */
  const animating = playing && !reducedMotion && !presetDone;
  const p = animating ? clamp01(acc.current / tickMs) : 1;
  const moved = sim.last?.kind === 'move';
  const carFloor = moved ? lerp(sim.prevFloor, sim.floor, ease(clamp01(p / MOVE_SHARE))) : sim.floor;
  let doorOpen = 0;
  const last = sim.last;
  if (last?.kind === 'move' && last.stopped) doorOpen = clamp01((p - MOVE_SHARE) / (1 - MOVE_SHARE));
  else if (last?.kind === 'serve') doorOpen = clamp01(p / 0.4);
  else if (last?.kind === 'doors') doorOpen = last.closing ? 1 - clamp01(p / 0.6) : 1;

  const byFloor = new Map<number, ElevatorRequest[]>();
  for (const r of sim.pending) byFloor.set(r.floor, [...(byFloor.get(r.floor) ?? []), r]);
  const lit = (floor: number, kind: RequestKind, dir: Direction | null = null) => sim.pending.some((r) => r.floor === floor && r.kind === kind && r.dir === dir);
  const interactive = mode === 'free';
  const info = STRATEGY_INFO[strategy];

  const stage = (
    <SimCanvas width={WIDTH} height={HEIGHT} label={`Elevator shaft with floors 0 to ${TOP_FLOOR}. The car is at floor ${sim.floor}, ${sim.motion === 'idle' ? 'idle' : `going ${sim.motion}`}.`}>
      <text className={labStyles.svgText} x={FLOOR_X} y={22} textAnchor="middle">
        Car call
      </text>
      <text className={labStyles.svgText} x={SHAFT_X} y={22} textAnchor="middle">
        Shaft
      </text>
      <text className={labStyles.svgText} x={(UP_X + DOWN_X) / 2} y={22} textAnchor="middle">
        Hall call
      </text>
      <text className={labStyles.svgText} x={WAIT_X} y={22}>
        Waiting (s)
      </text>

      <rect className={styles.shaft} x={SHAFT_X - SHAFT_W / 2} y={TOP} width={SHAFT_W} height={FLOORS * ROW_H} rx={4} />
      {Array.from({ length: FLOORS - 1 }, (_, i) => (
        <line key={i} className={styles.floorLine} x1={SHAFT_X - SHAFT_W / 2} x2={SHAFT_X + SHAFT_W / 2} y1={TOP + (i + 1) * ROW_H} y2={TOP + (i + 1) * ROW_H} />
      ))}

      {Array.from({ length: FLOORS }, (_, i) => {
        const floor = TOP_FLOOR - i;
        const y = rowY(floor);
        const waiting = byFloor.get(floor) ?? [];
        return (
          <g key={floor}>
            <SvgButton
              enabled={interactive}
              label={`Car call for floor ${floor}${lit(floor, 'car') ? ' (already requested)' : ''}`}
              onPress={() => press(floor, 'car')}
            >
              <rect className={styles.floorBtn} data-lit={lit(floor, 'car')} x={FLOOR_X - FLOOR_BTN.w / 2} y={y - FLOOR_BTN.h / 2} width={FLOOR_BTN.w} height={FLOOR_BTN.h} rx={6} />
              <text className={styles.floorNum} x={FLOOR_X} y={y + 4} textAnchor="middle">
                {floor}
              </text>
            </SvgButton>
            {floor < TOP_FLOOR && <HallButton x={UP_X} y={y} dir="up" floor={floor} lit={lit(floor, 'hall', 'up')} enabled={interactive} onPress={() => press(floor, 'hall', 'up')} />}
            {floor > 0 && <HallButton x={DOWN_X} y={y} dir="down" floor={floor} lit={lit(floor, 'hall', 'down')} enabled={interactive} onPress={() => press(floor, 'hall', 'down')} />}
            {waiting.length > 0 && (
              <text className={styles.waitText} x={WAIT_X} y={y + 4} data-long={waiting.some((r) => sim.time - r.createdAt >= LONG_WAIT)}>
                {waiting.map((r) => `${r.kind === 'car' ? 'car' : r.dir} ${sim.time - r.createdAt}`).join(' · ')}
              </text>
            )}
          </g>
        );
      })}

      <Car y={rowY(carFloor)} open={doorOpen} />

      <StatePanel sim={sim} planned={planned} title={info.title} rule={info.rule} />

      <text className={labStyles.svgText} x={22} y={HEIGHT - 12}>
        {interactive ? 'Click a floor number for a car call, or an arrow for a hall call.' : 'Preset run: the buttons light up as the preset presses them.'}
      </text>
    </SimCanvas>
  );

  const controls = (
    <>
      <div className={labStyles.control}>
        <Segmented label="Strategy" value={strategy} options={STRATEGY_OPTIONS} onChange={chooseStrategy} />
        <p className={`${styles.hint} ${styles.choiceHint}`}>{info.hint}</p>
      </div>
      <div className={labStyles.control}>
        <Segmented label="Mode" value={mode} options={MODE_OPTIONS} onChange={chooseMode} />
        <p className={`${styles.hint} ${styles.choiceHint}`}>
          {mode === 'free'
            ? 'Add requests yourself. Switching strategy keeps the car and its requests.'
            : `${PRESET.length} fixed requests, starting at floor ${PRESET_START_FLOOR}. Switching strategy replays them from the start.`}
        </p>
      </div>
      <div className={labStyles.control}>
        <span className={labStyles.controlLabel}>Clock</span>
        <ButtonRow>
          {presetDone ? (
            <LabButton variant="primary" onClick={restartPreset}>
              Replay
            </LabButton>
          ) : (
            <LabButton variant="primary" onClick={() => setPlaying((v) => !v)}>
              {playing ? 'Pause' : 'Play'}
            </LabButton>
          )}
          <LabButton
            onClick={() => {
              acc.current = 0;
              step();
              rerender();
            }}
            disabled={presetDone}
            ariaLabel="Advance one tick"
          >
            Step
          </LabButton>
          {mode === 'preset' && !presetDone && (
            <LabButton onClick={restartPreset} disabled={sim.time === 0}>
              Restart
            </LabButton>
          )}
        </ButtonRow>
        <p className={styles.hint}>One tick is one second: the car moves one floor, and its doors stay open for {DOOR_TICKS} s at each stop.</p>
      </div>
      <Segmented label="Speed" value={speed} options={SPEED_OPTIONS} onChange={setSpeed} />
    </>
  );

  const narration = describe(sim, mode, strategy);
  const compared = allStrategiesCompared(results);
  const missions: Mission[] = MISSION_IDS.map((id) => ({ id, text: MISSION_TEXT[id], done: id === 'compare' ? compared : done.has(id) }));
  const longestPending = sim.pending.reduce((m, r) => Math.max(m, sim.time - r.createdAt), 0);

  const readout = (
    <>
      <StatRow>
        <Stat label="Time" value={seconds(sim.time)} hint={sim.doorsOpen ? 'doors open' : sim.motion === 'idle' ? 'car idle' : `going ${sim.motion}`} />
        <Stat label="Floors traveled" value={String(sim.floorsTraveled)} />
        <Stat label="Served" value={String(sim.served.length)} hint={`${sim.pending.length} waiting`} />
        <Stat label="Avg wait" value={sim.served.length ? seconds(Math.round(sim.avgWait * 10) / 10) : 'none yet'} hint="press to doors open" />
        <Stat
          label="Longest wait"
          value={sim.served.length ? seconds(sim.maxWait) : 'none yet'}
          tone={sim.maxWait >= LONG_WAIT ? 'warn' : 'neutral'}
          hint={longestPending > 0 ? `${longestPending} s for one still waiting` : 'of served requests'}
        />
      </StatRow>
      {(mode === 'preset' || Object.keys(results).length > 0) && <CompareTable results={results} current={mode === 'preset' ? strategy : null} />}
      <Missions missions={missions} />
    </>
  );

  return (
    <div ref={rootRef}>
      <LabFrame
        title="Elevator Scheduler"
        goal="Give one elevator a list of requests and swap its scheduling strategy. Watch how FCFS, SSTF and LOOK pick the next floor."
        stage={stage}
        controls={controls}
        narrationLines={3}
        narration={<Narration tone={narration.tone}>{narration.text}</Narration>}
        readout={readout}
        onReset={reset}
      />
    </div>
  );
}

/* ---------------- SVG pieces ---------------- */

/** An SVG group that acts as a button when enabled (click, Enter or Space). */
function SvgButton({ enabled, label, onPress, children }: { enabled: boolean; label: string; onPress: () => void; children: ReactNode }) {
  if (!enabled) {
    return (
      <g className={styles.svgButton} data-enabled="false" aria-hidden="true">
        {children}
      </g>
    );
  }
  return (
    <g
      className={styles.svgButton}
      data-enabled="true"
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={onPress}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onPress();
        }
      }}
    >
      {children}
    </g>
  );
}

function HallButton({ x, y, dir, floor, lit, enabled, onPress }: { x: number; y: number; dir: Direction; floor: number; lit: boolean; enabled: boolean; onPress: () => void }) {
  const tip = dir === 'up' ? -3.5 : 3.5;
  return (
    <SvgButton enabled={enabled} label={`Hall call on floor ${floor}, going ${dir}${lit ? ' (already requested)' : ''}`} onPress={onPress}>
      <circle className={styles.hallBtn} data-lit={lit} cx={x} cy={y} r={HALL_R} />
      <path className={styles.hallArrow} data-lit={lit} d={`M ${x - 4} ${y - tip * 0.7} L ${x} ${y + tip} L ${x + 4} ${y - tip * 0.7} Z`} />
    </SvgButton>
  );
}

/** The car, with doors that slide apart: `open` is 0 (closed) to 1 (open). */
function Car({ y, open }: { y: number; open: number }) {
  const x = SHAFT_X - CAR.w / 2;
  const top = y - CAR.h / 2;
  const inner = CAR.w - 8;
  const gap = inner * 0.8 * open;
  const panel = (inner - gap) / 2;
  return (
    <g aria-hidden="true">
      <rect className={styles.car} x={x} y={top} width={CAR.w} height={CAR.h} rx={4} />
      <rect className={styles.carInside} x={x + 4} y={top + 4} width={inner} height={CAR.h - 8} rx={1.5} />
      <rect className={styles.door} x={x + 4} y={top + 4} width={panel} height={CAR.h - 8} />
      <rect className={styles.door} x={x + 4 + inner - panel} y={top + 4} width={panel} height={CAR.h - 8} />
    </g>
  );
}

function StatePanel({ sim, planned, title, rule }: { sim: ElevatorSim; planned: number[]; title: string; rule: string }) {
  const x = PANEL_X;
  const dir = sim.motion;
  const listed = sim.pending.slice(0, MAX_LISTED);
  const doors = sim.doorsOpen ? `doors open, closing in ${sim.doorTicks} s` : 'doors closed';
  const [next, ...then] = planned;
  const upcoming = sim.upcoming;
  return (
    <g>
      <text className={labStyles.svgTextStrong} x={x} y={44}>
        {title}
      </text>
      <text className={labStyles.svgText} x={x} y={62}>
        {rule}
      </text>

      {dir !== 'idle' && <path className={styles.dirArrow} d={dir === 'up' ? `M ${x} 104 L ${x + 8} 92 L ${x + 16} 104 Z` : `M ${x} 92 L ${x + 8} 104 L ${x + 16} 92 Z`} />}
      <text className={styles.stateText} data-dir={dir} x={dir === 'idle' ? x : x + 24} y={105}>
        {dir === 'idle' ? 'IDLE' : dir === 'up' ? 'GOING UP' : 'GOING DOWN'}
      </text>
      <text className={labStyles.svgText} x={x} y={126}>
        {`Floor ${sim.floor} · ${doors}`}
      </text>

      <text className={labStyles.svgTextStrong} x={x} y={158}>
        {next === undefined ? 'Next stop: none' : `Next stop: floor ${next}`}
      </text>
      <text className={labStyles.svgText} x={x} y={176}>
        {next === undefined ? 'No requests waiting.' : then.length ? `Then ${then.slice(0, MAX_LISTED - 1).join(', ')}${then.length >= MAX_LISTED ? ', ...' : ''} if nothing new arrives.` : 'Nothing after that so far.'}
      </text>

      <text className={labStyles.svgTextStrong} x={x} y={208}>
        {`Waiting: ${sim.pending.length}, oldest first`}
      </text>
      {listed.map((r, i) => {
        const wait = sim.time - r.createdAt;
        return (
          <text key={r.id} className={styles.listText} data-long={wait >= LONG_WAIT} x={x} y={228 + i * 18}>
            {`floor ${r.floor} · ${requestLabel(r)} · ${wait} s${r.overtakenBy > 0 ? ` · ${r.overtakenBy} newer went first` : ''}`}
          </text>
        );
      })}
      {sim.pending.length > MAX_LISTED && (
        <text className={labStyles.svgText} x={x} y={228 + MAX_LISTED * 18}>
          {`and ${sim.pending.length - MAX_LISTED} more`}
        </text>
      )}

      {sim.isScripted && (
        <text className={labStyles.svgText} x={x} y={TOP + FLOORS * ROW_H - 2}>
          {upcoming.length > 0 ? `Preset: ${upcoming.length} more request${upcoming.length === 1 ? '' : 's'} to come, next at ${upcoming[0]!.at} s` : 'Preset: every request has been made.'}
        </text>
      )}
    </g>
  );
}

/* ---------------- Comparison table ---------------- */

function CompareTable({ results, current }: { results: Partial<Record<StrategyId, PresetResult>>; current: StrategyId | null }) {
  const ids = STRATEGY_OPTIONS.map((o) => o.value);
  const runs = ids.flatMap((id) => (results[id] ? [{ id, r: results[id]! }] : []));
  const best = (pick: (r: PresetResult) => number) => {
    const min = Math.min(...runs.map(({ r }) => pick(r)));
    return runs
      .filter(({ r }) => pick(r) === min)
      .map(({ id }) => STRATEGY_NAMES[id])
      .join(' and ');
  };
  return (
    <div className={styles.compare}>
      <span className={styles.compareTitle}>Preset results: same {PRESET.length} requests, different strategy</span>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Strategy</th>
              <th scope="col">Floors traveled</th>
              <th scope="col">Avg wait</th>
              <th scope="col">Longest wait</th>
              <th scope="col">All served at</th>
            </tr>
          </thead>
          <tbody>
            {ids.map((id) => {
              const r = results[id];
              return (
                <tr key={id} data-current={id === current}>
                  <th scope="row">{STRATEGY_NAMES[id]}</th>
                  {r ? (
                    <>
                      <td>{r.floorsTraveled}</td>
                      <td>{seconds(Math.round(r.avgWait * 10) / 10)}</td>
                      <td>{seconds(r.maxWait)}</td>
                      <td>{seconds(r.finishedAt)}</td>
                    </>
                  ) : (
                    <td colSpan={4} className={styles.notRun}>
                      not run yet
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {runs.length >= 2 && (
        <p className={styles.hint}>
          Fewest floors: {best((r) => r.floorsTraveled)}. Lowest average wait: {best((r) => r.avgWait)}. Shortest longest wait: {best((r) => r.maxWait)}.
        </p>
      )}
    </div>
  );
}

/* ---------------- Narration ---------------- */

function describe(sim: ElevatorSim, mode: Mode, strategy: StrategyId): { text: string; tone: StatTone } {
  const name = STRATEGY_NAMES[strategy];
  if (sim.isScripted && sim.finished) {
    const r = resultOf(sim);
    return {
      text: `Preset done under ${name}: ${r.floorsTraveled} floors traveled, average wait ${seconds(Math.round(r.avgWait * 10) / 10)}, longest wait ${seconds(r.maxWait)}. Switch strategy to replay the same requests.`,
      tone: 'ok',
    };
  }
  if (sim.narration) return sim.narration;
  if (mode === 'preset') {
    return {
      text: `Preset: ${PRESET.length} requests made over the first ${PRESET_LAST_AT} s, with the car starting at floor ${PRESET_START_FLOOR}. Press Play to run them under ${name}.`,
      tone: 'neutral',
    };
  }
  return { text: `The car waits at floor ${sim.floor} and uses ${name}. Click a floor number for a car call, or an arrow for a hall call.`, tone: 'neutral' };
}
