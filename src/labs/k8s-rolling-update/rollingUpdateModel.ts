/**
 * Pure model of a Deployment rolling update for the Rolling Update lab.
 *
 * The Deployment notes-api runs N replicas of 1.4.2 in one ReplicaSet.
 * Rolling out 1.5.0 changes the Pod template, so the Deployment controller
 * creates a second ReplicaSet and moves Pods from the old one to the new one,
 * following the same rules as the real controller
 * (pkg/controller/deployment/rolling.go):
 *
 * - maxSurge is resolved against the replica count rounding up, and
 *   maxUnavailable rounding down. If both resolve to 0, maxUnavailable
 *   becomes 1. maxUnavailable is capped at the replica count.
 * - Scale up the new ReplicaSet while the total of all ReplicaSets'
 *   replicas stays at or below replicas + maxSurge.
 * - Scale down old ReplicaSets while available Pods stay at or above
 *   replicas - maxUnavailable. Old Pods that are not available are removed
 *   first, since that costs no availability.
 * - Each sync does one of the two (scale up returns early, as in the real
 *   controller), then the ReplicaSets create or delete Pods to match.
 *
 * A Pod is available once its readiness check passes (minReadySeconds = 0).
 * A broken version's Pods start but never pass the check.
 *
 * Rolling back (kubectl rollout undo) sets the template back to the previous
 * revision. That ReplicaSet becomes the new one and gets a new revision
 * number, and the same rules move Pods back to it.
 *
 * Simplifications, on purpose:
 * - Scheduling is instant and there is always room on the nodes.
 * - Terminating Pods disappear after a short delay. Like the real controller,
 *   the limits count ReplicaSet replicas, so terminating Pods do not count.
 * - The progress deadline (progressDeadlineSeconds, 600 s by default) is
 *   shortened to PROGRESS_DEADLINE_MS.
 * - The replica count and strategy are locked while a rollout runs.
 */

import { createRandom } from '../kit/useSimulationClock';

export const DEPLOYMENT = 'notes-api';
export const OLD_VERSION = '1.4.2';
export const NEW_VERSION = '1.5.0';
export type Version = typeof OLD_VERSION | typeof NEW_VERSION;

/** ReplicaSet names: the Deployment name plus the pod-template-hash. */
export const RS_NAMES: Record<Version, string> = {
  [OLD_VERSION]: 'notes-api-6d8f9c7b45',
  [NEW_VERSION]: 'notes-api-5f7d6c8b49',
};

export const SYNC_MS = 400;
export const TERMINATE_MS = 1000;
export const PROGRESS_DEADLINE_MS = 12_000;
export const STEP_MS = 50;
export const HISTORY_SAMPLE_MS = 500;
export const HISTORY_LENGTH = 60;
export const NARRATION_HOLD_MS = 2600;
export const MIN_REPLICAS = 1;
export const MAX_REPLICAS = 10;
export const DEFAULT_REPLICAS = 4;
export const DEFAULT_READY_MS = 3000;

/** Strategy values offered in the lab, as written in a manifest. */
export const STRATEGY_OPTIONS = ['0', '1', '2', '25%', '50%'] as const;
export type StrategyValue = (typeof STRATEGY_OPTIONS)[number];
export const DEFAULT_STRATEGY: StrategyValue = '25%';

export type Tone = 'neutral' | 'ok' | 'warn' | 'error';
export type MissionId = 'complete' | 'noDip' | 'surge' | 'stall' | 'undo';
export const MISSION_IDS: readonly MissionId[] = ['complete', 'noDip', 'surge', 'stall', 'undo'];

// ---------- Strategy maths ----------

export type IntOrPercent = { kind: 'int'; value: number } | { kind: 'percent'; value: number };

export function parseIntOrPercent(text: string): IntOrPercent {
  const trimmed = text.trim();
  if (trimmed.endsWith('%')) return { kind: 'percent', value: Number(trimmed.slice(0, -1)) };
  return { kind: 'int', value: Number(trimmed) };
}

/** Like intstr.GetScaledValueFromIntOrPercent: percentages scale against `total`. */
export function scaledValue(v: IntOrPercent, total: number, roundUp: boolean): number {
  if (v.kind === 'int') return v.value;
  const raw = (v.value * total) / 100;
  return roundUp ? Math.ceil(raw) : Math.floor(raw);
}

export interface Fenceposts {
  surge: number;
  unavailable: number;
  /** Both resolved to 0, so maxUnavailable was set to 1. */
  bumped: boolean;
}

