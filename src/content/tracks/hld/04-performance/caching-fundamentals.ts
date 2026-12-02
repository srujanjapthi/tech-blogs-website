import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'the client',
  kind: 'browser',
  x: 100,
  y: 170,
  info: 'The **client** asking for Asha’s profile. It can’t tell whether the answer came from the cache or the database. It only notices how long it took.',
};

const app: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'runs your code',
  kind: 'server',
  x: 340,
  y: 170,
  w: 140,
  info: 'Runs the application code. Here the **app server** decides when to check the cache, when to go to the database, and when to leave a copy behind.',
};

const cache: DiagramNode = {
  id: 'cache',
  label: 'Cache',
  sublabel: 'Redis · memory',
  kind: 'cache',
  x: 620,
  y: 80,
  w: 144,
  info: 'A **key-value store held in memory**, such as Redis. It answers lookups by key very fast. But it only holds copies, and it can lose them at any moment.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'source of truth',
  kind: 'database',
  x: 620,
  y: 260,
  w: 144,
  info: 'The **source of truth**: the permanent copy of the data, right by definition. It’s slower than the cache, because each query does more work and may read from disk.',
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
      text: 'At 8 pm, Asha posts a recipe video, and by 8:15 it has gone viral. Thousands of people tap her name to see who she is. Every tap sends the same question to the database: give me user 42. The database finds the row, packs it up and sends it back. Then it does exactly the same thing again, two thousand times a minute.\n\nBy 8:30 the database is the slowest part of the app. Queries wait in line, and profile pages that used to open instantly now hang. The painful part? The answer hasn’t changed since the first request. You’re paying, again and again, for work whose result you knew a second ago.\n\nWhat if the app kept that answer somewhere close and fast, and simply reused it? That’s a **cache**: a copy of frequently used data, kept somewhere much faster to reach, usually memory. The first request pays the full price. Everyone after it gets the copy.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The masala dabba',
      text: 'Think of a home kitchen. The big packets of turmeric, chilli powder, cumin and mustard seeds live in the storeroom. Nobody walks there for every pinch, though. Next to the stove sits a round steel masala dabba with small portions of the spices used every day.\n\nWhile cooking dinner, you reach into the dabba a dozen times and walk to the storeroom maybe once. When a spice in the dabba runs out, you fetch the packet, use it, and refill the dabba on your way back, so next time it’s right there.',
    },
    {
      kind: 'table',
      caption: 'Every part of the kitchen has a partner in the system.',
      columns: ['In the kitchen', 'In the system'],
      rows: [
        ['The masala dabba next to the stove', 'The **cache**: small, fast, right next to the code that needs it'],
        ['The storeroom', 'The **database**: holds everything, but every trip takes longer'],
        ['The spice is in the dabba', 'A **cache hit**'],
        ['A walk to the storeroom, then a refill', 'A **cache miss**, then storing a copy for next time'],
        ['Only seven small bowls fit in the dabba', 'A cache is small, so it keeps only what’s used most'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Cache', meaning: 'A fast store that holds **copies** of data whose original lives somewhere slower, such as a database.' },
        { term: 'Cache key', meaning: 'The name a value is stored under, for example `user:42`. The same request must always build the same key.' },
        { term: 'Cache hit', meaning: 'The data was in the cache, so it came back straight away.' },
        { term: 'Cache miss', meaning: 'The data wasn’t in the cache, so it had to come from the slower source.' },
        { term: 'Hit ratio', meaning: 'The share of requests that are hits, also called the **hit rate**. 90% means 9 out of 10 requests were answered by the cache.' },
        { term: 'TTL', meaning: '**Time to live**: how long a cached copy may be used before it expires and must be fetched again.' },
      ],
    },
    { kind: 'heading', text: 'Why memory is so much faster' },
    {
      kind: 'text',
      text: 'The dabba is worth having because the storeroom is far and the dabba is right there. Computers have the same gap, only much bigger: some kinds of storage are a thousand times faster than others, or more. Reading from a server’s memory takes about a hundred nanoseconds. A database query is a much longer trip. It crosses the network, parses the SQL, finds the row through an index, and may read from disk.',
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
      text: 'Speed is only half the story. A hit also takes work off the database. If 90% of 10,000 reads per second are hits, the database sees 1,000 queries per second instead of 10,000. That’s why a cache is often the cheapest way to keep one database going for much longer, before you need [replication](lesson:database-replication) or [sharding](lesson:sharding).\n\n**Every hit is a query the database never had to run.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Facebook’s memcache',
      text: 'In the 2013 paper [Scaling Memcache at Facebook](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala) (NSDI 2013), Facebook engineers describe putting **memcached** in front of their databases. Memcached is a simple key-value cache held in memory. A web server asks memcache for a key first. On a miss, it reads the database and stores the result: the same pattern you’re about to follow below. At the time, the paper says, the system handled billions of requests per second and held trillions of items.',
    },
    { kind: 'heading', text: 'A miss, step by step' },
    {
      kind: 'text',
      text: 'The most common way to use a cache is called **cache-aside**. The app checks the cache first. On a miss, it loads the data from the database and stores a copy, just like refilling the dabba on the way back from the storeroom. Cache-aside is one of several patterns, compared in [Caching Strategies](lesson:caching-strategies).\n\nThe cache here is Redis, the in-memory key-value store from [Stateless Services and Sessions](lesson:stateless-services-and-sessions). There it held sessions. Here it holds copies of database rows. This is the very first request for Asha’s profile, user 42, and the cache is empty. Each step shows the exact command the app sends and what the cache holds afterwards.',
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
            caption: 'Someone taps Asha’s name, and the browser asks for user 42. Before anything else, the app server builds a **cache key**: a string that names this exact piece of data. Here it’s `user:42`.',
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
            caption: 'The server asks the cache for `user:42`. It’s a quick lookup in memory. The answer comes back in about a millisecond or less, including the network hop inside the data center.',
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
            title: 'Miss: the key isn’t there',
            caption: 'The cache has never seen this key, so it returns nothing. That’s a **cache miss**. In cache-aside, the cache never fetches data by itself. Filling it is the app’s job.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'warn', badge: 'MISS' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['cache', 'app'], label: '(nil)', tone: 'data' }],
            inspect: [{ label: 'Cache reply', content: '> GET user:42\n(nil)' }],
          },
          {
            title: 'Fall back to the database',
            caption: 'The server queries the database, the **source of truth**: the permanent copy that’s right by definition. This is the slow part. The database finds the row through an index and may have to read from disk.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'busy', badge: 'querying' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['app', 'db'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL query', content: 'SELECT id, name, plan\nFROM users\nWHERE id = 42;' }],
          },
          {
            title: 'The database returns the row',
            caption: 'The row comes back. The server now has what it needs to answer.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'ok', badge: '1 row' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['db', 'app'], label: '1 row', tone: 'data' }],
            inspect: [{ label: 'Row returned', content: 'id | name | plan\n---+------+-----\n42 | Asha | pro' }],
          },
          {
            title: 'Store a copy in the cache',
            caption: 'Before replying, the server writes the row to the cache with a **TTL** of 300 seconds. `EX 300` tells Redis to delete the key after 300 seconds. That way a **stale** copy, one that’s out of date, can’t live forever.',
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
            caption: 'The profile goes back to the browser. This request paid the full price of a miss: a cache lookup, a database query and a cache write. The payoff comes with the next request.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            nodeState: { browser: { tone: 'ok', badge: '200 OK' }, cache: { note: 'user:42 · TTL 300 s' } },
            packets: [{ path: ['app', 'browser'], label: '200 OK + JSON', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "id": 42, "name": "Asha", "plan": "pro" }' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A miss does the slow work once and leaves a copy behind for everyone else.**',
    },
    { kind: 'heading', text: 'A hit, step by step' },
    {
      kind: 'text',
      text: 'Thirty seconds later, Ravi taps Asha’s name too. The cache now holds `user:42`, and its TTL has been counting down.',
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
            caption: 'Ravi’s request arrives for the same profile, and the server builds the same key, `user:42`. Same request, same key: that’s how the cache recognizes it.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            nodeState: { cache: { note: 'user:42 · TTL 270 s' } },
            packets: [{ path: ['browser', 'app'], label: 'GET /users/42' }],
            inspect: [{ label: 'Cache contents', content: cachedEntry(270) }],
          },
          {
            title: 'Check the cache',
            caption: 'Just as before, the server asks the cache for `user:42` first.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { note: 'user:42 · TTL 270 s' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['app', 'cache'], label: 'GET user:42' }],
            inspect: [{ label: 'Cache command', content: '> GET user:42' }],
          },
          {
            title: 'Hit: the value is there',
            caption: 'The key exists and hasn’t expired, so the cache returns the stored JSON. That’s a **cache hit**. Reading a key doesn’t reset its TTL: it keeps counting down towards zero.',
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
            focus: ['browser', 'app', 'db'],
            activeEdges: ['b-a'],
            nodeState: { browser: { tone: 'ok', badge: '200 OK' }, db: { note: 'idle: no query ran' } },
            packets: [{ path: ['app', 'browser'], label: '200 OK + JSON', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A hit is one quick trip to memory. A miss is three trips, and one of them is slow.**',
    },
    { kind: 'heading', text: 'Hit ratio and average latency' },
    {
      kind: 'text',
      text: 'So how fast is a cache overall? That depends on how often you hit. The average time per request mixes the fast path (hits) and the slow path (misses), in proportion to how often each happens. The share of hits is the **hit ratio**. The **miss ratio** is what’s left over: 1 − hit ratio, so a 90% hit ratio means a 10% miss ratio. Say a hit takes about 1 ms, and a miss, mostly the database query, takes about 50 ms.',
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
        'By **10×**. Database load follows the miss ratio, and the miss ratio drops from 10% to 1%. That’s why the last few percent of hit ratio matter so much. They barely change the average latency users feel, but they decide how much traffic reaches the database. Averages also hide the slow requests: even at 99%, one request in a hundred still waits the full 50 ms.',
    },
    {
      kind: 'text',
      text: '**Users feel the hit ratio. The database feels the miss ratio.**',
    },
    { kind: 'heading', text: 'Where caches live' },
    {
      kind: 'text',
      text: 'A cache isn’t one box in the diagram. A request can pass through several caches on its way in, and any of them can answer if it holds a fresh copy. Say you open a product page in an online shop. The shop’s logo may come from your browser’s own cache. The product photo may come from a CDN server in your city, and the price from the shop’s Redis cache. Only your cart is read from the database. Here are the layers, from the user inward.',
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
            info: 'Each server process can keep a small cache in its own memory. It’s the fastest cache of all, but every server has a separate copy that disappears on restart.',
          },
          {
            id: 'redis',
            label: 'Distributed cache',
            sublabel: 'Redis, Memcached',
            kind: 'cache',
            x: 615,
            y: 100,
            w: 176,
            info: 'A separate cache service shared by every app server. It’s one network hop away, so slower than in-process memory, but everyone sees the same entries.',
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
            caption: 'The closest cache is inside the browser, and the shop’s logo is already there. With the `Cache-Control` header, the server can say a response may be reused. The browser then keeps it on the device and skips the network completely next time. `max-age=86400` means "reuse this for 86,400 seconds", which is one day.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'ok', badge: 'no network' } },
            inspect: [{ label: 'Response header that allows it', content: 'HTTP/1.1 200 OK\nContent-Type: image/png\nCache-Control: max-age=86400' }],
          },
          {
            title: 'A CDN edge near the user',
            caption: 'The product photo comes from a **CDN**, which keeps copies of files such as images, scripts and stylesheets on servers in many cities. `Age: 3150` says this copy has sat at the edge for about 52 minutes. [Content Delivery Networks](lesson:content-delivery-networks) covers this fully.',
            focus: ['browser', 'cdn'],
            activeEdges: ['e-b-c'],
            nodeState: { cdn: { tone: 'ok', badge: 'HIT' } },
            packets: [
              { path: ['browser', 'cdn'], label: 'GET /photo-7.jpg' },
              { path: ['cdn', 'browser'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Response from the edge', content: 'HTTP/1.1 200 OK\nContent-Type: image/jpeg\nCache-Control: public, max-age=86400\nAge: 3150' }],
          },
          {
            title: 'The reverse proxy',
            caption: 'A [reverse proxy](lesson:reverse-proxies-and-api-gateways) in front of your servers can cache whole responses. It suits pages and API responses that are the same for every user, such as a product catalog.',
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
            caption: 'Each app server can keep a small **in-process** cache in the running program’s own memory: a simple lookup table from keys to values, each with an expiry time. There’s no network hop, so it’s the fastest option. The catch: every server has its own copy, the copies can disagree, and they vanish when the process restarts.',
            focus: ['proxy', 'app'],
            activeEdges: ['e-p-a'],
            nodeState: { app: { badge: 'per server' } },
            inspect: [{ label: 'In-process cache on server 1', content: 'key            value              expires in\nfeature-flags  {"newCart":true}   25 s\ncountry-list   ["AR","AU",…]      58 min' }],
          },
          {
            title: 'A shared, distributed cache',
            caption: 'The price comes from a distributed cache such as **Redis** or **Memcached**, which runs on its own servers, shared by all app servers. Memcached is an older, simpler in-memory key-value cache. Each lookup costs a network round trip, well under a millisecond inside a data center. In return, every server sees the same entries, and they survive app restarts.',
            focus: ['app', 'redis'],
            activeEdges: ['e-a-r'],
            nodeState: { redis: { tone: 'ok', badge: 'HIT' } },
            packets: [
              { path: ['app', 'redis'], label: 'GET price:7' },
              { path: ['redis', 'app'], label: '1499', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Cache command', content: '> GET price:7\n"1499"' }],
          },
          {
            title: 'The database’s buffer pool',
            caption: 'Your cart is read from the database, and even the database caches. It stores tables and indexes on disk in fixed-size blocks called **pages**, 8 KB each in PostgreSQL by default, and keeps recently used pages in memory. PostgreSQL calls this *shared buffers*; MySQL’s InnoDB engine calls it the *buffer pool*. `shared hit=3` means all 3 pages this query needed were already in memory.',
            focus: ['app', 'db'],
            activeEdges: ['e-a-d'],
            nodeState: { db: { tone: 'ok', badge: 'from RAM' } },
            packets: [
              { path: ['app', 'db'], label: 'SELECT …' },
              { path: ['db', 'app'], label: 'cart rows', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'PostgreSQL query plan',
                content: 'EXPLAIN (ANALYZE, BUFFERS)\nSELECT * FROM cart_items WHERE user_id = 42;\n\nIndex Scan using cart_items_user_id_idx on cart_items ...\n  Buffers: shared hit=3',
              },
            ],
          },
          {
            title: 'The first fresh copy wins',
            caption: 'A request travels inward and stops at the first layer holding a fresh copy. This product list is in the proxy’s cache, so the app, Redis and the database do no work at all. The closer to the user the hit happens, the less work everything behind it does. The price: each layer is one more copy that can go stale.',
            focus: ['browser', 'cdn', 'proxy', 'app', 'redis', 'db'],
            activeEdges: ['e-b-c', 'e-c-p'],
            nodeState: { proxy: { tone: 'ok', badge: 'HIT' }, app: { note: 'not called' } },
            packets: [
              { path: ['browser', 'cdn', 'proxy'], label: 'GET /api/products/' },
              { path: ['proxy', 'cdn', 'browser'], label: '200 OK', tone: 'response', delay: 2 },
            ],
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
      text: 'Back in the kitchen, say you switch to a new, hotter chilli powder. The packet in the storeroom is new, but the dabba still holds the old powder until you refill it. A cached copy goes out of date the same way, the moment the original changes in the database.\n\nA **TTL** limits how long that can last. When it runs out, the key is gone, so the next read is a miss and fetches the current data. Here’s a key expiring in Redis.',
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
        '**Long TTL** (hours): a high hit ratio, but users can see old data for longer after it changes.',
        'To pick one, ask: **how stale can this data be before someone notices or something breaks?** A list of countries can live for a day. A stock price might live for a second.',
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'A TTL is a safety net, not the only tool. You can also remove a key the moment its data changes. [Cache Invalidation and Eviction](lesson:cache-invalidation-and-eviction) covers that, and what to do when the cache is full.\n\n**However a copy goes wrong, its TTL puts a limit on how long it stays wrong.**',
    },
    { kind: 'heading', text: 'What’s worth caching' },
    {
      kind: 'text',
      text: 'A cache adds a second copy of your data, and second copies can be wrong. So it pays off when the data has most of these properties:',
    },
    {
      kind: 'list',
      items: [
        '**Read far more often than it’s written.** A product page viewed 10,000 times per update is ideal. A value that changes on every request gains nothing.',
        '**Fine if slightly out of date.** A follower count that lags by 30 seconds is fine. The money in an account at the moment of payment is not.',
        '**Expensive to produce.** Slow queries, joins over many tables, calls to other services, rendered pages and computed recommendations all benefit.',
        '**Asked for again.** Popular items get many hits. Data that’s read once and never again just takes up space.',
      ],
    },
    {
      kind: 'think',
      question: 'Should a banking app cache Kabir’s account balance?',
      answer:
        'It depends on what the balance is for. On the **home screen**, a copy a few seconds old is usually fine, especially if it’s removed whenever a transaction posts. For **approving a payment**, the app must read the real balance from the database, inside a transaction. Acting on a stale number could let Kabir spend money he doesn’t have. The same data can be cacheable for one use and not for another.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'The cache is a copy, never the source of truth. It can be emptied at any moment: by a restart, a deploy, or the cache running short of memory and throwing entries out. So the app must still work without it, just more slowly.\n\nAlso watch out for a **cold cache**. Think of an empty dabba on your first morning in a new house: every pinch means a trip to the storeroom. Right after a restart, every request is a miss. The sudden load can overwhelm a database that normally sees only a tenth of the traffic. The opposite, a cache already full of popular entries, is called **warm**.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Facebook’s 2013 memcache paper describes this problem at scale. Sometimes a new cluster (group) of cache servers came online, or an existing one failed or went down for maintenance. Its empty caches then had very poor hit rates. Their fix, *Cold Cluster Warmup*, lets the cold cluster fetch data from a warm cluster’s caches instead of the databases. The paper reports that this brings a cold cluster back to full capacity in a few hours instead of a few days.',
    },
    { kind: 'heading', text: 'Try it: hits, misses and hit rate' },
    {
      kind: 'text',
      text: 'Here’s the same read path you just followed: an app server, a small cache and a database. A hit costs about 1 ms. A miss costs the 1 ms cache check plus about 50 ms for the database, so it counts as 51 ms in the average. Click a few users to request them. Then turn on **Realistic traffic**, where a few users are far more popular than the rest, as in real apps. Resize the cache and watch how the hit rate and the database reads change.\n\nThe cache has only a few slots, like the dabba’s few bowls. When every slot is full and a new user is requested, the cache must throw one entry out to make room. That’s called **eviction**. The **Eviction policy** control decides which entry goes. Leave it on **LRU** for now. LRU means least recently used: evict the entry that has gone longest without being read. [Cache Invalidation and Eviction](lesson:cache-invalidation-and-eviction) compares the policies.',
    },
    { kind: 'lab', lab: 'cache' },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'Everything so far used one pattern, cache-aside, and only for reads. Next, [Caching Strategies](lesson:caching-strategies) covers the other patterns, and what happens when data is **written**.',
    },
  ],
  takeaways: [
    'A **cache** keeps copies of often-read data in fast storage, usually memory, so most requests skip the slow source.',
    'A **hit** is answered from the cache. A **miss** goes to the database and usually leaves a copy for next time.',
    'Average latency ≈ hit ratio × hit time + miss ratio × miss time. Users feel the hit ratio; the database feels the **miss** ratio.',
    'Caches live at every layer: browser, CDN, reverse proxy, app memory, a shared cache like Redis, and the database’s own buffer pool.',
    'A **TTL** limits how stale a copy can get. Cache data that’s read often, can be slightly out of date, and is expensive to produce.',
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
