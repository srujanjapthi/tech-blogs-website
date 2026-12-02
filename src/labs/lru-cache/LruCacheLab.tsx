import { useId, useRef, useState, type FormEvent } from 'react';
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
  Slider,
  Stat,
  StatRow,
  Toggle,
  labStyles,
  useSimulationClock,
  type Mission,
  type StatTone,
} from '../kit';
import {
  DEFAULT_CAPACITY,
  KEYS,
  MAX_CAPACITY,
  MAX_VALUE,
  MIN_CAPACITY,
  MISSION_IDS,
  MISSION_TEXT,
  LruCache,
  parseValue,
  type Key,
  type MissionId,
  type NodeView,
  type OpResult,
  type ResizeResult,
  type Snapshot,
  type Step,
} from './lruModel';
import styles from './LruCacheLab.module.css';

const WIDTH = 680;
const HEIGHT = 330;

const MAP_TOP = 34;
const MAP_W = 56;
const MAP_H = 30;
const MAP_GAP = 14;

const LIST_Y = 184;
const NODE_W = 64;
const NODE_H = 46;
const SENTINEL_W = 56;
const HEAD_X = 48;
const TAIL_X = WIDTH - HEAD_X;
const SLOT_LEFT = HEAD_X + SENTINEL_W / 2 + 24;
const SLOT_PITCH = (TAIL_X - SENTINEL_W / 2 - 24 - SLOT_LEFT) / MAX_CAPACITY;
const NOTE_Y = LIST_Y + NODE_H / 2 + 16;
const SIDE_Y = LIST_Y + NODE_H / 2 + 38;
const DETACHED_X = WIDTH / 2;
const DETACHED_Y = 296;

/** Time each step stays on screen while an operation plays. */
const STEP_MS = 950;
const DEFAULT_VALUE = '10';

const KEY_OPTIONS = KEYS.map((k) => ({ value: k, label: k }));

/** An operation being replayed. `fresh` holds missions it completed, which tick once the replay ends. */
type Playback = { result: OpResult; step: number; elapsed: number; fresh: MissionId[] };
type Note = { kind: 'resize'; result: ResizeResult; size: number };
type NodeTone = 'focus' | 'evict' | 'hit' | 'lru' | undefined;

