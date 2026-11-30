/**
 * Pure model of Docker's build cache (BuildKit) for the Build Cache lab.
 *
 * The Dockerfile builds notes-api, a Node.js 22 app. Each build walks the
 * instructions in order and decides, per step, whether Docker can reuse a
 * cached result:
 *
 * - A step is reused only if its instruction text is unchanged, its inputs are
 *   unchanged, and every earlier step was reused. The cache key of each step
 *   includes the key of the step before it, so one miss makes every later key
 *   new: the rest of the build runs.
 * - COPY: the inputs are the checksums of the files it copies.
 * - RUN and WORKDIR: no file inputs. RUN is keyed by its command text only, not
 *   by what the command downloads.
 * - FROM: the base image. A new tag means a new base, so nothing above it can
 *   be reused. An image that was pulled before is still on the machine.
 * - CMD only sets image metadata. It is not a build step and adds no layer.
 *
 * The cache keeps every earlier result (no pruning), so going back to an
 * earlier state can hit again. The Dockerfile itself is part of the build
 * context, so `COPY . .` copies it and notices when it changes.
 *
 * Durations are illustrative, in seconds.
 */

export type StepId = 'from' | 'workdir' | 'copy-manifests' | 'install' | 'copy-source' | 'build' | 'cmd';
export type OrderPreset = 'good' | 'naive';
export type ChangeKind = 'none' | 'source' | 'dependency' | 'base' | 'commit';
export type StepStatus = 'cached' | 'run' | 'failed' | 'skipped' | 'config';
/** Why a step missed the cache. */
export type MissReason = 'cold' | 'earlier' | 'instruction' | 'files';
export type MissionId = 'fast-source' | 'slow-source' | 'dependency' | 'base' | 'ignore';
export type ContextFile = 'Dockerfile' | '.dockerignore' | 'package.json' | 'package-lock.json' | 'tsconfig.json' | 'src/' | '.git/' | 'node_modules/';

export const BASE_IMAGES = ['node:22-slim', 'node:22.12.0-slim'] as const;

export const ORDERS: Record<OrderPreset, readonly StepId[]> = {
  good: ['from', 'workdir', 'copy-manifests', 'install', 'copy-source', 'build', 'cmd'],
  naive: ['from', 'workdir', 'copy-source', 'install', 'build', 'cmd'],
};

/** FROM and WORKDIR stay at the top and CMD at the bottom; the steps between them can move. */
const PINNED_TOP = 2;
const PINNED_BOTTOM = 1;

/** Lines of the optional .dockerignore file. */
export const DOCKERIGNORE_LINES = ['.git', 'node_modules'] as const;
const IGNORED: readonly ContextFile[] = ['.git/', 'node_modules/'];

/** Every file and folder in the project, in display order. `.dockerignore` exists only when turned on. */
export const CONTEXT_FILES: readonly ContextFile[] = ['Dockerfile', '.dockerignore', 'package.json', 'package-lock.json', 'tsconfig.json', 'src/', '.git/', 'node_modules/'];

const MANIFESTS: readonly ContextFile[] = ['package.json', 'package-lock.json'];

/** Illustrative sizes in MB, for the build context readout. */
const SIZE_MB: Record<ContextFile, number> = {
  Dockerfile: 0.001,
  '.dockerignore': 0.001,
  'package.json': 0.002,
  'package-lock.json': 0.3,
  'tsconfig.json': 0.001,
  'src/': 0.4,
  '.git/': 24,
  'node_modules/': 180,
};

/** Files each change touches. A base image change edits the Dockerfile instead. */
const CHANGE_FILES: Record<ChangeKind, readonly ContextFile[]> = {
  none: [],
  source: ['src/'],
  dependency: ['package.json', 'package-lock.json', 'node_modules/'],
  base: [],
  commit: ['.git/'],
};

/** Illustrative time in seconds when a step runs. */
export const RUN_SECONDS: Record<StepId, number> = {
  from: 6,
  workdir: 0.1,
  'copy-manifests': 0.5,
  install: 40,
  'copy-source': 1,
  build: 15,
  cmd: 0,
};
/** `COPY . .` also copies node_modules/ and .git/ when nothing ignores them. */
export const COPY_SOURCE_UNIGNORED_SECONDS = 3;
const FAIL_SECONDS: Partial<Record<StepId, number>> = { install: 1.5, build: 2 };

