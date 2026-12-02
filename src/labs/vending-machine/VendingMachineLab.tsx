import { useId, useState } from 'react';
import { ButtonRow, LabButton, LabFrame, Missions, Narration, SimCanvas, labStyles, type Mission } from '../kit';
import {
  CAPACITY,
  COINS,
  INTRO_NARRATION,
  MISSION_TEXT,
  PRODUCTS,
  STATES,
  rupees,
  edgeOf,
  initialMachine,
  missionsEarned,
  narrationTone,
  product,
  step,
  type Action,
  type Coin,
  type Machine,
  type MissionId,
  type StateName,
  type Step,
} from './vendingModel';
import styles from './VendingMachineLab.module.css';

const WIDTH = 760;
const HEIGHT = 336;
const NODE_W = 136;
const NODE_H = 46;

const STATE_POS: Record<StateName, { x: number; y: number }> = {
  Idle: { x: 170, y: 90 },
  HasMoney: { x: 410, y: 90 },
  Dispensing: { x: 410, y: 260 },
  OutOfService: { x: 170, y: 260 },
};

interface EdgeLabel {
  x: number;
  y: number;
  text: string;
  anchor?: 'start' | 'middle' | 'end';
}

/** The state diagram's arrows. Ids match edgeOf() in the model. */
const EDGES: readonly { id: string; d: string; labels: readonly EdgeLabel[] }[] = [
  { id: 'Idle>HasMoney', d: 'M 240 83 L 339 83', labels: [{ x: 290, y: 76, text: 'insertCoin' }] },
  { id: 'HasMoney>Idle', d: 'M 340 97 L 241 97', labels: [{ x: 290, y: 111, text: 'cancel' }] },
  { id: 'HasMoney>HasMoney', d: 'M 392 66 C 392 24, 446 24, 446 64', labels: [{ x: 419, y: 27, text: 'insertCoin' }] },
  {
    id: 'HasMoney>Dispensing',
    d: 'M 410 115 L 410 234',
    labels: [
      { x: 418, y: 168, text: 'selectProduct', anchor: 'start' },
      { x: 418, y: 181, text: '[paid, in stock]', anchor: 'start' },
    ],
  },
  {
    id: 'Dispensing>Idle',
    d: 'M 350 235 L 235 117',
    labels: [
      { x: 292, y: 152, text: 'dispense', anchor: 'start' },
      { x: 292, y: 165, text: '[stock left]', anchor: 'start' },
    ],
  },
  {
    id: 'Dispensing>OutOfService',
    d: 'M 340 260 L 241 260',
    labels: [
      { x: 290, y: 252, text: 'dispense' },
      { x: 290, y: 276, text: '[all sold out]' },
    ],
  },
  { id: 'Idle>OutOfService', d: 'M 158 115 L 158 234', labels: [{ x: 150, y: 178, text: 'removeAllStock', anchor: 'end' }] },
  { id: 'OutOfService>Idle', d: 'M 182 235 L 182 116', labels: [{ x: 190, y: 178, text: 'restock', anchor: 'start' }] },
];

const MACHINE_X = 540;
const MACHINE_RIGHT = 745;
const ROW_Y = [62, 88, 114];
const PIP = 10;
const PIP_GAP = 4;
/** Price and "sold out" columns in a product row, measured from MACHINE_X. "Cold drink" is the longest name. */
const PRICE_DX = 72;
const SOLD_OUT_DX = 106;
const COIN_R = 12;

/** "1 rupee", "40 rupees": for screen readers. */
const rupeeWords = (n: number): string => `${n} ${n === 1 ? 'rupee' : 'rupees'}`;

const MISSION_IDS = Object.keys(MISSION_TEXT) as MissionId[];
/** Earlier calls shown under the last one. */
const RECENT = 4;

