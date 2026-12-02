import { useRef, useState } from 'react';
import { useInView, usePrefersReducedMotion } from '@/lib/hooks';
import {
  LabFrame,
  Missions,
  Narration,
  Segmented,
  SimCanvas,
  SimDot,
  SimLine,
  SimNode,
  Slider,
  Stat,
  StatRow,
  Toggle,
  labStyles,
  lerp,
  useSimulationClock,
  type DotTone,
  type Mission,
  type StatTone,
} from '../kit';
import {
  CacheSession,
  HIT_MS,
  KEYS,
  MAX_CAPACITY,
  MIN_CAPACITY,
  MISS_MS,
  MISSION_TEXT,
  PHASE_MS,
  WINDOW,
  type CacheEntry,
  type CacheEvent,
  type EvictionPolicy,
  type Flight,
  type MissionId,
} from './cacheModel';
import styles from './CacheLab.module.css';

const WIDTH = 640;
const HEIGHT = 300;
const ROW_Y = 92;
const APP_X = 96;
const CACHE_X = 320;
const DB_X = 544;
const NODE_HALF = 66;
const SLOT_W = 72;
const SLOT_H = 46;
const SLOT_GAP = 8;
const SLOT_Y = 196;

const POLICIES = [
  { value: 'lru', label: 'LRU' },
  { value: 'lfu', label: 'LFU' },
  { value: 'fifo', label: 'FIFO' },
] as const satisfies readonly { value: EvictionPolicy; label: string }[];

const POLICY_REASON: Record<EvictionPolicy, string> = {
  lru: 'it was the least recently used',
  lfu: 'it was the least frequently used',
  fifo: 'it was the oldest entry',
};

const MISSION_IDS = Object.keys(MISSION_TEXT) as MissionId[];

