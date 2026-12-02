import { useRef, useState } from 'react';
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
  Sparkline,
  Stat,
  StatRow,
  Toggle,
  labStyles,
  useSimulationClock,
  type Mission,
  type StatTone,
} from '../kit';
import {
  ALERT_ERROR_RATE,
  FIRST_ENV_STAGE,
  PipelineModel,
  STAGES,
  STAGE_INDEX,
  STAGE_MS,
  formatLabTime,
  type Commit,
  type Detection,
  type EnvId,
  type MissionId,
  type ReleaseMode,
} from './pipelineModel';
import styles from './PipelineLab.module.css';

const SEED = 7;
const WIDTH = 760;
const HEIGHT = 340;
const COL_W = 80;
const COL_GAP = 4;
const X0 = 4;
const HEAD_Y = 26;
const HEAD_H = 44;
const CARD_Y = 88;
const CARD_W = 74;
const CARD_H = 38;
const CARD_STEP = 43;
const MAX_CARDS = 4;
const STRIP_Y = 272;
const STRIP_H = 62;

/** Each environment gets its own configuration; the image is the same. */
const ENV_DB: Record<Exclude<EnvId, 'prod'>, string> = { dev: 'DB: dev-db', qa: 'DB: qa-db', staging: 'DB: stg-db' };
const ENV_AT_STAGE: Partial<Record<number, EnvId>> = {
  [STAGE_INDEX.dev]: 'dev',
  [STAGE_INDEX.qa]: 'qa',
  [STAGE_INDEX.staging]: 'staging',
  [STAGE_INDEX.prod]: 'prod',
};

const MODES = [
  { value: 'delivery', label: 'Continuous delivery' },
  { value: 'deployment', label: 'Continuous deployment' },
] as const satisfies readonly { value: ReleaseMode; label: string }[];

const DETECTION = [
  { value: 'never', label: 'Never' },
  { value: 'half', label: '50%' },
  { value: 'always', label: 'Always' },
] as const satisfies readonly { value: Detection; label: string }[];

const MISSION_TEXT: Record<MissionId, string> = {
  ship: 'Ship a commit all the way to production. In continuous delivery, you approve it at the gate.',
  blocked: 'Turn on "Break a unit test" and push. Watch the merge get blocked.',
  caught: 'Push a commit with a hidden bug and catch it in QA or staging, before users see it.',
  rollback: 'Let a bug reach production (set the catch chance to Never), then roll back.',
  auto: 'Switch to continuous deployment and ship a commit with no human approval.',
};

const colX = (i: number) => X0 + i * (COL_W + COL_GAP);

