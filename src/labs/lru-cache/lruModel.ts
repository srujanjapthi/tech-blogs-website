/**
 * Pure model of an LRU (least recently used) cache for the LRU Cache lab.
 * No React here, so it can be unit-tested.
 *
 * It is built the standard way that gives O(1) get and put:
 * - A hash map from key to list node finds any key's node in one step.
 * - A doubly linked list keeps the nodes in order of use. The node right
 *   after the `head` sentinel is the most recently used; the node right
 *   before the `tail` sentinel is the least recently used.
 * - Sentinels (dummy nodes that hold no key) mean every real node always has
 *   a previous and a next node, so unlink and insert never need null checks.
 *
 * get(key): look the key up in the map. On a hit, move its node to the front
 * (unlink, then insert after head) and return the value. On a miss, return -1
 * (the common interview convention) and change nothing.
 *
 * put(key, value): if the key exists, update the value and move the node to
 * the front. Otherwise, if the cache is full, evict the node before tail and
 * delete its key from the map (the node stores its own key for exactly this),
 * then create a node, store it in the map and insert it after head.
 *
 * Every operation records its steps, each with a plain-English explanation,
 * the pointer code it ran and a snapshot of both structures afterwards, so
 * the lab can replay the operation one pointer change at a time.
 */

export const KEYS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
export type Key = (typeof KEYS)[number];

export const MIN_CAPACITY = 1;
export const MAX_CAPACITY = 5;
export const DEFAULT_CAPACITY = 3;
export const MIN_VALUE = 0;
export const MAX_VALUE = 99;

/** What get returns for a key that is not cached (the usual interview convention). */
export const MISSING = -1;

/** Pointer writes made by unlinking a node: prev.next and next.prev. */
export const UNLINK_WRITES = 2;
/** Pointer writes made by inserting a node after head: node.prev, node.next, first.prev, head.next. */
export const INSERT_WRITES = 4;

class ListNode {
  prev: ListNode | null = null;
  next: ListNode | null = null;

  constructor(
    readonly id: number,
    /** The sentinels have no key. */
    readonly key: string | null,
    public value: number,
  ) {}
}

export interface NodeView {
  id: number;
  key: string;
  value: number;
}

export interface Snapshot {
  /** Real nodes from head to tail: most recently used first. */
  list: NodeView[];
  /** A node that is outside the list right now (being moved, freshly created or just evicted). */
  detached: NodeView | null;
  /** Map entries, sorted by key. A hash map has no useful order; sorting just keeps the drawing stable. */
  map: { key: string; nodeId: number }[];
}

export type StepKind =
  | 'lookup-hit'
  | 'lookup-miss'
  | 'value'
  | 'unlink'
  | 'insert'
  | 'evict'
  | 'map-remove'
  | 'create'
  | 'map-put'
  | 'return';

export interface Step {
  kind: StepKind;
  /** The key this step is about. */
  key: string;
  /** Plain-English explanation. */
  text: string;
  /** The code this step runs, with the real neighbor names filled in. */
  code: string;
  pointerWrites: number;
  /** Both structures right after this step. */
  snapshot: Snapshot;
}

export interface Entry {
  key: string;
  value: number;
}

export interface OpResult {
  op: 'get' | 'put';
  key: string;
  /** The value passed to put. */
  value: number | null;
  outcome: 'hit' | 'miss' | 'insert' | 'update';
  /** What get returned (the value, or -1). Null for put. */
  returned: number | null;
  /** The old value, for a put that updated an existing key. */
  previousValue: number | null;
  /** For a hit or an update: the node was already right after head. */
  wasFront: boolean;
  /** A get hit on the least recently used key of a full cache: it is no longer next to be evicted. */
  rescued: boolean;
  evicted: Entry | null;
  /** A key the learner read while it was least recently used, which survived this eviction. */
  saved: string | null;
  steps: Step[];
  pointerWrites: number;
  sizeAfter: number;
  capacity: number;
}