export default function LruCacheLab() {
  const cacheRef = useRef<LruCache>(null);
  if (!cacheRef.current) cacheRef.current = new LruCache(DEFAULT_CAPACITY);
  const cache = cacheRef.current;

  const [, setVersion] = useState(0);
  const [key, setKey] = useState<Key>('A');
  const [valueText, setValueText] = useState(DEFAULT_VALUE);
  const [inputError, setInputError] = useState<string | null>(null);
  const [play, setPlay] = useState<Playback | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [stepMode, setStepMode] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.2);
  const reducedMotion = usePrefersReducedMotion();
  const inputId = useId();
  const errorId = useId();
  const markerId = useId().replace(/:/g, '');

  const refresh = () => setVersion((v) => v + 1);
  const lastStep = play ? play.result.steps.length - 1 : 0;
  const playing = play !== null && play.step < lastStep;

  const start = (run: () => OpResult) => {
    const before = new Set(cache.achieved);
    const result = run();
    const fresh = MISSION_IDS.filter((id) => cache.achieved.has(id) && !before.has(id));
    setNote(null);
    const instant = reducedMotion && !stepMode;
    setPlay({ result, step: instant ? result.steps.length - 1 : 0, elapsed: 0, fresh });
    refresh();
  };

  const runGet = () => start(() => cache.get(key));

  const runPut = () => {
    const parsed = parseValue(valueText);
    if (!parsed.ok) {
      setInputError(parsed.reason);
      return;
    }
    setInputError(null);
    const value = parsed.value;
    start(() => cache.put(key, value));
    // A fresh value for the next put, so an update visibly changes the value.
    setValueText(String(parsed.value >= MAX_VALUE ? 1 : parsed.value + 1));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    runPut();
  };

  const changeCapacity = (capacity: number) => {
    if (capacity === cache.capacity) return;
    const result = cache.setCapacity(capacity);
    setPlay(null);
    setNote({ kind: 'resize', result, size: cache.size });
    refresh();
  };

  const nextStep = () => setPlay((p) => (p ? { ...p, step: Math.min(p.step + 1, p.result.steps.length - 1), elapsed: 0 } : p));
  const showAll = () => setPlay((p) => (p ? { ...p, step: p.result.steps.length - 1, elapsed: 0 } : p));

  const changeStepMode = (on: boolean) => {
    setStepMode(on);
    // With reduced motion nothing plays on its own, so leaving step mode shows the rest at once.
    if (!on && reducedMotion) showAll();
  };

  const reset = () => {
    cacheRef.current = new LruCache(DEFAULT_CAPACITY);
    setKey('A');
    setValueText(DEFAULT_VALUE);
    setInputError(null);
    setPlay(null);
    setNote(null);
    setStepMode(false);
    refresh();
  };

  useSimulationClock(
    (dt) => {
      setPlay((p) => {
        if (!p) return p;
        let elapsed = p.elapsed + dt;
        let step = p.step;
        const last = p.result.steps.length - 1;
        while (elapsed >= STEP_MS && step < last) {
          elapsed -= STEP_MS;
          step++;
        }
        return { ...p, step, elapsed };
      });
    },
    inView && playing && !stepMode && !reducedMotion,
  );

  const current: Step | null = play ? (play.result.steps[play.step] ?? null) : null;
  const snapshot: Snapshot = current ? current.snapshot : cache.snapshot();
  const capacity = cache.capacity;

  const stage = (
    <Stage snapshot={snapshot} capacity={capacity} step={current} result={play?.result ?? null} done={play !== null && !playing} markerId={markerId} />
  );

  const parsedValue = parseValue(valueText);
  const valueLabel = parsedValue.ok ? String(parsedValue.value) : '?';

  const controls = (
    <>
      <Segmented label="Key" value={key} options={KEY_OPTIONS} onChange={setKey} />
      <form className={styles.entry} onSubmit={onSubmit}>
        <label className={labStyles.controlLabel} htmlFor={inputId}>
          Value (used by put)
        </label>
        <input
          id={inputId}
          className={styles.input}
          type="text"
          inputMode="numeric"
          value={valueText}
          maxLength={2}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={inputError ? true : undefined}
          aria-describedby={inputError ? errorId : undefined}
          onChange={(e) => {
            setValueText(e.target.value);
            if (inputError) setInputError(null);
          }}
        />
        {inputError && (
          <span id={errorId} className={styles.error} role="alert">
            {inputError}
          </span>
        )}
        <ButtonRow>
          <LabButton variant="primary" onClick={runPut} ariaLabel={`put key ${key} with value ${valueLabel}`}>
            {`put(${key}, ${valueLabel})`}
          </LabButton>
          <LabButton onClick={runGet} ariaLabel={`get key ${key}`}>
            {`get(${key})`}
          </LabButton>
        </ButtonRow>
      </form>
      <Slider label="Capacity" value={capacity} min={MIN_CAPACITY} max={MAX_CAPACITY} format={(v) => `${v} key${v === 1 ? '' : 's'}`} onChange={changeCapacity} />
      <Toggle label="Pause after each step" hint="Walk through an operation one pointer change at a time." checked={stepMode} onChange={changeStepMode} />
      {stepMode && playing && (
        <ButtonRow>
          <LabButton variant="primary" onClick={nextStep}>
            Next step
          </LabButton>
          <LabButton onClick={showAll}>Show all</LabButton>
        </ButtonRow>
      )}
    </>
  );

  const narration = describe(play, playing, current, note, cache);
  const result = play?.result ?? null;
  // Counted from the map in the drawing, so it agrees with the step on screen.
  const stored = snapshot.map.length;
  const missions: Mission[] = MISSION_IDS.map((id) => ({ id, text: MISSION_TEXT[id], done: cache.achieved.has(id) && !(playing && play.fresh.includes(id)) }));

  const readout = (
    <>
      <StatRow>
        <Stat label="Stored" value={`${stored} / ${capacity}`} tone={stored === capacity ? 'warn' : 'neutral'} hint={stored === capacity ? 'full' : 'keys / capacity'} />
        <Stat label="Returned" value={result?.op === 'get' && !playing ? String(result.returned) : '—'} tone={result?.op === 'get' && !playing ? (result.outcome === 'hit' ? 'ok' : 'warn') : 'neutral'} hint={result?.op === 'put' ? 'put returns nothing' : 'by get'} />
        <Stat label="Hits / misses" value={`${cache.hits} / ${cache.misses}`} hint="get calls" />
        <Stat label="Evictions" value={String(cache.evictions)} />
        <Stat label="Pointer writes" value={result ? String(result.pointerWrites) : '—'} hint="this operation" />
      </StatRow>
      <StableHeight>
        <StepList play={play} />
      </StableHeight>
      <Missions missions={missions} />
    </>
  );

  return (
    <div ref={rootRef}>
      <LabFrame
        title="LRU Cache Internals"
        goal="Run get and put on a small LRU cache and watch the hash map and the doubly linked list work together, one pointer change at a time."
        stage={stage}
        controls={controls}
        narration={<Narration tone={narration.tone}>{narration.text}</Narration>}
        readout={readout}
        onReset={reset}
      />
    </div>
  );
}

