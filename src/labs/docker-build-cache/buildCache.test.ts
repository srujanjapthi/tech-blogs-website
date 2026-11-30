import { describe, expect, it } from 'vitest';
import {
  BASE_IMAGES,
  BuildCacheModel,
  COPY_SOURCE_UNIGNORED_SECONDS,
  FAST_SOURCE_SECONDS,
  MISSION_TEXT,
  RUN_SECONDS,
  describeBuild,
  stepNote,
  type BuildResult,
  type MissionId,
  type StepId,
  type StepStatus,
} from './buildCacheModel';

const statuses = (r: BuildResult): Partial<Record<StepId, StepStatus>> => Object.fromEntries(r.steps.map((s) => [s.id, s.status]));
const step = (r: BuildResult, id: StepId) => {
  const s = r.steps.find((x) => x.id === id);
  if (!s) throw new Error(`no step ${id}`);
  return s;
};

/** A model that has already done one cold build in the given order. */
function warm(preset: 'good' | 'naive' = 'good', dockerignore = false): BuildCacheModel {
  const m = new BuildCacheModel();
  m.setPreset(preset);
  m.setDockerignore(dockerignore);
  m.build('none');
  return m;
}

describe('BuildCacheModel: basic cache rules', () => {
  it('runs every step on the first build, then reuses every step when nothing changed', () => {
    const m = new BuildCacheModel();
    const cold = m.build('none');
    expect(cold.steps.filter((s) => s.id !== 'cmd').every((s) => s.status === 'run' && s.reason === 'cold')).toBe(true);
    expect(cold.totalSeconds).toBe(RUN_SECONDS.from + RUN_SECONDS.workdir + RUN_SECONDS['copy-manifests'] + RUN_SECONDS.install + COPY_SOURCE_UNIGNORED_SECONDS + RUN_SECONDS.build);

    const again = m.build('none');
    expect(again.steps.filter((s) => s.id !== 'cmd').every((s) => s.status === 'cached')).toBe(true);
    expect(again.totalSeconds).toBe(0);
  });

  it('treats CMD as image metadata, not a build step', () => {
    const r = warm().build('none');
    expect(step(r, 'cmd').status).toBe('config');
    expect(step(r, 'cmd').seconds).toBe(0);
  });

  it('keys COPY by the checksums of the files it copies', () => {
    const m = warm('good');
    const r = m.build('source');
    // The manifest COPY does not copy src/, so its inputs are unchanged.
    expect(step(r, 'copy-manifests').status).toBe('cached');
    expect(step(r, 'copy-source').status).toBe('run');
    expect(step(r, 'copy-source').reason).toBe('files');
    expect(step(r, 'copy-source').changedFiles).toEqual(['src/']);
  });

  it('keys RUN by its command text only: npm ci stays cached when only later files change', () => {
    const r = warm('good').build('source');
    expect(step(r, 'install').status).toBe('cached');
    expect(stepNote(step(r, 'install'))).toBe('Same instruction, earlier layers reused');
  });

  it('runs every step after a miss, even ones whose own instruction is unchanged', () => {
    const r = warm('good').build('source');
    expect(step(r, 'build').status).toBe('run');
    expect(step(r, 'build').reason).toBe('earlier');
    expect(stepNote(step(r, 'build'))).toBe('An earlier layer changed');
  });

  it('invalidates everything when the base image tag changes', () => {
    const m = warm('good');
    const r = m.build('base');
    expect(r.base).toBe(BASE_IMAGES[1]);
    expect(step(r, 'from').text).toBe(`FROM ${BASE_IMAGES[1]}`);
    expect(step(r, 'from').reason).toBe('instruction');
    expect(r.steps.filter((s) => s.id !== 'cmd').every((s) => s.status === 'run')).toBe(true);
    expect(r.steps.filter((s) => s.id !== 'from' && s.id !== 'cmd').every((s) => s.reason === 'earlier')).toBe(true);
  });

  it('keeps older cache entries, so switching back to the earlier base image hits again', () => {
    const m = warm('good');
    m.build('base');
    const back = m.build('base');
    expect(back.base).toBe(BASE_IMAGES[0]);
    expect(back.steps.filter((s) => s.id !== 'cmd').every((s) => s.status === 'cached')).toBe(true);
  });
});

