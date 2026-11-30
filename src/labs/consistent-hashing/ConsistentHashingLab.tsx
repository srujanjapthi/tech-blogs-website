import { useMemo, useState, type KeyboardEvent } from 'react';
import {
  ButtonRow,
  LabButton,
  LabFrame,
  Missions,
  Narration,
  Segmented,
  SimCanvas,
  Slider,
  Stat,
  StatRow,
  labStyles,
  type Mission,
  type StatTone,
} from '../kit';
import {
  BALANCE_TOLERANCE,
  HASH_SPACE,
  KEYS,
  MAX_SERVERS,
  MIN_SERVERS,
  MISSION_TEXT,
  SERVER_NAMES,
  VNODE_OPTIONS,
  addServer,
  assign,
  buildPoints,
  hashOf,
  initialState,
  keyCounts,
  loadShares,
  missionsAchieved,
  ownerIndex,
  removeServer,
  summarizeChange,
  type ChangeKind,
  type ChangeSummary,
  type MissionId,
  type Mode,
  type RingPoint,
  type RingState,
  type ServerName,
} from './ringModel';
import styles from './ConsistentHashingLab.module.css';

const WIDTH = 660;
const HEIGHT = 340;
const CX = 172;
const CY = 172;
const R = 128;
const KEY_R = R - 22;
const LABEL_R = R + 17;
/** Above this many points, draw ticks without letters so the ring stays readable. */
const LABELLED_POINTS = 24;

const BARS_X = 372;
const BARS_RIGHT = 640;
const BARS_TOP = 58;
const ROW_H = 44;
const BAR_W = BARS_RIGHT - BARS_X;

const MODES = [
  { value: 'ring', label: 'Hash ring' },
  { value: 'modulo', label: 'Modulo (hash mod N)' },
] as const satisfies readonly { value: Mode; label: string }[];

type LastAction = { type: 'change'; change: ChangeSummary; id: number } | { type: 'mode' } | null;

const KEY_POSITIONS = KEYS.map((key) => ({ key, position: hashOf(key) }));