/**
 * ResolveFenceposts plus the MaxUnavailable cap: maxSurge rounds up,
 * maxUnavailable rounds down, both 0 means maxUnavailable 1, and
 * maxUnavailable never exceeds the replica count.
 */
export function resolveFenceposts(maxSurge: string, maxUnavailable: string, replicas: number): Fenceposts {
  const surge = scaledValue(parseIntOrPercent(maxSurge), replicas, true);
  let unavailable = scaledValue(parseIntOrPercent(maxUnavailable), replicas, false);
  let bumped = false;
  if (surge === 0 && unavailable === 0) {
    unavailable = 1;
    bumped = true;
  }
  return { surge, unavailable: Math.min(unavailable, replicas), bumped };
}

/** API validation: maxSurge and maxUnavailable cannot both be 0 as written. */
export function validateStrategy(maxSurge: string, maxUnavailable: string): string | null {
  const zero = (s: string) => parseIntOrPercent(s).value === 0;
  if (zero(maxSurge) && zero(maxUnavailable)) return 'spec.strategy.rollingUpdate.maxUnavailable: Invalid value: 0: may not be 0 when `maxSurge` is 0';
  return null;
}

// ---------- Model ----------

export interface RsPod {
  name: string;
  suffix: string;
  createdAt: number;
  /** When the readiness check passes; Infinity for a broken version. */
  readyAt: number;
  /** Set when the ReplicaSet deletes the Pod. */
  terminatingAt: number | null;
}

export interface ReplicaSet {
  name: string;
  version: Version;
  revision: number;
  /** Order of creation (the controller scales old ReplicaSets oldest first). */
  createdOrder: number;
  /** spec.replicas, set by the Deployment controller. */
  replicas: number;
  pods: RsPod[];
}

export interface Narration {
  text: string;
  tone: Tone;
  priority: number;
  holdUntil: number;
}

export interface RolloutStatus {
  text: string;
  tone: Tone;
  done: boolean;
}

export interface StrategySettings {
  replicas: number;
  maxSurge: StrategyValue;
  maxUnavailable: StrategyValue;
}

const NAME_ALPHABET = 'bcdfghjklmnpqrstvwxz2456789';

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

interface RolloutRecord {
  to: Version;
  surgeOption: StrategyValue;
  unavailableOption: StrategyValue;
  unavailable: number;
  replicas: number;
  isRollback: boolean;
  fromBroken: boolean;
  lowestAvailable: number;
  mostStarting: number;
}

export class RollingUpdateModel {
  now = 0;
  replicas: number;
  maxSurge: StrategyValue;
  maxUnavailable: StrategyValue;
  readyDelayMs: number;
  /** The 1.5.0 image fails its readiness check. */
  newVersionBroken = false;
  /** The Deployment's Pod template version. */
  template: Version = OLD_VERSION;
  replicaSets: ReplicaSet[];
  /** Available Pods over time, sampled every HISTORY_SAMPLE_MS. */
  history: number[] = [];
  deadlineExceeded = false;
  missions = new Set<MissionId>();
  narration: Narration;

  private random: () => number;
  private nextSyncAt = 0;
  private nextSampleAt = 0;
  private lastProgressAt = 0;
  private rollout: RolloutRecord | null = null;
  private stallAnnounced = false;
  private waitAnnounced = false;
  private rsCounter = 0;
  /** Pods already announced as ready. */
  private readyPods = new Set<string>();

  constructor(options: Partial<StrategySettings> & { readyDelayMs?: number; seed?: number } = {}) {
    this.random = createRandom(options.seed ?? 5);
    this.replicas = options.replicas ?? DEFAULT_REPLICAS;
    this.maxSurge = options.maxSurge ?? DEFAULT_STRATEGY;
    this.maxUnavailable = options.maxUnavailable ?? DEFAULT_STRATEGY;
    this.readyDelayMs = options.readyDelayMs ?? DEFAULT_READY_MS;
    const rs = this.newReplicaSet(OLD_VERSION, 1);
    this.replicaSets = [rs];
    rs.replicas = this.replicas;
    // Start settled: every 1.4.2 Pod has been ready for a while.
    for (let i = 0; i < this.replicas; i++) rs.pods.push(this.newPod(OLD_VERSION, -1));
    this.history = [this.availableCount];
    this.narration = {
      text: `The Deployment runs ${this.replicas} Pods of ${OLD_VERSION}, all available. Pick a maxSurge and maxUnavailable, then roll out ${NEW_VERSION} and watch the controller swap Pods within those limits.`,
      tone: 'neutral',
      priority: 0,
      holdUntil: 0,
    };
  }

