import { describe, expect, it } from 'vitest';
import {
  CAPACITY_STEPS,
  DAU_STEPS,
  DEFAULT_INPUTS,
  PEAK_OPTIONS,
  RATIO_STEPS,
  REPLICATION_OPTIONS,
  RETENTION_MAX,
  RETENTION_MIN,
  SIZE_STEPS,
  WRITES_STEPS,
  describe as narrate,
  estimate,
  formatBitRate,
  formatBytes,
  formatCount,
  formulas,
  logPosition,
  missionChecks,
  roundSensibly,
  serversPerIcon,
  type EstimationInputs,
  type MissionId,
} from './estimationModel';

const close = (actual: number, expected: number, tolerance = 1e-9) =>
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(Math.abs(expected) * tolerance);

describe('estimate', () => {
  it('computes the default scenario correctly', () => {
    const r = estimate(DEFAULT_INPUTS);
    // 10M users × 5 writes = 50M writes/day
    expect(r.writesPerDay).toBe(5e7);
    close(r.writeQps, 5e7 / 86_400); // ≈ 578.7
    close(r.readQps, (5e7 / 86_400) * 10); // ≈ 5,787
    close(r.peakQps, (5e7 / 86_400) * 11 * 3); // ≈ 19,097
    expect(r.storagePerDay).toBe(5e10); // 50 GB
    expect(r.storagePerYear).toBe(5e10 * 365); // 18.25 TB
    expect(r.totalStorage).toBe(5e10 * 365 * 5 * 3); // 273.75 TB
    close(r.ingressBytesPerSec, (5e7 / 86_400) * 1e3); // ≈ 579 KB/s
    close(r.egressBytesPerSec, (5e7 / 86_400) * 10 * 1e3); // ≈ 5.79 MB/s
    expect(r.servers).toBe(20); // 19.1 rounded up
  });

  it('rounds servers up and never returns zero', () => {
    const tiny = estimate({ ...DEFAULT_INPUTS, dau: 1e4, writesPerUser: 0.1, readsPerWrite: 1, peakFactor: 1, serverRps: 5e4 });
    expect(tiny.servers).toBe(1);
    // Exactly 2.0 servers must not become 3 through floating point noise.
    const exact = estimate({ ...DEFAULT_INPUTS, dau: 86_400, writesPerUser: 1, readsPerWrite: 1, peakFactor: 1, serverRps: 1 });
    expect(exact.peakQps).toBeCloseTo(2, 9);
    expect(exact.servers).toBe(2);
  });

  it('scales linearly with users', () => {
    const a = estimate(DEFAULT_INPUTS);
    const b = estimate({ ...DEFAULT_INPUTS, dau: DEFAULT_INPUTS.dau * 10 });
    close(b.peakQps, a.peakQps * 10);
    close(b.totalStorage, a.totalStorage * 10);
  });
});

describe('formatting', () => {
  it('rounds to about three significant figures', () => {
    expect(roundSensibly(578.7)).toBe('579');
    expect(roundSensibly(57.87)).toBe('57.9');
    expect(roundSensibly(5.787)).toBe('5.79');
    expect(roundSensibly(2)).toBe('2');
    expect(roundSensibly(0.01157)).toBe('0.012');
  });

  it('formats counts with K, M, B', () => {
    expect(formatCount(1e7)).toBe('10M');
    expect(formatCount(578.7)).toBe('579');
    expect(formatCount(5787)).toBe('5.79K');
    expect(formatCount(19_097)).toBe('19.1K');
    expect(formatCount(1e9)).toBe('1B');
    expect(formatCount(999.7)).toBe('1K');
    expect(formatCount(0.5)).toBe('0.5');
  });

  it('formats bytes with decimal units', () => {
    expect(formatBytes(1e3)).toBe('1 KB');
    expect(formatBytes(5e10)).toBe('50 GB');
    expect(formatBytes(1.825e13)).toBe('18.3 TB');
    expect(formatBytes(2.7375e14)).toBe('274 TB');
    expect(formatBytes(1e15)).toBe('1 PB');
    expect(formatBytes(100)).toBe('100 B');
  });

  it('converts bytes per second to bits per second', () => {
    expect(formatBitRate(1.25e8)).toBe('1 Gbps'); // 125 MB/s × 8
    expect(formatBitRate(5787)).toBe('46.3 Kbps');
    expect(formatBitRate(5.787e6)).toBe('46.3 Mbps');
  });
});

