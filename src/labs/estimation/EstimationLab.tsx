import { useState, type ReactNode } from 'react';
import { LabFrame, Missions, Narration, Segmented, SimCanvas, Slider, Stat, StatRow, labStyles, type Mission, type StatTone } from '../kit';
import {
  BITS_PER_BYTE,
  CAPACITY_STEPS,
  DAU_STEPS,
  DEFAULT_INPUTS,
  LINK_BITS_PER_SEC,
  MISSION_TEXT,
  PEAK_OPTIONS,
  RATIO_STEPS,
  REPLICATION_OPTIONS,
  RETENTION_MAX,
  RETENTION_MIN,
  SIZE_STEPS,
  WRITES_STEPS,
  describe,
  estimate,
  formatBitRate,
  formatByteRate,
  formatBytes,
  formatCount,
  formatPlain,
  formulas,
  logPosition,
  missionChecks,
  serversPerIcon,
  type EstimationInputs,
  type MissionId,
} from './estimationModel';
import styles from './EstimationLab.module.css';

const WIDTH = 640;
const HEIGHT = 368;
const LABEL_X = 12;
const BAR_X = 124;
const BAR_W = 400;
const BAR_H = 12;
const VALUE_X = 628;
const MAX_ICONS = 80;
const ICONS_PER_ROW = 40;

interface Axis {
  min: number;
  max: number;
  ticks: readonly { value: number; label: string }[];
}

const TRAFFIC_AXIS: Axis = {
  min: 0.01,
  max: 1e11,
  ticks: [
    { value: 1, label: '1/s' },
    { value: 1e3, label: '1K/s' },
    { value: 1e6, label: '1M/s' },
    { value: 1e9, label: '1B/s' },
  ],
};

const STORAGE_AXIS: Axis = {
  min: 1e5,
  max: 1e23,
  ticks: [
    { value: 1e6, label: 'MB' },
    { value: 1e9, label: 'GB' },
    { value: 1e12, label: 'TB' },
    { value: 1e15, label: 'PB' },
    { value: 1e18, label: 'EB' },
    { value: 1e21, label: 'ZB' },
  ],
};

/** In bits per second. */
const BANDWIDTH_AXIS: Axis = {
  min: 1,
  max: 1e18,
  ticks: [
    { value: 1e3, label: 'Kbps' },
    { value: 1e6, label: 'Mbps' },
    { value: 1e9, label: 'Gbps' },
    { value: 1e12, label: 'Tbps' },
    { value: 1e15, label: 'Pbps' },
  ],
};

const PEAK_SEGMENTS = PEAK_OPTIONS.map((v) => ({ value: String(v), label: `×${v}` }));
const REPLICATION_SEGMENTS = REPLICATION_OPTIONS.map((v) => ({ value: String(v), label: v === 1 ? '1 copy' : `${v} copies` }));

const dauSteps: readonly number[] = DAU_STEPS;
const writeSteps: readonly number[] = WRITES_STEPS;
const ratioSteps: readonly number[] = RATIO_STEPS;
const sizeSteps: readonly number[] = SIZE_STEPS;
const capacitySteps: readonly number[] = CAPACITY_STEPS;

const MISSION_IDS = Object.keys(MISSION_TEXT) as MissionId[];

function x(value: number, axis: Axis): number {
  return BAR_X + logPosition(value, axis.min, axis.max) * BAR_W;
}

