/**
 * Pure model of a CI/CD pipeline for the Pipeline Simulator lab.
 *
 * A commit moves left to right through nine stages:
 *   PR checks → Build → Tests → Artifact → Dev → QA → Staging/UAT → Approval → Production
 *
 * The first four are CI: they run for every commit and can run in parallel.
 * The rest are promotion through environments: each environment (and the
 * approval gate) handles one release at a time, so later commits queue.
 *
 * Simplifications, on purpose:
 * - Code review is assumed to pass; only automated checks can block a merge.
 * - A hidden bug is something unit tests do not cover. Once merged, it stays
 *   on `main` (and in every later build) until a fix is merged.
 * - Time is "lab time" in milliseconds, much faster than a real pipeline.
 */

import { createRandom } from '../kit/useSimulationClock';

export const STAGES = [
  { id: 'pr', label: 'PR checks', detail: 'lint + unit', group: 'ci' },
  { id: 'build', label: 'Build', detail: 'image', group: 'ci' },
  { id: 'test', label: 'Tests', detail: 'integration', group: 'ci' },
  { id: 'artifact', label: 'Artifact', detail: 'to registry', group: 'ci' },
  { id: 'dev', label: 'Dev', detail: 'smoke tests', group: 'cd' },
  { id: 'qa', label: 'QA', detail: 'e2e tests', group: 'cd' },
  { id: 'staging', label: 'Staging', detail: 'UAT', group: 'cd' },
  { id: 'approval', label: 'Approval', detail: 'gate', group: 'cd' },
  { id: 'prod', label: 'Production', detail: 'real users', group: 'cd' },
] as const;

export type StageId = (typeof STAGES)[number]['id'];
export type EnvId = 'dev' | 'qa' | 'staging' | 'prod';
export const ENV_IDS: readonly EnvId[] = ['dev', 'qa', 'staging', 'prod'];

export const STAGE_INDEX: Record<StageId, number> = Object.fromEntries(STAGES.map((s, i) => [s.id, i])) as Record<StageId, number>;

/** First stage that is an environment (from here on, one release per stage at a time). */
export const FIRST_ENV_STAGE = STAGE_INDEX.dev;

/** How long each stage takes, in lab milliseconds. Approval is the automated gate time in continuous deployment. */
export const STAGE_MS: Record<StageId, number> = {
  pr: 2600,
  build: 1800,
  test: 2200,
  artifact: 1000,
  dev: 1800,
  qa: 3000,
  staging: 3000,
  approval: 700,
  prod: 1600,
};

export const BASE_ERROR_RATE = 0.002;
export const BUG_ERROR_RATE = 0.08;
/** Production error rate that fires an alert. */
export const ALERT_ERROR_RATE = 0.02;
export const MAX_ACTIVE_COMMITS = 6;
/** How long finished cards (failed, rejected, live) stay on screen. */
export const LINGER_MS = 3500;
const ERROR_TIME_CONSTANT_MS = 1200;
const HISTORY_SAMPLE_MS = 500;
const HISTORY_LENGTH = 60;
const MAX_EVENTS = 30;

export type ReleaseMode = 'delivery' | 'deployment';
export type Detection = 'never' | 'half' | 'always';
export type CommitStatus = 'running' | 'waiting' | 'awaiting-approval' | 'failed' | 'rejected' | 'live';
export type EventTone = 'neutral' | 'ok' | 'warn' | 'error';
export type MissionId = 'ship' | 'blocked' | 'caught' | 'rollback' | 'auto';

export interface Artifact {
  /** Image name and tag, e.g. `app:3f9a1c2` (tagged with the commit SHA). */
  tag: string;
  sha: string;
  /** Shortened content digest. Unlike a tag, it can never point at different content. */
  digest: string;
  /** Origins (commit SHAs) of the hidden bugs this build contains. */
  bugs: readonly string[];
}

