import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: a hung dependency ---------- */

const users: DiagramNode = {
  id: 'users',
  label: 'Users',
  kind: 'user',
  x: 90,
  y: 160,
  w: 110,
  info: 'People using the shop. Some are checking out, others are just browsing products.',
};

const api: DiagramNode = {
  id: 'api',
  label: 'Shop API',
  sublabel: '4 worker threads',
  kind: 'server',
  x: 360,
  y: 160,
  w: 170,
  info: 'Handles every request with a small, fixed pool of worker threads. We show 4 to keep it simple. Real servers have more, but the limit is just as real. A thread is one independent line of work inside the server program. It stays busy until its request finishes, even if it is only waiting.',
};

const payments: DiagramNode = {
  id: 'payments',
  label: 'Payments',
  sublabel: 'external provider',
  kind: 'service',
  x: 660,
  y: 90,
  w: 160,
  info: 'A payment provider the shop calls during checkout. Today it has a problem: it accepts connections but never answers.',
};

const catalog: DiagramNode = {
  id: 'catalog',
  label: 'Catalog DB',
  sublabel: 'healthy',
  kind: 'database',
  x: 660,
  y: 240,
  w: 160,
  info: 'Holds product data. It is perfectly healthy throughout this story.',
};

/* ---------- Diagram 2: deadline propagation ---------- */

const dlClient: DiagramNode = {
  id: 'client',
  label: 'Mobile app',
  kind: 'mobile',
  x: 85,
  y: 150,
  w: 140,
  info: 'Gives up on the whole operation after 2 seconds and shows the user an error.',
};

const dlGateway: DiagramNode = {
  id: 'gateway',
  label: 'API gateway',
  kind: 'gateway',
  x: 280,
  y: 150,
  w: 150,
  info: 'Receives the request, does its own work, and forwards it with the time that is left.',
};

const dlOrders: DiagramNode = {
  id: 'orders',
  label: 'Orders',
  kind: 'service',
  x: 490,
  y: 150,
  w: 130,
  info: 'Creates the order. It reads the remaining deadline and passes a smaller one to the database call.',
};

const dlDb: DiagramNode = {
  id: 'db',
  label: 'Orders DB',
  kind: 'database',
  x: 700,
  y: 150,
  w: 140,
  info: 'Stores orders. Many database clients let you set a per-query timeout, which can be derived from the remaining deadline.',
};

/* ---------- Diagram 3: retry storm ---------- */

const rsClient: DiagramNode = {
  id: 'client',
  label: 'Client',
  kind: 'browser',
  x: 85,
  y: 150,
  w: 120,
  info: 'Makes one request and retries up to 3 attempts in total.',
};

const rsApi: DiagramNode = {
  id: 'api',
  label: 'API',
  kind: 'server',
  x: 285,
  y: 150,
  w: 120,
  info: 'Calls the Orders service and also retries up to 3 attempts in total.',
};

const rsOrders: DiagramNode = {
  id: 'orders',
  label: 'Orders',
  kind: 'service',
  x: 485,
  y: 150,
  w: 120,
  info: 'Calls the database and also retries up to 3 attempts in total.',
};

const rsDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  kind: 'database',
  x: 690,
  y: 150,
  w: 130,
  info: 'Already overloaded. Every extra query makes it slower, which causes more timeouts, which causes more retries.',
};

/* ---------- Diagram 4: backoff with Retry-After ---------- */

const boClient: DiagramNode = {
  id: 'client',
  label: 'Client',
  sublabel: 'uses backoff',
  kind: 'service',
  x: 160,
  y: 140,
  w: 170,
  info: 'A service calling an API. It allows at most 4 attempts, waits longer after each failure, and honors `Retry-After` when the server sends it.',
};