export default function PipelineLab() {
  const modelRef = useRef<PipelineModel>(null);
  if (!modelRef.current) modelRef.current = new PipelineModel(SEED);
  const model = modelRef.current;

  const [bug, setBug] = useState(false);
  const [breakTest, setBreakTest] = useState(false);
  const [, setFrame] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.2);
  const reducedMotion = usePrefersReducedMotion();

  const rerender = () => setFrame((f) => (f + 1) % 1_000_000);

  useSimulationClock((dt) => {
    model.step(dt);
    rerender();
  }, inView);

  const act = (fn: () => unknown) => () => {
    fn();
    rerender();
  };

  const reset = () => {
    modelRef.current = new PipelineModel(SEED);
    setBug(false);
    setBreakTest(false);
    rerender();
  };

  const awaiting = model.awaitingApproval;
  const target = model.rollbackTarget;
  const event = model.latestEvent;
  const leadTime = model.averageLeadTime;
  const cfr = model.changeFailureRate;
  const errorPct = model.errorRate * 100;
  const healthTone: StatTone = model.errorRate >= ALERT_ERROR_RATE ? 'error' : model.errorRate >= ALERT_ERROR_RATE / 2.5 ? 'warn' : 'ok';

  const stage = (
    <>
      <SimCanvas width={WIDTH} height={HEIGHT} label="A CI/CD pipeline: commits move from pull request checks through build, tests, an artifact registry, dev, QA, staging, an approval gate and production">
        <GroupBracket from={0} to={FIRST_ENV_STAGE - 1} label="CI: runs for every commit" />
        <GroupBracket from={FIRST_ENV_STAGE} to={STAGES.length - 1} label="Promotion: one release per environment at a time" />

        {STAGES.map((s, i) => (
          <StageHeader key={s.id} index={i} commits={model.commitsAt(i)} model={model} detail={s.id === 'approval' ? (model.mode === 'delivery' ? 'manual' : 'automatic') : s.detail} label={s.label} />
        ))}
        <line className={styles.bracket} x1={X0 + 2} y1={HEAD_Y + HEAD_H + 8} x2={WIDTH - 12} y2={HEAD_Y + HEAD_H + 8} />
        <polygon className={styles.arrow} points={`${WIDTH - 12},${HEAD_Y + HEAD_H + 4} ${WIDTH - 4},${HEAD_Y + HEAD_H + 8} ${WIDTH - 12},${HEAD_Y + HEAD_H + 12}`} />

        {STAGES.map((s, i) => {
          const cards = model.commitsAt(i).sort((a, b) => a.id - b.id);
          const hidden = cards.length - MAX_CARDS;
          return (
            <g key={s.id}>
              {cards.slice(0, MAX_CARDS).map((c, slot) => (
                <CommitCard key={c.id} commit={c} failing={c.status === 'live' && model.isFailedRelease(c.tag)} x={colX(i) + (COL_W - CARD_W) / 2} y={CARD_Y + slot * CARD_STEP} />
              ))}
              {hidden > 0 && (
                <text className={labStyles.svgText} x={colX(i) + COL_W / 2} y={CARD_Y + MAX_CARDS * CARD_STEP + 8} textAnchor="middle">
                  +{hidden} more
                </text>
              )}
            </g>
          );
        })}

        {/* CI summary under the CI columns */}
        <rect className={labStyles.svgSlot} x={colX(0)} y={STRIP_Y} width={colX(FIRST_ENV_STAGE - 1) + COL_W - colX(0)} height={STRIP_H} rx={8} />
        <text className={labStyles.svgText} x={colX(0) + 10} y={STRIP_Y + 17}>
          main →{' '}
          <tspan className={styles.tag}>{model.mainHead}</tspan>
        </text>
        <text className={labStyles.svgText} x={colX(0) + 10} y={STRIP_Y + 34}>
          registry: {model.registry.length} {model.registry.length === 1 ? 'image' : 'images'}, newest{' '}
          <tspan className={styles.tag}>{model.registry[model.registry.length - 1]!.tag}</tspan>
        </text>
        <circle className={styles.bugDot} cx={colX(0) + 14} cy={STRIP_Y + 48} r={3.5} />
        <text className={labStyles.svgText} x={colX(0) + 22} y={STRIP_Y + 51}>
          red dot: this build carries a hidden bug
        </text>

        {/* What each environment is running right now */}
        {STAGES.map((s, i) => {
          if (i < FIRST_ENV_STAGE) return null;
          const env = ENV_AT_STAGE[i];
          const x = colX(i);
          if (!env) {
            return (
              <g key={s.id}>
                <rect className={labStyles.svgSlot} data-tone={awaiting ? 'warn' : 'empty'} x={x} y={STRIP_Y} width={COL_W} height={STRIP_H} rx={8} />
                <text className={labStyles.svgText} x={x + COL_W / 2} y={STRIP_Y + 17} textAnchor="middle">
                  gate
                </text>
                <text className={styles.tag} x={x + COL_W / 2} y={STRIP_Y + 33} textAnchor="middle">
                  {model.mode === 'delivery' ? 'human' : 'automated'}
                </text>
                <text className={styles.small} x={x + COL_W / 2} y={STRIP_Y + 49} textAnchor="middle">
                  {awaiting ? 'needs you' : model.mode === 'delivery' ? 'approval' : 'checks only'}
                </text>
              </g>
            );
          }
          const artifact = model.envs[env];
          const deploying = model.commitsAt(i).some((c) => c.status === 'running' && c.elapsed < STAGE_MS[s.id] * 0.35);
          const tone = env === 'prod' ? (healthTone === 'error' ? 'error' : healthTone === 'warn' ? 'warn' : 'ok') : deploying ? 'accent' : undefined;
          return (
            <g key={s.id}>
              <rect className={labStyles.svgSlot} data-tone={tone} x={x} y={STRIP_Y} width={COL_W} height={STRIP_H} rx={8} />
              <text className={labStyles.svgText} x={x + COL_W / 2} y={STRIP_Y + 17} textAnchor="middle">
                {deploying ? 'deploying' : 'running'}
              </text>
              <text className={styles.tag} x={x + COL_W / 2} y={STRIP_Y + 33} textAnchor="middle">
                {artifact.tag}
              </text>
              {env === 'prod' ? (
                <text className={`${styles.small} ${styles.health}`} data-tone={healthTone} x={x + COL_W / 2} y={STRIP_Y + 50} textAnchor="middle">
                  errors {errorPct.toFixed(1)}%
                </text>
              ) : (
                <text className={styles.small} x={x + COL_W / 2} y={STRIP_Y + 50} textAnchor="middle">
                  {ENV_DB[env]}
                </text>
              )}
            </g>
          );
        })}
      </SimCanvas>
      <div className={styles.ops}>
        <div className={styles.group}>
          <span className={labStyles.controlLabel}>Approval gate</span>
          <p className={styles.panelText}>
            {awaiting ? (
              <>
                <code>{awaiting.tag}</code> passed staging and is waiting for you.
              </>
            ) : model.mode === 'delivery' ? (
              'Nothing is waiting for approval yet.'
            ) : (
              'No person needed: continuous deployment.'
            )}
          </p>
          <ButtonRow>
            <LabButton variant="primary" onClick={act(() => model.approve())} disabled={!awaiting}>
              Approve
            </LabButton>
            <LabButton variant="danger" onClick={act(() => model.reject())} disabled={!awaiting}>
              Reject
            </LabButton>
          </ButtonRow>
        </div>
        <div className={styles.group}>
          <span className={labStyles.controlLabel}>Production</span>
          <p className={styles.panelText}>
            Serving users: <code>{model.serving.tag}</code>.{' '}
            {target && model.canRollback ? (
              <>
                Roll back redeploys <code>{target.tag}</code>, the last good release.
              </>
            ) : model.prodDeploying ? (
              'A deploy is in progress.'
            ) : (
              'No earlier good release to go back to.'
            )}
          </p>
          <ButtonRow>
            <LabButton variant="danger" onClick={act(() => model.rollback())} disabled={!model.canRollback}>
              Roll back
            </LabButton>
          </ButtonRow>
        </div>
      </div>
    </>
  );

  const controls = (
    <>
      <div className={styles.group}>
        <span className={labStyles.controlLabel}>Make a change</span>
        <Toggle label="Include a hidden bug" hint="A bug no unit test covers. Only QA, staging or users can find it." checked={bug} onChange={setBug} />
        <Toggle label="Break a unit test" hint="The pull request checks will fail." checked={breakTest} onChange={setBreakTest} />
        <ButtonRow>
          <LabButton variant="primary" onClick={act(() => model.push({ bug, breakTest }))} disabled={!model.canPush}>
            Push a commit
          </LabButton>
          <LabButton onClick={act(() => model.pushFix())} disabled={!model.canPushFix}>
            Push a fix
          </LabButton>
        </ButtonRow>
      </div>
      <div className={styles.group}>
        <Segmented label="Release mode" value={model.mode} options={MODES} onChange={(m) => act(() => model.setMode(m))()} />
        <p className={styles.panelText}>
          {model.mode === 'delivery' ? 'Every release stops at the gate until a person approves it.' : 'A release that passes every automated check goes straight to production.'}
        </p>
      </div>
      <Segmented label="Chance each test stage (QA, staging) catches a hidden bug" value={model.detection} options={DETECTION} onChange={(d) => act(() => model.setDetection(d))()} />
    </>
  );

  const missions: Mission[] = (Object.keys(MISSION_TEXT) as MissionId[]).map((id) => ({ id, text: MISSION_TEXT[id], done: model.achieved.has(id) }));

  const readout = (
    <>
      <StatRow>
        <Stat label="Lead time" value={leadTime === null ? '—' : `${(leadTime / 1000).toFixed(1)} s`} hint="push to live, average (lab time)" />
        <Stat label="Prod deploys" value={String(model.stats.deploys)} />
        <Stat
          label="Change failure rate"
          value={cfr === null ? '—' : `${Math.round(cfr * 100)}%`}
          tone={cfr === null ? 'neutral' : cfr === 0 ? 'ok' : 'warn'}
          hint={`${model.stats.failedDeploys} of ${model.stats.deploys} deploys failed`}
        />
        <Stat label="Rollbacks" value={String(model.stats.rollbacks)} />
      </StatRow>
      <StatRow>
        <Stat label="Prod error rate" value={`${errorPct.toFixed(1)}%`} tone={healthTone} hint={`alert at ${ALERT_ERROR_RATE * 100}%`} />
        <Sparkline label="Production errors (%)" values={model.errorHistory.map((r) => r * 100)} max={10} threshold={ALERT_ERROR_RATE * 100} />
      </StatRow>
      <div className={styles.group}>
        <span className={styles.logTitle}>Pipeline log</span>
        <StableHeight>
          <ol className={styles.log} aria-label="Pipeline log, newest first">
            {[...model.events]
              .slice(-5)
              .reverse()
              .map((e, i) => (
                <li key={`${e.at}-${i}-${e.text.length}`} data-tone={e.tone}>
                  <time>{formatLabTime(e.at)}</time>
                  <span>{e.text}</span>
                </li>
              ))}
          </ol>
        </StableHeight>
      </div>
      <Missions missions={missions} />
    </>
  );

  return (
    <div ref={rootRef} className={styles.root} data-reduced={reducedMotion}>
      <LabFrame
        title="Pipeline Simulator"
        goal="Push commits and follow each one from pull request to production. Break a test, hide a bug, approve or reject releases, and roll back when production goes wrong."
        stage={stage}
        controls={controls}
        narration={<Narration tone={event.tone}>{event.text}</Narration>}
        readout={readout}
        onReset={reset}
      />
    </div>
  );
}