export default function EstimationLab() {
  const [inputs, setInputs] = useState<EstimationInputs>(DEFAULT_INPUTS);
  const [done, setDone] = useState<ReadonlySet<MissionId>>(new Set());

  const update = (patch: Partial<EstimationInputs>) => {
    const next = { ...inputs, ...patch };
    setInputs(next);
    const checks = missionChecks(next, estimate(next));
    setDone((prev) => {
      const added = MISSION_IDS.filter((id) => checks[id] && !prev.has(id));
      return added.length ? new Set([...prev, ...added]) : prev;
    });
  };

  const reset = () => {
    setInputs(DEFAULT_INPUTS);
    setDone(new Set());
  };

  const r = estimate(inputs);
  const lines = formulas(inputs, r);
  const narration = describe(inputs, r);
  const per = serversPerIcon(r.servers, MAX_ICONS);
  const icons = Math.ceil(r.servers / per);
  const peakEgressBits = r.peakEgressBytesPerSec * BITS_PER_BYTE;
  const serverTone: StatTone = r.servers > 100 ? 'warn' : r.servers === 1 ? 'ok' : 'neutral';

  const stage = (
    <SimCanvas
      width={WIDTH}
      height={HEIGHT}
      label={`Estimates on log scales: peak ${formatCount(r.peakQps)} requests per second, ${formatBytes(r.totalStorage)} stored, ${formatBitRate(r.peakEgressBytesPerSec)} peak egress, ${r.servers} servers`}
    >
      <Section y={18} title="Requests per second (log scale)" axis={TRAFFIC_AXIS} marker={{ value: inputs.serverRps, label: `one server: ${formatCount(inputs.serverRps)}/s` }} rows={3}>
        <BarRow y={38} label="Avg writes" value={r.writeQps} axis={TRAFFIC_AXIS} text={`${formatCount(r.writeQps)}/s`} />
        <BarRow y={58} label="Avg reads" value={r.readQps} axis={TRAFFIC_AXIS} text={`${formatCount(r.readQps)}/s`} />
        <BarRow y={78} label="Peak total" value={r.peakQps} axis={TRAFFIC_AXIS} text={`${formatCount(r.peakQps)}/s`} peak />
      </Section>

      <Section y={128} title="Storage (log scale)" axis={STORAGE_AXIS} marker={{ value: 1e12, label: '1 TB: one laptop drive' }} rows={2}>
        <BarRow y={148} label="New per day" value={r.storagePerDay} axis={STORAGE_AXIS} text={formatBytes(r.storagePerDay)} />
        <BarRow y={168} label="Total kept" value={r.totalStorage} axis={STORAGE_AXIS} text={formatBytes(r.totalStorage)} peak />
      </Section>

      <Section y={218} title="Bandwidth at peak, in bits per second (log scale)" axis={BANDWIDTH_AXIS} marker={{ value: LINK_BITS_PER_SEC, label: 'one 10 Gbps link' }} rows={2}>
        <BarRow y={238} label="Ingress (in)" value={r.peakIngressBytesPerSec * BITS_PER_BYTE} axis={BANDWIDTH_AXIS} text={formatBitRate(r.peakIngressBytesPerSec)} />
        <BarRow y={258} label="Egress (out)" value={peakEgressBits} axis={BANDWIDTH_AXIS} text={formatBitRate(r.peakEgressBytesPerSec)} peak />
      </Section>

      <text className={labStyles.svgTextStrong} x={LABEL_X} y={316}>
        Servers needed at peak: {formatPlain(r.servers)}
      </text>
      <text className={labStyles.svgText} x={VALUE_X} y={316} textAnchor="end">
        each box = {formatPlain(per)} {per === 1 ? 'server' : 'servers'}
        {r.servers % per !== 0 ? ', dashed = part of a box' : ''}
      </text>
      {Array.from({ length: icons }, (_, k) => (
        <rect
          key={k}
          className={labStyles.svgSlot}
          data-tone={k === icons - 1 && r.servers % per !== 0 ? 'empty' : r.servers > 100 ? 'warn' : 'accent'}
          x={LABEL_X + (k % ICONS_PER_ROW) * 15}
          y={326 + Math.floor(k / ICONS_PER_ROW) * 19}
          width={10}
          height={14}
          rx={2}
        />
      ))}
    </SimCanvas>
  );

  const controls = (
    <>
      <Slider
        label="Daily active users"
        value={dauSteps.indexOf(inputs.dau)}
        min={0}
        max={dauSteps.length - 1}
        format={(v) => formatCount(dauSteps[v]!)}
        onChange={(v) => update({ dau: dauSteps[v]! })}
      />
      <Slider
        label="Writes per user per day"
        value={writeSteps.indexOf(inputs.writesPerUser)}
        min={0}
        max={writeSteps.length - 1}
        format={(v) => formatPlain(writeSteps[v]!)}
        onChange={(v) => update({ writesPerUser: writeSteps[v]! })}
      />
      <Slider
        label="Read:write ratio"
        value={ratioSteps.indexOf(inputs.readsPerWrite)}
        min={0}
        max={ratioSteps.length - 1}
        format={(v) => `${formatPlain(ratioSteps[v]!)}:1`}
        onChange={(v) => update({ readsPerWrite: ratioSteps[v]! })}
      />
      <Slider
        label="Average write size"
        value={sizeSteps.indexOf(inputs.writeBytes)}
        min={0}
        max={sizeSteps.length - 1}
        format={(v) => formatBytes(sizeSteps[v]!)}
        onChange={(v) => update({ writeBytes: sizeSteps[v]! })}
      />
      <Segmented label="Peak factor" value={String(inputs.peakFactor)} options={PEAK_SEGMENTS} onChange={(v) => update({ peakFactor: Number(v) })} />
      <Segmented label="Copies of each byte" value={String(inputs.replication)} options={REPLICATION_SEGMENTS} onChange={(v) => update({ replication: Number(v) })} />
      <Slider
        label="Keep data for"
        value={inputs.retentionYears}
        min={RETENTION_MIN}
        max={RETENTION_MAX}
        format={(v) => `${v} ${v === 1 ? 'year' : 'years'}`}
        onChange={(v) => update({ retentionYears: v })}
      />
      <Slider
        label="One server handles"
        value={capacitySteps.indexOf(inputs.serverRps)}
        min={0}
        max={capacitySteps.length - 1}
        format={(v) => `${formatCount(capacitySteps[v]!)} req/s`}
        onChange={(v) => update({ serverRps: capacitySteps[v]! })}
      />
    </>
  );

  const readout = (
    <>
      <StatRow>
        <Stat label="Peak traffic" value={`${formatCount(r.peakQps)}/s`} hint={`×${inputs.peakFactor} the average`} />
        <Stat label="Servers at peak" value={formatPlain(r.servers)} tone={serverTone} hint="before headroom" />
        <Stat label="Total storage" value={formatBytes(r.totalStorage)} hint={`${inputs.retentionYears} yr × ${inputs.replication} ${inputs.replication === 1 ? 'copy' : 'copies'}`} />
        <Stat label="Peak egress" value={formatBitRate(r.peakEgressBytesPerSec)} tone={peakEgressBits >= LINK_BITS_PER_SEC ? 'warn' : 'neutral'} hint={formatByteRate(r.peakEgressBytesPerSec)} />
      </StatRow>
      <div className={styles.formulas}>
        <span className={styles.formulasTitle}>The arithmetic</span>
        <dl className={styles.formulaList}>
          {lines.map((f) => (
            <div key={f.id} className={styles.formulaRow}>
              <dt>{f.label}</dt>
              <dd>{f.expression}</dd>
            </div>
          ))}
        </dl>
        <span className={styles.assumption}>
          Assumes 1 KB = 1,000 bytes, a 365-day year, and that each read returns one item the size of a write. Storage counts raw data only, with no indexes or backups.
        </span>
      </div>
      <Missions missions={MISSION_IDS.map<Mission>((id) => ({ id, text: MISSION_TEXT[id], done: done.has(id) }))} />
    </>
  );

  return (
    <LabFrame
      title="Back-of-the-Envelope Calculator"
      goal="Turn a number of users into requests per second, storage, bandwidth and servers. Change any assumption and watch every result, and the arithmetic behind it, update."
      stage={stage}
      controls={controls}
      narrationLines={3}
      narration={<Narration tone={narration.tone}>{narration.text}</Narration>}
      readout={readout}
      onReset={reset}
    />
  );
}

