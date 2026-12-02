import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Single-limiter diagrams ---------- */

const client: DiagramNode = {
  id: 'client',
  label: 'Client',
  sublabel: 'API key k_42',
  kind: 'service',
  x: 110,
  y: 150,
  w: 150,
  info: 'A program calling the API with its API key, `k_42`. Limits are counted per key, so this client’s bursts don’t eat into anyone else’s share.',
};

const limiter: DiagramNode = {
  id: 'limiter',
  label: 'Rate limiter',
  kind: 'gateway',
  x: 400,
  y: 150,
  w: 160,
  info: 'Decides, for every request, whether to pass it on or answer `429 Too Many Requests`. It usually runs in the API gateway, or as middleware in front of the application. Middleware is code that runs on every request before the application’s own handler.',
};

const api: DiagramNode = {
  id: 'api',
  label: 'API',
  kind: 'server',
  x: 680,
  y: 150,
  w: 130,
  info: 'The application. It only ever sees the requests the limiter let through.',
};

const singleEdges = [
  { id: 'c-l', from: 'client', to: 'limiter' },
  { id: 'l-a', from: 'limiter', to: 'api' },
];

/* ---------- Distributed diagram ---------- */

const dClient: DiagramNode = {
  id: 'client',
  label: 'Client',
  sublabel: 'API key k_42',
  kind: 'service',
  x: 100,
  y: 170,
  w: 150,
  info: 'One client sending requests. A load balancer (not shown) spreads them across the gateway instances.',
};

const gw1: DiagramNode = {
  id: 'gw1',
  label: 'Gateway 1',
  kind: 'gateway',
  x: 380,
  y: 80,
  w: 140,
  info: 'One of several identical gateway instances. It keeps no counts in its own memory. It asks Redis instead. Requests it allows go on to the API behind it (not shown).',
};

const gw2: DiagramNode = {
  id: 'gw2',
  label: 'Gateway 2',
  kind: 'gateway',
  x: 380,
  y: 260,
  w: 140,
  info: 'Another gateway instance, handling other requests from the same client at the same moment.',
};

const redis: DiagramNode = {
  id: 'redis',
  label: 'Redis',
  sublabel: 'shared counters',
  kind: 'cache',
  x: 670,
  y: 170,
  w: 150,
  info: 'An in-memory store that every gateway shares, so the limit is counted once across the whole fleet. Redis runs commands one at a time, so a single command like `INCR` is atomic.',
};

