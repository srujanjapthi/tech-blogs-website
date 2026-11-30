import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Nodes shared by the diagrams in this lesson
// ---------------------------------------------------------------------------

const client: DiagramNode = {
  id: 'client',
  label: 'Browser',
  sublabel: 'the user',
  kind: 'browser',
  x: 54,
  y: 230,
  w: 104,
  info: 'Anyone who creates a short link or clicks one. Redirects come from everywhere: chat apps, emails, social posts, QR codes.',
};

const edgeCdn: DiagramNode = {
  id: 'edge',
  label: 'Edge / CDN',
  sublabel: 'optional',
  kind: 'cdn',
  x: 219,
  y: 90,
  info: 'A [CDN](lesson:content-delivery-networks) can cache redirect responses in locations close to users. Clicks it answers never reach the app servers, so analytics must then come from edge logs.',
};

const lb: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  sublabel: 'spreads traffic',
  kind: 'loadbalancer',
  x: 219,
  y: 230,
  w: 150,
  info: 'Spreads requests across the app servers and stops sending traffic to any server that fails its health checks ([load balancers](lesson:load-balancers)).',
};

const app: DiagramNode = {
  id: 'app',
  label: 'App servers',
  sublabel: 'stateless',
  kind: 'server',
  x: 400,
  y: 230,
  w: 140,
  info: 'Run the create and redirect logic. They keep no data between requests ([stateless services](lesson:stateless-services-and-sessions)), so any server can handle any request and we can add more as traffic grows.',
};

const keys: DiagramNode = {
  id: 'keys',
  label: 'ID ranges',
  sublabel: 'block allocator',
  kind: 'service',
  x: 400,
  y: 90,
  w: 146,
  info: 'A tiny service (or a single database row) that hands each app server a block of one million unused IDs. Servers then create codes locally, so the allocator is called once per million links.',
};

const cache: DiagramNode = {
  id: 'cache',
  label: 'Cache',
  sublabel: 'hot codes',
  kind: 'cache',
  x: 565,
  y: 120,
  info: 'An in-memory key-value cache holding `code → long URL` for popular links ([caching strategies](lesson:caching-strategies)). Most redirects are answered here without touching the database.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'URL database',
  sublabel: 'code → long URL',
  kind: 'database',
  x: 720,
  y: 230,
  w: 146,
  info: 'The source of truth for every mapping. Lookups are always by primary key (`code`), so it can be [sharded](lesson:sharding) by a hash of the code when it outgrows one machine.',
};

const stream: DiagramNode = {
  id: 'stream',
  label: 'Click stream',
  sublabel: 'queue / log',
  kind: 'queue',
  x: 400,
  y: 370,
  w: 140,
  info: 'A durable, partitioned log of click events ([event streaming](lesson:pub-sub-and-event-streaming)). It decouples redirects from analytics: if analytics is slow or down, redirects are not affected.',
};

const consumers: DiagramNode = {
  id: 'consumers',
  label: 'Analytics',
  sublabel: 'consumers',
  kind: 'worker',
  x: 568,
  y: 370,
  w: 116,
  info: 'Workers that read click events in batches and turn them into per-link counters (clicks per day, per country, per referrer).',
};

const stats: DiagramNode = {
  id: 'stats',
  label: 'Click stats',
  sublabel: 'aggregates',
  kind: 'database',
  x: 730,
  y: 370,
  info: 'A store built for counters and time-series queries. It serves the "how many clicks did my link get?" dashboard and is separate from the redirect path.',
};

const privateNet = { id: 'private', label: 'Private network', x: 310, y: 30, w: 488, h: 400 };

