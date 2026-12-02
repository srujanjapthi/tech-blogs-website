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
  SimLine,
  Stat,
  StatRow,
  Toggle,
  labStyles,
  useSimulationClock,
  type Mission,
  type StatTone,
} from '../kit';
import {
  MISSION_IDS,
  MISSION_TEXT,
  START_COUNT,
  THREADS,
  canStep,
  earnedMissions,
  initialRun,
  introText,
  isFinished,
  outcomeOf,
  pickNext,
  programLines,
  runPolicy,
  step,
  type MissionId,
  type Op,
  type Policy,
  type RunState,
  type Scenario,
  type ThreadId,
} from './raceModel';
import styles from './RaceConditionLab.module.css';

const WIDTH = 720;
const HEIGHT = 300;
const PANEL_W = 228;
const PANEL_TOP = 14;
const PANEL_H = 272;
const PANEL_X: Record<ThreadId, number> = { A: 14, B: WIDTH - 14 - PANEL_W };
const CENTER_X = WIDTH / 2;
const BOX_W = 150;
const BOX_LEFT = CENTER_X - BOX_W / 2;
const BOX_RIGHT = CENTER_X + BOX_W / 2;
const MEM_TOP = 42;
const MEM_H = 116;
const MEM_LINE_Y = 100;
const LOCK_TOP = 188;
const LOCK_H = 74;
const LOCK_LINE_Y = 225;
const CODE_TOP = PANEL_TOP + 80;
const LINE_H = 22;
/** Time between operations when Auto runs a schedule. */
const AUTO_STEP_MS = 1300;

const SCENARIOS = [
  { value: 'seat', label: 'Last seat' },
  { value: 'counter', label: 'count++' },
] as const satisfies readonly { value: Scenario; label: string }[];

const POLICIES = [
  { value: 'a-first', label: 'A first' },
  { value: 'take-turns', label: 'Take turns' },
  { value: 'b-first', label: 'B first' },
] as const satisfies readonly { value: Policy; label: string }[];

const OP_VERB: Record<Op, string> = { lock: 'lock', read: 'read', compute: '', write: 'write', unlock: 'unlock' };

