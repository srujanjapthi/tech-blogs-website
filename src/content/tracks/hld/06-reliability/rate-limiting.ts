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
  info: 'A program calling the API with its API key. The limit applies per key, so other clients are not affected by this one.',
};

const limiter: DiagramNode = {
  id: 'limiter',
  label: 'Rate limiter',
  kind: 'gateway',
  x: 400,
  y: 150,
  w: 160,
  info: 'Decides for every request whether to pass it on or reject it with `429 Too Many Requests`. It usually runs in the API gateway, or as middleware in front of the application. Middleware is code that runs on every request before the application’s own handler.',
};

const api: DiagramNode = {
  id: 'api',
  label: 'API',
  kind: 'server',
  x: 680,
  y: 150,
  w: 130,
  info: 'The application. It only sees requests the limiter allowed through.',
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
  info: 'One of several identical gateway instances. It does not keep counts in its own memory. It asks Redis instead.',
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
  info: 'An in-memory store that all gateways share, so the limit is counted once across the whole fleet. Redis runs commands one at a time, so a single command like `INCR` is atomic.',
};

const tooManyRequests =
  'HTTP/1.1 429 Too Many Requests\nRetry-After: 1\nX-RateLimit-Limit: 5\nX-RateLimit-Remaining: 0\nContent-Type: application/json\n\n{ "error": "rate_limited",\n  "message": "Too many requests, retry in 1 s" }';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'An API that anyone can call will eventually be called too much. A buggy script retries in a tight loop. A scraper downloads every page. One big customer’s batch job crowds out everyone else. An attacker tries thousands of passwords a minute.\n\n**Rate limiting** caps how many requests a client may make in a period of time, and rejects the rest. It is the front-line defense against overload, abuse and runaway costs. It is also how a shared service stays fair to all of its users.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'A theme-park ride lets a fixed number of people board per minute. When the queue is too long, staff turn new arrivals away and tell them when to come back, instead of cramming people in until the ride breaks down.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'API key', meaning: 'A long, hard-to-guess string a developer gets when signing up for an API, such as `k_42…`. The client sends it with every request so the API knows which account is calling.' },
        { term: 'Rate limit', meaning: 'A rule like "at most 100 requests per minute per API key".' },
        { term: '429 Too Many Requests', meaning: 'The HTTP status code a server returns when a client has sent too many requests. It can include a `Retry-After` header.' },
        { term: 'Burst', meaning: 'Many requests arriving close together, even if the average rate is low.' },
        { term: 'Token bucket', meaning: 'An algorithm where requests spend tokens from a bucket that refills at a steady rate. It allows short bursts.' },
        { term: 'Window', meaning: 'The time period a limit is counted over, such as one second or one minute.' },
      ],
    },
    { kind: 'heading', text: 'Why limit, and limit whom?' },
    {
      kind: 'list',
      items: [
        '**Protect against overload**: keep total traffic below what the servers and databases can handle, so the service stays fast for everyone.',
        '**Stop abuse**: slow down password guessing, scraping, spam and other automated attacks.',
        '**Fairness**: stop one noisy client from using capacity that other clients need.',
        '**Cost control**: some requests cost money, such as calls to a paid third-party API, GPU time or outgoing SMS. A limit caps the bill. Paid plans often come with higher limits.',
      ],
    },
    {
      kind: 'text',
      text: 'To limit a client, you must first decide what a "client" is. The key you count by matters as much as the algorithm.',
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
      text: 'Behind a load balancer, the client’s IP usually arrives in a header such as `X-Forwarded-For`. Anyone can put a fake value in that header, so only trust the entries added by your own proxies.\n\nWith IPv6, a single user can control a huge range of addresses. So IPv6 limits are often applied per address block rather than per address. A common choice is a `/64`: all addresses that share the same first 64 bits. That is the block a single home connection or phone is typically given.',
    },
    { kind: 'heading', text: 'Token bucket' },
    {
      kind: 'text',
      text: 'The **token bucket** is the most widely used algorithm. Each client has a bucket that holds up to **capacity** tokens. Tokens are added at a fixed **refill rate**. Each request takes one token. If the bucket is empty, the request is rejected. A full bucket stops filling, so unused tokens do not pile up forever.\n\nThe two numbers mean different things. The refill rate is the **long-run average** a client can keep up. The capacity is the **largest burst** it can send at once. Step through a bucket with capacity 5 that gains one token every 200 ms (5 per second).',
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
            caption: 'The client has not called for a while, so its bucket holds the maximum: 5 tokens.',
            focus: ['limiter'],
            nodeState: { limiter: { tone: 'ok', badge: '5/5 tokens' } },
            inspect: [{ label: 'Bucket for k_42', content: 'capacity:  5\nrefill:    1 token every 200 ms (5/s)\ntokens:    5' }],
          },
          {
            title: 'A burst of 5 passes',
            caption: 'At t = 0 the client sends 5 requests at once. Each takes a token and goes through. The bucket is now empty. This is the burst the capacity allows.',
            focus: ['client', 'limiter', 'api'],
            activeEdges: ['c-l', 'l-a'],
            nodeState: { limiter: { tone: 'warn', badge: '0/5 tokens' } },
            packets: [
              { path: ['client', 'limiter', 'api'], label: 'req 1' },
              { path: ['client', 'limiter', 'api'], label: 'req 2', delay: 0.25 },
              { path: ['client', 'limiter', 'api'], label: 'req 3', delay: 0.5 },
              { path: ['client', 'limiter', 'api'], label: 'req 4', delay: 0.75 },
              { path: ['client', 'limiter', 'api'], label: 'req 5', delay: 1 },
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
            caption: 'At t = 200 ms one token is added. `Retry-After` is measured in whole seconds, which is why the server said 1 even though a token came sooner.',
            focus: ['limiter'],
            nodeState: { limiter: { tone: 'ok', badge: '1/5 tokens' } },
          },
          {
            title: 'The next request passes',
            caption: 'At t = 250 ms the client sends one request. It takes the new token and goes through. The bucket is empty again.',
            focus: ['client', 'limiter', 'api'],
            activeEdges: ['c-l', 'l-a'],
            nodeState: { limiter: { tone: 'warn', badge: '0/5 tokens' } },
            packets: [{ path: ['client', 'limiter', 'api'], label: 'req 7' }],
          },
          {
            title: 'A quiet second refills the bucket',
            caption: 'The client pauses for a second. Five tokens arrive, one every 200 ms, and the bucket is full again. Any extra tokens are thrown away, because the bucket never holds more than 5.',
            focus: ['limiter'],
            nodeState: { limiter: { tone: 'ok', badge: '5/5 tokens' } },
            inspect: [{ label: 'Bucket for k_42', content: 'tokens:    5 (full, refill paused)\nsaved up:  enough for one more burst of 5' }],
          },
          {
            title: 'Steady traffic at the refill rate always passes',
            caption: 'A client sending one request every 200 ms uses tokens exactly as fast as they arrive and is never rejected. Over time no client can average more than 5 per second.',
            focus: ['client', 'limiter', 'api'],
            activeEdges: ['c-l', 'l-a'],
            nodeState: { limiter: { tone: 'ok', badge: 'steady 5/s' } },
            packets: [{ path: ['client', 'limiter', 'api'], label: 'every 200 ms' }],
            loop: true,
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'You do not need a timer per bucket',
      text: 'Implementations do not run a background job to add tokens. They store `tokens` and `last_refill_time`. On each request, they compute how many tokens would have arrived since then: `tokens = min(capacity, tokens + elapsed × rate)`. That makes a bucket just two numbers per client.',
    },
    { kind: 'heading', text: 'Leaky bucket' },
    {
      kind: 'text',
      text: 'The **leaky bucket** smooths traffic instead of allowing bursts. Requests go into a queue of limited size, which is the bucket. They are taken out and processed at a **fixed rate**, like water dripping from a hole. If the queue is full, new requests are rejected.\n\nThe result is perfectly even output. The server behind it never sees more than the drain rate, whatever the clients do. The cost is latency: during a burst, requests wait in the queue. It suits work that must be fed to a system at a steady pace. An example is sending to a third-party API with a strict per-second limit. The name is also sometimes used for a variant that rejects instead of queueing. Here we mean the queue version.',
    },
    { kind: 'heading', text: 'Fixed window counter' },
    {
      kind: 'text',
      text: 'This is the simplest algorithm. Count requests in fixed time windows, such as each calendar second or minute. Reject requests once the count reaches the limit. At the start of the next window the counter resets to zero. It is one counter per client, cheap and easy to understand.\n\nIts weakness is the **window boundary**. The limit applies to each window separately, so a client can use its whole allowance at the end of one window and again at the start of the next. Step through it with a limit of 5 per second.',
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
            caption: 'At 12:00:00.000 a new one-second window begins and the counter for this client is 0.',
            focus: ['limiter'],
            nodeState: { limiter: { tone: 'ok', badge: '0/5 this second' } },
            inspect: [{ label: 'Counter', content: 'key:     k_42:12:00:00\ncount:   0\nlimit:   5\nresets:  12:00:01.000' }],
          },
          {
            title: '5 requests late in the window',
            caption: 'The client is quiet until 12:00:00.900, then sends 5 requests. All are allowed and the counter reaches the limit.',
            focus: ['client', 'limiter', 'api'],
            activeEdges: ['c-l', 'l-a'],
            nodeState: { limiter: { tone: 'warn', badge: '5/5 this second' } },
            packets: [
              { path: ['client', 'limiter', 'api'], label: '5 requests' },
            ],
          },
          {
            title: 'The sixth is rejected',
            caption: 'At 12:00:00.950 another request arrives. The window is full, so it gets `429`. So far the limit is working.',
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
            caption: 'At 12:00:01.000 a new window starts and the counter goes back to 0, regardless of what happened 100 ms ago.',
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
            packets: [{ path: ['client', 'limiter', 'api'], label: '5 requests' }],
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
      text: 'Sliding windows fix the boundary problem. They always look at the **last** second or minute, measured back from now, instead of a calendar window.\n\nThe **sliding window log** stores the timestamp of every accepted request. On each new request, it drops timestamps older than the window and counts the rest. It allows the request only if the count is below the limit. It is exact: no one-second span ever contains more than the limit. The cost is memory. It stores one timestamp per request, per client, which adds up for large limits like 10,000 per hour.\n\nThe **sliding window counter** is a cheap approximation. It keeps only two counters: the previous window and the current one. It assumes the previous window’s requests were spread evenly. It weights the previous count by how much of it still overlaps the last second:',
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
      text: 'The estimate is not exact, because real requests are not spread evenly. In practice it is close, and it needs only two numbers per client. Implementations differ slightly in the comparison they use. The version above is the strict one: it allows the request only if it would not take the estimate over the limit.',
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
      kind: 'lab',
      lab: 'rate-limiter',
    },
    { kind: 'heading', text: 'Where to enforce limits' },
    {
      kind: 'list',
      items: [
        '**At the edge or API gateway**: this is one place to apply per-client limits before traffic reaches any service. It is also the cheapest place to reject traffic. See [Reverse proxies and API gateways](lesson:reverse-proxies-and-api-gateways).',
        '**In each service**: a service protects itself with its own limits, because it cannot assume every caller went through the gateway. Internal callers can overload it too.',
        '**Per endpoint**: tighter limits on expensive or sensitive operations, such as `POST /login` (to slow password guessing) or a costly report export.',
        '**At the client**: well-behaved clients throttle themselves and back off on `429`, as in [Timeouts, retries and backoff](lesson:timeouts-retries-and-backoff).',
      ],
    },
    { kind: 'heading', text: 'Rate limiting across many servers' },
    {
      kind: 'text',
      text: 'With one gateway, counters can live in its memory. With ten gateway instances behind a load balancer, each one only sees a tenth of a client’s requests. If each kept its own count, the client would effectively get ten times the limit. The usual fix is to keep counters in a **shared store** such as Redis. Redis is the in-memory key-value store from [Stateless services and sessions](lesson:stateless-services-and-sessions).\n\nThe shared store brings a new problem: two gateways updating the same counter at the same moment. If each one **reads** the counter, decides, and then **writes** it back, their updates can overlap. This is the same lost-update problem you saw in [Transactions and ACID](lesson:transactions-and-acid), now on a counter.',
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
            caption: 'The limit is 100 requests per minute. This client has used 99, so exactly one more should be allowed.',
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
            caption: 'Each gateway reads the counter. Neither has written yet, so both see 99, and both conclude "99 is under 100, allow it".',
            focus: ['gw1', 'gw2', 'redis'],
            activeEdges: ['g1-r', 'g2-r'],
            nodeState: { gw1: { badge: 'read 99' }, gw2: { badge: 'read 99' }, redis: { badge: 'count = 99' } },
            packets: [
              { path: ['redis', 'gw1'], label: '99', tone: 'data' },
              { path: ['redis', 'gw2'], label: '99', tone: 'data' },
            ],
          },
          {
            title: 'Both write 100: one request too many',
            caption: 'Each gateway writes back 99 + 1 = 100 and lets its request through. The counter says 100, but **101** requests were allowed. When many requests arrive at once, the overshoot can be much larger.',
            focus: ['gw1', 'gw2', 'redis'],
            activeEdges: ['g1-r', 'g2-r'],
            nodeState: { gw1: { tone: 'error', badge: 'allowed' }, gw2: { tone: 'error', badge: 'allowed' }, redis: { tone: 'error', badge: 'count = 100' } },
            packets: [
              { path: ['gw1', 'redis'], label: 'SET 100' },
              { path: ['gw2', 'redis'], label: 'SET 100' },
            ],
            inspect: [{ label: 'What happened', content: 'gw1: GET  -> 99\ngw2: GET  -> 99\ngw1: SET 100   (allows request A)\ngw2: SET 100   (allows request B)\n\n101 requests allowed, counter shows 100' }],
          },
          {
            title: 'The fix: one atomic increment',
            caption: 'Rewind. This time each gateway sends a single `INCR`, which adds 1 and returns the new value in one indivisible step. Redis runs them one after the other.',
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
            caption: 'Gateway 1 gets 100 back: allowed. Gateway 2 gets 101: over the limit, so it answers `429`. Exactly 100 requests got through.',
            focus: ['client', 'gw1', 'gw2', 'redis'],
            activeEdges: ['g1-r', 'g2-r', 'c-g2'],
            nodeState: { gw1: { tone: 'ok', badge: 'got 100: allow' }, gw2: { tone: 'warn', badge: 'got 101: 429' }, redis: { tone: 'ok', badge: 'count = 101' } },
            packets: [
              { path: ['redis', 'gw1'], label: '100', tone: 'data' },
              { path: ['redis', 'gw2'], label: '101', tone: 'data' },
              { path: ['gw2', 'client'], label: '429', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Redis', content: 'gw1: INCR rl:k_42:202611291200  -> 100\ngw2: INCR rl:k_42:202611291200  -> 101\n\nallow if result <= 100' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The counter also needs to expire, so old windows do not fill up memory. `EXPIRE` gives a key a time to live, after which Redis deletes it. Calling `INCR` and then `EXPIRE` as two separate commands leaves a gap. If the gateway crashes in between, the key never expires.\n\nA small **Lua script** fixes that. Lua is a small programming language that Redis can run inside the server. Redis runs each script as one atomic unit: no other command can run in the middle of it. More complex algorithms, like a token bucket or a sliding window, work the same way. The whole read, calculate and write runs inside one script.',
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
      kind: 'callout',
      tone: 'note',
      title: 'When the shared store is down',
      text: 'Every request now depends on Redis. If it is unreachable, you must choose. **Fail open** means allowing requests without limiting: the product stays up but unprotected. **Fail closed** means rejecting them: the product stays protected but is down. Many teams fail open for general API limits and fail closed for security limits like login attempts. Some also keep a rough local limit in each instance as a backstop.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Stripe’s rate limiters',
      text: 'In a March 2017 engineering post, [Scaling your API with rate limiters](https://stripe.com/blog/rate-limiters), Stripe described the limiters in front of its API. It wrote "We use the token bucket algorithm to do rate limiting" and "We implement our rate limiters using Redis."\n\nOne is a request rate limiter that "restricts each user to N requests per second". Another is a concurrent requests limiter: "You can only have 20 API requests in progress at the same time". Stripe also described two load shedders. They reserve servers and workers for critical requests by turning away less important ones when the system is busy. Stripe also chose to fail open: "any coding or operational errors would fail open and the API would still stay functional."',
    },
    { kind: 'heading', text: 'Telling clients they are limited' },
    {
      kind: 'text',
      text: 'The standard response is **`429 Too Many Requests`**. It may include a **`Retry-After`** header, giving either a number of seconds or an HTTP date after which the client can try again. Good clients wait at least that long.\n\nMany APIs also report the limit on every response so clients can slow down before hitting it. Header names and meanings vary. `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset` are a common convention. But APIs disagree on whether "reset" is a timestamp or a number of seconds. The IETF, the body that publishes internet standards such as HTTP, has ongoing work on standard `RateLimit` header fields. Still, many APIs still use their own names, so treat these as conventions and check each API’s documentation.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'GitHub’s documented limits',
      text: 'GitHub publishes its REST API limits in its [documentation](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api). As documented in 2026, unauthenticated requests are limited to 60 per hour and counted per IP address. An authenticated user gets 5,000 per hour. Every response carries `x-ratelimit-limit`, `x-ratelimit-remaining` and `x-ratelimit-reset`. GitHub defines the reset value as a time "in UTC epoch seconds", meaning seconds since January 1, 1970. It is not a number of seconds to wait. When the limit is exceeded, GitHub answers `403` or `429` with `x-ratelimit-remaining: 0`. That is another reminder to read each API’s documentation.',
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
      kind: 'think',
      question: 'Your public API allows 1,000 requests per hour per key, using a fixed window aligned to the clock hour. A customer complains that their nightly job sometimes overloads your database right around midnight even though they "stay within the limit". What is going on, and what would you change?',
      answer: 'The job likely sends most of its 1,000 requests at the end of one hour and the start of the next. So the database sees up to 2,000 requests in a few minutes. This is the fixed-window boundary problem. Switching to a sliding window (log or counter) caps any rolling hour at 1,000. A token bucket with a modest capacity would also spread the load. It allows only a small burst, then about 1,000 per hour (one every 3.6 seconds).',
    },
  ],
  takeaways: [
    'Rate limiting protects against overload and abuse, keeps clients fair, and controls cost. Choose the key carefully: API key, user ID or IP, each with limitations.',
    '**Token bucket**: refill rate sets the average, capacity sets the largest burst. **Leaky bucket** queues requests and drains them at a fixed rate.',
    'A **fixed window** is simple but can let through up to 2x the limit around a boundary. **Sliding windows** fix this: the log exactly, the counter approximately and cheaply.',
    'Across many servers, keep counters in a shared store and update them **atomically** (`INCR`, or a Lua script), never read-then-write.',
    'Reject with `429 Too Many Requests` and `Retry-After`. `X-RateLimit-*` style headers are useful but are conventions, not a single settled standard.',
  ],
  explainIt:
    'I rate limit per API key or user at the gateway. Services keep their own limits too, because they cannot assume every caller went through the gateway. I usually reach for a token bucket: the refill rate sets the sustained rate, and the capacity sets how big a burst we tolerate. A fixed window is simpler but can let through twice the limit around a boundary. With many gateway instances, the counters live in Redis and are updated atomically with INCR or a Lua script. Read-then-write would let simultaneous requests slip past the limit. Rejected requests get 429 with a Retry-After header. We also decide up front whether to fail open or closed if Redis is down.',
  references: [
    {
      title: 'Scaling your API with rate limiters',
      url: 'https://stripe.com/blog/rate-limiters',
      source: 'Stripe blog',
      note: 'Four kinds of limiters Stripe runs in production, with token buckets in Redis. Intermediate.',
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