export default function ConsistentHashingLab() {
  const [state, setState] = useState<RingState>(initialState);
  const [last, setLast] = useState<LastAction>(null);
  const [done, setDone] = useState<ReadonlySet<MissionId>>(new Set());

  const points = useMemo(() => buildPoints(state.servers, state.vnodes), [state.servers, state.vnodes]);
  const assignment = useMemo(() => assign(state), [state]);
  const shares = useMemo(() => loadShares(state), [state]);
  const counts = useMemo(() => keyCounts(assignment, state.servers), [assignment, state.servers]);
  const moved = useMemo(() => new Set(last?.type === 'change' ? last.change.moved : []), [last]);

  const apply = (next: RingState, kind: ChangeKind) => {
    if (next === state) return;
    const change = summarizeChange(state, next, kind);
    setState(next);
    setLast({ type: 'change', change, id: (last?.type === 'change' ? last.id : 0) + 1 });
    earn(missionsAchieved(next, change));
  };

  const earn = (ids: MissionId[]) => {
    if (ids.length === 0) return;
    setDone((prev) => (ids.every((id) => prev.has(id)) ? prev : new Set([...prev, ...ids])));
  };

  const changeMode = (mode: Mode) => {
    if (mode === state.mode) return;
    const next = { ...state, mode };
    setState(next);
    setLast({ type: 'mode' });
    earn(missionsAchieved(next, null));
  };

  const changeVnodes = (index: number) => {
    const vnodes = VNODE_OPTIONS[index] ?? 1;
    if (vnodes === state.vnodes) return;
    apply({ ...state, vnodes }, 'vnodes');
  };

  const remove = (server: ServerName) => apply(removeServer(state, server), 'remove');

  const reset = () => {
    setState(initialState());
    setLast(null);
    setDone(new Set());
  };

  const canRemove = state.servers.length > MIN_SERVERS;
  const canAdd = state.servers.length < MAX_SERVERS;
  const even = 1 / state.servers.length;
  const shareValues = [...shares.values()];
  const maxShare = Math.max(...shareValues);
  const minShare = Math.min(...shareValues);
  const scaleMax = Math.max(maxShare, 2 * even);
  const labelled = points.length <= LABELLED_POINTS;

  const stage = (
    <SimCanvas
      width={WIDTH}
      height={HEIGHT}
      label={`${KEYS.length} keys and ${state.servers.length} servers placed on a hash ring, with each server's share of the keys shown as bars`}
    >
      <circle className={state.mode === 'ring' ? styles.ring : styles.ringFaded} cx={CX} cy={CY} r={R} />
      <text className={labStyles.svgMono} x={CX} y={CY - R - 6} textAnchor="middle">
        0
      </text>

      {state.mode === 'ring' &&
        KEY_POSITIONS.map(({ key, position }) => {
          const owner = points[ownerIndex(position, points)]!;
          return <path key={`arc-${key}`} className={styles.arc} data-color={colorOf(owner.server)} d={arcPath(position, owner.position, KEY_R)} />;
        })}

      {state.mode === 'ring' &&
        points.map((p) => <ServerPoint key={`${p.server}#${p.replica}`} point={p} labelled={labelled} />)}

      {KEY_POSITIONS.map(({ key, position }) => {
        const owner = assignment.get(key)!;
        const { x, y } = polar(position, KEY_R);
        return (
          <g key={key}>
            {moved.has(key) && <circle key={`halo-${key}-${last?.type === 'change' ? last.id : 0}`} className={styles.moved} cx={x} cy={y} r={6.5} />}
            <circle className={styles.key} data-color={colorOf(owner)} cx={x} cy={y} r={4}>
              <title>{`${key} → server ${owner}`}</title>
            </circle>
          </g>
        );
      })}

      <text className={styles.centerTitle} x={CX} y={CY - 6} textAnchor="middle">
        {state.mode === 'ring' ? 'Hash ring' : `hash mod ${state.servers.length}`}
      </text>
      <text className={labStyles.svgText} x={CX} y={CY + 11} textAnchor="middle">
        {state.mode === 'ring' ? 'key → next point clockwise' : 'position on the ring is ignored'}
      </text>

      <text className={labStyles.svgTextStrong} x={BARS_X} y={BARS_TOP - 26}>
        {state.mode === 'ring' ? 'Share of the ring per server' : 'Expected share per server'}
      </text>
      <text className={labStyles.svgText} x={BARS_X} y={BARS_TOP - 12}>
        dashed line = even share ({pct(even)}){canRemove ? ' · click a server to remove it' : ''}
      </text>
      {state.servers.map((server, i) => (
        <LoadRow
          key={server}
          server={server}
          y={BARS_TOP + i * ROW_H}
          share={shares.get(server) ?? 0}
          keys={counts.get(server) ?? 0}
          even={even}
          scaleMax={scaleMax}
          onRemove={canRemove ? () => remove(server) : undefined}
        />
      ))}
    </SimCanvas>
  );

  const vnodeIndex = Math.max(0, VNODE_OPTIONS.indexOf(state.vnodes as (typeof VNODE_OPTIONS)[number]));

  const controls = (
    <>
      <Segmented label="Placement" value={state.mode} options={MODES} onChange={changeMode} />
      <div>
        <span className={labStyles.controlLabel}>Servers: {state.servers.length}</span>
        <ButtonRow>
          <LabButton variant="primary" onClick={() => apply(addServer(state), 'add')} disabled={!canAdd} ariaLabel="Add a server">
            + Add server
          </LabButton>
        </ButtonRow>
      </div>
      <div>
        <span className={labStyles.controlLabel}>Remove a server</span>
        <ButtonRow>
          {state.servers.map((server) => (
            <LabButton key={server} onClick={() => remove(server)} disabled={!canRemove} ariaLabel={`Remove server ${server}`}>
              − {server}
            </LabButton>
          ))}
        </ButtonRow>
      </div>
      <Slider
        label="Virtual nodes per server"
        value={vnodeIndex}
        min={0}
        max={VNODE_OPTIONS.length - 1}
        format={(i) => `${VNODE_OPTIONS[i] ?? 1}`}
        onChange={changeVnodes}
      />
    </>
  );

  const change = last?.type === 'change' ? last.change : null;
  const narration = describe(state, last, shares);

  const readout = (
    <>
      <StatRow>
        <Stat
          label="Keys moved"
          value={change ? `${change.moved.length} of ${change.total}` : '—'}
          hint={change ? `${pct(change.moved.length / change.total)} · last change` : 'add or remove a server'}
          tone={change ? movedTone(change) : 'neutral'}
        />
        <Stat
          label={state.mode === 'ring' ? 'Modulo would move' : 'Ring would move'}
          value={change && change.kind !== 'vnodes' ? String(change.otherModeMoved) : '—'}
          hint="same change, other method"
        />
        <Stat label="Points on ring" value={state.mode === 'ring' ? String(points.length) : '—'} hint={state.mode === 'ring' ? `${state.vnodes} per server` : 'not used by modulo'} />
        <Stat
          label="Busiest server"
          value={pct(maxShare)}
          hint={`even share is ${pct(even)}`}
          tone={Math.abs(maxShare - even) <= BALANCE_TOLERANCE * even && Math.abs(minShare - even) <= BALANCE_TOLERANCE * even ? 'ok' : 'warn'}
        />
      </StatRow>
      <Narration tone={narration.tone}>{narration.text}</Narration>
      <Missions missions={(Object.keys(MISSION_TEXT) as MissionId[]).map<Mission>((id) => ({ id, text: MISSION_TEXT[id], done: done.has(id) }))} />
    </>
  );

  return (
    <LabFrame
      title="Consistent Hashing Ring"
      goal="Add and remove servers and count how many keys have to move. Compare the hash ring with plain hash mod N, then use virtual nodes to even out the load."
      stage={stage}
      controls={controls}
      readout={readout}
      onReset={reset}
    />
  );
}