export interface Commit {
  id: number;
  pr: number;
  sha: string;
  tag: string;
  digest: string;
  pushedAt: number;
  breaksTest: boolean;
  introducesBug: boolean;
  isFix: boolean;
  merged: boolean;
  /** Bugs in this commit's code. Final once merged (it inherits whatever main contains). */
  bugs: string[];
  /** Index into STAGES. */
  stage: number;
  status: CommitStatus;
  /** Time spent in the current stage. */
  elapsed: number;
  failReason?: string;
  autoApproved: boolean;
  approvedAt?: number;
  removeAt?: number;
}

export interface PipelineEvent {
  at: number;
  text: string;
  tone: EventTone;
}

export interface PushOptions {
  bug?: boolean;
  breakTest?: boolean;
}

const ACTIVE: readonly CommitStatus[] = ['running', 'waiting', 'awaiting-approval'];

export function isActive(c: Commit): boolean {
  return ACTIVE.includes(c.status);
}

export function artifactOf(c: Commit): Artifact {
  return { tag: c.tag, sha: c.sha, digest: c.digest, bugs: [...c.bugs] };
}

export function formatLabTime(ms: number): string {
  return `t+${Math.floor(ms / 1000)}s`;
}

export class PipelineModel {
  time = 0;
  mode: ReleaseMode = 'delivery';
  detection: Detection = 'half';
  commits: Commit[] = [];
  /** The artifact each environment is running or currently deploying. */
  envs: Record<EnvId, Artifact>;
  /** The release actually serving users. It switches when a production deploy finishes, or on rollback. */
  serving: Artifact;
  /** Every artifact that has gone live in production, oldest first (the baseline included). */
  prodReleases: Artifact[];
  /** Every artifact pushed to the registry, oldest first. */
  registry: Artifact[];
  mainHead: string;
  mainBugs: string[] = [];
  /** Bugs someone has noticed (caught in QA/staging, or seen in production). */
  knownBugs: string[] = [];
  errorRate = BASE_ERROR_RATE;
  errorHistory: number[] = [];
  stats = { deploys: 0, failedDeploys: 0, rollbacks: 0, blocked: 0, caught: 0, rejected: 0, leadTimes: [] as number[] };
  events: PipelineEvent[] = [];
  achieved = new Set<MissionId>();

  private random: () => number;
  private nextId = 1;
  private nextPr = 141;
  private failedTags = new Set<string>();
  private sinceSample = 0;

  constructor(seed = 7) {
    this.random = createRandom(seed);
    const sha = this.hex(7);
    const baseline: Artifact = { tag: `app:${sha}`, sha, digest: `sha256:${this.hex(8)}…`, bugs: [] };
    this.envs = { dev: baseline, qa: baseline, staging: baseline, prod: baseline };
    this.serving = baseline;
    this.prodReleases = [baseline];
    this.registry = [baseline];
    this.mainHead = sha;
    this.errorHistory = [BASE_ERROR_RATE];
    this.log(`Every environment runs ${baseline.tag}. Push a commit to start the pipeline.`, 'neutral');
  }

  /* ---------- queries ---------- */

  get activeCommits(): Commit[] {
    return this.commits.filter(isActive);
  }

  get canPush(): boolean {
    return this.activeCommits.length < MAX_ACTIVE_COMMITS;
  }

  get awaitingApproval(): Commit | undefined {
    return this.commits.find((c) => c.status === 'awaiting-approval');
  }

  /** A fix makes sense once someone knows about a bug that is still on main. */
  get canPushFix(): boolean {
    return this.canPush && this.knownBugs.some((b) => this.mainBugs.includes(b));
  }

  get prodDeploying(): boolean {
    return this.commits.some((c) => c.stage === STAGE_INDEX.prod && c.status === 'running');
  }

  /** The newest earlier production release without a bug, other than the one running now. */
  get rollbackTarget(): Artifact | null {
    for (let i = this.prodReleases.length - 1; i >= 0; i--) {
      const a = this.prodReleases[i]!;
      if (a.tag !== this.serving.tag && a.bugs.length === 0) return a;
    }
    return null;
  }

  get canRollback(): boolean {
    return !this.prodDeploying && this.rollbackTarget !== null;
  }

  get averageLeadTime(): number | null {
    const l = this.stats.leadTimes;
    return l.length ? l.reduce((a, b) => a + b, 0) / l.length : null;
  }