/* ---------------- Drawing ---------------- */

function slotX(index: number): number {
  return SLOT_LEFT + SLOT_PITCH * (index + 0.5);
}

function mapX(index: number, count: number): number {
  const total = count * MAP_W + (count - 1) * MAP_GAP;
  return (WIDTH - total) / 2 + index * (MAP_W + MAP_GAP) + MAP_W / 2;
}

function callLabel(result: OpResult): string {
  return result.op === 'get' ? `get(${result.key})` : `put(${result.key}, ${result.value})`;
}

function toneFor(step: Step | null, result: OpResult | null, nodeKey: string): NodeTone {
  if (!step || !result || step.key !== nodeKey) return undefined;
  switch (step.kind) {
    case 'evict':
    case 'map-remove':
      return 'evict';
    case 'return':
      return result.outcome === 'hit' ? 'hit' : undefined;
    case 'lookup-miss':
      return undefined;
    default:
      return 'focus';
  }
}

function detachedCaption(step: Step | null): string {
  switch (step?.kind) {
    case 'evict':
      return 'evicted: unlinked from the list';
    case 'map-remove':
      return 'evicted: no map entry either';
    case 'create':
    case 'map-put':
      return 'new node, not linked yet';
    default:
      return 'unlinked, about to move';
  }
}

interface StageProps {
  snapshot: Snapshot;
  capacity: number;
  step: Step | null;
  result: OpResult | null;
  done: boolean;
  markerId: string;
}

