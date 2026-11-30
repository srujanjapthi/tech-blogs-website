import { describe, expect, it } from 'vitest';
import {
  ACK_MS,
  DETECT_MS,
  HOP_MS,
  MISSION_IDS,
  PROMOTE_MS,
  ReplicationModel,
  nodeValue,
  nodeVersion,
} from './replicationModel';

const LAG = 2000;

function model(mode: 'async' | 'semi' | 'sync' = 'async') {
  return new ReplicationModel({ mode, lagMs: LAG });
}

/** Write and wait until the client has its answer (but replication may still be in flight). */
function writeAndWaitForReply(m: ReplicationModel) {
  const op = m.write();
  let guard = 0;
  while ((op.status === 'sending' || op.status === 'replicating' || op.status === 'confirming') && guard++ < 1000) m.advance(10);
  return op;
}

/** Run time forward through a whole failover. */
function finishFailover(m: ReplicationModel) {
  m.advance(DETECT_MS + PROMOTE_MS + 10);
  expect(m.failover?.phase).toBe('done');
}

describe('ReplicationModel: normal operation', () => {
  it('starts with a leader and two followers at version 0', () => {
    const m = model();
    expect(m.leaderId).toBe('a');
    expect(m.followersOf('a').map((n) => n.id)).toEqual(['b', 'c']);
    expect(m.nodes.every((n) => nodeVersion(n) === 0 && nodeValue(n) === 100)).toBe(true);
  });

  it('async writes are confirmed after one round trip, before followers have them', () => {
    const m = model();
    const op = writeAndWaitForReply(m);
    expect(op.status).toBe('confirmed');
    expect(op.latencyMs).toBe(2 * HOP_MS);
    expect(nodeVersion(m.node('a'))).toBe(1);
    expect(nodeVersion(m.node('b'))).toBe(0);
    m.settle();
    expect(nodeVersion(m.node('b'))).toBe(1);
    expect(nodeVersion(m.node('c'))).toBe(1);
    expect(nodeValue(m.node('c'))).toBe(op.value);
  });

  it('applies entries to followers in log order, even if the lag changes mid-flight', () => {
    const m = model();
    m.setLag(5000);
    m.write();
    m.advance(HOP_MS + 1);
    m.setLag(500);
    m.write();
    m.settle();
    expect(m.node('b').log.map((e) => e.index)).toEqual([1, 2]);
    expect(m.node('c').log.map((e) => e.value)).toEqual([110, 120]);
  });

  it('semi-sync waits for the fastest follower; sync waits for the slowest', () => {
    const semi = writeAndWaitForReply(model('semi'));
    const sync = writeAndWaitForReply(model('sync'));
    const asyncOp = writeAndWaitForReply(model('async'));
    expect(semi.latencyMs).toBe(HOP_MS + LAG + ACK_MS + HOP_MS);
    expect(sync.latencyMs).toBe(HOP_MS + LAG * 1.6 + ACK_MS + HOP_MS);
    expect(asyncOp.latencyMs!).toBeLessThan(semi.latencyMs!);
    expect(semi.latencyMs!).toBeLessThan(sync.latencyMs!);
  });

  it('a sync write is on every follower by the time it is confirmed', () => {
    const m = model('sync');
    const op = writeAndWaitForReply(m);
    expect(op.status).toBe('confirmed');
    expect(m.nodes.every((n) => nodeVersion(n) === 1)).toBe(true);
  });

  it('reads from the leader are never stale', () => {
    const m = model();
    m.write();
    m.advance(HOP_MS + 1);
    const r = m.read('leader');
    m.advance(2 * HOP_MS + 1);
    expect(r.status).toBe('done');
    expect(r.version).toBe(1);
    expect(r.leaderVersion).toBe(1);
  });
});

describe('ReplicationModel: failover', () => {
  it('promotes the most up-to-date follower and repoints the client', () => {
    const m = model();
    writeAndWaitForReply(m);
    m.settle();
    expect(m.crashLeader()).toBe(true);
    expect(m.leaderId).toBeNull();
    m.advance(DETECT_MS + 1);
    expect(m.failover?.phase).toBe('promoting');
    expect(m.failover?.newLeader).toBe('b');
    m.advance(PROMOTE_MS);
    expect(m.leaderId).toBe('b');
    expect(m.clientLeader).toBe('b');
    expect(m.term).toBe(2);
  });

  it('writes sent during a failover fail; later writes go to the new leader', () => {
    const m = model();
    m.crashLeader();
    const during = writeAndWaitForReply(m);
    expect(during.status).toBe('failed');
    finishFailover(m);
    const after = writeAndWaitForReply(m);
    expect(after.status).toBe('confirmed');
    expect(after.target).toBe('b');
  });

  it('a newer follower catches up a lagging one after promotion', () => {
    const m = model();
    writeAndWaitForReply(m);
    // B (lag 2.0 s) has the entry, C (lag 3.2 s) does not yet.
    m.advance(LAG - HOP_MS + 50);
    expect(nodeVersion(m.node('b'))).toBe(1);
    expect(nodeVersion(m.node('c'))).toBe(0);
    m.crashLeader();
    finishFailover(m);
    expect(m.leaderId).toBe('b');
    expect(m.failover?.lostConfirmed).toHaveLength(0);
    m.settle();
    expect(nodeVersion(m.node('c'))).toBe(1);
  });

  it('cannot crash a leader that has no follower to promote', () => {
    const m = model();
    m.crashLeader();
    finishFailover(m);
    m.crashLeader();
    finishFailover(m);
    expect(m.leaderId).toBe('c');
    expect(m.canCrashLeader).toBe(false);
    expect(m.crashLeader()).toBe(false);
  });

  it('cannot restart a node while there is no leader', () => {
    const m = model();
    m.crashLeader();
    expect(m.restart('a')).toBe(false);
    finishFailover(m);
    expect(m.restart('a')).toBe(true);
  });
});