const tooManyRequests =
  'HTTP/1.1 429 Too Many Requests\nRetry-After: 1\nX-RateLimit-Limit: 5\nX-RateLimit-Remaining: 0\nContent-Type: application/json\n\n{ "error": "rate_limited",\n  "message": "Too many requests, retry in 1 s" }';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 9:59 am. In one minute, booking opens for tomorrow’s trains, and Rohan has had the page open since 9:55. So have lakhs of other people. A few of them won’t click at all: their scripts will hit the booking API fifty times a second. At 10:00 the servers slow to a crawl, and Rohan’s Book button just spins.\n\nEvery public API has its own version of this morning. A buggy script retries in a tight loop. A scraper downloads every page. One big customer’s batch job crowds out everyone else. An attacker tries thousands of OTPs a minute.\n\nThe fix is to give each client a fair share and say no to the rest. That’s **rate limiting**: a cap on how many requests one client may make in a period of time.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The token dispenser at the temple gate',
      text: 'Picture a famous temple on a festival morning. At the gate, a token dispenser holds at most 5 entry tokens, and a new one drops in every 2 minutes. Each person takes a token to walk in. A family of five can all go in together if the dispenser is full. When it’s empty, a volunteer says “please wait, the next token comes in 2 minutes”, instead of letting the hall overflow.\n\nOther temples do it differently. At one, volunteers open the rope every 10 minutes and let in exactly 50 people. At another, one queue moves through a narrow gate at a steady pace.',
    },
    {
      kind: 'table',
      caption: 'Every part of the temple gate has a partner in rate limiting.',
      columns: ['At the temple', 'In an API', 'Name'],
      rows: [
        ['The dispenser holds at most 5 tokens', 'The largest burst a client may send at once', 'Capacity'],
        ['A new token every 2 minutes', 'The long-run average a client can keep up', 'Refill rate'],
        ['“Please wait, next token in 2 minutes”', 'Reject now, and say when to come back', '`429` with `Retry-After`'],
        ['50 people every 10 minutes when the rope opens', 'Up to N requests per clock window', 'Fixed window'],
        ['One queue through a narrow gate', 'Requests wait and leave at a fixed pace', 'Leaky bucket'],
      ],
    },
    {
      kind: 'text',
      text: 'An API keeps one dispenser per client. That way Rohan’s share doesn’t depend on what someone else’s bot is doing.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'API key', meaning: 'A long, hard-to-guess string a developer gets when signing up, such as `k_42…`. The client sends it with every request, so the API knows which account is calling.' },
        { term: 'Rate limit', meaning: 'A rule like "at most 100 requests per minute per API key".' },
        { term: '429 Too Many Requests', meaning: 'The HTTP status code a server returns when a client has sent too many requests. It can include a `Retry-After` header.' },
        { term: 'Burst', meaning: 'Many requests arriving close together, even if the average rate is low.' },
        { term: 'Token bucket', meaning: 'An algorithm where requests spend tokens from a bucket that refills at a steady rate.' },
        { term: 'Window', meaning: 'The stretch of time a limit is counted over, such as one second or one minute.' },
      ],
    },
    { kind: 'heading', text: 'Why limit, and limit whom?' },
    {
      kind: 'list',
      items: [
        '**Protect against overload**: keep total traffic below what the servers and databases can handle, so the service stays fast for everyone.',
        '**Stop abuse**: slow down password guessing, scraping, spam and other automated attacks.',
        '**Fairness**: stop one noisy client from using capacity that other clients need.',
        '**Cost control**: some requests cost real money, such as calls to a paid third-party API, GPU time or outgoing SMS. A limit caps the bill. Paid plans often come with higher limits.',
      ],
    },
    {
      kind: 'text',
      text: 'First, decide what “a client” is. What you count by matters as much as how you count.',
    },
    {
      kind: 'table',
      columns: ['Key', 'Good for', 'Limitations'],
      rows: [
        ['**API key**', 'Server-to-server APIs and paid plans', 'Leaked keys get used by others; free keys can be created in bulk'],
        ['**User ID**', 'Logged-in users across all their devices', 'Only available after the request is authenticated (the server has checked who is calling; see [Authentication and authorization](lesson:authentication-and-authorization))'],
        ['**IP address**', 'Anonymous traffic, login pages, a first line of defense', 'Many users can share one IP (offices, mobile carriers), and attackers can rotate through many IPs'],
        ['**Endpoint + key**', 'Tighter limits on expensive or sensitive routes like `POST /login`', 'More rules to manage'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Find the real client IP carefully',
      text: 'Behind a load balancer, the client’s IP usually arrives in a header such as `X-Forwarded-For`. Anyone can write a fake value into that header, so trust only the entries your own proxies added.\n\nIPv6 adds a twist. One user can control a huge range of addresses, so limits often apply per block, commonly a `/64`: all addresses that share the same first 64 bits. A phone on mobile data gets a whole /64 to itself, and a home connection often gets even more, such as a /56.',
    },
    { kind: 'heading', text: 'Token bucket' },
    {
      kind: 'text',
      text: 'The **token bucket** is the algorithm you’ll meet most often, and it’s the temple dispenser in code. Each client has a bucket that holds up to **capacity** tokens. Tokens drip in at a fixed **refill rate**. Each request takes one token, and a request that finds the bucket empty is rejected. A full bucket stops filling, so a client can’t save up unused tokens forever.\n\nThe two numbers do different jobs. The refill rate is the **long-run average** a client can keep up. The capacity is the **largest burst** it can send at once. Let’s watch a bucket with capacity 5 that gains one token every 200 ms, which is 5 per second. The lab further down starts with these same settings.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Token bucket: capacity 5, refill 1 token every 200 ms',
        width: 800,
        height: 280,
        nodes: [client, limiter, api],
        edges: singleEdges,
        steps: [
          {
            title: 'The bucket starts full',
            caption: 'The client hasn’t called for a while, so its bucket holds the maximum: 5 tokens. Let’s spend them and watch the bucket refill.',
            focus: ['limiter'],
            nodeState: { limiter: { tone: 'ok', badge: '5/5 tokens' } },
            inspect: [{ label: 'Bucket for k_42', content: 'capacity:  5\nrefill:    1 token every 200 ms (5/s)\ntokens:    5' }],
          },
          {
            title: 'A burst of 5 passes',
            caption: 'At t = 0 the client sends 5 requests at once. Each one takes a token and goes through, and the bucket is empty. That’s the burst the capacity allows.',
            focus: ['client', 'limiter', 'api'],
            activeEdges: ['c-l', 'l-a'],
            nodeState: { limiter: { tone: 'warn', badge: '0/5 tokens' } },
            packets: [
              { path: ['client', 'limiter', 'api'], label: 'req 1' },
              { path: ['client', 'limiter', 'api'], label: 'req 2', delay: 0.25 },
              { path: ['client', 'limiter', 'api'], label: 'req 3', delay: 0.5 },
              { path: ['client', 'limiter', 'api'], label: 'req 4', delay: 0.75 },
              { path: ['client', 'limiter', 'api'], label: 'req 5', delay: 1 },
              { path: ['api', 'limiter', 'client'], label: '200 OK ×5', tone: 'response', delay: 3 },
            ],
          },
          {
            title: 'Request 6 is rejected',
            caption: 'At t = 50 ms a sixth request arrives. No tokens are left, so the limiter answers `429` without bothering the API. The next token is due at t = 200 ms.',
            focus: ['client', 'limiter'],
            activeEdges: ['c-l'],
            nodeState: { limiter: { tone: 'error', badge: '0/5 tokens' } },
            packets: [
              { path: ['client', 'limiter'], label: 'req 6' },
              { path: ['limiter', 'client'], label: '429', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'HTTP response', content: tooManyRequests }],
          },
          {
            title: 'A token arrives',
            caption: 'At t = 200 ms one token drips in. The `429` said `Retry-After: 1` because that header counts in whole seconds, so the server rounded up, even though a token came sooner.',
            focus: ['limiter'],
            nodeState: { limiter: { tone: 'ok', badge: '1/5 tokens' } },
          },
          {
            title: 'The next request passes',
            caption: 'At t = 250 ms the client sends one request. It takes the new token, goes through and gets its answer. The bucket is empty again.',
            focus: ['client', 'limiter', 'api'],
            activeEdges: ['c-l', 'l-a'],
            nodeState: { limiter: { tone: 'warn', badge: '0/5 tokens' } },
            packets: [
              { path: ['client', 'limiter', 'api'], label: 'req 7' },
              { path: ['api', 'limiter', 'client'], label: '200 OK', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'A quiet second refills the bucket',
            caption: 'The client goes quiet for a second. Five tokens arrive, one every 200 ms, and the bucket is full again. After that, new tokens are thrown away, because the bucket never holds more than 5.',
            focus: ['limiter'],
            nodeState: { limiter: { tone: 'ok', badge: '5/5 tokens' } },
            inspect: [{ label: 'Bucket for k_42', content: 'tokens:    5 (full, refill paused)\nsaved up:  enough for one more burst of 5' }],
          },
          {
            title: 'Steady traffic at the refill rate always passes',
            caption: 'A client sending one request every 200 ms spends tokens exactly as fast as they arrive, so it’s never rejected. And over time, no client can average more than 5 per second.',
            focus: ['client', 'limiter', 'api'],
            activeEdges: ['c-l', 'l-a'],
            nodeState: { limiter: { tone: 'ok', badge: 'steady 5/s' } },
            packets: [
              { path: ['client', 'limiter', 'api'], label: 'every 200 ms' },
              { path: ['api', 'limiter', 'client'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            loop: true,
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'No timer needed',
      text: 'Real implementations don’t run a background job to add tokens. They store two numbers per client: `tokens` and `last_refill_time`. On each request, they work out how many tokens would have arrived since then: `tokens = min(capacity, tokens + elapsed × rate)`.',
    },
    {
      kind: 'text',
      text: '**Refill rate sets the average. Capacity sets the burst.**',
    },
    { kind: 'heading', text: 'Leaky bucket' },
    {
      kind: 'text',
      text: 'The temple’s third method, one queue through a narrow gate, has a name too: the **leaky bucket**. Requests join a queue of limited size, which is the bucket. They leave it and get processed at a **fixed rate**, like water dripping from a hole in the bottom. If the queue is full, new requests are turned away.\n\nWhat comes out is perfectly even: the server behind it never sees more than the drain rate. The price is waiting: during a burst, requests sit in the queue. That suits work you must feed to a system at a steady pace, such as calls to a third-party API with a strict per-second limit.\n\nThe name is also used for a version that rejects instead of queueing; here we mean the queue. **A token bucket lets bursts through. A leaky bucket smooths them out.**',
    },
    { kind: 'heading', text: 'Fixed window counter' },
    {
      kind: 'text',
      text: 'The simplest rule of all is the volunteers’ rope. Count requests in fixed clock windows, such as each second or each minute, and reject once the count hits the limit. When the next window starts, the counter goes back to zero. One counter per client: cheap and simple.\n\nIts weak spot is the **window boundary**. Each window is counted on its own, so a client can spend its whole allowance at the end of one window and again at the start of the next. At the temple, 50 people go in at 10:09 and 50 more at 10:10, and the hall takes 100 people in about a minute. Here’s the same trick with a limit of 5 per second.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Fixed window: 5 per second, and the boundary problem',
        width: 800,
        height: 280,
        nodes: [client, limiter, api],
        edges: singleEdges,
        steps: [
          {
            title: 'A new window starts',
            caption: 'At 12:00:00.000 a new one-second window begins, and this client’s counter is 0. Watch what a client can get away with around the end of the window.',
            focus: ['limiter'],
            nodeState: { limiter: { tone: 'ok', badge: '0/5 this second' } },
            inspect: [{ label: 'Counter', content: 'key:     k_42:12:00:00\ncount:   0\nlimit:   5\nresets:  12:00:01.000' }],
          },
          {
            title: '5 requests late in the window',
            caption: 'The client stays quiet until 12:00:00.900, then sends 5 requests. All of them are allowed, and the counter reaches the limit.',
            focus: ['client', 'limiter', 'api'],
            activeEdges: ['c-l', 'l-a'],
            nodeState: { limiter: { tone: 'warn', badge: '5/5 this second' } },
            packets: [
              { path: ['client', 'limiter', 'api'], label: '5 requests' },
              { path: ['api', 'limiter', 'client'], label: '200 OK ×5', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'The sixth is rejected',
            caption: 'At 12:00:00.950 another request arrives. The window is full, so it gets `429`. So far, the limit is doing its job.',
            focus: ['client', 'limiter'],
            activeEdges: ['c-l'],
            nodeState: { limiter: { tone: 'error', badge: '5/5 this second' } },
            packets: [
              { path: ['client', 'limiter'], label: 'req 6' },
              { path: ['limiter', 'client'], label: '429', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'The window resets',
            caption: 'At 12:00:01.000 a new window starts, and the counter goes back to 0. It doesn’t care what happened 100 ms ago.',
            focus: ['limiter'],
            nodeState: { limiter: { tone: 'ok', badge: '0/5 this second' } },
            inspect: [{ label: 'Counter', content: 'key:     k_42:12:00:01\ncount:   0\nresets:  12:00:02.000' }],
          },
          {
            title: '5 more pass immediately',
            caption: 'At 12:00:01.050 the client sends 5 more requests. The new window is empty, so all 5 are allowed.',
            focus: ['client', 'limiter', 'api'],
            activeEdges: ['c-l', 'l-a'],
            nodeState: { limiter: { tone: 'warn', badge: '5/5 this second' } },
            packets: [
              { path: ['client', 'limiter', 'api'], label: '5 requests' },
              { path: ['api', 'limiter', 'client'], label: '200 OK ×5', tone: 'response', delay: 2 },
            ],
          },
          {
            title: '10 requests in 150 ms',
            caption: 'Between 12:00:00.900 and 12:00:01.050 the API received **10** requests in 150 ms: twice the limit, in far less than a second. Around a boundary, a fixed window can let through up to 2x the limit.',
            focus: ['api'],
            nodeState: { api: { tone: 'warn', badge: '10 in 150 ms' } },
            inspect: [{ label: 'What the API saw', content: '12:00:00.900  5 requests  (window 1: 5/5)\n12:00:01.050  5 requests  (window 2: 5/5)\n\n10 requests within 150 ms, limit "5 per second"' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Sliding windows' },
    {
      kind: 'text',
      text: 'Sliding windows close that loophole. Instead of a clock window, they always look at the **last** second or minute, measured back from right now.\n\nThe **sliding window log** (sliding log, for short) stores the timestamp of every accepted request. When a new request arrives, it drops timestamps older than the window and counts what’s left. The request is allowed only if that count is below the limit. Rejected requests aren’t logged, so they don’t count against the client.\n\nThe log is exact: no one-second span ever holds more than the limit. The cost is memory, one timestamp per request per client. For a limit like 10,000 per hour, that adds up.\n\nThe **sliding window counter** (sliding counter) is the cheap approximation. It keeps just two counters: the previous window and the current one. It assumes the previous window’s requests were spread evenly. Then it weights the previous count by how much of that window still overlaps the last second:',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Sliding window counter, limit 10 per second. We are 25% of the way into the current window.',
      code: `previous window count:  8
current window count:   3
overlap of previous:    1 − 0.25 = 0.75

estimate = current + previous × overlap
         = 3 + 8 × 0.75
         = 9

allow if estimate + 1 <= limit  ->  9 + 1 <= 10  ->  allowed`,
    },
    {
      kind: 'text',
      text: 'The last second still covers three quarters of the previous window, so it counts 6 of those 8 requests. Add the current 3 and you get 9. This request makes 10, exactly the limit, so it passes. One more at the same moment would make 11 and get `429`.\n\nThe estimate isn’t exact, because real requests don’t arrive evenly, but it lands close. Cloudflare described this method in a June 2017 post, [How we built rate limiting capable of scaling to millions of domains](https://blog.cloudflare.com/counting-things-a-lot-of-different-things/). Across 400 million requests from 270,000 sources, only 0.003% were wrongly allowed or rate limited.\n\nImplementations differ slightly in the comparison. This one is strict: allow only if the estimate stays within the limit. **Log for exact, counter for cheap.**',
    },
    {
      kind: 'table',
      caption: 'The algorithms side by side.',
      columns: ['Algorithm', 'Bursts', 'Memory per client', 'Accuracy', 'Notes'],
      rows: [
        ['Token bucket', 'Allows up to capacity', '2 numbers', 'Exact for its rule', 'Most common; separate burst size and average rate'],
        ['Leaky bucket (queue)', 'Queued, output is smooth', 'A queue', 'Exact', 'Adds waiting time during bursts'],
        ['Fixed window', 'Up to 2x the limit at boundaries', '1 counter', 'Loose at edges', 'Simplest; fine for coarse limits like per day'],
        ['Sliding window log', 'Never above the limit', 'One timestamp per request', 'Exact', 'Memory grows with the limit'],
        ['Sliding window counter', 'Close to the limit', '2 counters', 'Approximate', 'Good balance of cost and accuracy'],
      ],
    },
    {
      kind: 'text',
      text: 'Now try all four. With the token bucket at its starting settings, press **Burst ×10**: 5 pass and 5 get `429`. Raise the capacity to 10, and the whole burst gets through. Then switch to **Fixed window** and sneak almost twice the limit past it by bursting on both sides of a boundary.',
    },
    {
      kind: 'lab',
      lab: 'rate-limiter',
    },
    { kind: 'heading', text: 'Where to enforce limits' },
    {
      kind: 'list',
      items: [
        '**At the edge or API gateway**: one place to apply per-client limits before traffic reaches any service. It’s also the cheapest place to say no. See [Reverse proxies and API gateways](lesson:reverse-proxies-and-api-gateways).',
        '**In each service**: a service protects itself with its own limits, because it can’t assume every caller went through the gateway. Internal callers can overload it too.',
        '**Per endpoint**: tighter limits on expensive or sensitive operations, such as `POST /login` (to slow password guessing) or a costly report export.',
        '**At the client**: well-behaved clients throttle themselves and back off on `429`, as in [Timeouts, retries and backoff](lesson:timeouts-retries-and-backoff).',
      ],
    },
    { kind: 'heading', text: 'Rate limiting across many servers' },
    {
      kind: 'text',
      text: 'With one gateway, the counters can live in its memory. Put ten gateway instances behind a load balancer, and each sees only about a tenth of a client’s requests. With separate counts, the client would quietly get ten times its limit. The usual fix is to keep the counters in one **shared store** such as Redis, the in-memory key-value store from [Stateless services and sessions](lesson:stateless-services-and-sessions).\n\nThe shared store brings a new problem: two gateways updating the same counter at the same moment. If each one **reads** the counter, decides, and then **writes** it back, their updates can overlap. It’s the lost-update problem from [Transactions and ACID](lesson:transactions-and-acid), now on a counter. Watch it happen with one request left.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Read-then-write race, and the atomic fix',
        width: 800,
        height: 330,
        nodes: [dClient, gw1, gw2, redis],
        edges: [
          { id: 'c-g1', from: 'client', to: 'gw1' },
          { id: 'c-g2', from: 'client', to: 'gw2' },
          { id: 'g1-r', from: 'gw1', to: 'redis' },
          { id: 'g2-r', from: 'gw2', to: 'redis' },
        ],
        steps: [
          {
            title: 'One request left in the window',
            caption: 'The limit is 100 requests per minute. This client has used 99, so exactly one more should be allowed. Let’s see what happens when two arrive at once.',
            focus: ['redis'],
            nodeState: { redis: { badge: 'count = 99' } },
            inspect: [{ label: 'Redis', content: 'GET rl:k_42:202611291200\n"99"' }],
          },
          {
            title: 'Two requests arrive at once',
            caption: 'Two requests from the same client land on different gateways at the same moment.',
            focus: ['client', 'gw1', 'gw2'],
            activeEdges: ['c-g1', 'c-g2'],
            packets: [
              { path: ['client', 'gw1'], label: 'request A' },
              { path: ['client', 'gw2'], label: 'request B' },
            ],
          },
          {
            title: 'Both read 99',
            caption: 'Each gateway reads the counter. Neither has written yet, so both see 99, and both decide "99 is under 100, allow it".',
            focus: ['gw1', 'gw2', 'redis'],
            activeEdges: ['g1-r', 'g2-r'],
            nodeState: { gw1: { badge: 'read 99' }, gw2: { badge: 'read 99' }, redis: { badge: 'count = 99' } },
            packets: [
              { path: ['gw1', 'redis'], label: 'GET' },
              { path: ['gw2', 'redis'], label: 'GET' },
              { path: ['redis', 'gw1'], label: '99', tone: 'data', delay: 1 },
              { path: ['redis', 'gw2'], label: '99', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Both write 100',
            caption: 'Each gateway writes back 99 + 1 = 100. The second write simply overwrites the first, so the counter says 100.',
            focus: ['gw1', 'gw2', 'redis'],
            activeEdges: ['g1-r', 'g2-r'],
            nodeState: { gw1: { badge: 'wrote 100' }, gw2: { badge: 'wrote 100' }, redis: { tone: 'warn', badge: 'count = 100' } },
            packets: [
              { path: ['gw1', 'redis'], label: 'SET 100' },
              { path: ['gw2', 'redis'], label: 'SET 100' },
            ],
          },
          {
            title: 'Both are allowed: one request too many',
            caption: 'Both gateways let their request through to the API, and the client gets two successes. The counter says 100, but **101** requests were allowed. When many requests arrive at once, the overshoot can be much larger.',
            focus: ['client', 'gw1', 'gw2', 'redis'],
            activeEdges: ['c-g1', 'c-g2'],
            nodeState: { gw1: { tone: 'error', badge: 'allowed' }, gw2: { tone: 'error', badge: 'allowed' }, redis: { tone: 'error', badge: 'count = 100' } },
            packets: [
              { path: ['gw1', 'client'], label: '200 OK', tone: 'response' },
              { path: ['gw2', 'client'], label: '200 OK', tone: 'response' },
            ],
            inspect: [{ label: 'What happened', content: 'gw1: GET  -> 99\ngw2: GET  -> 99\ngw1: SET 100   (allows request A)\ngw2: SET 100   (allows request B)\n\n101 requests allowed, counter shows 100' }],
          },
          {
            title: 'The fix: one atomic increment',
            caption: 'Rewind. This time each gateway sends a single `INCR`, which adds 1 and returns the new value in one indivisible step. Redis runs the two commands one after the other.',
            focus: ['gw1', 'gw2', 'redis'],
            activeEdges: ['g1-r', 'g2-r'],
            nodeState: { redis: { badge: 'count = 99' } },
            packets: [
              { path: ['gw1', 'redis'], label: 'INCR' },
              { path: ['gw2', 'redis'], label: 'INCR', delay: 0.3 },
            ],
          },
          {
            title: 'One gets 100, the other gets 101',
            caption: 'Gateway 1’s `INCR` ran first, so it gets 100 back: within the limit. Gateway 2’s ran next and gets 101: over the limit.',
            focus: ['gw1', 'gw2', 'redis'],
            activeEdges: ['g1-r', 'g2-r'],
            nodeState: { gw1: { tone: 'ok', badge: 'got 100: allow' }, gw2: { tone: 'warn', badge: 'got 101: reject' }, redis: { tone: 'ok', badge: 'count = 101' } },
            packets: [
              { path: ['redis', 'gw1'], label: '100', tone: 'data' },
              { path: ['redis', 'gw2'], label: '101', tone: 'data', delay: 0.3 },
            ],
            inspect: [{ label: 'Redis', content: 'gw1: INCR rl:k_42:202611291200  -> 100\ngw2: INCR rl:k_42:202611291200  -> 101\n\nallow if result <= 100' }],
          },
          {
            title: 'Exactly one more request gets through',
            caption: 'Request A goes on to the API and succeeds. Request B gets `429`. Exactly 100 requests got through this minute, however many arrive at the same moment.',
            focus: ['client', 'gw1', 'gw2'],
            activeEdges: ['c-g1', 'c-g2'],
            nodeState: { gw1: { tone: 'ok', badge: 'allowed' }, gw2: { tone: 'warn', badge: '429' }, redis: { tone: 'ok', badge: 'count = 101' } },
            packets: [
              { path: ['gw1', 'client'], label: '200 OK', tone: 'response' },
              { path: ['gw2', 'client'], label: '429', tone: 'error' },
            ],
            inspect: [{ label: 'HTTP response (request B)', content: 'HTTP/1.1 429 Too Many Requests\nRetry-After: 20\nContent-Type: application/json\n\n{ "error": "rate_limited" }' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Never read, decide, then write. Let the store count in one step.**\n\nThe counter also needs to expire, or old windows pile up in memory. `EXPIRE` gives a key a time to live, after which Redis deletes it. But sending `INCR` and then `EXPIRE` as two separate commands leaves a gap. If the gateway crashes in between, the key never expires.\n\nA short **Lua script** closes the gap. Lua is a small programming language that Redis can run inside the server. Redis runs each script as one atomic unit: no other command can run in the middle of it.',
    },
    {
      kind: 'code',
      language: 'lua',
      caption: 'Fixed-window counter in Redis. KEYS[1] is the key for this client and window, ARGV[1] the window length in seconds.',
      code: `local count = redis.call('INCR', KEYS[1])
if count == 1 then
  -- first request in this window: make the key expire with the window
  redis.call('EXPIRE', KEYS[1], ARGV[1])
end
return count`,
    },
    {
      kind: 'text',
      text: '`INCR` adds 1 and returns the new count. A count of 1 means it’s the window’s first request, so the script also sets the expiry. The gateway compares the returned count with the limit and allows or rejects. A token bucket or a sliding window works the same way, with the whole read, calculate and write inside one script.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'When the shared store is down',
      text: 'Every request now depends on Redis. If it’s unreachable, you have to choose. **Fail open** means allowing requests without limiting: the product stays up but unprotected. **Fail closed** means rejecting them: the product stays protected but is down. Many teams fail open for general API limits and fail closed for security limits like login attempts. Some also keep a rough local limit in each instance as a backstop.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Stripe’s rate limiters',
      text: 'In a March 2017 engineering post, [Scaling your API with rate limiters](https://stripe.com/blog/rate-limiters), Stripe described the limiters in front of its API. It wrote "We use the token bucket algorithm to do rate limiting" and "We implement our rate limiters using Redis."\n\nOne is a request rate limiter that "restricts each user to N requests per second". Another is a concurrent requests limiter: "You can only have 20 API requests in progress at the same time". Two load shedders turn away less important requests when the system is busy, to keep capacity for critical ones. And Stripe chose to fail open: "any coding or operational errors would fail open and the API would still stay functional."',
    },
    { kind: 'heading', text: 'Telling clients they are limited' },
    {
      kind: 'text',
      text: 'When the dispenser is empty, the volunteer tells you when to come back. An API does the same with **`429 Too Many Requests`**. The response may include a **`Retry-After`** header, which gives either a number of seconds or an HTTP date. Good clients wait at least that long.\n\nMany APIs also report the limit on every response, so clients can slow down before they hit it. `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset` are a common convention, but APIs disagree on details, such as whether "reset" is a timestamp or a number of seconds.\n\nThe IETF, which publishes internet standards such as HTTP, is drafting standard `RateLimit` and `RateLimit-Policy` header fields, still unfinished as of late 2026. So treat all of these headers as conventions, and check each API’s documentation.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'GitHub’s documented limits',
      text: 'According to GitHub’s [REST API documentation](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) in 2026, unauthenticated requests are limited to 60 per hour, counted per IP address. An authenticated user gets 5,000 per hour. Every response carries `x-ratelimit-limit`, `x-ratelimit-remaining` and `x-ratelimit-reset`. GitHub defines the reset value as a time "in UTC epoch seconds", meaning seconds since January 1, 1970, not a number of seconds to wait. When the limit is exceeded, GitHub answers `403` or `429` with `x-ratelimit-remaining: 0`.',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'A typical rate-limited response. Retry-After is standard; the X-RateLimit headers are a convention.',
      code: `HTTP/1.1 429 Too Many Requests
Retry-After: 30
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
Content-Type: application/json

{ "error": "rate_limited", "message": "Limit of 100 requests per minute exceeded" }`,
    },
    {
      kind: 'text',
      text: 'This client has used all 100 requests for the minute. `X-RateLimit-Remaining: 0` says why it was turned away, and `Retry-After: 30` says to come back in 30 seconds. **A good 429 says no, and says when.**',
    },
    {
      kind: 'think',
      question: 'Your public API allows 1,000 requests per hour per key, using a fixed window aligned to the clock hour. A customer complains that their nightly job sometimes overloads your database right around midnight, even though they "stay within the limit". What’s going on, and what would you change?',
      answer: 'The job probably sends most of its 1,000 requests at the end of one hour and the start of the next, so the database sees up to 2,000 requests in a few minutes. That’s the fixed-window boundary problem, the 10:09 and 10:10 crowd at the temple. A sliding window (log or counter) caps any rolling hour at 1,000. A token bucket with a modest capacity would also spread the load: it allows only a small burst, then about 1,000 per hour (one every 3.6 seconds).',
    },
  ],
  takeaways: [
    'Rate limiting protects against overload and abuse, keeps clients fair and controls cost. Choose the key with care: API key, user ID or IP.',
    '**Token bucket**: the refill rate sets the average, the capacity sets the largest burst. **Leaky bucket**: requests queue and drain at a fixed rate.',
    'A **fixed window** is simple but can let through up to 2x the limit around a boundary. **Sliding windows** fix this: the log exactly, the counter approximately and cheaply.',
    'Across many servers, keep counters in a shared store and update them **atomically** (`INCR`, or a Lua script). Never read, decide, then write.',
    'Reject with `429 Too Many Requests` and `Retry-After`. `X-RateLimit-*` style headers are useful, but they’re conventions, not a settled standard.',
  ],
  explainIt:
    'I rate limit per API key or user at the gateway. Services keep their own limits too, because they can’t assume every caller went through the gateway. I usually reach for a token bucket: the refill rate sets the sustained rate, and the capacity sets how big a burst we tolerate. A fixed window is simpler but can let through twice the limit around a boundary. With many gateway instances, the counters live in Redis and are updated atomically with INCR or a Lua script, because read-then-write lets simultaneous requests slip past the limit. Rejected requests get 429 with a Retry-After header. We also decide up front whether to fail open or closed if Redis is down.',
  references: [
    {
      title: 'Scaling your API with rate limiters',
      url: 'https://stripe.com/blog/rate-limiters',
      source: 'Stripe blog',
      note: 'Four kinds of limiters Stripe runs in production, with token buckets in Redis. Intermediate.',
    },
    {
      title: 'How we built rate limiting capable of scaling to millions of domains',
      url: 'https://blog.cloudflare.com/counting-things-a-lot-of-different-things/',
      source: 'Cloudflare blog',
      note: 'The sliding window counter in production, with its measured error rate. Intermediate.',
    },
    {
      title: 'Rate limits for the REST API',
      url: 'https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api',
      source: 'GitHub Docs',
      note: 'A real public API’s limits, headers and the client behavior it expects.',
    },
    {
      title: 'RFC 6585: Additional HTTP Status Codes',
      url: 'https://www.rfc-editor.org/rfc/rfc6585',
      source: 'IETF',
      note: 'The specification that defines 429 Too Many Requests. Short.',
    },
  ],
});