export const FAST_SOURCE_SECONDS = 20;

export interface StepResult {
  id: StepId;
  text: string;
  status: StepStatus;
  seconds: number;
  /** Set when the step missed the cache (status run or failed). */
  reason?: MissReason;
  /** For a COPY that missed because files changed: which ones. */
  changedFiles: ContextFile[];
  /** For a failed step: what was missing. */
  failure?: string;
}

export interface BuildResult {
  number: number;
  change: ChangeKind;
  base: string;
  dockerignore: boolean;
  steps: StepResult[];
  totalSeconds: number;
  /** Files in the project that differ from the previous build (empty for the first build). */
  changedFiles: ContextFile[];
  failed: StepResult | null;
}

type Snapshot = Partial<Record<ContextFile, string>>;
type Inputs = Partial<Record<ContextFile, string>>;

export class BuildCacheModel {
  order: StepId[] = [...ORDERS.good];
  base: string = BASE_IMAGES[0];
  dockerignore = false;
  builds = 0;
  lastResult: BuildResult | null = null;
  readonly achieved = new Set<MissionId>();

  private versions: Record<ContextFile, number> = {
    Dockerfile: 0,
    '.dockerignore': 0,
    'package.json': 1,
    'package-lock.json': 1,
    'tsconfig.json': 1,
    'src/': 1,
    '.git/': 1,
    'node_modules/': 1,
  };
  private readonly cache = new Set<string>();
  /** Latest inputs seen for a given parent + instruction, to say which files changed. */
  private readonly lastInputs = new Map<string, Inputs>();
  private lastSnapshot: Snapshot | null = null;

  /** Which preset the current order matches, if any. */
  get preset(): OrderPreset | 'custom' {
    if (sameOrder(this.order, ORDERS.good)) return 'good';
    if (sameOrder(this.order, ORDERS.naive)) return 'naive';
    return 'custom';
  }

  setPreset(preset: OrderPreset): void {
    this.order = [...ORDERS[preset]];
  }

  canMove(id: StepId, direction: -1 | 1): boolean {
    const i = this.order.indexOf(id);
    if (!this.isMovable(id)) return false;
    const j = i + direction;
    return j >= PINNED_TOP && j < this.order.length - PINNED_BOTTOM;
  }

  isMovable(id: StepId): boolean {
    const i = this.order.indexOf(id);
    return i >= PINNED_TOP && i < this.order.length - PINNED_BOTTOM;
  }

  move(id: StepId, direction: -1 | 1): boolean {
    if (!this.canMove(id, direction)) return false;
    const i = this.order.indexOf(id);
    const next = [...this.order];
    [next[i], next[i + direction]] = [next[i + direction]!, next[i]!];
    this.order = next;
    return true;
  }

  setDockerignore(on: boolean): void {
    this.dockerignore = on;
  }

  instruction(id: StepId): string {
    return instructionText(id, this.base);
  }

  dockerfileText(): string {
    return this.order.map((id) => this.instruction(id)).join('\n');
  }

  /** The base image a "change the base image" build switches to. */
  get otherBase(): string {
    return this.base === BASE_IMAGES[0] ? BASE_IMAGES[1] : BASE_IMAGES[0];
  }

  /** True when the Dockerfile or .dockerignore changed since the last build. */
  get hasUnbuiltEdits(): boolean {
    if (!this.lastSnapshot) return false;
    const now = this.snapshot();
    return now.Dockerfile !== this.lastSnapshot.Dockerfile || now['.dockerignore'] !== this.lastSnapshot['.dockerignore'];
  }

  /** Files sent to the builder: everything not excluded by .dockerignore. */
  contextFiles(): ContextFile[] {
    return CONTEXT_FILES.filter((f) => this.inContext(f));
  }

  /** Every project file, ignored ones included, for display. */
  contextFilesForDisplay(): ContextFile[] {
    return CONTEXT_FILES.filter((f) => f !== '.dockerignore' || this.dockerignore);
  }

