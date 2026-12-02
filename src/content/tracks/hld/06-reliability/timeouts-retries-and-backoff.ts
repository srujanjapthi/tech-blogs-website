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
  info: 'People using the shop on sale day. Neha is checking out. Kabir is just looking at a product.',
};

const api: DiagramNode = {
  id: 'api',
  label: 'Shop API',
  sublabel: '4 worker threads',
  kind: 'server',
  x: 360,
  y: 160,
  w: 170,
  info: 'Handles every request with a small, fixed pool of worker threads. We show 4 to keep it simple. Real servers have more, but the limit is just as real. A thread stays busy until its request finishes, even if all it’s doing is waiting.',
};

const payments: DiagramNode = {
  id: 'payments',
  label: 'Payments',
  sublabel: 'external provider',
  kind: 'service',
  x: 660,
  y: 90,
  w: 160,
  info: 'The payment provider the shop calls during checkout. Today it has a problem: it accepts connections but never answers.',
};

const catalog: DiagramNode = {
  id: 'catalog',
  label: 'Catalog DB',
  sublabel: 'healthy',
  kind: 'database',
  x: 660,
  y: 240,
  w: 160,
  info: 'Holds the product data. It’s perfectly healthy throughout this story.',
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
  info: 'Receives the request, does its own work, and forwards the request with the time that’s left.',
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
  info: 'Stores orders. Many database clients let you set a timeout per query, which can be worked out from the remaining deadline.',
};

/* ---------- Diagram 3: retry storm ---------- */

const rsClient: DiagramNode = {
  id: 'client',
  label: 'Client',
  kind: 'browser',
  x: 85,
  y: 150,
  w: 120,
  info: 'Makes one request and retries, up to 3 attempts in total.',
};

const rsApi: DiagramNode = {
  id: 'api',
  label: 'API',
  kind: 'server',
  x: 285,
  y: 150,
  w: 120,
  info: 'Calls the Orders service and also retries, up to 3 attempts in total.',
};

