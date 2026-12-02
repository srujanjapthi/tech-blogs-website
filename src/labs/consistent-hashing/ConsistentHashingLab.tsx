import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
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
  describeRing,
  hashOf,
  initialState,
  keyCounts,
  loadShares,
  missionsAchieved,
  ownerIndex,
  pct,
  removeServer,
  summarizeChange,
  type ChangeKind,
  type ChangeSummary,
  type LastAction,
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

const KEY_POSITIONS = KEYS.map((key) => ({ key, position: hashOf(key) }));

/** Below this stage width the ring and the bars no longer fit side by side, so the bars move under the ring. */
const NARROW_STAGE = 560;
/** The ring on its own: from the left edge of its labels to the right edge. */
const RING_WIDTH = CX * 2;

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
  const stageRef = useRef<HTMLDivElement>(null);
  const narrow = useNarrowerThan(stageRef, NARROW_STAGE);

  const ring = (
    <SimCanvas
      width={narrow ? RING_WIDTH : WIDTH}
      height={HEIGHT}
      className={narrow ? styles.ringOnly : undefined}
      label={`${KEYS.length} keys and ${state.servers.length} servers placed on a hash ring, with each server's share of the keys shown ${narrow ? 'in the list below' : 'as bars'}`}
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

      {!narrow && (
        <>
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
        </>
      )}
    </SimCanvas>
  );

  // Phones: the ring fills the width and the shares are a list under it, so nothing hides off to the side.
  const stage = (
    <div ref={stageRef}>
      {ring}
      {narrow && (
        <ShareList
          title={state.mode === 'ring' ? 'Share of the ring per server' : 'Expected share per server'}
          servers={state.servers}
          shares={shares}
          counts={counts}
          even={even}
          scaleMax={scaleMax}
          onRemove={canRemove ? remove : undefined}
        />
      )}
    </div>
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
        {/* Room for two rows of buttons from the start, so adding a server never pushes the controls down. */}
        <div className={styles.removeRow}>
          <ButtonRow>
            {state.servers.map((server) => (
              <LabButton key={server} onClick={() => remove(server)} disabled={!canRemove} ariaLabel={`Remove server ${server}`}>
                − {server}
              </LabButton>
            ))}
          </ButtonRow>
        </div>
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
  const narration = describeRing(state, last, shares);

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
      <Missions missions={(Object.keys(MISSION_TEXT) as MissionId[]).map<Mission>((id) => ({ id, text: MISSION_TEXT[id], done: done.has(id) }))} />
    </>
  );

  return (
    <LabFrame
      title="Consistent Hashing Ring"
      goal="Add and remove servers and count how many keys have to move. Compare the hash ring with plain hash mod N, then use virtual nodes to even out the load."
      stage={stage}
      controls={controls}
      narrationLines={3}
      narration={<Narration tone={narration.tone}>{narration.text}</Narration>}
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

/** True while the element is narrower than `max` px. Measured before the first paint, so the layout never switches visibly on load. */
function useNarrowerThan(ref: RefObject<HTMLElement | null>, max: number): boolean {
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setNarrow(el.clientWidth > 0 && el.clientWidth < max);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, max]);
  return narrow;
}

interface ShareListProps {
  title: string;
  servers: readonly ServerName[];
  shares: ReadonlyMap<ServerName, number>;
  counts: ReadonlyMap<ServerName, number>;
  even: number;
  scaleMax: number;
  onRemove?: (server: ServerName) => void;
}

/**
 * The share bars as an HTML list, for narrow screens. It always keeps a row
 * for every possible server (unused rows are invisible), so adding or
 * removing a server never changes the lab's height.
 */
function ShareList({ title, servers, shares, counts, even, scaleMax, onRemove }: ShareListProps) {
  const evenLeft = `${Math.min(100, (even / scaleMax) * 100)}%`;
  return (
    <div className={styles.shares}>
      <p className={styles.sharesTitle}>{title}</p>
      <p className={styles.sharesHint}>
        Dashed line: an even share ({pct(even)}).
        <span data-hidden={!onRemove || undefined}> Tap a server to remove it.</span>
      </p>
      <ul className={styles.shareRows}>
        {SERVER_NAMES.slice(0, MAX_SERVERS).map((slot, i) => {
          const name = servers[i];
          if (!name) return <li key={`empty-${slot}`} className={styles.shareRow} data-empty aria-hidden="true" />;
          const share = shares.get(name) ?? 0;
          const keys = counts.get(name) ?? 0;
          const off = Math.abs(share - even) > BALANCE_TOLERANCE * even;
          const label = `Server ${name}: ${pct(share)} of the ring, ${keys} keys.`;
          return (
            <li key={name} className={styles.shareRow} data-color={colorOf(name)}>
              <button
                type="button"
                className={styles.shareButton}
                onClick={onRemove ? () => onRemove(name) : undefined}
                aria-disabled={!onRemove || undefined}
                aria-label={onRemove ? `${label} Remove this server.` : label}
              >
                <span className={styles.shareHead}>
                  <span className={styles.shareSwatch} aria-hidden="true" />
                  <span className={styles.shareName}>Server {name}</span>
                  {off && <span className={styles.shareOff}>{share > even ? 'overloaded' : 'underused'}</span>}
                  <span className={styles.shareValue}>
                    {pct(share)} · {keys} {keys === 1 ? 'key' : 'keys'}
                  </span>
                </span>
                <span className={styles.shareTrack} aria-hidden="true">
                  <span className={styles.shareFill} style={{ width: `${Math.max(1, Math.min(1, share / scaleMax) * 100)}%` }} />
                  <span className={styles.shareEven} style={{ left: evenLeft }} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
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

function movedTone(change: ChangeSummary): StatTone {
  if (change.kind === 'vnodes') return 'neutral';
  const fraction = change.moved.length / change.total;
  return fraction > 0.5 ? 'error' : fraction > 1 / 3 ? 'warn' : 'ok';
}