export default function VendingMachineLab() {
  const [machine, setMachine] = useState<Machine>(initialMachine);
  const [history, setHistory] = useState<readonly Step[]>([]);
  const [count, setCount] = useState(0);
  const [done, setDone] = useState<ReadonlySet<MissionId>>(new Set());
  const markerId = useId().replace(/:/g, '') + '-arrow';

  const act = (action: Action) => {
    const s = step(machine, action);
    setMachine(s.machine);
    setHistory((h) => [s, ...h].slice(0, RECENT + 1));
    setCount((c) => c + 1);
    const earned = missionsEarned(s);
    if (earned.length) setDone((prev) => (earned.every((id) => prev.has(id)) ? prev : new Set([...prev, ...earned])));
  };

  const reset = () => {
    setMachine(initialMachine());
    setHistory([]);
    setCount(0);
    setDone(new Set());
  };

  const latest = history[0] ?? null;
  const litEdge = latest ? edgeOf(latest) : null;
  const refused = latest?.outcome === 'refused';

  const stage = (
    <>
      <SimCanvas
        width={WIDTH}
        height={HEIGHT}
        label={`State diagram of the vending machine. It is in the ${machine.state} state with a balance of ${rupeeWords(machine.balance)}.`}
      >
        <defs>
          <marker id={markerId} viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
            <path d="M0,0 L8,4 L0,8 z" className={styles.arrowHead} />
          </marker>
          <marker id={`${markerId}-on`} viewBox="0 0 8 8" refX="8" refY="4" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
            <path d="M0,0 L8,4 L0,8 z" className={styles.arrowHeadActive} />
          </marker>
        </defs>

        {/* Initial state */}
        <circle className={styles.initial} cx={STATE_POS.Idle.x} cy={26} r={6} />
        <path className={styles.edge} d={`M ${STATE_POS.Idle.x} 32 L ${STATE_POS.Idle.x} 64`} markerEnd={`url(#${markerId})`} />

        {EDGES.map((e) => {
          const active = e.id === litEdge;
          return (
            <g key={e.id}>
              <path
                key={active ? `on-${count}` : 'off'}
                className={active ? styles.edgeActive : styles.edge}
                d={e.d}
                markerEnd={`url(#${active ? `${markerId}-on` : markerId})`}
              />
              {e.labels.map((l) => (
                <text key={l.text} className={styles.edgeLabel} data-active={active} x={l.x} y={l.y} textAnchor={l.anchor ?? 'middle'}>
                  {l.text}
                </text>
              ))}
            </g>
          );
        })}

        {(Object.keys(STATE_POS) as StateName[]).map((name) => {
          const { x, y } = STATE_POS[name];
          const current = machine.state === name;
          return (
            <g key={name} className={styles.state} data-current={current} data-refused={current && refused}>
              <rect className={styles.stateBox} x={x - NODE_W / 2} y={y - NODE_H / 2} width={NODE_W} height={NODE_H} rx={14} />
              <text className={styles.stateName} x={x} y={y - 2} textAnchor="middle">
                {name}
              </text>
              <text className={styles.stateClass} x={x} y={y + 13} textAnchor="middle">
                {STATES[name].className}
              </text>
            </g>
          );
        })}

        <Legend />

        <line className={styles.divider} x1={516} y1={18} x2={516} y2={HEIGHT - 18} />
        <MachinePanel machine={machine} latest={latest} />
      </SimCanvas>
      <HandlerPanel history={history} state={machine.state} />
    </>
  );

  const controls = (
    <>
      <div className={labStyles.control}>
        <span className={labStyles.controlLabel}>Insert a coin</span>
        <ButtonRow>
          {COINS.map((c) => (
            <LabButton key={c} onClick={() => act({ type: 'insertCoin', coin: c })} ariaLabel={`Insert a ${c} rupee coin`}>
              {rupees(c)}
            </LabButton>
          ))}
        </ButtonRow>
      </div>
      <div className={labStyles.control}>
        <span className={labStyles.controlLabel}>Select a product</span>
        <ButtonRow>
          {PRODUCTS.map((p) => (
            <LabButton key={p.id} onClick={() => act({ type: 'selectProduct', product: p.id })} ariaLabel={`Select ${p.name}, ${rupeeWords(p.price)}`}>
              {p.name} {rupees(p.price)}
            </LabButton>
          ))}
        </ButtonRow>
      </div>
      <div className={labStyles.control}>
        <span className={labStyles.controlLabel}>Customer</span>
        <ButtonRow>
          <LabButton onClick={() => act({ type: 'cancel' })}>Cancel</LabButton>
        </ButtonRow>
      </div>
      <div className={labStyles.control}>
        <span className={labStyles.controlLabel}>Machine</span>
        <ButtonRow>
          <LabButton onClick={() => act({ type: 'dispense' })}>Finish dispensing</LabButton>
        </ButtonRow>
        <span className={styles.hint}>A real machine does this step by itself. Here you press it, so you can try other buttons while it is busy.</span>
      </div>
      <div className={labStyles.control}>
        <span className={labStyles.controlLabel}>Operator</span>
        <ButtonRow>
          <LabButton onClick={() => act({ type: 'restock' })}>Restock all</LabButton>
          <LabButton variant="danger" onClick={() => act({ type: 'removeAllStock' })}>
            Remove all stock
          </LabButton>
        </ButtonRow>
      </div>
      <span className={styles.hint}>Every button works in every state. The current state object decides what it means.</span>
    </>
  );

  const missions: Mission[] = MISSION_IDS.map((id) => ({ id, text: MISSION_TEXT[id], done: done.has(id) }));

  const readout = (
    <>
      <Missions missions={missions} />
    </>
  );

  return (
    <LabFrame
      title="Vending Machine States"
      goal="Press the machine's buttons in any order. Each press goes to the current state object, which decides what happens and which state comes next."
      stage={stage}
      controls={controls}
      narration={<Narration tone={latest ? narrationTone(latest) : 'neutral'}>{latest ? latest.narration : INTRO_NARRATION}</Narration>}
      readout={readout}
      onReset={reset}
    />
  );
}