export default function CacheLab() {
  const sessionRef = useRef<CacheSession>(null);
  if (!sessionRef.current) sessionRef.current = new CacheSession();
  const session = sessionRef.current;
  const model = session.model;

  const [, setFrame] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.2);
  const reducedMotion = usePrefersReducedMotion();

  const rerender = () => setFrame((f) => (f + 1) % 1_000_000);
  const act = (fn: () => void) => {
    fn();
    rerender();
  };

  useSimulationClock((dt) => {
    if (session.flight === null && session.pending.length === 0 && !session.auto) return;
    session.advance(dt, reducedMotion);
    rerender();
  }, inView);

  const reset = () => {
    sessionRef.current = new CacheSession();
    rerender();
  };

  const { flight, flash } = session;
  const capacity = model.capacity;
  const policy = model.policy;
  const ordered = orderForPolicy(model.entries, policy);
  const victim = model.entries.length >= capacity ? model.victim() : null;
  const rate = session.hitRate;
  const avgLatency = session.avgLatencyMs;
  const dbBusy = flight?.phase === 'to-db' || flight?.phase === 'db-work' || flight?.phase === 'db-to-app';

  const stage = (
    <SimCanvas width={WIDTH} height={HEIGHT} label="An app reading users through a cache that sits in front of a database">
      <SimLine x1={APP_X + NODE_HALF + 6} y1={ROW_Y} x2={CACHE_X - NODE_HALF - 6} y2={ROW_Y} active={Boolean(flight) && !dbBusy} />
      {/* Cache-aside: the app talks to the database directly; the cache never does. */}
      <path className={labStyles.simLine} data-active={dbBusy} d={APP_DB_PATH} fill="none" strokeDasharray={dbBusy ? undefined : '5 5'} />
      <SimNode x={APP_X} y={ROW_Y} kind="server" label="App server" sublabel="needs user data" />
      <SimNode x={CACHE_X} y={ROW_Y} kind="cache" label="Cache" sublabel={`memory · ~${HIT_MS} ms`} tone={flight?.phase === 'to-app-hit' ? 'ok' : flight?.phase === 'to-app-miss' ? 'warn' : 'neutral'} />
      <SimNode x={DB_X} y={ROW_Y} kind="database" label="Database" sublabel={`disk · ~${MISS_MS} ms`} tone={flight?.phase === 'db-work' ? 'busy' : 'neutral'} />

      <text className={labStyles.svgText} x={CACHE_X} y={SLOT_Y - 26} textAnchor="middle">
        Cache slots ({model.entries.length}/{capacity}) · {policyOrderHint(policy)}
      </text>
      {Array.from({ length: capacity }, (_, i) => (
        <rect key={`empty-${i}`} className={labStyles.svgSlot} data-tone="empty" x={slotX(i, capacity)} y={SLOT_Y} width={SLOT_W} height={SLOT_H} rx={8} />
      ))}
      {ordered.map((entry, i) => (
        <g key={entry.key} className={styles.slot} style={{ transform: `translate(${slotX(i, capacity)}px, ${SLOT_Y}px)` }}>
          <rect className={labStyles.svgSlot} data-tone={flash?.key === entry.key ? flash.tone : victim?.key === entry.key ? 'warn' : undefined} width={SLOT_W} height={SLOT_H} rx={8} />
          <text className={labStyles.svgTextStrong} x={SLOT_W / 2} y={20} textAnchor="middle">
            {entry.key}
          </text>
          <text className={labStyles.svgMono} x={SLOT_W / 2} y={36} textAnchor="middle">
            {slotMeta(entry, policy, model.now)}
          </text>
          {victim?.key === entry.key && (
            <text className={labStyles.svgText} x={SLOT_W / 2} y={SLOT_H + 15} textAnchor="middle">
              next out
            </text>
          )}
        </g>
      ))}

      {flight && <FlightDot flight={flight} />}
      {flight && (
        <text className={labStyles.svgMono} x={flightCaptionX(flight)} y={ROW_Y + 50} textAnchor="middle">
          {flightCaption(flight)}
        </text>
      )}
      {session.pending.length > 0 && (
        <text className={labStyles.svgText} x={APP_X} y={ROW_Y + 50} textAnchor="middle">
          {session.pending.length} more queued
        </text>
      )}
    </SimCanvas>
  );

  const controls = (
    <>
      <div className={styles.keys}>
        <span className={labStyles.controlLabel}>Request a user</span>
        <div className={styles.keyGrid}>
          {KEYS.map((key) => (
            <button
              key={key}
              type="button"
              className={styles.key}
              data-cached={model.has(key)}
              aria-label={`Request ${key}${model.has(key) ? ', cached' : ''}`}
              onClick={() => act(() => session.request(key, reducedMotion))}
            >
              {key}
            </button>
          ))}
        </div>
        <span className={styles.keyHint}>Green means it is in the cache.</span>
      </div>
      <Slider label="Cache size" value={capacity} min={MIN_CAPACITY} max={MAX_CAPACITY} format={(v) => `${v} slots`} onChange={(v) => act(() => session.setCapacity(v))} />
      <Segmented label="Eviction policy" value={policy} options={POLICIES} onChange={(p) => act(() => session.setPolicy(p))} />
      <Toggle
        label="Realistic traffic"
        hint="A few users are far more popular than the rest, like real apps."
        checked={session.auto}
        onChange={(on) => act(() => session.setAuto(on))}
      />
    </>
  );

  // While a clicked request is on screen, describe that request, not the previous one. (Under
  // realistic traffic requests follow each other quickly, so the last finished one is described.)
  const narration = flight && !session.auto ? describeFlight(flight, model.has(flight.key)) : describe(session.last, policy);

  const readout = (
    <>
      <StatRow>
        <Stat label="Requests" value={String(session.requests)} />
        <Stat label="Hit rate" value={rate === null ? '—' : `${Math.round(rate * 100)}%`} tone={rateTone(rate)} hint={`last ${WINDOW} requests`} />
        <Stat label="Avg latency" value={avgLatency === null ? '—' : `${avgLatency.toFixed(1)} ms`} hint={`last ${WINDOW} requests`} />
        <Stat label="Database reads" value={String(session.dbReads)} hint={`${session.requests - session.dbReads} answered by the cache`} />
      </StatRow>
      <Missions missions={MISSION_IDS.map<Mission>((id) => ({ id, text: MISSION_TEXT[id], done: session.missions.has(id) }))} />
    </>
  );

  return (
    <div ref={rootRef}>
      <LabFrame
        title="Cache Simulator"
        goal="Request users and watch the cache decide: serve from memory (hit) or fetch from the database (miss). When it fills up, something has to go."
        stage={stage}
        stageAnchor="center"
        controls={controls}
        narration={<Narration tone={narration.tone}>{narration.text}</Narration>}
        readout={readout}
        onReset={reset}
      />
    </div>
  );
}

/** What the request on screen is doing, in a few words. */
function flightCaption(f: Flight): string {
  switch (f.phase) {
    case 'to-cache':
      return `GET ${f.key}`;
    case 'to-app-hit':
      return `hit: value for ${f.key}`;
    case 'to-app-miss':
      return '(nil): a miss';
    case 'to-db':
      return `SELECT ${f.key}`;
    case 'db-work':
      return 'database looks up the row';
    case 'db-to-app':
      return '1 row';
    case 'to-cache-store':
      return `SET ${f.key}`;
  }
}

/** Keep the caption under the part of the diagram the request is in. */
function flightCaptionX(f: Flight): number {
  const dbLeg = f.phase === 'to-db' || f.phase === 'db-work' || f.phase === 'db-to-app';
  return dbLeg ? DB_X - 40 : (APP_X + CACHE_X) / 2 + 20;
}

/** Arc from the app over the cache to the database, so the direct app-database call is visible. */
const ARC_START = { x: APP_X + 40, y: ROW_Y - 28 };
const ARC_END = { x: DB_X - 40, y: ROW_Y - 28 };
const ARC_CONTROL = { x: CACHE_X, y: ROW_Y - 116 };
const APP_DB_PATH = `M ${ARC_START.x} ${ARC_START.y} Q ${ARC_CONTROL.x} ${ARC_CONTROL.y} ${ARC_END.x} ${ARC_END.y}`;