function Stage({ snapshot, capacity, step, result, done, markerId }: StageProps) {
  const arrow = `${markerId}-arrow`;
  const arrowMap = `${markerId}-arrow-map`;
  const arrowActive = `${markerId}-arrow-active`;
  const { list, detached, map } = snapshot;
  const full = list.length === capacity;

  const nodeAt = new Map<number, { x: number; y: number }>();
  list.forEach((n, i) => nodeAt.set(n.id, { x: slotX(i), y: LIST_Y }));
  if (detached) nodeAt.set(detached.id, { x: DETACHED_X, y: DETACHED_Y });

  // Head, real nodes, tail: the chain the next and prev pointers form.
  const chain = [
    { x: HEAD_X, half: SENTINEL_W / 2 },
    ...list.map((_, i) => ({ x: slotX(i), half: NODE_W / 2 })),
    { x: TAIL_X, half: SENTINEL_W / 2 },
  ];

  // Centered in the short head-to-first-node gap; kept near head when the list is empty and that link is long.
  const firstLinkLeft = chain[0]!.x + chain[0]!.half;
  const linkLabelX = Math.min((firstLinkLeft + chain[1]!.x - chain[1]!.half) / 2, firstLinkLeft + 24);

  const mapFocus = step && (step.kind === 'lookup-hit' || step.kind === 'map-put') ? step.key : null;
  const mapArrows = (toDetached: boolean) =>
    map.map((entry, i) => {
      const target = nodeAt.get(entry.nodeId);
      if (!target || (entry.nodeId === detached?.id) !== toDetached) return null;
      const x1 = mapX(i, map.length);
      const y1 = MAP_TOP + MAP_H + 2;
      const y2 = target.y - NODE_H / 2 - 3;
      const bend = y1 + 46;
      const active = entry.key === mapFocus;
      return (
        <path
          key={entry.key}
          className={styles.mapArrow}
          data-active={active}
          data-detached={toDetached}
          d={`M ${x1} ${y1} C ${x1} ${bend}, ${target.x} ${bend}, ${target.x} ${y2}`}
          markerEnd={`url(#${active ? arrowActive : arrowMap})`}
        />
      );
    });
  const status = result ? `${callLabel(result)}${done && result.op === 'get' ? ` → ${result.returned}` : ''}` : '';

  return (
    <SimCanvas width={WIDTH} height={HEIGHT} label={describeStage(snapshot, capacity)}>
      <defs>
        <marker id={arrow} viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M0 0 L8 4 L0 8 z" className={styles.arrowHead} />
        </marker>
        <marker id={arrowMap} viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M0 0 L8 4 L0 8 z" className={styles.arrowHeadMap} />
        </marker>
        <marker id={arrowActive} viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M0 0 L8 4 L0 8 z" className={styles.arrowHeadActive} />
        </marker>
      </defs>

      <text className={labStyles.svgTextStrong} x={20} y={22}>
        HashMap: key → node
      </text>
      {status && (
        <text className={styles.status} x={WIDTH - 20} y={22} textAnchor="end">
          {status}
        </text>
      )}

      {/* Arrows to nodes in the list sit underneath everything else. */}
      {mapArrows(false)}

      {map.length === 0 && (
        <text className={labStyles.svgText} x={WIDTH / 2} y={MAP_TOP + 19} textAnchor="middle">
          empty map
        </text>
      )}
      {map.map((entry, i) => {
        const x = mapX(i, map.length);
        return (
          <g key={entry.key} transform={`translate(${x - MAP_W / 2} ${MAP_TOP})`}>
            <rect className={styles.mapCell} data-active={entry.key === mapFocus} width={MAP_W} height={MAP_H} rx={6} />
            <text className={styles.mapKey} x={MAP_W / 2} y={MAP_H / 2 + 5} textAnchor="middle">
              {entry.key}
            </text>
          </g>
        );
      })}

      <text className={labStyles.svgTextStrong} x={20} y={LIST_Y - NODE_H / 2 - 22}>
        Doubly linked list
      </text>

      {chain.slice(1).map((b, i) => {
        const a = chain[i]!;
        const left = a.x + a.half + 3;
        const right = b.x - b.half - 3;
        return (
          <g key={i}>
            <line className={styles.link} x1={left} y1={LIST_Y - 7} x2={right} y2={LIST_Y - 7} markerEnd={`url(#${arrow})`} />
            <line className={styles.link} x1={right} y1={LIST_Y + 7} x2={left} y2={LIST_Y + 7} markerEnd={`url(#${arrow})`} />
          </g>
        );
      })}

      {/* Name the two pointer directions once, on the link next to head. */}
      <text className={styles.linkLabel} x={linkLabelX} y={LIST_Y - 12} textAnchor="middle">
        next
      </text>
      <text className={styles.linkLabel} x={linkLabelX} y={LIST_Y + 21} textAnchor="middle">
        prev
      </text>

      <Sentinel x={HEAD_X} label="head" />
      <Sentinel x={TAIL_X} label="tail" />

      {list.map((n, i) => {
        const isLru = full && i === list.length - 1;
        const tone = toneFor(step, result, n.key) ?? (isLru ? 'lru' : undefined);
        return (
          <g key={n.id}>
            <ListNodeBox node={n} x={slotX(i)} y={LIST_Y} tone={tone} />
            {isLru && (
              <text className={styles.lruNote} x={slotX(i)} y={NOTE_Y} textAnchor="middle">
                next to evict
              </text>
            )}
          </g>
        );
      })}

      <text className={labStyles.svgText} x={20} y={SIDE_Y}>
        ← most recently used
      </text>
      <text className={labStyles.svgText} x={WIDTH - 20} y={SIDE_Y} textAnchor="end">
        least recently used →
      </text>

      {/* An arrow to a node outside the list crosses over the list, so it is drawn on top of it. */}
      {mapArrows(true)}

      {detached && (
        <g>
          <ListNodeBox node={detached} x={DETACHED_X} y={DETACHED_Y} tone={toneFor(step, result, detached.key) ?? 'focus'} />
          <text className={labStyles.svgText} x={DETACHED_X + NODE_W / 2 + 12} y={DETACHED_Y + 4}>
            {detachedCaption(step)}
          </text>
        </g>
      )}
    </SimCanvas>
  );
}