function ServerPoint({ point, labelled }: { point: RingPoint; labelled: boolean }) {
  const color = colorOf(point.server);
  const inner = polar(point.position, KEY_R + 6);
  const outer = polar(point.position, R - 7);
  if (!labelled) {
    const a = polar(point.position, R - 6);
    const b = polar(point.position, R + 6);
    return <line className={styles.tick} data-color={color} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
  }
  const { x, y } = polar(point.position, R);
  const label = polar(point.position, LABEL_R);
  return (
    <g data-color={color}>
      <line className={styles.spoke} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} />
      <circle className={styles.point} cx={x} cy={y} r={7} />
      <text className={styles.pointLabel} x={label.x} y={label.y + 4} textAnchor="middle">
        {point.server}
      </text>
    </g>
  );
}

interface LoadRowProps {
  server: ServerName;
  y: number;
  share: number;
  keys: number;
  even: number;
  scaleMax: number;
  onRemove?: () => void;
}

function LoadRow({ server, y, share, keys, even, scaleMax, onRemove }: LoadRowProps) {
  const interactive = Boolean(onRemove);
  const off = Math.abs(share - even) > BALANCE_TOLERANCE * even;
  const evenX = BARS_X + (even / scaleMax) * BAR_W;
  const label = `Server ${server}: ${pct(share)} of the ring, ${keys} keys.`;
  return (
    <g
      className={styles.row}
      data-color={colorOf(server)}
      data-disabled={!interactive}
      {...(interactive && {
        role: 'button',
        tabIndex: 0,
        'aria-label': `${label} Remove this server.`,
        onClick: onRemove,
        onKeyDown: (e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onRemove?.();
          }
        },
      })}
    >
      <rect className={styles.rowHit} x={BARS_X - 10} y={y - 4} width={BAR_W + 18} height={ROW_H - 6} rx={6} />
      <circle className={styles.swatch} cx={BARS_X + 5} cy={y + 9} r={5} />
      <text className={labStyles.svgTextStrong} x={BARS_X + 16} y={y + 13}>
        Server {server}
      </text>
      <text className={labStyles.svgMono} x={BARS_RIGHT} y={y + 13} textAnchor="end">
        {pct(share)} · {keys} {keys === 1 ? 'key' : 'keys'}
      </text>
      {off && (
        <text className={styles.offBalance} x={BARS_X + 80} y={y + 13}>
          {share > even ? 'overloaded' : 'underused'}
        </text>
      )}
      <rect className={labStyles.svgBarTrack} x={BARS_X} y={y + 21} width={BAR_W} height={8} rx={4} />
      <rect className={styles.barFill} x={BARS_X} y={y + 21} width={Math.max(2, Math.min(1, share / scaleMax) * BAR_W)} height={8} rx={4} />
      <line className={styles.evenLine} x1={evenX} x2={evenX} y1={y + 17} y2={y + 33} />
    </g>
  );
}

/** Ring position to SVG coordinates: 0 at the top, increasing clockwise. */
function polar(position: number, radius: number): { x: number; y: number } {
  const angle = (position / HASH_SPACE) * Math.PI * 2;
  return { x: CX + radius * Math.sin(angle), y: CY - radius * Math.cos(angle) };
}

