import { describe, expect, it } from 'vitest';
import {
  MISSION_IDS,
  NEW_VERSION,
  OLD_VERSION,
  PROGRESS_DEADLINE_MS,
  RollingUpdateModel,
  STEP_MS,
  STRATEGY_OPTIONS,
  parseIntOrPercent,
  resolveFenceposts,
  scaledValue,
  validateStrategy,
  type StrategyValue,
} from './rollingUpdateModel';

/** Step tick by tick, checking the rolling update limits after every tick. */
function runChecked(m: RollingUpdateModel, ms: number, floor = m.minAvailable) {
  for (let t = 0; t < ms; t += STEP_MS) {
    m.advance(STEP_MS);
    expect(m.totalReplicas).toBeLessThanOrEqual(m.maxTotal);
    expect(m.totalPods).toBeLessThanOrEqual(m.maxTotal);
    expect(m.availableCount).toBeGreaterThanOrEqual(floor);
  }
}

function runUntilComplete(m: RollingUpdateModel, limitMs = 120_000) {
  let t = 0;
  while (m.rolling && t < limitMs) {
    runChecked(m, 100);
    t += 100;
  }
  expect(m.rolling).toBe(false);
}

describe('strategy rounding', () => {
  it('parses integers and percentages', () => {
    expect(parseIntOrPercent('2')).toEqual({ kind: 'int', value: 2 });
    expect(parseIntOrPercent('25%')).toEqual({ kind: 'percent', value: 25 });
  });

  it('rounds maxSurge up and maxUnavailable down', () => {
    expect(scaledValue(parseIntOrPercent('25%'), 3, true)).toBe(1);
    expect(scaledValue(parseIntOrPercent('25%'), 3, false)).toBe(0);
    expect(resolveFenceposts('25%', '25%', 3)).toEqual({ surge: 1, unavailable: 0, bumped: false });
    expect(resolveFenceposts('25%', '25%', 10)).toEqual({ surge: 3, unavailable: 2, bumped: false });
    expect(resolveFenceposts('50%', '50%', 5)).toEqual({ surge: 3, unavailable: 2, bumped: false });
  });

  it('defaults of 25% on 4 replicas allow 5 Pods and require 3 available', () => {
    const m = new RollingUpdateModel();
    expect(m.fenceposts).toEqual({ surge: 1, unavailable: 1, bumped: false });
    expect(m.maxTotal).toBe(5);
    expect(m.minAvailable).toBe(3);
  });

  it('sets maxUnavailable to 1 when both resolve to 0', () => {
    expect(resolveFenceposts('0', '25%', 3)).toEqual({ surge: 0, unavailable: 1, bumped: true });
  });

  it('caps maxUnavailable at the replica count', () => {
    expect(resolveFenceposts('1', '2', 1).unavailable).toBe(1);
  });

  it('rejects maxSurge and maxUnavailable both written as 0', () => {
    expect(validateStrategy('0', '0')).toMatch(/may not be 0/);
    expect(validateStrategy('0', '25%')).toBeNull();
    const m = new RollingUpdateModel({ maxSurge: '0', maxUnavailable: '0' });
    expect(m.canRollOut).toBe(false);
    expect(m.rollOut()).toBe(false);
  });
});

describe('RollingUpdateModel: rollout', () => {
  it('starts with one ReplicaSet of 1.4.2, fully available', () => {
    const m = new RollingUpdateModel();
    expect(m.replicaSets).toHaveLength(1);
    expect(m.availableCount).toBe(4);
    expect(m.status.text).toBe('deployment "notes-api" successfully rolled out');
  });

  it('creates a new ReplicaSet and swaps every Pod within the limits', () => {
    const m = new RollingUpdateModel();
    expect(m.rollOut()).toBe(true);
    expect(m.rs(NEW_VERSION)?.revision).toBe(2);
    runUntilComplete(m);
    expect(m.rs(NEW_VERSION)!.replicas).toBe(4);
    expect(m.availableIn(m.rs(NEW_VERSION)!)).toBe(4);
    expect(m.rs(OLD_VERSION)!.replicas).toBe(0);
    expect(m.status.done).toBe(true);
    expect(m.missions.has('complete')).toBe(true);
  });

  it('follows the real first steps with 25%/25% on 4 replicas', () => {
    const m = new RollingUpdateModel();
    m.rollOut();
    runChecked(m, 450); // first sync: scale up new by 1 (total 5)
    expect([m.rs(OLD_VERSION)!.replicas, m.rs(NEW_VERSION)!.replicas]).toEqual([4, 1]);
    runChecked(m, 400); // second sync: 4 available > 3, scale old down by 1
    expect([m.rs(OLD_VERSION)!.replicas, m.rs(NEW_VERSION)!.replicas]).toEqual([3, 1]);
    runChecked(m, 400); // third sync: room under the surge limit again
    expect([m.rs(OLD_VERSION)!.replicas, m.rs(NEW_VERSION)!.replicas]).toEqual([3, 2]);
    runChecked(m, 800); // blocked until a new Pod is ready
    expect([m.rs(OLD_VERSION)!.replicas, m.rs(NEW_VERSION)!.replicas]).toEqual([3, 2]);
    expect(m.availableCount).toBe(3);
  });

  it('holds the limits for every strategy and replica count', () => {
    for (const replicas of [1, 2, 3, 4, 7, 10]) {
      for (const surge of STRATEGY_OPTIONS) {
        for (const unavailable of STRATEGY_OPTIONS) {
          const m = new RollingUpdateModel({ replicas, maxSurge: surge as StrategyValue, maxUnavailable: unavailable as StrategyValue, readyDelayMs: 1000 });
          if (!m.canRollOut) {
            expect(surge === '0' && unavailable === '0').toBe(true);
            continue;
          }
          m.rollOut();
          runUntilComplete(m);
        }
      }
    }
  });

  it('never drops below the replica count with maxUnavailable 0', () => {
    const m = new RollingUpdateModel({ maxSurge: '1', maxUnavailable: '0' });
    m.rollOut();
    runChecked(m, 1000, 4);
    runUntilComplete(m);
    expect(m.missions.has('noDip')).toBe(true);
  });

  it('starts several new Pods at once with a larger maxSurge', () => {
    const m = new RollingUpdateModel({ maxSurge: '50%' });
    m.rollOut();
    let most = 0;
    for (let t = 0; t < 3000; t += STEP_MS) {
      m.advance(STEP_MS);
      most = Math.max(most, m.startingNew);
    }
    expect(most).toBeGreaterThanOrEqual(3);
    expect(m.missions.has('surge')).toBe(true);
  });

  it('reports kubectl rollout status messages along the way', () => {
    const m = new RollingUpdateModel();
    m.rollOut();
    runChecked(m, 450);
    expect(m.status.text).toBe('Waiting for deployment "notes-api" rollout to finish: 1 out of 4 new replicas have been updated...');
    runUntilComplete(m);
    expect(m.status.text).toBe('deployment "notes-api" successfully rolled out');
  });

  it('keeps old ReplicaSets at 0 for rollback', () => {
    const m = new RollingUpdateModel();
    m.rollOut();
    runUntilComplete(m);
    expect(m.replicaSets).toHaveLength(2);
    expect(m.canRollBack).toBe(true);
  });

  it('scales the single ReplicaSet directly when no rollout runs, and locks during one', () => {
    const m = new RollingUpdateModel();
    expect(m.setReplicas(6)).toBe(true);
    expect(m.rs(OLD_VERSION)!.replicas).toBe(6);
    m.rollOut();
    expect(m.setReplicas(2)).toBe(false);
    expect(m.setStrategy({ maxSurge: '2' })).toBe(false);
    expect(m.setBroken(true)).toBe(false);
  });
});