  isIgnored(file: ContextFile): boolean {
    return this.dockerignore && IGNORED.includes(file);
  }

  contextSizeMb(): number {
    return this.contextFiles().reduce((sum, f) => sum + SIZE_MB[f], 0);
  }

  build(change: ChangeKind): BuildResult {
    this.applyChange(change);
    const cold = this.builds === 0;
    const snapshot = this.snapshot();
    const changedFiles = this.lastSnapshot ? diffKeys(this.lastSnapshot, snapshot) : [];

    const steps: StepResult[] = [];
    const present = new Set<ContextFile>();
    let installed = false;
    let parent = '';
    let missed = false;
    let failed: StepResult | null = null;

    for (const id of this.order) {
      const text = this.instruction(id);
      if (failed) {
        steps.push({ id, text, status: 'skipped', seconds: 0, changedFiles: [] });
        continue;
      }
      if (id === 'cmd') {
        steps.push({ id, text, status: 'config', seconds: 0, changedFiles: [] });
        continue;
      }

      const inputs = this.inputsFor(id, snapshot);
      const lookup = `${parent}\n${text}`;
      const key = `${lookup}\n${serialize(inputs)}`;

      let step: StepResult;
      if (!missed && this.cache.has(key)) {
        step = { id, text, status: 'cached', seconds: 0, changedFiles: [] };
      } else {
        const previous = this.lastInputs.get(lookup);
        const reason: MissReason = cold ? 'cold' : missed ? 'earlier' : previous ? 'files' : 'instruction';
        const failure = requirementProblem(id, present, installed);
        missed = true;
        step = failure
          ? { id, text, status: 'failed', seconds: FAIL_SECONDS[id] ?? 1, reason, changedFiles: [], failure }
          : { id, text, status: 'run', seconds: this.runSeconds(id), reason, changedFiles: reason === 'files' && previous ? diffKeys(previous, inputs) : [] };
      }

      if (step.status === 'failed') {
        failed = step;
      } else {
        // Only finished steps are stored in the cache.
        this.cache.add(key);
        this.lastInputs.set(lookup, inputs);
        for (const file of Object.keys(inputs) as ContextFile[]) present.add(file);
        if (id === 'install') installed = true;
      }
      steps.push(step);
      parent = key;
    }

    this.builds++;
    this.lastSnapshot = snapshot;
    const result: BuildResult = {
      number: this.builds,
      change,
      base: this.base,
      dockerignore: this.dockerignore,
      steps,
      totalSeconds: round1(steps.reduce((sum, s) => sum + s.seconds, 0)),
      changedFiles,
      failed,
    };
    this.lastResult = result;
    this.checkMissions(result);
    return result;
  }

  private applyChange(change: ChangeKind): void {
    if (change === 'base') this.base = this.otherBase;
    for (const file of CHANGE_FILES[change]) this.versions[file]++;
  }

  private inContext(file: ContextFile): boolean {
    if (file === '.dockerignore') return this.dockerignore;
    return !this.isIgnored(file);
  }

  /** A checksum stand-in for every file in the project (ignored files included). */
  private snapshot(): Snapshot {
    const snap: Snapshot = {};
    for (const file of CONTEXT_FILES) {
      if (file === '.dockerignore' && !this.dockerignore) continue;
      if (file === 'Dockerfile') snap[file] = this.dockerfileText();
      else if (file === '.dockerignore') snap[file] = DOCKERIGNORE_LINES.join('\n');
      else snap[file] = `${file}@${this.versions[file]}`;
    }
    return snap;
  }

  private inputsFor(id: StepId, snapshot: Snapshot): Inputs {
    const pick = (files: readonly ContextFile[]): Inputs => {
      const out: Inputs = {};
      for (const f of files) if (snapshot[f] !== undefined) out[f] = snapshot[f];
      return out;
    };
    if (id === 'copy-manifests') return pick(MANIFESTS);
    if (id === 'copy-source') return pick(this.contextFiles());
    return {};
  }

