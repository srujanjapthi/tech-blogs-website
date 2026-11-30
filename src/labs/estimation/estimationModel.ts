/**
 * Pure back-of-the-envelope estimation model. No React.
 *
 * Every number the lab shows comes from `estimate`, and every formula line
 * from `formulas`, so the arithmetic can be unit-tested.
 */

export const SECONDS_PER_DAY = 86_400;
export const DAYS_PER_YEAR = 365;
export const BITS_PER_BYTE = 8;

export interface EstimationInputs {
  /** Daily active users. */
  dau: number;
  /** Write actions (posts, uploads, messages) per user per day. */
  writesPerUser: number;
  /** Reads per write: 10 means a 10:1 read:write ratio. */
  readsPerWrite: number;
  /** Average size of one write, in bytes. Each read is assumed to return one item of the same size. */
  writeBytes: number;
  /** Peak traffic as a multiple of the daily average. */
  peakFactor: number;
  /** Number of copies of every byte stored. */
  replication: number;
  /** How many years of data are kept. */
  retentionYears: number;
  /** Requests per second one server can handle. */
  serverRps: number;
}

export interface EstimationResult {
  writesPerDay: number;
  readsPerDay: number;
  /** Average writes per second. */
  writeQps: number;
  /** Average reads per second. */
  readQps: number;
  /** Average requests per second (reads + writes). */
  totalQps: number;
  peakWriteQps: number;
  peakReadQps: number;
  /** Peak requests per second (reads + writes). */
  peakQps: number;
  /** New data per day, one copy, in bytes. */
  storagePerDay: number;
  /** New data per year, one copy, in bytes. */
  storagePerYear: number;
  /** Everything kept over the retention period, including replicas, in bytes. */
  totalStorage: number;
  /** Average incoming data, bytes per second. */
  ingressBytesPerSec: number;
  /** Average outgoing data, bytes per second. */
  egressBytesPerSec: number;
  peakIngressBytesPerSec: number;
  peakEgressBytesPerSec: number;
  /** Peak requests divided by per-server capacity, before rounding up. */
  serversExact: number;
  /** Servers needed to absorb peak traffic at 100% utilization (no headroom). */
  servers: number;
}

/* ---------- Input steps (sliders move through these) ---------- */

export const DAU_STEPS = [1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6, 2e6, 5e6, 1e7, 2e7, 5e7, 1e8, 2e8, 5e8, 1e9] as const;
export const WRITES_STEPS = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100] as const;
export const RATIO_STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000] as const;
export const SIZE_STEPS = [100, 200, 500, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6, 2e6, 5e6, 1e7] as const;
export const CAPACITY_STEPS = [100, 200, 500, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4] as const;
export const PEAK_OPTIONS = [1, 2, 3, 5, 10] as const;
export const REPLICATION_OPTIONS = [1, 2, 3] as const;
export const RETENTION_MIN = 1;
export const RETENTION_MAX = 10;

export const DEFAULT_INPUTS: EstimationInputs = {
  dau: 1e7,
  writesPerUser: 5,
  readsPerWrite: 10,
  writeBytes: 1e3,
  peakFactor: 3,
  replication: 3,
  retentionYears: 5,
  serverRps: 1e3,
};

/* ---------- Arithmetic ---------- */

export function estimate(i: EstimationInputs): EstimationResult {
  const writesPerDay = i.dau * i.writesPerUser;
  const readsPerDay = writesPerDay * i.readsPerWrite;
  const writeQps = writesPerDay / SECONDS_PER_DAY;
  const readQps = writeQps * i.readsPerWrite;
  const totalQps = writeQps + readQps;
  const peakQps = totalQps * i.peakFactor;
  const storagePerDay = writesPerDay * i.writeBytes;
  const storagePerYear = storagePerDay * DAYS_PER_YEAR;
  const totalStorage = storagePerYear * i.retentionYears * i.replication;
  const ingressBytesPerSec = writeQps * i.writeBytes;
  const egressBytesPerSec = readQps * i.writeBytes;
  const serversExact = peakQps / i.serverRps;
  return {
    writesPerDay,
    readsPerDay,
    writeQps,
    readQps,
    totalQps,
    peakWriteQps: writeQps * i.peakFactor,
    peakReadQps: readQps * i.peakFactor,
    peakQps,
    storagePerDay,
    storagePerYear,
    totalStorage,
    ingressBytesPerSec,
    egressBytesPerSec,
    peakIngressBytesPerSec: ingressBytesPerSec * i.peakFactor,
    peakEgressBytesPerSec: egressBytesPerSec * i.peakFactor,
    serversExact,
    servers: Math.max(1, Math.ceil(serversExact - 1e-9)),
  };
}

/* ---------- Formatting ---------- */

function stripZeros(s: string): string {
  return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
}

/** About three significant figures, without trailing zeros: 579, 57.9, 5.79, 0.012. */
export function roundSensibly(v: number): string {
  if (v === 0) return '0';
  if (v >= 100) return String(Math.round(v));
  if (v >= 10) return stripZeros(v.toFixed(1));
  if (v >= 1) return stripZeros(v.toFixed(2));
  return stripZeros(v.toPrecision(2));
}