const edges: DiagramEdge[] = [
  { id: 'c-app', from: 'client', to: 'app', curve: -90 },
  { id: 'c-lb', from: 'client', to: 'lb' },
  { id: 'c-edge', from: 'client', to: 'edge' },
  { id: 'edge-lb', from: 'edge', to: 'lb' },
  { id: 'lb-app', from: 'lb', to: 'app' },
  { id: 'app-keys', from: 'app', to: 'keys' },
  { id: 'app-cache', from: 'app', to: 'cache' },
  { id: 'app-db', from: 'app', to: 'db' },
  { id: 'app-stream', from: 'app', to: 'stream' },
  { id: 'stream-consumers', from: 'stream', to: 'consumers' },
  { id: 'consumers-stats', from: 'consumers', to: 'stats' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'A URL shortener turns a long address like `https://shop.example.com/sale?utm_source=newsletter&utm_campaign=spring` into a short one like `https://short.example/13uxSUa`. When someone opens the short link, the service redirects them to the long one. Short links fit in a text message, look tidy in print and QR codes, and let the owner count clicks.\n\nIt looks trivial, which is exactly why it is the classic warm-up: the features fit in one sentence, so all the interesting work is in the qualities. Redirects must be fast and almost never fail, codes must be unique and short, and analytics must not slow anything down. We will follow the [nine-step framework](lesson:system-design-framework) from start to finish.',
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'What we will build. Everything not listed (link previews, QR generation, teams and billing) is out of scope.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', 'Create a short link for a long URL, optionally with a **custom alias** (`short.example/spring-sale`).'],
        ['Functional', 'Opening a short link **redirects** to the long URL.'],
        ['Functional', 'Links can have an optional **expiry** date; owners can disable a link.'],
        ['Functional', 'Owners see **click analytics**: clicks per day, country and referrer.'],
        ['Scale', '100 million new links per month; 100 redirects for every link created.'],
        ['Latency', 'Redirects add very little delay: aim for under 20 ms inside our servers at p99, meaning 99 of every 100 redirects ([percentiles](lesson:latency-and-throughput)).'],
        ['Availability', 'Redirects at 99.99% (a broken link breaks someone else’s page or campaign). Creating links can tolerate brief outages.'],
        ['Consistency', 'A link works as soon as it is created: the creator must be able to read their own write ([consistency models](lesson:consistency-models)). Analytics may lag by a minute.'],
        ['Durability', 'A mapping is never lost while the link is active.'],
        ['Security', 'Prevent abuse: spam, phishing and malware links, and mass enumeration of links.'],
      ],
    },
    {
      kind: 'think',
      question: 'Why do redirects get a stricter availability target than link creation?',
      answer:
        'Because they fail in different places. If creating a link fails, the creator sees an error and retries a minute later. If a redirect fails, every person who clicks a link in an email, a printed poster or a social post gets a broken page, and the link owner may never know. Short links are embedded in things you cannot update, so the read path deserves the most redundancy.',
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'The numbers below are assumptions chosen for this exercise, not facts about any real service. The arithmetic follows [back-of-the-envelope estimation](lesson:back-of-the-envelope).',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Assumptions first, then the arithmetic. All results are rounded.',
      code: `Assumptions
  New links          100 million per month
  Reads : writes     100 : 1
  Retention          5 years
  Size per link      ~500 bytes (URL, code, metadata, index overhead)
  Peak               3× the average

Writes   100M ÷ (30 days × 86,400 s) = 100M ÷ 2.59M s ≈ 40 per second
         peak ≈ 3 × 40 = 120 per second
Reads    100 × 40 = 4,000 per second, peak ≈ 12,000 per second
Links    100M × 12 months × 5 years = 6 billion
Storage  6B × 500 B = 3 TB, or about 9 TB with 3 replicas
Cache    assume the hottest 20M links get most clicks:
         20M × 500 B ≈ 10 GB of RAM
Egress   12,000 redirects/s × ~500 B ≈ 6 MB/s at peak`,
    },
    {
      kind: 'text',
      text: 'What the numbers tell us: **writes are trivial** for a single database. **Reads are the real load**, and they are simple key lookups that cache very well, because 10 GB of hot links fits in the memory of one cache node. Storage is moderate: a few machines, not a big-data problem. Bandwidth is negligible because a redirect response is tiny. So the design should be built around **fast, highly available reads**.',
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'text',
      text: 'Two endpoints carry almost all the traffic: one to create a link and one to follow it. The management endpoints (`GET /v1/urls/{code}/stats`, `PATCH` to edit, `DELETE` to disable) are ordinary authenticated REST calls ([APIs](lesson:apis-rest-graphql-grpc)).',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'Creating a link. The API key identifies the owner and is used for rate limiting.',
      code: `POST /v1/urls HTTP/1.1
Host: api.short.example
Authorization: Bearer <api-key>
Content-Type: application/json

{
  "longUrl": "https://shop.example.com/sale?utm_source=newsletter",
  "customAlias": null,
  "expiresAt": "2027-06-30T00:00:00Z"
}

HTTP/1.1 201 Created
Location: /v1/urls/13uxSUa
Content-Type: application/json

{
  "code": "13uxSUa",
  "shortUrl": "https://short.example/13uxSUa",
  "expiresAt": "2027-06-30T00:00:00Z"
}`,
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'Following a link. The browser sees the status code and immediately requests the URL in the Location header.',
      code: `GET /13uxSUa HTTP/1.1
Host: short.example

HTTP/1.1 302 Found
Location: https://shop.example.com/sale?utm_source=newsletter
Content-Length: 0`,
    },
    {
      kind: 'text',
      text: 'The most important API decision is the redirect status code. Both `301` and `302` send the browser to the `Location` URL, but they say different things about caching, and that changes what you can measure and control.',
    },
    {
      kind: 'table',
      columns: ['', '301 Moved Permanently', '302 Found'],
      rows: [
        ['Meaning', 'The resource has moved for good', 'The resource is temporarily at another address'],
        ['Caching', 'Cacheable by default: browsers may remember it, sometimes for a long time, and skip your server on later clicks', 'Not cached unless the response carries explicit caching headers'],
        ['Analytics', 'Repeat clicks from the same browser can be invisible to you', 'Every click reaches you (unless you choose to cache it)'],
        ['Editing or disabling a link', 'Browsers that cached the old redirect may keep using it', 'Takes effect on the next click'],
        ['Load on your servers', 'Lower', 'Higher'],
      ],
    },
    {
      kind: 'text',
      text: 'The difference comes from the HTTP standard, [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html) (June 2022). It calls `301` "heuristically cacheable". That means a cache may keep it and guess how long, even if the response says nothing. A `302` is only cached when the response says so.\n\nThis design returns **302** by default, because accurate analytics and the ability to disable a phishing link quickly are requirements. The extra load is what the cache is for. An owner who never needs to change a link and does not care about click counts could opt into `301`.',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: '`307 Temporary Redirect` and `308 Permanent Redirect` behave like `302` and `301` but guarantee the browser keeps the original method (a `POST` stays a `POST`). Short links are only ever opened with `GET`, so the difference does not matter here.',
    },
    { kind: 'heading', text: 'Generating short codes' },
    {
      kind: 'text',
      text: 'A code uses the 62 characters `0–9`, `a–z` and `A–Z` (this encoding is called **base62**). Every extra character multiplies the number of possible codes by 62. We need room for 6 billion links:',
    },
    {
      kind: 'code',
      language: 'text',
      code: `Length  Possible codes          Enough for 6 billion links?
5       62^5 ≈ 916 million      no
6       62^6 ≈ 56.8 billion     yes, about 9× headroom
7       62^7 ≈ 3.52 trillion    yes, about 590× headroom`,
    },
    {
      kind: 'text',
      text: 'Six characters would technically fit, but seven gives room to grow well past five years and, if codes are random, makes guessing hard: with 6 billion links in a space of 3.52 trillion, a random guess hits a real link about 1 time in 590. There are three common ways to produce the codes themselves.',
    },
    {
      kind: 'table',
      columns: ['Approach', 'How it works', 'Strengths', 'Costs'],
      rows: [
        [
          'Hash the URL',
          'Hash the long URL with a [hash function](lesson:consistent-hashing) such as SHA-256, which turns any input into a fixed-size fingerprint. Encode it in base62 and keep the first 7 characters. If a different URL already has that code, add a salt (a few extra characters, such as a counter) and hash again.',
          'No coordination between servers. The same URL can map to the same code.',
          'Every insert must check for a collision. Sharing a code between users also merges their analytics, so in practice you hash the URL together with the owner id.',
        ],
        [
          'Counter + base62',
          'Take the next number from a database sequence and encode it in base62.',
          'No collisions, ever. Simple.',
          'One sequence is a central bottleneck and a single point of failure. Consecutive numbers give guessable codes.',
        ],
        [
          'Pre-allocated ranges',
          'An [allocator](lesson:unique-id-generation) hands each app server a block of one million numbers. The server counts through its block locally and encodes each number.',
          'No collisions and no per-request coordination: the allocator is called once per million links.',
          'A crashed server loses the rest of its block (harmless with trillions of codes). Codes are still sequential within a block unless scrambled.',
        ],
      ],
    },
    {
      kind: 'text',
      text: 'This design uses **pre-allocated ranges**. To keep every code exactly seven characters, the counter starts at 62^6 = 56,800,235,584, the smallest seven-character number. Encoding is repeated division by 62:',
    },
    {
      kind: 'code',
      language: 'ts',
      caption: 'Base62 encoding. The alphabet order is a convention; what matters is that every server uses the same one.',
      code: `const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

function toBase62(id: bigint): string {
  if (id === 0n) return '0';
  let code = '';
  while (id > 0n) {
    code = ALPHABET[Number(id % 62n)] + code; // remainder picks the character
    id = id / 62n;                            // bigint division rounds down
  }
  return code;
}

toBase62(125n);            // "21"       (2 × 62 + 1 = 125)
toBase62(56_800_235_584n); // "1000000"  (62^6, the first 7-character code)
toBase62(60_000_000_042n); // "13uxSUa"`,
    },
    { kind: 'heading', text: 'Data model' },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Shown as SQL for clarity. The click counters live in a separate analytics store.',
      code: `CREATE TABLE urls (
  code        VARCHAR(32)  PRIMARY KEY,   -- 7 chars, or a custom alias
  long_url    TEXT         NOT NULL,
  owner_id    BIGINT,                     -- null for anonymous links
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ,                -- null = never expires
  disabled    BOOLEAN      NOT NULL DEFAULT false
);
CREATE INDEX urls_by_owner  ON urls (owner_id, created_at);  -- "my links"
CREATE INDEX urls_by_expiry ON urls (expires_at) WHERE expires_at IS NOT NULL;

-- analytics store
CREATE TABLE click_counts (
  code     VARCHAR(32),
  day      DATE,
  country  CHAR(2),
  clicks   BIGINT NOT NULL,
  PRIMARY KEY (code, day, country)
);`,
    },
    {
      kind: 'text',
      text: 'The redirect path is a single lookup by primary key, so almost any database works ([choosing a database](lesson:choosing-a-database)). A relational database is a fine start; a key-value store is a natural fit as the data grows. At about 9 TB including replicas, the data fits on a handful of machines. When it outgrows one primary, [shard](lesson:sharding) by a hash of `code`, ideally with [consistent hashing](lesson:consistent-hashing), so each lookup goes to exactly one shard.',
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'text',
      text: 'We start with the smallest design that works and add one component at a time. Each addition is justified by a requirement from the table above.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the URL shortener',
        width: 800,
        height: 440,
        nodes: [
          client,
          { ...edgeCdn, hidden: true },
          { ...lb, hidden: true },
          app,
          { ...keys, hidden: true },
          { ...cache, hidden: true },
          db,
          { ...stream, hidden: true },
          { ...consumers, hidden: true },
          { ...stats, hidden: true },
        ],
        edges,
        groups: [privateNet],
        steps: [
          {
            title: 'Start with the minimum',
            caption:
              'The browser talks to one app server, which stores each `code → long URL` mapping in one database. This already meets every functional requirement. Everything we add from here is driven by a non-functional one.',
            hide: ['c-lb'],
            focus: ['client', 'app', 'db'],
            activeEdges: ['c-app', 'app-db'],
          },
          {
            title: 'Add a load balancer and more servers',
            caption:
              'Peak traffic is about 12,000 redirects per second, and redirects must survive a server crash. App servers keep no state, so we run several behind a [load balancer](lesson:load-balancers) and add more as traffic grows.',
            show: ['lb', 'c-lb'],
            hide: ['c-app'],
            focus: ['lb', 'app'],
            activeEdges: ['c-lb', 'lb-app'],
            nodeState: { app: { badge: 'N servers' } },
          },
          {
            title: 'Add an ID allocator',
            caption:
              'Several servers now create codes at the same time, and two of them must never hand out the same one. Each server leases a block of one million IDs from a small allocator, then creates codes locally with no further coordination.',
            show: ['keys'],
            focus: ['app', 'keys'],
            activeEdges: ['app-keys'],
          },
          {
            title: 'Add a cache for hot codes',
            caption:
              'Reads outnumber writes 100 to 1, and a small set of popular links gets most of the clicks. A [cache](lesson:caching-fundamentals) in front of the database answers most redirects from memory, cutting both latency and database load.',
            show: ['cache'],
            focus: ['app', 'cache', 'db'],
            activeEdges: ['app-cache'],
          },
          {
            title: 'Add a click stream',
            caption:
              'Analytics must never slow down a redirect. The app server publishes a small click event to a durable [stream](lesson:pub-sub-and-event-streaming) and responds without waiting for anyone to process it.',
            show: ['stream'],
            focus: ['app', 'stream'],
            activeEdges: ['app-stream'],
          },
          {
            title: 'Add analytics consumers',
            caption:
              'Consumers read click events in batches and [update per-link counters](lesson:batch-and-stream-processing) in a store built for aggregates. Counts may lag by seconds, which the requirements allow, so this path is [eventually consistent](lesson:consistency-models): the numbers catch up shortly after the clicks.',
            show: ['consumers', 'stats'],
            focus: ['stream', 'consumers', 'stats'],
            activeEdges: ['stream-consumers', 'consumers-stats'],
          },
          {
            title: 'Optional: redirect at the edge',
            caption:
              'For lower global latency, a [CDN](lesson:content-delivery-networks) can cache redirect responses near users. Clicks it answers never reach our servers, so analytics must then come from edge logs. That extra complexity is why this piece is optional.',
            show: ['edge'],
            hide: ['c-lb'],
            focus: ['client', 'edge', 'lb'],
            activeEdges: ['c-edge', 'edge-lb'],
          },
          {
            title: 'The complete design',
            caption:
              'Every box traces back to a requirement: the load balancer and extra servers for availability, the allocator for unique codes, the cache for the 100:1 read ratio, the stream for analytics that never slow redirects. Next we walk through the two key flows.',
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow 1: creating a short link' },
    {
      kind: 'diagram',
      diagram: {
        title: 'POST /v1/urls',
        width: 800,
        height: 300,
        nodes: [client, lb, app, keys, db],
        edges: edges.filter((e) => ['c-lb', 'lb-app', 'app-keys', 'app-db'].includes(e.id)),
        groups: [{ ...privateNet, h: 260 }],
        steps: [
          {
            title: 'Earlier: the server leases a block of IDs',
            caption:
              'When an app server starts, or its current block runs low, it asks the allocator for the next block of one million IDs. The allocator is a single row, updated in one [transaction](lesson:transactions-and-acid). If servers 3 and 7 ask at the same moment, the database runs one update after the other. They can never get the same block.',
            focus: ['app', 'keys'],
            activeEdges: ['app-keys'],
            packets: [
              { path: ['app', 'keys'], label: 'lease 1M IDs' },
              { path: ['keys', 'app'], label: 'block granted', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Allocator (one row)',
                content: lines(
                  'UPDATE id_allocator',
                  'SET next_start = next_start + 1000000',
                  "WHERE name = 'urls'",
                  'RETURNING next_start - 1000000 AS block_start;',
                  '',
                  'block_start = 60,000,000,000',
                  'Server 7 now owns 60,000,000,000 – 60,000,999,999',
                ),
              },
            ],
          },
          {
            title: 'A create request arrives',
            caption: 'A user submits a long URL. The load balancer forwards the request to one of the app servers; here it is server 7.',
            focus: ['client', 'lb', 'app'],
            activeEdges: ['c-lb', 'lb-app'],
            packets: [{ path: ['client', 'lb', 'app'], label: 'POST /v1/urls' }],
            inspect: [
              {
                label: 'Request body',
                content: lines(
                  '{',
                  '  "longUrl": "https://shop.example.com/sale?utm=nl",',
                  '  "customAlias": null,',
                  '  "expiresAt": "2027-06-30T00:00:00Z"',
                  '}',
                ),
              },
            ],
          },
          {
            title: 'Validate before anything is stored',
            caption:
              'The server checks the request before spending an ID on it. Rejecting bad input here is much cheaper than cleaning it up later.',
            focus: ['app'],
            nodeState: { app: { tone: 'busy', badge: 'validating' } },
            inspect: [
              {
                label: 'Checks',
                content: lines(
                  'API key valid, under its rate limit       ok',
                  'Scheme is http or https                   ok',
                  'Length under 2,048 characters             ok',
                  'Not a short.example link (no loops)       ok',
                  'Destination not on a threat blocklist     ok',
                ),
              },
            ],
          },
          {
            title: 'Take the next ID and encode it',
            caption:
              'Server 7 takes the next number from its own block, with no network call, and encodes it in base62. Consecutive IDs give similar codes (`13uxSUa`, `13uxSUb`); the deep dives cover how to avoid that if guessability matters.',
            focus: ['app'],
            nodeState: { app: { tone: 'busy', badge: 'id 42 of block' } },
            inspect: [
              {
                label: 'Local, in memory',
                content: lines(
                  'next id   = 60,000,000,042',
                  'base62    = "13uxSUa"',
                  'short URL = https://short.example/13uxSUa',
                ),
              },
            ],
          },
          {
            title: 'Store the mapping',
            caption: 'The server inserts one row. The primary key on `code` guarantees uniqueness even if something else (such as a custom alias) already claimed this code.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            packets: [{ path: ['app', 'db'], label: 'INSERT' }],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'INSERT INTO urls (code, long_url, owner_id,',
                  '                  expires_at)',
                  "VALUES ('13uxSUa',",
                  "        'https://shop.example.com/sale?utm=nl',",
                  "        8812, '2027-06-30T00:00:00Z');",
                ),
              },
            ],
          },
          {
            title: 'The database confirms',
            caption: 'The row is committed (and replicated, depending on the database’s settings). From this moment the link resolves.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { db: { tone: 'ok', badge: 'committed' } },
            packets: [{ path: ['db', 'app'], label: 'INSERT 0 1', tone: 'data' }],
          },
          {
            title: 'Return the short link',
            caption: 'The server responds with `201 Created` and the short URL. The whole flow touched the database once; the allocator was not involved at all.',
            focus: ['client', 'lb', 'app'],
            activeEdges: ['c-lb', 'lb-app'],
            nodeState: { client: { tone: 'ok', badge: '201 Created' } },
            packets: [{ path: ['app', 'lb', 'client'], label: '201 + short URL', tone: 'response' }],
            inspect: [
              {
                label: 'HTTP response',
                content: lines(
                  'HTTP/1.1 201 Created',
                  'Location: /v1/urls/13uxSUa',
                  'Content-Type: application/json',
                  '',
                  '{ "code": "13uxSUa",',
                  '  "shortUrl": "https://short.example/13uxSUa" }',
                ),
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why not let the database’s auto-increment column produce the IDs and skip the allocator?',
      answer:
        'With one database, that works and is the simplest choice. The trouble starts when you [shard](lesson:sharding) or run several databases: each would hand out the same numbers, and a single global sequence becomes a dependency on every write. Ranges keep IDs unique across any number of servers and shards while touching the allocator only once per million links.',
    },
    { kind: 'heading', text: 'Key flow 2: following a short link' },
    {
      kind: 'text',
      text: 'This is the path that runs 4,000 to 12,000 times a second, so it has to be short. Step through a first click (cache miss), the analytics that follow, and then a second click (cache hit).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'GET /13uxSUa',
        width: 800,
        height: 440,
        nodes: [client, lb, app, cache, db, stream, consumers, stats],
        edges: edges.filter((e) => !['c-app', 'c-edge', 'edge-lb', 'app-keys'].includes(e.id)),
        groups: [privateNet],
        steps: [
          {
            title: 'Someone clicks the short link',
            caption: 'The browser sends a plain `GET` for the code. The load balancer forwards it to any app server.',
            focus: ['client', 'lb', 'app'],
            activeEdges: ['c-lb', 'lb-app'],
            packets: [{ path: ['client', 'lb', 'app'], label: 'GET /13uxSUa' }],
            inspect: [
              {
                label: 'HTTP request',
                content: lines(
                  'GET /13uxSUa HTTP/1.1',
                  'Host: short.example',
                  'Referer: https://social.example/',
                  'User-Agent: Mozilla/5.0 ...',
                ),
              },
            ],
          },
          {
            title: 'Check the cache',
            caption: 'The server asks the cache for the code first. This is a single in-memory lookup, typically well under a millisecond inside the data center.',
            focus: ['app', 'cache'],
            activeEdges: ['app-cache'],
            packets: [{ path: ['app', 'cache'], label: 'GET url:13uxSUa' }],
            inspect: [{ label: 'Cache command', content: 'GET url:13uxSUa' }],
          },
          {
            title: 'Cache miss',
            caption: 'Nobody has clicked this link recently, so the cache has no entry. The server must ask the database.',
            focus: ['app', 'cache'],
            activeEdges: ['app-cache'],
            nodeState: { cache: { tone: 'warn', badge: 'miss' } },
            packets: [{ path: ['cache', 'app'], label: '(nil)', tone: 'data' }],
          },
          {
            title: 'Look up the database',
            caption: 'One primary-key lookup. If the database is sharded, the code’s hash tells the server exactly which shard to ask.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            packets: [{ path: ['app', 'db'], label: 'SELECT …' }],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'SELECT long_url, expires_at, disabled',
                  'FROM urls',
                  "WHERE code = '13uxSUa';",
                ),
              },
            ],
          },
          {
            title: 'The row comes back',
            caption: 'The link exists, has not expired and is not disabled, so the redirect can go ahead.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { db: { tone: 'ok', badge: '1 row' } },
            packets: [{ path: ['db', 'app'], label: '1 row', tone: 'data' }],
            inspect: [
              {
                label: 'Row returned',
                content: lines(
                  'long_url   | https://shop.example.com/sale?utm=nl',
                  'expires_at | 2027-06-30 00:00:00+00',
                  'disabled   | false',
                ),
              },
            ],
          },
          {
            title: 'Fill the cache',
            caption:
              'The server stores the mapping in the cache so the next click skips the database. The entry gets a TTL (time to live) of one day, or the time left until the link expires if that is shorter. When the TTL runs out, the cache drops the entry ([caching](lesson:caching-fundamentals)), so it never serves an expired link.',
            focus: ['app', 'cache'],
            activeEdges: ['app-cache'],
            packets: [{ path: ['app', 'cache'], label: 'SET … EX 86400', tone: 'data' }],
            inspect: [
              {
                label: 'Cache command',
                content: lines(
                  'SET url:13uxSUa',
                  '    "https://shop.example.com/sale?utm=nl"',
                  '    EX 86400',
                ),
              },
            ],
          },
          {
            title: 'Redirect the browser',
            caption:
              'The server answers `302 Found` with the long URL in the `Location` header. The browser immediately requests that URL from the destination site, which is outside our system.',
            focus: ['client', 'lb', 'app'],
            activeEdges: ['c-lb', 'lb-app'],
            nodeState: { client: { tone: 'ok', badge: '302 Found' } },
            packets: [{ path: ['app', 'lb', 'client'], label: '302 Found', tone: 'response' }],
            inspect: [
              {
                label: 'HTTP response',
                content: lines(
                  'HTTP/1.1 302 Found',
                  'Location: https://shop.example.com/sale?utm=nl',
                  'Content-Length: 0',
                ),
              },
            ],
          },
          {
            title: 'Publish a click event',
            caption:
              'Without making the browser wait, the server publishes a click event to the stream. If the stream is slow or briefly unavailable, the server buffers or drops events; the redirect itself is never delayed.',
            focus: ['app', 'stream'],
            activeEdges: ['app-stream'],
            packets: [{ path: ['app', 'stream'], label: 'click event', tone: 'event' }],
            inspect: [
              {
                label: 'Click event',
                content: lines(
                  '{',
                  '  "code": "13uxSUa",',
                  '  "ts": "2026-11-29T09:41:07.312Z",',
                  '  "country": "DE",',
                  '  "referrer": "social.example",',
                  '  "device": "mobile"',
                  '}',
                ),
              },
            ],
          },
          {
            title: 'Consumers read a batch',
            caption:
              'Analytics consumers pull events from the stream in batches of thousands. Batching turns many tiny writes into a few larger ones. Delivery is at least once, so counters must tolerate the occasional duplicate ([idempotency](lesson:delivery-guarantees-and-idempotency)).',
            focus: ['stream', 'consumers'],
            activeEdges: ['stream-consumers'],
            packets: [{ path: ['stream', 'consumers'], label: 'batch of events', tone: 'event' }],
            nodeState: { consumers: { tone: 'busy', badge: '5,000 events' } },
          },
          {
            title: 'Counters are updated',
            caption: 'The consumer adds up the batch in memory and writes one increment per link, day and country as an **upsert**: insert the row if it is new, otherwise add to its count. If 37 of the batch’s clicks on `13uxSUa` came from Germany today, one statement adds 37. The owner’s dashboard reads these rows.',
            focus: ['consumers', 'stats'],
            activeEdges: ['consumers-stats'],
            packets: [{ path: ['consumers', 'stats'], label: 'upsert counts', tone: 'data' }],
            inspect: [
              {
                label: 'SQL (one row per group)',
                content: lines(
                  'INSERT INTO click_counts (code, day, country, clicks)',
                  "VALUES ('13uxSUa', '2026-11-29', 'DE', 37)",
                  'ON CONFLICT (code, day, country)',
                  'DO UPDATE SET clicks = click_counts.clicks',
                  '                     + EXCLUDED.clicks;',
                ),
              },
            ],
          },
          {
            title: 'A second click: cache hit',
            caption: 'Another person clicks the same link. Their request reaches an app server as before, and this time the cache has the entry.',
            focus: ['app', 'cache'],
            activeEdges: ['app-cache'],
            nodeState: { cache: { tone: 'ok', badge: 'hit' } },
            packets: [
              { path: ['app', 'cache'], label: 'GET url:13uxSUa' },
              { path: ['cache', 'app'], label: 'long URL', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Redirect without touching the database',
            caption:
              'The server responds `302` straight away and publishes its click event as before. For popular links almost every click looks like this, which is why the database only sees a small fraction of the 12,000 requests per second.',
            focus: ['client', 'lb', 'app'],
            activeEdges: ['c-lb', 'lb-app'],
            nodeState: { client: { tone: 'ok', badge: '302 Found' }, db: { note: 'not involved' } },
            packets: [{ path: ['app', 'lb', 'client'], label: '302 Found', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'An owner says that changing their link’s destination "doesn’t work" for some visitors. Their link was created with a 301. What is happening?',
      answer:
        'Browsers that already followed the link cached the `301` and now go straight to the old destination without contacting our servers. Those visitors will only see the new destination once their cached redirect expires or is cleared, and we cannot reach their browsers to force it. This is exactly why links that may be edited, disabled or measured should use `302`.',
    },
    { kind: 'heading', text: 'Deep dives' },
    {
      kind: 'text',
      text: '**Hot links.** A link in a viral post can draw 50,000 clicks per second. The cache protects the database, but every one of those requests asks for the same key, and one key lives on one cache node: a **hot key** ([hot keys](lesson:cache-invalidation-and-eviction)) that can saturate that node. Three standard fixes, often combined:',
    },
    {
      kind: 'list',
      items: [
        '**A small in-process cache** on each app server with a short TTL (for example 10–60 seconds). Hot codes are answered from the server’s own memory. The cost: an edit or disable takes up to one TTL to apply everywhere, unless you broadcast an invalidation.',
        '**Cache at the edge** by returning `Cache-Control: s-maxage=60` on the `302`. The `s-maxage` directive applies only to shared caches such as a CDN, so browsers still come back on each click while the CDN answers most of them. The cost: those clicks only appear in the CDN’s own request logs, which must be merged into analytics.',
        '**Request coalescing** on a cache miss: when many requests miss on the same key at once, only one goes to the database and the rest wait for its result. This prevents a stampede when a hot entry expires ([cache invalidation](lesson:cache-invalidation-and-eviction)).',
      ],
    },
    {
      kind: 'text',
      text: 'Use the lab below to see how hit ratio responds to cache size and access patterns. A skewed workload, where a few keys get most requests, is exactly what a URL shortener sees.',
    },
    { kind: 'lab', lab: 'cache' },
    {
      kind: 'text',
      text: '**Custom aliases.** A user asks for `short.example/spring-sale`. Validate the characters (letters, digits, hyphens) and length, and reject reserved words such as `api`, `admin` and `login` that the service needs for itself. Store aliases in the same `urls` table, so the primary key enforces uniqueness: the insert either succeeds or fails because the alias is taken. Because generated codes and aliases share one key space, a generated code could in theory collide with an existing seven-character alias. The insert would fail, and the server simply takes the next ID.\n\n**Expiration.** Every redirect checks `expires_at`, so a link stops working at exactly the right moment even if no cleanup has run. Expired links return `404 Not Found` (or `410 Gone`, which says the resource existed but was removed on purpose). Cache TTLs never exceed the remaining lifetime. A background job deletes expired rows in small batches, using the `expires_at` index, during quiet hours. Do not reuse expired codes for new links: the old code is still printed on posters and stored in emails, and reusing it would send those people somewhere the original owner never intended.\n\n**Abuse prevention.** Shorteners are attractive to spammers and phishers because a short link hides the destination.',
    },
    {
      kind: 'list',
      items: [
        '**Rate limit** link creation per API key and per IP address, for example with a token bucket ([rate limiting](lesson:rate-limiting)). Anonymous creation gets much tighter limits than authenticated accounts.',
        '**Check destinations** against threat-intelligence blocklists when a link is created, and **re-scan popular links** periodically, because a harmless page can turn malicious later. For example, Google’s [Safe Browsing](https://developers.google.com/safe-browsing) service lets applications check URLs against Google’s constantly updated lists of unsafe web resources such as phishing and malware sites.',
        '**Disable quickly.** Set `disabled = true`, delete the cache entry, and serve a warning page instead of the redirect. This is the operational reason for preferring `302`.',
        '**Prevent enumeration.** With sequential codes, someone who sees `13uxSUa` can try `13uxSUb` and find other people’s links. To stop that, scramble each ID with a secret key before encoding. The scramble maps every 7-character number to a different one, and only the key holder can undo it. Format-preserving encryption does exactly this. IDs 42 and 43 then give unrelated-looking codes.',
      ],
    },
    { kind: 'lab', lab: 'rate-limiter' },
    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'list',
      items: [
        '**Database reads.** The cache hit ratio is the metric that matters. Misses can go to [read replicas](lesson:database-replication), with one rule: if a replica has no row, ask the primary before answering `404`, because a link created a moment ago may not have replicated yet. Writes (about 40 per second) go to the primary.',
        '**Storage growth.** At billions of rows, shard by a hash of `code`. Lookups never need more than one shard, because nothing on the redirect path queries across links.',
        '**Global latency.** For users far from our region, replicate the mapping read-only to other regions and serve redirects locally ([multi-region](lesson:multi-region-architecture)). Replication lag means a link created seconds ago may not exist in a distant region yet, so a local miss should fall back to the home region before returning `404`.',
        '**Hot analytics partitions.** If the stream is partitioned by `code`, a viral link overloads one partition. App servers can pre-aggregate counts for a second or two and emit one event per code, or partition by a random key and merge later.',
        '**The allocator.** It is a single point of failure only in theory: it is called once per million links, and servers can lease their next block before the current one runs out, so a short allocator outage goes unnoticed.',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Redirect status', '`302`', '`301`', 'Accurate analytics and instant disable. Costs more traffic, which the cache absorbs.'],
        ['Code generation', 'Pre-allocated ID ranges', 'Random codes with a uniqueness check', 'No collisions and no per-request coordination. Codes are sequential unless scrambled.'],
        ['Analytics', 'Asynchronous click events', 'Increment a counter on every redirect', 'Redirects stay fast and keep working if analytics is down. Counts lag by seconds and may need deduplication.'],
        ['Storage', 'Key lookups, sharded by code', 'Relational queries across links', 'Fits the access pattern exactly. Ad-hoc questions go to the analytics store instead.'],
        ['Cache TTL', 'One day, with explicit delete on edit or disable', 'Short TTL only', 'High hit ratio. Every edit path must remember to delete the cache entry.'],
      ],
    },
  ],
  takeaways: [
    'A URL shortener is a read-heavy key lookup: about 40 writes and 4,000 reads per second on average under our assumptions, so design around fast, available reads.',
    'Seven base62 characters give 62^7 ≈ 3.5 trillion codes; pre-allocated ID ranges produce unique codes with no per-request coordination.',
    '`302` keeps every click visible and lets you edit or disable links; `301` lets browsers cache the redirect and skip your servers.',
    'A cache keyed by code serves most redirects; hot keys need local caches, edge caching or request coalescing.',
    'Analytics travel as asynchronous events through a stream, so redirects never wait for them.',
    'Expiry is checked on every read, cleanup runs in batches, and expired codes are never reused.',
  ],
  references: [
    {
      title: 'RFC 9110: HTTP Semantics',
      url: 'https://www.rfc-editor.org/rfc/rfc9110.html',
      source: 'IETF',
      note: 'Sections 15.4.2 and 15.4.3 define 301 and 302; section 15.1 lists which status codes are heuristically cacheable. Reference level.',
    },
    {
      title: 'Redirections in HTTP',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections',
      source: 'MDN Web Docs',
      note: 'A readable tour of permanent and temporary redirects and when to use each. Beginner.',
    },
    {
      title: 'Google Safe Browsing',
      url: 'https://developers.google.com/safe-browsing',
      source: 'Google for Developers',
      note: 'The kind of threat-list API a shortener checks destinations against. Intermediate.',
    },
  ],
  explainIt:
    'The service maps short codes to long URLs, and it is read-heavy: roughly 100 redirects per link created. Stateless app servers behind a load balancer create codes by encoding IDs from pre-allocated blocks in base62, and store each mapping in a database keyed by code, sharded by hash when it grows. Redirects check an in-memory cache first, fall back to the database on a miss, and return a 302 so every click reaches us and links can be disabled. Each click also emits an event to a stream that analytics consumers aggregate in batches, so analytics never slow the redirect. For hot links I add short-lived local caches or edge caching, and for abuse I rate-limit creation and check destinations against threat lists.',
});