interface SectionProps {
  y: number;
  title: string;
  axis: Axis;
  marker: { value: number; label: string };
  rows: number;
  children: ReactNode;
}

/** A titled group of bars sharing one log axis, with a dashed reference line. */
function Section({ y, title, axis, marker, rows, children }: SectionProps) {
  const barsTop = y + 20;
  const barsBottom = barsTop + rows * 20 - 8;
  const markerX = x(marker.value, axis);
  const labelX = Math.min(Math.max(markerX, BAR_X + 50), BAR_X + BAR_W - 50);
  return (
    <g>
      <text className={labStyles.svgTextStrong} x={LABEL_X} y={y}>
        {title}
      </text>
      {axis.ticks.map((t) => (
        <g key={t.label}>
          <line className={styles.tick} x1={x(t.value, axis)} x2={x(t.value, axis)} y1={barsBottom + 2} y2={barsBottom + 6} />
          <text className={labStyles.svgMono} x={x(t.value, axis)} y={barsBottom + 17} textAnchor="middle">
            {t.label}
          </text>
        </g>
      ))}
      {children}
      <line className={styles.marker} x1={markerX} x2={markerX} y1={barsTop - 4} y2={barsBottom + 2} />
      <text className={labStyles.svgText} x={labelX} y={y + 13} textAnchor="middle">
        {marker.label}
      </text>
    </g>
  );
}

interface BarRowProps {
  y: number;
  label: string;
  value: number;
  axis: Axis;
  text: string;
  peak?: boolean;
}

function BarRow({ y, label, value, axis, text, peak = false }: BarRowProps) {
  const width = Math.max(2, logPosition(value, axis.min, axis.max) * BAR_W);
  return (
    <g>
      <text className={labStyles.svgText} x={LABEL_X} y={y + 10}>
        {label}
      </text>
      <rect className={labStyles.svgBarTrack} x={BAR_X} y={y} width={BAR_W} height={BAR_H} rx={3} />
      <rect className={styles.bar} data-kind={peak ? 'peak' : 'base'} x={BAR_X} y={y} width={width} height={BAR_H} rx={3} />
      <text className={labStyles.svgMono} x={VALUE_X} y={y + 10} textAnchor="end">
        {text}
      </text>
    </g>
  );
}