describe('formulas', () => {
  it('shows the arithmetic with real numbers', () => {
    const lines = formulas(DEFAULT_INPUTS, estimate(DEFAULT_INPUTS));
    const byId = Object.fromEntries(lines.map((l) => [l.id, l.expression]));
    expect(byId.writes).toBe('10M users × 5 writes ÷ 86,400 s ≈ 579 writes/s');
    expect(byId.reads).toBe('579 writes/s × 10 reads per write ≈ 5.79K reads/s');
    expect(byId.peak).toBe('(579 + 5.79K) req/s × 3 peak factor ≈ 19.1K req/s');
    expect(byId.day).toBe('10M users × 5 writes × 1 KB ≈ 50 GB per day');
    expect(byId.year).toBe('50 GB/day × 365 days ≈ 18.3 TB per year');
    expect(byId.total).toBe('18.3 TB/year × 5 years × 3 copies ≈ 274 TB');
    expect(byId.ingress).toBe('579 writes/s × 1 KB ≈ 579 KB/s × 8 bits ≈ 4.63 Mbps average, 13.9 Mbps at peak');
    expect(byId.egress).toBe('5.79K reads/s × 1 KB ≈ 5.79 MB/s × 8 bits ≈ 46.3 Mbps average, 139 Mbps at peak');
    expect(byId.servers).toBe('19.1K req/s ÷ 1K req/s per server ≈ 19.1 → 20 servers');
  });

  it('uses singular words where needed', () => {
    const i: EstimationInputs = { ...DEFAULT_INPUTS, writesPerUser: 1, retentionYears: 1, replication: 1, dau: 1e4, serverRps: 5e4 };
    const byId = Object.fromEntries(formulas(i, estimate(i)).map((l) => [l.id, l.expression]));
    expect(byId.writes).toContain('× 1 write ÷');
    expect(byId.total).toContain('× 1 year × 1 copy ≈');
    expect(byId.servers).toMatch(/→ 1 server$/);
  });
});

describe('narration', () => {
  it('praises a one-server setup and warns about huge egress', () => {
    const small = { ...DEFAULT_INPUTS, dau: 1e6, writesPerUser: 1 };
    expect(narrate(small, estimate(small)).tone).toBe('ok');
    const big = { ...DEFAULT_INPUTS, dau: 1e8, writeBytes: 1e5, readsPerWrite: 100 };
    const text = narrate(big, estimate(big));
    expect(text.tone).toBe('warn');
    expect(text.text).toContain('10 Gbps');
  });
});

describe('missions are achievable with the available controls', () => {
  const inRange = (i: EstimationInputs) => {
    expect(DAU_STEPS).toContain(i.dau);
    expect(WRITES_STEPS).toContain(i.writesPerUser);
    expect(RATIO_STEPS).toContain(i.readsPerWrite);
    expect(SIZE_STEPS).toContain(i.writeBytes);
    expect(PEAK_OPTIONS).toContain(i.peakFactor);
    expect(REPLICATION_OPTIONS).toContain(i.replication);
    expect(CAPACITY_STEPS).toContain(i.serverRps);
    expect(i.retentionYears).toBeGreaterThanOrEqual(RETENTION_MIN);
    expect(i.retentionYears).toBeLessThanOrEqual(RETENTION_MAX);
  };

  it('none are complete at the defaults', () => {
    inRange(DEFAULT_INPUTS);
    const checks = missionChecks(DEFAULT_INPUTS, estimate(DEFAULT_INPUTS));
    expect(Object.values(checks).some(Boolean)).toBe(false);
  });

  const cases: [MissionId, EstimationInputs][] = [
    ['fleet', { ...DEFAULT_INPUTS, dau: 1e8 }],
    ['petabyte', { ...DEFAULT_INPUTS, dau: 5e7 }],
    ['read-heavy', { ...DEFAULT_INPUTS, readsPerWrite: 100 }],
    ['bandwidth', { ...DEFAULT_INPUTS, dau: 1e8, writeBytes: 1e5, readsPerWrite: 100 }],
    ['tiny', { ...DEFAULT_INPUTS, dau: 1e6, writesPerUser: 1 }],
  ];

  it.each(cases)('%s', (id, inputs) => {
    inRange(inputs);
    expect(missionChecks(inputs, estimate(inputs))[id]).toBe(true);
  });
});

describe('visual helpers', () => {
  it('places values on a clamped log scale', () => {
    expect(logPosition(10, 1, 1000)).toBeCloseTo(1 / 3);
    expect(logPosition(0.5, 1, 1000)).toBe(0);
    expect(logPosition(1e6, 1, 1000)).toBe(1);
  });

  it('scales server icons so at most the maximum are drawn', () => {
    expect(serversPerIcon(20, 80)).toBe(1);
    expect(serversPerIcon(80, 80)).toBe(1);
    expect(serversPerIcon(81, 80)).toBe(10);
    expect(serversPerIcon(12_000, 80)).toBe(1000);
  });
});