const rsOrders: DiagramNode = {
  id: 'orders',
  label: 'Orders',
  kind: 'service',
  x: 485,
  y: 150,
  w: 120,
  info: 'Calls the database and also retries, up to 3 attempts in total.',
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
      text: 'It’s the first evening of a big sale. Neha has a pair of running shoes in her cart, ₹2,499, and she taps **Pay**. The spinner turns. And turns. Meanwhile Kabir, on the same app, only wants to look at a product page, and that won’t load either.\n\nNothing has crashed. The payment provider is up, it accepts connections, and then it never answers. That one silent dependency is about to take the whole shop down, browsing included.\n\nA network call can go wrong in three ways. You get an error back, you get no answer at all, or you get an answer far too late. Errors are easy to handle. Silence and slowness are the dangerous ones, because many clients will wait a very long time by default, sometimes forever. Two habits defend against them. A **timeout** means you stop waiting. A **retry** means you try again. The hard part is retrying without turning a small problem into an outage.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Calling a friend who doesn’t pick up',
      text: 'You call Rohan about tomorrow’s plan. It rings and rings. You don’t hold the phone for an hour: after about thirty seconds you hang up. That’s a **timeout**.\n\nA little later you try again. That’s a **retry**. Still no answer? You don’t redial every five seconds. If he’s busy, a flood of calls won’t free him any sooner. It just keeps his phone buzzing while he tries to finish. So you wait one minute, then two, then four. That’s **backoff**.\n\nNow picture twenty classmates trying to reach Rohan about the same exam. If everyone waits exactly two minutes, all twenty calls land in the same second, and nineteen of them hear "busy". If each waits a slightly different, random time, the calls spread out. That randomness is **jitter**.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Timeout', meaning: 'The longest a caller will wait for a response before giving up and treating the call as failed.' },
        { term: 'Deadline', meaning: 'A fixed point in time by which the whole operation must finish. It’s passed along, so every service knows how much time is left.' },
        { term: 'Retry', meaning: 'Sending the same request again after a failure, in the hope that the failure was temporary.' },
        { term: 'Exponential backoff', meaning: 'Waiting longer before each retry, usually doubling the wait each time.' },
        { term: 'Jitter', meaning: 'Randomness added to the wait, so that many clients don’t retry at the same instant.' },
      ],
    },
    { kind: 'heading', text: 'Why every network call needs a timeout' },
    {
      kind: 'text',
      text: 'Why would a stuck payment break Kabir’s product page? Because a server can only work on so many requests at once. Each request gets a **worker thread**: one independent line of work inside the server program. The thread takes the request, runs the code, waits for any calls it makes, and sends the response. Threads cost memory, so most servers create a fixed number of them up front. That fixed set is a **thread pool**.\n\nPicture a customer-care desk with 4 agents. Each handles one call at a time, and caller number five hears hold music until an agent is free. Now say every agent puts their caller on hold to phone a supplier, and the supplier never picks up. All four agents sit waiting, and every new caller gets hold music, even one with a two-second question.\n\nA **connection pool** works the same way: a fixed set of open database connections that requests borrow and give back. A request holds its thread, its connections and its memory until it finishes. If a call has no timeout and the other side never answers, the request never finishes. Neither does the next one. Here’s what that does to Neha’s shop.',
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
            caption: 'Neha taps **Pay**. The Shop API gives her request one of its 4 worker threads and calls the payment provider. Watch what one silent provider does to the whole shop.',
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
            caption: 'Three more shoppers tap **Pay**. Each request takes a thread and waits on the same silent provider. All 4 threads are now stuck.',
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
            caption: 'Kabir only wants to see a product, which needs just the healthy Catalog DB. There’s no free thread, so his request waits in a queue and then fails. A payment problem has taken down the whole shop.',
            focus: ['users', 'api', 'catalog'],
            activeEdges: ['u-a'],
            nodeState: {
              api: { tone: 'error', badge: '4/4 threads busy' },
              catalog: { tone: 'ok', badge: 'idle', note: 'healthy, but never called' },
              users: { tone: 'error', note: 'GET /products/7 fails' },
            },
            packets: [
              { path: ['users', 'api'], label: 'GET /products/7' },
              { path: ['api', 'users'], label: '503', tone: 'error', delay: 1.5 },
            ],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 503 Service Unavailable\nContent-Type: application/json\n\n{ "error": "server busy, try again later" }' }],
          },
          {
            title: 'Rewind: a 2-second timeout',
            caption: 'Rewind to Neha’s tap, but this time the payment call has a 2-second timeout. Her request takes a thread and calls the provider, which is just as stuck as before.',
            focus: ['users', 'api', 'payments'],
            activeEdges: ['u-a', 'a-p'],
            nodeState: { payments: { tone: 'error', badge: 'hung' }, api: { tone: 'busy', badge: 'timer: 2 s' } },
            packets: [{ path: ['users', 'api', 'payments'], label: 'POST /charges' }],
          },
          {
            title: 'Time’s up: the API stops waiting',
            caption: 'After 2 seconds the API gives up on the provider, frees the thread, and tells Neha that payment is unavailable right now.',
            focus: ['users', 'api', 'payments'],
            activeEdges: ['u-a'],
            nodeState: { payments: { tone: 'error', badge: 'hung' }, api: { tone: 'warn', badge: 'timed out' } },
            packets: [{ path: ['api', 'users'], label: '503 try later', tone: 'error' }],
            inspect: [{ label: 'API log', content: '12:04:31.200 POST /charges -> payments\n12:04:33.200 payments call timed out after 2000 ms\n12:04:33.201 responded 503, thread released' }],
          },
          {
            title: 'Threads stay available',
            caption: 'Each stuck checkout now holds a thread for at most 2 seconds, so Kabir’s product page loads. Checkout is degraded, but the failure no longer spreads.',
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
      kind: 'text',
      text: 'The timeout didn’t fix the payment provider. It stopped one broken part from holding everything else hostage. **A timeout is how you decide, in advance, how much of your server someone else’s bad day can take.**',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Defaults are often "wait forever"',
      text: 'Many HTTP clients and database drivers ship with no timeout, or a very long one, unless you set it. So check every client library you use. The timeout also needs to cover the whole call: connecting, sending, and reading the response. Many libraries split it in two. A **connect timeout** is how long to wait for the connection to open. A **read timeout** is how long to wait for data. Set both.',
    },
    { kind: 'heading', text: 'Choosing a timeout' },
    {
      kind: 'text',
      text: 'So how long should you wait? Too long, and a sick dependency ties up your threads. Too short, and you give up on calls that would have worked, then retry them and add load. The best guide is how fast the dependency really answers: its **latency percentiles**. The p99 latency is the time that 99% of calls finish within. If the p99 is 180 ms and the p99.9 is 400 ms, a timeout around 500 ms lets almost every healthy call finish. It still cuts off the stuck ones.\n\nA timeout on each call isn’t enough on its own, though. Say the app gives a request 2 seconds in total, and three services in a row each use their own 2-second timeout. The work at the bottom might still be running long after the user gave up. The fix is to **propagate a deadline** downstream. Each service passes along how much time is left, and nobody starts work that can’t finish in time.',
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
            caption: 'The app will wait 2,000 ms in total for "place order". It sends the request to the gateway. Follow the budget as it shrinks at each hop.',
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
            caption: 'Orders spends 200 ms checking the cart. Then it sets the database query timeout from what’s left: 1,650 ms, minus a little to leave time to respond.',
            focus: ['orders', 'db'],
            activeEdges: ['o-d'],
            nodeState: { orders: { tone: 'busy', badge: 'used 200 ms' } },
            packets: [{ path: ['orders', 'db'], label: 'INSERT …' }],
            inspect: [{ label: 'Remaining budget', content: '2000 ms  set by the client\n- 150 ms  gateway\n- 200 ms  orders\n= 1650 ms left for the database call' }],
          },
          {
            title: 'The database is slow today',
            caption: 'The query is still running when Orders’ deadline runs out. Orders cancels it. It doesn’t wait for a result nobody will use, and the database can stop working on it.',
            focus: ['orders', 'db'],
            activeEdges: ['o-d'],
            nodeState: { db: { tone: 'warn', badge: 'slow' }, orders: { tone: 'warn', badge: 'deadline hit' } },
            packets: [{ path: ['orders', 'db'], label: 'cancel query', tone: 'error' }],
          },
          {
            title: 'Orders reports the timeout',
            caption: 'Orders returns `DEADLINE_EXCEEDED` to the gateway. That’s gRPC’s status code for “ran out of time”.',
            focus: ['gateway', 'orders'],
            activeEdges: ['g-o'],
            nodeState: { orders: { tone: 'warn', badge: 'deadline hit' } },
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
    {
      kind: 'text',
      text: '**A timeout protects you. A deadline protects everyone below you.**',
    },
    { kind: 'heading', text: 'What to retry, and what not to' },
    {
      kind: 'text',
      text: 'Back to Rohan. If he missed your call because his phone was switched off for a minute, calling again later helps. If you dialled the wrong number, calling again won’t help, however long you wait. Requests work the same way. A retry only helps if the failure is **transient**: likely to go away on its own. Retrying a request that’s wrong just wastes work. Retrying a request that isn’t safe to repeat can do real damage.',
    },
    {
      kind: 'table',
      columns: ['Failure', 'Retry?', 'Why'],
      rows: [
        ['Connection refused or reset, timeout', 'Yes, if safe to repeat', '“Refused” means no program was listening on that port, for example because the server process is restarting. “Reset” means the other side cut the connection off abruptly. Often a restarting instance or a network blip. But a timeout doesn’t tell you whether the server did the work.'],
        ['`503 Service Unavailable`', 'Yes, with backoff', 'The server is temporarily overloaded or down. Honor `Retry-After` if present: a response header in which the server says how long to wait before trying again.'],
        ['`429 Too Many Requests`', 'Yes, after waiting', 'You are being **rate limited**: the server caps how many requests each client may send in a period, and you went over (see [Rate limiting](lesson:rate-limiting)). Wait at least as long as `Retry-After` says.'],
        ['`502 Bad Gateway`, `504 Gateway Timeout`', 'Usually, with backoff', 'A proxy couldn’t get a good answer from the server behind it.'],
        ['`500 Internal Server Error`', 'With care', 'May be a bug that fails every time. Many teams retry at most once, and only for operations that are safe to repeat.'],
        ['`400`, `401`, `403`, `404`, `422`', 'No', 'The request itself is wrong or not allowed. Sending it again gives the same answer.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Only retry what is safe to repeat',
      text: 'Say Neha’s `POST /charges` times out. The ₹2,499 charge may have gone through, with only the response lost on the way back. Retry blindly and she could be charged twice. So retry automatically in only two cases. The first is **idempotent** operations: doing them twice has the same effect as doing them once. By HTTP’s definition, `GET`, `PUT` and `DELETE` are idempotent. The second is operations protected by an **idempotency key**, which the server uses to recognize a duplicate and ignore it. See [Delivery guarantees and idempotency](lesson:delivery-guarantees-and-idempotency).',
    },
    { kind: 'heading', text: 'Retry storms: when every layer retries' },
    {
      kind: 'text',
      text: 'One retry in one service feels harmless. The trouble starts when every layer adds its own, without knowing about the others. The attempts **multiply**, and they all land on the part that’s already struggling.',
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
            caption: 'The database is close to its limit and some queries are timing out. Each layer is set up to make up to 3 attempts in total. Let’s count what one tap costs the database.',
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
            caption: 'Each call to Orders comes back with an error, so the API makes 3 attempts. That’s 3 requests to Orders for one user request.',
            focus: ['api', 'orders'],
            activeEdges: ['a-o'],
            nodeState: { api: { badge: '3 attempts' }, db: { tone: 'warn', badge: 'CPU 95%' } },
            packets: [
              { path: ['api', 'orders'], label: 'try 1' },
              { path: ['orders', 'api'], label: 'error', tone: 'error', delay: 1 },
              { path: ['api', 'orders'], label: 'try 2', delay: 2 },
              { path: ['orders', 'api'], label: 'error', tone: 'error', delay: 3 },
              { path: ['api', 'orders'], label: 'try 3', delay: 4 },
              { path: ['orders', 'api'], label: 'error', tone: 'error', delay: 5 },
            ],
          },
          {
            title: 'Orders tries 3 times for each',
            caption: 'Behind each of those errors, Orders made up to 3 database attempts that timed out. The database now sees 3 × 3 = **9** queries for one user request.',
            focus: ['orders', 'db'],
            activeEdges: ['o-d'],
            nodeState: { orders: { badge: '3 × 3 attempts' }, db: { tone: 'error', badge: '9 queries', note: 'queries time out' } },
            packets: [
              { path: ['orders', 'db'], label: 'query' },
              { path: ['orders', 'db'], label: 'query', delay: 0.3 },
              { path: ['orders', 'db'], label: 'query', delay: 0.6 },
              { path: ['orders', 'db'], label: 'query', delay: 0.9 },
              { path: ['orders', 'db'], label: 'query', delay: 1.2 },
            ],
          },
          {
            title: 'The client gets an error',
            caption: 'After its third failed attempt, the API gives up and returns an error to the client.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { api: { tone: 'error', badge: 'gave up' }, db: { tone: 'error', badge: '9 queries' } },
            packets: [{ path: ['api', 'client'], label: '503', tone: 'error' }],
          },
          {
            title: 'The client retries the whole thing',
            caption: 'The client retries twice more, and each retry repeats everything below it. The database can receive up to 3 × 3 × 3 = **27** queries for what the user saw as one tap, and the user still gets an error.',
            focus: ['client', 'api', 'orders', 'db'],
            activeEdges: ['c-a', 'a-o', 'o-d'],
            nodeState: { client: { tone: 'error', badge: '3 attempts' }, db: { tone: 'error', badge: 'up to 27x load' } },
            packets: [
              { path: ['client', 'api', 'orders', 'db'], label: 'retry' },
              { path: ['client', 'api', 'orders', 'db'], label: 'retry', delay: 1 },
              { path: ['api', 'client'], label: '503', tone: 'error', delay: 4 },
            ],
            inspect: [{ label: 'Amplification', content: 'attempts at the bottom = 3 × 3 × 3 = 27\n\nWith 1,000 users/s hitting errors, the database\ncould receive up to 27,000 queries/s instead\nof 1,000. It cannot recover under that load.' }],
          },
          {
            title: 'The fix: retry in one place',
            caption: 'Retry at one layer only, often the one closest to the failing dependency. Here only Orders retries: up to 3 attempts, waiting longer before each one, and never past the deadline. Backoff and retry budgets, both explained below, make this safer still.',
            focus: ['orders', 'db'],
            activeEdges: ['o-d'],
            nodeState: { api: { badge: 'no retries' }, client: { badge: 'no auto retry' }, orders: { tone: 'ok', badge: 'retries 2x' }, db: { tone: 'warn', badge: 'max 3 queries', note: 'still overloaded' } },
            packets: [
              { path: ['orders', 'db'], label: 'query' },
              { path: ['orders', 'db'], label: 'retry 1', delay: 1 },
              { path: ['orders', 'db'], label: 'retry 2', delay: 2.5 },
            ],
          },
          {
            title: 'Every other layer fails fast',
            caption: 'If all 3 attempts fail, the API and the client **fail fast**: they pass the error straight up instead of trying again. One tap now costs the database at most 3 queries instead of 27, which leaves it room to recover.',
            focus: ['client', 'api', 'orders'],
            activeEdges: ['c-a', 'a-o'],
            nodeState: { api: { badge: 'no retries' }, client: { badge: 'no auto retry' }, db: { tone: 'warn', badge: 'max 3 queries' } },
            packets: [{ path: ['orders', 'api', 'client'], label: '503', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'How Amazon sets timeouts and where it retries',
      text: 'The Amazon Builders’ Library article [Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) describes the same two rules. For timeouts, Amazon picks "an acceptable rate of false timeouts (such as 0.1%)". It then uses the matching latency percentile of the dependency, which for 0.1% is p99.9. For retries, it works through a five-layer call stack where each layer retries 3 times. That multiplies database load by 243 (3⁵). The article states that its best practice for low-cost operations is "to retry at a single point in the stack."',
    },
    { kind: 'heading', text: 'Exponential backoff with jitter' },
    {
      kind: 'text',
      text: 'If a server is overloaded, retrying straight away makes it worse. That’s redialling Rohan every five seconds. **Exponential backoff** waits longer after each failed attempt, giving the server room to recover. Here’s a common formula. It doubles the wait each time, and the cap stops it from growing forever:\n\n`wait = min(cap, base × 2^(attempt − 1))`\n\nBackoff alone still has a problem. Say a thousand clients all failed at the same moment. They all wait 100 ms, then all retry at the same moment. Then they all wait 200 ms and do it again. They hit the server in synchronized waves, like the twenty classmates calling in the same second. **Jitter** fixes this by making the wait random. With "full jitter", each client sleeps a random time between zero and the backoff value:\n\n`wait = random(0, min(cap, base × 2^(attempt − 1)))`',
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
      kind: 'text',
      text: 'Here’s all of it in one small retry loop: a limit on attempts, full jitter, an overall deadline, and support for `Retry-After`.',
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
      text: 'Read it top to bottom. Only `429` and `503` count as worth retrying, and the fourth attempt is the last. The wait is the full-jitter formula from above. If the server sent `Retry-After`, the client waits at least that long. And if waiting would carry it past the deadline, it gives up instead of sleeping.\n\nNow let’s watch that loop against an API that’s briefly overloaded, then rate limits the client. Keep an eye on the `Retry-After` header. Its value is a number of **seconds**, though it can also be an HTTP date. This sketch only reads the seconds form.',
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
            caption: 'The client asks for stock levels. This is a `GET`, so it’s safe to repeat. The client will make at most 4 attempts.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { client: { badge: 'attempt 1/4' } },
            packets: [{ path: ['client', 'api'], label: 'GET /stock/sku-7' }],
          },
          {
            title: '503: the server is overloaded',
            caption: 'The API is briefly overloaded and answers `503`. That’s transient, so the client will retry.',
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
            caption: 'After waiting, the third attempt gets `200 OK`. The total extra delay was about 2 seconds, and the client never hammered the struggling server.',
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
    {
      kind: 'text',
      text: '**Backoff gives the server time to breathe. Jitter makes sure everyone doesn’t take that breath at the same moment.**',
    },
    { kind: 'heading', text: 'Retry budgets' },
    {
      kind: 'text',
      text: 'A limit per request, say at most 3 attempts, isn’t enough during a big outage. If every request fails, a 3-attempt rule still triples the load. A **retry budget** caps retries as a share of normal traffic. For example, a client may add retries worth at most 10% of its successful requests over the last minute. When the dependency is healthy, the odd failure gets retried. When it’s badly broken, the budget runs out quickly and the client stops adding load.\n\nHere’s a concrete case. A client sends 1,000 requests a minute and 990 succeed. A 10% budget allows at most 99 retries in that minute. If the dependency goes fully down and all 1,000 fail, the budget is quickly spent. The client then sends close to its normal 1,000 requests instead of 3,000.',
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
        '**Cap retries overall** with a budget, so an outage can’t multiply traffic.',
        '**Stop at the deadline**: never retry if there isn’t enough time left for the attempt to finish.',
        '**Retry in one layer**, not every layer.',
        '**Make the operation safe to repeat** first, with idempotency or idempotency keys.',
      ],
    },
    {
      kind: 'think',
      question: 'A dependency usually answers in 50 ms, but right now it’s down. Your service retries up to 3 attempts with no backoff, and each attempt waits for a 2-second timeout. What happens to your service’s own latency and capacity?',
      answer: 'Each request now takes up to 3 × 2 = 6 seconds before it fails, and it holds a thread or connection the whole time. Your service’s capacity for other work collapses, just like Neha’s shop in the first diagram, only more slowly. Several things help: shorter timeouts based on real percentiles, fewer attempts with backoff, a deadline, and the circuit breaker from the next lesson. The circuit breaker’s idea is simple: once the dependency is clearly down, stop calling it for a while.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'Timeouts and retries handle one call at a time. When a dependency is down for minutes, you want to stop calling it altogether and protect the rest of the system. That’s the job of [Circuit breakers and bulkheads](lesson:circuit-breakers-and-bulkheads), next.',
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