describe('RollingUpdateModel: broken version and rollback', () => {
  it('stalls without going below the floor, then reports the progress deadline', () => {
    const m = new RollingUpdateModel();
    m.setBroken(true);
    m.rollOut();
    runChecked(m, 4000);
    expect([m.rs(OLD_VERSION)!.replicas, m.rs(NEW_VERSION)!.replicas]).toEqual([3, 2]);
    expect(m.availableCount).toBe(3);
    expect(m.availableIn(m.rs(NEW_VERSION)!)).toBe(0);
    runChecked(m, PROGRESS_DEADLINE_MS);
    expect(m.deadlineExceeded).toBe(true);
    expect(m.status.text).toBe('error: deployment "notes-api" exceeded its progress deadline');
    expect(m.missions.has('stall')).toBe(true);
    // Kubernetes does not roll back on its own.
    expect(m.template).toBe(NEW_VERSION);
  });

  it('with maxUnavailable 0, a broken version takes no capacity at all', () => {
    const m = new RollingUpdateModel({ maxSurge: '1', maxUnavailable: '0' });
    m.setBroken(true);
    m.rollOut();
    runChecked(m, 8000, 4);
    expect(m.rs(OLD_VERSION)!.replicas).toBe(4);
  });

  it('rolls back: the old ReplicaSet gets a new revision and the broken Pods go first', () => {
    const m = new RollingUpdateModel();
    m.setBroken(true);
    m.rollOut();
    runChecked(m, 4000);
    expect(m.rollBack()).toBe(true);
    expect(m.template).toBe(OLD_VERSION);
    expect(m.rs(OLD_VERSION)!.revision).toBe(3);
    runChecked(m, 450);
    // The unhealthy 1.5.0 Pods are removed first, which costs no capacity.
    expect(m.rs(NEW_VERSION)!.replicas).toBe(0);
    runUntilComplete(m);
    expect(m.availableIn(m.rs(OLD_VERSION)!)).toBe(4);
    expect(m.missions.has('undo')).toBe(true);
  });

  it('can roll forward again after a rollback, reusing the 1.5.0 ReplicaSet', () => {
    const m = new RollingUpdateModel();
    m.rollOut();
    runUntilComplete(m);
    m.rollBack();
    runUntilComplete(m);
    expect(m.rollOut()).toBe(true);
    expect(m.replicaSets).toHaveLength(2);
    expect(m.rs(NEW_VERSION)!.revision).toBe(4);
    runUntilComplete(m);
  });

  it('every mission is achievable', () => {
    const m = new RollingUpdateModel();
    m.rollOut();
    runUntilComplete(m);
    m.rollBack();
    runUntilComplete(m);
    m.setStrategy({ maxSurge: '50%' });
    m.rollOut();
    runUntilComplete(m);
    m.rollBack();
    runUntilComplete(m);
    m.setStrategy({ maxSurge: '1', maxUnavailable: '0' });
    m.rollOut();
    runUntilComplete(m);
    m.rollBack();
    runUntilComplete(m);
    m.setBroken(true);
    m.rollOut();
    runChecked(m, PROGRESS_DEADLINE_MS + 3000);
    m.rollBack();
    runUntilComplete(m);
    for (const id of MISSION_IDS) expect(m.missions.has(id), id).toBe(true);
  });
});
