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
  info: 'Anyone who creates a short link or taps one. Clicks come from everywhere: WhatsApp messages, emails, social posts, QR codes on flyers.',
};

const edgeCdn: DiagramNode = {
  id: 'edge',
  label: 'Edge / CDN',
  sublabel: 'optional',
  kind: 'cdn',
  x: 219,
  y: 90,
  info: 'A [CDN](lesson:content-delivery-networks) can cache redirect responses in locations close to users. Clicks it answers never reach the app servers, so click counts must then come from edge logs.',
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
  info: 'Run the create and redirect logic. They keep no data between requests ([stateless services](lesson:stateless-services-and-sessions)), so any server can handle any request, and we add more as traffic grows.',
};

const keys: DiagramNode = {
  id: 'keys',
  label: 'ID blocks',
  sublabel: 'block allocator',
  kind: 'service',
  x: 400,
  y: 90,
  w: 146,
  info: 'A tiny service (or a single database row) that hands each app server a block of one million unused IDs, like a separate roll of token slips for each clinic counter. Servers then create codes locally, so the allocator is called once per million links.',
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
  info: 'The register: the source of truth for every mapping. Lookups are always by primary key (`code`), so it can be [sharded](lesson:sharding) by a hash of the code when it outgrows one machine.',
};

const stream: DiagramNode = {
  id: 'stream',
  label: 'Click stream',
  sublabel: 'queue / log',
  kind: 'queue',
  x: 400,
  y: 370,
  w: 140,
  info: 'A durable, partitioned log of click events ([event streaming](lesson:pub-sub-and-event-streaming)). It keeps redirects and analytics apart: if analytics is slow or down, redirects carry on.',
};

const consumers: DiagramNode = {
  id: 'consumers',
  label: 'Analytics',
  sublabel: 'consumers',
  kind: 'worker',
  x: 568,
  y: 370,
  w: 116,
  info: 'Workers that read click events in batches and turn them into per-link counters: clicks per day, per country, per referrer.',
};

const stats: DiagramNode = {
  id: 'stats',
  label: 'Click stats',
  sublabel: 'aggregates',
  kind: 'database',
  x: 730,
  y: 370,
  info: 'A store built for counters and time-series queries. It answers "how many clicks did my link get?" and stays off the redirect path.',
};

