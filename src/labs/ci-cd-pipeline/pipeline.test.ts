import { describe, expect, it } from 'vitest';
import { ALERT_ERROR_RATE, BASE_ERROR_RATE, PipelineModel, STAGE_INDEX, type Commit } from './pipelineModel';

const TICK = 50;

function run(model: PipelineModel, ms: number): void {
  for (let t = 0; t < ms; t += TICK) model.step(TICK);
}

/** Steps until the condition holds, failing the test if it never does. */
function runUntil(model: PipelineModel, condition: () => boolean, maxMs = 60_000): void {
  for (let t = 0; t < maxMs; t += TICK) {
    if (condition()) return;
    model.step(TICK);
  }
  if (!condition()) throw new Error('condition never became true');
}

function shipToGate(model: PipelineModel, commit: Commit): void {
  runUntil(model, () => commit.status === 'awaiting-approval');
}

describe('PipelineModel', () => {
  it('starts with every environment on the same baseline artifact', () => {
    const m = new PipelineModel(1);
    const tags = Object.values(m.envs).map((a) => a.tag);
    expect(new Set(tags).size).toBe(1);
    expect(m.errorRate).toBe(BASE_ERROR_RATE);
  });

  it('is deterministic for a given seed', () => {
    const a = new PipelineModel(3);
    const b = new PipelineModel(3);
    expect(a.push()?.sha).toBe(b.push()?.sha);
  });

  it('moves a clean commit through CI and every environment, then stops at the approval gate', () => {
    const m = new PipelineModel(1);
    const c = m.push()!;
    expect(c.stage).toBe(STAGE_INDEX.pr);
    runUntil(m, () => c.stage === STAGE_INDEX.build);
    expect(c.merged).toBe(true);
    expect(m.mainHead).toBe(c.sha);
    shipToGate(m, c);
    expect(c.stage).toBe(STAGE_INDEX.approval);
    expect(m.registry.map((a) => a.tag)).toContain(c.tag);
    // Build once, deploy many: the same artifact runs in dev, QA and staging.
    expect(m.envs.dev.tag).toBe(c.tag);
    expect(m.envs.qa.tag).toBe(c.tag);
    expect(m.envs.staging.tag).toBe(c.tag);
    expect(m.envs.prod.tag).not.toBe(c.tag);
    // Continuous delivery waits for a person, however long that takes.
    run(m, 20_000);
    expect(c.status).toBe('awaiting-approval');
    expect(m.stats.deploys).toBe(0);
  });

  it('ships to production after approval, with the same digest that was tested', () => {
    const m = new PipelineModel(1);
    const c = m.push()!;
    shipToGate(m, c);
    expect(m.approve()).toBe(true);
    runUntil(m, () => c.status === 'live');
    expect(m.envs.prod.tag).toBe(c.tag);
    expect(m.envs.prod.digest).toBe(m.envs.staging.digest);
    expect(m.stats.deploys).toBe(1);
    expect(m.stats.leadTimes).toHaveLength(1);
    expect(m.averageLeadTime).toBeGreaterThan(0);
    expect(m.achieved.has('ship')).toBe(true);
    expect(m.achieved.has('auto')).toBe(false);
    // Finished cards linger, then leave the board.
    run(m, 5_000);
    expect(m.commits).toHaveLength(0);
  });

  it('blocks the merge when a unit test fails', () => {
    const m = new PipelineModel(1);
    const head = m.mainHead;
    const c = m.push({ breakTest: true, bug: true })!;
    run(m, 10_000);
    expect(c.status).toBe('failed');
    expect(c.stage).toBe(STAGE_INDEX.pr);
    expect(c.merged).toBe(false);
    expect(m.mainHead).toBe(head);
    expect(m.mainBugs).toHaveLength(0);
    expect(m.registry).toHaveLength(1);
    expect(m.achieved.has('blocked')).toBe(true);
  });

  it('catches a hidden bug in QA and stops promotion', () => {
    const m = new PipelineModel(1);
    m.setDetection('always');
    const before = m.envs.staging.tag;
    const c = m.push({ bug: true })!;
    runUntil(m, () => c.status === 'failed');
    expect(c.stage).toBe(STAGE_INDEX.qa);
    expect(m.envs.staging.tag).toBe(before);
    expect(m.envs.prod.tag).toBe(before);
    expect(m.knownBugs).toEqual([c.sha]);
    expect(m.canPushFix).toBe(true);
    expect(m.achieved.has('caught')).toBe(true);
  });

  it('lets later commits inherit a bug from main until a fix is merged', () => {
    const m = new PipelineModel(1);
    m.setDetection('always');
    const buggy = m.push({ bug: true })!;
    runUntil(m, () => buggy.status === 'failed');
    const inherits = m.push()!;
    runUntil(m, () => inherits.merged);
    expect(inherits.bugs).toEqual([buggy.sha]);
    const fix = m.pushFix()!;
    expect(fix.isFix).toBe(true);
    runUntil(m, () => fix.merged);
    expect(fix.bugs).toEqual([]);
    expect(m.mainBugs).toEqual([]);
    expect(m.canPushFix).toBe(false);
    const after = m.push()!;
    runUntil(m, () => after.merged);
    expect(after.bugs).toEqual([]);
  });

  it('lets a bug reach production when testing misses it, then rolls back to the last good artifact', () => {
    const m = new PipelineModel(1);
    m.setDetection('never');
    const good = m.prodReleases[0]!;
    const c = m.push({ bug: true })!;
    shipToGate(m, c);
    m.approve();
    runUntil(m, () => c.status === 'live');
    runUntil(m, () => m.errorRate >= ALERT_ERROR_RATE);
    run(m, 200);
    expect(m.stats.failedDeploys).toBe(1);
    expect(m.changeFailureRate).toBe(1);
    expect(m.knownBugs).toEqual([c.sha]);
    expect(m.rollbackTarget?.tag).toBe(good.tag);
    expect(m.rollback()).toBe(true);
    expect(m.envs.prod.tag).toBe(good.tag);
    expect(m.stats.rollbacks).toBe(1);
    expect(m.achieved.has('rollback')).toBe(true);
    run(m, 8_000);
    expect(m.errorRate).toBeLessThan(ALERT_ERROR_RATE / 4);
    // Rolling back a second time has nowhere to go: the only good release is already running.
    expect(m.canRollback).toBe(false);
  });

  it('marks a live release as failed only once production shows the bug', () => {
    const m = new PipelineModel(2);
    m.setDetection('never');
    const good = m.push()!;
    shipToGate(m, good);
    m.approve();
    runUntil(m, () => good.status === 'live');
    run(m, 2_000);
    expect(m.isFailedRelease(good.tag)).toBe(false);
    const bad = m.push({ bug: true })!;
    shipToGate(m, bad);
    m.approve();
    runUntil(m, () => bad.status === 'live');
    expect(m.isFailedRelease(bad.tag)).toBe(false);
    runUntil(m, () => m.errorRate >= ALERT_ERROR_RATE);
    expect(m.isFailedRelease(bad.tag)).toBe(true);
    expect(m.isFailedRelease(good.tag)).toBe(false);
  });

  it('at 50%, QA and staging each get their own chance, so about 3 in 4 bugs are caught', () => {
    let caught = 0;
    const runs = 40;
    for (let seed = 1; seed <= runs; seed++) {
      const m = new PipelineModel(seed);
      const c = m.push({ bug: true })!;
      runUntil(m, () => c.status === 'failed' || c.status === 'awaiting-approval');
      if (c.status === 'failed') caught++;
    }
    expect(caught / runs).toBeGreaterThan(0.55);
    expect(caught / runs).toBeLessThan(0.95);
  });

  it('only shows production errors once the buggy release is serving users', () => {
    const m = new PipelineModel(1);
    m.setDetection('never');
    const c = m.push({ bug: true })!;
    shipToGate(m, c);
    m.approve();
    runUntil(m, () => c.stage === STAGE_INDEX.prod);
    while (c.status === 'running') {
      expect(m.errorRate).toBeCloseTo(BASE_ERROR_RATE, 6);
      m.step(TICK);
    }
    expect(m.serving.tag).toBe(c.tag);
    runUntil(m, () => m.errorRate >= ALERT_ERROR_RATE);
  });

  it('cannot roll back while a production deploy is in progress', () => {
    const m = new PipelineModel(1);
    const c = m.push()!;
    shipToGate(m, c);
    m.approve();
    runUntil(m, () => c.stage === STAGE_INDEX.prod);
    expect(m.prodDeploying).toBe(true);
    expect(m.rollback()).toBe(false);
  });

  it('rejecting at the gate keeps the release out of production', () => {
    const m = new PipelineModel(1);
    const prod = m.envs.prod.tag;
    const c = m.push()!;
    shipToGate(m, c);
    expect(m.reject()).toBe(true);
    run(m, 5_000);
    expect(m.envs.prod.tag).toBe(prod);
    expect(m.stats.rejected).toBe(1);
    expect(m.stats.deploys).toBe(0);
  });

  it('ships automatically in continuous deployment mode', () => {
    const m = new PipelineModel(1);
    m.setMode('deployment');
    const c = m.push()!;
    runUntil(m, () => c.status === 'live');
    expect(c.autoApproved).toBe(true);
    expect(m.achieved.has('auto')).toBe(true);
  });

  it('releases a waiting commit when the mode switches to continuous deployment', () => {
    const m = new PipelineModel(1);
    const c = m.push()!;
    shipToGate(m, c);
    m.setMode('deployment');
    runUntil(m, () => c.status === 'live');
    expect(m.achieved.has('auto')).toBe(true);
  });

  it('lets each environment handle one release at a time, so a later commit queues', () => {
    const m = new PipelineModel(1);
    const first = m.push()!;
    run(m, 400);
    const second = m.push()!;
    shipToGate(m, first);
    runUntil(m, () => second.stage === STAGE_INDEX.staging && second.status === 'waiting');
    run(m, 5_000);
    expect(second.stage).toBe(STAGE_INDEX.staging);
    expect(second.status).toBe('waiting');
    m.approve();
    // As soon as the first release leaves the gate, the second one takes its place.
    runUntil(m, () => second.status === 'awaiting-approval');
    expect(first.stage).toBe(STAGE_INDEX.prod);
    runUntil(m, () => first.status === 'live');
    expect(second.status).toBe('awaiting-approval');
  });

  it('limits how many commits can be in flight', () => {
    const m = new PipelineModel(1);
    for (let i = 0; i < 6; i++) expect(m.push()).not.toBeNull();
    expect(m.canPush).toBe(false);
    expect(m.push()).toBeNull();
  });

  it('catches a bug some of the time at 50% detection', () => {
    let caught = 0;
    let missed = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const m = new PipelineModel(seed);
      m.setMode('deployment');
      const c = m.push({ bug: true })!;
      runUntil(m, () => c.status === 'failed' || c.status === 'live');
      if (c.status === 'failed') caught++;
      else missed++;
    }
    expect(caught).toBeGreaterThan(0);
    expect(missed).toBeGreaterThan(0);
  });

  it('makes every mission achievable in one session', () => {
    const m = new PipelineModel(7);
    // Blocked by a failing test.
    m.push({ breakTest: true });
    // Ship with approval.
    const a = m.push()!;
    shipToGate(m, a);
    m.approve();
    runUntil(m, () => a.status === 'live');
    // Catch a bug before users see it.
    m.setDetection('always');
    const b = m.push({ bug: true })!;
    runUntil(m, () => b.status === 'failed');
    // Fix it, then let an untested bug through with continuous deployment and roll it back.
    const fix = m.pushFix()!;
    runUntil(m, () => fix.merged);
    m.setDetection('never');
    m.setMode('deployment');
    runUntil(m, () => fix.status === 'live');
    const c = m.push({ bug: true })!;
    runUntil(m, () => c.status === 'live');
    runUntil(m, () => m.errorRate >= ALERT_ERROR_RATE);
    expect(m.rollback()).toBe(true);
    expect([...m.achieved].sort()).toEqual(['auto', 'blocked', 'caught', 'rollback', 'ship']);
  });
});