describe('BuildCacheModel: layer order', () => {
  it('with manifests first, a source edit only reruns COPY . . and the build', () => {
    const r = warm('good').build('source');
    expect(statuses(r)).toEqual({ from: 'cached', workdir: 'cached', 'copy-manifests': 'cached', install: 'cached', 'copy-source': 'run', build: 'run', cmd: 'config' });
    expect(r.totalSeconds).toBe(COPY_SOURCE_UNIGNORED_SECONDS + RUN_SECONDS.build);
    expect(r.totalSeconds).toBeLessThan(FAST_SOURCE_SECONDS);
  });

  it('with source first, a source edit reruns npm ci', () => {
    const r = warm('naive').build('source');
    expect(statuses(r)).toEqual({ from: 'cached', workdir: 'cached', 'copy-source': 'run', install: 'run', build: 'run', cmd: 'config' });
    expect(step(r, 'install').reason).toBe('earlier');
    expect(r.totalSeconds).toBeGreaterThan(RUN_SECONDS.install);
  });

  it('with manifests first, adding a dependency reruns the manifest COPY and npm ci', () => {
    const r = warm('good').build('dependency');
    expect(step(r, 'copy-manifests').status).toBe('run');
    expect(step(r, 'copy-manifests').changedFiles).toEqual(['package.json', 'package-lock.json']);
    expect(step(r, 'install').status).toBe('run');
  });

  it('reports the presets and a custom order', () => {
    const m = new BuildCacheModel();
    expect(m.preset).toBe('good');
    m.setPreset('naive');
    expect(m.preset).toBe('naive');
    expect(m.order).toEqual(['from', 'workdir', 'copy-source', 'install', 'build', 'cmd']);
    m.setPreset('good');
    m.move('copy-source', -1);
    expect(m.preset).toBe('custom');
  });

  it('keeps FROM and WORKDIR at the top and CMD at the bottom', () => {
    const m = new BuildCacheModel();
    expect(m.move('from', 1)).toBe(false);
    expect(m.move('workdir', 1)).toBe(false);
    expect(m.move('cmd', -1)).toBe(false);
    expect(m.canMove('copy-manifests', -1)).toBe(false);
    expect(m.canMove('build', 1)).toBe(false);
    expect(m.move('install', -1)).toBe(true);
    expect(m.order).toEqual(['from', 'workdir', 'install', 'copy-manifests', 'copy-source', 'build', 'cmd']);
  });

  it('fails a RUN step whose files are not in the image yet, and skips the rest', () => {
    const m = new BuildCacheModel();
    m.move('install', -1); // npm ci before package.json is copied
    const r = m.build('none');
    expect(r.failed?.id).toBe('install');
    expect(step(r, 'install').status).toBe('failed');
    expect(step(r, 'copy-manifests').status).toBe('skipped');
    expect(step(r, 'cmd').status).toBe('skipped');
    expect(describeBuild(r).tone).toBe('error');
  });

  it('caches the steps before a failure but not the failed step', () => {
    const m = new BuildCacheModel();
    m.move('install', -1);
    m.build('none');
    const again = m.build('none');
    expect(step(again, 'from').status).toBe('cached');
    expect(step(again, 'workdir').status).toBe('cached');
    expect(step(again, 'install').status).toBe('failed');
  });

  it('fails the build step when the source has not been copied yet', () => {
    const m = new BuildCacheModel();
    m.move('build', -1); // build before COPY . .
    const r = m.build('none');
    expect(r.failed?.id).toBe('build');
    expect(r.failed?.failure).toContain('source code');
  });

  it('counts the Dockerfile as part of the build context that COPY . . copies', () => {
    const m = new BuildCacheModel();
    m.move('copy-source', -1);
    m.move('copy-source', -1); // COPY . . first, then manifests, npm ci, build
    m.build('none');
    m.move('install', -1); // the steps up to COPY . . are unchanged, but the Dockerfile text changed
    const r = m.build('none');
    expect(step(r, 'from').status).toBe('cached');
    expect(step(r, 'workdir').status).toBe('cached');
    expect(step(r, 'copy-source').status).toBe('run');
    expect(step(r, 'copy-source').changedFiles).toEqual(['Dockerfile']);
  });

  it('marks an instruction that is new at a position as an instruction miss', () => {
    const m = warm('good');
    m.setPreset('naive');
    const r = m.build('none');
    expect(step(r, 'workdir').status).toBe('cached');
    expect(step(r, 'copy-source').reason).toBe('instruction');
  });
});