describe('ReplicationModel: missions are achievable', () => {
  it('stale: a follower read returns older data than the leader has', () => {
    const m = model();
    writeAndWaitForReply(m);
    const r = m.read('b');
    m.advance(2 * HOP_MS + 1);
    expect(r.version).toBe(0);
    expect(r.leaderVersion).toBe(1);
    expect(r.ownWriteMissing).toBe(true);
    expect(m.staleReads).toBe(1);
    expect(m.missions.has('stale')).toBe(true);
    expect(m.narration.text).toContain('replication lag');
  });

  it('latency: an async write and then a sync write', () => {
    const m = model();
    writeAndWaitForReply(m);
    expect(m.missions.has('latency')).toBe(false);
    m.setMode('sync');
    writeAndWaitForReply(m);
    expect(m.missions.has('latency')).toBe(true);
  });

  it('lose: crashing the leader in async mode loses a confirmed write', () => {
    const m = model();
    const op = writeAndWaitForReply(m);
    expect(op.status).toBe('confirmed');
    m.crashLeader();
    finishFailover(m);
    expect(m.failover?.lostConfirmed.map((e) => e.value)).toEqual([op.value]);
    expect(op.lost).toBe(true);
    expect(m.lostWrites).toBe(1);
    expect(nodeValue(m.node('b'))).toBe(100);
    expect(m.missions.has('lose')).toBe(true);
  });

  it('safe: crashing the leader in sync mode while a write is replicating loses nothing confirmed', () => {
    const m = model('sync');
    const op = m.write();
    m.advance(HOP_MS + 100);
    expect(op.status).toBe('replicating');
    m.crashLeader();
    expect(op.status).toBe('failed');
    finishFailover(m);
    expect(m.failover?.lostConfirmed).toHaveLength(0);
    expect(m.failover?.lostUnconfirmed).toHaveLength(1);
    expect(m.missions.has('safe')).toBe(true);
    expect(m.missions.has('lose')).toBe(false);
  });

  it('safe: semi-sync keeps a confirmed write when only one follower has it', () => {
    const m = model('semi');
    const op = writeAndWaitForReply(m);
    expect(op.status).toBe('confirmed');
    expect(nodeVersion(m.node('c'))).toBe(0);
    m.crashLeader();
    finishFailover(m);
    expect(m.leaderId).toBe('b');
    expect(m.failover?.lostConfirmed).toHaveLength(0);
    expect(m.missions.has('safe')).toBe(true);
  });

  it('rejoin: the old leader discards its lost entries and catches up', () => {
    const m = model();
    writeAndWaitForReply(m);
    m.crashLeader();
    finishFailover(m);
    const next = writeAndWaitForReply(m);
    expect(next.entry?.index).toBe(1);
    expect(m.restart('a')).toBe(true);
    expect(m.lastDiscarded?.entries.map((e) => e.value)).toEqual([110]);
    expect(m.node('a').rejoining).toBe(true);
    m.settle();
    expect(m.node('a').log.map((e) => e.value)).toEqual([next.value]);
    expect(m.node('a').rejoining).toBe(false);
    expect(m.missions.has('rejoin')).toBe(true);
  });

  it('safe is not awarded when only async writes were at risk, even after switching mode', () => {
    const m = model('async');
    writeAndWaitForReply(m);
    // Let B (but not the slower C) receive the async write, then switch mode and crash.
    m.advance(LAG - HOP_MS + 50);
    expect(nodeVersion(m.node('b'))).toBe(1);
    expect(nodeVersion(m.node('c'))).toBe(0);
    m.setMode('semi');
    m.crashLeader();
    finishFailover(m);
    expect(m.failover?.lostConfirmed).toHaveLength(0);
    expect(m.missions.has('safe')).toBe(false);
  });

  it('rejoin: a node that is already up to date says what it discarded and rejoins at once', () => {
    const m = model();
    writeAndWaitForReply(m);
    m.settle();
    writeAndWaitForReply(m);
    m.crashLeader(); // A has v2, the followers only v1
    finishFailover(m);
    expect(nodeVersion(m.leader!)).toBe(1);
    m.restart('a');
    expect(m.node('a').rejoining).toBe(false);
    expect(m.missions.has('rejoin')).toBe(true);
    expect(m.narration.text).toContain('discarded 1 entry (v2: 120)');
    expect(m.narration.text).toContain('normal follower again');
  });

  it('every mission can be completed in one session', () => {
    const m = model();
    // stale
    writeAndWaitForReply(m);
    m.read('c');
    m.advance(2 * HOP_MS + 1);
    // lose
    m.crashLeader();
    finishFailover(m);
    // rejoin
    m.restart('a');
    m.settle();
    // latency + safe
    m.setMode('sync');
    writeAndWaitForReply(m);
    m.write();
    m.advance(HOP_MS + 100);
    m.crashLeader();
    finishFailover(m);
    expect([...m.missions].sort()).toEqual([...MISSION_IDS].sort());
  });
});
