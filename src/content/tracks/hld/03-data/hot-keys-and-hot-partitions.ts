import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: one hot key on a cache cluster ---------- */

const shoppers: DiagramNode = {
  id: 'shoppers',
  label: 'Shoppers',
  sublabel: 'on phones',
  kind: 'user',
  x: 90,
  y: 150,
  w: 124,
  info: 'Everyone waiting for the flash sale. At 12:00 they all open the same product page within a few seconds of each other.',
};

const appServers: DiagramNode = {
  id: 'app',
  label: 'App servers',
  sublabel: '50 servers',
  kind: 'server',
  x: 310,
  y: 150,
  w: 140,
  info: 'Fifty identical servers running the shop’s code. Each one hashes a cache key to find which cache node owns it, exactly as in consistent hashing.',
};

const cacheNode = (id: string, letter: string, y: number): DiagramNode => ({
  id,
  label: `Cache node ${letter}`,
  sublabel: 'Redis',
  kind: 'cache',
  x: 580,
  y,
  w: 144,
  info: `One of four cache servers on a hash ring. Node ${letter} owns one arc of the ring, so it answers every lookup for the keys in that arc and no others.`,
});

const productDb: DiagramNode = {
  id: 'db',
  label: 'Product DB',
  sublabel: 'shard 3',
  kind: 'database',
  x: 310,
  y: 330,
  info: 'The database shard that holds product 9001. The app only comes here when the cache can’t answer, so on a normal day it sees a small share of the traffic.',
};

const clusterEdges: DiagramEdge[] = [
  { id: 's-app', from: 'shoppers', to: 'app' },
  { id: 'app-a', from: 'app', to: 'node-a' },
  { id: 'app-b', from: 'app', to: 'node-b' },
  { id: 'app-c', from: 'app', to: 'node-c' },
  { id: 'app-d', from: 'app', to: 'node-d' },
  { id: 'app-db', from: 'app', to: 'db' },
];

const nodeLoad = (c: string) =>
  `node  requests/s  capacity/s   CPU\nA         16000      100000   16%\nB         17000      100000   17%\nC        ${c}      100000  100%\nD         17000      100000   17%\n\ncluster average CPU: about 38%`;

/* ---------- Diagram 2: local cache and request coalescing ---------- */

const phone = (id: string, name: string, y: number): DiagramNode => ({
  id,
  label: name,
  sublabel: 'phone',
  kind: 'mobile',
  x: 90,
  y,
  w: 110,
  info: `${name} opens the sale phone’s page at almost the same moment as the others. All three requests reach the same app server.`,
});

const appCode: DiagramNode = {
  id: 'code',
  label: 'App code',
  sublabel: 'request handler',
  kind: 'server',
  x: 350,
  y: 140,
  w: 150,
  info: 'The shop’s code on one app server. Before it asks the cache cluster for a key, it checks its own memory, and it never sends two lookups for the same key at once.',
};

const localCache: DiagramNode = {
  id: 'local',
  label: 'Local cache',
  sublabel: 'in memory · 2 s',
  kind: 'cache',
  x: 350,
  y: 300,
  w: 150,
  info: 'A small lookup table inside the app process itself, holding a few hot keys for 2 seconds each. Reading it needs no network at all, but every server has its own copy.',
};

const nodeC: DiagramNode = {
  id: 'node-c',
  label: 'Cache node C',
  sublabel: 'owns product:9001',
  kind: 'cache',
  x: 650,
  y: 140,
  w: 160,
  info: 'The shared cache node that owns `product:9001`. With the local cache and coalescing in place, it hears from each app server at most once every 2 seconds for this key.',
};

const productJson = '{"id":9001,"name":"Phone X","pricePaise":999900,\n "inStock":true}';

/* ---------- Diagram 3: a sharded like counter ---------- */

const fans: DiagramNode = {
  id: 'fans',
  label: 'Fans',
  sublabel: 'liking post 77',
  kind: 'user',
  x: 90,
  y: 190,
  w: 140,
  info: 'Millions of followers reacting to one post in the same few minutes. Each tap on the heart is one write.',
};

const likeApp: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'likes service',
  kind: 'server',
  x: 330,
  y: 190,
  w: 140,
  info: 'Turns each like into a +1 on one sub-counter, picked at random. To show the total, it reads every sub-counter and adds them up.',
};

const partition = (n: number, y: number): DiagramNode => ({
  id: `p${n}`,
  label: `Partition ${n}`,
  sublabel: `post 77 · shard ${n - 1}`,
  kind: 'database',
  x: 620,
  y,
  w: 160,
  info: `One database partition. Because the row key includes the shard number, the sub-counter for shard ${n - 1} lives here, on its own machine.`,
});

const likeEdges: DiagramEdge[] = [
  { id: 'f-app', from: 'fans', to: 'app' },
  { id: 'app-p1', from: 'app', to: 'p1' },
  { id: 'app-p2', from: 'app', to: 'p2' },
  { id: 'app-p3', from: 'app', to: 'p3' },
  { id: 'app-p4', from: 'app', to: 'p4' },
];