const boApi: DiagramNode = {
  id: 'api',
  label: 'Inventory API',
  kind: 'server',
  x: 620,
  y: 140,
  w: 160,
  info: 'An API that is briefly overloaded and then rate limits this client. That means it refuses extra requests from this client for a short time, because the client is sending more than its allowed share.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Every call over a network can fail in three ways. It can get an error back, get no answer at all, or get an answer far too late. The first is easy to handle. The second and third are the dangerous ones. By default, many clients will wait a very long time, sometimes forever.\n\nThis lesson covers the two most basic defenses in any distributed system. A **timeout** means you stop waiting. A **retry** means you try again. You will also see how to retry without turning a small problem into an outage.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'If you phone a shop and nobody picks up, you hang up after a minute instead of holding the phone all day (a timeout). You try again a bit later, and if it is still busy you wait longer before the next try (backoff). If everyone in town redialed in the same second, the line would stay jammed. So each person waits a slightly different amount (jitter).',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Timeout', meaning: 'The maximum time a caller will wait for a response before giving up and treating the call as failed.' },
        { term: 'Deadline', meaning: 'An absolute point in time by which the whole operation must finish. It is passed along so every service knows how much time is left.' },
        { term: 'Retry', meaning: 'Sending the same request again after a failure, in the hope that the failure was temporary.' },
        { term: 'Exponential backoff', meaning: 'Waiting longer before each retry, typically doubling the wait each time.' },
        { term: 'Jitter', meaning: 'Randomness added to the wait so that many clients do not retry at the same instant.' },
      ],
    },
    { kind: 'heading', text: 'Why every network call needs a timeout' },
    {
      kind: 'text',
      text: 'A server handles requests with limited resources. The most important one is its **worker threads**. A thread is one independent line of work inside the server program. It takes a request, runs the code, waits for any calls it makes, and sends the response. Each thread costs memory, so most servers create a fixed number of them up front. This fixed set is called a **thread pool**. Think of a restaurant with 4 waiters. Each waiter serves one table at a time, and a fifth party has to wait at the door until a waiter is free.\n\nThe same idea applies to a **connection pool**. It is a fixed set of already-open connections to the database, which requests borrow and give back. A request holds its thread, pooled connections and memory until it finishes. If a dependency stops answering and the call has no timeout, the request never finishes. Neither does the next one. Step through what happens to a shop when its payment provider hangs.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A hung dependency with no timeout',
        width: 800,
        height: 310,
        nodes: [users, api, payments, catalog],
        edges: [
          { id: 'u-a', from: 'users', to: 'api' },
          { id: 'a-p', from: 'api', to: 'payments' },
          { id: 'a-c', from: 'api', to: 'catalog' },
        ],
        steps: [
          {
            title: 'A checkout request arrives',
            caption: 'A user clicks "Pay". The Shop API gives the request one of its 4 worker threads and calls the payment provider.',
            focus: ['users', 'api', 'payments'],
            activeEdges: ['u-a', 'a-p'],
            nodeState: { api: { tone: 'busy', badge: '1/4 threads busy' } },
            packets: [{ path: ['users', 'api', 'payments'], label: 'POST /charges' }],
          },
          {
            title: 'The provider never answers',
            caption: 'The provider accepted the connection but is stuck. With no timeout, thread 1 waits forever. As far as the API can tell, nothing has failed yet.',
            focus: ['api', 'payments'],
            nodeState: { payments: { tone: 'error', badge: 'hung' }, api: { tone: 'busy', badge: '1/4 threads busy', note: 'thread 1 waiting…' } },
          },
          {
            title: 'More checkouts pile up',
            caption: 'Three more users click "Pay". Each request takes a thread and waits on the same hung call. All 4 threads are now stuck.',
            focus: ['users', 'api', 'payments'],
            activeEdges: ['u-a', 'a-p'],
            nodeState: { payments: { tone: 'error', badge: 'hung' }, api: { tone: 'error', badge: '4/4 threads busy', note: 'all waiting on Payments' } },
            packets: [
              { path: ['users', 'api', 'payments'], label: 'POST /charges' },
              { path: ['users', 'api', 'payments'], label: 'POST /charges', delay: 0.5 },
              { path: ['users', 'api', 'payments'], label: 'POST /charges', delay: 1 },
            ],
          },
          {
            title: 'Browsing breaks too',
            caption: 'A user just wants to view a product, which only needs the healthy Catalog DB. There is no free thread, so the request waits in a queue and then fails. A payment problem has taken down the whole shop.',
            focus: ['users', 'api', 'catalog'],
            activeEdges: ['u-a'],
            nodeState: {
              api: { tone: 'error', badge: '4/4 threads busy' },
              catalog: { tone: 'ok', badge: 'idle', note: 'healthy, but never called' },
              users: { tone: 'error', note: 'GET /products/7 fails' },
            },
            packets: [{ path: ['users', 'api'], label: 'GET /products/7', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 503 Service Unavailable\nContent-Type: application/json\n\n{ "error": "server busy, try again later" }' }],
          },
          {
            title: 'Now with a 2-second timeout',
            caption: 'Rewind and add a timeout to the payment call. After 2 seconds the API stops waiting, frees the thread, and tells the user payment is unavailable right now.',
            focus: ['users', 'api', 'payments'],
            activeEdges: ['u-a', 'a-p'],
            nodeState: { payments: { tone: 'error', badge: 'hung' }, api: { tone: 'warn', badge: 'timed out' } },
            packets: [{ path: ['api', 'users'], label: '503 try later', tone: 'error' }],
            inspect: [{ label: 'API log', content: '12:04:31.200 POST /charges -> payments\n12:04:33.200 payments call timed out after 2000 ms\n12:04:33.201 responded 503, thread released' }],
          },
          {
            title: 'Threads stay available',
            caption: 'Each stuck checkout now holds a thread for at most 2 seconds, so browsing keeps working. Checkout is degraded, but the failure no longer spreads.',
            focus: ['users', 'api', 'catalog'],
            activeEdges: ['u-a', 'a-c'],
            nodeState: { api: { tone: 'ok', badge: '1/4 threads busy' }, catalog: { tone: 'ok', badge: 'serving' } },
            packets: [
              { path: ['users', 'api', 'catalog'], label: 'GET /products/7' },
              { path: ['catalog', 'api', 'users'], label: '200 OK', tone: 'response', delay: 2 },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Defaults are often "wait forever"',
      text: 'Many HTTP clients and database drivers ship with no timeout, or a very long one, unless you set it. Check every client library you use. A timeout also needs to cover the whole call: connecting, sending, and reading the response. Many libraries split it in two. A **connect timeout** is how long to wait for the connection to open. A **read timeout** is how long to wait for data. Set both.',
    },
    { kind: 'heading', text: 'Choosing a timeout' },
    {
      kind: 'text',
      text: 'Too long, and a sick dependency ties up your resources. Too short, and you abandon requests that would have succeeded, then retry them and add load. The best guide is the dependency’s **observed latency percentiles**. The p99 latency is the time that 99% of calls finish within. If the p99 is 180 ms and the p99.9 is 400 ms, a timeout around 500 ms lets almost every healthy call finish. It still cuts off the stuck ones.\n\nPer-call timeouts are not enough on their own. Say the API gateway gives a request 2 seconds, and three services in a row each use a 2-second timeout. The work at the bottom might still be running long after the user gave up. The fix is to **propagate a deadline** downstream. Each service passes along how much time is left, and nobody starts work that cannot finish in time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Propagating a 2-second deadline',
        width: 800,
        height: 290,
        nodes: [dlClient, dlGateway, dlOrders, dlDb],
        edges: [
          { id: 'c-g', from: 'client', to: 'gateway' },
          { id: 'g-o', from: 'gateway', to: 'orders' },
          { id: 'o-d', from: 'orders', to: 'db' },
        ],
        steps: [
          {
            title: 'The client sets a budget',
            caption: 'The app will wait 2,000 ms in total for "place order". It sends the request to the gateway.',
            focus: ['client', 'gateway'],
            activeEdges: ['c-g'],
            nodeState: { client: { badge: 'budget 2000 ms' } },
            packets: [{ path: ['client', 'gateway'], label: 'POST /orders' }],
          },
          {
            title: 'The gateway spends some of it',
            caption: 'Checking who the caller is and routing the request take 150 ms. That identity check is called authentication, covered in [Authentication and authorization](lesson:authentication-and-authorization). The gateway forwards the request with the 1,850 ms that remain.',
            focus: ['gateway', 'orders'],
            activeEdges: ['g-o'],
            nodeState: { gateway: { tone: 'busy', badge: 'used 150 ms' } },
            packets: [{ path: ['gateway', 'orders'], label: '1850 ms left' }],
            inspect: [
              {
                label: 'gRPC request metadata',
                content: ':method POST\n:path /orders.v1.Orders/Create\ngrpc-timeout: 1850m\n\n("m" means milliseconds. gRPC carries\nthe deadline with every call.)',
              },
            ],
          },
          {
            title: 'Orders passes a smaller deadline on',
            caption: 'Orders spends 200 ms validating the cart, then sets the database query timeout from what is left: 1,650 ms, minus a little to leave time to respond.',
            focus: ['orders', 'db'],
            activeEdges: ['o-d'],
            nodeState: { orders: { tone: 'busy', badge: 'used 200 ms' } },
            packets: [{ path: ['orders', 'db'], label: 'INSERT …' }],
            inspect: [{ label: 'Remaining budget', content: '2000 ms  set by the client\n- 150 ms  gateway\n- 200 ms  orders\n= 1650 ms left for the database call' }],
          },
          {
            title: 'The database is slow today',
            caption: 'The query is still running when Orders’ deadline expires. Orders cancels it and returns `DEADLINE_EXCEEDED`, gRPC’s status code for “ran out of time”. It does not wait for a result nobody will use.',
            focus: ['orders', 'db'],
            activeEdges: ['o-d'],
            nodeState: { db: { tone: 'warn', badge: 'slow' }, orders: { tone: 'warn', badge: 'deadline hit' } },
            packets: [{ path: ['orders', 'gateway'], label: 'DEADLINE_EXCEEDED', tone: 'error' }],
          },
          {
            title: 'Everyone stops at the same time',
            caption: 'The gateway passes the failure up, and the app shows an error close to its 2-second limit. No service kept working after the user had already given up.',
            focus: ['client', 'gateway'],
            activeEdges: ['c-g'],
            nodeState: { client: { tone: 'error', badge: 'error at ~2 s' } },
            packets: [{ path: ['gateway', 'client'], label: '504', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 504 Gateway Timeout\nContent-Type: application/json\n\n{ "error": "order service timed out" }' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'What to retry, and what not to' },
    {
      kind: 'text',
      text: 'A retry only helps if the failure is **transient**: likely to go away on its own. Retrying a request that is wrong just wastes work. Retrying a request that is not safe to repeat can do real damage.',
    },
    {
      kind: 'table',
      columns: ['Failure', 'Retry?', 'Why'],
      rows: [
        ['Connection refused or reset, timeout', 'Yes, if safe to repeat', '“Refused” means no program was listening on that port, for example because the server process is restarting. “Reset” means the other side cut the connection off abruptly. Often a restarting instance or a network blip. But a timeout does not tell you whether the server did the work.'],
        ['`503 Service Unavailable`', 'Yes, with backoff', 'The server is temporarily overloaded or down. Honor `Retry-After` if present: a response header in which the server says how long to wait before trying again.'],
        ['`429 Too Many Requests`', 'Yes, after waiting', 'You are being **rate limited**: the server caps how many requests each client may send in a period, and you went over (see [Rate limiting](lesson:rate-limiting)). Wait at least as long as `Retry-After` says.'],
        ['`502 Bad Gateway`, `504 Gateway Timeout`', 'Usually, with backoff', 'A proxy could not get a good answer from the server behind it.'],
        ['`500 Internal Server Error`', 'With care', 'May be a bug that fails every time. Many teams retry at most once, and only for operations that are safe to repeat.'],
        ['`400`, `401`, `403`, `404`, `422`', 'No', 'The request itself is wrong or not allowed. Sending it again gives the same answer.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Only retry what is safe to repeat',
      text: 'If a `POST /charges` times out, the charge may have gone through and only the response was lost. Retrying blindly can charge the customer twice. Retry automatically only in two cases. The first is **idempotent** operations: repeating them has the same effect as doing them once. By HTTP’s definition, `GET`, `PUT` and `DELETE` are idempotent. The second is operations protected by an **idempotency key**, which the server uses to recognize and ignore duplicates. See [Delivery guarantees and idempotency](lesson:delivery-guarantees-and-idempotency).',
    },
    { kind: 'heading', text: 'Retry storms: when every layer retries' },
    {
      kind: 'text',
      text: 'Retries feel safe when you add them to one service. The trouble starts when every layer adds them independently. The attempts **multiply**, and they all land on the component that is already struggling.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Three layers, three attempts each',
        width: 800,
        height: 290,
        nodes: [rsClient, rsApi, rsOrders, rsDb],
        edges: [
          { id: 'c-a', from: 'client', to: 'api' },
          { id: 'a-o', from: 'api', to: 'orders' },
          { id: 'o-d', from: 'orders', to: 'db' },
        ],
        steps: [
          {
            title: 'The database is overloaded',
            caption: 'The database is close to its limit and some queries are timing out. Each layer is configured to make up to 3 attempts in total.',
            focus: ['db'],
            nodeState: { db: { tone: 'warn', badge: 'CPU 95%' } },
          },
          {
            title: 'One user request',
            caption: 'The client sends a single request to the API.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { client: { badge: '1 request' }, db: { tone: 'warn', badge: 'CPU 95%' } },
            packets: [{ path: ['client', 'api'], label: 'GET /orders' }],
          },
          {
            title: 'The API tries 3 times',
            caption: 'Each call to Orders fails, so the API makes 3 attempts. That is 3 requests to Orders for one user request.',
            focus: ['api', 'orders'],
            activeEdges: ['a-o'],
            nodeState: { api: { badge: '3 attempts' }, db: { tone: 'warn', badge: 'CPU 95%' } },
            packets: [
              { path: ['api', 'orders'], label: 'try 1' },
              { path: ['api', 'orders'], label: 'try 2', delay: 0.6 },
              { path: ['api', 'orders'], label: 'try 3', delay: 1.2 },
            ],
          },
          {
            title: 'Orders tries 3 times for each',
            caption: 'For each of those 3 requests, Orders makes up to 3 database attempts. The database now sees 3 × 3 = **9** queries for one user request.',
            focus: ['orders', 'db'],
            activeEdges: ['o-d'],
            nodeState: { orders: { badge: '3 × 3 attempts' }, db: { tone: 'error', badge: '9 queries' } },
            packets: [
              { path: ['orders', 'db'], label: 'query' },
              { path: ['orders', 'db'], label: 'query', delay: 0.3 },
              { path: ['orders', 'db'], label: 'query', delay: 0.6 },
              { path: ['orders', 'db'], label: 'query', delay: 0.9 },
              { path: ['orders', 'db'], label: 'query', delay: 1.2 },
            ],
          },
          {
            title: 'The client retries the whole thing',
            caption: 'The client also gets an error and retries twice more. The database can receive up to 3 × 3 × 3 = **27** queries for what the user saw as one click.',
            focus: ['client', 'api', 'orders', 'db'],
            activeEdges: ['c-a', 'a-o', 'o-d'],
            nodeState: { client: { badge: '3 attempts' }, db: { tone: 'error', badge: 'up to 27x load' } },
            packets: [
              { path: ['client', 'api', 'orders', 'db'], label: 'retry' },
              { path: ['client', 'api', 'orders', 'db'], label: 'retry', delay: 1 },
            ],
            inspect: [{ label: 'Amplification', content: 'attempts at the bottom = 3 × 3 × 3 = 27\n\nWith 1,000 users/s hitting errors, the database\ncould receive up to 27,000 queries/s instead\nof 1,000. It cannot recover under that load.' }],
          },
          {
            title: 'The fix: retry in one place',
            caption: 'Retry at one layer only, often the one closest to the failing dependency. The other layers **fail fast**: they pass the error straight up instead of trying again. Add backoff and a retry budget (both explained below), and stop retrying when the deadline is spent.',
            focus: ['orders', 'db'],
            activeEdges: ['o-d'],
            nodeState: { api: { badge: 'no retries' }, client: { badge: 'no auto retry' }, orders: { tone: 'ok', badge: 'retries 2x' }, db: { tone: 'warn', badge: 'max 3x load' } },
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'How Amazon sets timeouts and where it retries',
      text: 'The Amazon Builders’ Library article [Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) describes the same two rules from this lesson. For timeouts, Amazon picks "an acceptable rate of false timeouts (such as 0.1%)". It then uses the matching latency percentile of the dependency, which for 0.1% is p99.9. For retries, it works through a five-layer call stack where each layer retries 3 times. That multiplies database load by 243 (3⁵). The article states that its best practice for low-cost operations is "to retry at a single point in the stack."',
    },
    { kind: 'heading', text: 'Exponential backoff with jitter' },
    {
      kind: 'text',
      text: 'If a server is overloaded, retrying immediately makes it worse. **Exponential backoff** waits longer after each failed attempt, giving the server room to recover. Here is a common formula. The cap stops the waits from growing forever:\n\n`wait = min(cap, base × 2^(attempt − 1))`\n\nBackoff alone has a problem. Say a thousand clients all failed at the same moment. They all wait 100 ms, then all retry at the same moment, then all wait 200 ms, and so on. They hit the server in synchronized waves. **Jitter** fixes this by making the wait random. With "full jitter", each client sleeps a random time between zero and the backoff value:\n\n`wait = random(0, min(cap, base × 2^(attempt − 1)))`',
    },
    {
      kind: 'table',
      caption: 'Delays with base = 100 ms and cap = 10 s. Full jitter picks a random wait in the range shown.',
      columns: ['Retry number', 'Backoff (no jitter)', 'Full jitter: wait is random in'],
      rows: [
        ['1', '100 ms', '0–100 ms'],
        ['2', '200 ms', '0–200 ms'],
        ['3', '400 ms', '0–400 ms'],
        ['4', '800 ms', '0–800 ms'],
        ['5', '1.6 s', '0–1.6 s'],
        ['6', '3.2 s', '0–3.2 s'],
        ['7', '6.4 s', '0–6.4 s'],
        ['8 and later', '10 s (capped)', '0–10 s'],
      ],
    },
    {
      kind: 'code',
      language: 'ts',
      caption: 'A retry loop with a limit, full jitter, an overall deadline and Retry-After support. Simplified: real clients also check the error type before retrying.',
      code: `async function callWithRetry(send: () => Promise<Response>, deadline: number) {
  const base = 100, cap = 10_000, maxAttempts = 4;
  for (let attempt = 1; ; attempt++) {
    const res = await send();
    const retryable = res.status === 429 || res.status === 503;
    if (!retryable || attempt === maxAttempts) return res;

    let wait = Math.random() * Math.min(cap, base * 2 ** (attempt - 1));
    const retryAfter = Number(res.headers.get('Retry-After'));
    if (retryAfter > 0) wait = Math.max(wait, retryAfter * 1000);

    if (Date.now() + wait > deadline) return res; // no time left: give up
    await new Promise((r) => setTimeout(r, wait));
  }
}`,
    },
    {
      kind: 'text',
      text: 'Here is that loop in action against an API that is briefly overloaded and then rate limits the client. Note the `Retry-After` header. Its value is a number of **seconds**, though it may also be an HTTP date. The client waits at least that long.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Retrying with backoff and Retry-After',
        width: 800,
        height: 280,
        nodes: [boClient, boApi],
        edges: [{ id: 'c-a', from: 'client', to: 'api' }],
        steps: [
          {
            title: 'Attempt 1',
            caption: 'The client asks for stock levels. This is a `GET`, so it is safe to repeat.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { client: { badge: 'attempt 1/4' } },
            packets: [{ path: ['client', 'api'], label: 'GET /stock/sku-7' }],
          },
          {
            title: '503: the server is overloaded',
            caption: 'The API is briefly overloaded and answers `503`. It is transient, so the client will retry.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { api: { tone: 'warn', badge: 'overloaded' } },
            packets: [{ path: ['api', 'client'], label: '503', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 503 Service Unavailable\nContent-Type: application/json\n\n{ "error": "temporarily overloaded" }' }],
          },
          {
            title: 'Wait about 100 ms',
            caption: 'Backoff for retry 1 is 100 ms. With full jitter the client picks a random wait between 0 and 100 ms: this time, 63 ms.',
            focus: ['client'],
            nodeState: { client: { tone: 'busy', badge: 'sleep 63 ms' } },
            inspect: [{ label: 'Client log', content: 'attempt 1: 503\nbackoff = min(10000, 100 × 2^0) = 100 ms\njittered wait = random(0, 100) = 63 ms' }],
          },
          {
            title: 'Attempt 2 is rate limited',
            caption: 'The retry reaches the API, which now says this client is sending too much: `429` with `Retry-After: 2`.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { client: { badge: 'attempt 2/4' }, api: { tone: 'warn', badge: 'rate limiting' } },
            packets: [
              { path: ['client', 'api'], label: 'GET /stock/sku-7' },
              { path: ['api', 'client'], label: '429', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 429 Too Many Requests\nRetry-After: 2\nContent-Type: application/json\n\n{ "error": "rate limit exceeded" }' }],
          },
          {
            title: 'Honor Retry-After',
            caption: 'Backoff for retry 2 would be at most 200 ms, but the server asked for 2 seconds. The client waits the longer of the two.',
            focus: ['client'],
            nodeState: { client: { tone: 'busy', badge: 'sleep 2000 ms' } },
            inspect: [{ label: 'Client log', content: 'attempt 2: 429, Retry-After: 2\njittered backoff = random(0, 200) = 140 ms\nwait = max(140 ms, 2000 ms) = 2000 ms' }],
          },
          {
            title: 'Attempt 3 succeeds',
            caption: 'After waiting, the third attempt gets `200 OK`. Total extra delay was about 2 seconds, and the client never hammered the struggling server.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { client: { tone: 'ok', badge: 'attempt 3/4' }, api: { tone: 'ok', badge: 'recovered' } },
            packets: [
              { path: ['client', 'api'], label: 'GET /stock/sku-7' },
              { path: ['api', 'client'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "sku": "sku-7", "in_stock": 14 }' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Retry budgets' },
    {
      kind: 'text',
      text: 'Limiting attempts per request, say to at most 3, is not enough during a big outage. If every request fails, a 3-attempt policy still triples the load. A **retry budget** caps retries as a share of normal traffic. For example, a client may add retries worth at most 10% of its successful requests over the last minute. When the dependency is healthy, the occasional failure gets retried. When it is badly broken, the budget runs out quickly and the client stops adding load.\n\nA concrete case: a client sends 1,000 requests a minute and 990 succeed. A 10% budget allows at most 99 retries in that minute. If the dependency goes fully down and all 1,000 fail, the budget is quickly spent. The client then sends close to its normal 1,000 requests instead of 3,000.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Retry budgets in Google’s SRE book',
      text: 'The [Handling Overload](https://sre.google/sre-book/handling-overload/) chapter of Google’s Site Reliability Engineering book (2016) describes both limits. The first is per request: "If a request has already failed three times, we let the failure bubble up to the caller."\n\nThe second is per client. Retries are tracked as a ratio of requests, and "a request will only be retried as long as this ratio is below 10%." The chapter also says requests should be retried only at the layer immediately above the one rejecting them. Its reason: "if multiple layers retried, we’d have a combinatorial explosion."',
    },
    {
      kind: 'list',
      items: [
        '**Cap attempts** per request (often 2–4 in total).',
        '**Cap retries overall** with a budget, so an outage cannot multiply traffic.',
        '**Stop at the deadline**: never retry if there is not enough time left for the attempt to finish.',
        '**Retry in one layer**, not every layer.',
        '**Make the operation safe to repeat** first, with idempotency or idempotency keys.',
      ],
    },
    {
      kind: 'think',
      question: 'A dependency usually answers in 50 ms, but it is down. Your service retries up to 3 attempts with no backoff, and each attempt waits for a 2-second timeout. What happens to your service’s own latency and capacity?',
      answer: 'Each request now takes up to 3 × 2 = 6 seconds before failing. It holds a thread or connection the whole time. Your service’s capacity for other work collapses, the same way as in the first diagram, just more slowly. Several things help: shorter timeouts based on real percentiles, fewer attempts with backoff, a deadline, and the circuit breaker from the next lesson. The circuit breaker’s idea is simple: once the dependency is clearly down, stop calling it for a while.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'Timeouts and retries handle individual calls. When a dependency is down for minutes, you want to stop calling it altogether and protect the rest of the system. That is the job of [Circuit breakers and bulkheads](lesson:circuit-breakers-and-bulkheads), next.',
    },
  ],
  takeaways: [
    'Every network call needs a **timeout**. Without one, a hung dependency ties up threads and connections until your whole service stops.',
    'Base timeouts on the dependency’s observed latency percentiles, and **propagate a deadline** so downstream work stops when the caller gives up.',
    'Retry only **transient** failures: timeouts, `503`, and `429` after `Retry-After`. Never retry `400`, `401`, `403` or `404`. Only retry operations that are idempotent or protected by an idempotency key.',
    'Retries at every layer **multiply**: 3 attempts at 3 layers can mean 27 calls at the bottom. Retry in one place.',
    'Use **exponential backoff with jitter** and a **retry budget** so retries help recovery instead of preventing it.',
  ],
  explainIt:
    'Every remote call gets a timeout. Otherwise a dependency that hangs will hold our threads until the whole service is stuck. I set timeouts from the dependency’s p99 or p99.9 latency, and pass a deadline downstream so nobody keeps working after the user has given up. We only retry transient failures like timeouts, 503s and 429s, and we honor Retry-After. We only retry idempotent requests or ones with an idempotency key. Retries use exponential backoff with full jitter and happen in a single layer. A retry budget caps them, so an outage can’t multiply our traffic into a retry storm.',
  references: [
    {
      title: 'Timeouts, retries, and backoff with jitter',
      url: 'https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter',
      source: 'Amazon Builders’ Library',
      note: 'How Amazon chooses timeouts, limits retries and adds jitter in practice. Intermediate.',
    },
    {
      title: 'Handling Overload',
      url: 'https://sre.google/sre-book/handling-overload/',
      source: 'Google SRE book',
      note: 'Per-request and per-client retry budgets, and why only one layer should retry.',
    },
    {
      title: 'Deadlines',
      url: 'https://grpc.io/docs/guides/deadlines/',
      source: 'gRPC documentation',
      note: 'How gRPC sets deadlines and propagates them to downstream calls.',
    },
  ],
});
