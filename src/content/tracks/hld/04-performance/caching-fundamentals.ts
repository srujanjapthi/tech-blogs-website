import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'the client',
  kind: 'browser',
  x: 100,
  y: 170,
  info: 'The **client** asking for a profile. It has no idea whether the answer came from a cache or the database; it only sees how long it took.',
};

const app: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'runs your code',
  kind: 'server',
  x: 340,
  y: 170,
  w: 140,
  info: 'Runs the application code. In this design the **app server** decides when to read the cache, when to fall back to the database, and when to store a copy.',
};

const cache: DiagramNode = {
  id: 'cache',
  label: 'Cache',
  sublabel: 'Redis · memory',
  kind: 'cache',
  x: 620,
  y: 80,
  w: 144,
  info: 'A **key-value store held in memory**, such as Redis. It answers lookups by key very quickly, but it only holds copies, and it can lose them at any time.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'source of truth',
  kind: 'database',
  x: 620,
  y: 260,
  w: 144,
  info: 'The **source of truth**: the permanent, authoritative copy of the data. Slower than the cache, because queries do more work and may read from disk.',
};

const readEdges = [
  { id: 'b-a', from: 'browser', to: 'app' },
  { id: 'a-c', from: 'app', to: 'cache' },
  { id: 'a-d', from: 'app', to: 'db' },
];