const counterRows = (a: string, b: string, c: string, d: string) =>
  `post_id | shard | likes\n--------+-------+--------\n     77 |     0 | ${a}\n     77 |     1 | ${b}\n     77 |     2 | ${c}\n     77 |     3 | ${d}`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 11:59 am, and Meera’s team is watching the dashboards. At noon their shop opens a flash sale: one phone, product 9001, at ₹9,999. Four cache servers sit in front of the database, and each can answer about 1 lakh lookups per second. Together that’s 4 lakh. The team expects 2.7 lakh at the peak, so there’s plenty of room.\n\nAt 12:00:03, one cache server hits 100% CPU. The other three sit at about 17%. Product pages start timing out, and then the database behind them starts to struggle too. The cluster as a whole is only about 38% busy, yet the sale is falling over.\n\nWhat went wrong? Almost every shopper asked for the **same key**, and one key lives on exactly one server. This lesson is about that problem: what it looks like, how to spot it, and the handful of fixes that work.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The paneer tikka counter',
      text: 'Picture a wedding buffet with eight counters, each serving a different dish. Normally the guests spread out, and every counter has a short line. Then word gets around that the paneer tikka is excellent. Sixty people queue at that one counter while the other seven cooks stand idle.\n\nMore counters wouldn’t help, because the new ones don’t serve paneer tikka. What does help? Open more counters that serve the same dish. Or let one person from each table fetch a full plate for everyone at it. And if the caterer wants to know how many plates went out, each paneer counter keeps its own tally, and someone adds them up at the end.',
    },
    {
      kind: 'table',
      caption: 'Every part of the buffet has a partner in the system.',
      columns: ['At the buffet', 'In the system'],
      rows: [
        ['Eight counters, each serving one dish', 'Cache nodes or database shards, each owning some keys'],
        ['Everyone wants the paneer tikka', 'A **hot key**'],
        ['One long line while other cooks stand idle', 'A **hot partition**: one node overloaded, the cluster average looks fine'],
        ['More counters serving the same dish', 'Copies of the hot key on more nodes'],
        ['A full plate kept at each table', 'A **local cache** on each app server'],
        ['One person fetches for the whole table', '**Request coalescing**'],
        ['Each counter keeps its own tally', 'A **sharded counter**, added up when read'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Skew', meaning: 'Uneven load: a few keys or shards get far more traffic than the rest.' },
        { term: 'Hot key', meaning: 'One key that gets a large share of all reads or writes, such as `product:9001` during a sale.' },
        { term: 'Hot partition', meaning: 'A shard or cache node overloaded because it owns a hot key, or a few of them. Also called a **hot shard** or **hot spot**.' },
        { term: 'Key splitting', meaning: 'Turning one hot key into several keys by adding a suffix, such as `77#0` to `77#7`, so the pieces can land on different machines. Also called **salting**.' },
        { term: 'Fan-in read', meaning: 'Reading every piece of a split key and combining them into one answer.' },
        { term: 'Request coalescing', meaning: 'When many requests for the same key arrive at once, sending only one of them on and sharing its answer with all.' },
      ],
    },
    { kind: 'heading', text: 'Spreading keys isn’t spreading traffic' },
    {
      kind: 'text',
      text: 'In [Sharding](lesson:sharding) and [Consistent Hashing](lesson:consistent-hashing), a hash function spread **keys** evenly over machines. A million product keys on four cache nodes means about 2.5 lakh keys each. That’s the promise, and it holds.\n\nBut nobody promised that every key gets the same number of **requests**. Real traffic is lopsided. A few keys are wildly popular and most are barely touched. The Redis documentation describes a common caching pattern where 20% of keys get 80% of requests. At the extreme, one key gets a big share of everything: a film star’s profile after a new trailer, the live score of a cricket final, a flash-sale phone at noon.\n\nA hash function can only decide **where** a key lives. It always sends the same key to the same place, which is the whole point of it. So a hot key drags all of its traffic to one machine, however many machines you have.',
    },
    {
      kind: 'text',
      text: 'Here’s Meera’s noon in slow motion. The cache is a fast in-memory store that keeps copies of popular data, so most reads never reach the database (more in [Caching Fundamentals](lesson:caching-fundamentals)). Like many apps, hers treats a cache timeout like a miss and falls back to the database.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One hot key overloads one cache node',
        width: 800,
        height: 400,
        nodes: [shoppers, appServers, cacheNode('node-a', 'A', 55), cacheNode('node-b', 'B', 145), cacheNode('node-c', 'C', 235), cacheNode('node-d', 'D', 325), productDb],
        edges: clusterEdges,
        steps: [
          {
            title: '11:59: traffic is spread out',
            caption: 'A minute before the sale, shoppers browse thousands of different products. Each key hashes to some point on the ring, so lookups spread over all four cache nodes. Each node is at about 17% CPU. Next, the sale opens.',
            focus: ['app', 'node-a', 'node-b', 'node-c', 'node-d'],
            activeEdges: ['app-a', 'app-b', 'app-c', 'app-d'],
            nodeState: {
              'node-a': { badge: 'CPU 16%' },
              'node-b': { badge: 'CPU 17%' },
              'node-c': { badge: 'CPU 17%' },
              'node-d': { badge: 'CPU 17%' },
            },
            packets: [
              { path: ['app', 'node-a'], label: 'GET product:12' },
              { path: ['app', 'node-b'], label: 'GET product:530' },
              { path: ['app', 'node-c'], label: 'GET product:77' },
              { path: ['app', 'node-d'], label: 'GET product:41' },
            ],
            loop: true,
          },
          {
            title: '12:00: everyone wants product 9001',
            caption: 'The sale opens. Within seconds, about 2 lakh requests per second ask for the same page, on top of the usual browsing.',
            focus: ['shoppers', 'app'],
            activeEdges: ['s-app'],
            packets: [{ path: ['shoppers', 'app'], label: 'GET /products/9001' }],
            inspect: [{ label: 'HTTP request, 2 lakh a second', content: 'GET /products/9001 HTTP/1.1\nHost: shop.example.com' }],
          },
          {
            title: 'The key hashes to node C',
            caption: 'Every app server builds the same cache key, `product:9001`, and hashes it the same way. The hash lands in node C’s arc of the ring. That’s correct behavior: the same key must always go to the same node.',
            focus: ['app', 'node-c'],
            activeEdges: ['app-c'],
            packets: [{ path: ['app', 'node-c'], label: 'GET product:9001' }],
            inspect: [
              {
                label: 'Ring lookup (simplified)',
                content: 'hash("product:9001") -> position 57\n\nnodes:  A at 20, B at 45, C at 70, D at 95\nwalk clockwise from 57 -> first node is C',
                language: 'text',
              },
            ],
          },
          {
            title: 'All of it lands on one node',
            caption: 'Node C now gets about 2.17 lakh lookups per second but can serve only 1 lakh. The other three idle at under 20%. The cluster’s average CPU says 38%, which looks healthy. That average is exactly what hides a hot partition.',
            focus: ['app', 'node-a', 'node-b', 'node-c', 'node-d'],
            activeEdges: ['app-c'],
            nodeState: {
              'node-a': { badge: 'CPU 16%' },
              'node-b': { badge: 'CPU 17%' },
              'node-c': { tone: 'error', badge: 'CPU 100%', note: 'queue growing' },
              'node-d': { badge: 'CPU 17%' },
            },
            packets: [
              { path: ['app', 'node-c'], label: 'GET product:9001' },
              { path: ['app', 'node-c'], label: 'GET product:9001', delay: 0.4 },
              { path: ['app', 'node-c'], label: 'GET product:9001', delay: 0.8 },
            ],
            inspect: [{ label: 'Per-node dashboard', content: nodeLoad('217000'), language: 'text' }],
          },
          {
            title: 'Lookups time out',
            caption: 'Requests pile up in node C’s queue. Replies that took under a millisecond now take seconds, and the app servers give up after their 50 ms timeout.',
            focus: ['app', 'node-c'],
            activeEdges: ['app-c'],
            nodeState: { 'node-c': { tone: 'error', badge: 'CPU 100%', note: 'queue growing' }, app: { tone: 'warn', badge: 'timeouts' } },
            packets: [{ path: ['node-c', 'app'], label: 'timeout', tone: 'error' }],
            inspect: [{ label: 'App server log', content: '12:00:03.412 WARN cache GET product:9001 timed out\n  after 50 ms (node C), falling back to database', language: 'text' }],
          },
          {
            title: 'The heat moves to the database',
            caption: 'Each timeout becomes a database query for the same row. Product 9001 lives on one database shard, so that shard now takes the flood the cache was meant to absorb. Its CPU climbs to 100%.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { 'node-c': { tone: 'error', badge: 'CPU 100%' }, db: { tone: 'error', badge: 'CPU 100%', note: 'one row, every request' } },
            packets: [
              { path: ['app', 'db'], label: 'SELECT … 9001' },
              { path: ['app', 'db'], label: 'SELECT … 9001', delay: 0.5 },
            ],
            inspect: [{ label: 'Same query, thousands a second', content: 'SELECT id, name, price_paise, in_stock\nFROM products\nWHERE id = 9001;' }],
          },
          {
            title: 'Shoppers get errors',
            caption: 'With both the cache node and the database shard overloaded, the app can’t build the page in time and answers 503. The cluster had spare capacity the whole time. It just couldn’t use it, because one key can only live in one place.',
            focus: ['shoppers', 'app', 'node-c', 'db'],
            activeEdges: ['s-app'],
            nodeState: { 'node-c': { tone: 'error', badge: 'CPU 100%' }, db: { tone: 'error', badge: 'CPU 100%' } },
            packets: [{ path: ['app', 'shoppers'], label: '503', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 503 Service Unavailable\nRetry-After: 5' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice the chain. The hot key overloaded one cache node, the timeouts turned into misses, and the misses carried the same hot key to one database shard. **A hot key doesn’t stay in one layer. It walks down the stack until something stops it.**',
    },
    {
      kind: 'think',
      question: 'At 12:01 someone adds a fifth cache node. Does node C cool down?',
      answer:
        'No. With consistent hashing, the new node takes over one arc of the ring and the keys in it. `product:9001` either stays on C, or it moves to the new node and takes all of its traffic with it. Either way, one node still gets every lookup for that key. More nodes add capacity for **more keys**, never for **one key**.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Discord’s hot partitions',
      text: 'Discord wrote in March 2023 about storing trillions of messages, grouped by channel, in Cassandra. It described how lots of concurrent reads could "hotspot a partition", and said a hot partition "frequently affected latency across our entire database cluster." Part of its fix comes up below ([source](https://discord.com/blog/how-discord-stores-trillions-of-messages)).',
    },
    { kind: 'heading', text: 'Spotting a hot key' },
    {
      kind: 'text',
      text: 'You can’t fix a hot key you can’t see, and the usual dashboards hide it. A graph of average CPU across the cluster said 38% while node C was on fire. So finding a hot key takes two steps: first find the hot **node**, then find the hot **key** on it.\n\n**Step one: look per node, not per cluster.** Plot requests per second, CPU and latency for every node or shard on its own. One line far above the others is the signal. A handy alarm compares the busiest node’s CPU with the average. Close to 1 is healthy. Meera’s cluster hit 100% ÷ 38%, about 2.6, at noon.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Asking each Redis node how many commands it’s handling right now, then looking for hot keys on the busy one.',
      code: '$ redis-cli -h cache-a INFO stats | grep instantaneous_ops_per_sec\ninstantaneous_ops_per_sec:16124\n$ redis-cli -h cache-c INFO stats | grep instantaneous_ops_per_sec\ninstantaneous_ops_per_sec:99870\n\n# Sample keys on node C and list the most used ones.\n# Only works when maxmemory-policy is an LFU policy.\n$ redis-cli -h cache-c --hotkeys',
    },
    {
      kind: 'text',
      text: 'The first two commands read a counter Redis keeps of the commands it’s running per second. Node A does about 16,000. Node C is pinned near its limit. The last command scans node C’s keys and reports the ones used most often. It relies on the access counts Redis keeps for its LFU (least frequently used) eviction policy, which is why that policy must be switched on.\n\n**Step two: find the key.** The app is the best place to look, because it sees every request. Count the keys of a small random sample, say 1 in 1,000 lookups, over the last ten seconds, and keep a top-ten list. Sampling keeps the cost tiny, and a key with 2 lakh requests a second can’t hide in a sample. For estimating how often each key shows up in a huge stream, in fixed memory, see the Count-Min sketch in [Probabilistic Data Structures](lesson:probabilistic-data-structures).\n\nSome hot keys you know in advance: the sale phone, tonight’s match. Put those on a list before the event. The rest, like a post that suddenly goes viral, need the live detection above.\n\n**Watch each node on its own. A cluster average is where hot keys hide.**',
    },
    { kind: 'heading', text: 'Fix for reads: stop asking so often' },
    {
      kind: 'text',
      text: 'Most hot keys are hot for **reads**. Two lakh people a second look at the sale phone, and its details barely change. That’s good news, because a value that rarely changes can be copied freely. The cheapest copy is the one closest to the code.\n\n**A local cache with a short TTL.** Each app server keeps the hot key in its own memory for a couple of seconds. A TTL (time to live) is how long a copy may be used before it expires. Reading process memory needs no network hop at all.\n\nDo the arithmetic. 2 lakh requests per second spread over 50 app servers is 4,000 per server. With a 2-second local copy, each server asks node C for `product:9001` at most once every 2 seconds. That’s at most 25 lookups a second for the whole fleet, instead of 2 lakh.',
    },
    {
      kind: 'text',
      text: 'There’s a gap, though. When the local copy expires, or when the server has just started, every request that arrives before a fresh copy comes back misses too. Each would send its own lookup to node C. If node C is slow, that’s hundreds of identical lookups, a small stampede every 2 seconds on every server. **Request coalescing** closes that gap. The first request for a key goes out, and any request for the same key that arrives meanwhile waits for that answer instead of sending its own.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One app server: local cache plus request coalescing',
        width: 800,
        height: 400,
        nodes: [phone('ravi', 'Ravi', 70), phone('asha', 'Asha', 190), phone('imran', 'Imran', 310), appCode, localCache, nodeC],
        groups: [{ id: 'server', label: 'App server 1 of 50', x: 255, y: 40, w: 190, h: 330 }],
        edges: [
          { id: 'ravi-code', from: 'ravi', to: 'code' },
          { id: 'asha-code', from: 'asha', to: 'code' },
          { id: 'imran-code', from: 'imran', to: 'code' },
          { id: 'code-local', from: 'code', to: 'local' },
          { id: 'code-c', from: 'code', to: 'node-c' },
        ],
        steps: [
          {
            title: 'One of the fifty app servers',
            caption: 'Zoom into one app server just after it starts. Its local cache is empty. Ravi, Asha and Imran are about to open the sale phone within the same few milliseconds, and all three requests will reach this server.',
            focus: ['code', 'local', 'node-c'],
            nodeState: { local: { badge: 'empty' } },
            inspect: [{ label: 'Local cache', content: '(empty)', language: 'text' }],
          },
          {
            title: 'Ravi’s request arrives',
            caption: 'Ravi’s request is first. The app code builds the key `product:9001`.',
            focus: ['ravi', 'code'],
            activeEdges: ['ravi-code'],
            packets: [{ path: ['ravi', 'code'], label: 'GET /products/9001' }],
          },
          {
            title: 'Check local memory first',
            caption: 'The code looks in its own memory before going over the network. Nothing there yet: a local miss. This check is just a read from the process’s own memory, so it costs almost nothing.',
            focus: ['code', 'local'],
            activeEdges: ['code-local'],
            nodeState: { local: { tone: 'warn', badge: 'MISS' }, ravi: { note: 'waiting…' } },
            packets: [
              { path: ['code', 'local'], label: 'product:9001?' },
              { path: ['local', 'code'], label: 'not here', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'One lookup goes to node C',
            caption: 'The code records that a lookup for `product:9001` is now in flight, with Ravi waiting on it. Then it sends a single GET to cache node C.',
            focus: ['code', 'node-c'],
            activeEdges: ['code-c'],
            nodeState: { ravi: { note: 'waiting…' }, code: { badge: '1 in flight' } },
            packets: [{ path: ['code', 'node-c'], label: 'GET product:9001' }],
            inspect: [{ label: 'In-flight lookups', content: 'key            waiting\nproduct:9001   Ravi', language: 'text' }],
          },
          {
            title: 'Asha and Imran join the wait',
            caption: 'Asha’s and Imran’s requests arrive while the lookup is still in flight. They don’t send lookups of their own. They join the waiting list for `product:9001`. Node C still sees one request, not three.',
            focus: ['asha', 'imran', 'code', 'node-c'],
            activeEdges: ['asha-code', 'imran-code'],
            nodeState: { ravi: { note: 'waiting…' }, asha: { note: 'waiting…' }, imran: { note: 'waiting…' }, code: { badge: '1 in flight' }, 'node-c': { note: '1 request, not 3' } },
            packets: [
              { path: ['asha', 'code'], label: 'GET /products/9001' },
              { path: ['imran', 'code'], label: 'GET /products/9001' },
            ],
            inspect: [{ label: 'In-flight lookups', content: 'key            waiting\nproduct:9001   Ravi, Asha, Imran', language: 'text' }],
          },
          {
            title: 'Node C answers once',
            caption: 'Node C returns the product, well under a millisecond after it was asked.',
            focus: ['code', 'node-c'],
            activeEdges: ['code-c'],
            nodeState: { 'node-c': { tone: 'ok', badge: 'HIT' }, ravi: { note: 'waiting…' }, asha: { note: 'waiting…' }, imran: { note: 'waiting…' } },
            packets: [{ path: ['node-c', 'code'], label: 'product JSON', tone: 'data' }],
            inspect: [{ label: 'Cache reply', content: `> GET product:9001\n${productJson}`, language: 'text' }],
          },
          {
            title: 'Keep a copy for 2 seconds',
            caption: 'Before answering, the code stores the product in its local cache with a 2-second expiry, and clears the in-flight entry.',
            focus: ['code', 'local'],
            activeEdges: ['code-local'],
            nodeState: { local: { tone: 'ok', badge: 'stored', note: 'expires in 2 s' }, ravi: { note: 'waiting…' }, asha: { note: 'waiting…' }, imran: { note: 'waiting…' } },
            packets: [{ path: ['code', 'local'], label: 'keep 2 s', tone: 'data' }],
            inspect: [{ label: 'Local cache', content: 'key            value             expires in\nproduct:9001   {"id":9001,...}   2.0 s', language: 'text' }],
          },
          {
            title: 'One answer, three replies',
            caption: 'All three waiting requests get the same product. Three shoppers were served by one network lookup.',
            focus: ['ravi', 'asha', 'imran', 'code'],
            activeEdges: ['ravi-code', 'asha-code', 'imran-code'],
            nodeState: { ravi: { tone: 'ok', badge: '200 OK' }, asha: { tone: 'ok', badge: '200 OK' }, imran: { tone: 'ok', badge: '200 OK' }, local: { note: 'expires in 1.9 s' } },
            packets: [
              { path: ['code', 'ravi'], label: '200 OK', tone: 'response' },
              { path: ['code', 'asha'], label: '200 OK', tone: 'response' },
              { path: ['code', 'imran'], label: '200 OK', tone: 'response' },
            ],
          },
          {
            title: 'The next 2 seconds come from memory',
            caption: 'For the next 2 seconds, every request for the phone on this server is answered from local memory: about 8,000 requests at 4,000 a second. Node C hears nothing about this key from this server.',
            focus: ['asha', 'code', 'local', 'node-c'],
            activeEdges: ['asha-code', 'code-local'],
            nodeState: { local: { tone: 'ok', badge: 'HIT', note: 'expires in 1.2 s' }, 'node-c': { note: 'not asked' } },
            packets: [
              { path: ['asha', 'code'], label: 'GET /products/9001' },
              { path: ['code', 'local'], label: 'product:9001?', delay: 1 },
              { path: ['local', 'code'], label: 'hit', tone: 'data', delay: 2 },
              { path: ['code', 'asha'], label: '200 OK', tone: 'response', delay: 3 },
            ],
          },
          {
            title: 'Expiry: one lookup again',
            caption: 'When the copy expires, the cycle repeats: one lookup goes out, and requests that arrive meanwhile wait for it. Each of the 50 servers asks node C at most once every 2 seconds, so the whole fleet sends at most 25 lookups a second for this key, down from 2 lakh.',
            focus: ['code', 'local', 'node-c'],
            activeEdges: ['code-c'],
            nodeState: { local: { tone: 'warn', badge: 'expired' }, code: { badge: '1 in flight' }, 'node-c': { tone: 'ok', badge: '≤ 25 lookups/s' } },
            packets: [
              { path: ['code', 'node-c'], label: 'GET product:9001' },
              { path: ['node-c', 'code'], label: 'product JSON', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Load on node C for this key', content: '50 servers x 1 lookup every 2 s = 25 lookups/s\n(without these fixes: about 200000 lookups/s)', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Both ideas trade freshness for load. A shopper might see a price up to 2 seconds old, and different servers might briefly show different answers. For a product page, that’s fine. Coalescing has its own catch: if the one lookup fails or hangs, every request waiting on it fails or hangs too. So give that lookup a timeout, and keep it short.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Coalescing in the wild',
      text: 'Discord’s 2023 post describes data services that sit between its API and the database and coalesce requests: "If multiple users are requesting the same row at the same time, we’ll only query the database once." Go has the same idea in a small library: [singleflight](https://pkg.go.dev/golang.org/x/sync/singleflight) makes sure "only one execution is in-flight for a given key at a time", and a duplicate caller waits and receives the same result.',
    },
    {
      kind: 'think',
      question: 'The phone page shows "In stock" from a 2-second-old copy. Should the Buy button trust that copy too?',
      answer:
        'No. Showing a slightly old "In stock" label is harmless: at worst a shopper taps Buy and learns it just sold out. The purchase itself must reserve stock in the source of truth, the database, inside a transaction. **Copies are for looking. Decisions that move money or stock read the real thing.**',
    },
    { kind: 'heading', text: 'Fix for reads: more copies of the hot key' },
    {
      kind: 'text',
      text: 'Sometimes a local copy isn’t enough, say the value must be shared across servers. Then spread the key itself, like opening more paneer tikka counters. Store the same value under several keys: `product:9001#0` to `product:9001#3`. Each name hashes to its own spot on the ring, so the copies usually land on different nodes. Check where they land, or use more copies than nodes. Each reader picks one copy at random, so each gets about a quarter of the traffic: 50,000 lookups a second, which a node can handle.\n\nThe cost moves to writes. When the price changes, the writer must update all four copies, and for a moment some copies are new while others are old. The app also has to know which keys get copies, so this goes with the detection above.\n\nThe database layer has its own version: [read replicas](lesson:database-replication). Copies of the hot shard share its reads. They lag a little behind the leader, and they don’t help writes at all, because every replica must apply every write.\n\n**For a hot read, make copies: in each server’s memory, on more nodes, or on replicas.**',
    },
    { kind: 'heading', text: 'Fix for writes: split the key' },
    {
      kind: 'text',
      text: 'Copies don’t help a hot **write**. Every copy would need every write, so you’d just multiply the work. Writes need the opposite: split one key into several, so each piece takes only part of the writes.\n\nHere’s the classic case. Kabir, a cricketer with crores of followers, posts a photo after the final. Likes pour in at thousands per second, and the naive design keeps one counter row per post. Every like runs `likes = likes + 1` on that same row. The database must apply those one at a time, because each update locks the row until it commits. However many partitions the table has, this row lives on one of them.\n\nThe fix is a **sharded counter**. Split the one counter into several rows, `77#0` to `77#3`. Each like adds 1 to one row picked at random. The true total is the sum of all the rows.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'A sharded like counter. The shard number is part of the key, so each row can live on a different partition.',
      code: 'CREATE TABLE post_like_counts (\n  post_id BIGINT   NOT NULL,\n  shard   SMALLINT NOT NULL,   -- 0 to 3\n  likes   BIGINT   NOT NULL DEFAULT 0,\n  PRIMARY KEY (post_id, shard)\n);\n\n-- A like: the app picks a random shard, here 2\nUPDATE post_like_counts SET likes = likes + 1\nWHERE post_id = 77 AND shard = 2;\n\n-- The total: read every shard and add them up\nSELECT SUM(likes) FROM post_like_counts WHERE post_id = 77;',
    },
    {
      kind: 'text',
      text: 'The table’s key is `(post_id, shard)` instead of `post_id` alone. That one change turns one hot row into four rows. A sharded database that splits rows by this full key can then put each one on a different partition. A like touches one row, so four likes can commit in parallel. Reading the total is now a **fan-in read**: it touches all four rows and adds them. Here’s how that plays out.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A sharded counter: spread the writes, add up on read',
        width: 800,
        height: 400,
        nodes: [fans, likeApp, partition(1, 55), partition(2, 145), partition(3, 235), partition(4, 325)],
        edges: likeEdges,
        steps: [
          {
            title: 'Four sub-counters for one post',
            caption: 'Post 77’s like count is split into four rows, one per partition. Right now they add up to 12,48,900. Next, Neha taps the heart.',
            focus: ['p1', 'p2', 'p3', 'p4'],
            nodeState: { p1: { badge: '312210' }, p2: { badge: '312295' }, p3: { badge: '312174' }, p4: { badge: '312221' } },
            inspect: [{ label: 'post_like_counts', content: counterRows('312210', '312295', '312174', '312221') }],
          },
          {
            title: 'Neha likes the post',
            caption: 'Neha’s like reaches the app server as one small POST.',
            focus: ['fans', 'app'],
            activeEdges: ['f-app'],
            packets: [{ path: ['fans', 'app'], label: 'POST like' }],
            inspect: [{ label: 'HTTP request', content: 'POST /posts/77/likes HTTP/1.1\nHost: api.example.com\nAuthorization: Bearer eyJhbGciOi...' }],
          },
          {
            title: '+1 on a random sub-counter',
            caption: 'The app picks shard 2 at random and adds 1 to that row only. Partition 3 confirms the update. The other three rows are untouched, so they stay free for other likes.',
            focus: ['app', 'p3'],
            activeEdges: ['app-p3'],
            nodeState: { p3: { tone: 'ok', badge: '312175' }, fans: { note: 'waiting…' } },
            packets: [
              { path: ['app', 'p3'], label: '+1 on shard 2' },
              { path: ['p3', 'app'], label: 'UPDATE 1', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: 'UPDATE post_like_counts SET likes = likes + 1\nWHERE post_id = 77 AND shard = 2;\n-- UPDATE 1' }],
          },
          {
            title: 'Neha sees her like',
            caption: 'The app answers right away. The heart turns red on Neha’s screen.',
            focus: ['fans', 'app'],
            activeEdges: ['f-app'],
            nodeState: { fans: { tone: 'ok', badge: '201 Created' } },
            packets: [{ path: ['app', 'fans'], label: '201 Created', tone: 'response' }],
          },
          {
            title: 'Thousands of likes, four lines',
            caption: 'At thousands of likes a second, the random picks spread evenly. Each row takes about a quarter of the writes, so no single row or partition is the bottleneck. With four shards, the post can take about four times the writes of one row.',
            focus: ['app', 'p1', 'p2', 'p3', 'p4'],
            activeEdges: ['app-p1', 'app-p2', 'app-p3', 'app-p4'],
            nodeState: { p1: { badge: '~25% of likes' }, p2: { badge: '~25% of likes' }, p3: { badge: '~25% of likes' }, p4: { badge: '~25% of likes' } },
            packets: [
              { path: ['app', 'p1'], label: '+1' },
              { path: ['app', 'p2'], label: '+1' },
              { path: ['app', 'p3'], label: '+1' },
              { path: ['app', 'p4'], label: '+1' },
            ],
            loop: true,
          },
          {
            title: 'Someone opens the post',
            caption: 'Rohan opens the post, and the app needs the total. No single row knows it, so the app asks all four partitions at once. That’s the fan-in read.',
            focus: ['fans', 'app', 'p1', 'p2', 'p3', 'p4'],
            activeEdges: ['f-app', 'app-p1', 'app-p2', 'app-p3', 'app-p4'],
            packets: [
              { path: ['fans', 'app'], label: 'GET /posts/77' },
              { path: ['app', 'p1'], label: 'read shard 0', delay: 1 },
              { path: ['app', 'p2'], label: 'read shard 1', delay: 1 },
              { path: ['app', 'p3'], label: 'read shard 2', delay: 1 },
              { path: ['app', 'p4'], label: 'read shard 3', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: 'SELECT SUM(likes) FROM post_like_counts\nWHERE post_id = 77;' }],
          },
          {
            title: 'Four answers come back',
            caption: 'Each partition returns its own count. The read had to wait for the slowest of the four, which is the price of splitting.',
            focus: ['app', 'p1', 'p2', 'p3', 'p4'],
            activeEdges: ['app-p1', 'app-p2', 'app-p3', 'app-p4'],
            nodeState: { p1: { badge: '312640' }, p2: { badge: '312713' }, p3: { badge: '312602' }, p4: { badge: '312651' }, fans: { note: 'waiting…' } },
            packets: [
              { path: ['p1', 'app'], label: '312640', tone: 'data' },
              { path: ['p2', 'app'], label: '312713', tone: 'data' },
              { path: ['p3', 'app'], label: '312602', tone: 'data' },
              { path: ['p4', 'app'], label: '312651', tone: 'data' },
            ],
            inspect: [{ label: 'Rows returned', content: counterRows('312640', '312713', '312602', '312651') }],
          },
          {
            title: 'Add them up and reply',
            caption: 'The app adds the four counts and shows 12,50,606 likes. Writes now spread over four partitions, and the cost moved to reads, which touch four rows. To keep reads cheap, the app keeps the sum in local memory for a second, since nobody can tell a like count from one second ago.',
            focus: ['fans', 'app'],
            activeEdges: ['f-app'],
            nodeState: { app: { badge: 'sum cached 1 s' }, fans: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['app', 'fans'], label: '200 OK', tone: 'response' }],
            inspect: [
              { label: 'Fan-in', content: '312640 + 312713 + 312602 + 312651 = 1250606', language: 'text' },
              { label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "id": 77, "likes": 1250606 }' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The same trick works for any hot write key, not just counters. If every order today is written under a partition key like today’s date, add a suffix from 1 to N and write each order under one of them at random. Reads for "all of today" then query all N keys and merge the results. If you need to find one item again, compute the suffix from its id instead of picking it at random, so you know where to look.\n\nHow big should N be? Big enough that writes per piece fit comfortably on one partition. Every extra piece makes reads cost more. So split only the keys that need it, and size N from the write rate you measured.\n\n**Copies spread reads. Splits spread writes. Each one moves the cost to the other side.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Limits you can look up',
      text: 'Managed databases state these limits plainly. Amazon DynamoDB says each partition is designed for at most 3,000 read units and 1,000 write units per second. One write unit is one write per second of an item up to 1 KB. An item lives in one partition, so it can never take more writes than that ([partition key design](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html)). The DynamoDB guide recommends random or calculated suffixes on hot partition keys, exactly as above. Google’s Cloud Firestore docs put it simply: "you can’t update a single document at an unlimited rate", and they suggest distributed counters, built from shards that are added up when read.',
    },
    { kind: 'heading', text: 'Choosing a fix' },
    {
      kind: 'table',
      caption: 'Every fix makes something else more expensive. Pick the one whose cost your data can afford.',
      columns: ['Fix', 'Helps with', 'What it costs'],
      rows: [
        ['Local cache with a short TTL', 'Hot reads', 'Data up to one TTL old; servers can briefly disagree; memory on every server'],
        ['Request coalescing', 'Bursts of misses for one key, such as at expiry or startup', 'If the one lookup fails or hangs, all waiters fail or hang with it, so it needs a timeout'],
        ['Copies of the hot key on more nodes', 'Hot reads that must be shared', 'Every write updates all copies; copies briefly disagree; you must know which keys are hot'],
        ['Read replicas of the hot shard', 'Hot reads in the database', 'Replication lag; no help at all for writes'],
        ['Key splitting with fan-in reads', 'Hot writes', 'Every read touches all N pieces and waits for the slowest; N must be chosen'],
        ['Sharded counter', 'Hot counters (likes, views, votes)', 'The total is a sum of N rows; caching it makes it slightly behind'],
      ],
    },
    {
      kind: 'think',
      question: 'Splitting worked so well for post 77. Why not split every key into eight pieces from day one?',
      answer:
        'Because most keys are cold, and splitting makes every read touch eight pieces. You’d pay eight times the read work, and wait for the slowest of eight machines, on millions of keys that never needed it. Splitting is a targeted fix for the few keys that are hot, which is why detection matters. **Split the hot few, not the cold many.**',
    },
  ],
  takeaways: [
    'Hashing spreads **keys** evenly, not **traffic**. One popular key always lands on one node, so adding nodes never cools a hot key.',
    'A hot key walks down the stack: an overloaded cache node times out, and the misses carry the same key to one database shard.',
    'Find hot keys per node, not by cluster averages, then sample the keys in the app to name the culprit. Put known hot keys, like a sale item, on a list in advance.',
    'For hot reads, make copies: a local cache with a short TTL plus request coalescing, copies of the key on several nodes, or read replicas.',
    'For hot writes, split the key into N pieces with a suffix and add the pieces up on read. Copies spread reads, splits spread writes, and each moves the cost to the other side.',
  ],
  explainIt:
    'Hashing spreads keys evenly, but traffic is skewed, so one popular key sends all its load to one node. I’d spot it with per-node metrics, not cluster averages, then sample keys in the app to name it. For hot reads I’d add a local cache with a TTL of a second or two, plus request coalescing. With 50 servers and a 2-second TTL, the cache sees at most 25 lookups a second for that key. Shared values can get copies on several nodes, or read replicas. For a hot write, like a like counter, I’d split the key into N sub-keys, write to one at random, and sum them on read. Each fix costs freshness or read work, so I’d use it only where needed.',
  references: [
    {
      title: 'How Discord Stores Trillions of Messages',
      url: 'https://discord.com/blog/how-discord-stores-trillions-of-messages',
      source: 'Discord engineering blog, 2023',
      note: 'Hot partitions in a real database cluster, and the request-coalescing data services that tamed them. Intermediate.',
    },
    {
      title: 'Using write sharding to distribute workloads evenly in your DynamoDB table',
      url: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-sharding.html',
      source: 'Amazon DynamoDB Developer Guide',
      note: 'Random and calculated suffixes for hot partition keys, and the fan-in reads they need. Short and concrete.',
    },
    {
      title: 'Distributed counters',
      url: 'https://firebase.google.com/docs/firestore/solutions/counters',
      source: 'Firebase documentation (Google)',
      note: 'A sharded counter with working code, plus the trade-off between more shards and costlier reads.',
    },
    {
      title: 'singleflight package',
      url: 'https://pkg.go.dev/golang.org/x/sync/singleflight',
      source: 'Go packages (golang.org/x/sync)',
      note: 'A tiny, widely used implementation of request coalescing. Worth reading for its API alone.',
    },
  ],
});
