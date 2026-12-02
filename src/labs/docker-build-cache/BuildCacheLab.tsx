import { useEffect, useRef, useState } from 'react';
import { useInView, usePrefersReducedMotion } from '@/lib/hooks';
import { LabButton, LabFrame, Missions, Narration, Segmented, StableHeight, Stat, StatRow, Toggle, useSimulationClock, type Mission, type StatTone } from '../kit';
import {
  BuildCacheModel,
  DOCKERIGNORE_LINES,
  MISSION_TEXT,
  RUN_SECONDS,
  describeBuild,
  formatMb,
  formatSeconds,
  stepNote,
  type BuildResult,
  type ChangeKind,
  type ContextFile,
  type MissionId,
  type OrderPreset,
  type StepId,
  type StepResult,
} from './buildCacheModel';
import styles from './BuildCacheLab.module.css';

const ORDER_OPTIONS = [
  { value: 'good', label: 'Manifests first' },
  { value: 'naive', label: 'Source first' },
] as const satisfies readonly { value: OrderPreset; label: string }[];

const CHANGE_OPTIONS = [
  { value: 'none', label: 'No change' },
  { value: 'source', label: 'Edit source' },
  { value: 'dependency', label: 'Add dependency' },
  { value: 'base', label: 'Base image tag' },
  { value: 'commit', label: 'Git commit' },
] as const satisfies readonly { value: ChangeKind; label: string }[];

/** The longest step sets the full width of the duration bars. */
const BAR_MAX_SECONDS = RUN_SECONDS.install;

/** Animation time per step, in ms. Running steps take longer so the slow ones stand out. */
function phaseMs(step: StepResult): number {
  switch (step.status) {
    case 'cached':
      return 260;
    case 'run':
      return Math.min(2000, 420 + step.seconds * 36);
    case 'failed':
      return 900;
    case 'skipped':
    case 'config':
      return 140;
  }
}

interface Anim {
  /** Steps before this index are shown with their final status. */
  index: number;
  elapsed: number;
}

const BADGE: Record<StepResult['status'], string> = {
  cached: 'CACHED',
  run: 'RUN',
  failed: 'FAILED',
  skipped: 'SKIPPED',
  config: 'METADATA',
};