export default function RaceConditionLab() {
  const [scenario, setScenario] = useState<Scenario>('seat');
  const [lockOn, setLockOn] = useState(false);
  const [policy, setPolicy] = useState<Policy>('take-turns');
  const [run, setRun] = useState<RunState>(() => initialRun('seat', false));
  const [auto, setAuto] = useState(false);
  const [done, setDone] = useState<ReadonlySet<MissionId>>(new Set());
  const elapsed = useRef(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.2);
  const reducedMotion = usePrefersReducedMotion();

  const apply = (next: RunState) => {
    setRun(next);
    const earned = earnedMissions(next);
    if (earned.length) setDone((prev) => (earned.every((id) => prev.has(id)) ? prev : new Set([...prev, ...earned])));
  };

  useSimulationClock((dt) => {
    elapsed.current += dt;
    if (elapsed.current < AUTO_STEP_MS) return;
    elapsed.current = 0;
    const id = pickNext(run, policy);
    if (id === null) {
      setAuto(false);
      return;
    }
    const next = step(run, id);
    apply(next);
    if (isFinished(next)) setAuto(false);
  }, auto && inView);

  const restart = (nextScenario: Scenario, nextLock: boolean) => {
    setAuto(false);
    apply(initialRun(nextScenario, nextLock));
  };

  const changeScenario = (value: Scenario) => {
    if (value === scenario) return;
    setScenario(value);
    restart(value, lockOn);
  };

  const changeLock = (value: boolean) => {
    setLockOn(value);
    restart(scenario, value);
  };

  const stepThread = (id: ThreadId) => apply(step(run, id));

  const startAuto = () => {
    let base = isFinished(run) ? initialRun(scenario, lockOn) : run;
    if (reducedMotion) {
      apply(runPolicy(base, policy));
      return;
    }
    const id = pickNext(base, policy);
    if (id !== null) base = step(base, id);
    apply(base);
    elapsed.current = 0;
    setAuto(!isFinished(base));
  };

  const reset = () => {
    setScenario('seat');
    setLockOn(false);
    setPolicy('take-turns');
    setAuto(false);
    setRun(initialRun('seat', false));
    setDone(new Set());
  };

  const last = run.log.at(-1);
  const outcome = outcomeOf(run);
  const finished = isFinished(run);
  const lostEvent = run.log.find((e) => e.lost);
  const victim: ThreadId | null = lostEvent ? (lostEvent.thread === 'A' ? 'B' : 'A') : null;
  const lines = programLines(scenario, lockOn);
  const missions: Mission[] = MISSION_IDS.map((id) => ({ id, text: MISSION_TEXT[id], done: done.has(id) }));

  const stage = (
    <SimCanvas
      width={WIDTH}
      height={HEIGHT}
      label={`Two threads, A and B, run the same code against shared memory in the middle${lockOn ? ', protected by a lock' : ''}`}
    >
      {THREADS.map((id) => {
        const touchesMemory = last?.thread === id && (last.op === 'read' || last.op === 'write');
        const touchesLock = last?.thread === id && (last.op === 'lock' || last.op === 'unlock');
        const x1 = id === 'A' ? PANEL_X.A + PANEL_W : BOX_RIGHT;
        const x2 = id === 'A' ? BOX_LEFT : PANEL_X.B;
        const mid = (x1 + x2) / 2;
        return (
          <g key={id}>
            <SimLine x1={x1} y1={MEM_LINE_Y} x2={x2} y2={MEM_LINE_Y} active={touchesMemory} />
            {touchesMemory && (
              <text className={labStyles.svgText} x={mid} y={MEM_LINE_Y - 6} textAnchor="middle">
                {OP_VERB[last.op]}
              </text>
            )}
            {lockOn && <SimLine x1={x1} y1={LOCK_LINE_Y} x2={x2} y2={LOCK_LINE_Y} active={touchesLock} dashed={run.threads[id].waiting} />}
            {lockOn && touchesLock && (
              <text className={labStyles.svgText} x={mid} y={LOCK_LINE_Y - 6} textAnchor="middle">
                {last.blocked ? 'wait' : OP_VERB[last.op]}
              </text>
            )}
          </g>
        );
      })}

      <SharedMemory run={run} victim={finished ? victim : null} />
      <LockBox run={run} />

      {THREADS.map((id) => (
        <ThreadPanel key={id} id={id} run={run} lines={lines} doubleBooked={outcome === 'double-booking'} />
      ))}
    </SimCanvas>
  );

  const busyHint = scenario === 'seat' ? 'the check and the booking' : 'the read, add and write';

  const controls = (
    <>
      <Segmented label="Scenario" value={scenario} options={SCENARIOS} onChange={changeScenario} />
      <Toggle label="Lock" hint={`Only one thread at a time may run ${busyHint}. Changing this starts a new run.`} checked={lockOn} onChange={changeLock} />
      <div className={labStyles.control}>
        <span className={labStyles.controlLabel}>Run one operation</span>
        <ButtonRow>
          {THREADS.map((id) => (
            <LabButton key={id} variant="primary" onClick={() => stepThread(id)} disabled={auto || !canStep(run, id)} ariaLabel={`Run Thread ${id}'s next operation`}>
              Step {id}
            </LabButton>
          ))}
        </ButtonRow>
      </div>
      <Segmented label="Auto schedule" value={policy} options={POLICIES} onChange={setPolicy} />
      <ButtonRow>
        {auto ? (
          <LabButton onClick={() => setAuto(false)}>Pause</LabButton>
        ) : (
          <LabButton onClick={startAuto} ariaLabel={`Run the "${POLICIES.find((p) => p.value === policy)?.label}" schedule automatically`}>
            Auto
          </LabButton>
        )}
        <LabButton onClick={() => restart(scenario, lockOn)} disabled={run.log.length === 0}>
          Start over
        </LabButton>
      </ButtonRow>
    </>
  );

  const narration = last ? { text: last.text, tone: last.tone as StatTone } : { text: introText(scenario, lockOn), tone: 'neutral' as StatTone };

  const readout = (
    <>
      <StatRow>
        {scenario === 'seat' ? (
          <>
            <Stat label="seat.bookedBy" value={run.bookedBy ?? 'null'} hint="what the record says" />
            {THREADS.map((id) => (
              <Stat key={id} label={`Customer ${id} told`} value={toldValue(run, id)} tone={toldTone(run, id, outcome)} />
            ))}
          </>
        ) : (
          <>
            <Stat label="count" value={String(run.count)} tone={outcome === 'lost-update' ? 'error' : outcome === 'correct-count' ? 'ok' : 'neutral'} />
            <Stat label="Expected" value={String(START_COUNT + THREADS.length)} hint="after both increments" />
          </>
        )}
        <Stat label="Result" value={outcomeLabel(outcome)} tone={outcome === 'double-booking' || outcome === 'lost-update' ? 'error' : finished ? 'ok' : 'neutral'} />
      </StatRow>
      <StableHeight>{run.log.length > 0 && <History run={run} />}</StableHeight>
      <Missions missions={missions} />
    </>
  );

  return (
    <div ref={rootRef}>
      <LabFrame
        title="Race Condition Stepper"
        goal="Two threads run the same code against shared memory. Choose the order of their operations, find an order that books the last seat twice, then add a lock."
        stage={stage}
        controls={controls}
        narration={<Narration tone={narration.tone}>{narration.text}</Narration>}
        readout={readout}
        onReset={reset}
      />
    </div>
  );
}