type UnitTable = readonly (readonly [number, string])[];

function scaled(n: number, units: UnitTable): string {
  if (n < units[0]![0]) return `${roundSensibly(n)}${units[0]![1]}`;
  for (let k = units.length - 1; k >= 0; k--) {
    const [size, suffix] = units[k]!;
    if (n < size) continue;
    const text = roundSensibly(n / size);
    // 999.7 rounds to "1000": show it as 1 of the next unit instead.
    const next = units[k + 1];
    if (next && Number(text) >= next[0] / size) return `${roundSensibly(n / next[0])}${next[1]}`;
    return `${text}${suffix}`;
  }
  return roundSensibly(n);
}

const COUNT_UNITS: UnitTable = [
  [1, ''],
  [1e3, 'K'],
  [1e6, 'M'],
  [1e9, 'B'],
  [1e12, 'T'],
];

/** Decimal byte units (1 KB = 1,000 bytes), the usual convention for estimates. */
const BYTE_UNITS: UnitTable = [
  [1, ' B'],
  [1e3, ' KB'],
  [1e6, ' MB'],
  [1e9, ' GB'],
  [1e12, ' TB'],
  [1e15, ' PB'],
  [1e18, ' EB'],
  [1e21, ' ZB'],
];

const BIT_RATE_UNITS: UnitTable = [
  [1, ' bps'],
  [1e3, ' Kbps'],
  [1e6, ' Mbps'],
  [1e9, ' Gbps'],
  [1e12, ' Tbps'],
  [1e15, ' Pbps'],
];

/** 5787 -> "5.79K", 2e6 -> "2M". */
export function formatCount(n: number): string {
  return scaled(n, COUNT_UNITS);
}

/** 50e9 -> "50 GB". Decimal units. */
export function formatBytes(n: number): string {
  return scaled(n, BYTE_UNITS);
}

/** Bytes per second, e.g. "5.79 MB/s". */
export function formatByteRate(bytesPerSec: number): string {
  return `${formatBytes(bytesPerSec)}/s`;
}

/** Takes bytes per second and shows bits per second, e.g. "46.3 Mbps". */
export function formatBitRate(bytesPerSec: number): string {
  return scaled(bytesPerSec * BITS_PER_BYTE, BIT_RATE_UNITS);
}

