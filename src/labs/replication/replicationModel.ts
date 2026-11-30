/**
 * Pure model of single-leader replication for the Replication Playground.
 *
 * One leader and two followers hold a single value (an account balance). The
 * client sends writes to the leader and reads to any node. The leader appends
 * each write to its replication log and ships the entry to the followers after
 * a delay (replication lag). Depending on the mode, the leader confirms a write
 * immediately (async), after one follower acknowledges it (semi-sync), or after
 * every follower acknowledges it (sync).
 *
 * Crashing the leader starts a failover: the followers notice after a timeout,
 * the most up-to-date follower is promoted, and the client is repointed. Any
 * entries the new leader never received are lost.
 *
 * Time is in simulated milliseconds. Everything is deterministic: the same
 * sequence of calls always produces the same result.
 */

export const HOP_MS = 450;
export const ACK_MS = 450;
export const DETECT_MS = 1800;
export const PROMOTE_MS = 1000;
/** Minimum gap between two entries on the same link, so they arrive in order. */
export const SPACING_MS = 150;
export const INITIAL_BALANCE = 100;
export const WRITE_STEP = 10;
/** How long an important narration stays before a less important one may replace it. */
export const NARRATION_HOLD_MS = 3500;

export type Mode = 'async' | 'semi' | 'sync';
export type NodeId = 'a' | 'b' | 'c';
export type Endpoint = NodeId | 'client';
export type ReadTarget = 'leader' | NodeId;
export type NarrationTone = 'neutral' | 'ok' | 'warn' | 'error';
export type MissionId = 'stale' | 'latency' | 'lose' | 'safe' | 'rejoin';

export const MISSION_IDS: readonly MissionId[] = ['stale', 'latency', 'lose', 'safe', 'rejoin'];

export const MODE_LABEL: Record<Mode, string> = {
  async: 'asynchronous',
  semi: 'semi-synchronous',
  sync: 'synchronous',
};

export interface LogEntry {
  /** Position in the log; also the data version once applied. */
  index: number;
  /** Leader epoch that created the entry. Increases on every failover. */
  term: number;
  value: number;
  writeId: number;
}

export interface DbNode {
  id: NodeId;
  name: string;
  /** Multiplier on the replication delay for entries sent to this node. */
  lagFactor: number;
  up: boolean;
  /** log[i] has index i + 1. */
  log: LogEntry[];
  lastAppliedAt: number;
  /** Restarted after a crash and still catching up with the leader. */
  rejoining: boolean;
}

type MessageBody =
  | { kind: 'write'; writeId: number }
  | { kind: 'write-ok'; writeId: number }
  | { kind: 'write-fail'; writeId: number }
  | { kind: 'read'; readId: number }
  | { kind: 'read-reply'; readId: number; ok: boolean }
  | { kind: 'entry'; entry: LogEntry }
  | { kind: 'ack'; entry: LogEntry };

export type Message = MessageBody & {
  id: number;
  from: Endpoint;
  to: Endpoint;
  sentAt: number;
  arriveAt: number;
};

export type WriteStatus = 'sending' | 'replicating' | 'confirming' | 'confirmed' | 'failed';

export interface WriteOp {
  id: number;
  value: number;
  mode: Mode;
  target: NodeId;
  sentAt: number;
  status: WriteStatus;
  entry?: LogEntry;
  /** Follower acknowledgements needed before the leader confirms. */
  required: number;
  acks: NodeId[];
  latencyMs?: number;
  /** Was in the old leader's log but never reached the promoted follower. */
  lost: boolean;
}

export interface ReadOp {
  id: number;
  target: NodeId;
  sentAt: number;
  status: 'sending' | 'replying' | 'done' | 'failed';
  version?: number;
  value?: number;
  /** The leader's version when the read was served, or null if there was no leader. */
  leaderVersion?: number | null;
  /** The client's own latest confirmed write was not on the node that served the read. */
  ownWriteMissing?: boolean;
}

export interface Failover {
  phase: 'detecting' | 'promoting' | 'done';
  crashed: NodeId;
  crashedAt: number;
  /** When the next phase starts. */
  nextAt: number;
  modeAtCrash: Mode;
  /** The leader had entries that not every follower had received. */
  atRisk: boolean;
  /** A write made in semi-sync or sync mode was in flight or not yet on every follower. */
  protectedAtRisk: boolean;
  newLeader?: NodeId;
  lostConfirmed: LogEntry[];
  lostUnconfirmed: LogEntry[];
  survivedUnconfirmed: number;
}