/** Clockwise arc from one ring position to another. */
function arcPath(from: number, to: number, radius: number): string {
  const span = (to - from + HASH_SPACE) % HASH_SPACE;
  const start = polar(from, radius);
  const end = polar(to, radius);
  if (span === 0) return `M ${start.x} ${start.y}`;
  const large = span > HASH_SPACE / 2 ? 1 : 0;
  return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} A ${radius} ${radius} 0 ${large} 1 ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
}

function colorOf(server: ServerName): string {
  return String(SERVER_NAMES.indexOf(server));
}

function pct(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

function list(names: readonly string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

function movedTone(change: ChangeSummary): StatTone {
  if (change.kind === 'vnodes') return 'neutral';
  const fraction = change.moved.length / change.total;
  return fraction > 0.5 ? 'error' : fraction > 1 / 3 ? 'warn' : 'ok';
}

function describe(state: RingState, last: LastAction, shares: ReadonlyMap<ServerName, number>): { text: string; tone: StatTone } {
  const n = state.servers.length;
  if (!last) {
    return {
      text: `${KEYS.length} keys sit on the ring at the position their hash gives them. Each key belongs to the first server point clockwise from it. With one point per server the arcs are very uneven: look at the bars. Add or remove a server to see which keys move.`,
      tone: 'neutral',
    };
  }
  if (last.type === 'mode') {
    return state.mode === 'modulo'
      ? {
          text: `Modulo mode: each key goes to server number (hash mod ${n}), counting ${list(state.servers)} from 0. The load is even on average, but watch what happens when N changes.`,
          tone: 'neutral',
        }
      : { text: 'Hash ring mode: each key walks clockwise from its position to the first server point it meets.', tone: 'neutral' };
  }

  const c = last.change;
  const m = c.moved.length;
  const share = `${m} of ${c.total} keys (${pct(m / c.total)})`;

  if (c.kind === 'vnodes') {
    if (state.mode === 'modulo') {
      return { text: `Virtual nodes only matter on the ring. In modulo mode every key still goes to hash mod ${n}, so nothing moved.`, tone: 'neutral' };
    }
    const values = [...shares.values()];
    const balanced = values.every((s) => Math.abs(s - 1 / n) <= BALANCE_TOLERANCE / n);
    return {
      text: `Each server now has ${state.vnodes} ${state.vnodes === 1 ? 'point' : 'points'} on the ring (${state.vnodes * n} in all). Shares range from ${pct(Math.min(...values))} to ${pct(Math.max(...values))}, against an even ${pct(1 / n)}. Re-placing the points moved ${m} keys.${balanced ? ' Every server is now within 20% of an even share.' : ''}`,
      tone: balanced ? 'ok' : 'neutral',
    };
  }

  if (c.kind === 'add' && c.mode === 'ring') {
    const from = c.donors.length ? ` It took them from ${list(c.donors)}.` : '';
    return {
      text: `Adding server ${c.server} moved ${share}, all of them to ${c.server}.${from} Every other key stayed put. With modulo hashing, the same change would have moved ${c.otherModeMoved}.`,
      tone: 'ok',
    };
  }
  if (c.kind === 'add') {
    return {
      text: `Adding server ${c.server} moved ${share}. Going from ${c.serversBefore} to ${c.serversAfter} servers changed hash mod N for most keys, so keys also moved between servers that already existed. On the ring, the same change would have moved ${c.otherModeMoved}.`,
      tone: m > c.total / 2 ? 'error' : 'warn',
    };
  }
  if (c.mode === 'ring') {
    const where =
      c.receivers.length > 1
        ? `They spread across ${list(c.receivers)}, because ${c.server}'s points were scattered around the ring.`
        : c.receivers.length === 1
          ? `They all went to ${c.receivers[0]}, the next server clockwise.`
          : '';
    return {
      text: `Removing server ${c.server} moved only the ${m} ${m === 1 ? 'key' : 'keys'} it held. ${where} With modulo hashing, the same change would have moved ${c.otherModeMoved}.`,
      tone: 'ok',
    };
  }
  return {
    text: `Removing server ${c.server} moved ${share}, not just the ${c.removedHeld} that ${c.server} held. N went from ${c.serversBefore} to ${c.serversAfter}, so most keys got a new answer for hash mod N. On the ring, only ${c.server}'s keys would have moved (${c.otherModeMoved}).`,
    tone: m > c.total / 2 ? 'error' : 'warn',
  };
}
