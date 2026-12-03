import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Nodes shared by the diagrams in this lesson (800 x 460 canvas)
// ---------------------------------------------------------------------------

const app: DiagramNode = {
  id: 'app',
  label: 'App servers',
  sublabel: 'cache client',
  kind: 'server',
  x: 90,
  y: 230,
  w: 136,
  info: 'The menu, cart and order services. Each one runs a cache client library that knows which cache node owns which keys, and talks to the database when the cache misses.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'source of truth',
  kind: 'database',
  x: 90,
  y: 400,
  w: 146,
  info: 'The permanent copy of menus, carts and users. The cache only ever holds copies of what lives here, so losing a cache entry costs a slower read, never data.',
};

const proxy: DiagramNode = {
  id: 'proxy',
  label: 'Proxy',
  sublabel: 'router',
  kind: 'gateway',
  x: 256,
  y: 230,
  w: 104,
  info: 'An optional router between the apps and the cache nodes. Apps send every command to the proxy, and the proxy forwards it to the node that owns the key, like the help desk at the market gate.',
};

const nodeA: DiagramNode = {
  id: 'a',
  label: 'Node A',
  sublabel: 'primary',
  kind: 'cache',
  x: 420,
  y: 90,
  w: 132,
  info: 'A cache server holding its share of the keys in memory: hash slots 0 to 5460 in this three-node drawing. It answers reads and writes for those keys only.',
};

const nodeB: DiagramNode = {
  id: 'b',
  label: 'Node B',
  sublabel: 'primary',
  kind: 'cache',
  x: 420,
  y: 230,
  w: 132,
  info: 'A cache server that owns hash slots 5461 to 10922, which includes `cart:u_42` (slot 8570).',
};

const nodeC: DiagramNode = {
  id: 'c',
  label: 'Node C',
  sublabel: 'primary',
  kind: 'cache',
  x: 420,
  y: 370,
  w: 132,
  info: 'A cache server that owns hash slots 10923 to 16383, which includes `menu:4471` (slot 11090), the menu of a popular biryani place.',
};

const repA: DiagramNode = {
  id: 'ra',
  label: 'Replica A',
  sublabel: 'copy of A',
  kind: 'cache',
  x: 620,
  y: 90,
  w: 132,
  info: 'Keeps a copy of everything on Node A, updated a moment after each write. If A dies, this replica takes over its slots.',
};

const repB: DiagramNode = {
  id: 'rb',
  label: 'Replica B',
  sublabel: 'copy of B',
  kind: 'cache',
  x: 620,
  y: 230,
  w: 132,
  info: 'Keeps a copy of everything on Node B and stands ready to take over its slots.',
};

const repC: DiagramNode = {
  id: 'rc',
  label: 'Replica C',
  sublabel: 'copy of C',
  kind: 'cache',
  x: 620,
  y: 370,
  w: 132,
  info: 'Keeps a copy of everything on Node C. Copies arrive slightly after C has answered the app, so the newest few writes may be missing at any moment.',
};

const nodeD: DiagramNode = {
  id: 'd',
  label: 'Node D',
  sublabel: 'new primary',
  kind: 'cache',
  x: 620,
  y: 370,
  w: 132,
  info: 'A fresh cache server added during the sale. It starts empty and owns no slots until some are moved to it.',
};

const cluster = { id: 'cluster', label: 'Cache cluster', x: 335, y: 40, w: 440, h: 380 };

const edges: DiagramEdge[] = [
  { id: 'app-db', from: 'app', to: 'db' },
  { id: 'app-a', from: 'app', to: 'a' },
  { id: 'app-b', from: 'app', to: 'b' },
  { id: 'app-c', from: 'app', to: 'c' },
  { id: 'app-proxy', from: 'app', to: 'proxy' },
  { id: 'proxy-a', from: 'proxy', to: 'a' },
  { id: 'proxy-b', from: 'proxy', to: 'b' },
  { id: 'proxy-c', from: 'proxy', to: 'c' },
  { id: 'a-ra', from: 'a', to: 'ra' },
  { id: 'b-rb', from: 'b', to: 'rb' },
  { id: 'c-rc', from: 'c', to: 'rc' },
];

const pick = (ids: string[]) => edges.filter((e) => ids.includes(e.id));