  // ---------- Queries ----------

  get fenceposts(): Fenceposts {
    return resolveFenceposts(this.maxSurge, this.maxUnavailable, this.replicas);
  }

  /** replicas + maxSurge. */
  get maxTotal(): number {
    return this.replicas + this.fenceposts.surge;
  }

  /** replicas - maxUnavailable. */
  get minAvailable(): number {
    return this.replicas - this.fenceposts.unavailable;
  }

  get strategyError(): string | null {
    return validateStrategy(this.maxSurge, this.maxUnavailable);
  }

  rs(version: Version): ReplicaSet | undefined {
    return this.replicaSets.find((r) => r.version === version);
  }

  /** The ReplicaSet that matches the current template. */
  get newRS(): ReplicaSet {
    return this.rs(this.template)!;
  }

  get oldRSs(): ReplicaSet[] {
    return this.replicaSets.filter((r) => r.version !== this.template).sort((a, b) => a.createdOrder - b.createdOrder);
  }

  isAvailable(p: RsPod): boolean {
    return p.terminatingAt === null && this.now >= p.readyAt;
  }

  activePods(rs: ReplicaSet): RsPod[] {
    return rs.pods.filter((p) => p.terminatingAt === null);
  }

  availableIn(rs: ReplicaSet): number {
    return rs.pods.filter((p) => this.isAvailable(p)).length;
  }

  get availableCount(): number {
    return this.replicaSets.reduce((sum, r) => sum + this.availableIn(r), 0);
  }

  /** Sum of every ReplicaSet's spec.replicas: what maxSurge limits. */
  get totalReplicas(): number {
    return this.replicaSets.reduce((sum, r) => sum + r.replicas, 0);
  }

  /** Pods that exist and are not terminating. */
  get totalPods(): number {
    return this.replicaSets.reduce((sum, r) => sum + this.activePods(r).length, 0);
  }

  /** New-ReplicaSet Pods that are running but not available yet. */
  get startingNew(): number {
    return this.activePods(this.newRS).filter((p) => !this.isAvailable(p)).length;
  }

  /** A rollout (or rollback) is in progress. */
  get rolling(): boolean {
    return this.rollout !== null;
  }

  /** The previous revision, which `kubectl rollout undo` goes back to. */
  get previousRevision(): ReplicaSet | null {
    const others = this.replicaSets.filter((r) => r.version !== this.template).sort((a, b) => b.revision - a.revision);
    return others[0] ?? null;
  }

  get canRollOut(): boolean {
    return this.template === OLD_VERSION && this.strategyError === null;
  }

  get canRollBack(): boolean {
    return this.previousRevision !== null && this.template === NEW_VERSION;
  }

  /** What `kubectl rollout status deployment/notes-api` prints right now. */
  get status(): RolloutStatus {
    const name = `"${DEPLOYMENT}"`;
    const updated = this.activePods(this.newRS).length;
    const total = this.totalPods;
    const available = this.availableCount;
    if (this.deadlineExceeded) return { text: `error: deployment ${name} exceeded its progress deadline`, tone: 'error', done: true };
    if (updated < this.replicas)
      return { text: `Waiting for deployment ${name} rollout to finish: ${updated} out of ${this.replicas} new replicas have been updated...`, tone: 'neutral', done: false };
    if (total > updated)
      return { text: `Waiting for deployment ${name} rollout to finish: ${total - updated} old replicas are pending termination...`, tone: 'neutral', done: false };
    if (available < updated)
      return { text: `Waiting for deployment ${name} rollout to finish: ${available} of ${updated} updated replicas are available...`, tone: 'neutral', done: false };
    return { text: `deployment ${name} successfully rolled out`, tone: 'ok', done: true };
  }

  isComplete(): boolean {
    const n = this.newRS;
    return n.replicas === this.replicas && this.availableIn(n) === this.replicas && this.oldRSs.every((r) => r.replicas === 0 && this.activePods(r).length === 0);
  }

  // ---------- Actions ----------