/* ---------------- Stage parts ---------------- */

function ThreadPanel({ id, run, lines, doubleBooked }: { id: ThreadId; run: RunState; lines: readonly { op: Op; code: string }[]; doubleBooked: boolean }) {
  const t = run.threads[id];
  const x = PANEL_X[id];
  const started = run.log.some((e) => e.thread === id);
  const holds = run.lockHolder === id;
  const status = t.next === null ? 'finished' : t.waiting ? 'waiting for lock' : holds ? 'holds the lock' : started ? 'running' : 'not started';
  const tone = t.waiting ? 'warn' : t.next === null ? (doubleBooked && t.outcome === 'booked' ? 'error' : 'done') : holds ? 'busy' : 'neutral';
  const local =
    run.scenario === 'seat'
      ? `free = ${t.sawFree === null ? '?' : String(t.sawFree)}`
      : `tmp = ${t.readValue === null ? '?' : String(t.newValue ?? t.readValue)}`;
  const result =
    run.scenario === 'seat'
      ? t.outcome === 'booked'
        ? `Customer ${id} told: booked`
        : t.outcome === 'sold-out'
          ? `Customer ${id} told: sold out`
          : `Customer ${id} is waiting for an answer`
      : t.outcome === 'incremented'
        ? `wrote count = ${writtenValue(run, id)}`
        : 'has not written yet';

  return (
    <g>
      <rect className={styles.panel} data-tone={tone} x={x} y={PANEL_TOP} width={PANEL_W} height={PANEL_H} rx={10} />
      <rect className={styles.swatch} data-thread={id} x={x + 14} y={PANEL_TOP + 14} width={10} height={10} rx={2} />
      <text className={labStyles.svgTextStrong} x={x + 30} y={PANEL_TOP + 24}>
        Thread {id}
      </text>
      <text className={styles.status} data-tone={tone} x={x + PANEL_W - 14} y={PANEL_TOP + 24} textAnchor="end">
        {status}
      </text>
      <text className={labStyles.svgText} x={x + 14} y={PANEL_TOP + 48}>
        {run.scenario === 'seat' ? `books a seat for customer ${id}` : 'runs count++ once'}
      </text>
      <line className={styles.rule} x1={x + 10} x2={x + PANEL_W - 10} y1={PANEL_TOP + 60} y2={PANEL_TOP + 60} />

      {lines.map((line, i) => {
        const y = CODE_TOP + i * LINE_H;
        const isNext = t.next === line.op;
        return (
          <g key={line.op}>
            {isNext && <rect className={styles.nextLine} data-waiting={t.waiting} x={x + 8} y={y - 14} width={PANEL_W - 16} height={20} rx={4} />}
            {isNext && (
              <text className={styles.marker} x={x + 13} y={y} aria-hidden="true">
                ›
              </text>
            )}
            <text className={styles.code} data-next={isNext} x={x + 24} y={y}>
              {line.code}
            </text>
          </g>
        );
      })}

      <line className={styles.rule} x1={x + 10} x2={x + PANEL_W - 10} y1={PANEL_TOP + 200} y2={PANEL_TOP + 200} />
      <text className={labStyles.svgText} x={x + 14} y={PANEL_TOP + 220}>
        Local copy (private to this thread)
      </text>
      <text className={styles.code} x={x + 14} y={PANEL_TOP + 238}>
        {local}
      </text>
      <text className={styles.result} data-tone={tone} x={x + 14} y={PANEL_TOP + 260}>
        {result}
      </text>
    </g>
  );
}