/** Products, balance and the two trays, drawn to the right of the state diagram. */
function MachinePanel({ machine, latest }: { machine: Machine; latest: Step | null }) {
  const tray =
    machine.state === 'Dispensing' && machine.selected
      ? `${product(machine.selected).name} is dropping`
      : latest?.itemOut
        ? product(latest.itemOut).name
        : 'empty';
  const coins = latest?.coinsOut ?? [];

  return (
    <g>
      <text className={labStyles.svgTextStrong} x={MACHINE_X} y={36}>
        Products
      </text>
      <text className={labStyles.svgText} x={MACHINE_RIGHT} y={36} textAnchor="end">
        stock
      </text>
      {PRODUCTS.map((p, i) => {
        const y = ROW_Y[i]!;
        const stock = machine.stock[p.id];
        const soldOut = stock === 0;
        const picked = machine.state === 'Dispensing' && machine.selected === p.id;
        return (
          <g key={p.id} data-sold-out={soldOut}>
            {picked && <rect className={styles.pickedRow} x={MACHINE_X - 6} y={y - 15} width={MACHINE_RIGHT - MACHINE_X + 10} height={22} rx={5} />}
            <text className={styles.productName} data-sold-out={soldOut} x={MACHINE_X} y={y}>
              {p.name}
            </text>
            <text className={labStyles.svgMono} x={MACHINE_X + PRICE_DX} y={y}>
              {rupees(p.price)}
            </text>
            {soldOut && (
              <text className={styles.soldOut} x={MACHINE_X + SOLD_OUT_DX} y={y}>
                sold out
              </text>
            )}
            {Array.from({ length: CAPACITY }, (_, k) => (
              <rect
                key={k}
                className={labStyles.svgSlot}
                data-tone={k < stock ? 'accent' : 'empty'}
                x={MACHINE_RIGHT - CAPACITY * PIP - (CAPACITY - 1) * PIP_GAP + k * (PIP + PIP_GAP)}
                y={y - 9}
                width={PIP}
                height={PIP}
                rx={2}
              />
            ))}
          </g>
        );
      })}

      <text className={labStyles.svgText} x={MACHINE_X} y={150}>
        Balance
      </text>
      <text className={styles.balance} x={MACHINE_X} y={176}>
        {rupees(machine.balance)}
      </text>

      <text className={labStyles.svgText} x={MACHINE_X} y={206}>
        Item tray
      </text>
      <text className={labStyles.svgTextStrong} x={MACHINE_X} y={226}>
        {tray}
      </text>

      <text className={labStyles.svgText} x={MACHINE_X} y={252}>
        Coin return
      </text>
      <CoinTray coins={coins} />

      <text className={labStyles.svgText} x={MACHINE_X} y={308}>
        Change and refunds: largest coin first,
      </text>
      <text className={labStyles.svgText} x={MACHINE_X} y={322}>
        assuming unlimited coins of each kind.
      </text>
    </g>
  );
}