  private runSeconds(id: StepId): number {
    if (id === 'copy-source' && !this.dockerignore) return COPY_SOURCE_UNIGNORED_SECONDS;
    return RUN_SECONDS[id];
  }

  private checkMissions(r: BuildResult): void {
    if (r.failed) return;
    const step = (id: StepId) => r.steps.find((s) => s.id === id);
    const from = step('from');
    const install = step('install');
    const warm = from?.status === 'cached';
    if (r.change === 'source' && warm && r.totalSeconds < FAST_SOURCE_SECONDS) this.achieved.add('fast-source');
    if (r.change === 'source' && warm && install?.status === 'run' && install.reason === 'earlier') this.achieved.add('slow-source');
    const manifests = step('copy-manifests');
    if (r.change === 'dependency' && warm && manifests?.status === 'run' && manifests.reason === 'files' && install?.status === 'run') this.achieved.add('dependency');
    if (r.change === 'base' && from?.status === 'run' && from.reason === 'instruction') this.achieved.add('base');
    if (r.change === 'commit' && r.dockerignore && r.steps.every((s) => s.status === 'cached' || s.status === 'config')) this.achieved.add('ignore');
  }
}

export function instructionText(id: StepId, base: string): string {
  switch (id) {
    case 'from':
      return `FROM ${base}`;
    case 'workdir':
      return 'WORKDIR /app';
    case 'copy-manifests':
      return 'COPY package.json package-lock.json ./';
    case 'install':
      return 'RUN npm ci';
    case 'copy-source':
      return 'COPY . .';
    case 'build':
      return 'RUN npm run build';
    case 'cmd':
      return 'CMD ["node", "dist/server.js"]';
  }
}

/** What a RUN step needs to find in /app; null when it has everything. */
function requirementProblem(id: StepId, present: ReadonlySet<ContextFile>, installed: boolean): string | null {
  if (id === 'install' && !(present.has('package.json') && present.has('package-lock.json'))) {
    return 'npm ci needs package.json and package-lock.json, and they are not in the image yet';
  }
  if (id === 'build') {
    if (!present.has('src/') || !present.has('tsconfig.json')) return 'the source code is not in the image yet';
    // A copied node_modules/ also provides the packages, though it was built for the host machine.
    if (!installed && !present.has('node_modules/')) return 'the packages that npm ci installs are not in the image yet';
  }
  return null;
}

function serialize(inputs: Inputs): string {
  return (Object.keys(inputs) as ContextFile[])
    .sort()
    .map((f) => `${f}=${inputs[f]}`)
    .join(';');
}

/** Keys whose values differ, or that exist on only one side, in display order. */
function diffKeys(before: Inputs, after: Inputs): ContextFile[] {
  return CONTEXT_FILES.filter((f) => before[f] !== after[f]);
}