  get changeFailureRate(): number | null {
    return this.stats.deploys ? this.stats.failedDeploys / this.stats.deploys : null;
  }

  get latestEvent(): PipelineEvent {
    return this.events[this.events.length - 1]!;
  }

  /** True once a release has been seen failing in production (alert fired or rolled back). */
  isFailedRelease(tag: string): boolean {
    return this.failedTags.has(tag);
  }

  commitsAt(stage: number): Commit[] {
    return this.commits.filter((c) => c.stage === stage);
  }

  /* ---------- learner actions ---------- */

  push(options: PushOptions = {}): Commit | null {
    if (!this.canPush) return null;
    const c = this.createCommit({ breaksTest: Boolean(options.breakTest), introducesBug: Boolean(options.bug), isFix: false });
    const extra = c.breaksTest ? ' One unit test is broken.' : c.introducesBug ? ' It contains a bug that no unit test covers.' : '';
    this.log(`Commit ${c.sha} pushed and PR #${c.pr} opened. CI starts the pull request checks: lint and unit tests.${extra}`, 'neutral');
    return c;
  }

  pushFix(): Commit | null {
    if (!this.canPushFix) return null;
    const c = this.createCommit({ breaksTest: false, introducesBug: false, isFix: true });
    const fixed = this.knownBugs.filter((b) => this.mainBugs.includes(b));
    this.log(`Fix ${c.sha} pushed as PR #${c.pr} for the bug introduced in ${fixed.join(', ')}. It goes through the whole pipeline like any other change.`, 'neutral');
    return c;
  }

  approve(): boolean {
    const c = this.awaitingApproval;
    if (!c) return false;
    c.approvedAt = this.time;
    c.status = 'waiting';
    this.log(`You approved ${c.tag} at ${formatLabTime(this.time)}. Who approved what, and when, is kept in the audit log.`, 'ok');
    this.tryMove(c);
    return true;
  }

  reject(): boolean {
    const c = this.awaitingApproval;
    if (!c) return false;
    this.finish(c, 'rejected', 'rejected at the approval gate');
    this.stats.rejected++;
    this.log(`You rejected ${c.tag}. It never reaches production, which keeps running ${this.serving.tag}.`, 'warn');
    return true;
  }

  rollback(): boolean {
    if (!this.canRollback) return false;
    const target = this.rollbackTarget!;
    const bad = this.serving;
    const wasBad = bad.bugs.length > 0;
    this.envs.prod = target;
    this.serving = target;
    this.stats.rollbacks++;
    if (wasBad) {
      this.markFailed(bad);
      this.achieved.add('rollback');
    }
    const stillOnMain = this.mainBugs.length > 0 ? ' The bug is still on main, so push a fix before the next release.' : '';
    this.log(
      wasBad
        ? `Rolled back: production is redeploying ${target.tag}, the last good release. It was already in the registry, so nothing is rebuilt.${stillOnMain}`
        : `Rolled back production to ${target.tag}. The release you replaced was healthy, so this only undid a good change.`,
      wasBad ? 'ok' : 'warn',
    );
    return true;
  }

  setMode(mode: ReleaseMode): void {
    if (mode === this.mode) return;
    this.mode = mode;
    this.log(
      mode === 'deployment'
        ? 'Continuous deployment: any release that passes every automated check goes to production with no human approval.'
        : 'Continuous delivery: every release is ready to ship, but a person approves each production deploy.',
      'neutral',
    );
  }

  setDetection(detection: Detection): void {
    this.detection = detection;
  }

  /* ---------- time ---------- */

  step(dt: number): void {
    this.time += dt;
    this.commits = this.commits.filter((c) => c.removeAt === undefined || c.removeAt > this.time);
    // Downstream first, so a stage that frees up can be taken in the same tick; oldest first within a stage.
    const order = this.activeCommits.sort((a, b) => b.stage - a.stage || a.id - b.id);
    for (const c of order) this.advance(c, dt);
    this.updateHealth(dt);
  }

  /* ---------- internals ---------- */