export interface ResizeResult {
  from: number;
  to: number;
  /** Evicted to fit, least recently used first. */
  evicted: Entry[];
}

export type MissionId = 'evict' | 'save' | 'update' | 'miss';

export const MISSION_IDS: readonly MissionId[] = ['evict', 'save', 'update', 'miss'];

export const MISSION_TEXT: Record<MissionId, string> = {
  evict: 'Fill the cache, then put a new key so the least recently used key is evicted.',
  save: 'Save a key from eviction: while the cache is full, get the key just before tail, then put a new key. A different key is evicted.',
  update: 'Put a new value for a key that is stored but not first, and watch it move to the front.',
  miss: 'Get a key that is not in the cache. It returns -1 and nothing moves.',
};

function clampCapacity(capacity: number): number {
  return Math.min(MAX_CAPACITY, Math.max(MIN_CAPACITY, Math.round(capacity)));
}

export class LruCache {
  private readonly head = new ListNode(0, null, 0);
  private readonly tail = new ListNode(-1, null, 0);
  private readonly map = new Map<string, ListNode>();
  private nextId = 1;
  private cap: number;
  /** Key the learner read while it was next in line for eviction, waiting to see if it survives. */
  private pendingSave: string | null = null;

  hits = 0;
  misses = 0;
  evictions = 0;
  readonly achieved = new Set<MissionId>();