  /** Scale while no rollout runs. Returns false if locked. */
  setReplicas(n: number): boolean {
    if (this.rolling) return false;
    const clamped = Math.max(MIN_REPLICAS, Math.min(MAX_REPLICAS, Math.round(n)));
    if (clamped === this.replicas) return true;
    const before = this.replicas;
    this.replicas = clamped;
    this.newRS.replicas = clamped;
    this.syncPods(this.newRS);
    this.say(
      clamped > before
        ? `Scaled to ${clamped}. With no rollout running, the Deployment just sets its one ReplicaSet to ${clamped} replicas, and the ReplicaSet creates the missing Pods.`
        : `Scaled to ${clamped}. With no rollout running, the Deployment just sets its one ReplicaSet to ${clamped} replicas, and the ReplicaSet deletes the extra Pods.`,
      'neutral',
      2,
    );
    return true;
  }

  setStrategy(patch: Partial<Pick<StrategySettings, 'maxSurge' | 'maxUnavailable'>>): boolean {
    if (this.rolling) return false;
    if (patch.maxSurge) this.maxSurge = patch.maxSurge;
    if (patch.maxUnavailable) this.maxUnavailable = patch.maxUnavailable;
    return true;
  }

  setReadyDelay(ms: number): void {
    this.readyDelayMs = ms;
  }

  setBroken(broken: boolean): boolean {
    if (this.rolling) return false;
    this.newVersionBroken = broken;
    return true;
  }

  /** Change the template to 1.5.0 (like `kubectl set image`). */
  rollOut(): boolean {
    if (!this.canRollOut || this.rolling) return false;
    this.startRollout(NEW_VERSION, false);
    return true;
  }

  /** `kubectl rollout undo`: back to the previous revision. Allowed mid-rollout. */
  rollBack(): boolean {
    if (!this.canRollBack) return false;
    this.startRollout(this.previousRevision!.version, true);
    return true;
  }

  // ---------- Time ----------

  advance(dtMs: number): void {
    let remaining = dtMs;
    while (remaining > 0) {
      const step = Math.min(STEP_MS, remaining);
      this.now += step;
      remaining -= step;
      this.tick();
    }
  }

  private tick(): void {
    this.removeTerminated();
    this.noticeReadyPods();
    if (this.rollout && this.isComplete()) this.finishRollout();
    if (this.now >= this.nextSyncAt) {
      this.nextSyncAt = this.now + SYNC_MS;
      this.sync();
    }
    this.track();
    if (this.now >= this.nextSampleAt) {
      this.nextSampleAt = this.now + HISTORY_SAMPLE_MS;
      this.history.push(this.availableCount);
      if (this.history.length > HISTORY_LENGTH) this.history.splice(0, this.history.length - HISTORY_LENGTH);
    }
  }

  private noticeReadyPods(): void {
    for (const rs of this.replicaSets) {
      for (const p of rs.pods) {
        if (this.readyPods.has(p.name) || !this.isAvailable(p)) continue;
        this.readyPods.add(p.name);
        if (rs.version === this.template && this.rollout) {
          this.lastProgressAt = this.now;
          this.waitAnnounced = false;
          this.say(`Pod ${p.suffix} (${rs.version}) passed its readiness check, so it counts as available: ${this.availableCount} of ${this.replicas}.`, 'ok', 1);
        }
      }
    }
  }

  private removeTerminated(): void {
    for (const rs of this.replicaSets) {
      rs.pods = rs.pods.filter((p) => p.terminatingAt === null || this.now - p.terminatingAt < TERMINATE_MS);
    }
  }