export default function BuildCacheLab() {
  const modelRef = useRef<BuildCacheModel>(null);
  if (!modelRef.current) modelRef.current = new BuildCacheModel();
  const model = modelRef.current;

  const [change, setChange] = useState<ChangeKind>('none');
  const [result, setResult] = useState<BuildResult | null>(null);
  const [anim, setAnim] = useState<Anim>({ index: 0, elapsed: 0 });
  const [, setFrame] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const moveButtons = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<{ id: StepId; direction: -1 | 1 } | null>(null);
  const inView = useInView(rootRef, 0.2);
  const reducedMotion = usePrefersReducedMotion();

  const rerender = () => setFrame((f) => (f + 1) % 1_000_000);
  const stepCount = result?.steps.length ?? 0;
  const animating = result !== null && anim.index < stepCount;

  useSimulationClock((dt) => {
    if (!result) return;
    setAnim((a) => {
      let { index, elapsed } = a;
      elapsed += dt;
      while (index < result.steps.length && elapsed >= phaseMs(result.steps[index]!)) {
        elapsed -= phaseMs(result.steps[index]!);
        index++;
      }
      return { index, elapsed };
    });
  }, inView && animating && !reducedMotion);

  // Keep keyboard focus on the step that was just moved.
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    const same = moveButtons.current.get(`${target.id}:${target.direction}`);
    const other = moveButtons.current.get(`${target.id}:${-target.direction}`);
    (same && !same.disabled ? same : other)?.focus();
  });

  /** Any edit finishes the current animation, so the screen never mixes two builds. */
  const settle = () => {
    if (result) setAnim({ index: result.steps.length, elapsed: 0 });
  };

  const build = () => {
    const r = model.build(change);
    setResult(r);
    setAnim(reducedMotion ? { index: r.steps.length, elapsed: 0 } : { index: 0, elapsed: 0 });
  };

  const choosePreset = (preset: OrderPreset) => {
    settle();
    model.setPreset(preset);
    rerender();
  };

  const move = (id: StepId, direction: -1 | 1) => {
    settle();
    if (model.move(id, direction)) pendingFocus.current = { id, direction };
    rerender();
  };

  const toggleIgnore = (on: boolean) => {
    settle();
    model.setDockerignore(on);
    rerender();
  };

  const reset = () => {
    modelRef.current = new BuildCacheModel();
    setChange('none');
    setResult(null);
    setAnim({ index: 0, elapsed: 0 });
    rerender();
  };

  // Statuses belong to the last build; hide them once the step order no longer matches it.
  const showResult = result !== null && result.steps.length === model.order.length && result.steps.every((s, i) => s.id === model.order[i]);
  const shownSteps = showResult ? result.steps.slice(0, anim.index) : [];
  const runningSum = shownSteps.reduce((sum, s) => sum + s.seconds, 0);
  const buildSteps = result?.steps.filter((s) => s.status !== 'config') ?? [];
  const cachedCount = buildSteps.filter((s) => s.status === 'cached').length;
  const preset = model.preset;
  const changed = new Set<ContextFile>(!animating && result ? result.changedFiles : []);

  const narration = ((): { text: string; tone: StatTone } => {
    if (!result) return { text: 'The build cache is empty. Click Build to run every step once and fill it.', tone: 'neutral' };
    if (animating) {
      const current = result.steps[anim.index]!;
      return { text: `Step ${anim.index + 1} of ${result.steps.length}: ${current.text}`, tone: 'neutral' };
    }
    if (model.hasUnbuiltEdits) return { text: 'You changed the Dockerfile or .dockerignore. Click Build to see which steps can still use the cache.', tone: 'neutral' };
    return describeBuild(result);
  })();

  const stage = (
    <div className={styles.stage} data-reduced={reducedMotion}>
      <div className={styles.fileHead}>
        <span className={styles.fileName}>Dockerfile</span>
        <span className={styles.fileMeta}>notes-api, Node.js 22</span>
        {/* Build sits next to the file it builds, so the results are right under the button. */}
        <LabButton variant="primary" onClick={build}>
          Build
        </LabButton>
      </div>
      {/* Keeps its tallest height: the "source first" Dockerfile has one step fewer. */}
      <StableHeight>
        <ol className={styles.lines} aria-label="Dockerfile instructions and their build result">
          {model.order.map((id, i) => {
            const step = showResult ? result.steps[i] : undefined;
            const state = !step ? 'idle' : i < anim.index ? step.status : i === anim.index ? 'working' : 'waiting';
            const progress = step && i === anim.index ? Math.min(1, anim.elapsed / phaseMs(step)) : 1;
            return (
              <StepRow
                key={id}
                index={i}
                text={model.instruction(id)}
                step={step}
                state={state}
                progress={progress}
                movable={model.isMovable(id)}
                canUp={model.canMove(id, -1)}
                canDown={model.canMove(id, 1)}
                onMove={(direction) => move(id, direction)}
                registerButton={(direction, el) => {
                  const key = `${id}:${direction}`;
                  if (el) moveButtons.current.set(key, el);
                  else moveButtons.current.delete(key);
                }}
              />
            );
          })}
        </ol>
      </StableHeight>
      <div className={styles.context}>
        <span className={styles.contextTitle}>Build context: the files COPY . . can see</span>
        <ul className={styles.chips}>
          {model.contextFilesForDisplay().map((file) => {
            const ignored = model.isIgnored(file);
            const state = ignored ? 'ignored' : changed.has(file) ? 'changed' : 'same';
            return (
              <li key={file} className={styles.chip} data-state={state}>
                {file}
                {state !== 'same' && <span className="visually-hidden">{ignored ? ' (ignored)' : ' (changed in the last build)'}</span>}
              </li>
            );
          })}
        </ul>
        {model.dockerignore && (
          <p className={styles.contextNote}>
            .dockerignore lists <code>{DOCKERIGNORE_LINES.join(', ')}</code>
          </p>
        )}
      </div>
    </div>
  );

  const controls = (
    <>
      <div className={styles.group}>
        <Segmented label="Step order" value={preset === 'custom' ? ('custom' as OrderPreset) : preset} options={ORDER_OPTIONS} onChange={choosePreset} />
        <p className={styles.panelText}>
          {preset === 'good'
            ? 'Copy package.json and the lock file, install, then copy the rest.'
            : preset === 'naive'
              ? 'Copy everything, then install. Simple, but any edit reaches npm ci.'
              : 'Custom order. Use the arrows next to each step to move it.'}
        </p>
      </div>
      <Toggle label="Use a .dockerignore" hint="Keeps .git/ and node_modules/ out of the build context." checked={model.dockerignore} onChange={toggleIgnore} />
      <div className={styles.group}>
        <Segmented label="Change before the next build" value={change} options={CHANGE_OPTIONS} onChange={setChange} />
        <p className={styles.panelText}>{changeHint(change, model)}</p>
      </div>
    </>
  );

  const missions: Mission[] = (Object.keys(MISSION_TEXT) as MissionId[]).map((id) => ({ id, text: MISSION_TEXT[id], done: model.achieved.has(id) }));

  const readout = (
    <>
      <StatRow>
        <Stat
          label="Build time"
          value={result ? formatSeconds(Math.round((animating ? runningSum : result.totalSeconds) * 10) / 10) : 'Not yet'}
          tone={!result || animating ? 'neutral' : result.failed ? 'error' : result.totalSeconds >= RUN_SECONDS.install ? 'warn' : 'ok'}
          hint="illustrative timings"
        />
        <Stat label="Steps cached" value={result && !animating ? `${cachedCount} of ${buildSteps.length}` : 'Not yet'} />
        <Stat label="Build context" value={formatMb(model.contextSizeMb())} hint="sent to the builder" />
        <Stat label="Builds" value={String(model.builds)} />
      </StatRow>
      <Missions missions={missions} />
    </>
  );

  return (
    <div ref={rootRef}>
      <LabFrame
        title="Build Cache Simulator"
        goal="Order the Dockerfile, make a change and build. See which steps Docker reuses from its cache and which run again."
        stage={stage}
        controls={controls}
        narration={<Narration tone={narration.tone}>{narration.text}</Narration>}
        readout={readout}
        onReset={reset}
      />
    </div>
  );
}