function SharedMemory({ run, victim }: { run: RunState; victim: ThreadId | null }) {
  const seat = run.scenario === 'seat';
  const value = seat ? (run.bookedBy ?? 'null') : String(run.count);
  return (
    <g>
      <text className={labStyles.svgTextStrong} x={CENTER_X} y={MEM_TOP - 10} textAnchor="middle">
        Shared memory
      </text>
      <rect className={styles.memory} data-alert={victim !== null} x={BOX_LEFT} y={MEM_TOP} width={BOX_W} height={MEM_H} rx={10} />
      <text className={labStyles.svgMono} x={CENTER_X} y={MEM_TOP + 24} textAnchor="middle">
        {seat ? 'seat.bookedBy' : 'count'}
      </text>
      <text className={styles.bigValue} x={CENTER_X} y={MEM_TOP + 54} textAnchor="middle">
        {value}
      </text>
      <text className={labStyles.svgMono} x={CENTER_X} y={MEM_TOP + 80} textAnchor="middle">
        {seat ? `isFree() = ${run.bookedBy === null}` : `starts at ${START_COUNT}`}
      </text>
      {victim && (
        <text className={styles.alertText} x={CENTER_X} y={MEM_TOP + 102} textAnchor="middle">
          {seat ? `${victim}'s booking was overwritten` : `${victim}'s increment was lost`}
        </text>
      )}
    </g>
  );
}

function LockBox({ run }: { run: RunState }) {
  if (!run.lockOn) {
    return (
      <g>
        <rect className={styles.lockBox} data-state="off" x={BOX_LEFT} y={LOCK_TOP} width={BOX_W} height={LOCK_H} rx={10} />
        <text className={labStyles.svgTextStrong} x={CENTER_X} y={LOCK_TOP + 30} textAnchor="middle">
          No lock
        </text>
        <text className={labStyles.svgText} x={CENTER_X} y={LOCK_TOP + 50} textAnchor="middle">
          both threads run freely
        </text>
      </g>
    );
  }
  const waiter = THREADS.find((id) => run.threads[id].waiting);
  return (
    <g>
      <rect className={styles.lockBox} data-state={run.lockHolder ? 'held' : 'free'} x={BOX_LEFT} y={LOCK_TOP} width={BOX_W} height={LOCK_H} rx={10} />
      <text className={labStyles.svgMono} x={CENTER_X} y={LOCK_TOP + 22} textAnchor="middle">
        lock
      </text>
      <text className={labStyles.svgTextStrong} x={CENTER_X} y={LOCK_TOP + 42} textAnchor="middle">
        {run.lockHolder ? `held by ${run.lockHolder}` : 'free'}
      </text>
      <text className={labStyles.svgText} x={CENTER_X} y={LOCK_TOP + 61} textAnchor="middle">
        {waiter ? `${waiter} is waiting` : 'no one waiting'}
      </text>
    </g>
  );
}

/* ---------------- History table ---------------- */

function History({ run }: { run: RunState }) {
  return (
    <div className={styles.historyWrap}>
      <table className={styles.history}>
        <caption>What ran, in order</caption>
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Thread A</th>
            <th scope="col">Thread B</th>
            <th scope="col">Shared after</th>
            {run.lockOn && <th scope="col">Lock</th>}
          </tr>
        </thead>
        <tbody>
          {run.log.map((e, i) => {
            const cell = (
              <td data-tone={e.lost ? 'error' : e.blocked ? 'warn' : undefined}>
                {e.label}
                {e.lost && <span className={styles.flag}> (overwrites)</span>}
              </td>
            );
            return (
              <tr key={i}>
                <td>{i + 1}</td>
                {e.thread === 'A' ? cell : <td />}
                {e.thread === 'B' ? cell : <td />}
                <td>{e.shared}</td>
                {run.lockOn && <td>{e.lockHolder ? `held by ${e.lockHolder}` : 'free'}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- Helpers ---------------- */

function writtenValue(run: RunState, id: ThreadId): number {
  return run.threads[id].newValue ?? run.count;
}

function toldValue(run: RunState, id: ThreadId): string {
  const o = run.threads[id].outcome;
  return o === 'booked' ? 'booked' : o === 'sold-out' ? 'sold out' : 'waiting';
}

function toldTone(run: RunState, id: ThreadId, outcome: ReturnType<typeof outcomeOf>): StatTone {
  const o = run.threads[id].outcome;
  if (o === 'booked') return outcome === 'double-booking' ? 'error' : 'ok';
  return 'neutral';
}

function outcomeLabel(outcome: ReturnType<typeof outcomeOf>): string {
  switch (outcome) {
    case 'running':
      return 'in progress';
    case 'double-booking':
      return 'double booking';
    case 'one-booking':
      return 'one booking';
    case 'lost-update':
      return 'lost update';
    case 'correct-count':
      return 'correct';
  }
}