  /** One Deployment controller sync. */
  private sync(): void {
    if (!this.rollout) return;
    const { surge, unavailable } = this.fenceposts;
    const newRS = this.newRS;

    // reconcileNewReplicaSet
    if (newRS.replicas < this.replicas) {
      const current = this.totalReplicas;
      if (current < this.maxTotal) {
        const up = Math.min(this.maxTotal - current, this.replicas - newRS.replicas);
        newRS.replicas += up;
        this.syncPods(newRS);
        this.progress();
        this.say(
          `Deployment controller: at most ${this.maxTotal} Pods may exist (${this.replicas} + maxSurge ${surge}) and there ${current === 1 ? 'is' : 'are'} ${current}, so it scales the ${newRS.version} ReplicaSet up by ${up} to ${newRS.replicas}.`,
          'neutral',
          2,
        );
        return;
      }
    }

    // reconcileOldReplicaSets
    const olds = this.oldRSs;
    const oldCount = olds.reduce((s, r) => s + r.replicas, 0);
    if (oldCount === 0) {
      this.announceWait();
      return;
    }
    const minAvailable = this.minAvailable;
    const newUnavailable = newRS.replicas - this.availableIn(newRS);
    const maxScaledDown = this.totalReplicas - minAvailable - newUnavailable;
    if (maxScaledDown <= 0) {
      this.announceWait();
      return;
    }

    // cleanupUnhealthyReplicas: old Pods that are not available can go first.
    let cleaned = 0;
    for (const rs of olds) {
      if (cleaned >= maxScaledDown) break;
      const unhealthy = rs.replicas - this.availableIn(rs);
      if (rs.replicas === 0 || unhealthy <= 0) continue;
      const down = Math.min(maxScaledDown - cleaned, unhealthy);
      rs.replicas -= down;
      this.syncPods(rs);
      cleaned += down;
    }

    // scaleDownOldReplicaSetsForRollingUpdate: keep at least minAvailable available.
    let scaled = 0;
    const available = this.availableCount;
    if (available > minAvailable) {
      const budget = available - minAvailable;
      for (const rs of olds) {
        if (scaled >= budget) break;
        if (rs.replicas === 0) continue;
        const down = Math.min(rs.replicas, budget - scaled);
        rs.replicas -= down;
        this.syncPods(rs);
        scaled += down;
      }
    }

    if (cleaned + scaled === 0) {
      this.announceWait();
      return;
    }
    this.progress();
    const oldVersion = olds[0]!.version;
    if (cleaned > 0 && scaled === 0) {
      this.say(
        `Deployment controller: ${plural(cleaned, `${oldVersion} Pod`)} ${cleaned === 1 ? 'is' : 'are'} not available, so removing ${cleaned === 1 ? 'it' : 'them'} costs no capacity. It scales the ${oldVersion} ReplicaSet down by ${cleaned}.`,
        'neutral',
        2,
      );
    } else {
      this.say(
        `Deployment controller: ${available} Pods are available and at least ${minAvailable} must stay available (${this.replicas} - maxUnavailable ${unavailable}), so it scales the ${oldVersion} ReplicaSet down by ${cleaned + scaled}.`,
        'neutral',
        2,
      );
    }
  }

  private announceWait(): void {
    const stalled = this.activePods(this.newRS).length > 0 && this.activePods(this.newRS).every((p) => p.readyAt === Infinity);
    if (stalled) {
      if (this.stallAnnounced) return;
      this.stallAnnounced = true;
      this.say(
        `Stalled: the ${this.newRS.version} Pods never pass their readiness check, so the controller cannot remove more old Pods without dropping below ${this.minAvailable} available. Users are still served by the old Pods. Roll back to undo it.`,
        'warn',
        3,
      );
      return;
    }
    if (this.waitAnnounced) return;
    this.waitAnnounced = true;
    const atSurge = this.totalReplicas >= this.maxTotal;
    this.say(
      atSurge
        ? `Waiting: ${this.totalReplicas} Pods is the most maxSurge allows, and ${this.availableCount} available is the fewest maxUnavailable allows. Nothing moves until a new Pod becomes ready.`
        : `Waiting: ${this.availableCount} available is the fewest maxUnavailable allows. Nothing moves until a new Pod becomes ready.`,
      'neutral',
      1,
    );
  }

  /** Invariants, the progress deadline and mission bookkeeping. */
  private track(): void {
    const r = this.rollout;
    if (!r) return;
    r.lowestAvailable = Math.min(r.lowestAvailable, this.availableCount);
    r.mostStarting = Math.max(r.mostStarting, this.startingNew);
    if (r.mostStarting >= 3 && r.to === NEW_VERSION) this.missions.add('surge');
    if (!this.deadlineExceeded && this.now - this.lastProgressAt > PROGRESS_DEADLINE_MS) {
      this.deadlineExceeded = true;
      if (r.to === NEW_VERSION && this.newVersionBroken && this.availableCount >= this.minAvailable) this.missions.add('stall');
      this.say(
        `No progress for the progress deadline (600 s by default, ${PROGRESS_DEADLINE_MS / 1000} s here). The Deployment is marked ProgressDeadlineExceeded. Kubernetes reports it but does not roll back on its own.`,
        'error',
        3,
      );
    }
  }

  private progress(): void {
    this.lastProgressAt = this.now;
    this.waitAnnounced = false;
  }