  constructor(capacity = DEFAULT_CAPACITY) {
    this.cap = clampCapacity(capacity);
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  get capacity(): number {
    return this.cap;
  }

  get size(): number {
    return this.map.size;
  }

  has(key: string): boolean {
    return this.map.has(key);
  }

  /** Entries from most to least recently used. */
  entries(): Entry[] {
    const out: Entry[] = [];
    for (let n = this.head.next; n && n !== this.tail; n = n.next) out.push({ key: n.key!, value: n.value });
    return out;
  }

  /** The key that the next eviction would remove, or null when empty. */
  lruKey(): string | null {
    const last = this.tail.prev;
    return last && last !== this.head ? last.key : null;
  }

  snapshot(detached: ListNode | null = null): Snapshot {
    const list: NodeView[] = [];
    for (let n = this.head.next; n && n !== this.tail; n = n.next) list.push(view(n));
    const map = [...this.map.entries()]
      .map(([key, node]) => ({ key, nodeId: node.id }))
      .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
    return { list, detached: detached ? view(detached) : null, map };
  }

  /**
   * Walks the list in both directions and checks it against the map. Used by
   * the tests; returns a description of the first problem, or null.
   */
  checkIntegrity(): string | null {
    const forward: ListNode[] = [];
    for (let n: ListNode | null = this.head.next; n !== this.tail; n = n.next) {
      if (!n) return 'next chain does not reach tail';
      if (n.prev?.next !== n) return `prev/next mismatch at ${n.key}`;
      forward.push(n);
      if (forward.length > MAX_CAPACITY + 1) return 'list is too long or has a cycle';
    }
    if (this.tail.prev?.next !== this.tail) return 'tail.prev does not point back to tail';
    const backward: ListNode[] = [];
    for (let n: ListNode | null = this.tail.prev; n !== this.head; n = n.prev) {
      if (!n) return 'prev chain does not reach head';
      backward.push(n);
      if (backward.length > MAX_CAPACITY + 1) return 'list is too long or has a cycle';
    }
    if (backward.reverse().some((n, i) => n !== forward[i])) return 'forward and backward walks differ';
    if (forward.length !== this.map.size) return 'list length and map size differ';
    if (forward.length > this.cap) return 'size is over capacity';
    for (const n of forward) if (this.map.get(n.key!) !== n) return `map does not point at node ${n.key}`;
    return null;
  }

  get(key: string): OpResult {
    const steps: Step[] = [];
    const node = this.map.get(key);
    if (!node) {
      this.misses++;
      this.achieved.add('miss');
      steps.push(this.step('lookup-miss', key, `Look up ${key} in the map: not found.`, `map.get("${key}") is null`, 0));
      steps.push(this.step('return', key, `Return ${MISSING}. Nothing else changes: a miss is not a use.`, `return ${MISSING}`, 0));
      return this.result('get', key, null, 'miss', { returned: MISSING, steps });
    }

    this.hits++;
    const wasFront = this.head.next === node;
    const wasLru = this.tail.prev === node;
    const full = this.map.size === this.cap;
    steps.push(this.step('lookup-hit', key, `Look up ${key} in the map: found. The map hands back ${key}'s node directly, with no scanning.`, `node = map.get("${key}")`, 0));
    steps.push(this.unlinkStep(node, `Unlink ${key} from its place: its two neighbors now point at each other.`));
    steps.push(this.insertStep(node));
    steps.push(this.step('return', key, `Return ${node.value}.`, 'return node.value', 0));

    // Reading the least recently used key of a full cache saves it from the next eviction.
    const rescued = full && wasLru && this.cap >= 2;
    if (rescued) this.pendingSave = key;
    return this.result('get', key, null, 'hit', { returned: node.value, wasFront, rescued, steps });
  }

  put(key: string, value: number): OpResult {
    const steps: Step[] = [];
    const existing = this.map.get(key);
    if (existing) {
      const wasFront = this.head.next === existing;
      const previousValue = existing.value;
      steps.push(this.step('lookup-hit', key, `Look up ${key} in the map: found, so this is an update, not a new key.`, `node = map.get("${key}")`, 0));
      existing.value = value;
      steps.push(this.step('value', key, `Change ${key}'s value from ${previousValue} to ${value}.`, `node.value = ${value}`, 0));
      steps.push(this.unlinkStep(existing, `Unlink ${key} from its place: its two neighbors now point at each other.`));
      steps.push(this.insertStep(existing));
      if (!wasFront) this.achieved.add('update');
      return this.result('put', key, value, 'update', { previousValue, wasFront, steps });
    }

    steps.push(this.step('lookup-miss', key, `Look up ${key} in the map: not found, so this is a new key.`, `map.get("${key}") is null`, 0));

    let evicted: Entry | null = null;
    let saved: string | null = null;
    if (this.map.size >= this.cap) {
      const lru = this.tail.prev!;
      const lruKey = lru.key!;
      evicted = { key: lruKey, value: lru.value };
      steps.push(
        this.unlinkStep(
          lru,
          `The cache is full (${this.map.size} of ${this.cap}). Unlink ${lruKey}, the node just before tail: it is the least recently used.`,
          'evict',
        ),
      );
      this.map.delete(lruKey);
      steps.push(
        this.step('map-remove', lruKey, `Delete ${lruKey} from the map. The node stores its own key, which is how we know which entry to delete.`, `map.remove("${lruKey}")`, 0, lru),
      );
      this.evictions++;
      this.achieved.add('evict');
      if (this.pendingSave !== null) {
        if (this.pendingSave !== lruKey && this.map.has(this.pendingSave)) {
          saved = this.pendingSave;
          this.achieved.add('save');
        }
        this.pendingSave = null;
      }
    }

    const node = new ListNode(this.nextId++, key, value);
    steps.push(this.step('create', key, `Create a new node for ${key} with value ${value}. It is not linked to anything yet.`, `node = new Node("${key}", ${value})`, 0, node));
    this.map.set(key, node);
    steps.push(this.step('map-put', key, `Store ${key} in the map, pointing at the new node.`, `map.put("${key}", node)`, 0, node));
    steps.push(this.insertStep(node));
    return this.result('put', key, value, 'insert', { evicted, saved, steps });
  }

  /** Changes the capacity. Shrinking below the current size evicts from the tail end. */
  setCapacity(capacity: number): ResizeResult {
    const from = this.cap;
    const to = clampCapacity(capacity);
    this.cap = to;
    this.pendingSave = null;
    const evicted: Entry[] = [];
    while (this.map.size > this.cap) {
      const lru = this.tail.prev!;
      this.unlink(lru);
      this.map.delete(lru.key!);
      this.evictions++;
      evicted.push({ key: lru.key!, value: lru.value });
    }
    return { from, to, evicted };
  }

  /* ---------- Internals ---------- */

  private unlink(node: ListNode): void {
    node.prev!.next = node.next;
    node.next!.prev = node.prev;
    node.prev = null;
    node.next = null;
  }

  private insertAfterHead(node: ListNode): void {
    const first = this.head.next!;
    node.prev = this.head;
    node.next = first;
    first.prev = node;
    this.head.next = node;
  }

  private unlinkStep(node: ListNode, text: string, kind: 'unlink' | 'evict' = 'unlink'): Step {
    const prev = this.name(node.prev!);
    const next = this.name(node.next!);
    this.unlink(node);
    return this.step(kind, node.key!, text, `${prev}.next = ${next}; ${next}.prev = ${prev}`, UNLINK_WRITES, node);
  }

  private insertStep(node: ListNode): Step {
    const key = node.key!;
    const first = this.head.next!;
    const firstName = this.name(first);
    const text =
      first === this.tail
        ? `Insert ${key} right after head. The list was empty, so ${key} sits between head and tail.`
        : `Insert ${key} right after head, in front of ${firstName}. ${key} is now the most recently used.`;
    this.insertAfterHead(node);
    return this.step('insert', key, text, `${key}.prev = head; ${key}.next = ${firstName}; ${firstName}.prev = ${key}; head.next = ${key}`, INSERT_WRITES);
  }

  private name(node: ListNode): string {
    if (node === this.head) return 'head';
    if (node === this.tail) return 'tail';
    return node.key!;
  }

  private step(kind: StepKind, key: string, text: string, code: string, pointerWrites: number, detached: ListNode | null = null): Step {
    return { kind, key, text, code, pointerWrites, snapshot: this.snapshot(detached) };
  }

  private result(
    op: 'get' | 'put',
    key: string,
    value: number | null,
    outcome: OpResult['outcome'],
    extra: Partial<Pick<OpResult, 'returned' | 'previousValue' | 'wasFront' | 'rescued' | 'evicted' | 'saved'>> & { steps: Step[] },
  ): OpResult {
    return {
      op,
      key,
      value,
      outcome,
      returned: extra.returned ?? null,
      previousValue: extra.previousValue ?? null,
      wasFront: extra.wasFront ?? false,
      rescued: extra.rescued ?? false,
      evicted: extra.evicted ?? null,
      saved: extra.saved ?? null,
      steps: extra.steps,
      pointerWrites: extra.steps.reduce((sum, s) => sum + s.pointerWrites, 0),
      sizeAfter: this.map.size,
      capacity: this.cap,
    };
  }
}

function view(node: ListNode): NodeView {
  return { id: node.id, key: node.key!, value: node.value };
}

export type ValueCheck = { ok: true; value: number } | { ok: false; reason: string };

/** Parses the value box. Whole numbers from 0 to 99 keep the drawing readable. */
export function parseValue(raw: string): ValueCheck {
  const text = raw.trim();
  if (text === '') return { ok: false, reason: 'Type a value first.' };
  if (!/^\d+$/.test(text)) return { ok: false, reason: `Use a whole number from ${MIN_VALUE} to ${MAX_VALUE}.` };
  const value = Number(text);
  if (value < MIN_VALUE || value > MAX_VALUE) return { ok: false, reason: `Use a whole number from ${MIN_VALUE} to ${MAX_VALUE}.` };
  return { ok: true, value };
}
