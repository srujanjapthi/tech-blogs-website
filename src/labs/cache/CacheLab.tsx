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
  createRandom,
  labStyles,
  lerp,
  useSimulationClock,
  type DotTone,
  type Mission,
  type StatTone,
} from '../kit';
import { CacheModel, zipfSampler, type CacheEntry, type EvictionPolicy } from './cacheModel';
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

const KEYS = ['user:1', 'user:2', 'user:3', 'user:4', 'user:5', 'user:6', 'user:7', 'user:8'] as const;
const HIT_MS = 1;
const MISS_MS = 50;
const WINDOW = 20;
const MAX_PENDING = 4;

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

/**
 * Cache-aside read path, exactly as taught in the caching lessons:
 * the app asks the cache; on a miss the cache only says "not found", and the
 * app itself reads the database and then writes the value into the cache.
 */
type Phase = 'to-cache' | 'to-app-hit' | 'to-app-miss' | 'to-db' | 'db-work' | 'db-to-app' | 'to-cache-store';

const PHASE_MS: Record<Phase, number> = {
  'to-cache': 420,
  'to-app-hit': 420,
  'to-app-miss': 420,
  'to-db': 520,
  'db-work': 380,
  'db-to-app': 520,
  'to-cache-store': 420,
};

interface Flight {
  key: string;
  phase: Phase;
  elapsed: number;
}

interface LastEvent {
  key: string;
  hit: boolean;
  evicted: string | null;
}

type MissionId = 'hit' | 'evict' | 'hit-rate' | 'small';

const MISSION_TEXT: Record<MissionId, string> = {
  hit: 'Request the same user twice to get a cache hit.',
  evict: 'Fill every slot, then request a new user to force an eviction.',
  'hit-rate': 'Turn on realistic traffic and tune the cache to reach a 60%+ hit rate.',
  small: 'Under realistic traffic, shrink the cache to 2 slots. What happens to the hit rate?',
};