function arcPoint(t: number): { x: number; y: number } {
  const u = 1 - t;
  return {
    x: u * u * ARC_START.x + 2 * u * t * ARC_CONTROL.x + t * t * ARC_END.x,
    y: u * u * ARC_START.y + 2 * u * t * ARC_CONTROL.y + t * t * ARC_END.y,
  };
}

function FlightDot({ flight }: { flight: Flight }) {
  const t = Math.min(1, flight.elapsed / PHASE_MS[flight.phase]);
  const appEdge = APP_X + NODE_HALF + 6;
  const cacheLeft = CACHE_X - NODE_HALF - 6;
  const onRow = (from: number, to: number, tone: DotTone) => <SimDot x={lerp(from, to, t)} y={ROW_Y} tone={tone} r={6} />;
  switch (flight.phase) {
    case 'to-cache':
      return onRow(appEdge, cacheLeft, 'request');
    case 'to-app-hit':
      return onRow(cacheLeft, appEdge, 'response');
    case 'to-app-miss':
      return onRow(cacheLeft, appEdge, 'data');
    case 'to-cache-store':
      return onRow(appEdge, cacheLeft, 'data');
    case 'to-db': {
      const p = arcPoint(t);
      return <SimDot x={p.x} y={p.y} tone="request" r={6} />;
    }
    case 'db-work':
      return <SimDot x={ARC_END.x} y={ARC_END.y} tone="request" r={6} />;
    case 'db-to-app': {
      const p = arcPoint(1 - t);
      return <SimDot x={p.x} y={p.y} tone="data" r={6} />;
    }
  }
}

function slotX(index: number, capacity: number): number {
  const total = capacity * SLOT_W + (capacity - 1) * SLOT_GAP;
  return CACHE_X - total / 2 + index * (SLOT_W + SLOT_GAP);
}

/** Order slots so the next victim is always on the right. */
function orderForPolicy(entries: readonly CacheEntry[], policy: EvictionPolicy): CacheEntry[] {
  const copy = [...entries];
  if (policy === 'lru') return copy.sort((a, b) => b.lastUsed - a.lastUsed);
  if (policy === 'fifo') return copy.sort((a, b) => b.insertedAt - a.insertedAt);
  return copy.sort((a, b) => b.uses - a.uses || b.lastUsed - a.lastUsed);
}

function policyOrderHint(policy: EvictionPolicy): string {
  if (policy === 'lru') return 'most recently used on the left';
  if (policy === 'fifo') return 'newest on the left';
  return 'most used on the left';
}

function slotMeta(entry: CacheEntry, policy: EvictionPolicy, now: number): string {
  if (policy === 'lfu') return `used ${entry.uses}×`;
  const ago = now - (policy === 'lru' ? entry.lastUsed : entry.insertedAt);
  if (ago === 0) return policy === 'lru' ? 'just used' : 'just added';
  return `${ago} req ago`;
}

function rateTone(rate: number | null): StatTone {
  if (rate === null) return 'neutral';
  return rate >= 0.6 ? 'ok' : rate >= 0.35 ? 'warn' : 'error';
}

/** The request that is on its way, in the present tense, so it stays true for its whole trip. */
function describeFlight(f: Flight, cached: boolean): { text: string; tone: StatTone } {
  // `cached` is checked before the cache answers; once the answer is on its way back, the phase says it.
  const hit = f.phase === 'to-app-hit' || (f.phase === 'to-cache' && cached);
  if (hit) {
    return { text: `The app asks the cache for ${f.key}. It is there (a hit), so the value comes back from memory in about ${HIT_MS} ms.`, tone: 'ok' };
  }
  return {
    text: `The app asks the cache for ${f.key}. It is not there (a miss), so the app reads it from the database (~${MISS_MS} ms) and then stores a copy in the cache.`,
    tone: 'warn',
  };
}

function describe(last: CacheEvent | null, policy: EvictionPolicy): { text: string; tone: StatTone } {
  if (!last) return { text: 'Click a user to send the first request. The cache starts empty, so expect a miss.', tone: 'neutral' };
  if (last.kind === 'resize') {
    const n = last.evicted.length;
    return {
      text: `The cache now has ${last.capacity} slots, so ${last.evicted.join(' and ')} ${n === 1 ? 'was' : 'were'} evicted to make room. The ${policy.toUpperCase()} policy picked ${n === 1 ? 'it' : 'them'}.`,
      tone: 'warn',
    };
  }
  if (last.hit) {
    return { text: `Hit. ${last.key} was already in the cache, so it was served from memory in about ${HIT_MS} ms and the database was never touched.`, tone: 'ok' };
  }
  const base = `Miss. ${last.key} was not cached, so the app read it from the database (~${MISS_MS} ms) and then stored a copy in the cache for next time.`;
  if (last.evicted) return { text: `${base} The cache was full, so ${last.evicted} was evicted: ${POLICY_REASON[policy]}.`, tone: 'warn' };
  return { text: base, tone: 'warn' };
}