function GroupBracket({ from, to, label }: { from: number; to: number; label: string }) {
  const x1 = colX(from) + 2;
  const x2 = colX(to) + COL_W - 2;
  return (
    <g>
      <path className={styles.bracket} d={`M${x1} 21 V17 H${x2} V21`} />
      <text className={styles.groupLabel} x={(x1 + x2) / 2} y={12} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

function StageHeader({ index, label, detail, commits, model }: { index: number; label: string; detail: string; commits: readonly Commit[]; model: PipelineModel }) {
  const tone = commits.some((c) => c.status === 'awaiting-approval')
    ? 'warn'
    : commits.some((c) => c.status === 'failed' || c.status === 'rejected' || (c.status === 'live' && model.isFailedRelease(c.tag)))
      ? 'error'
      : commits.some((c) => c.status === 'running')
        ? 'accent'
        : commits.some((c) => c.status === 'live')
          ? 'ok'
          : undefined;
  const x = colX(index);
  return (
    <g>
      <rect className={labStyles.svgSlot} data-tone={tone} x={x} y={HEAD_Y} width={COL_W} height={HEAD_H} rx={8} />
      <text className={styles.headLabel} x={x + COL_W / 2} y={HEAD_Y + 18} textAnchor="middle">
        {label}
      </text>
      <text className={labStyles.svgText} x={x + COL_W / 2} y={HEAD_Y + 33} textAnchor="middle">
        {detail}
      </text>
    </g>
  );
}

function CommitCard({ commit, failing, x, y }: { commit: Commit; failing: boolean; x: number; y: number }) {
  const stageId = STAGES[commit.stage]!.id;
  const duration = STAGE_MS[stageId];
  const progress = Math.min(1, commit.elapsed / duration);
  const tone = failing ? 'error' : cardTone(commit);
  return (
    <g className={styles.card} style={{ transform: `translate(${x}px, ${y}px)` }}>
      <rect className={labStyles.svgSlot} data-tone={tone} width={CARD_W} height={CARD_H} rx={6} />
      <text className={styles.sha} x={7} y={15}>
        {commit.sha}
      </text>
      {commit.bugs.length > 0 && <circle className={styles.bugDot} cx={CARD_W - 8} cy={10} r={3.5} />}
      <text className={labStyles.svgText} x={7} y={29}>
        {failing ? 'failing' : statusText(commit)}
      </text>
      {commit.isFix && (
        <text className={styles.small} x={CARD_W - 6} y={29} textAnchor="end">
          fix
        </text>
      )}
      {commit.status === 'running' && (
        <>
          <rect className={labStyles.svgBarTrack} x={6} y={33} width={CARD_W - 12} height={2.5} rx={1.25} />
          <rect className={styles.progress} x={6} y={33} width={(CARD_W - 12) * progress} height={2.5} rx={1.25} />
        </>
      )}
    </g>
  );
}

function cardTone(c: Commit): 'accent' | 'warn' | 'error' | 'ok' | undefined {
  switch (c.status) {
    case 'running':
      return 'accent';
    case 'awaiting-approval':
      return 'warn';
    case 'failed':
    case 'rejected':
      return 'error';
    case 'live':
      return 'ok';
    case 'waiting':
      return undefined;
  }
}

function statusText(c: Commit): string {
  const stage = STAGES[c.stage]!.id;
  switch (c.status) {
    case 'waiting':
      return 'waiting';
    case 'awaiting-approval':
      return 'awaiting';
    case 'failed':
      return stage === 'pr' ? 'blocked' : 'bug found';
    case 'rejected':
      return 'rejected';
    case 'live':
      return 'live';
    case 'running':
      break;
  }
  switch (stage) {
    case 'pr':
      return 'checking';
    case 'build':
      return 'building';
    case 'test':
      return 'testing';
    case 'artifact':
      return 'pushing';
    case 'approval':
      return 'auto check';
    case 'prod':
      return 'deploying';
    default:
      return c.elapsed < STAGE_MS[stage] * 0.35 ? 'deploying' : 'testing';
  }
}