const menuJson = '{"name":"Spice Route Biryani","items":[...]}';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 7:40 pm on the night of a cricket final, and Neha is on call for a food delivery app. Every menu, cart and restaurant page is served from one Redis server with 64 GB of memory. Tonight the dashboard looks bad. Memory is 97% full, so the server is throwing away entries it will need again in a minute. Its CPU is pinned, and menu pages that usually open in 40 ms are taking a second.\n\nA bigger machine would buy a few weeks. But traffic doubles every sale, and one server is also one thing to lose: if it restarts, every request falls through to the database at once.\n\nSo Neha needs a cache that grows by adding machines, keeps working when one of them dies, and never lets the copies drift far from the database. That’s a **distributed cache**: many cache servers that together behave like one big key-value store. Let’s design it with the [nine-step framework](lesson:system-design-framework).',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'This is a cache cluster *in the style of* Redis Cluster and memcached deployments, built from ideas in this course. Where the lesson names a real behavior of Redis or a published system, it links to the source.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A wholesale market of small shops',
      text: 'Picture a wholesale market with a row of small shops instead of one giant store. Each shop stocks only certain items: shop 1 has rice and dal, shop 2 has spices, shop 3 has oil and sugar. A board at the gate says which shop sells what, so you walk straight to the right one. Or you ask the help desk and they send your order over.\n\nShelves are small, so each shopkeeper keeps what sells and moves slow items back to the godown. Each shop has a twin across the lane with the same stock, in case one shutter stays down. And the godown behind the market holds everything, if more slowly.',
    },
    {
      kind: 'table',
      caption: 'Each part of the market has a partner in the design.',
      columns: ['At the market', 'In the distributed cache'],
      rows: [
        ['Each small shop', 'A **cache node**: one server holding its share of the keys'],
        ['The board at the gate', 'The **slot map**: which node owns which keys'],
        ['Reading the board yourself, or asking the help desk', 'Client-side routing, or a **proxy**'],
        ['Moving slow sellers back to the godown', '**Eviction**: dropping entries nobody has asked for lately'],
        ['The twin shop across the lane', 'A **replica** of each node'],
        ['The godown', 'The database, the source of truth'],
      ],
    },
    {
      kind: 'text',
      text: '**Split the keys across shops, keep a board that says who has what, and give every shop a twin.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Cache node', meaning: 'One server in the cluster. It holds a share of the keys in memory and answers for those keys only.' },
        { term: 'Hash slot', meaning: 'One of a fixed number of buckets (16,384 in Redis Cluster). Every key hashes to exactly one slot, and every slot belongs to one node.' },
        { term: 'Slot map', meaning: 'The table of which node owns which slots. Clients keep a copy so they can send each command to the right node.' },
        { term: 'Replica', meaning: 'A second node that keeps a copy of a primary node’s data, ready to take over ([replication](lesson:database-replication)).' },
        { term: 'Failover', meaning: 'Promoting a replica to primary when its primary dies, so its keys stay available.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Out of scope: using the cache as a permanent database, rich data types beyond simple values, and caching across regions.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', '`get`, `set` and `delete` by key. Values are strings or bytes up to 1 MB.'],
        ['Functional', 'Every `set` can carry a **TTL**, after which the entry disappears on its own ([TTL](lesson:caching-fundamentals)).'],
        ['Functional', 'When memory is full, **evict** entries instead of refusing writes.'],
        ['Scale', 'Grow capacity and throughput by adding nodes, without downtime.'],
        ['Latency', 'Under 1 ms at p99 for a `get` inside the data center ([percentiles](lesson:latency-and-throughput)).'],
        ['Availability', 'Losing one node must not take its keys offline for more than about ten seconds.'],
        ['Consistency', 'Entries may be briefly stale, but never stale for longer than their TTL.'],
        ['Durability', 'None required. The database holds the truth, so a lost entry only means a miss.'],
      ],
    },
    {
      kind: 'think',
      question: 'Why is "no durability" a feature here, not a gap?',
      answer:
        'Because it frees the design to be fast and simple. Nodes never wait for a disk, replicas can lag a little, and a crashed node can come back empty. The price is paid by the database, which must survive the misses when a node is lost. That’s why the cluster still needs replicas: not to protect data, but to protect the database from a sudden flood of misses.',
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'These numbers are assumptions for this exercise, not facts about any real service. The method is [back-of-the-envelope estimation](lesson:back-of-the-envelope).',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Assumptions first, then the arithmetic. All results are rounded.',
      code: `Assumptions
  Keys               200 million (menus, carts, sessions, pages)
  Average entry      ~1 KB including key and overhead
  Peak traffic       1.2 million operations per second
  Reads : writes     10 : 1
  One node           64 GB RAM, plan to fill only 40 GB
                     (room for fragmentation and replication)
  One node           ~100,000 operations per second (measure it)

Memory      200M × 1 KB = 200 GB ÷ 40 GB = 5 primaries
Throughput  1.2M ÷ 100,000 = 12 primaries
Primaries   max(5, 12) = 12, about 17 GB of data each
Replicas    1 per primary → 24 nodes in total
Slots       16,384 ÷ 12 ≈ 1,365 slots per primary
Network     1.2M × 1 KB = 1.2 GB/s ÷ 12 ≈ 100 MB/s per primary
            ≈ 0.8 Gbit/s, comfortable on a 10 Gbit/s link`,
    },
    {
      kind: 'text',
      text: 'The surprise is in the middle. The data would fit on five machines, but the traffic needs twelve. That’s common for caches: they’re sized by operations per second as often as by gigabytes. It also means each node runs with plenty of free memory, which keeps eviction rare.\n\n**Size a cache cluster for its busiest second, not just its biggest day of data.**',
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'text',
      text: 'The API is deliberately tiny. Here it is in Redis commands, since that’s the protocol most cache clients speak. The app always uses it the [cache-aside](lesson:caching-strategies) way: read the cache, fall back to the database on a miss, then fill the cache.',
    },
    {
      kind: 'code',
      language: 'redis',
      caption: 'The three operations, with the replies a client gets back.',
      code: `> SET menu:4471 '{"name":"Spice Route Biryani","items":[...]}' EX 600
OK
> GET menu:4471
"{\\"name\\":\\"Spice Route Biryani\\",\\"items\\":[...]}"
> TTL menu:4471
(integer) 597
> DEL menu:4471
(integer) 1
> GET menu:4471
(nil)`,
    },
    {
      kind: 'text',
      text: '`EX 600` sets a TTL of 600 seconds. `TTL` shows the seconds left. `DEL` replies with how many keys it removed, and a `GET` for a missing key replies `(nil)`, which the app treats as a miss. Keys follow a `type:id` pattern, so a person reading them knows what each one holds.',
    },
    { kind: 'heading', text: 'Inside one node' },
    {
      kind: 'text',
      text: 'Before spreading keys around, look at what a single node holds. It’s a hash table in memory: key in, value out, in well under a microsecond of work. Next to each entry the node keeps two small extras. One is the expiry time, if the key has a TTL. The other is a little usage record (last access time, or a rough access count) that eviction uses to pick a victim.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Three entries on Node C, simplified. Real nodes store these fields far more compactly.',
      code: `key            value (bytes)                 expires at   last used
menu:4471      {"name":"Spice Route ...}     19:52:10     19:41:58
user:42        {"id":42,"name":"Asha"...}    20:11:00     19:39:02
menu:1188      {"name":"Udupi Corner"...}    19:44:30     19:12:47`,
    },
    {
      kind: 'text',
      text: 'Expired keys vanish in two ways. A read that finds an expired key deletes it and replies `(nil)`. A background task also samples keys with TTLs and removes the expired ones, so keys nobody reads don’t sit in memory forever.\n\nWhen memory hits its limit anyway, the node evicts. You already know the policies from [Cache Invalidation and Eviction](lesson:cache-invalidation-and-eviction). For this cluster we pick `allkeys-lru`: any key can go, least recently used first. Redis’s own docs suggest it when some keys are read far more often than the rest, which is exactly our traffic, and call it a good default. `allkeys-lfu` is the alternative when long-term favourites should survive a burst of one-time reads.',
    },
    {
      kind: 'code',
      language: 'redis',
      caption: 'Per-node settings: 40 GB of data on a 64 GB machine, evicting least recently used keys, in cluster mode.',
      code: `# redis.conf on every node
maxmemory 40gb
maxmemory-policy allkeys-lru
cluster-enabled yes
cluster-node-timeout 5000`,
    },
    {
      kind: 'text',
      text: 'The last two lines matter later. `cluster-enabled yes` makes the node part of a cluster. `cluster-node-timeout 5000` says how long a node may stay silent before the others treat it as failed: 5 seconds here, instead of the default 15. A shorter timeout means a faster failover. Too short, and a brief network hiccup triggers a failover nobody needed.\n\n**One node is a hash table with a clock and a memory limit. The cluster is many of those, plus a map.**',
    },
    { kind: 'heading', text: 'Partitioning: which node owns a key?' },
    {
      kind: 'text',
      text: 'With twelve primaries, every client needs the same answer to one question: where does `menu:4471` live? The naive rule, `hash(key) mod 12`, breaks badly when you add a thirteenth node, because almost every key changes owner at once. [Consistent Hashing](lesson:consistent-hashing) walks through that problem and the ring that fixes it.\n\nWe’ll use the other fix from that lesson, the one Redis Cluster uses: a fixed number of **hash slots**. There are always 16,384 slots. Each key maps to one slot with a formula that never changes. Each node owns a set of slots. Adding a node means handing it some slots, and only the keys in those slots move.',
    },
    {
      kind: 'code',
      language: 'ts',
      caption: 'A sketch of what a cluster-aware client does before every command. CRC16 is the checksum the Redis Cluster spec defines.',
      code: `function slotFor(key: string): number {
  return crc16(key) % 16384;
}

slotFor('menu:4471');  // 11090
slotFor('cart:u_42');  // 8570
slotFor('user:7');     // 2780

// The client's slot map, loaded at startup:
// 0–5460 → Node A,  5461–10922 → Node B,  10923–16383 → Node C
const node = slotMap.ownerOf(slotFor('menu:4471'));  // Node C`,
    },
    {
      kind: 'text',
      text: 'The client hashes the key, takes the remainder after dividing by 16,384, and looks the slot up in its map. `menu:4471` lands in slot 11090, so it goes to Node C. Those slot numbers are real: they come from running the spec’s CRC16 on each key.\n\nSometimes you want related keys together, for example to read a cart and its coupon in one command. Redis Cluster supports **hash tags**: if a key contains `{...}`, only the part inside the braces is hashed. So `{u_42}:cart` and `{u_42}:coupon` always share a slot.',
    },
    {
      kind: 'text',
      text: '**Keys map to slots by a fixed formula. Slots map to nodes by a table you can change.**',
    },
    { kind: 'heading', text: 'Routing: client-side or a proxy?' },
    {
      kind: 'text',
      text: 'Somebody has to read the board at the gate. There are two common choices. In **client-side routing**, the cache library inside each app server keeps the slot map and talks to nodes directly. With a **proxy**, apps send everything to a router that keeps the map and forwards each command.',
    },
    {
      kind: 'table',
      columns: ['', 'Client-side routing', 'Proxy'],
      rows: [
        ['Hops per request', 'One: app to node', 'Two: app to proxy to node'],
        ['Where the map lives', 'In every app server’s client library', 'In the proxies only'],
        ['Client libraries', 'Must be cluster-aware in every language you use', 'Any simple client works; the proxy looks like one server'],
        ['Connections', 'Every app server connects to every node', 'Apps connect to a few proxies; proxies connect to nodes'],
        ['Extra machines', 'None', 'A proxy fleet to run, scale and keep highly available'],
        ['Changing the cluster', 'Clients learn changes through redirects', 'Only proxies need updating'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Facebook’s mcrouter',
      text: 'In [September 2014](https://engineering.fb.com/2014/09/15/web/introducing-mcrouter-a-memcached-protocol-router-for-scaling-memcached-deployments/), Facebook described mcrouter, a proxy in front of its memcached servers. The post says that to a client, mcrouter looks like a memcached server. It spreads keys with consistent hashing, can replicate writes across a pool, and fails over to another server when one stops answering. At peak, the post says, it handled close to 5 billion requests per second.',
    },
    {
      kind: 'text',
      text: 'We’ll choose **client-side routing**, as Redis Cluster does. Our services all use languages with good cluster-aware clients, and a cache read that takes one hop instead of two keeps the p99 well under a millisecond. A proxy is the better choice when many teams use many languages, or when thousands of app servers would otherwise each open connections to every node.',
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'text',
      text: 'We start from Neha’s single overloaded server and add one piece at a time. Each piece answers a requirement or a number from above.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the cache cluster',
        width: 800,
        height: 460,
        nodes: [
          app,
          db,
          { ...proxy, hidden: true },
          { ...nodeA, hidden: true },
          nodeB,
          { ...nodeC, hidden: true },
          { ...repA, hidden: true },
          { ...repB, hidden: true },
          { ...repC, hidden: true },
        ],
        edges: edges.map((e) => (e.id === 'app-db' || e.id === 'app-b' ? e : { ...e, hidden: true })),
        groups: [{ ...cluster, hidden: true }],
        steps: [
          {
            title: 'Today: one cache server',
            caption: 'Every service talks to one Redis server, and falls back to the database on a miss. It’s at 97% memory and 100% CPU tonight. It can’t grow past one machine, and if it restarts, every read lands on the database.',
            focus: ['app', 'b', 'db'],
            activeEdges: ['app-b', 'app-db'],
            nodeState: { b: { tone: 'error', badge: 'CPU 100%' } },
          },
          {
            title: 'Split the keys across primaries',
            caption: 'The 16,384 slots are divided among several primary nodes, and each key lives on exactly one of them. We draw three primaries to keep the picture readable. The real cluster has twelve, each owning about 1,365 slots.',
            show: ['a', 'c', 'app-a', 'app-c', 'cluster'],
            focus: ['a', 'b', 'c'],
            nodeState: { a: { badge: '0–5460' }, b: { badge: '5461–10922' }, c: { badge: '10923–16383' } },
          },
          {
            title: 'Clients carry the slot map',
            caption: 'Each app server’s client library loads the slot map at startup. Now it can send every command straight to the node that owns the key, in one hop. No node needs to know about keys it doesn’t own.',
            focus: ['app', 'a', 'b', 'c'],
            activeEdges: ['app-a', 'app-b', 'app-c'],
            inspect: [
              {
                label: 'Slot map in the client',
                content: lines(
                  'slots 0–5460        Node A   10.0.0.11:6379',
                  'slots 5461–10922    Node B   10.0.0.12:6379',
                  'slots 10923–16383   Node C   10.0.0.13:6379',
                ),
              },
            ],
          },
          {
            title: 'Give every primary a replica',
            caption: 'Each primary streams its writes to a replica a moment after answering. If a primary dies, its replica takes over its slots within about ten seconds, and the database never sees a flood of misses for that node’s keys.',
            show: ['ra', 'rb', 'rc', 'a-ra', 'b-rb', 'c-rc'],
            focus: ['a', 'b', 'c', 'ra', 'rb', 'rc'],
            activeEdges: ['a-ra', 'b-rb', 'c-rc'],
            packets: [
              { path: ['a', 'ra'], label: 'writes', tone: 'data' },
              { path: ['b', 'rb'], label: 'writes', tone: 'data' },
              { path: ['c', 'rc'], label: 'writes', tone: 'data' },
            ],
          },
          {
            title: 'The other option: a proxy',
            caption: 'Instead of a cluster-aware client in every service, apps could send every command to a proxy that holds the slot map and forwards it. Simpler clients, but one more hop and one more fleet to run.',
            show: ['proxy', 'app-proxy', 'proxy-a', 'proxy-b', 'proxy-c'],
            hide: ['app-a', 'app-b', 'app-c'],
            focus: ['app', 'proxy', 'a', 'b', 'c'],
            activeEdges: ['app-proxy', 'proxy-a', 'proxy-b', 'proxy-c'],
            packets: [{ path: ['app', 'proxy', 'c'], label: 'GET menu:4471' }],
          },
          {
            title: 'We keep client-side routing',
            caption: 'Our services all have good cluster-aware clients, so we drop the proxy and keep the single hop. The database stays where it was: the cache only ever holds copies of its rows.',
            show: ['app-a', 'app-b', 'app-c'],
            hide: ['proxy', 'app-proxy', 'proxy-a', 'proxy-b', 'proxy-c'],
            focus: ['app', 'a', 'b', 'c', 'db'],
            activeEdges: ['app-a', 'app-b', 'app-c', 'app-db'],
          },
          {
            title: 'The complete design',
            caption: 'Twelve primaries, each owning a range of slots, each with a replica. Clients route every key in one hop and use the database on a miss. Next: one read end to end, then what happens when a node dies and when one is added.',
            focus: ['app', 'db', 'a', 'b', 'c', 'ra', 'rb', 'rc'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Slots spread the load, replicas cover the crashes, and the database stays the truth.**',
    },
    { kind: 'heading', text: 'Key flow: reading a menu' },
    {
      kind: 'text',
      text: 'Kabir opens Spice Route Biryani in the app during the match. Its menu is cached as `menu:4471`, but its last copy expired a minute ago. Here’s the miss, the refill, the next reader’s hit, and two other keys going to other nodes at the same moment.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'GET menu:4471, a miss and then a hit',
        width: 800,
        height: 460,
        nodes: [app, db, nodeA, nodeB, nodeC],
        edges: pick(['app-db', 'app-a', 'app-b', 'app-c']),
        groups: [{ ...cluster, w: 240 }],
        steps: [
          {
            title: 'Find the owner of the key',
            caption: 'The menu service needs `menu:4471`. Its cache client hashes the key to slot 11090 and looks it up in its slot map: Node C. No network call is needed to decide this.',
            focus: ['app'],
            nodeState: { app: { tone: 'busy', badge: 'slot 11090' } },
            inspect: [
              {
                label: 'In the client',
                content: lines(
                  'CRC16("menu:4471") mod 16384 = 11090',
                  'slot map: 10923–16383 → Node C 10.0.0.13:6379',
                ),
              },
            ],
          },
          {
            title: 'Ask Node C directly',
            caption: 'The client sends `GET menu:4471` straight to Node C, one hop inside the data center.',
            focus: ['app', 'c'],
            activeEdges: ['app-c'],
            packets: [{ path: ['app', 'c'], label: 'GET menu:4471' }],
          },
          {
            title: 'Miss: the copy expired',
            caption: 'The menu’s TTL ran out a minute ago, so Node C has nothing for this key and replies `(nil)`.',
            focus: ['app', 'c'],
            activeEdges: ['app-c'],
            nodeState: { c: { tone: 'warn', badge: 'miss' } },
            packets: [{ path: ['c', 'app'], label: '(nil)', tone: 'data' }],
            inspect: [{ label: 'Node C', content: lines('> GET menu:4471', '(nil)'), language: 'redis' }],
          },
          {
            title: 'Read the database',
            caption: 'The menu service loads the menu from the database, the source of truth. This is the slow part of a miss.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { db: { tone: 'busy', badge: 'querying' } },
            packets: [{ path: ['app', 'db'], label: 'SELECT menu' }],
            inspect: [{ label: 'SQL', content: lines('SELECT items, prices, updated_at', 'FROM menus', 'WHERE restaurant_id = 4471;') }],
          },
          {
            title: 'The menu comes back',
            caption: 'The database returns the current menu with today’s prices.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { db: { tone: 'ok', badge: '1 row' } },
            packets: [{ path: ['db', 'app'], label: 'menu row', tone: 'data' }],
          },
          {
            title: 'Fill the cache with a TTL',
            caption: 'The service stores the menu on Node C for 600 seconds, then replies to Kabir’s app. The TTL is the safety net: even if an update is missed, this copy can’t outlive ten minutes.',
            focus: ['app', 'c'],
            activeEdges: ['app-c'],
            nodeState: { c: { tone: 'ok', badge: 'stored' }, app: { tone: 'ok', badge: 'menu sent' } },
            packets: [{ path: ['app', 'c'], label: 'SET … EX 600', tone: 'data' }],
            inspect: [{ label: 'Node C', content: lines(`> SET menu:4471 '${menuJson}'`, '    EX 600', 'OK'), language: 'redis' }],
          },
          {
            title: 'The next reader gets a hit',
            caption: 'Seconds later, Priya opens the same restaurant from another app server. Same key, same slot, same node. This time the menu is there, and the database isn’t touched.',
            focus: ['app', 'c'],
            activeEdges: ['app-c'],
            nodeState: { c: { tone: 'ok', badge: 'hit' }, db: { note: 'not involved' } },
            packets: [
              { path: ['app', 'c'], label: 'GET menu:4471' },
              { path: ['c', 'app'], label: 'menu JSON', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Other keys go to other nodes',
            caption: 'At the same moment, the cart service reads `cart:u_42` (slot 8570, Node B) and the profile service reads `user:7` (slot 2780, Node A). Each node serves only its own slots, so the load spreads across the cluster with no node talking to another.',
            focus: ['app', 'a', 'b'],
            activeEdges: ['app-a', 'app-b'],
            nodeState: { a: { tone: 'ok', badge: 'hit' }, b: { tone: 'ok', badge: 'hit' } },
            packets: [
              { path: ['app', 'b'], label: 'GET cart:u_42' },
              { path: ['b', 'app'], label: 'cart', tone: 'data', delay: 1 },
              { path: ['app', 'a'], label: 'GET user:7' },
              { path: ['a', 'app'], label: 'profile', tone: 'data', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Hash the key, pick the node, one hop. The database only hears about misses.**',
    },
    { kind: 'heading', text: 'Keeping the cache honest' },
    {
      kind: 'text',
      text: 'Spice Route raises the price of its chicken biryani from ₹280 to ₹300. The database has the new price at once. The cache still holds the old menu. What now?\n\nThe rule comes from [Caching Strategies](lesson:caching-strategies) and [Cache Invalidation and Eviction](lesson:cache-invalidation-and-eviction): **update the database, then delete the cache key**. Don’t write the new value into the cache. Two writers racing can leave the older value there for good, while a deleted key is simply refilled from the truth on the next read.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '`UPDATE menus SET ...` commits in the database.',
        '`DEL menu:4471` goes to Node C, found through the slot map like any other command.',
        'The next `GET` misses, reads ₹300 from the database and fills the cache again.',
      ],
    },
    {
      kind: 'text',
      text: 'What if the `DEL` itself fails, because Node C timed out right then? The app can retry it. And the TTL still bounds the damage: the old price can live at most ten minutes. That’s why every entry gets a TTL, even when you also delete on write. Prices are checked again at checkout from the database, so a stale menu shows an old price but never charges one.\n\n**Delete on write for speed, TTL on every key for safety.**',
    },
    {
      kind: 'think',
      question: 'Why not have the database push changes to the cache instead of the app deleting keys?',
      answer:
        'You can, and big systems often do. A process tails the database’s change log and deletes the matching cache keys, so no code path can forget to invalidate. This is often called change data capture. The cost is one more moving part, and a short delay between the commit and the delete. For our cluster, delete-on-write in the app plus TTLs is enough to start.',
    },
    { kind: 'heading', text: 'Key flow: a node dies mid-match' },
    {
      kind: 'text',
      text: 'Replication between a primary and its replica is **asynchronous**: the primary answers the app first and sends the change to its replica a moment later. That keeps writes fast. It also leaves a small window. The Redis Cluster spec says plainly that there are usually small windows where acknowledged writes can be lost.\n\nFor most cache writes, a lost write just means a miss later. But a lost `DEL` is different. Watch what happens when Node C crashes right after confirming one.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Failover, and the delete that didn’t make it',
        width: 800,
        height: 460,
        nodes: [app, nodeA, nodeB, nodeC, repC],
        edges: [
          ...pick(['app-a', 'app-c', 'c-rc']),
          { id: 'app-rc', from: 'app', to: 'rc' },
          { id: 'rc-a', from: 'rc', to: 'a' },
          { id: 'rc-b', from: 'rc', to: 'b' },
        ],
        groups: [cluster],
        steps: [
          {
            title: 'The price changes, the key is deleted',
            caption: 'Spice Route’s biryani goes from ₹280 to ₹300. The menu service updates the database, then sends `DEL menu:4471` to Node C. Node C deletes its copy and confirms.',
            focus: ['app', 'c'],
            activeEdges: ['app-c'],
            nodeState: { c: { tone: 'ok', badge: 'deleted' }, rc: { badge: 'old menu' } },
            packets: [
              { path: ['app', 'c'], label: 'DEL menu:4471' },
              { path: ['c', 'app'], label: '(integer) 1', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Node C crashes before replicating',
            caption: 'A split second later, Node C’s machine fails. The `DEL` was still waiting to go to Replica C, so the replica still holds the old menu with ₹280.',
            focus: ['c', 'rc'],
            activeEdges: ['c-rc'],
            nodeState: { c: { tone: 'error', badge: 'crashed' }, rc: { tone: 'warn', badge: 'old menu' } },
            packets: [{ path: ['c', 'rc'], label: 'DEL (lost)', tone: 'error' }],
          },
          {
            title: 'Requests to C time out',
            caption: 'Reads for slots 10923–16383 now get no answer. The menu service times out, treats it as a miss and goes to the database, which feels the extra load.',
            focus: ['app', 'c'],
            activeEdges: ['app-c'],
            nodeState: { c: { tone: 'error', badge: 'crashed' }, app: { tone: 'warn', badge: 'timeouts' } },
            packets: [{ path: ['app', 'c'], label: 'GET (timeout)', tone: 'error' }],
          },
          {
            title: 'The other primaries mark C failed',
            caption: 'Nodes ping each other all the time. C has now been silent for longer than the node timeout (5 seconds in our config), and a majority of primaries report it unreachable, so C is marked as failed.',
            focus: ['a', 'b', 'c'],
            nodeState: { a: { badge: 'C: FAIL' }, b: { badge: 'C: FAIL' }, c: { tone: 'error', badge: 'crashed' } },
          },
          {
            title: 'Replica C asks for votes',
            caption: 'Replica C asks the remaining primaries to approve its promotion. It needs a majority of primaries to say yes, so two replicas can never both take over the same slots.',
            focus: ['rc', 'a', 'b'],
            activeEdges: ['rc-a', 'rc-b'],
            nodeState: { c: { tone: 'error', badge: 'crashed' } },
            packets: [
              { path: ['rc', 'a'], label: 'vote for me?', tone: 'event' },
              { path: ['rc', 'b'], label: 'vote for me?', tone: 'event' },
              { path: ['a', 'rc'], label: 'yes', tone: 'data', delay: 1 },
              { path: ['b', 'rc'], label: 'yes', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Replica C becomes a primary',
            caption: 'With a majority, Replica C promotes itself and takes over slots 10923–16383. The cluster tells every node about the new owner.',
            focus: ['rc'],
            nodeState: { rc: { tone: 'ok', badge: 'primary now' }, c: { tone: 'error', badge: 'crashed' } },
            inspect: [
              {
                label: 'New owner, under 10 s later',
                content: lines(
                  'slots 10923–16383',
                  '  before: Node C     10.0.0.13:6379  (failed)',
                  '  after:  Replica C  10.0.0.23:6379  (primary)',
                ),
              },
            ],
          },
          {
            title: 'The client refreshes its slot map',
            caption: 'After its timeouts, the menu service’s client asks any healthy node for the current slot map. The range that pointed at Node C now points at the promoted replica.',
            focus: ['app', 'a'],
            activeEdges: ['app-a'],
            packets: [
              { path: ['app', 'a'], label: 'CLUSTER SHARDS' },
              { path: ['a', 'app'], label: 'new slot map', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Reads work again, but one is stale',
            caption: 'Reads for C’s slots now go to the new primary and are fast again. But `menu:4471` there still holds the old menu, because the `DEL` never arrived. Kabir’s read lands first and shows ₹280.',
            focus: ['app', 'rc'],
            activeEdges: ['app-rc'],
            nodeState: { rc: { tone: 'warn', badge: 'stale: ₹280' } },
            packets: [
              { path: ['app', 'rc'], label: 'GET menu:4471' },
              { path: ['rc', 'app'], label: 'old menu', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Our fix: replay recent deletes',
            caption: 'Redis won’t do this for us, so we add it to our own code. The menu service remembers the keys it deleted in the last minute, and when its slot map changes it sends those deletes again. The next read misses and loads ₹300. Without this, the TTL would still end the stale copy within ten minutes.',
            focus: ['app', 'rc'],
            activeEdges: ['app-rc'],
            nodeState: { rc: { tone: 'ok', badge: 'deleted' } },
            packets: [
              { path: ['app', 'rc'], label: 'DEL menu:4471' },
              { path: ['rc', 'app'], label: '(integer) 1', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The failover took under ten seconds, and the database only had to cover C’s misses for that long. Without a replica, a replacement node would start empty, and every one of its keys would miss at once.\n\nRedis also offers a `WAIT` command, which makes the client wait until a write has reached a given number of replicas. It shrinks the window for important deletes, at the cost of a slower write. Redis’s docs are clear that it doesn’t make the store strongly consistent: a failover can still, rarely, lose a write that reached a replica. So the TTL stays as the final safety net.\n\n**Replicas keep the keys online. TTLs keep the mistakes short.**',
    },
    { kind: 'heading', text: 'Key flow: adding a node before the next sale' },
    {
      kind: 'text',
      text: 'The next sale needs more capacity. Adding a node means moving slots to it while traffic keeps flowing. Clients don’t need to be told in advance: a node that no longer owns a slot redirects them with a **MOVED** reply, and they fix their map.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Moving slot 11090 from Node C to Node D',
        width: 800,
        height: 460,
        nodes: [app, nodeA, nodeB, nodeC, { ...nodeD, hidden: true }],
        edges: [
          ...pick(['app-a', 'app-b', 'app-c']),
          { id: 'c-d', from: 'c', to: 'd', hidden: true },
          { id: 'app-d', from: 'app', to: 'd', hidden: true },
        ],
        groups: [cluster],
        steps: [
          {
            title: 'A new, empty node joins',
            caption: 'Neha starts Node D and introduces it to the cluster. The nodes spread the news among themselves, and D becomes a primary that owns no slots yet, so no client sends it anything.',
            show: ['d'],
            focus: ['d', 'c'],
            nodeState: { d: { badge: 'no slots' } },
            inspect: [{ label: 'Run once', content: lines('> CLUSTER MEET 10.0.0.14 6379', 'OK'), language: 'redis' }],
          },
          {
            title: 'Plan the move',
            caption: 'In this drawing, four primaries should own about 4,096 slots each. So A, B and C each hand D about 1,365. From C, that’s slots 10923–12287, which include slot 11090 and `menu:4471`. Slots move one at a time.',
            focus: ['c', 'd'],
            nodeState: { c: { badge: 'migrating' }, d: { badge: 'importing' } },
            inspect: [
              {
                label: 'For each slot, e.g. 11090',
                content: lines(
                  'on D: CLUSTER SETSLOT 11090 IMPORTING <C-id>',
                  'on C: CLUSTER SETSLOT 11090 MIGRATING <D-id>',
                ),
                language: 'redis',
              },
            ],
          },
          {
            title: 'Copy the slot’s keys',
            caption: 'C lists the keys in slot 11090 and sends them to D in batches. Each key is moved atomically: once D confirms, C deletes its copy. So at any moment a key exists on exactly one node.',
            show: ['c-d'],
            focus: ['c', 'd'],
            activeEdges: ['c-d'],
            nodeState: { c: { badge: 'migrating' }, d: { badge: 'importing' } },
            packets: [{ path: ['c', 'd'], label: 'MIGRATE keys', tone: 'data' }],
            inspect: [
              {
                label: 'On C',
                content: lines(
                  '> CLUSTER GETKEYSINSLOT 11090 100',
                  '1) "menu:4471"',
                  '2) "cart:u_9644"',
                  '> MIGRATE 10.0.0.14 6379 "" 0 5000',
                  '    KEYS menu:4471 cart:u_9644',
                  'OK',
                ),
                language: 'redis',
              },
            ],
          },
          {
            title: 'Hand the slot over',
            caption: 'When the slot is empty on C, it’s assigned to D. The new owner spreads through the cluster. The app’s client hasn’t heard yet: its map still says C.',
            focus: ['c', 'd'],
            nodeState: { d: { tone: 'ok', badge: 'owns 11090' }, app: { badge: 'old map' } },
            inspect: [{ label: 'Assign the slot', content: 'CLUSTER SETSLOT 11090 NODE <D-id>', language: 'redis' }],
          },
          {
            title: 'A read goes to the old owner',
            caption: 'Kabir opens Spice Route again. The client follows its old map and sends `GET menu:4471` to Node C.',
            focus: ['app', 'c'],
            activeEdges: ['app-c'],
            nodeState: { app: { badge: 'old map' } },
            packets: [{ path: ['app', 'c'], label: 'GET menu:4471' }],
          },
          {
            title: 'C answers MOVED',
            caption: 'C no longer owns slot 11090, so instead of a value it replies with a redirect naming the slot and its new owner.',
            focus: ['app', 'c'],
            activeEdges: ['app-c'],
            packets: [{ path: ['c', 'app'], label: 'MOVED → D', tone: 'error' }],
            inspect: [{ label: 'Reply from C', content: '-MOVED 11090 10.0.0.14:6379', language: 'text' }],
          },
          {
            title: 'Refresh the map, retry at D',
            caption: 'The client reloads the slot map and sends the same `GET` to D. The menu moved with its slot, so it’s still a hit, not a miss.',
            show: ['app-d'],
            focus: ['app', 'd'],
            activeEdges: ['app-d'],
            nodeState: { d: { tone: 'ok', badge: 'hit' }, app: { tone: 'ok', badge: 'new map' } },
            packets: [
              { path: ['app', 'd'], label: 'GET menu:4471' },
              { path: ['d', 'app'], label: 'menu JSON', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Only the moved slots changed',
            caption: 'Keys in every other slot stayed where they were, and A and B kept serving reads the whole time. Repeat for the rest of the planned slots, and D ends up with its quarter of the cluster without a single cold miss.',
            focus: ['a', 'b', 'c', 'd'],
            nodeState: { a: { badge: '~4,096 slots' }, b: { badge: '~4,096 slots' }, c: { badge: '~4,096 slots' }, d: { badge: '~4,096 slots' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'One more case hides inside step 3. While a slot is half moved, some of its keys are on C and some are on D. C answers for the keys it still has, and for a missing one it replies `-ASK` with D’s address. The client then asks D once, without updating its map, because the move isn’t finished. MOVED means "this slot lives there now". ASK means "just this once, try there".\n\n**Hand over slots, and let redirects teach the clients where they went.**',
    },
    { kind: 'heading', text: 'Deep dives' },
    {
      kind: 'text',
      text: '**Hot keys.** In the last over of the final, a famous cricketer posts that he’s ordering from Spice Route. Within a minute, `menu:4471` gets about 150,000 reads per second (an assumed number). Every one of them goes to the one node that owns slot 11090. Our estimate gave each node about 100,000 operations per second in total, so that node falls behind while the others idle. Adding nodes doesn’t help: a single key always lives in a single slot. [Hot Keys and Hot Partitions](lesson:hot-keys-and-hot-partitions) covers the general problem. For a cache, three fixes work well:',
    },
    {
      kind: 'list',
      items: [
        '**A tiny local cache in each app server** for the hottest keys, with a TTL of about 2 seconds. With 300 app servers, the node sees at most 300 reads of `menu:4471` every 2 seconds, about 150 per second instead of 150,000. The cost: a menu change can take 2 extra seconds to show.',
        '**Read from replicas.** Redis Cluster lets a client send reads to a replica after the `READONLY` command. The hot key’s load is now shared by the primary and its replicas. The cost: replica reads can be slightly behind.',
        '**Copies of the key.** Store the menu as `menu:4471#1` to `menu:4471#8`. Those names hash to different slots, and readers pick one at random. The cost: every update and delete must touch all eight copies.',
      ],
    },
    {
      kind: 'text',
      text: 'Finding hot keys is half the job. Each app server can count its own most-read keys over the last few seconds and promote the top ones into its local cache automatically, so nobody has to guess before the match.\n\n**Cache stampedes.** When a hot key expires, every request that arrives before the refill misses together and hits the database with the same query. [Cache Invalidation and Eviction](lesson:cache-invalidation-and-eviction) shows the fix step by step: one request takes a short lock with `SET ... NX PX`, rebuilds the entry, and the rest wait briefly and read the new copy. Add a little randomness to TTLs too, say 600 seconds plus up to 60, so thousands of keys filled together don’t all expire in the same second.\n\n**A node that comes back empty.** If a node and its replica are both lost, or a new cluster starts cold, every read for those slots misses. Bring traffic back gradually, and expect the database to work harder until the hit ratio recovers. This is the real reason the database must be sized to survive some misses, not only the steady state.',
    },
    {
      kind: 'think',
      question: 'Neha suggests fixing the hot key by giving slot 11090 a node of its own. Will that work?',
      answer:
        'Only partly. A whole node for one slot removes the other keys’ load from it, but `menu:4471` still lives in one place, so one node still has to answer all 150,000 reads per second. A slot can’t be split across nodes. That’s why hot-key fixes spread the *reads* (local caches, replicas, key copies) instead of moving the key.',
    },
    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'list',
      items: [
        '**Big values.** A 1 MB value takes much longer to send than a 1 KB one and holds up the commands queued behind it on that node. Keep values small, compress large ones, and split huge objects into several keys.',
        '**Connections.** With client-side routing, every app server opens connections to every primary. Thousands of app servers times dozens of nodes adds up. Connection pooling helps, and past a point it’s the main reason to add a proxy.',
        '**Map refresh storms.** After a failover, thousands of clients notice at once and all ask for the slot map. Clients should refresh after a MOVED or a timeout, with a little random delay, rather than on a tight timer.',
        '**Multi-key commands.** A command that touches several keys only works when they share a slot. Design keys with hash tags where you need that, and avoid cross-slot operations elsewhere.',
        '**Memory headroom.** Plan for about 60% of RAM as data. Fragmentation and replication buffers use the rest, and a node that hits its limit starts evicting keys you still need.',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Partitioning', '16,384 fixed hash slots', 'A consistent-hash ring', 'Moving a slot moves only its keys, and the map is small. Clients must handle redirects.'],
        ['Routing', 'Cluster-aware clients', 'A proxy fleet', 'One hop and no extra servers. Every language needs a good cluster client.'],
        ['Replication', 'Asynchronous, one replica per primary', 'Synchronous, or none', 'Fast writes and failover in under ten seconds. A recent write or delete can be lost on a crash.'],
        ['Eviction', '`allkeys-lru`', '`allkeys-lfu`, or `noeviction`', 'Keeps recently read keys, which suits our traffic. A burst of one-time reads can push out steady favourites.'],
        ['Consistency', 'Delete on write, TTL on every key', 'Write-through to cache', 'Simple, and stale copies are bounded by the TTL. Every write path must remember the delete.'],
        ['Hot keys', 'Local cache with a 2 s TTL', 'Copies of each hot key', 'Cuts node load by about a thousand times for one key. Changes show up to 2 s late.'],
      ],
    },
  ],
  takeaways: [
    'A distributed cache splits keys across nodes: every key hashes to one of 16,384 slots, and a slot map says which node owns each slot.',
    'Cluster-aware clients route each command to its node in one hop. A proxy trades a second hop for simpler clients.',
    'Size the cluster by operations per second as well as memory. Here the data fit on five nodes, but the traffic needed twelve.',
    'Asynchronous replicas give failover in under ten seconds, but a write or delete confirmed just before a crash can be lost. TTLs bound the damage.',
    'Adding a node moves only the slots it takes over, and MOVED replies teach clients the new map.',
    'Hot keys can’t be fixed by adding nodes. Spread their reads with local caches, replicas or key copies.',
  ],
  references: [
    {
      title: 'Redis cluster specification',
      url: 'https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/',
      source: 'Redis',
      note: 'Hash slots, MOVED and ASK redirects, live resharding, failure detection and replica promotion, and the write-safety windows. Advanced.',
    },
    {
      title: 'Key eviction',
      url: 'https://redis.io/docs/latest/develop/reference/eviction/',
      source: 'Redis',
      note: 'Every `maxmemory-policy`, when to use each, and how Redis approximates LRU and LFU. Intermediate.',
    },
    {
      title: 'Introducing mcrouter: A memcached protocol router for scaling memcached deployments',
      url: 'https://engineering.fb.com/2014/09/15/web/introducing-mcrouter-a-memcached-protocol-router-for-scaling-memcached-deployments/',
      source: 'Engineering at Meta',
      note: 'The proxy approach at very large scale: routing, replicated pools and failover in front of memcached. Intermediate.',
    },
  ],
  explainIt:
    'A distributed cache is many in-memory nodes acting as one. Every key hashes to one of 16,384 slots, and each primary node owns a range of slots. Cluster-aware clients keep the slot map and send each command to the right node in one hop, and a node that no longer owns a slot answers MOVED so the client refreshes its map. Each primary has an asynchronous replica that a majority of primaries can promote within about ten seconds of a crash. Apps use cache-aside: read the cache, load from the database on a miss, delete the key after every database write, and give every key a TTL as a safety net. Hot keys get a short-lived local cache in each app server, and stampedes are stopped with a refill lock.',
});