const scanner: DiagramNode = {
  id: 'scanner',
  label: 'Link scanner',
  sublabel: 're-checks links',
  kind: 'worker',
  x: 565,
  y: 370,
  w: 146,
  info: 'A background job that re-checks popular links against threat-intelligence lists, because a page that was harmless when the link was created can turn malicious later.',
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
      text: 'Rohan runs an electronics shop, and his Diwali sale starts on Friday. He’s about to email the sale page to his customers and print the same link on flyers for the counter. The link is `https://shop.example.com/sale?utm_source=newsletter&utm_campaign=diwali`. Nobody is going to type that from a flyer. So he pastes it into a URL shortener and gets back `https://short.example/13uxSUa`. It fits on a flyer, in a QR code and in a WhatsApp message, and the shortener counts every click.\n\nWhen someone opens the short link, the service sends their browser on to the long one. That hop is called a **redirect**. Here’s the catch: once the flyers are printed, that short link has to keep working for years. If it breaks, every flyer points nowhere, and Rohan may never find out.\n\nThat’s why a URL shortener is the classic warm-up. The features fit in one sentence, so all the interesting work is in the qualities. Redirects must be fast and almost never fail, codes must be unique and short, and counting clicks must not slow anything down. We’ll follow the [nine-step framework](lesson:system-design-framework) from start to finish.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The token at a busy clinic',
      text: 'At a busy clinic, the receptionist writes your full name, age, phone number and address in the register. Then she hands you a small slip: token 47. From then on, nobody needs your details. When the doctor is ready, the assistant calls "47", checks the register, and sends you in.\n\nOn a busy morning the clinic opens a second counter. It gets its own roll of slips, 501 to 1,000, so two patients never hold the same number, and the two counters never need to check with each other.',
    },
    {
      kind: 'table',
      caption: 'Every part of the clinic token has a partner in the design.',
      columns: ['At the clinic', 'In the URL shortener'],
      rows: [
        ['Your full name and address', 'The long URL'],
        ['Token 47', 'The short code `13uxSUa`'],
        ['The receptionist’s register', 'The URL database: `code → long URL`'],
        ['Calling "47" and checking the register', 'A redirect: look up the code, send the browser on'],
        ['Each counter’s own roll of slips', 'Each app server’s own block of IDs'],
      ],
    },
    {
      kind: 'text',
      text: '**The code is the token, the database is the register, and a redirect is calling out the number.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Short code', meaning: 'The few characters at the end of a short link, like `13uxSUa`. The service looks it up to find the long URL.' },
        { term: 'Redirect', meaning: 'A reply that tells the browser to go to a different address, given in the `Location` header.' },
        { term: '301 and 302', meaning: 'Two redirect status codes. A `301` says the move is permanent, so browsers may cache it and skip the service next time. A `302` sends every tap back to the service, which keeps click counts right and lets a link be disabled.' },
        { term: 'Base62', meaning: 'Writing a number with 62 characters: the digits and the lowercase and uppercase letters. It turns a large ID into a short code.' },
        { term: 'ID block', meaning: 'A range of IDs a server reserves from a shared counter in one go, so it can hand out unique IDs without asking for each one.' },
        { term: 'Custom alias', meaning: 'A short code the user chooses instead of a generated one, like `short.example/diwali-sale`.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'What we’ll build. Everything not listed (link previews, QR generation, teams and billing) is out of scope.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', 'Create a short link for a long URL, optionally with a **custom alias** (`short.example/diwali-sale`).'],
        ['Functional', 'Opening a short link **redirects** to the long URL.'],
        ['Functional', 'Links can have an optional **expiry** date; owners can disable a link.'],
        ['Functional', 'Owners see **click analytics**: clicks per day, country and referrer.'],
        ['Scale', '100 million new links per month; 100 redirects for every link created.'],
        ['Latency', 'Redirects add very little delay: aim for under 20 ms inside our servers at p99, meaning 99 of every 100 redirects ([percentiles](lesson:latency-and-throughput)).'],
        ['Availability', 'Redirects at 99.99% (a broken link breaks someone else’s page or campaign). Creating links can tolerate brief outages.'],
        ['Consistency', 'A link works as soon as it’s created: the creator must see their own write, a guarantee called **read-your-writes** ([consistency models](lesson:consistency-models)). Analytics may lag by a minute.'],
        ['Durability', 'A mapping is never lost while the link is active.'],
        ['Security', 'Prevent abuse: spam, phishing and malware links, and mass enumeration of links.'],
      ],
    },
    {
      kind: 'think',
      question: 'Why do redirects get a stricter availability target than link creation?',
      answer:
        'Because they fail in different places. If creating a link fails, Rohan sees an error and tries again a minute later. If a redirect fails, everyone who taps the link in an email, on a flyer or in a social post gets a broken page, and Rohan may never know. Short links get printed on things you can’t update, so the read path deserves the most redundancy.',
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'These numbers are assumptions for this exercise, not facts about any real service. The arithmetic follows [back-of-the-envelope estimation](lesson:back-of-the-envelope).',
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
      text: 'What do the numbers tell us? **Writes are trivial**: 40 a second is nothing for one database. **Reads are the real load**, and they’re simple key lookups that cache very well, because 10 GB of hot links fits in the memory of one cache node. Storage is moderate: a few machines, not a big-data problem. Bandwidth hardly matters, because a redirect response is tiny.\n\n**So build the whole design around one thing: fast, always-available reads.**',
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'text',
      text: 'Two endpoints carry almost all the traffic: one creates a link, one follows it. The management endpoints (`GET /v1/urls/{code}/stats`, `PATCH` to edit, `DELETE` to disable) are ordinary authenticated REST calls ([APIs](lesson:apis-rest-graphql-grpc)).',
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
      text: 'The most important API decision hides in that last response: the status code. Both `301` and `302` send the browser to the `Location` URL. But they say different things about caching, and that changes what you can measure and control.',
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
      text: 'The difference comes from the HTTP standard, [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html) (June 2022). It calls `301` "heuristically cacheable". That means a cache may keep it and guess how long, even if the response says nothing. A `302` is only cached when the response says so.\n\nThis design returns **302** by default. Accurate click counts and disabling a phishing link quickly are both requirements, and a cached `301` would get in the way of both. The extra load is what the cache is for. An owner who never changes a link and doesn’t care about clicks could opt into `301`.\n\n**A 301 hands the redirect to the browser for good. A 302 keeps it in your hands.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: '`307 Temporary Redirect` and `308 Permanent Redirect` behave like `302` and `301` but guarantee the browser keeps the original method (a `POST` stays a `POST`). Short links are only ever opened with `GET`, so the difference doesn’t matter here.',
    },
    { kind: 'heading', text: 'Generating short codes' },
    {
      kind: 'text',
      text: 'A code uses the 62 characters `0–9`, `a–z` and `A–Z`. This encoding is called **base62**. Each extra character multiplies the number of possible codes by 62. We need room for 6 billion links:',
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
      text: 'Six characters would just fit, but seven gives room to grow well past five years. If codes are random, seven also makes guessing hard: with 6 billion links in a space of 3.52 trillion, a random guess hits a real link about 1 time in 590.\n\nSo how do the servers actually produce codes? There are three common ways.',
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
          'ID blocks (pre-allocated ranges)',
          'A small [allocator](lesson:unique-id-generation) hands each app server a block of one million numbers. The server counts through its block in memory and encodes each number.',
          'No collisions and no per-request coordination: the allocator is called once per million links.',
          'A crashed server loses the rest of its block (harmless with trillions of codes). Codes are still sequential within a block unless scrambled.',
        ],
      ],
    },
    {
      kind: 'text',
      text: 'This design uses **ID blocks**: each server is a clinic counter with its own roll of slips. To keep every code exactly seven characters, the counter starts at 62^6 = 56,800,235,584, the smallest seven-character number. Encoding is repeated division by 62:',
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
    {
      kind: 'text',
      text: 'Each pass divides by 62 and uses the remainder to pick one character, so the code grows from right to left. For 125, the remainder is 1 and the quotient is 2, which gives `21`. The ID 60,000,000,042 comes out as `13uxSUa`, the code on Rohan’s flyer.',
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
      text: 'A redirect is a single lookup by primary key, so almost any database works ([choosing a database](lesson:choosing-a-database)). A relational database is a fine start, and a key-value store is a natural fit as the data grows. At about 9 TB including replicas, the data fits on a handful of machines. When it outgrows one primary, [shard](lesson:sharding) by a hash of `code`, ideally with [consistent hashing](lesson:consistent-hashing), so each lookup goes to exactly one shard.',
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'text',
      text: 'We start with the smallest design that works and add one box at a time. Each box has to point at a requirement from the table above.',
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
              'Counting clicks must never slow down a redirect. The app server publishes a small click event to a durable [stream](lesson:pub-sub-and-event-streaming) and responds without waiting for anyone to process it.',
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
              'For lower latency around the world, a [CDN](lesson:content-delivery-networks) can cache redirect responses near users. Clicks it answers never reach our servers, so click counts must then come from edge logs. That extra work is why this piece is optional.',
            show: ['edge'],
            hide: ['c-lb'],
            focus: ['client', 'edge', 'lb'],
            activeEdges: ['c-edge', 'edge-lb'],
          },
          {
            title: 'The complete design',
            caption:
              'Every box traces back to a requirement: the load balancer and extra servers for availability, the allocator for unique codes, the cache for the 100:1 read ratio, the stream for analytics that never slow redirects. Next, the two key flows.',
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow: creating a short link' },
    {
      kind: 'text',
      text: 'Let’s follow Rohan’s sale link from his browser into the database.',
    },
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
              'When an app server starts, or its current block runs low, it asks the allocator for the next block of one million IDs. The allocator is a single row, updated in one [transaction](lesson:transactions-and-acid). If servers 3 and 7 ask at the same moment, the database runs one update after the other, so they can never get the same block.',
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
                  'UPDATE id_blocks',
                  'SET next_start = next_start + 1000000',
                  "WHERE name = 'urls'",
                  'RETURNING next_start - 1000000 AS first_id;',
                  '',
                  'first_id = 60,000,000,000',
                  'Server 7 now owns 60,000,000,000 – 60,000,999,999',
                ),
              },
            ],
          },
          {
            title: 'A create request arrives',
            caption: 'Rohan submits his sale link. The load balancer forwards the request to one of the app servers: here, server 7.',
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
              'The server checks the request before spending an ID on it. Rejecting bad input now is far cheaper than cleaning it up later.',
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
              'Server 7 takes the next number from its own block, with no network call, and encodes it in base62. Consecutive IDs give similar codes (`13uxSUa`, `13uxSUb`). The deep dives show how to hide that when guessing matters.',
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
            caption: 'The server inserts one row. The primary key on `code` guarantees uniqueness, even if something else (such as a custom alias) already claimed this code.',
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
            caption: 'The row is committed (and replicated, depending on the database’s settings). From this moment, the link works.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { db: { tone: 'ok', badge: 'committed' } },
            packets: [{ path: ['db', 'app'], label: 'INSERT 0 1', tone: 'data' }],
          },
          {
            title: 'Return the short link',
            caption: 'The server answers `201 Created` with the short URL, ready for Rohan’s flyer. The whole flow touched the database once, and the allocator not at all.',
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
        'With one database, that works, and it’s the simplest choice. The trouble starts when you [shard](lesson:sharding) or run several databases: each one hands out the same numbers, and a single global sequence becomes a dependency on every write ([Unique ID Generation](lesson:unique-id-generation)). ID blocks keep IDs unique across any number of servers and shards, while touching the allocator only once per million links.',
    },
    { kind: 'heading', text: 'Key flow: following a short link' },
    {
      kind: 'text',
      text: 'This path runs 4,000 to 12,000 times a second, so it has to be short. Here’s a first tap (a cache miss), the click counting that follows, and then a second tap (a cache hit).',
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
            title: 'Someone taps the short link',
            caption: 'Rohan has also shared the link on social media, and someone taps it there. The browser sends a plain `GET` for the code, and the load balancer forwards it to any app server.',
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
            caption: 'The server asks the cache for the code first. It’s a single in-memory lookup, typically well under a millisecond inside the data center.',
            focus: ['app', 'cache'],
            activeEdges: ['app-cache'],
            packets: [{ path: ['app', 'cache'], label: 'GET url:13uxSUa' }],
            inspect: [{ label: 'Cache command', content: 'GET url:13uxSUa' }],
          },
          {
            title: 'Cache miss',
            caption: 'Nobody has tapped this link recently, so the cache has no entry. The server must ask the database.',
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
            caption: 'The link exists, hasn’t expired and isn’t disabled, so the redirect can go ahead.',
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
              'The server stores the mapping in the cache, so the next tap skips the database. The server fills the cache itself, which is **cache-aside** ([caching strategies](lesson:caching-strategies)). The TTL (time to live) is one day, or the time left until the link expires if that’s shorter, so the cache never serves an expired link.',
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
              'The server answers `302 Found` with the long URL in the `Location` header. The browser immediately requests that URL from Rohan’s shop site, which is outside our system.',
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
              'Without making the browser wait, the server publishes a click event to the stream. If the stream is slow or briefly down, the server buffers or drops events. The redirect itself is never delayed.',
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
              'Analytics consumers pull events from the stream in batches of thousands. Batching turns many tiny writes into a few larger ones. Delivery is at least once, so counters must cope with the occasional duplicate ([idempotency](lesson:delivery-guarantees-and-idempotency)).',
            focus: ['stream', 'consumers'],
            activeEdges: ['stream-consumers'],
            packets: [{ path: ['stream', 'consumers'], label: 'batch of events', tone: 'event' }],
            nodeState: { consumers: { tone: 'busy', badge: '5,000 events' } },
          },
          {
            title: 'Counters are updated',
            caption: 'The consumer adds up the batch in memory and writes one increment per link, day and country as an **upsert**: insert the row if it’s new, otherwise add to its count. If 37 of the batch’s clicks on `13uxSUa` came from Germany today, one statement adds 37. Rohan’s dashboard reads these rows.',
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
            title: 'A second tap',
            caption: 'A few minutes later, another person taps the same link. Their request reaches an app server the same way, possibly a different server this time.',
            focus: ['client', 'lb', 'app'],
            activeEdges: ['c-lb', 'lb-app'],
            packets: [{ path: ['client', 'lb', 'app'], label: 'GET /13uxSUa' }],
          },
          {
            title: 'Cache hit',
            caption: 'The server checks the cache first, as always. This time the entry is there, filled by the first tap, so the answer comes back from memory.',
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
              'The server answers `302` straight away and publishes its click event as before. For popular links almost every click looks like this, which is why the database sees only a small fraction of the 12,000 requests per second.',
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
      question: 'An owner says that changing their link’s destination "doesn’t work" for some visitors. Their link was created with a 301. What’s happening?',
      answer:
        'Browsers that already followed the link cached the `301`, and now go straight to the old destination without asking our servers. Those visitors only see the new destination once their cached redirect expires or is cleared, and we can’t reach their browsers to force it. That’s exactly why links that may be edited, disabled or measured should use `302`.',
    },
    { kind: 'heading', text: 'Deep dives' },
    {
      kind: 'text',
      text: '**Hot links.** A link in a viral post can draw 50,000 clicks per second. The cache protects the database, but every one of those requests asks for the same key, and one key lives on one cache node. That’s a **hot key** ([hot keys](lesson:cache-invalidation-and-eviction)), and it can overload its node. Three standard fixes, often combined:',
    },
    {
      kind: 'list',
      items: [
        '**A small in-process cache** on each app server with a short TTL (for example 10–60 seconds). Hot codes are answered from the server’s own memory. The cost: an edit or disable takes up to one TTL to apply everywhere, unless you broadcast an invalidation.',
        '**Cache at the edge** by returning `Cache-Control: s-maxage=60` on the `302`. The `s-maxage` directive applies only to shared caches such as a CDN, so browsers still come back on each click while the CDN answers most of them. The cost: those clicks only appear in the CDN’s own request logs, which must be merged into analytics.',
        '**Request coalescing** (single-flight) on a cache miss: inside each server, many requests for the same missing key share one database load. The first does the work and the rest wait for its result. With 50 servers, a hot entry that expires costs at most 50 loads instead of thousands ([cache invalidation](lesson:cache-invalidation-and-eviction)).',
      ],
    },
    {
      kind: 'text',
      text: 'The lab below caches user records rather than short codes, but it works the same way: the app checks the cache, and on a miss reads the database and stores a copy. Turn on **Realistic traffic**, where a few keys get most of the requests, the way a few viral links do. Try to reach a 60% hit rate, then shrink the cache to 2 slots and see what happens.',
    },
    { kind: 'lab', lab: 'cache' },
    {
      kind: 'text',
      text: '**Custom aliases.** Rohan wants `short.example/diwali-sale` instead of a random code. Validate the characters (letters, digits, hyphens) and the length, and reject reserved words such as `api`, `admin` and `login` that the service needs for itself. Store aliases in the same `urls` table, so the primary key enforces uniqueness: the insert either succeeds or fails because the alias is taken.\n\nGenerated codes and aliases share one key space, so a generated code could in theory collide with an existing seven-character alias. The insert would fail, and the server simply takes the next ID.\n\n**Expiration.** Every redirect checks `expires_at`, so a link stops working at exactly the right moment, even if no cleanup has run. Expired links return `404 Not Found`, or `410 Gone`, which says the resource existed but was removed on purpose. Cache TTLs never exceed the remaining lifetime. A background job deletes expired rows in small batches during quiet hours, using the `expires_at` index.\n\nNever reuse an expired code for a new link. This is where the clinic token stops fitting. A clinic can start again at token 1 every morning, because yesterday’s slips are in the bin. A short code is still printed on flyers and saved in old emails, and reusing it would send those people somewhere the original owner never intended.\n\n**Abuse prevention.** Spammers and phishers love shorteners, because a short link hides where it really goes.',
    },
    {
      kind: 'list',
      items: [
        '**Rate limit** link creation per API key and per IP address, for example with a token bucket ([rate limiting](lesson:rate-limiting)). Anonymous creation gets much tighter limits than authenticated accounts.',
        '**Check destinations** against threat-intelligence blocklists when a link is created, and **re-scan popular links** regularly, because a harmless page can turn malicious later. For example, Google’s [Safe Browsing](https://developers.google.com/safe-browsing) service lets applications check URLs against Google’s constantly updated lists of unsafe web resources such as phishing and malware sites.',
        '**Disable quickly.** Set `disabled = true`, delete the cache entry, and serve a warning page instead of the redirect. This is the operational reason for preferring `302`.',
        '**Prevent enumeration.** With sequential codes, someone who sees `13uxSUa` can try `13uxSUb` and find other people’s links. To stop that, scramble each ID with a secret key before encoding. The scramble maps every 7-character number to a different one, and only the key holder can undo it. Format-preserving encryption does exactly this. IDs 42 and 43 then give unrelated-looking codes.',
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Disabling a link that turned malicious',
        width: 800,
        height: 440,
        nodes: [client, lb, app, cache, db, scanner],
        edges: [
          ...edges.filter((e) => ['c-lb', 'lb-app', 'app-cache', 'app-db'].includes(e.id)),
          { id: 'scan-db', from: 'scanner', to: 'db' },
          { id: 'scan-cache', from: 'scanner', to: 'cache' },
        ],
        groups: [privateNet],
        steps: [
          {
            title: 'A popular link turns bad',
            caption:
              'A background scanner re-checks popular links against threat-intelligence lists. Last week the page behind `4kPq2Zr` was a harmless form. Today it imitates a bank’s login page, so the link must stop working now.',
            focus: ['scanner'],
            nodeState: { scanner: { tone: 'warn', badge: 'phishing' } },
            inspect: [
              {
                label: 'Re-scan result',
                content: lines(
                  'code       4kPq2Zr',
                  'long_url   https://login-verify.example/bank',
                  'clicks     about 900 in the last hour',
                  'verdict    phishing (threat list match)',
                ),
              },
            ],
          },
          {
            title: 'Mark it disabled',
            caption: 'The scanner sets `disabled = true` on the row. The database is the source of truth, so from now on every lookup that reaches it sees the link as disabled.',
            focus: ['scanner', 'db'],
            activeEdges: ['scan-db'],
            packets: [
              { path: ['scanner', 'db'], label: 'UPDATE …' },
              { path: ['db', 'scanner'], label: 'UPDATE 1', tone: 'data', delay: 1 },
            ],
            nodeState: { db: { tone: 'ok', badge: 'disabled' } },
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'UPDATE urls',
                  'SET disabled = true',
                  "WHERE code = '4kPq2Zr';",
                ),
              },
            ],
          },
          {
            title: 'Delete the cache entry',
            caption:
              'The link is popular, so its mapping sits in the cache with hours of its TTL left. Waiting for it to expire would send hundreds more people to the fake page. Deleting it sends the next click to the database.',
            focus: ['scanner', 'cache'],
            activeEdges: ['scan-cache'],
            packets: [{ path: ['scanner', 'cache'], label: 'DEL url:4kPq2Zr', tone: 'data' }],
            nodeState: { cache: { tone: 'ok', badge: 'entry deleted' } },
            inspect: [{ label: 'Cache command', content: 'DEL url:4kPq2Zr' }],
          },
          {
            title: 'Someone taps the link',
            caption: 'A minute later, someone taps `short.example/4kPq2Zr` in an old WhatsApp forward. The request arrives like any other.',
            focus: ['client', 'lb', 'app'],
            activeEdges: ['c-lb', 'lb-app'],
            packets: [{ path: ['client', 'lb', 'app'], label: 'GET /4kPq2Zr' }],
          },
          {
            title: 'Cache miss',
            caption: 'The entry was deleted, so the cache has nothing for this code.',
            focus: ['app', 'cache'],
            activeEdges: ['app-cache'],
            packets: [
              { path: ['app', 'cache'], label: 'GET url:4kPq2Zr' },
              { path: ['cache', 'app'], label: '(nil)', tone: 'data', delay: 1 },
            ],
            nodeState: { cache: { tone: 'warn', badge: 'miss' } },
          },
          {
            title: 'The row says disabled',
            caption: 'The same primary-key lookup as any redirect. The row exists, but `disabled` is true, so there will be no redirect.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            packets: [
              { path: ['app', 'db'], label: 'SELECT …' },
              { path: ['db', 'app'], label: 'disabled: true', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Row returned',
                content: lines(
                  'long_url   | https://login-verify.example/bank',
                  'expires_at | null',
                  'disabled   | true',
                ),
              },
            ],
          },
          {
            title: 'A warning instead of a redirect',
            caption:
              'The server answers `410 Gone` with a short warning page, and the visitor never reaches the fake login. The change worked on the very next click, because with a `302` every click comes back to us. A `301` cached in browsers would have kept sending people to the phishing page.',
            focus: ['client', 'lb', 'app'],
            activeEdges: ['c-lb', 'lb-app'],
            packets: [{ path: ['app', 'lb', 'client'], label: '410 + warning', tone: 'error' }],
            nodeState: { client: { tone: 'warn', badge: '410 Gone' } },
            inspect: [
              {
                label: 'HTTP response',
                content: lines(
                  'HTTP/1.1 410 Gone',
                  'Content-Type: text/html; charset=utf-8',
                  '',
                  '<h1>This link has been disabled</h1>',
                  '<p>It was reported as unsafe.</p>',
                ),
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here’s a token bucket to play with. Press **Burst ×10** to act like a script creating ten links at once. The bucket lets the first few through, then answers `429 Too Many Requests` until tokens refill.',
    },
    { kind: 'lab', lab: 'rate-limiter' },
    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'list',
      items: [
        '**Database reads.** The cache hit ratio is the number to watch. Misses can go to [read replicas](lesson:database-replication), with one rule: if a replica has no row, ask the primary before answering `404`, because a link created a moment ago may not have replicated yet. Writes (about 40 per second) go to the primary.',
        '**Storage growth.** At billions of rows, shard by a hash of `code`. A lookup never needs more than one shard, because nothing on the redirect path queries across links.',
        '**Global latency.** For users far from our region, copy the mappings read-only to other regions and serve redirects locally ([multi-region](lesson:multi-region-architecture)). Replication lag means a link created seconds ago may not exist in a distant region yet, so a local miss should fall back to the home region before returning `404`.',
        '**Hot analytics partitions.** If the stream is partitioned by `code`, a viral link overloads one partition. App servers can pre-aggregate counts for a second or two and emit one event per code, or partition by a random key and merge later.',
        '**The allocator.** It’s a single point of failure only in theory. It’s called once per million links, and servers can lease their next block before the current one runs out, so a short allocator outage goes unnoticed.',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Redirect status', '`302`', '`301`', 'Accurate analytics and instant disable. Costs more traffic, which the cache absorbs.'],
        ['Code generation', 'ID blocks (pre-allocated ranges)', 'Random codes with a uniqueness check', 'No collisions and no per-request coordination. Codes are sequential unless scrambled.'],
        ['Analytics', 'Asynchronous click events', 'Increment a counter on every redirect', 'Redirects stay fast and keep working if analytics is down. Counts lag by seconds and may need deduplication.'],
        ['Storage', 'Key lookups, sharded by code', 'Relational queries across links', 'Fits the access pattern exactly. Ad-hoc questions go to the analytics store instead.'],
        ['Cache TTL', 'One day, with explicit delete on edit or disable', 'Short TTL only', 'High hit ratio. Every edit path must remember to delete the cache entry.'],
      ],
    },
  ],
  takeaways: [
    'A URL shortener is a read-heavy key lookup: about 40 writes and 4,000 reads per second on average under our assumptions. Build it around fast, always-available reads.',
    'The code is the token and the database is the register. Seven base62 characters give 62^7 ≈ 3.5 trillion codes, and ID blocks produce unique codes with no per-request coordination.',
    '`302` keeps every click visible and lets you edit or disable links; `301` lets browsers cache the redirect and skip your servers.',
    'A cache keyed by code serves most redirects. Hot keys need local caches, edge caching or request coalescing.',
    'Clicks travel as events through a stream, so redirects never wait for analytics.',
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
    'The service maps short codes to long URLs, and it’s read-heavy: roughly 100 redirects per link created. Stateless app servers behind a load balancer create codes by encoding IDs from pre-allocated ID blocks in base62. Each mapping lives in a database keyed by code, sharded by hash when it grows. Redirects check an in-memory cache first, fall back to the database on a miss, and return a 302, so every click reaches us and links can be disabled. Each click also sends an event to a stream that analytics consumers add up in batches, so analytics never slow the redirect. For hot links I add short-lived local caches or edge caching, and for abuse I rate-limit creation and check destinations against threat lists.',
});