function Sentinel({ x, label }: { x: number; label: string }) {
  return (
    <g transform={`translate(${x - SENTINEL_W / 2} ${LIST_Y - NODE_H / 2})`}>
      <rect className={styles.sentinel} width={SENTINEL_W} height={NODE_H} rx={8} />
      <text className={styles.sentinelText} x={SENTINEL_W / 2} y={NODE_H / 2 + 4} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

function ListNodeBox({ node, x, y, tone }: { node: NodeView; x: number; y: number; tone: NodeTone }) {
  return (
    <g transform={`translate(${x - NODE_W / 2} ${y - NODE_H / 2})`}>
      <rect className={styles.node} data-tone={tone} width={NODE_W} height={NODE_H} rx={8} />
      <text className={styles.nodeKey} x={NODE_W / 2} y={20} textAnchor="middle">
        {node.key}
      </text>
      <text className={styles.nodeValue} x={NODE_W / 2} y={36} textAnchor="middle">
        {`value ${node.value}`}
      </text>
    </g>
  );
}

function describeStage(snapshot: Snapshot, capacity: number): string {
  const keys = snapshot.list.map((n) => `${n.key} = ${n.value}`);
  const order = keys.length === 0 ? 'The list is empty.' : `List from most to least recently used: ${keys.join(', ')}.`;
  return `An LRU cache holding ${snapshot.list.length} of ${capacity} keys. ${order}`;
}

/* ---------------- Step list ---------------- */

function StepList({ play }: { play: Playback | null }) {
  if (!play) {
    return (
      <div className={styles.steps}>
        <span className={styles.stepsTitle}>Pointer changes</span>
        <span className={styles.empty}>Run put or get to see each map lookup and pointer change it makes.</span>
      </div>
    );
  }
  const { result, step } = play;
  const mapOps = result.steps.filter((s) => s.kind === 'lookup-hit' || s.kind === 'lookup-miss' || s.kind === 'map-remove' || s.kind === 'map-put').length;
  return (
    <div className={styles.steps}>
      <div className={styles.stepsHead}>
        <span className={styles.stepsTitle}>{`What ${callLabel(result)} does`}</span>
        <span className={styles.stepsMeta}>{`${mapOps} map operation${mapOps === 1 ? '' : 's'} · ${result.pointerWrites} pointer writes`}</span>
      </div>
      <ol className={styles.stepList}>
        {result.steps.map((s, i) => (
          <li key={i} data-state={i < step ? 'done' : i === step ? 'current' : 'pending'} aria-current={i === step ? 'step' : undefined}>
            <span>{s.text}</span>
            <code className={styles.code}>{s.code}</code>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------------- Narration ---------------- */

function list(keys: readonly string[]): string {
  if (keys.length <= 1) return keys.join('');
  return `${keys.slice(0, -1).join(', ')} and ${keys[keys.length - 1]}`;
}

function describe(play: Playback | null, playing: boolean, current: Step | null, note: Note | null, cache: LruCache): { text: string; tone: StatTone } {
  if (note) {
    const { result, size } = note;
    if (result.evicted.length > 0) {
      const keys = result.evicted.map((e) => e.key);
      return {
        text: `Capacity is now ${result.to}. ${list(keys)} ${keys.length === 1 ? 'was' : 'were'} evicted to fit, starting from the node before tail (the least recently used).`,
        tone: 'warn',
      };
    }
    return { text: `Capacity is now ${result.to}. Nothing was evicted: the cache holds ${size} key${size === 1 ? '' : 's'}, which still fits.`, tone: 'neutral' };
  }
  if (!play) {
    return {
      text: 'Pick a key and run put or get. The map finds a key\'s node in one step, and the list keeps nodes in order of use: newest right after head, oldest right before tail.',
      tone: 'neutral',
    };
  }
  if (playing && current) return { text: current.text, tone: 'neutral' };

  const r = play.result;
  const k = r.key;
  if (r.op === 'get') {
    if (r.outcome === 'miss') {
      return {
        text: `get(${k}) found no ${k} in the map and returned -1, the common interview convention for a missing key (real libraries usually return null). A miss changes nothing.`,
        tone: 'warn',
      };
    }
    if (r.wasFront) {
      return {
        text: `get(${k}) returned ${r.returned}. ${k} was already the most recently used, so it was unlinked and put straight back after head: the order did not change.`,
        tone: 'ok',
      };
    }
    if (r.rescued) {
      return {
        text: `get(${k}) returned ${r.returned} and moved ${k} to the front. ${k} was next in line for eviction; now ${cache.lruKey()} is, so the next new key evicts ${cache.lruKey()} instead.`,
        tone: 'ok',
      };
    }
    return {
      text: `get(${k}) returned ${r.returned}. Reading counts as a use, so ${k} moved to the front with one map lookup and ${r.pointerWrites} pointer writes, however many keys are stored.`,
      tone: 'ok',
    };
  }

  if (r.outcome === 'update') {
    const what = `put(${k}, ${r.value}) found ${k} and changed its value from ${r.previousValue} to ${r.value}.`;
    return r.wasFront
      ? { text: `${what} ${k} was already first, so the order did not change and nothing was evicted.`, tone: 'neutral' }
      : { text: `${what} An update counts as a use, so ${k} moved to the front. Nothing was evicted, because the number of keys did not change.`, tone: 'neutral' };
  }

  if (r.evicted) {
    const e = r.evicted.key;
    if (r.saved) {
      return {
        text: `put(${k}, ${r.value}) evicted ${e}, not ${r.saved}: reading ${r.saved} moved it away from the tail end just in time. ${k} now sits right after head.`,
        tone: 'ok',
      };
    }
    return {
      text: `The cache was full, so put(${k}, ${r.value}) evicted ${e}, the node just before tail (the least recently used), and deleted ${e} from the map. Then it added ${k} right after head.`,
      tone: 'warn',
    };
  }
  const nowFull = r.sizeAfter === r.capacity;
  return {
    text: `put(${k}, ${r.value}) added a new node right after head. The cache holds ${r.sizeAfter} of ${r.capacity} keys${nowFull ? `, so it is full: the next new key evicts ${cache.lruKey()}` : ''}.`,
    tone: 'neutral',
  };
}