export default function CacheLab() {
  const [policy, setPolicy] = useState<EvictionPolicy>('lru');
  const [capacity, setCapacity] = useState(3);
  const modelRef = useRef<CacheModel>(null);
  if (!modelRef.current) modelRef.current = new CacheModel(3, 'lru');
  const model = modelRef.current;

  const [auto, setAuto] = useState(false);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [pending, setPending] = useState<string[]>([]);
  const [recent, setRecent] = useState<boolean[]>([]);
  const [totals, setTotals] = useState({ requests: 0, dbReads: 0 });
  const [last, setLast] = useState<LastEvent | null>(null);
  const [flash, setFlash] = useState<{ key: string; tone: 'ok' | 'accent' } | null>(null);
  const [done, setDone] = useState<ReadonlySet<MissionId>>(new Set());
  const smallSince = useRef<number | null>(null);

  const randomRef = useRef(createRandom(11));
  const sampleRef = useRef(zipfSampler(KEYS, () => randomRef.current()));
  const idleRef = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.2);
  const reducedMotion = usePrefersReducedMotion();
  const speed = auto ? 2.6 : 1;

  const complete = (id: MissionId) => setDone((prev) => (prev.has(id) ? prev : new Set([...prev, id])));

  const finish = (key: string, hit: boolean, evicted: string | null) => {
    const nextRecent = [...recent, hit].slice(-WINDOW);
    setRecent(nextRecent);
    setTotals((t) => ({ requests: t.requests + 1, dbReads: t.dbReads + (hit ? 0 : 1) }));
    setLast({ key, hit, evicted });
    if (hit) complete('hit');
    if (evicted) complete('evict');
    const rate = hitRate(nextRecent);
    if (auto && nextRecent.length >= WINDOW && (rate ?? 0) >= 0.6) complete('hit-rate');
    if (auto && capacity === 2) {
      smallSince.current = (smallSince.current ?? 0) + 1;
      if (smallSince.current >= 12) complete('small');
    } else {
      smallSince.current = null;
    }
  };

  /** Moves the in-flight request through its phases; applies cache changes at the right moment. */
  const advance = (f: Flight): Flight | null => {
    switch (f.phase) {
      case 'to-cache': {
        if (model.has(f.key)) {
          model.access(f.key);
          setFlash({ key: f.key, tone: 'ok' });
          return { ...f, phase: 'to-app-hit', elapsed: 0 };
        }
        return { ...f, phase: 'to-app-miss', elapsed: 0 };
      }
      case 'to-app-hit':
        finish(f.key, true, null);
        return null;
      case 'to-app-miss':
        return { ...f, phase: 'to-db', elapsed: 0 };
      case 'to-db':
        return { ...f, phase: 'db-work', elapsed: 0 };
      case 'db-work':
        return { ...f, phase: 'db-to-app', elapsed: 0 };
      case 'db-to-app':
        return { ...f, phase: 'to-cache-store', elapsed: 0 };
      case 'to-cache-store': {
        // The app stores the value; this is when a full cache must evict.
        const { evicted } = model.access(f.key);
        setFlash({ key: f.key, tone: 'accent' });
        finish(f.key, false, evicted?.key ?? null);
        return null;
      }
    }
  };

  /** With reduced motion, resolve a request instantly instead of animating it. */
  const resolveInstantly = (key: string) => {
    const hit = model.has(key);
    const { evicted } = model.access(key);
    setFlash({ key, tone: hit ? 'ok' : 'accent' });
    finish(key, hit, evicted?.key ?? null);
  };

  const request = (key: string) => {
    if (reducedMotion) {
      resolveInstantly(key);
      return;
    }
    if (!flight) setFlight({ key, phase: 'to-cache', elapsed: 0 });
    else setPending((p) => (p.length >= MAX_PENDING ? p : [...p, key]));
  };

  useSimulationClock((dt) => {
    if (flight) {
      let f: Flight | null = { ...flight, elapsed: flight.elapsed + dt * speed };
      while (f && f.elapsed >= PHASE_MS[f.phase]) {
        const overflow = f.elapsed - PHASE_MS[f.phase];
        f = advance(f);
        if (f) f.elapsed = overflow;
      }
      if (f) {
        setFlight(f);
        return;
      }
      setFlight(null);
      idleRef.current = 0;
    }
    if (pending.length > 0) {
      const [next, ...rest] = pending;
      setPending(rest);
      setFlight({ key: next!, phase: 'to-cache', elapsed: 0 });
      return;
    }
    if (auto) {
      idleRef.current += dt;
      if (idleRef.current > 120) {
        idleRef.current = 0;
        const key = sampleRef.current();
        if (reducedMotion) resolveInstantly(key);
        else setFlight({ key, phase: 'to-cache', elapsed: 0 });
      }
    }
  }, inView);

  const changeCapacity = (value: number) => {
    model.resize(value);
    setCapacity(value);
    smallSince.current = null;
  };

  const changePolicy = (value: EvictionPolicy) => {
    model.policy = value;
    setPolicy(value);
  };

  const reset = () => {
    modelRef.current = new CacheModel(3, 'lru');
    randomRef.current = createRandom(11);
    sampleRef.current = zipfSampler(KEYS, () => randomRef.current());
    setPolicy('lru');
    setCapacity(3);
    setAuto(false);
    setFlight(null);
    setPending([]);
    setRecent([]);
    setTotals({ requests: 0, dbReads: 0 });
    setLast(null);
    setFlash(null);
    setDone(new Set());
    smallSince.current = null;
  };

  const ordered = orderForPolicy(model.entries, policy);
  const victim = model.entries.length >= capacity ? model.victim() : null;
  const rate = hitRate(recent);
  const avgLatency = recent.length ? recent.reduce((sum, hit) => sum + (hit ? HIT_MS : HIT_MS + MISS_MS), 0) / recent.length : null;
  const dbBusy = flight?.phase === 'to-db' || flight?.phase === 'db-work' || flight?.phase === 'db-to-app';

  const stage = (
    <SimCanvas width={WIDTH} height={HEIGHT} label="An app reading users through a cache that sits in front of a database">
      <SimLine x1={APP_X + NODE_HALF + 6} y1={ROW_Y} x2={CACHE_X - NODE_HALF - 6} y2={ROW_Y} active={Boolean(flight)} />
      {/* Cache-aside: the app talks to the database directly; the cache never does. */}
      <path className={labStyles.simLine} data-active={dbBusy} d={APP_DB_PATH} fill="none" strokeDasharray={dbBusy ? undefined : '5 5'} />
      <SimNode x={APP_X} y={ROW_Y} kind="server" label="App server" sublabel="needs user data" />
      <SimNode x={CACHE_X} y={ROW_Y} kind="cache" label="Cache" sublabel={`memory · ~${HIT_MS} ms`} tone={flight?.phase === 'to-app-hit' ? 'ok' : 'neutral'} />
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
        <text className={labStyles.svgMono} x={WIDTH / 2} y={ROW_Y + 52} textAnchor="middle">
          GET {flight.key}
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
            <button key={key} type="button" className={styles.key} data-cached={model.has(key)} onClick={() => request(key)}>
              {key}
            </button>
          ))}
        </div>
      </div>
      <Slider label="Cache size" value={capacity} min={2} max={6} format={(v) => `${v} slots`} onChange={changeCapacity} />
      <Segmented label="Eviction policy" value={policy} options={POLICIES} onChange={changePolicy} />
      <Toggle label="Realistic traffic" hint="A few users are far more popular than the rest, like real apps." checked={auto} onChange={setAuto} />
    </>
  );

  const narration = describe(last, policy);

  const readout = (
    <>
      <StatRow>
        <Stat label="Requests" value={String(totals.requests)} />
        <Stat label="Hit rate" value={rate === null ? '—' : `${Math.round(rate * 100)}%`} tone={rateTone(rate)} hint={`last ${WINDOW} requests`} />
        <Stat label="Avg latency" value={avgLatency === null ? '—' : `${avgLatency.toFixed(1)} ms`} />
        <Stat label="Database reads" value={String(totals.dbReads)} hint="load the cache saved" />
      </StatRow>
      <Narration tone={narration.tone}>{narration.text}</Narration>
      <Missions missions={(Object.keys(MISSION_TEXT) as MissionId[]).map<Mission>((id) => ({ id, text: MISSION_TEXT[id], done: done.has(id) }))} />
    </>
  );

  return (
    <div ref={rootRef}>
      <LabFrame
        title="Cache Simulator"
        goal="Request users and watch the cache decide: serve from memory (hit) or fetch from the database (miss). When it fills up, something has to go."
        stage={stage}
        controls={controls}
        readout={readout}
        onReset={reset}
      />
    </div>
  );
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
      return onRow(cacheLeft, appEdge, 'error');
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

function hitRate(recent: readonly boolean[]): number | null {
  if (recent.length === 0) return null;
  return recent.filter(Boolean).length / recent.length;
}

function rateTone(rate: number | null): StatTone {
  if (rate === null) return 'neutral';
  return rate >= 0.6 ? 'ok' : rate >= 0.35 ? 'warn' : 'error';
}

function describe(last: LastEvent | null, policy: EvictionPolicy): { text: string; tone: StatTone } {
  if (!last) return { text: 'Click a user on the right to send the first request. The cache starts empty, so expect a miss.', tone: 'neutral' };
  if (last.hit) {
    return { text: `Hit. ${last.key} was already in the cache, so it was served from memory in about ${HIT_MS} ms and the database was never touched.`, tone: 'ok' };
  }
  const base = `Miss. ${last.key} wasn't cached, so the app read it from the database (~${MISS_MS} ms) and kept a copy for next time.`;
  if (last.evicted) return { text: `${base} The cache was full, so ${last.evicted} was evicted: ${POLICY_REASON[policy]}.`, tone: 'warn' };
  return { text: base, tone: 'warn' };
}