/** Plain number with thousands separators, e.g. 86,400. */
export function formatPlain(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

/* ---------- Formula lines ---------- */

export type FormulaId = 'writes' | 'reads' | 'peak' | 'day' | 'year' | 'total' | 'ingress' | 'egress' | 'servers';

export interface Formula {
  id: FormulaId;
  label: string;
  /** The arithmetic with the actual numbers. */
  expression: string;
}

function plural(n: number, word: string): string {
  return n === 1 ? word : `${word}s`;
}

export function formulas(i: EstimationInputs, r: EstimationResult): Formula[] {
  const users = `${formatCount(i.dau)} users`;
  const writes = `${formatPlain(i.writesPerUser)} ${plural(i.writesPerUser, 'write')}`;
  const size = formatBytes(i.writeBytes);
  return [
    {
      id: 'writes',
      label: 'Average writes',
      expression: `${users} × ${writes} ÷ ${formatPlain(SECONDS_PER_DAY)} s ≈ ${formatCount(r.writeQps)} writes/s`,
    },
    {
      id: 'reads',
      label: 'Average reads',
      expression: `${formatCount(r.writeQps)} writes/s × ${formatPlain(i.readsPerWrite)} reads per write ≈ ${formatCount(r.readQps)} reads/s`,
    },
    {
      id: 'peak',
      label: 'Peak traffic',
      expression: `(${formatCount(r.writeQps)} + ${formatCount(r.readQps)}) req/s × ${i.peakFactor} peak factor ≈ ${formatCount(r.peakQps)} req/s`,
    },
    {
      id: 'day',
      label: 'Storage per day',
      expression: `${users} × ${writes} × ${size} ≈ ${formatBytes(r.storagePerDay)} per day`,
    },
    {
      id: 'year',
      label: 'Storage per year',
      expression: `${formatBytes(r.storagePerDay)}/day × ${DAYS_PER_YEAR} days ≈ ${formatBytes(r.storagePerYear)} per year`,
    },
    {
      id: 'total',
      label: 'Total stored',
      expression: `${formatBytes(r.storagePerYear)}/year × ${i.retentionYears} ${plural(i.retentionYears, 'year')} × ${i.replication} ${i.replication === 1 ? 'copy' : 'copies'} ≈ ${formatBytes(r.totalStorage)}`,
    },
    {
      id: 'ingress',
      label: 'Ingress (data in)',
      expression: `${formatCount(r.writeQps)} writes/s × ${size} ≈ ${formatByteRate(r.ingressBytesPerSec)} × 8 bits ≈ ${formatBitRate(r.ingressBytesPerSec)} average, ${formatBitRate(r.peakIngressBytesPerSec)} at peak`,
    },
    {
      id: 'egress',
      label: 'Egress (data out)',
      expression: `${formatCount(r.readQps)} reads/s × ${size} ≈ ${formatByteRate(r.egressBytesPerSec)} × 8 bits ≈ ${formatBitRate(r.egressBytesPerSec)} average, ${formatBitRate(r.peakEgressBytesPerSec)} at peak`,
    },
    {
      id: 'servers',
      label: 'Servers at peak',
      expression: `${formatCount(r.peakQps)} req/s ÷ ${formatCount(i.serverRps)} req/s per server ≈ ${roundSensibly(r.serversExact)} → ${formatPlain(r.servers)} ${plural(r.servers, 'server')}`,
    },
  ];
}

/* ---------- Narration ---------- */

export type Tone = 'neutral' | 'ok' | 'warn' | 'error';

/** Rough level at which a single database server is likely to become the write bottleneck. */
export const HIGH_WRITE_QPS = 10_000;
/** A common server network link speed, in bits per second. */
export const LINK_BITS_PER_SEC = 10e9;
export const PETABYTE = 1e15;

export function describe(i: EstimationInputs, r: EstimationResult): { text: string; tone: Tone } {
  const peak = formatCount(r.peakQps);
  const serverSentence =
    r.servers === 1
      ? `At peak this is about ${peak} requests per second, which one server at this capacity can absorb, though in practice you would run a second one in case the first fails.`
      : `At peak this is about ${peak} requests per second, so you need about ${formatPlain(r.servers)} servers just to keep up, before adding headroom for failures and spikes.`;

  const peakEgressBits = r.peakEgressBytesPerSec * BITS_PER_BYTE;
  let insight: string;
  let tone: Tone = r.servers === 1 ? 'ok' : r.servers > 100 ? 'warn' : 'neutral';

  if (peakEgressBits >= LINK_BITS_PER_SEC) {
    insight = `Peak egress of ${formatBitRate(r.peakEgressBytesPerSec)} is more than a single 10 Gbps network link can carry, so responses must be served from many machines, often through a CDN.`;
    tone = 'warn';
  } else if (r.peakWriteQps >= HIGH_WRITE_QPS) {
    insight = `Around ${formatCount(r.peakWriteQps)} writes per second at peak, a single database server is likely to become the bottleneck; designs at this scale usually split writes across several machines.`;
    tone = 'warn';
  } else if (r.totalStorage >= PETABYTE) {
    insight = `Keeping ${formatBytes(r.totalStorage)} means the data has to be spread across many machines, typically in a distributed or object store.`;
  } else if (i.readsPerWrite >= 10) {
    insight = `Reads outnumber writes ${formatPlain(i.readsPerWrite)} to 1, so caching and read-only copies of the data would take most of the load off the database.`;
  } else if (i.readsPerWrite <= 2) {
    insight = 'Reads and writes are close to balanced, so the write path (the database and its storage) deserves as much attention as the read path.';
  } else {
    insight = `Total storage of ${formatBytes(r.totalStorage)} over ${i.retentionYears} ${plural(i.retentionYears, 'year')} is the number to plan disks and costs around.`;
  }
  return { text: `${serverSentence} ${insight}`, tone };
}

/* ---------- Missions ---------- */

export type MissionId = 'fleet' | 'petabyte' | 'read-heavy' | 'bandwidth' | 'tiny';

export const MISSION_TEXT: Record<MissionId, string> = {
  fleet: 'Find a setting that needs more than 100 servers at peak.',
  petabyte: 'Reach 1 PB of total storage.',
  'read-heavy': 'Make reads at least 100× writes, then compare the read and write rates.',
  bandwidth: 'Push peak egress past 100 Gbps. Which inputs move it most?',
  tiny: 'Fit a service with at least 1M daily users on a single server.',
};

export function missionChecks(i: EstimationInputs, r: EstimationResult): Record<MissionId, boolean> {
  return {
    fleet: r.servers > 100,
    petabyte: r.totalStorage >= PETABYTE,
    'read-heavy': i.readsPerWrite >= 100,
    bandwidth: r.peakEgressBytesPerSec * BITS_PER_BYTE >= 100e9,
    tiny: i.dau >= 1e6 && r.servers === 1,
  };
}

/* ---------- Log scale for the visual ---------- */

/** Position of `value` between `min` and `max` on a log scale, clamped to 0..1. */
export function logPosition(value: number, min: number, max: number): number {
  if (value <= min) return 0;
  if (value >= max) return 1;
  return (Math.log10(value) - Math.log10(min)) / (Math.log10(max) - Math.log10(min));
}

/** How many servers each icon stands for, so at most `maxIcons` icons are drawn. */
export function serversPerIcon(servers: number, maxIcons: number): number {
  let per = 1;
  while (Math.ceil(servers / per) > maxIcons) per *= 10;
  return per;
}