  private advance(c: Commit, dt: number): void {
    if (c.status === 'awaiting-approval') {
      if (this.mode !== 'deployment') return;
      c.status = 'running';
      c.elapsed = 0;
    }
    if (c.status === 'running') {
      c.elapsed += dt;
      if (c.elapsed < STAGE_MS[STAGES[c.stage]!.id]) return;
      if (!this.completeStage(c)) return;
      c.status = 'waiting';
    }
    if (c.status === 'waiting') this.tryMove(c);
  }

  /** Runs the checks at the end of a stage. Returns true if the commit may move on. */
  private completeStage(c: Commit): boolean {
    const stage = STAGES[c.stage]!.id;
    switch (stage) {
      case 'pr':
        if (c.breaksTest) {
          this.finish(c, 'failed', 'unit test failed, merge blocked');
          this.stats.blocked++;
          this.achieved.add('blocked');
          this.log(`PR #${c.pr} failed its checks: a unit test broke. The merge is blocked, so ${c.sha} never reaches main or any environment.`, 'error');
          return false;
        }
        this.merge(c);
        return true;
      case 'build':
        this.log(`Built a container image from ${c.sha}. This is the only time this code is built.`, 'neutral');
        return true;
      case 'test':
        this.log(`Integration tests passed for ${c.sha}.`, 'neutral');
        return true;
      case 'artifact':
        this.registry.push(artifactOf(c));
        this.log(`Pushed ${c.tag} (digest ${c.digest}) to the registry. Every environment will run this exact image.`, 'neutral');
        return true;
      case 'dev':
        this.log(`Smoke tests passed for ${c.tag} in Dev.`, 'neutral');
        return true;
      case 'qa':
      case 'staging': {
        const where = stage === 'qa' ? 'QA' : 'staging';
        if (c.bugs.length > 0 && this.detects()) {
          this.finish(c, 'failed', `bug found in ${where}`);
          this.stats.caught++;
          this.achieved.add('caught');
          this.know(c.bugs);
          const next = c.bugs.some((b) => this.mainBugs.includes(b)) ? 'Push a fix: it will produce a new artifact.' : 'A fix is already on main, so a newer artifact will replace this one.';
          this.log(`Bug found in ${where} in ${c.tag}. Promotion stops here, so users never see it. ${next}`, 'warn');
          return false;
        }
        this.log(stage === 'qa' ? `${c.tag} passed end-to-end tests in QA.` : `${c.tag} passed in staging and UAT signed it off.`, 'neutral');
        return true;
      }
      case 'approval':
        if (this.mode === 'delivery' && c.approvedAt === undefined) {
          this.awaitApproval(c);
          return false;
        }
        c.autoApproved = c.approvedAt === undefined;
        if (c.autoApproved) this.log(`${c.tag} passed every automated check. In continuous deployment, no one needs to approve it.`, 'neutral');
        return true;
      case 'prod':
        this.goLive(c);
        return false;
    }
  }

  private tryMove(c: Commit): void {
    const next = c.stage + 1;
    if (next >= STAGES.length) return;
    if (next >= FIRST_ENV_STAGE && this.occupied(next, c)) return;
    c.stage = next;
    c.elapsed = 0;
    c.status = 'running';
    const stage = STAGES[next]!.id;
    if (stage === 'approval') {
      if (this.mode === 'delivery') this.awaitApproval(c);
      return;
    }
    if (stage === 'dev' || stage === 'qa' || stage === 'staging' || stage === 'prod') {
      this.envs[stage] = artifactOf(c);
      const name = stage === 'prod' ? 'production' : stage === 'dev' ? 'Dev' : stage === 'qa' ? 'QA' : 'staging';
      this.log(`Deploying ${c.tag} to ${name} with ${name}’s own configuration. The image itself is not rebuilt.`, 'neutral');
    }
  }

  private awaitApproval(c: Commit): void {
    c.status = 'awaiting-approval';
    c.elapsed = 0;
    this.log(`${c.tag} is waiting at the approval gate. Approve it to deploy to production, or reject it.`, 'warn');
  }

  private occupied(stage: number, except: Commit): boolean {
    return this.commits.some((o) => o !== except && o.stage === stage && isActive(o));
  }