  private startRollout(to: Version, isRollback: boolean): void {
    const fromBroken = this.template === NEW_VERSION && this.newVersionBroken;
    const maxRevision = Math.max(...this.replicaSets.map((r) => r.revision));
    this.template = to;
    let rs = this.rs(to);
    const created = !rs;
    if (!rs) {
      rs = this.newReplicaSet(to, maxRevision + 1);
      this.replicaSets.push(rs);
    } else {
      rs.revision = maxRevision + 1;
    }
    this.rollout = {
      to,
      surgeOption: this.maxSurge,
      unavailableOption: this.maxUnavailable,
      unavailable: this.fenceposts.unavailable,
      replicas: this.replicas,
      isRollback,
      fromBroken,
      lowestAvailable: this.availableCount,
      mostStarting: 0,
    };
    this.deadlineExceeded = false;
    this.stallAnnounced = false;
    this.waitAnnounced = false;
    this.lastProgressAt = this.now;
    this.nextSyncAt = this.now + SYNC_MS;
    const { surge, unavailable } = this.fenceposts;
    const limits = `It may run up to ${this.maxTotal} Pods (maxSurge ${surge}) and must keep at least ${this.minAvailable} available (maxUnavailable ${unavailable}).`;
    if (isRollback) {
      this.say(`kubectl rollout undo: the Pod template goes back to ${to}. Its ReplicaSet becomes revision ${rs.revision} and is scaled back up with the same rules. ${limits}`, 'neutral', 3);
    } else if (created) {
      this.say(`The Pod template now says ${to}, so the Deployment controller creates a new ReplicaSet (revision ${rs.revision}) with 0 Pods. ${limits}`, 'neutral', 3);
    } else {
      this.say(`The Pod template now says ${to} again, so the controller reuses that ReplicaSet as revision ${rs.revision}. ${limits}`, 'neutral', 3);
    }
  }

  private finishRollout(): void {
    const r = this.rollout!;
    this.rollout = null;
    const old = this.oldRSs.map((x) => x.version).join(', ');
    if (r.to === NEW_VERSION && r.surgeOption === '25%' && r.unavailableOption === '25%') this.missions.add('complete');
    if (r.to === NEW_VERSION && r.unavailable === 0 && r.lowestAvailable >= r.replicas) this.missions.add('noDip');
    if (r.isRollback && r.fromBroken) this.missions.add('undo');
    this.deadlineExceeded = false;
    this.say(
      r.to === NEW_VERSION
        ? `Rollout complete: ${this.replicas} ${r.to} Pods are available. The ${old} ReplicaSet is scaled to 0 but kept, so you can roll back to it (and then try other settings).`
        : `${r.isRollback ? 'Rollback' : 'Rollout'} complete: ${this.replicas} ${r.to} Pods are available. The ${old} ReplicaSet is scaled to 0 but kept for the next rollout.`,
      'ok',
      3,
    );
  }

  /** The ReplicaSet controller: create or delete Pods to match spec.replicas. */
  private syncPods(rs: ReplicaSet): void {
    const active = this.activePods(rs);
    if (active.length < rs.replicas) {
      for (let i = active.length; i < rs.replicas; i++) rs.pods.push(this.newPod(rs.version, this.now));
    } else if (active.length > rs.replicas) {
      // Not-ready Pods go first, then the newest.
      const ranked = [...active].sort((a, b) => Number(this.isAvailable(a)) - Number(this.isAvailable(b)) || b.createdAt - a.createdAt);
      for (const p of ranked.slice(0, active.length - rs.replicas)) p.terminatingAt = this.now;
    }
  }

  private newReplicaSet(version: Version, revision: number): ReplicaSet {
    return { name: RS_NAMES[version], version, revision, createdOrder: this.rsCounter++, replicas: 0, pods: [] };
  }

  private newPod(version: Version, createdAt: number): RsPod {
    const taken = new Set(this.replicaSets.flatMap((r) => r.pods.map((p) => p.suffix)));
    let suffix = '';
    do {
      suffix = Array.from({ length: 5 }, () => NAME_ALPHABET[Math.floor(this.random() * NAME_ALPHABET.length)]).join('');
    } while (taken.has(suffix));
    const broken = version === NEW_VERSION && this.newVersionBroken;
    const readyAt = createdAt < 0 ? 0 : broken ? Infinity : createdAt + this.readyDelayMs;
    const pod: RsPod = { name: `${RS_NAMES[version]}-${suffix}`, suffix, createdAt, readyAt, terminatingAt: null };
    if (readyAt === 0) this.readyPods.add(pod.name);
    return pod;
  }

  private say(text: string, tone: Tone, priority: number): void {
    if (priority >= this.narration.priority || this.now >= this.narration.holdUntil) {
      this.narration = { text, tone, priority, holdUntil: this.now + NARRATION_HOLD_MS };
    }
  }
}
