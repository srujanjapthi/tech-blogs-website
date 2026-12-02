import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const cApi: DiagramNode = {
  id: 'api',
  label: 'LRUCache<K, V>',
  kind: 'class',
  x: 230,
  y: 200,
  members: ['+ get(key: K): Optional<V>', '+ put(key: K, value: V): void', '+ size(): int'],
  info: '**LRUCache** as its callers see it: three public methods and nothing else. `K` is the key type and `V` the value type.',
};

const cCache: DiagramNode = {
  id: 'cache',
  label: 'LRUCache<K, V>',
  kind: 'class',
  x: 230,
  y: 200,
  hidden: true,
  members: [
    '- capacity: int',
    '- map: Map<K, Node<K, V>>',
    '- head: Node<K, V>',
    '- tail: Node<K, V>',
    '---',
    '+ get(key: K): Optional<V>',
    '+ put(key: K, value: V): void',
    '+ size(): int',
    '- moveToFront(node: Node<K, V>): void',
    '- unlink(node: Node<K, V>): void',
    '- insertAfterHead(node: Node<K, V>): void',
  ],
  info: '**LRUCache** with its private fields and helpers. The map finds a node by key; the linked list, from `head` to `tail`, keeps the nodes in order of use.',
};

const cNode: DiagramNode = {
  id: 'node',
  label: 'Node<K, V>',
  kind: 'class',
  x: 620,
  y: 200,
  hidden: true,
  members: ['~ key: K', '~ value: V', '~ prev: Node<K, V>', '~ next: Node<K, V>'],
  info: '**Node**: one entry in the linked list. `~` means package-private: only classes in the same package, here `LRUCache`, can touch the fields. `prev` and `next` point at other nodes.',
};

/* ---------- Diagram 2: get on a hit ---------- */

const gCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'Main.main',
  kind: 'generic',
  x: 100,
  y: 180,
  w: 150,
  info: 'The code that uses the cache. It only ever calls `get`, `put` and `size`.',
};

const gCache: DiagramNode = {
  id: 'cache',
  label: 'cache: LRUCache',
  kind: 'object',
  x: 370,
  y: 180,
  w: 170,
  info: 'The cache object, capacity 3. It owns the map and the linked list and keeps the two in step.',
};

const gMap: DiagramNode = {
  id: 'map',
  label: 'map: HashMap',
  kind: 'object',
  x: 660,
  y: 80,
  w: 150,
  info: 'A `HashMap` from key to node. It finds the node for a key in constant time on average, without walking the list.',
};

const gNodeA: DiagramNode = {
  id: 'a',
  label: 'a: Node',
  kind: 'object',
  x: 660,
  y: 280,
  info: 'The node that holds key `"A"` and value `1`. It is the least recently used entry when this flow starts.',
};

/* ---------- Diagram 3: put of a new key into a full cache ---------- */

const pCode: DiagramNode = { ...gCode, y: 200 };
const pCache: DiagramNode = { ...gCache, y: 200 };
const pMap: DiagramNode = { ...gMap, y: 70 };

const pNodeB: DiagramNode = {
  id: 'b',
  label: 'b: Node',
  kind: 'object',
  x: 660,
  y: 200,
  info: 'The node for key `"B"`, value `2`. It sits just before `tail`, so it is the least recently used entry.',
};

const pNodeD: DiagramNode = {
  id: 'd',
  label: 'd: Node',
  kind: 'object',
  x: 660,
  y: 330,
  hidden: true,
  info: 'The new node for key `"D"`, value `4`. It is created only after there is room for it.',
};

/* ---------- Diagram 4: a miss, then an update ---------- */

const uNodeC: DiagramNode = {
  id: 'c',
  label: 'c: Node',
  kind: 'object',
  x: 660,
  y: 300,
  info: 'The node for key `"C"`. It sits just before `tail` after the eviction, so it is the least recently used entry when this flow starts.',
};

/* ---------- Diagram 5: two threads, no lock ---------- */

const tThread1: DiagramNode = {
  id: 't1',
  label: 't1: Thread',
  kind: 'object',
  x: 110,
  y: 90,
  info: 'The first thread. It calls `get("A")` on the shared cache.',
};

const tThread2: DiagramNode = {
  id: 't2',
  label: 't2: Thread',
  kind: 'object',
  x: 110,
  y: 290,
  info: 'The second thread. It calls `get("B")` on the same cache at the same moment.',
};

const tCache: DiagramNode = {
  ...gCache,
  y: 190,
  info: 'One `LRUCache` shared by both threads, with no lock around it. It starts with A, B and C, so the list reads C, B, A.',
};

const tNodeA: DiagramNode = { ...gNodeA, x: 670, y: 90, info: 'The node for key `"A"`. Thread t1 moves it to the front.' };

const tNodeB: DiagramNode = {
  id: 'b',
  label: 'b: Node',
  kind: 'object',
  x: 670,
  y: 290,
  info: 'The node for key `"B"`. Thread t2 moves it to the front.',
};