  private merge(c: Commit): void {
    if (c.isFix) {
      const fixed = this.knownBugs.filter((b) => this.mainBugs.includes(b));
      this.mainBugs = this.mainBugs.filter((b) => !fixed.includes(b));
      this.knownBugs = this.knownBugs.filter((b) => !fixed.includes(b));
    } else if (c.introducesBug) {
      this.mainBugs = [...this.mainBugs, c.sha];
    }
    // The build is made from main after the merge, so it contains every bug main has.
    c.bugs = [...this.mainBugs];
    c.merged = true;
    this.mainHead = c.sha;
    const inherited = !c.introducesBug && c.bugs.length > 0 ? ` Note: main still contains the bug from ${c.bugs.join(', ')}, so this build carries it too.` : '';
    this.log(`Checks passed, a reviewer approved, and PR #${c.pr} was merged. main now points to ${c.sha}.${inherited}`, 'ok');
  }

  private goLive(c: Commit): void {
    this.finish(c, 'live');
    this.serving = artifactOf(c);
    const lead = this.time - c.pushedAt;
    this.stats.deploys++;
    this.stats.leadTimes.push(lead);
    this.prodReleases.push(artifactOf(c));
    this.achieved.add('ship');
    if (c.autoApproved) this.achieved.add('auto');
    this.log(`${c.tag} is live in production, ${Math.round(lead / 1000)} s after it was pushed. It is byte-for-byte the image that passed QA and staging.`, 'ok');
  }

  private finish(c: Commit, status: 'failed' | 'rejected' | 'live', reason?: string): void {
    c.status = status;
    c.failReason = reason;
    c.removeAt = this.time + LINGER_MS;
  }

  private detects(): boolean {
    if (this.detection === 'never') return false;
    if (this.detection === 'always') return true;
    return this.random() < 0.5;
  }

  private know(bugs: readonly string[]): void {
    for (const b of bugs) if (!this.knownBugs.includes(b)) this.knownBugs.push(b);
  }

  private markFailed(a: Artifact): void {
    if (this.failedTags.has(a.tag)) return;
    this.failedTags.add(a.tag);
    this.stats.failedDeploys++;
    this.know(a.bugs);
  }

  private updateHealth(dt: number): void {
    const prod = this.serving;
    const target = prod.bugs.length > 0 ? BUG_ERROR_RATE : BASE_ERROR_RATE;
    this.errorRate += (target - this.errorRate) * (1 - Math.exp(-dt / ERROR_TIME_CONSTANT_MS));
    if (prod.bugs.length > 0 && this.errorRate >= ALERT_ERROR_RATE && !this.failedTags.has(prod.tag)) {
      this.markFailed(prod);
      this.log(`Alert: the production error rate passed ${ALERT_ERROR_RATE * 100}% after ${prod.tag} went live. Users are seeing errors. Roll back to the last good release.`, 'error');
    }
    this.sinceSample += dt;
    while (this.sinceSample >= HISTORY_SAMPLE_MS) {
      this.sinceSample -= HISTORY_SAMPLE_MS;
      this.errorHistory = [...this.errorHistory, this.errorRate].slice(-HISTORY_LENGTH);
    }
  }

  private createCommit(kind: { breaksTest: boolean; introducesBug: boolean; isFix: boolean }): Commit {
    const sha = this.hex(7);
    const c: Commit = {
      id: this.nextId++,
      pr: this.nextPr++,
      sha,
      tag: `app:${sha}`,
      digest: `sha256:${this.hex(8)}…`,
      pushedAt: this.time,
      ...kind,
      merged: false,
      bugs: kind.isFix ? this.mainBugs.filter((b) => !this.knownBugs.includes(b)) : [...this.mainBugs, ...(kind.introducesBug ? [sha] : [])],
      stage: 0,
      status: 'running',
      elapsed: 0,
      autoApproved: false,
    };
    this.commits.push(c);
    return c;
  }

  private hex(length: number): string {
    let out = '';
    for (let i = 0; i < length; i++) out += Math.floor(this.random() * 16).toString(16);
    return out;
  }

  private log(text: string, tone: EventTone): void {
    this.events = [...this.events, { at: this.time, text, tone }].slice(-MAX_EVENTS);
  }
}