describe('BuildCacheModel: .dockerignore', () => {
  it('without .dockerignore, a git commit busts COPY . . even though no source changed', () => {
    const r = warm('good').build('commit');
    expect(step(r, 'copy-source').status).toBe('run');
    expect(step(r, 'copy-source').changedFiles).toEqual(['.git/']);
    expect(step(r, 'build').status).toBe('run');
    expect(describeBuild(r).text).toContain('.dockerignore');
  });

  it('turning .dockerignore on changes the context once, then a git commit keeps every step cached', () => {
    const m = warm('good');
    m.setDockerignore(true);
    expect(m.hasUnbuiltEdits).toBe(true);
    const first = m.build('none');
    expect(step(first, 'copy-source').status).toBe('run');
    expect(step(first, 'copy-source').changedFiles).toEqual(['.dockerignore', '.git/', 'node_modules/']);

    const commit = m.build('commit');
    expect(commit.steps.every((s) => s.status === 'cached' || s.status === 'config')).toBe(true);
  });

  it('keeps node_modules/ and .git/ out of the context and makes COPY . . faster', () => {
    const m = new BuildCacheModel();
    expect(m.contextFiles()).toContain('node_modules/');
    const big = m.contextSizeMb();
    m.setDockerignore(true);
    expect(m.contextFiles()).not.toContain('node_modules/');
    expect(m.contextFiles()).not.toContain('.git/');
    expect(m.contextSizeMb()).toBeLessThan(big / 10);
    const r = m.build('none');
    expect(step(r, 'copy-source').seconds).toBe(RUN_SECONDS['copy-source']);
  });
});

describe('BuildCacheModel: missions and copy', () => {
  it('makes every mission achievable', () => {
    const m = new BuildCacheModel();
    m.build('none');
    m.build('source');
    expect(m.achieved.has('fast-source')).toBe(true);
    m.build('dependency');
    expect(m.achieved.has('dependency')).toBe(true);
    m.setPreset('naive');
    m.build('none');
    m.build('source');
    expect(m.achieved.has('slow-source')).toBe(true);
    m.build('base');
    expect(m.achieved.has('base')).toBe(true);
    m.setDockerignore(true);
    m.build('none');
    m.build('commit');
    expect(m.achieved.has('ignore')).toBe(true);
    expect(m.achieved.size).toBe(Object.keys(MISSION_TEXT).length);
  });

  it('does not tick the fast mission for a source edit in the source-first order', () => {
    const m = warm('naive', true);
    m.build('source');
    expect(m.achieved.has('fast-source' as MissionId)).toBe(false);
  });

  it('writes narration without em dashes or exclamation marks', () => {
    const results: BuildResult[] = [];
    const m = new BuildCacheModel();
    results.push(m.build('none'), m.build('none'), m.build('source'), m.build('dependency'), m.build('commit'), m.build('base'), m.build('base'));
    m.setPreset('naive');
    results.push(m.build('none'), m.build('source'));
    m.setDockerignore(true);
    results.push(m.build('none'), m.build('commit'));
    const broken = new BuildCacheModel();
    broken.move('install', -1);
    results.push(broken.build('none'));
    for (const r of results) {
      const { text } = describeBuild(r);
      expect(text).not.toMatch(/[—–!]/);
      for (const s of r.steps) expect(stepNote(s)).not.toMatch(/[—–!]/);
    }
  });
});