const LIST_CBA = 'head ⇄ C ⇄ B ⇄ A ⇄ tail\nmost recent ........ least recent';
const MAP_ABC = '"A" -> node A\n"B" -> node B\n"C" -> node C';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 5:30 pm at Joseph’s chai stall outside the Pune bus stand, and the evening rush has begun. Beside the stove, within arm’s reach, is a small shelf with room for exactly three jars. Everything else he sells sits in a storeroom at the back, a dozen steps away.\n\nSomeone asks for rusk. The jar is on the shelf, and the order is ready in seconds. The next customer wants nankhatai, which is in the storeroom, so Joseph walks to the back while the queue grows. He comes back with the jar, but the shelf is full. Before the new jar goes up, one of the three has to go back.',
    },
    {
      kind: 'text',
      text: 'Which one? Joseph has a simple habit. Every time he uses a jar, he puts it back at the left end of the shelf. So the jar at the right end is always the one he hasn’t touched for the longest time, and that’s the one that goes back to the storeroom.\n\nYour programs face the same choice thousands of times a second. A food app shows a restaurant’s menu. Reading it from the database takes a few milliseconds, roughly; reading it from memory takes well under a microsecond. So the app keeps recently used menus in memory: a **cache**. Memory is limited, so the cache has a **capacity**, and once it’s full, adding an entry means throwing an old one out.',
    },
    {
      kind: 'text',
      text: 'Joseph’s habit has a name: **least recently used**, or **LRU**. When something must go, evict the entry nobody has touched for the longest time. In this project we build an LRU cache whose two operations, `get` and `put`, take the same small amount of time whether it holds ten entries or ten million.',
    },
    {
      kind: 'table',
      caption: 'Every part of Joseph’s shelf has a partner in the cache.',
      columns: ['At the chai stall', 'In the cache'],
      rows: [
        ['The shelf within arm’s reach', 'The cache, in memory'],
        ['Room for three jars', 'The capacity'],
        ['The storeroom at the back', 'The database: always right, but slow'],
        ['The jar is already on the shelf', 'A cache **hit**'],
        ['A walk to the storeroom', 'A cache **miss**'],
        ['A used jar goes back at the left end', 'The entry becomes the most recently used'],
        ['The jar at the right end goes back', 'The least recently used entry is **evicted**'],
      ],
    },
    {
      kind: 'text',
      text: 'Notice what Joseph keeps: what was asked for *recently*, not what sells *most often*. Parle-G may be his bestseller this week, but if nobody has asked for it this evening, it goes back. Keeping the most popular items is a different rule, and the Extensions section shows where it would plug in.\n\n**The shelf keeps what you touched last, and the oldest touch leaves first.**',
    },
    { kind: 'heading', text: 'The first version: a map and a list' },
    {
      kind: 'text',
      text: 'Let’s write the version most of us would write first. Keep the values in a map, and keep the keys in a list in order of use, oldest first.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NaiveLRUCache.java',
      caption: 'Correct but slow: every get and put walks or shifts the list.',
      code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public class NaiveLRUCache<K, V> {
    private final int capacity;
    private final Map<K, V> values = new HashMap<>();
    private final List<K> order = new ArrayList<>(); // least recently used first

    public NaiveLRUCache(int capacity) {
        this.capacity = capacity;
    }

    public Optional<V> get(K key) {
        if (!values.containsKey(key)) {
            return Optional.empty();
        }
        order.remove(key); // searches the list from the start
        order.add(key);
        return Optional.of(values.get(key));
    }

    public void put(K key, V value) {
        if (values.containsKey(key)) {
            order.remove(key); // searches again
        } else if (values.size() == capacity) {
            K eldest = order.remove(0); // shifts every other key one place left
            values.remove(eldest);
        }
        values.put(key, value);
        order.add(key);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'naiveLruCache.ts',
          code: `class NaiveLRUCache<K, V> {
  private readonly capacity: number;
  private readonly values = new Map<K, V>();
  private readonly order: K[] = []; // least recently used first

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  get(key: K): V | null {
    if (!this.values.has(key)) {
      return null;
    }
    this.order.splice(this.order.indexOf(key), 1); // searches the array from the start
    this.order.push(key);
    return this.values.get(key) ?? null;
  }

  put(key: K, value: V): void {
    if (this.values.has(key)) {
      this.order.splice(this.order.indexOf(key), 1); // searches again
    } else if (this.values.size === this.capacity) {
      const eldest = this.order.shift() as K; // shifts every other key one place left
      this.values.delete(eldest);
    }
    this.values.set(key, value);
    this.order.push(key);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'It works. Now picture it holding 100,000 menus. `order.remove(key)` checks the keys one by one until it finds the right one, then slides every key after it one place to the left. `order.remove(0)` takes out the first key and slides all the others along. So one `get` can touch 100,000 list slots.\n\nThat’s Joseph walking the length of a very long shelf to find one jar, then shuffling every other jar along to close the gap. A cache exists to be fast, so this defeats its purpose.',
    },
    {
      kind: 'text',
      text: 'People describe this with **Big O notation**. **O(n)** means the work grows in step with *n*, the number of entries. **O(1)**, or constant time, means the work stays the same whatever *n* is. The naive cache is O(n) per call. Our goal is O(1) for both `get` and `put`.\n\n**A cache is only worth having if asking it is cheap.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Eviction', meaning: 'Removing an entry to make room for a new one. An **eviction policy** decides which entry goes.' },
        { term: 'LRU', meaning: 'Least recently used: the policy that evicts the entry whose last `get` or `put` is the oldest.' },
        { term: 'Doubly linked list', meaning: 'A chain of nodes where each node points to the one before it (`prev`) and the one after it (`next`). Any node can be unlinked in a few steps if you already hold it.' },
        { term: 'Sentinel node', meaning: 'A dummy node that holds no data and marks an end of the list. Here, `head` and `tail` are sentinels.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: 'In an interview, the problem is often one line: “Design an LRU cache.” Pin down the details before you draw anything.',
    },
    {
      kind: 'list',
      items: [
        '**Get.** `get(key)` returns the value if the key is cached, and counts as a use of that key. A miss returns "no value" and changes nothing.',
        '**Put.** `put(key, value)` stores the value. If the key exists, it replaces the value and counts as a use. If the key is new and the cache is full, it first evicts the least recently used entry.',
        '**Capacity.** A fixed number of entries, at least 1, set when the cache is created.',
        '**Speed.** Both operations take O(1) time on average.',
        '**Generic.** Keys and values can be any type, using [generics](lesson:generics): `LRUCache<K, V>`.',
      ],
    },
    {
      kind: 'list',
      items: [
        '**Out of scope** for the core design: expiry times, size measured in bytes, persistence to disk, and sharing one cache across machines. The Extensions section shows where some of them would plug in.',
        '**Clarifying questions** worth asking: What should a miss return? Do reads count as use, or only writes? Are `null` keys or values allowed? Will several threads use the cache at once? Should anything happen when an entry is evicted, such as a callback?',
      ],
    },
    {
      kind: 'text',
      text: 'Answers for this lesson: a miss returns an empty `Optional` in Java and `null` in TypeScript. Many interview problems, and the lab below, use whole-number values and return `-1` for a miss instead. Both reads and writes count as use. `null` keys and values are rejected. Threads are handled in the section on concurrency.',
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'text',
      text: 'Here’s the trick: use two data structures, each for what it does best. A **hash map** finds a key in O(1) on average, but it keeps no useful order. A **doubly linked list** keeps an order and can move any node in O(1), but only if you already hold that node. So the map stores, for each key, the list node that holds it.\n\nBack at the stall, the list is the shelf from left to right. The map is Joseph’s eye: he spots the rusk jar at once, wherever it sits, without checking the jars one by one.',
    },
    {
      kind: 'table',
      columns: ['Entity', 'Responsibility'],
      rows: [
        ['`LRUCache<K, V>`', 'The public API (`get`, `put`, `size`). Owns the map and the list and keeps them in step. Enforces the capacity.'],
        ['`Node<K, V>`', 'One cached entry: its `key`, its `value`, and links to the nodes before and after it. It stores its own key so that eviction can delete the right map entry.'],
        ['`map` (a `HashMap`)', 'Finds the node for a key in one step, on average.'],
        ['`head` and `tail` (sentinels)', 'Fixed dummy nodes at the two ends. The node after `head` is the most recently used. The node before `tail` is the least recently used.'],
      ],
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'Two classes are all we need: the cache, and the nodes it strings together.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'LRUCache and Node',
        width: 800,
        height: 400,
        nodes: [cApi, cCache, cNode],
        edges: [{ id: 'cache-node', from: 'cache', to: 'node', relation: 'composition', fromLabel: '1', toLabel: '*', hidden: true }],
        steps: [
          {
            title: 'What callers see',
            caption: 'From the outside, the cache is three methods, and we’ll open it up one piece at a time. `get` returns an `Optional<V>`: a box that holds a value or is empty. Nothing about maps or lists leaks out.',
            focus: ['api'],
          },
          {
            title: 'The fields inside',
            caption: 'Inside are four private fields: the capacity, the map, and the two sentinel nodes, `head` and `tail`. Callers can rely on the three public methods and nothing else.',
            hide: ['api'],
            show: ['cache'],
            focus: ['cache'],
          },
          {
            title: 'The map finds nodes',
            caption: 'The map’s keys are cache keys. Its values are not the cached values but the nodes that hold them. One map lookup gives you the node, ready to move.',
            focus: ['cache'],
            inspect: [{ label: 'map after put A, B, C', content: MAP_ABC, language: 'text' }],
          },
          {
            title: 'A node per entry',
            caption: '`Node` holds the key, the value, and links to its two neighbors. The links are what let the cache move a node without searching.',
            show: ['node'],
            focus: ['node'],
          },
          {
            title: 'The cache owns its nodes',
            caption: 'The filled diamond is composition: nodes are created and discarded by the cache and never exist outside it. One cache holds many nodes.',
            show: ['cache-node'],
            focus: ['cache', 'node'],
            activeEdges: ['cache-node'],
          },
          {
            title: 'Two sentinels mark the ends',
            caption: '`head` and `tail` are nodes with no key. Because they are always there, every real node has a node on each side, so unlink and insert never check for `null`.',
            focus: ['cache', 'node'],
            activeEdges: ['cache-node'],
            inspect: [{ label: 'list after put A, B, C', content: LIST_CBA, language: 'text' }],
          },
          {
            title: 'Two moves do all the work',
            caption: 'Every operation is built from two private moves: `unlink` takes a node out of the list, and `insertAfterHead` puts one at the front. `moveToFront` is simply the two in a row.',
            focus: ['cache'],
          },
          {
            title: 'The whole design',
            caption: 'That’s all of it: one class callers see, and one they never do. The map finds a node in one step, and the links let the cache move it in one step.',
            focus: ['cache', 'node'],
            activeEdges: ['cache-node'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The map answers “where is it?”, and the list answers “who’s been waiting longest?”.**',
    },
    { kind: 'heading', text: 'Key flows' },
    {
      kind: 'text',
      text: 'Both flows start from a cache of capacity 3 after `put("A", 1)`, `put("B", 2)` and `put("C", 3)`. One-letter keys and small numbers keep the pictures readable, and the lab below uses the same letters. The last key put is the most recent, so the list reads C, B, A from the front.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'get("A"): a hit moves the node to the front',
        width: 800,
        height: 340,
        nodes: [gCode, gCache, gMap, gNodeA],
        edges: [
          { id: 'code-cache', from: 'code', to: 'cache' },
          { id: 'cache-map', from: 'cache', to: 'map' },
          { id: 'cache-a', from: 'cache', to: 'a' },
        ],
        steps: [
          {
            title: 'The starting state',
            caption: 'Three entries, and the cache is full. A is at the back, next in line for eviction.',
            focus: ['cache', 'map', 'a'],
            nodeState: { a: { tone: 'warn', badge: 'least recent' } },
            inspect: [
              { label: 'list', content: LIST_CBA, language: 'text' },
              { label: 'map', content: MAP_ABC, language: 'text' },
            ],
          },
          {
            title: 'Your code asks for A',
            caption: 'Your code calls `cache.get("A")`.',
            focus: ['code', 'cache'],
            activeEdges: ['code-cache'],
            packets: [{ path: ['code', 'cache'], label: 'get("A")' }],
          },
          {
            title: 'Look up the key',
            caption: 'The cache asks the map for key `"A"`. This is one hash lookup, not a walk through the list.',
            focus: ['cache', 'map'],
            activeEdges: ['cache-map'],
            packets: [{ path: ['cache', 'map'], label: 'get("A")' }],
          },
          {
            title: 'The map returns the node',
            caption: 'The map hands back the node itself. The cache now holds the very object it needs to move.',
            focus: ['cache', 'map'],
            activeEdges: ['cache-map'],
            packets: [{ path: ['map', 'cache'], label: 'node a', tone: 'response' }],
          },
          {
            title: 'Unlink A',
            caption: 'A’s two neighbors are B and `tail`. The cache points them at each other, which takes A out of the chain. That is two pointer writes.',
            focus: ['cache', 'a'],
            activeEdges: ['cache-a'],
            nodeState: { a: { tone: 'busy', badge: 'unlinked' } },
            inspect: [
              { label: 'unlink(a)', content: 'B.next = tail\ntail.prev = B', language: 'text' },
              { label: 'list', content: 'head ⇄ C ⇄ B ⇄ tail      (A is detached)', language: 'text' },
            ],
          },
          {
            title: 'Insert A after head',
            caption: 'The cache links A between `head` and C, the old first node. That is four pointer writes, and A is now the most recently used.',
            focus: ['cache', 'a'],
            activeEdges: ['cache-a'],
            nodeState: { a: { tone: 'ok', badge: 'most recent' } },
            inspect: [
              { label: 'insertAfterHead(a)', content: 'A.prev = head\nA.next = C\nC.prev = A\nhead.next = A', language: 'text' },
              { label: 'list', content: 'head ⇄ A ⇄ C ⇄ B ⇄ tail', language: 'text' },
            ],
          },
          {
            title: 'Return the value',
            caption: 'The cache returns the value inside an `Optional`. B is now next in line for eviction. The map did not change at all: a hit only reorders the list.',
            focus: ['code', 'cache'],
            activeEdges: ['code-cache'],
            packets: [{ path: ['cache', 'code'], label: 'Optional[1]', tone: 'response' }],
            inspect: [{ label: 'list', content: 'head ⇄ A ⇄ C ⇄ B ⇄ tail\nmost recent ........ least recent', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Six pointer writes and one map lookup, whether the cache holds 3 entries or 3 million. That’s Joseph putting the rusk jar back at the left end: one jar moves, and no other jar has to.\n\nNow the case that evicts. The cache carries on from where the first flow ended.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'put("D", 4) into a full cache: evict, then insert',
        width: 800,
        height: 400,
        nodes: [pCode, pCache, pMap, pNodeB, pNodeD],
        edges: [
          { id: 'code-cache', from: 'code', to: 'cache' },
          { id: 'cache-map', from: 'cache', to: 'map' },
          { id: 'cache-b', from: 'cache', to: 'b' },
          { id: 'cache-d', from: 'cache', to: 'd', hidden: true },
        ],
        steps: [
          {
            title: 'Your code puts a new key',
            caption: 'Your code calls `cache.put("D", 4)`. The list is A, C, B, and the cache is full.',
            focus: ['code', 'cache'],
            activeEdges: ['code-cache'],
            packets: [{ path: ['code', 'cache'], label: 'put("D", 4)' }],
            inspect: [{ label: 'list', content: 'head ⇄ A ⇄ C ⇄ B ⇄ tail', language: 'text' }],
          },
          {
            title: 'Is D already cached?',
            caption: 'The cache asks the map for `"D"` and gets nothing back. So this is a new key, not an update.',
            focus: ['cache', 'map'],
            activeEdges: ['cache-map'],
            packets: [
              { path: ['cache', 'map'], label: 'get("D")' },
              { path: ['map', 'cache'], label: 'null', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The cache is full',
            caption: 'The size is 3 and the capacity is 3, so something must go first. The victim is always the node just before `tail`: B.',
            focus: ['cache', 'b'],
            nodeState: { cache: { tone: 'warn', badge: 'full: 3 of 3' }, b: { tone: 'warn', badge: 'least recent' } },
            inspect: [{ label: 'choose the victim', content: 'map.size() = 3, capacity = 3\nlru = tail.prev   // node b', language: 'text' }],
          },
          {
            title: 'Unlink B',
            caption: 'B’s neighbors, C and `tail`, are pointed at each other. B is out of the list.',
            focus: ['cache', 'b'],
            activeEdges: ['cache-b'],
            nodeState: { b: { tone: 'error', badge: 'evicted' } },
            inspect: [
              { label: 'unlink(b)', content: 'C.next = tail\ntail.prev = C', language: 'text' },
              { label: 'list', content: 'head ⇄ A ⇄ C ⇄ tail', language: 'text' },
            ],
          },
          {
            title: 'Remove B from the map',
            caption: 'The map must forget B too, or it would point at a node outside the list. The node stores its own key, so the cache knows to remove `"B"`.',
            focus: ['cache', 'map'],
            activeEdges: ['cache-map'],
            packets: [{ path: ['cache', 'map'], label: 'remove("B")', tone: 'data' }],
            inspect: [{ label: 'map', content: '"A" -> node A\n"C" -> node C', language: 'text' }],
          },
          {
            title: 'Create the new node',
            caption: 'Now there is room, and B is gone for good. The cache creates a node for D with value 4. It is not linked to anything yet.',
            show: ['d', 'cache-d'],
            hide: ['b', 'cache-b'],
            focus: ['cache', 'd'],
            activeEdges: ['cache-d'],
            nodeState: { d: { tone: 'busy', badge: 'new' } },
            inspect: [{ label: 'create', content: 'd = new Node<>("D", 4)', language: 'text' }],
          },
          {
            title: 'Add D to the map',
            caption: 'The map now points `"D"` at the new node.',
            focus: ['cache', 'map'],
            activeEdges: ['cache-map'],
            packets: [{ path: ['cache', 'map'], label: 'put("D", d)', tone: 'data' }],
            inspect: [{ label: 'map', content: '"A" -> node A\n"C" -> node C\n"D" -> node D', language: 'text' }],
          },
          {
            title: 'Insert D after head',
            caption: 'The same four pointer writes as before put D at the front. D is the most recently used entry.',
            focus: ['cache', 'd'],
            activeEdges: ['cache-d'],
            nodeState: { d: { tone: 'ok', badge: 'most recent' } },
            inspect: [
              { label: 'insertAfterHead(d)', content: 'D.prev = head\nD.next = A\nA.prev = D\nhead.next = D', language: 'text' },
              { label: 'list', content: 'head ⇄ D ⇄ A ⇄ C ⇄ tail', language: 'text' },
            ],
          },
          {
            title: 'Done',
            caption: '`put` returns nothing. The cache is still full, the map and the list agree, and C is next in line for eviction.',
            focus: ['code', 'cache'],
            activeEdges: ['code-cache'],
            packets: [{ path: ['cache', 'code'], label: 'return', tone: 'response' }],
            inspect: [{ label: 'final state', content: 'list: head ⇄ D ⇄ A ⇄ C ⇄ tail\nmap:  "A", "C", "D"\nsize: 3 of 3', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice the order: unlink the old node and remove its key, then create, store and insert the new one. Evicting first means the cache never holds more than its capacity, even for a moment, just as Joseph’s shelf never holds four jars.\n\nTwo smaller cases finish the picture, and the demo in the Code section runs them right after the eviction: a read of B, which is gone now, and a new value for C, which is already cached.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'get("B") misses, then put("C", 30) updates',
        width: 800,
        height: 380,
        nodes: [pCode, pCache, pMap, uNodeC],
        edges: [
          { id: 'code-cache', from: 'code', to: 'cache' },
          { id: 'cache-map', from: 'cache', to: 'map' },
          { id: 'cache-c', from: 'cache', to: 'c' },
        ],
        steps: [
          {
            title: 'Where the eviction left us',
            caption: 'The cache carries on from the last flow: D, A, C, with C at the back. B was evicted. Two calls come next: a read of B, then a new value for C.',
            focus: ['cache', 'map', 'c'],
            nodeState: { c: { tone: 'warn', badge: 'least recent' } },
            inspect: [
              { label: 'list', content: 'head ⇄ D ⇄ A ⇄ C ⇄ tail\nmost recent ........ least recent', language: 'text' },
              { label: 'map', content: '"A" -> node A\n"C" -> node C\n"D" -> node D', language: 'text' },
            ],
          },
          {
            title: 'Your code asks for B',
            caption: 'Your code calls `cache.get("B")`.',
            focus: ['code', 'cache'],
            activeEdges: ['code-cache'],
            packets: [{ path: ['code', 'cache'], label: 'get("B")' }],
          },
          {
            title: 'The map has no B',
            caption: 'The cache asks the map for `"B"` and gets `null` back. B left the map when it was evicted.',
            focus: ['cache', 'map'],
            activeEdges: ['cache-map'],
            packets: [
              { path: ['cache', 'map'], label: 'get("B")' },
              { path: ['map', 'cache'], label: 'null', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'A miss changes nothing',
            caption: 'The cache returns an empty `Optional`, and your code prints -1 through `orElse(-1)`. The list wasn’t touched: reading a key that isn’t there doesn’t count as a use.',
            focus: ['code', 'cache'],
            activeEdges: ['code-cache'],
            packets: [{ path: ['cache', 'code'], label: 'Optional.empty', tone: 'response' }],
            inspect: [
              { label: 'list (unchanged)', content: 'head ⇄ D ⇄ A ⇄ C ⇄ tail', language: 'text' },
              { label: 'printed', content: '-1', language: 'text' },
            ],
          },
          {
            title: 'Your code puts C again',
            caption: 'Next, your code calls `cache.put("C", 30)`. The cache is still full, but C is already in it.',
            focus: ['code', 'cache'],
            activeEdges: ['code-cache'],
            packets: [{ path: ['code', 'cache'], label: 'put("C", 30)' }],
          },
          {
            title: 'The map finds C',
            caption: 'This time the map has the key. It hands back node c, so this `put` is an update, not a new entry.',
            focus: ['cache', 'map'],
            activeEdges: ['cache-map'],
            packets: [
              { path: ['cache', 'map'], label: 'get("C")' },
              { path: ['map', 'cache'], label: 'node c', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Update the value in place',
            caption: 'The cache writes 30 into the node it already has. No node is created, so nothing needs to be evicted.',
            focus: ['cache', 'c'],
            activeEdges: ['cache-c'],
            nodeState: { c: { tone: 'busy', badge: 'value 30' } },
            inspect: [{ label: 'update', content: 'node.value = 30', language: 'text' }],
          },
          {
            title: 'Unlink C',
            caption: 'C’s neighbors are A and `tail`. The cache points them at each other, the same two writes as before.',
            focus: ['cache', 'c'],
            activeEdges: ['cache-c'],
            nodeState: { c: { tone: 'busy', badge: 'unlinked' } },
            inspect: [
              { label: 'unlink(c)', content: 'A.next = tail\ntail.prev = A', language: 'text' },
              { label: 'list', content: 'head ⇄ D ⇄ A ⇄ tail      (C is detached)', language: 'text' },
            ],
          },
          {
            title: 'Insert C after head',
            caption: 'Four more writes put C in front of D. C is now the most recently used, and A is next in line for eviction.',
            focus: ['cache', 'c'],
            activeEdges: ['cache-c'],
            nodeState: { c: { tone: 'ok', badge: 'most recent' } },
            inspect: [
              { label: 'insertAfterHead(c)', content: 'C.prev = head\nC.next = D\nD.prev = C\nhead.next = C', language: 'text' },
              { label: 'list', content: 'head ⇄ C ⇄ D ⇄ A ⇄ tail', language: 'text' },
            ],
          },
          {
            title: 'Nothing was evicted',
            caption: '`put` returns, and the size is still 3. An update replaces a value and moves its node to the front, but it never pushes anyone out.',
            focus: ['code', 'cache'],
            activeEdges: ['code-cache'],
            packets: [{ path: ['cache', 'code'], label: 'return', tone: 'response' }],
            inspect: [
              { label: 'final state', content: 'list: head ⇄ C ⇄ D ⇄ A ⇄ tail\nmap:  "A", "C", "D"\nsize: 3 of 3', language: 'text' },
              { label: 'printed next', content: '[C=30, D=4, A=1]\n3', language: 'text' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A miss leaves everything as it was, and an update never evicts, even in a full cache.\n\n**Every change to the order is built from two moves: take a node out, and put a node at the front.**\n\nTry it yourself below. Fill the cache, read the key just before `tail`, then put a new key, and watch which entry is evicted.',
    },
    {
      kind: 'lab',
      lab: 'lru-cache',
    },
    { kind: 'heading', text: 'Code' },
    {
      kind: 'text',
      text: 'We start with the node, the jar on our shelf. It has no `public`, so only code in the same package can see it, and nothing outside the cache should. In real code it’s often a `private static` class nested inside `LRUCache`; here it gets its own file so you can read it on its own.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Node.java',
      caption: 'One entry in the doubly linked list.',
      code: `final class Node<K, V> {
    final K key;
    V value;
    Node<K, V> prev;
    Node<K, V> next;

    Node(K key, V value) {
        this.key = key;
        this.value = value;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'node.ts',
          code: `class Node<K, V> {
  readonly key: K;
  value: V;
  prev: Node<K, V> | null = null;
  next: Node<K, V> | null = null;

  constructor(key: K, value: V) {
    this.key = key;
    this.value = value;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The `key` field is `final`: a node holds one key for its whole life. The `value` can change, because a `put` on an existing key updates it in place. `prev` and `next` are the node’s two hands, one on each neighbor.\n\nNow the cache itself. Read `unlink` and `insertAfterHead` first: they’re the two moves from the diagrams, and every public method is built from them.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LRUCache.java',
      caption: 'The cache: a hash map for lookup and a doubly linked list for order.',
      code: `import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.StringJoiner;

public class LRUCache<K, V> {
    private final int capacity;
    private final Map<K, Node<K, V>> map = new HashMap<>();
    private final Node<K, V> head = new Node<>(null, null);
    private final Node<K, V> tail = new Node<>(null, null);

    public LRUCache(int capacity) {
        if (capacity < 1) {
            throw new IllegalArgumentException("capacity must be at least 1: " + capacity);
        }
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }

    public Optional<V> get(K key) {
        Node<K, V> node = map.get(key);
        if (node == null) {
            return Optional.empty(); // a miss changes nothing
        }
        moveToFront(node);
        return Optional.of(node.value);
    }

    public void put(K key, V value) {
        Objects.requireNonNull(key, "key");
        Objects.requireNonNull(value, "value");
        Node<K, V> node = map.get(key);
        if (node != null) {
            node.value = value;
            moveToFront(node);
            return;
        }
        if (map.size() >= capacity) {
            Node<K, V> lru = tail.prev;
            unlink(lru);
            map.remove(lru.key);
        }
        Node<K, V> created = new Node<>(key, value);
        map.put(key, created);
        insertAfterHead(created);
    }

    public int size() {
        return map.size();
    }

    private void moveToFront(Node<K, V> node) {
        unlink(node);
        insertAfterHead(node);
    }

    private void unlink(Node<K, V> node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    private void insertAfterHead(Node<K, V> node) {
        Node<K, V> first = head.next;
        node.prev = head;
        node.next = first;
        first.prev = node;
        head.next = node;
    }

    @Override
    public String toString() {
        StringJoiner joiner = new StringJoiner(", ", "[", "]");
        for (Node<K, V> n = head.next; n != tail; n = n.next) {
            joiner.add(n.key + "=" + n.value);
        }
        return joiner.toString();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'lruCache.ts',
          code: `class LRUCache<K, V> {
  private readonly capacity: number;
  private readonly map = new Map<K, Node<K, V>>();
  private readonly head = new Node<K, V>(undefined as K, undefined as V);
  private readonly tail = new Node<K, V>(undefined as K, undefined as V);

  constructor(capacity: number) {
    if (!Number.isInteger(capacity) || capacity < 1) {
      throw new RangeError(\`capacity must be a whole number of at least 1: \${capacity}\`);
    }
    this.capacity = capacity;
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  get(key: K): V | null {
    const node = this.map.get(key);
    if (node === undefined) {
      return null; // a miss changes nothing
    }
    this.moveToFront(node);
    return node.value;
  }

  put(key: K, value: V): void {
    const node = this.map.get(key);
    if (node !== undefined) {
      node.value = value;
      this.moveToFront(node);
      return;
    }
    if (this.map.size >= this.capacity) {
      const lru = this.tail.prev!;
      this.unlink(lru);
      this.map.delete(lru.key);
    }
    const created = new Node(key, value);
    this.map.set(key, created);
    this.insertAfterHead(created);
  }

  size(): number {
    return this.map.size;
  }

  private moveToFront(node: Node<K, V>): void {
    this.unlink(node);
    this.insertAfterHead(node);
  }

  private unlink(node: Node<K, V>): void {
    node.prev!.next = node.next;
    node.next!.prev = node.prev;
  }

  private insertAfterHead(node: Node<K, V>): void {
    const first = this.head.next!;
    node.prev = this.head;
    node.next = first;
    first.prev = node;
    this.head.next = node;
  }

  toString(): string {
    const parts: string[] = [];
    for (let n = this.head.next!; n !== this.tail; n = n.next!) {
      parts.push(\`\${String(n.key)}=\${String(n.value)}\`);
    }
    return \`[\${parts.join(', ')}]\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice three things.',
    },
    {
      kind: 'list',
      items: [
        'The constructor links `head` straight to `tail`, so an empty cache is just two sentinels holding hands.',
        '`put` rejects `null` with `Objects.requireNonNull`, because an `Optional` can’t hold `null`. TypeScript’s strict mode already refuses `null` for a parameter typed `K` or `V`, unless the caller picks a type that includes it, so its tab has no such check.',
        '`toString` walks the list from front to back, so you can print the order of use.',
      ],
    },
    {
      kind: 'text',
      text: 'In the TypeScript tab, `!` after `node.prev` tells the compiler that the neighbor exists, and the sentinels guarantee it. The sentinels themselves are created with `undefined as K`, a cast that’s safe because nobody ever reads their key or value.\n\nTime to run it. The demo replays the key flows above, in the same order. It prints `-1` for a miss, the lab’s convention, using `orElse(-1)` in Java and `?? -1` in TypeScript.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The demo, with the output it prints in the comments.',
      code: `public class Main {
    public static void main(String[] args) {
        LRUCache<String, Integer> cache = new LRUCache<>(3);
        cache.put("A", 1);
        cache.put("B", 2);
        cache.put("C", 3);
        System.out.println(cache);                     // [C=3, B=2, A=1]

        System.out.println(cache.get("A").orElse(-1)); // 1
        System.out.println(cache);                     // [A=1, C=3, B=2]

        cache.put("D", 4); // full, so B is evicted
        System.out.println(cache);                     // [D=4, A=1, C=3]
        System.out.println(cache.get("B").orElse(-1)); // -1

        cache.put("C", 30); // an update: nothing is evicted
        System.out.println(cache);                     // [C=30, D=4, A=1]
        System.out.println(cache.size());              // 3
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const cache = new LRUCache<string, number>(3);
cache.put('A', 1);
cache.put('B', 2);
cache.put('C', 3);
console.log(cache.toString()); // [C=3, B=2, A=1]

console.log(cache.get('A') ?? -1); // 1
console.log(cache.toString()); // [A=1, C=3, B=2]

cache.put('D', 4); // full, so B is evicted
console.log(cache.toString()); // [D=4, A=1, C=3]
console.log(cache.get('B') ?? -1); // -1

cache.put('C', 30); // an update: nothing is evicted
console.log(cache.toString()); // [C=30, D=4, A=1]
console.log(cache.size()); // 3`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first line shows C, B, A, newest first. `get("A")` returned 1 and moved A to the front, so B became the oldest. `put("D", 4)` found the cache full and evicted B, which is why the next `get("B")` printed -1. The last `put` took the update path: C moved to the front with its new value, and the size stayed at 3. Both versions print the same seven lines.',
    },
    {
      kind: 'think',
      question: 'Why does `Node` store its key, when the map already maps each key to its node?',
      answer: 'Because eviction starts from the other side. The cache finds the victim through `tail.prev`, which gives a node, not a key. To remove the matching map entry, it needs that node’s key. Without the key in the node, it would have to search the whole map for the entry whose value is this node, which is O(n) and defeats the design.',
    },
    { kind: 'heading', text: 'The built-in alternative' },
    {
      kind: 'text',
      text: 'Java already ships this exact structure. A `LinkedHashMap` is a hash map that also links its entries in a list. Its documentation describes a special constructor whose order is "the order in which its entries were last accessed, from least-recently accessed to most-recently (access-order)", and adds: "This kind of map is well-suited to building LRU caches."\n\nTwo pieces turn it into an LRU cache. Pass `true` as the third constructor argument to get access order. Then override `removeEldestEntry`, which `put` calls after each insertion: return `true`, and the eldest entry is evicted.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SimpleLRUCache.java',
      caption: 'An LRU cache in a few lines. The TypeScript tab uses the insertion order of Map instead.',
      code: `import java.util.LinkedHashMap;

public class SimpleLRUCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;

    public SimpleLRUCache(int capacity) {
        super(16, 0.75f, true); // initial size, load factor, access order
        this.capacity = capacity;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'simpleLruCache.ts',
          code: `class SimpleLRUCache<K, V> {
  private readonly capacity: number;
  private readonly map = new Map<K, V>(); // iterates oldest key first

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  get(key: K): V | null {
    if (!this.map.has(key)) {
      return null;
    }
    const value = this.map.get(key) as V;
    this.map.delete(key); // deleting and setting again moves the key to the end
    this.map.set(key, value);
    return value;
  }

  put(key: K, value: V): void {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) {
      const eldest = this.map.keys().next().value as K;
      this.map.delete(eldest);
    }
  }

  keys(): K[] {
    return [...this.map.keys()];
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The eldest entry, B, is evicted. Java prints the key set; TypeScript prints an array.',
      code: `public class Main {
    public static void main(String[] args) {
        SimpleLRUCache<String, Integer> simple = new SimpleLRUCache<>(2);
        simple.put("A", 1);
        simple.put("B", 2);
        simple.get("A"); // A becomes the most recently used
        simple.put("C", 3);
        System.out.println(simple.keySet()); // [A, C]
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const simple = new SimpleLRUCache<string, number>(2);
simple.put('A', 1);
simple.put('B', 2);
simple.get('A'); // A becomes the most recently used
simple.put('C', 3);
console.log(simple.keys()); // [ 'A', 'C' ]`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Reading A made B the oldest, so putting C evicted B. Java prints the key set eldest first; TypeScript prints the same keys as an array.\n\nThe TypeScript version relies on a documented property of `Map`: it "remembers the original insertion order of the keys", as MDN puts it. Setting an existing key doesn’t move it, so `get` deletes the key and sets it again to send it to the end.',
    },
    {
      kind: 'text',
      text: 'In production, use the built-in version or a cache library. Write the linked list yourself when the interviewer asks for it, or when you need control the built-in doesn’t give, such as an eviction callback.\n\nOne more trade-off: `SimpleLRUCache` *extends* `LinkedHashMap`, so callers also get every `Map` method, from `putAll` to `entrySet`, and the cache’s small, clear API is lost. Wrapping the map in a private field keeps the API to `get` and `put`, as [Composition over inheritance](lesson:composition-over-inheritance) explains.\n\n**At work, reach for the built-in. In an interview, show you could build it.**',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      columns: ['Decision', 'Technique or pattern', 'Why'],
      rows: [
        ['Map from key to **node**, not to value', 'Index into a linked structure', 'One lookup gives the node, so it can be moved in O(1)'],
        ['Doubly linked, not singly linked', 'Doubly linked list', 'Unlinking needs the node before; `prev` gives it without a walk'],
        ['`head` and `tail` sentinels', 'Sentinel nodes', 'No special cases for the first node, the last node or an empty list'],
        ['Node stores its key', 'Back-reference', 'Eviction starts from a node and must delete its map entry'],
        ['Evict before inserting', 'Order of operations', 'Size never goes over capacity, even briefly'],
        ['`Optional<V>` / `V | null` for a miss', 'Explicit absence (see [error handling](lesson:error-handling))', 'A miss is a normal outcome, not an exception'],
        ['`Node` hidden from callers', '[Encapsulation](lesson:encapsulation)', 'Callers cannot break the links between map and list'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** A timestamp per entry, with a scan for the oldest on eviction, makes eviction O(n). A priority queue ordered by last use makes each operation O(log n), because every `get` must reorder it. The map plus list is the standard way to get exact LRU with O(1) for both operations.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'LRU in real caches',
      text: 'Redis, the in-memory data store, offers an `allkeys-lru` eviction policy. Its documentation says the algorithm "uses an approximation of the least recently used keys rather than calculating them exactly": it samples a few keys at random and evicts the one idle longest. It explains that true LRU "costs more memory".\n\nCaffeine, a widely used Java cache library, goes further. Its documentation says it "uses the Window TinyLfu policy due to its high hit rate and low memory footprint", and notes that LRU "may have a poor hit rate in cases like full scans". A full scan reads every key once, which pushes the useful keys out.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'Picture two helpers rearranging Joseph’s shelf at the same moment, each sure the other isn’t touching it. Jars end up in the wrong place, or on the floor.\n\nOur cache has the same problem with threads. A `get` looks like a read, but a hit rewrites six pointers. If two threads move nodes at the same moment, their pointer writes can interleave and leave the list broken, with nodes lost or linked in a loop. This is the race condition from [Concurrency basics](lesson:concurrency-basics). The `LinkedHashMap` documentation says the same of its own access order: "merely querying the map with get is a structural modification."',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two hits at the same moment, with no lock',
        width: 800,
        height: 380,
        nodes: [tThread1, tThread2, tCache, tNodeA, tNodeB],
        edges: [
          { id: 't1-cache', from: 't1', to: 'cache' },
          { id: 't2-cache', from: 't2', to: 'cache' },
          { id: 'cache-a', from: 'cache', to: 'a' },
          { id: 'cache-b', from: 'cache', to: 'b' },
        ],
        steps: [
          {
            title: 'Two threads, one cache, no lock',
            caption: 'Two threads share the cache from the key flows, straight after its three puts, and nothing stops them running at the same time. Thread t1 is about to read A and t2 to read B. Both are hits, so each will move a node to the front.',
            focus: ['t1', 't2', 'cache'],
            inspect: [{ label: 'list', content: LIST_CBA, language: 'text' }],
          },
          {
            title: 'Both threads call get',
            caption: 'At the same moment, t1 calls `get("A")` and t2 calls `get("B")`. Each finds its node in the map.',
            focus: ['t1', 't2', 'cache'],
            activeEdges: ['t1-cache', 't2-cache'],
            packets: [
              { path: ['t1', 'cache'], label: 'get("A")' },
              { path: ['t2', 'cache'], label: 'get("B")' },
            ],
          },
          {
            title: 't1 unlinks A',
            caption: 't1 points A’s neighbors, B and `tail`, at each other. A is out of the list.',
            focus: ['t1', 'cache', 'a'],
            activeEdges: ['cache-a'],
            nodeState: { a: { tone: 'busy', badge: 'unlinked' } },
            inspect: [
              { label: 't1: unlink(a)', content: 'B.next = tail\ntail.prev = B', language: 'text' },
              { label: 'list', content: 'head ⇄ C ⇄ B ⇄ tail      (A is detached)', language: 'text' },
            ],
          },
          {
            title: 't2 unlinks B',
            caption: 't2 does the same for B, whose neighbors are now C and `tail`. Both nodes are off the list, and so far nothing has gone wrong.',
            focus: ['t2', 'cache', 'b'],
            activeEdges: ['cache-b'],
            nodeState: { a: { tone: 'busy', badge: 'unlinked' }, b: { tone: 'busy', badge: 'unlinked' } },
            inspect: [
              { label: 't2: unlink(b)', content: 'C.next = tail\ntail.prev = C', language: 'text' },
              { label: 'list', content: 'head ⇄ C ⇄ tail      (A and B are detached)', language: 'text' },
            ],
          },
          {
            title: 't1 reads head.next',
            caption: 'To put A at the front, t1 first reads the node after `head`. It gets C, so it plans to link A in front of C.',
            focus: ['t1', 'cache'],
            activeEdges: ['t1-cache'],
            nodeState: { t1: { tone: 'busy', badge: 'first = C' } },
            inspect: [{ label: 't1: insertAfterHead(a)', content: 'first = head.next   // C', language: 'text' }],
          },
          {
            title: 't2 reads head.next too',
            caption: 't1 hasn’t written anything yet, so t2 also reads C. Both threads now plan to put their node in the same place.',
            focus: ['t1', 't2', 'cache'],
            activeEdges: ['t2-cache'],
            nodeState: { t1: { tone: 'busy', badge: 'first = C' }, t2: { tone: 'warn', badge: 'first = C' } },
            inspect: [{ label: 't2: insertAfterHead(b)', content: 'first = head.next   // C again', language: 'text' }],
          },
          {
            title: 't1 links A',
            caption: 't1 makes its four writes. On its own, this is correct: the list reads A, C.',
            focus: ['t1', 'cache', 'a'],
            activeEdges: ['cache-a'],
            nodeState: { a: { tone: 'ok', badge: 'front' }, b: { tone: 'busy', badge: 'unlinked' } },
            inspect: [
              { label: 't1 writes', content: 'A.prev = head\nA.next = C\nC.prev = A\nhead.next = A', language: 'text' },
              { label: 'list', content: 'head ⇄ A ⇄ C ⇄ tail', language: 'text' },
            ],
          },
          {
            title: 't2 links B over it',
            caption: 't2 makes its four writes, using the C it read earlier. Its last write sets `head.next` to B and wipes out t1’s link to A.',
            focus: ['t2', 'cache', 'a', 'b'],
            activeEdges: ['cache-b'],
            nodeState: { a: { tone: 'error', badge: 'lost' }, b: { tone: 'ok', badge: 'front' } },
            inspect: [
              { label: 't2 writes', content: 'B.prev = head\nB.next = C\nC.prev = B\nhead.next = B   // A is cut out', language: 'text' },
              { label: 'list', content: 'head ⇄ B ⇄ C ⇄ tail', language: 'text' },
            ],
          },
          {
            title: 'Both calls return, and A is lost',
            caption: 'Each thread gets the right value back, so neither notices. But A is in the map and not in the list. `size()` says 3, a walk from `head` finds only B and C, and eviction, which starts at `tail`, can’t reach A.',
            focus: ['t1', 't2', 'cache', 'a'],
            activeEdges: ['t1-cache', 't2-cache'],
            nodeState: { a: { tone: 'error', badge: 'map only' }, cache: { tone: 'error', badge: 'broken' } },
            packets: [
              { path: ['cache', 't1'], label: 'Optional[1]', tone: 'response' },
              { path: ['cache', 't2'], label: 'Optional[2]', tone: 'response' },
            ],
            inspect: [
              { label: 'map', content: '"A" -> node A\n"B" -> node B\n"C" -> node C\nsize() = 3', language: 'text' },
              { label: 'list', content: 'head ⇄ B ⇄ C ⇄ tail      (2 nodes)', language: 'text' },
            ],
          },
          {
            title: 'With one lock, t2 waits',
            caption: 'Now run the same two calls with one lock around every call, the first fix in the table below. t1 gets the lock and does its whole `get`. t2 has to wait outside.',
            focus: ['t1', 't2', 'cache', 'a'],
            activeEdges: ['t1-cache', 't2-cache', 'cache-a'],
            nodeState: { t1: { tone: 'ok', badge: 'holds the lock' }, t2: { tone: 'warn', badge: 'waits for lock' }, a: { tone: 'ok', badge: 'front' } },
            packets: [
              { path: ['t1', 'cache'], label: 'get("A")' },
              { path: ['t2', 'cache'], label: 'get("B")' },
              { path: ['cache', 't1'], label: 'Optional[1]', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'list after t1', content: 'head ⇄ A ⇄ C ⇄ B ⇄ tail', language: 'text' }],
          },
          {
            title: 't2 goes second, and nothing is lost',
            caption: 'Then t2 gets the lock. It reads `head.next` as A, not C, and links B in front of it. The list ends B, A, C. One lock makes each move a single step that no other thread can split.',
            focus: ['t2', 'cache', 'b'],
            activeEdges: ['t2-cache', 'cache-b'],
            nodeState: { t2: { tone: 'ok', badge: 'holds the lock' }, b: { tone: 'ok', badge: 'front' } },
            packets: [{ path: ['cache', 't2'], label: 'Optional[2]', tone: 'response' }],
            inspect: [{ label: 'list after t2', content: 'head ⇄ B ⇄ A ⇄ C ⇄ tail\nmap and list agree: 3 entries', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'table',
      columns: ['Option', 'How it works', 'Cost'],
      rows: [
        ['One lock around every call', '`synchronized` methods or a `ReentrantLock` (see [locks](lesson:locks-and-synchronization))', 'Simple and correct. Only one thread uses the cache at a time.'],
        ['Read-write lock', 'Many readers or one writer', 'Does not help: every `get` is a writer, because it moves a node'],
        ['Split into shards', 'N small caches, each with its own lock; the key’s hash picks the shard', 'More parallel. Eviction is LRU within a shard, not across the whole cache.'],
        ['A concurrent cache library', 'For example Caffeine, built for many threads', 'Another dependency, and the policy is not exactly LRU'],
      ],
    },
    {
      kind: 'text',
      text: 'The first option is a small wrapper. There’s no TypeScript tab for it: JavaScript runs your code on one thread, and `get` and `put` never `await`, so nothing else can run in the middle of them.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SynchronizedLRUCache.java',
      caption: 'Java only: one lock guards every call, so the list is never seen half-changed.',
      code: `public class SynchronizedLRUCache<K, V> {
    private final LRUCache<K, V> cache;

    public SynchronizedLRUCache(int capacity) {
        this.cache = new LRUCache<>(capacity);
    }

    public synchronized Optional<V> get(K key) {
        return cache.get(key);
    }

    public synchronized void put(K key, V value) {
        cache.put(key, value);
    }

    public synchronized int size() {
        return cache.size();
    }
}`,
    },
    {
      kind: 'text',
      text: 'Each method is `synchronized`: a thread must hold the wrapper’s lock to run it, and only one thread holds it at a time. Even `size` takes the lock, so it sees the last `put` that finished. The cache sits in a private field that’s never handed out, so nothing reaches the list without the lock.\n\n**A cache where reads move things is a cache where every read needs the lock.**',
    },
    {
      kind: 'list',
      items: [
        '**Capacity 1.** Every new key evicts the only entry. The code needs no special case, thanks to the sentinels.',
        '**Put on an existing key.** It updates and moves the node. It never evicts, even when the cache is full.',
        '**A miss.** It changes nothing. Reading a key that is not there is not a use.',
        '**Null keys or values.** Rejected at the door, so `get` can always wrap the value in an `Optional`.',
        '**Mutable values.** The cache stores references, not copies. If a caller changes a cached object, every later `get` sees the change, because there is only one object. Cache immutable values where you can.',
      ],
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**Expiry (time to live).** Add an `expiresAt` field to `Node`, and inject a clock so tests can control time. `get` treats an expired node as a miss and removes it. This is lazy expiry; [Project: Key-value store](lesson:project-key-value-store) adds active expiry too.',
        '**Eviction callback.** Accept a listener in the constructor and call it with the evicted key and value, so the caller can write the entry to disk or log it. This is the [Observer](lesson:observer) pattern in its smallest form.',
        '**Hit and miss counts.** Two counters in `get` give the hit rate, the number that tells you whether the cache is worth its memory.',
        '**A different policy.** Remember Joseph’s bestseller? Keeping the most popular items, however long ago they were asked for, is LFU (least *frequently* used). To make LRU one option among several, put the ordering behind an `EvictionPolicy` interface. That’s the [Strategy](lesson:strategy) pattern. Keep it out until a second policy is actually needed.',
      ],
    },
    {
      kind: 'think',
      question: 'An interviewer asks: "Could you use a singly linked list and save the `prev` pointer?" What do you answer?',
      answer: 'Not without losing O(1). To unlink a node from a singly linked list, you must change the `next` pointer of the node before it, and the only way to find that node is to walk from the head, which is O(n). Some designs store, for each key, the node *before* it instead, but then every move must also fix the map entry of the node that follows. The doubly linked list is simpler: one extra pointer per entry buys constant-time unlinking with no extra bookkeeping.',
    },
  ],
  takeaways: [
    'An LRU cache evicts the entry whose last use is the oldest: the shelf keeps what you touched last. It needs O(1) `get` and `put` to be worth having.',
    'Combine a hash map (key to node, for O(1) lookup) with a doubly linked list (for O(1) reordering and eviction).',
    'Every operation is built from two moves: unlink a node, and insert a node after `head`. Sentinels remove the special cases.',
    'Each node stores its own key, so eviction from the tail can remove the matching map entry.',
    'In Java, `LinkedHashMap` with access order and `removeEldestEntry` is the built-in version. In TypeScript, `Map` insertion order gives the same effect.',
    'A `get` changes the order, so it is a write. Sharing the cache between threads needs a lock around every call, or a concurrent cache.',
  ],
  explainIt:
    'An LRU cache keeps a fixed number of entries and, when full, evicts the one used least recently, like a small shelf that sends back the jar touched longest ago. For constant-time get and put, I combine a hash map from key to list node with a doubly linked list kept in order of use, between head and tail sentinels. A hit finds the node in the map and moves it to the front. A new key into a full cache first unlinks the node before the tail and removes its key from the map, using the key the node stores. Java’s LinkedHashMap in access order is the built-in version. Every get reorders the list, so it is a write, and a shared cache needs a lock around each call.',
  references: [
    {
      title: 'LinkedHashMap (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html',
      source: 'Oracle Java API documentation',
      note: 'Access order, `removeEldestEntry` with a sample cache, and why `get` is a structural change.',
    },
    {
      title: 'Map',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map',
      source: 'MDN Web Docs',
      note: 'The insertion-order guarantee that the TypeScript shortcut relies on.',
    },
    {
      title: 'Key eviction',
      url: 'https://redis.io/docs/latest/develop/reference/eviction/',
      source: 'Redis documentation',
      note: 'How a production cache approximates LRU by sampling, and how it compares with exact LRU.',
    },
    {
      title: 'Efficiency',
      url: 'https://github.com/ben-manes/caffeine/wiki/Efficiency',
      source: 'Caffeine wiki',
      note: 'Where LRU falls short and the policy a modern Java cache uses instead. Advanced.',
    },
  ],
});