function CoinTray({ coins }: { coins: readonly Coin[] }) {
  if (coins.length === 0) {
    return (
      <text className={labStyles.svgTextStrong} x={MACHINE_X} y={276}>
        empty
      </text>
    );
  }
  const groups = [...COINS]
    .sort((a, b) => b - a)
    .map((coin) => ({ coin, n: coins.filter((c) => c === coin).length }))
    .filter((g) => g.n > 0);
  let x = MACHINE_X + COIN_R;
  return (
    <g>
      {groups.map(({ coin, n }) => {
        const cx = x;
        x += n > 1 ? 56 : 32;
        return (
          <g key={coin}>
            <circle className={styles.coin} cx={cx} cy={272} r={COIN_R} />
            <text className={styles.coinText} x={cx} y={275.5} textAnchor="middle">
              {rupees(coin)}
            </text>
            {n > 1 && (
              <text className={labStyles.svgMono} x={cx + COIN_R + 4} y={276}>
                ×{n}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

function Legend() {
  const y = HEIGHT - 18;
  return (
    <g aria-hidden="true">
      <rect className={styles.legendState} x={20} y={y - 9} width={18} height={12} rx={4} />
      <text className={labStyles.svgText} x={44} y={y + 1}>
        current state
      </text>
      <line className={styles.legendEdge} x1={140} y1={y - 3} x2={166} y2={y - 3} />
      <text className={labStyles.svgText} x={172} y={y + 1}>
        transition just taken
      </text>
    </g>
  );
}

/** Which state object handled the last action and what it decided. */
function HandlerPanel({ history, state }: { history: readonly Step[]; state: StateName }) {
  const latest = history[0];
  return (
    <div className={styles.handler}>
      <span className={styles.handlerTitle}>Last call</span>
      <div className={styles.latest}>
        {latest ? (
          <>
            <p className={styles.handlerCall}>
              <code>machine.{latest.call}</code> <span className={styles.handlerArrow}>is passed to</span> <code className={styles.handlerClass}>{latest.handler}</code>
            </p>
            <p className={styles.handlerDetail}>
              <code>{latest.handler}</code>: {latest.detail}
            </p>
            <p className={styles.handlerResult} data-kind={latest.outcome === 'refused' ? 'refused' : latest.from !== latest.to ? 'moved' : 'stayed'}>
              {latest.from !== latest.to
                ? `Transition: ${latest.from} → ${latest.to}`
                : latest.outcome === 'refused'
                  ? `Refused. No transition: stayed in ${latest.from}.`
                  : `No transition: stayed in ${latest.from}.`}
            </p>
          </>
        ) : (
          <p className={styles.handlerDetail}>
            No button pressed yet. The machine is in {state}, so the first press goes to <code>{STATES[state].className}</code>.
          </p>
        )}
      </div>
      {/* Always laid out (empty at first), with room for every earlier call, so pressing buttons never grows the panel. */}
      <div className={styles.recent} data-empty={history.length <= 1 || undefined}>
        <span className={styles.handlerTitle}>Earlier calls</span>
        <ol>
          {history.slice(1).map((s, i) => (
            <li key={i}>
              <code>
                {s.handler}.{s.call}
              </code>{' '}
              <span>{s.from !== s.to ? `→ ${s.to}` : s.outcome === 'refused' ? 'refused' : `stayed in ${s.from}`}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