const cachedEntry = (ttl: number) =>
  `key      value                                TTL\nuser:42  {"id":42,"name":"Asha","plan":"pro"}  ${ttl} s`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Picture a popular app where every profile view runs a database query. Users request the same few thousand profiles again and again. Each time, the database does the same work to return the same rows. As traffic grows, the database becomes the bottleneck. Queries queue up and pages slow down. You are paying for work whose answer you already knew a second ago.\n\nA **cache** fixes this by keeping a copy of frequently used data somewhere much faster to reach, usually memory. The first request pays the full price. The requests after it get the copy.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'A chef keeps salt, oil and the knives they use every few minutes on the counter, and walks to the storeroom only for things they rarely need. The counter is small, so it holds only what is used most. If the chef ran to the storeroom for every pinch of salt, dinner would never be served.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Cache', meaning: 'A fast store that holds **copies** of data whose original lives somewhere slower, such as a database.' },
        { term: 'Cache key', meaning: 'The name a value is stored under, for example `user:42`. The same request must always produce the same key.' },
        { term: 'Cache hit', meaning: 'The data was in the cache, so it was returned straight away.' },
        { term: 'Cache miss', meaning: 'The data was not in the cache, so it had to be fetched from the slower source.' },
        { term: 'Hit ratio', meaning: 'The share of requests that are hits (also called **hit rate**). 90% means 9 out of 10 requests were served from the cache.' },
        { term: 'TTL', meaning: '**Time to live**: how long a cached copy may be used before it expires and must be fetched again.' },
      ],
    },
    { kind: 'heading', text: 'Why memory is so much faster' },
    {
      kind: 'text',
      text: 'A cache works because some kinds of storage are far faster than others, often a thousand times or more. Reading from a server’s memory takes about a hundred nanoseconds. A database query is much more work. It has to cross the network, parse the SQL, find the row through an index, and maybe read from disk.',
    },
    {
      kind: 'table',
      caption: 'Rough orders of magnitude. Real numbers vary with hardware and load, but the gaps between rows are what matter.',
      columns: ['Where the data is', 'Typical time (approx.)', 'Compared with memory'],
      rows: [
        ['Main memory (RAM) read', '~100 ns', '1×'],
        ['SSD random read', '~100 µs (tens to low hundreds)', '~1,000× slower'],
        ['Round trip inside a data center', '~0.5 ms', '~5,000× slower'],
        ['Database query over the network', 'from ~1 ms for a simple indexed lookup to tens or hundreds of ms for heavy queries', '10,000× slower and up'],
      ],
    },
    {
      kind: 'text',
      text: 'Speed is only half the benefit. Every hit is a query the database **did not** have to run. If 90% of 10,000 reads per second are hits, the database sees 1,000 queries per second instead of 10,000. A cache is often the cheapest way to make a database last much longer before you need [replication](lesson:database-replication) or [sharding](lesson:sharding).',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Facebook’s memcache',
      text: 'In the 2013 paper [Scaling Memcache at Facebook](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala) (NSDI 2013), Facebook engineers described how they put **memcached** in front of their databases. Memcached is a simple key-value cache held in memory. A web server asks memcache for a key first. On a miss, it reads the database and stores the result. That is the same pattern you are about to step through. At the time, the paper says, the system handled billions of requests per second and held trillions of items.',
    },
    { kind: 'heading', text: 'A miss, step by step' },
    {
      kind: 'text',
      text: 'The most common way to use a cache is called **cache-aside**. The application checks the cache first. On a miss, it loads the data from the database and stores a copy. Cache-aside is one of several patterns, compared in [Caching Strategies](lesson:caching-strategies).\n\nThe cache here is Redis, the in-memory key-value store you met in [Stateless Services and Sessions](lesson:stateless-services-and-sessions). This time it holds copies of database rows instead of sessions. Step through the very first request for user 42, when the cache is empty. Watch the inspect panels: they show the exact cache commands and what the cache holds after each step.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A cache miss: the first request for user 42',
        width: 800,
        height: 340,
        nodes: [browser, app, cache, db],
        edges: readEdges,
        steps: [
          {
            title: 'A request for user 42 arrives',
            caption: 'The browser asks for user 42. First, the app server builds a **cache key**: a string that names this exact piece of data. Here it is `user:42`.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            packets: [{ path: ['browser', 'app'], label: 'GET /users/42' }],
            inspect: [
              { label: 'HTTP request', content: 'GET /users/42 HTTP/1.1\nHost: api.example.com' },
              { label: 'Cache key', content: 'user:42' },
            ],
          },
          {
            title: 'Check the cache first',
            caption: 'The server asks the cache for `user:42`. This is a quick lookup in memory. The answer comes back in about a millisecond or less, including the network hop inside the data center.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { browser: { note: 'waiting…' } },
            packets: [{ path: ['app', 'cache'], label: 'GET user:42' }],
            inspect: [
              { label: 'Cache command', content: '> GET user:42' },
              { label: 'Cache contents', content: '(empty)' },
            ],
          },
          {
            title: 'Miss: the key is not there',
            caption: 'The cache has never seen this key, so it returns nothing. That is a **cache miss**. In cache-aside the cache never fetches data on its own: filling it is the application’s job.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'warn', badge: 'MISS' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['cache', 'app'], label: '(nil)', tone: 'data' }],
            inspect: [{ label: 'Cache reply', content: '> GET user:42\n(nil)' }],
          },
          {
            title: 'Fall back to the database',
            caption: 'The server queries the database, the **source of truth**: the permanent copy that is right by definition. This is the slow part. The database has to find the row through an index and may need to read from disk.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'busy', badge: 'querying' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['app', 'db'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL query', content: 'SELECT id, name, plan\nFROM users\nWHERE id = 42;' }],
          },
          {
            title: 'The database returns the row',
            caption: 'The database sends back the row. The server now has the data it needs to answer.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'ok', badge: '1 row' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['db', 'app'], label: '1 row', tone: 'data' }],
            inspect: [{ label: 'Row returned', content: 'id | name | plan\n---+------+-----\n42 | Asha | pro' }],
          },
          {
            title: 'Store a copy in the cache',
            caption: 'Before replying, the server writes the result to the cache with a **TTL** of 300 seconds. `EX 300` tells Redis to delete the key after 300 seconds. That way a **stale** copy, one that is out of date, cannot live forever.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: 'stored' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['app', 'cache'], label: 'SET user:42', tone: 'data' }],
            inspect: [
              { label: 'Cache command', content: `> SET user:42 '{"id":42,"name":"Asha","plan":"pro"}' EX 300\nOK` },
              { label: 'Cache contents', content: cachedEntry(300) },
            ],
          },
          {
            title: 'Reply to the browser',
            caption: 'The server sends the profile back. This request paid the full price of a miss: a cache lookup, a database query and a cache write. The payoff comes on the next request.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            nodeState: { browser: { tone: 'ok', badge: '200 OK' }, cache: { note: 'user:42 · TTL 300 s' } },
            packets: [{ path: ['app', 'browser'], label: '200 OK + JSON', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "id": 42, "name": "Asha", "plan": "pro" }' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'A hit, step by step' },
    {
      kind: 'text',
      text: 'Thirty seconds later, someone else opens the same profile. The cache now holds `user:42`, and its TTL has been counting down.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A cache hit: the same user, 30 seconds later',
        width: 800,
        height: 340,
        nodes: [browser, app, cache, db],
        edges: readEdges,
        steps: [
          {
            title: 'Another request for user 42',
            caption: 'A second request arrives for the same profile. The server builds the same key, `user:42`. Same request, same key: that is what lets the cache recognize it.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            nodeState: { cache: { note: 'user:42 · TTL 270 s' } },
            packets: [{ path: ['browser', 'app'], label: 'GET /users/42' }],
            inspect: [{ label: 'Cache contents', content: cachedEntry(270) }],
          },
          {
            title: 'Check the cache',
            caption: 'Exactly as before, the server asks the cache for `user:42` first.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { note: 'user:42 · TTL 270 s' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['app', 'cache'], label: 'GET user:42' }],
            inspect: [{ label: 'Cache command', content: '> GET user:42' }],
          },
          {
            title: 'Hit: the value is there',
            caption: 'The key exists and has not expired, so the cache returns the stored JSON. That is a **cache hit**. Reading a key does not reset its TTL: it keeps counting down to zero.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: 'HIT', note: 'user:42 · TTL 270 s' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['cache', 'app'], label: 'JSON', tone: 'data' }],
            inspect: [
              { label: 'Cache reply', content: '> GET user:42\n"{\\"id\\":42,\\"name\\":\\"Asha\\",\\"plan\\":\\"pro\\"}"' },
              { label: 'Remaining TTL', content: '> TTL user:42\n(integer) 270' },
            ],
          },
          {
            title: 'Reply without touching the database',
            caption: 'The server answers straight away. The miss needed three trips: cache, database, cache. The hit needed one. The database did no work at all, so its capacity stays free for requests that really need it.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            nodeState: { browser: { tone: 'ok', badge: '200 OK' }, db: { note: 'idle: no query ran' } },
            packets: [{ path: ['app', 'browser'], label: '200 OK + JSON', tone: 'response' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Hit ratio and average latency' },
    {
      kind: 'text',
      text: 'A cache is only as good as its **hit ratio**. The average time per request mixes the fast path (hits) and the slow path (misses), in proportion to how often each happens. The **miss ratio** is what is left over: 1 − hit ratio. So a 90% hit ratio means a 10% miss ratio. Suppose a hit takes about 1 ms and a miss (mostly the database query) takes about 50 ms.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Simplified: this treats a miss as costing 50 ms in total and ignores the small cost of the failed cache lookup.',
      code: 'average = (hit ratio × hit time) + (miss ratio × miss time)\n\n        = (0.90 × 1 ms) + (0.10 × 50 ms)\n        = 0.9 ms + 5.0 ms\n        ≈ 5.9 ms        (versus 50 ms with no cache)',
    },
    {
      kind: 'table',
      caption: 'Illustrative numbers: 10,000 reads per second, hits at ~1 ms, misses at ~50 ms.',
      columns: ['Hit ratio', 'Average latency', 'Database queries per second'],
      rows: [
        ['0% (no cache)', '50 ms', '10,000'],
        ['50%', '25.5 ms', '5,000'],
        ['90%', '5.9 ms', '1,000'],
        ['99%', '~1.5 ms', '100'],
      ],
    },
    {
      kind: 'think',
      question: 'Raising the hit ratio from 90% to 99% cuts average latency by about 4×. By how much does it cut the load on the database?',
      answer:
        'By **10×**. Database load is proportional to the miss ratio, and the miss ratio drops from 10% to 1%. This is why the last few percent of hit ratio matter so much. They barely change the average latency users feel. But they decide how much traffic reaches the database. Also, averages hide the slow requests. Even at 99%, one request in a hundred still waits the full 50 ms.',
    },
    { kind: 'heading', text: 'Where caches live' },
    {
      kind: 'text',
      text: 'Caching is not one box in the diagram. A request can pass through several caches on its way in, and any of them can answer if it holds a fresh copy. For example, say you open a product page in an online shop. The shop’s logo may come from your browser’s own cache. The product photo may come from a CDN server in your city, and the price from the shop’s Redis cache. Only your shopping cart is read from the database. Step through the layers from the user inward.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Caches at every layer',
        width: 800,
        height: 360,
        nodes: [
          {
            id: 'browser',
            label: 'Browser',
            sublabel: 'HTTP cache',
            kind: 'browser',
            x: 80,
            y: 100,
            w: 136,
            info: 'Browsers keep responses on the user’s device when the server allows it with `Cache-Control` headers. A hit here needs no network at all.',
          },
          {
            id: 'cdn',
            label: 'CDN edge',
            sublabel: 'near the user',
            kind: 'cdn',
            x: 210,
            y: 270,
            w: 136,
            info: 'A **content delivery network** runs cache servers in many cities and serves files from the one closest to the user.',
          },
          {
            id: 'proxy',
            label: 'Reverse proxy',
            sublabel: 'whole responses',
            kind: 'loadbalancer',
            x: 345,
            y: 100,
            w: 152,
            info: 'A proxy in front of your servers, such as nginx, can store complete HTTP responses and replay them without calling the app.',
          },
          {
            id: 'app',
            label: 'App server',
            sublabel: 'in-process memory',
            kind: 'server',
            x: 480,
            y: 270,
            w: 158,
            info: 'Each server process can keep a small cache in its own memory. It is the fastest cache of all, but every server has a separate copy that disappears on restart.',
          },
          {
            id: 'redis',
            label: 'Distributed cache',
            sublabel: 'Redis, Memcached',
            kind: 'cache',
            x: 615,
            y: 100,
            w: 176,
            info: 'A separate cache service shared by every app server. One network hop away, so slower than in-process memory, but everyone sees the same entries.',
          },
          {
            id: 'db',
            label: 'Database',
            sublabel: 'buffer pool',
            kind: 'database',
            x: 720,
            y: 270,
            w: 140,
            info: 'Databases keep recently used pages of tables and indexes in memory, so popular rows are often read from RAM rather than disk.',
          },
        ],
        edges: [
          { id: 'e-b-c', from: 'browser', to: 'cdn' },
          { id: 'e-c-p', from: 'cdn', to: 'proxy' },
          { id: 'e-p-a', from: 'proxy', to: 'app' },
          { id: 'e-a-r', from: 'app', to: 'redis' },
          { id: 'e-a-d', from: 'app', to: 'db' },
        ],
        steps: [
          {
            title: 'The browser’s own cache',
            caption: 'The closest cache is inside the browser. The server can use the `Cache-Control` header to say a response may be reused. The browser then keeps it on the device and skips the network completely next time. `max-age=86400` means "reuse this for 86,400 seconds", which is one day.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'ok', badge: 'no network' } },
            inspect: [{ label: 'Response header that allows it', content: 'HTTP/1.1 200 OK\nContent-Type: image/png\nCache-Control: max-age=86400' }],
          },
          {
            title: 'A CDN edge near the user',
            caption: 'A **CDN** keeps copies of files such as images, scripts and stylesheets on servers in many cities. `Age: 3150` says this copy has been held at the edge for about 52 minutes. Covered fully in [Content Delivery Networks](lesson:content-delivery-networks).',
            focus: ['browser', 'cdn'],
            activeEdges: ['e-b-c'],
            packets: [{ path: ['browser', 'cdn'], label: 'GET /logo.png' }],
            inspect: [{ label: 'Response from the edge', content: 'HTTP/1.1 200 OK\nCache-Control: public, max-age=86400\nAge: 3150' }],
          },
          {
            title: 'The reverse proxy',
            caption: 'A [reverse proxy](lesson:reverse-proxies-and-api-gateways) in front of your servers can cache whole responses. It suits pages and API responses that are identical for every user, such as a product catalog.',
            focus: ['cdn', 'proxy'],
            activeEdges: ['e-c-p'],
            nodeState: { proxy: { badge: 'cached 60 s' } },
            inspect: [
              {
                label: 'nginx config (simplified)',
                content: 'proxy_cache_path /var/cache/nginx keys_zone=pages:10m;\n\nlocation /api/products/ {\n  proxy_cache pages;\n  proxy_cache_valid 200 60s;\n  proxy_pass http://app_servers;\n}',
              },
            ],
          },
          {
            title: 'Memory inside the app server',
            caption: 'Each app server can keep a small **in-process** cache inside the running program’s own memory. It is a simple lookup table from keys to values, each with an expiry time. There is no network hop, so it is the fastest option. The catch: every server has its own copy, the copies can disagree, and they vanish when the process restarts.',
            focus: ['proxy', 'app'],
            activeEdges: ['e-p-a'],
            nodeState: { app: { badge: 'per server' } },
            inspect: [{ label: 'In-process cache on server 1', content: 'key            value              expires in\nfeature-flags  {"newCart":true}   25 s\ncountry-list   ["AR","AU",…]      58 min' }],
          },
          {
            title: 'A shared, distributed cache',
            caption: 'A distributed cache such as **Redis** or **Memcached** runs on its own servers and is shared by all app servers. Memcached is an older, simpler in-memory key-value cache. Each lookup costs a network round trip, well under a millisecond inside a data center. In return, every server sees the same entries, and they survive app restarts.',
            focus: ['app', 'redis'],
            activeEdges: ['e-a-r'],
            packets: [{ path: ['app', 'redis'], label: 'GET user:42' }],
            inspect: [{ label: 'Cache command', content: '> GET user:42\n"{\\"id\\":42,\\"name\\":\\"Asha\\",\\"plan\\":\\"pro\\"}"' }],
          },
          {
            title: 'The database’s buffer pool',
            caption: 'Even the database caches. It stores tables and indexes on disk in fixed-size blocks called **pages**, 8 KB each in PostgreSQL by default. It keeps recently used pages in memory. PostgreSQL calls this *shared buffers*; MySQL’s InnoDB engine calls it the *buffer pool*. `shared hit=3` means all 3 pages this query needed were already in memory.',
            focus: ['app', 'db'],
            activeEdges: ['e-a-d'],
            nodeState: { db: { tone: 'ok', badge: 'from RAM' } },
            inspect: [
              {
                label: 'PostgreSQL query plan',
                content: 'EXPLAIN (ANALYZE, BUFFERS)\nSELECT * FROM users WHERE id = 42;\n\nIndex Scan using users_pkey on users ...\n  Buffers: shared hit=3',
              },
            ],
          },
          {
            title: 'The first fresh copy wins',
            caption: 'A request travels inward through these layers and stops at the first one holding a fresh copy. The closer to the user the hit happens, the less work everything behind it does. The price: each layer is one more copy that can go stale.',
            focus: ['browser', 'cdn', 'proxy', 'app', 'redis', 'db'],
            activeEdges: ['e-b-c', 'e-c-p', 'e-p-a'],
            packets: [{ path: ['browser', 'cdn', 'proxy', 'app'], label: 'request' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'Not every system has every layer. A request for one user’s private data skips the shared layers, such as the CDN and reverse proxy. Operating systems and CPUs also cache, but you rarely design those yourself. The OS keeps recently read file data in memory, and CPUs have their own small caches.',
    },
    { kind: 'heading', text: 'TTL: how long a copy may live' },
    {
      kind: 'text',
      text: 'Every cached copy can become wrong the moment the original changes. A **TTL** limits how long that can last. After it expires, the next read is a miss and fetches the current data. The transcript below shows a key expiring.',
    },
    {
      kind: 'code',
      language: 'redis',
      caption: 'A Redis session. TTL returns the seconds left; -2 means the key no longer exists.',
      code: `> SET user:42 '{"id":42,"name":"Asha","plan":"pro"}' EX 300\nOK\n> TTL user:42\n(integer) 300\n\n(300 seconds later)\n\n> GET user:42\n(nil)\n> TTL user:42\n(integer) -2`,
    },
    {
      kind: 'list',
      items: [
        '**Short TTL** (seconds): data stays fresh, but entries expire often, so the hit ratio falls and the database works harder.',
        '**Long TTL** (hours): high hit ratio, but users can see old data for longer after it changes.',
        'Pick the TTL by asking: **how stale may this data be before someone notices or something breaks?** A list of countries can live for a day. A stock price might live for a second.',
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'A TTL is a safety net, not the only tool. You can also remove a key the moment its data changes. That is covered, along with what to do when the cache is full, in [Cache Invalidation and Eviction](lesson:cache-invalidation-and-eviction).',
    },
    { kind: 'heading', text: 'What is worth caching' },
    {
      kind: 'text',
      text: 'Caching adds a second copy of your data, and second copies can be wrong. It pays off when the data has most of these properties:',
    },
    {
      kind: 'list',
      items: [
        '**Read far more often than it is written.** A product page viewed 10,000 times per update is ideal. A value that changes on every request gains nothing.',
        '**Tolerates being slightly out of date.** A follower count that lags by 30 seconds is fine. The amount of money in an account at the moment of payment is not.',
        '**Expensive to produce.** Slow queries, joins over many tables, calls to other services, rendered pages and computed recommendations all benefit.',
        '**Requested again by someone.** Popular items get many hits. Data that is read once and never again just takes up space.',
      ],
    },
    {
      kind: 'think',
      question: 'Should a banking app cache a customer’s account balance?',
      answer:
        'It depends on what the balance is used for. For the **home screen**, a copy that is a few seconds old is usually acceptable, especially if it is removed whenever a transaction posts. For **approving a payment**, the app must read the authoritative balance from the database, inside a transaction, because acting on a stale number could let someone spend money they do not have. The same data can be cacheable for one use and not for another.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'The cache is a copy, never the source of truth. It can be emptied at any moment: by a restart, a deploy, or the cache running short of memory and throwing entries out. So the application must still work without it, just more slowly.\n\nAlso watch out for a **cold cache**. Right after a restart, every request is a miss. The sudden load can overwhelm a database that normally sees only a tenth of the traffic. The opposite, a cache already full of popular entries, is called **warm**.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Facebook’s 2013 memcache paper describes this problem at scale. Sometimes a new cluster (group) of cache servers came online, or an existing one failed or went down for maintenance. Its empty caches then had very poor hit rates. Their fix, *Cold Cluster Warmup*, lets the cold cluster fetch data from a warm cluster’s caches instead of the databases. The paper reports that this brings a cold cluster back to full capacity in a few hours instead of a few days.',
    },
    { kind: 'heading', text: 'Try it: hits, misses and hit rate' },
    {
      kind: 'text',
      text: 'The simulator below is the same read path you just stepped through: an app server, a small cache and a database. A hit costs about 1 ms. A miss costs the 1 ms cache check plus about 50 ms for the database, so it shows as 51 ms. Click users to request them. Then turn on **Realistic traffic**, where a few users are far more popular than the rest, as in real apps. Watch how the hit rate and the number of database reads change as you resize the cache.\n\nThe cache in the lab has only a few slots. When every slot is full and a new user is requested, the cache must throw one entry out to make room. This is called **eviction**. The **Eviction policy** control decides which entry goes. Leave it on **LRU** for now. LRU means least recently used: evict the entry that has gone longest without being read. The policies are compared in [Cache Invalidation and Eviction](lesson:cache-invalidation-and-eviction).',
    },
    { kind: 'lab', lab: 'cache' },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'This lesson used one pattern, cache-aside, for reads only. Next, [Caching Strategies](lesson:caching-strategies) covers the other patterns and what happens on **writes**.',
    },
  ],
  takeaways: [
    'A **cache** keeps copies of frequently read data in fast storage, usually memory, so most requests skip the slow source.',
    'A **hit** is served from the cache; a **miss** falls back to the database and usually stores a copy for next time.',
    'Average latency ≈ hit ratio × hit time + miss ratio × miss time. Database load is proportional to the **miss** ratio.',
    'Caches exist at every layer: browser, CDN, reverse proxy, app memory, distributed cache and the database’s own buffer pool.',
    'A **TTL** bounds how stale a copy can get. Cache data that is read often, tolerates slight staleness and is expensive to produce.',
  ],
  explainIt:
    'A cache keeps a copy of hot data in memory so we don’t hit the database for every read. With cache-aside, the app checks the cache for a key like `user:42`. On a hit it returns right away. On a miss it queries the database and stores the result with a TTL. If hits take 1 ms and misses 50 ms, a 90% hit ratio gives about 5.9 ms on average and cuts database load by 10×. Caches can live in the browser, a CDN, a reverse proxy, app memory, a shared store like Redis, or the database’s buffer pool. The main cost is that every copy can go stale.',
  references: [
    {
      title: 'Scaling Memcache at Facebook',
      url: 'https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala',
      source: 'USENIX NSDI 2013 (Facebook)',
      note: 'How Facebook built a look-aside cache serving billions of requests per second. Readable and very practical; intermediate.',
    },
    {
      title: 'EXPIRE',
      url: 'https://redis.io/docs/latest/commands/expire/',
      source: 'Redis documentation',
      note: 'Exactly how Redis TTLs work: which commands clear a timeout, and how expired keys are removed. Short reference.',
    },
    {
      title: 'HTTP caching',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching',
      source: 'MDN Web Docs',
      note: 'A clear guide to the browser and CDN layers of caching, driven by the Cache-Control header. Beginner friendly.',
    },
  ],
});