function sameOrder(a: readonly StepId[], b: readonly StepId[]): boolean {
  return a.length === b.length && a.every((id, i) => id === b[i]);
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function formatSeconds(seconds: number): string {
  if (seconds === 0) return '0 s';
  if (seconds < 10 && !Number.isInteger(seconds)) return `${seconds.toFixed(1)} s`;
  return `${Math.round(seconds)} s`;
}

export function formatMb(mb: number): string {
  if (mb < 1) return 'under 1 MB';
  return `${Math.round(mb)} MB`;
}

function listFiles(files: readonly string[]): string {
  if (files.length <= 1) return files.join('');
  return `${files.slice(0, -1).join(', ')} and ${files[files.length - 1]}`;
}

/** Short note shown under a step after a build. */
export function stepNote(step: StepResult): string {
  const isCopy = step.id === 'copy-manifests' || step.id === 'copy-source';
  switch (step.status) {
    case 'config':
      return 'Sets the start command. Image metadata, not a build step.';
    case 'skipped':
      return 'Not reached';
    case 'failed':
      return `Failed: ${step.failure ?? 'the command did not succeed'}`;
    case 'cached':
      if (step.id === 'from') return 'Base image already pulled';
      return isCopy ? 'Same instruction, same file checksums' : 'Same instruction, earlier layers reused';
    case 'run':
      break;
  }
  switch (step.reason) {
    case 'cold':
      return step.id === 'from' ? 'Cache empty: pulled the base image' : 'Cache empty';
    case 'earlier':
      return 'An earlier layer changed';
    case 'files':
      return `${listFiles(step.changedFiles)} changed`;
    case 'instruction':
    default:
      return step.id === 'from' ? 'New base image: pulled it' : 'New instruction at this point';
  }
}

/** The Narration line after a build: what happened and why. */
export function describeBuild(r: BuildResult): { text: string; tone: 'neutral' | 'ok' | 'warn' | 'error' } {
  const total = formatSeconds(r.totalSeconds);
  if (r.failed) {
    return { text: `The build stopped at ${r.failed.text}: ${r.failed.failure}. Move the steps so each one has the files it needs.`, tone: 'error' };
  }
  const buildSteps = r.steps.filter((s) => s.status !== 'config');
  const firstMiss = buildSteps.find((s) => s.status === 'run');
  if (!firstMiss) {
    if (r.change === 'commit' && r.dockerignore) {
      return { text: 'Only .git/ changed, and .dockerignore keeps it out of the build context. Every step was cached, so the build took 0 s.', tone: 'ok' };
    }
    if (r.change === 'base') {
      return { text: `Every step was cached. Docker still had the layers from an earlier build on ${r.base}, so it reused them.`, tone: 'ok' };
    }
    return { text: 'Every step was cached. Nothing any step depends on changed, so Docker reused every result. Build time: 0 s.', tone: 'ok' };
  }
  if (firstMiss.reason === 'cold') {
    return { text: `The cache was empty, so every step ran (${total}). Docker stored each result, so the next build can reuse them.`, tone: 'neutral' };
  }
  if (firstMiss.id === 'from') {
    return { text: `The base image changed to ${r.base}. Every layer sits on top of it, so every step ran again (${total}).`, tone: 'warn' };
  }

  const why =
    firstMiss.reason === 'files'
      ? `${listFiles(firstMiss.changedFiles)} changed, so ${firstMiss.text} missed the cache.`
      : `${firstMiss.text} is new at this point in the Dockerfile, so it missed the cache.`;
  const copiesAll = firstMiss.id === 'copy-source' && firstMiss.reason === 'files';
  const onlyIgnorable = copiesAll && firstMiss.changedFiles.every((f) => IGNORED.includes(f));
  const note = onlyIgnorable
    ? ' A .dockerignore that lists .git and node_modules keeps them out of the context.'
    : copiesAll && firstMiss.changedFiles.includes('Dockerfile')
      ? ' COPY . . copies the Dockerfile too.'
      : '';
  const install = r.steps.find((s) => s.id === 'install');
  const manifestsChanged = r.changedFiles.some((f) => MANIFESTS.includes(f));

  if (install?.status === 'run' && install.reason === 'earlier' && !manifestsChanged) {
    const advice = note || (firstMiss.id === 'copy-source' ? ' Copy the manifests and run npm ci before COPY . . to avoid this.' : '');
    return { text: `${why} npm ci comes later, so it ran again even though no dependency changed (${total}).${advice}`, tone: 'warn' };
  }
  if (install?.status === 'run' && manifestsChanged) {
    return { text: `${why} npm ci ran again because the dependencies changed, which is the one case where it should (${total}).`, tone: 'neutral' };
  }
  if (install?.status === 'cached') {
    return { text: `${why} npm ci stayed cached because nothing before it changed, so only the later steps ran (${total}).${note}`, tone: onlyIgnorable ? 'warn' : 'ok' };
  }
  return { text: `${why} Every step after it ran too, because an earlier layer changed (${total}).${note}`, tone: 'warn' };
}

export const MISSION_TEXT: Record<MissionId, string> = {
  'fast-source': `With manifests copied first, edit the source and build in under ${FAST_SOURCE_SECONDS} seconds.`,
  'slow-source': 'Switch to source first, edit the source, and watch npm ci run again.',
  dependency: 'With manifests copied first, add a dependency. npm ci reruns, as it should.',
  base: 'Change the base image tag and watch every step run.',
  ignore: 'Turn on .dockerignore, build, then make a git commit and keep every step cached.',
};