function changeHint(change: ChangeKind, model: BuildCacheModel): string {
  switch (change) {
    case 'none':
      return 'Build the same files again.';
    case 'source':
      return 'Edit src/routes/notes.ts.';
    case 'dependency':
      return 'Run npm install zod: package.json, package-lock.json and node_modules/ change.';
    case 'base':
      return `Change FROM ${model.base} to ${model.otherBase}.`;
    case 'commit':
      return 'Commit your work in git: only files in .git/ change.';
  }
}

type RowState = StepResult['status'] | 'idle' | 'working' | 'waiting';

interface StepRowProps {
  index: number;
  text: string;
  step: StepResult | undefined;
  state: RowState;
  progress: number;
  movable: boolean;
  canUp: boolean;
  canDown: boolean;
  onMove: (direction: -1 | 1) => void;
  registerButton: (direction: -1 | 1, el: HTMLButtonElement | null) => void;
}

function StepRow({ index, text, step, state, progress, movable, canUp, canDown, onMove, registerButton }: StepRowProps) {
  const [keyword, ...rest] = text.split(' ');
  const done = step && state !== 'working' && state !== 'waiting' && state !== 'idle';
  const seconds = step ? step.seconds : 0;
  const showBar = step && (step.status === 'run' || step.status === 'failed') && (state === 'working' || done);
  const width = showBar ? (Math.min(seconds, BAR_MAX_SECONDS) / BAR_MAX_SECONDS) * 100 * (state === 'working' ? progress : 1) : 0;

  let badge = '';
  let time = '';
  if (done && step) {
    badge = BADGE[step.status];
    time = step.status === 'run' || step.status === 'failed' || step.status === 'cached' ? formatSeconds(step.seconds) : '';
  } else if (state === 'working' && step) {
    badge = 'WORKING';
    time = step.status === 'run' || step.status === 'failed' ? formatSeconds(Math.floor(seconds * progress)) : '';
  }

  return (
    <li className={styles.line} data-state={state}>
      <span className={styles.lineNo} aria-hidden="true">
        {index + 1}
      </span>
      <code className={styles.code}>
        <span className={styles.keyword}>{keyword}</span> {rest.join(' ')}
      </code>
      {/* Always present (empty before a build), so a build never makes the rows taller. */}
      <span className={styles.note}>{done && step ? stepNote(step) : ''}</span>
      {showBar && (
        <span className={styles.bar} aria-hidden="true">
          <span className={styles.barFill} data-status={step.status} style={{ width: `${Math.max(width, 1.5)}%` }} />
        </span>
      )}
      <div className={styles.result}>
        {badge && (
          <span className={styles.badge} data-state={done ? step!.status : 'working'}>
            {badge}
          </span>
        )}
        {time && <span className={styles.time}>{time}</span>}
      </div>
      <div className={styles.moves}>
        {movable && (
          <>
            <button
              type="button"
              ref={(el) => registerButton(-1, el)}
              className={styles.moveButton}
              onClick={() => onMove(-1)}
              disabled={!canUp}
              aria-label={`Move ${text} up`}
            >
              <Arrow up />
            </button>
            <button
              type="button"
              ref={(el) => registerButton(1, el)}
              className={styles.moveButton}
              onClick={() => onMove(1)}
              disabled={!canDown}
              aria-label={`Move ${text} down`}
            >
              <Arrow />
            </button>
          </>
        )}
      </div>
    </li>
  );
}

function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
      <path d={up ? 'M2.5 7.5L6 4l3.5 3.5' : 'M2.5 4.5L6 8l3.5-3.5'} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