export interface Narration {
  text: string;
  tone: NarrationTone;
  priority: number;
  holdUntil: number;
}

const NODE_SETUP: readonly { id: NodeId; name: string; lagFactor: number }[] = [
  { id: 'a', name: 'A', lagFactor: 1 },
  { id: 'b', name: 'B', lagFactor: 1 },
  { id: 'c', name: 'C', lagFactor: 1.6 },
];

export function nodeVersion(node: DbNode): number {
  return node.log.length;
}

export function nodeValue(node: DbNode): number {
  return node.log[node.log.length - 1]?.value ?? INITIAL_BALANCE;
}

function sameEntry(a: LogEntry | undefined, b: LogEntry | undefined): boolean {
  return Boolean(a && b && a.index === b.index && a.term === b.term && a.writeId === b.writeId);
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function seconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`;
}

export class ReplicationModel {
  now = 0;
  nodes: DbNode[];
  /** Current leader; null while a failover is in progress. */
  leaderId: NodeId | null = 'a';
  /** Where the client sends writes (its idea of the leader). */
  clientLeader: NodeId = 'a';
  term = 1;
  mode: Mode;
  lagMs: number;
  messages: Message[] = [];
  writes: WriteOp[] = [];
  reads: ReadOp[] = [];
  failover: Failover | null = null;
  missions = new Set<MissionId>();
  confirmedModes = new Set<Mode>();
  staleReads = 0;
  lostWrites = 0;
  narration: Narration;
  /** Entries discarded by the most recent rejoin, for display. */
  lastDiscarded: { node: NodeId; entries: LogEntry[] } | null = null;

  private nextMessageId = 1;
  private writeCounter = 0;
  private linkLast = new Map<string, number>();

  constructor(options: { mode?: Mode; lagMs?: number } = {}) {
    this.mode = options.mode ?? 'async';
    this.lagMs = options.lagMs ?? 2000;
    this.nodes = NODE_SETUP.map((n) => ({ ...n, up: true, log: [], lastAppliedAt: -Infinity, rejoining: false }));
    this.narration = {
      text: 'All three nodes hold version 0 (balance = 100). Send a write to the leader, then read from a follower before the change reaches it.',
      tone: 'neutral',
      priority: 0,
      holdUntil: 0,
    };
  }

  /* ---------- Queries ---------- */

  node(id: NodeId): DbNode {
    const n = this.nodes.find((x) => x.id === id);
    if (!n) throw new Error(`unknown node ${id}`);
    return n;
  }

  get leader(): DbNode | null {
    return this.leaderId ? this.node(this.leaderId) : null;
  }

  followersOf(leaderId: NodeId): DbNode[] {
    return this.nodes.filter((n) => n.up && n.id !== leaderId);
  }

  get canCrashLeader(): boolean {
    return this.leaderId !== null && this.followersOf(this.leaderId).length > 0;
  }

  canRestart(id: NodeId): boolean {
    return !this.node(id).up && this.leaderId !== null;
  }

  /** The value the next write will set. */
  get nextValue(): number {
    return INITIAL_BALANCE + WRITE_STEP * (this.writeCounter + 1);
  }

  lagFor(id: NodeId): number {
    return this.lagMs * this.node(id).lagFactor;
  }

  /** The client's most recent write that the leader confirmed. */
  get lastConfirmedWrite(): WriteOp | null {
    for (let i = this.writes.length - 1; i >= 0; i--) {
      const w = this.writes[i]!;
      if (w.status === 'confirmed') return w;
    }
    return null;
  }

  /** Index of the highest entry every live follower of the current leader has. */
  replicatedEverywhere(): number {
    const leader = this.leader;
    if (!leader) return 0;
    return Math.min(nodeVersion(leader), ...this.followersOf(leader.id).map(nodeVersion));
  }

  /* ---------- Actions ---------- */

  setMode(mode: Mode): void {
    if (mode === this.mode) return;
    this.mode = mode;
    const text: Record<Mode, string> = {
      async: 'Asynchronous: the leader confirms a write as soon as it has stored it, without waiting for followers. Writes are fast, but a leader crash can lose recent writes.',
      semi: 'Semi-synchronous: the leader confirms a write once at least one follower has it. Slower than async, but a confirmed write is always on two machines.',
      sync: 'Synchronous: the leader waits until every follower has the write before confirming. Every follower has every confirmed write, and each write takes as long as the slowest follower.',
    };
    this.say(text[mode], 'neutral', 1);
  }

  setLag(ms: number): void {
    this.lagMs = ms;
  }

  /** The client sends `set balance = N` to the node it believes is the leader. */
  write(): WriteOp {
    this.writeCounter++;
    const op: WriteOp = {
      id: this.writeCounter,
      value: INITIAL_BALANCE + WRITE_STEP * this.writeCounter,
      mode: this.mode,
      target: this.clientLeader,
      sentAt: this.now,
      status: 'sending',
      required: 0,
      acks: [],
      lost: false,
    };
    this.writes.push(op);
    this.send({ kind: 'write', writeId: op.id }, 'client', op.target, HOP_MS);
    return op;
  }

  read(target: ReadTarget): ReadOp {
    const id = target === 'leader' ? this.clientLeader : target;
    const op: ReadOp = { id: this.reads.length + 1, target: id, sentAt: this.now, status: 'sending' };
    this.reads.push(op);
    this.send({ kind: 'read', readId: op.id }, 'client', id, HOP_MS);
    return op;
  }

  /** Crash the current leader and start a failover. Returns false if not allowed. */
  crashLeader(): boolean {
    const leader = this.leader;
    if (!leader || !this.canCrashLeader) return false;
    const followers = this.followersOf(leader.id);
    const unconfirmedBefore = this.writes.filter((w) => w.status === 'replicating' || w.status === 'confirming').length;
    const atRisk = unconfirmedBefore > 0 || followers.some((f) => nodeVersion(f) < nodeVersion(leader));
    // Was a write made in semi-sync or sync mode still unconfirmed, or confirmed but missing on some follower?
    const notEverywhere = (w: WriteOp) => w.entry !== undefined && followers.some((f) => !sameEntry(f.log[w.entry!.index - 1], w.entry));
    const protectedAtRisk = this.writes.some(
      (w) =>
        w.mode !== 'async' &&
        w.target === leader.id &&
        (w.status === 'replicating' || w.status === 'confirming' || (w.status === 'confirmed' && notEverywhere(w))),
    );

    leader.up = false;
    leader.rejoining = false;
    // Anything still on the wire from the crashed node, or between it and the followers, is lost.
    this.messages = this.messages.filter((m) => {
      if (m.from === leader.id) return false;
      if (m.to === leader.id && (m.kind === 'entry' || m.kind === 'ack')) return false;
      return true;
    });
    // Requests waiting on the leader will never get a reply: the client times out.
    const inFlight = (pred: (m: Message) => boolean) => this.messages.some(pred);
    for (const w of this.writes) {
      if (w.target !== leader.id) continue;
      if (w.status === 'replicating' || w.status === 'confirming') w.status = 'failed';
      if (w.status === 'sending' && !inFlight((m) => (m.kind === 'write' || m.kind === 'write-fail') && m.writeId === w.id)) w.status = 'failed';
    }
    for (const r of this.reads) {
      if (r.target === leader.id && r.status === 'replying' && !inFlight((m) => m.kind === 'read-reply' && m.readId === r.id)) r.status = 'failed';
    }
    this.leaderId = null;
    this.failover = {
      phase: 'detecting',
      crashed: leader.id,
      crashedAt: this.now,
      nextAt: this.now + DETECT_MS,
      modeAtCrash: this.mode,
      atRisk,
      protectedAtRisk,
      lostConfirmed: [],
      lostUnconfirmed: [],
      survivedUnconfirmed: 0,
    };
    const behind = followers.filter((f) => nodeVersion(f) < nodeVersion(leader));
    let text = `Leader ${leader.name} crashed at version ${nodeVersion(leader)}.`;
    if (behind.length > 0) {
      text += ` ${behind.map((f) => `${f.name} (v${nodeVersion(f)})`).join(' and ')} had not received everything yet, and those entries will never arrive now.`;
    } else {
      text += ' Every follower already had all of its entries.';
    }
    if (unconfirmedBefore > 0) text += ` ${plural(unconfirmedBefore, 'write')} waiting for a reply will time out.`;
    text += ' The followers have not noticed yet.';
    this.say(text, 'error', 2);
    return true;
  }

  /** Restart a crashed node. It rejoins as a follower of the current leader. */
  restart(id: NodeId): boolean {
    const node = this.node(id);
    const leader = this.leader;
    if (node.up || !leader) {
      if (!node.up && !leader) this.say('Wait for the failover to finish before restarting this node: there is no leader to rejoin yet.', 'warn', 2);
      return false;
    }
    node.up = true;
    node.rejoining = true;
    // Keep only the part of the log that matches the leader's; discard the rest.
    let keep = 0;
    while (keep < node.log.length && sameEntry(node.log[keep], leader.log[keep])) keep++;
    const discarded = node.log.slice(keep);
    node.log = node.log.slice(0, keep);
    this.lastDiscarded = discarded.length > 0 ? { node: id, entries: discarded } : null;
    this.shipMissing(leader, node);

    let text = `${node.name} restarted and rejoined as a follower of ${leader.name}.`;
    if (discarded.length > 0) {
      text += ` It discarded ${plural(discarded.length, 'entry')} (${discarded.map((e) => `v${e.index}: ${e.value}`).join(', ')}) that ${leader.name} never had, because the new leader's log wins.`;
    }
    if (nodeVersion(node) < nodeVersion(leader)) {
      text += ` Now it is catching up from v${nodeVersion(node)} to v${nodeVersion(leader)}.`;
      this.say(text, discarded.length > 0 ? 'warn' : 'neutral', 2);
    } else {
      // Nothing to copy: it is a normal follower straight away. One message, so the
      // explanation of any discarded entries is not replaced before it can be read.
      node.rejoining = false;
      this.missions.add('rejoin');
      text += ` It already has everything ${leader.name} has (v${nodeVersion(leader)}), so it is a normal follower again.`;
      this.say(text, discarded.length > 0 ? 'warn' : 'ok', 2);
    }
    return true;
  }

  /* ---------- Time ---------- */

  advance(dt: number): void {
    const end = this.now + Math.max(0, dt);
    for (;;) {
      const msg = this.earliestMessage();
      const timer = this.failover && this.failover.phase !== 'done' ? this.failover.nextAt : Infinity;
      const nextAt = Math.min(msg?.arriveAt ?? Infinity, timer);
      if (nextAt > end) break;
      this.now = Math.max(this.now, nextAt);
      if (timer <= (msg?.arriveAt ?? Infinity)) this.runFailoverPhase();
      else if (msg) {
        this.messages = this.messages.filter((m) => m !== msg);
        this.deliver(msg);
      }
    }
    this.now = end;
  }

  /** Advance until nothing is in flight and no failover is pending (for tests and reduced motion). */
  settle(limitMs = 60_000): void {
    let spent = 0;
    while ((this.messages.length > 0 || (this.failover && this.failover.phase !== 'done')) && spent < limitMs) {
      this.advance(100);
      spent += 100;
    }
  }

  /* ---------- Internals ---------- */

  private earliestMessage(): Message | undefined {
    let best: Message | undefined;
    for (const m of this.messages) {
      if (!best || m.arriveAt < best.arriveAt || (m.arriveAt === best.arriveAt && m.id < best.id)) best = m;
    }
    return best;
  }

  private send(body: MessageBody, from: Endpoint, to: Endpoint, delay: number): void {
    let arriveAt = this.now + delay;
    if (body.kind === 'entry') {
      const key = `${from}>${to}`;
      arriveAt = Math.max(arriveAt, (this.linkLast.get(key) ?? -Infinity) + SPACING_MS);
      this.linkLast.set(key, arriveAt);
    }
    this.messages.push({ ...body, id: this.nextMessageId++, from, to, sentAt: this.now, arriveAt } as Message);
  }

  private say(text: string, tone: NarrationTone, priority: number): void {
    if (priority >= this.narration.priority || this.now >= this.narration.holdUntil) {
      this.narration = { text, tone, priority, holdUntil: this.now + NARRATION_HOLD_MS };
    }
  }

  private shipMissing(leader: DbNode, follower: DbNode): void {
    for (const entry of leader.log.slice(nodeVersion(follower))) {
      this.send({ kind: 'entry', entry }, leader.id, follower.id, this.lagFor(follower.id));
    }
  }

  private deliver(m: Message): void {
    switch (m.kind) {
      case 'write':
        return this.onWrite(m.to as NodeId, m.writeId);
      case 'write-ok':
        return this.onWriteOk(m.writeId);
      case 'write-fail':
        return this.onWriteFail(m.writeId, m.from as NodeId);
      case 'read':
        return this.onRead(m.to as NodeId, m.readId);
      case 'read-reply':
        return this.onReadReply(m.readId, m.ok);
      case 'entry':
        return this.onEntry(m.from as NodeId, m.to as NodeId, m.entry);
      case 'ack':
        return this.onAck(m.from as NodeId, m.to as NodeId, m.entry);
    }
  }

  private writeById(id: number): WriteOp {
    const w = this.writes.find((x) => x.id === id);
    if (!w) throw new Error(`unknown write ${id}`);
    return w;
  }

  private onWrite(nodeId: NodeId, writeId: number): void {
    const node = this.node(nodeId);
    const op = this.writeById(writeId);
    if (!node.up || this.leaderId !== nodeId) {
      this.send({ kind: 'write-fail', writeId }, nodeId, 'client', HOP_MS);
      return;
    }
    const entry: LogEntry = { index: nodeVersion(node) + 1, term: this.term, value: op.value, writeId };
    node.log.push(entry);
    node.lastAppliedAt = this.now;
    op.entry = entry;
    const followers = this.followersOf(nodeId);
    op.required = op.mode === 'async' ? 0 : op.mode === 'semi' ? Math.min(1, followers.length) : followers.length;
    for (const f of followers) this.send({ kind: 'entry', entry }, nodeId, f.id, this.lagFor(f.id));

    const what = `Leader ${node.name} wrote balance = ${op.value} as v${entry.index} in its log`;
    if (op.required === 0) {
      op.status = 'confirming';
      this.send({ kind: 'write-ok', writeId }, nodeId, 'client', HOP_MS);
      this.say(
        followers.length === 0
          ? `${what} and confirmed it. There are no followers right now, so this write exists on one machine only.`
          : `${what} and confirmed it right away. The followers do not have it yet: it is still on its way to them.`,
        followers.length === 0 ? 'warn' : 'neutral',
        1,
      );
    } else {
      op.status = 'replicating';
      const waitFor = op.mode === 'semi' ? 'at least one follower' : followers.map((f) => f.name).join(' and ');
      this.say(`${what}. In ${MODE_LABEL[op.mode]} mode it waits for ${waitFor} to acknowledge the entry before confirming.`, 'neutral', 1);
    }
  }

  private onWriteOk(writeId: number): void {
    const op = this.writeById(writeId);
    if (op.status !== 'confirming') return;
    op.status = 'confirmed';
    op.latencyMs = this.now - op.sentAt;
    this.confirmedModes.add(op.mode);
    if (this.confirmedModes.has('async') && (this.confirmedModes.has('sync') || this.confirmedModes.has('semi'))) this.missions.add('latency');
    const explain: Record<Mode, string> = {
      async: 'The leader replied without waiting for any follower.',
      semi: 'The leader waited for one follower to acknowledge first.',
      sync: 'The leader waited for every follower to acknowledge first.',
    };
    this.say(`Write confirmed: balance = ${op.value} took ${seconds(op.latencyMs)}. ${explain[op.mode]}`, op.mode === 'async' ? 'neutral' : 'ok', 1);
  }

  private onWriteFail(writeId: number, nodeId: NodeId): void {
    const op = this.writeById(writeId);
    if (op.status === 'confirmed') return;
    op.status = 'failed';
    const node = this.node(nodeId);
    const leader = this.leader;
    let text: string;
    if (node.up) text = `The write failed: ${node.name} is not the leader. Send it again; the client now writes to ${leader ? leader.name : 'the new leader'}.`;
    else if (leader) text = `The write failed: it was sent to ${node.name}, which is down. The client now sends writes to ${leader.name}, so try again.`;
    else text = `The write failed: ${node.name} is down and no follower has been promoted yet, so there is nowhere to send writes.`;
    this.say(text, 'error', 2);
  }

  private onRead(nodeId: NodeId, readId: number): void {
    const node = this.node(nodeId);
    const op = this.reads[readId - 1]!;
    if (!node.up) {
      op.status = 'failed';
      this.send({ kind: 'read-reply', readId, ok: false }, nodeId, 'client', HOP_MS);
      return;
    }
    op.status = 'replying';
    op.version = nodeVersion(node);
    op.value = nodeValue(node);
    const leader = this.leader;
    op.leaderVersion = leader ? nodeVersion(leader) : null;
    const own = this.lastConfirmedWrite;
    op.ownWriteMissing = Boolean(own?.entry && !own.lost && !sameEntry(node.log[own.entry.index - 1], own.entry));
    this.send({ kind: 'read-reply', readId, ok: true }, nodeId, 'client', HOP_MS);
  }

  private onReadReply(readId: number, ok: boolean): void {
    const op = this.reads[readId - 1]!;
    const node = this.node(op.target);
    if (!ok) {
      op.status = 'failed';
      this.say(`The read failed: ${node.name} is down.`, 'error', 2);
      return;
    }
    op.status = 'done';
    const version = op.version ?? 0;
    const isLeader = op.leaderVersion !== null && this.leaderId === op.target;
    if (op.leaderVersion === null || op.leaderVersion === undefined) {
      this.say(
        `You read v${version} (balance = ${op.value}) from ${node.name}. There is no leader right now, so writes fail until a follower is promoted, but followers can still serve reads that may be out of date.`,
        'warn',
        2,
      );
      return;
    }
    const staleBy = op.leaderVersion - version;
    if (staleBy > 0) {
      this.staleReads++;
      this.missions.add('stale');
      const own = op.ownWriteMissing ? ' You wrote that newer data yourself, yet you cannot see it: the read-your-own-writes problem.' : '';
      this.say(
        `You read v${version} (balance = ${op.value}) from follower ${node.name}, but the leader is at v${op.leaderVersion}: this is replication lag.${own}`,
        'warn',
        2,
      );
      return;
    }
    this.say(
      isLeader
        ? `You read v${version} (balance = ${op.value}) from the leader, ${node.name}. Every write goes through the leader first, so this read is up to date.`
        : `You read v${version} (balance = ${op.value}) from follower ${node.name}. It has caught up with the leader, so this read is up to date.`,
      'ok',
      2,
    );
  }

  private onEntry(fromId: NodeId, toId: NodeId, entry: LogEntry): void {
    const node = this.node(toId);
    if (!node.up) return;
    if (entry.index === nodeVersion(node) + 1) {
      node.log.push(entry);
      node.lastAppliedAt = this.now;
    } else if (entry.index > nodeVersion(node) + 1) {
      return; // gap: cannot happen with in-order links, ignore defensively
    }
    this.send({ kind: 'ack', entry }, toId, fromId, ACK_MS);

    const leader = this.leader;
    if (node.rejoining) {
      this.checkRejoined(node);
      return;
    }
    if (leader && leader.id === fromId) {
      const behind = this.followersOf(leader.id).filter((f) => nodeVersion(f) < nodeVersion(leader));
      this.say(
        behind.length === 0
          ? `Follower ${node.name} applied v${entry.index}. Every node now has the same data, so a read from any of them returns balance = ${nodeValue(leader)}.`
          : `Follower ${node.name} applied v${entry.index} (balance = ${entry.value}). ${behind.map((f) => `${f.name} is still at v${nodeVersion(f)}`).join(', ')}.`,
        'neutral',
        0,
      );
    }
  }

  private onAck(fromId: NodeId, toId: NodeId, entry: LogEntry): void {
    if (this.leaderId !== toId) return;
    const op = this.writes.find((w) => w.id === entry.writeId);
    if (!op || op.status !== 'replicating' || !sameEntry(op.entry, entry)) return;
    if (!op.acks.includes(fromId)) op.acks.push(fromId);
    if (op.acks.length >= op.required) {
      op.status = 'confirming';
      this.send({ kind: 'write-ok', writeId: op.id }, toId, 'client', HOP_MS);
      this.say(`${this.node(fromId).name} acknowledged v${entry.index}. That was the last acknowledgement the leader needed, so it now confirms the write to the client.`, 'neutral', 1);
    } else {
      this.say(`${this.node(fromId).name} acknowledged v${entry.index}. The leader is still waiting for ${plural(op.required - op.acks.length, 'more acknowledgement')}.`, 'neutral', 1);
    }
  }

  private runFailoverPhase(): void {
    const f = this.failover;
    if (!f) return;
    const crashed = this.node(f.crashed);
    if (f.phase === 'detecting') {
      const candidate = this.pickCandidate();
      f.phase = 'promoting';
      f.nextAt = this.now + PROMOTE_MS;
      f.newLeader = candidate.id;
      const others = this.nodes.filter((n) => n.up && n.id !== candidate.id);
      const why = others.length > 0 ? ` It has the most data (v${nodeVersion(candidate)}), so it is chosen.` : '';
      this.say(
        `No heartbeat from ${crashed.name} for a while: the leader is declared dead. Follower ${candidate.name} will be promoted.${why} Writes fail until it takes over.`,
        'warn',
        2,
      );
      return;
    }
    if (f.phase !== 'promoting' || !f.newLeader) return;
    const leader = this.node(f.newLeader);
    this.term++;
    this.leaderId = leader.id;
    this.clientLeader = leader.id;
    leader.rejoining = false;
    f.phase = 'done';

    const lost = crashed.log.slice(nodeVersion(leader));
    for (const entry of lost) {
      const w = this.writes.find((x) => x.id === entry.writeId);
      if (!w) continue;
      w.lost = true;
      if (w.status === 'confirmed') f.lostConfirmed.push(entry);
      else f.lostUnconfirmed.push(entry);
    }
    f.survivedUnconfirmed = this.writes.filter((w) => w.status === 'failed' && w.entry && sameEntry(leader.log[w.entry.index - 1], w.entry)).length;
    this.lostWrites += f.lostConfirmed.length;

    for (const follower of this.followersOf(leader.id)) this.shipMissing(leader, follower);

    if (f.lostConfirmed.length > 0) this.missions.add('lose');
    if (f.protectedAtRisk && f.lostConfirmed.length === 0) this.missions.add('safe');

    let text = `${leader.name} is the new leader at v${nodeVersion(leader)}, and the client now sends writes to it.`;
    let tone: NarrationTone = 'ok';
    if (f.lostConfirmed.length > 0) {
      const list = f.lostConfirmed.map((e) => `v${e.index} (balance = ${e.value})`).join(', ');
      text += ` ${list} ${f.lostConfirmed.length === 1 ? 'was' : 'were'} confirmed to the client but never reached ${leader.name}, so ${f.lostConfirmed.length === 1 ? 'it is' : 'they are'} gone. This is the risk of asynchronous replication.`;
      tone = 'error';
    } else {
      if (f.lostUnconfirmed.length > 0) {
        text += ` ${plural(f.lostUnconfirmed.length, 'write')} never got a confirmation, so the client knows to retry. No confirmed write was lost.`;
      } else {
        text += ' No confirmed write was lost.';
      }
    }
    if (f.survivedUnconfirmed > 0) {
      text += ` ${plural(f.survivedUnconfirmed, 'write')} reached ${leader.name} even though the client saw a timeout, which is why retries must be safe to repeat.`;
    }
    this.say(text, tone, 2);
  }

  private pickCandidate(): DbNode {
    const live = this.nodes.filter((n) => n.up);
    return live.reduce((best, n) => (nodeVersion(n) > nodeVersion(best) || (nodeVersion(n) === nodeVersion(best) && n.lagFactor < best.lagFactor) ? n : best));
  }

  private checkRejoined(node: DbNode): void {
    const leader = this.leader;
    if (!node.rejoining || !leader) return;
    if (nodeVersion(node) >= nodeVersion(leader)) {
      node.rejoining = false;
      this.missions.add('rejoin');
      this.say(`${node.name} has caught up with ${leader.name} at v${nodeVersion(leader)} and is a normal follower again. The cluster is back to one leader and two followers.`, 'ok', 2);
    }
  }
}
