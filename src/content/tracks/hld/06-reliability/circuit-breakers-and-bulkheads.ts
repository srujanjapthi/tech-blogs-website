import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: cascading failure ---------- */

const users: DiagramNode = {
  id: 'users',
  label: 'Users',
  kind: 'user',
  x: 70,
  y: 160,
  w: 100,
  info: 'Shoppers loading pages. Most pages need the web frontend, and the checkout page also needs the checkout service.',
};

const web: DiagramNode = {
  id: 'web',
  label: 'Web frontend',
  kind: 'server',
  x: 235,
  y: 160,
  w: 150,
  info: 'Renders every page. It calls Checkout for the cart and checkout pages, using threads from one shared pool.',
};

const checkout: DiagramNode = {
  id: 'checkout',
  label: 'Checkout',
  kind: 'service',
  x: 425,
  y: 160,
  w: 130,
  info: 'Builds orders. It asks Inventory whether items are in stock before accepting an order.',
};

const inventory: DiagramNode = {
  id: 'inventory',
  label: 'Inventory',
  kind: 'service',
  x: 600,
  y: 160,
  w: 130,
  info: 'Answers stock questions by querying its database.',
};

const invDb: DiagramNode = {
  id: 'invdb',
  label: 'Stock DB',
  kind: 'database',
  x: 600,
  y: 290,
  w: 130,
  info: 'Inventory’s database. A long-running report locks a table. It holds the table, so other queries touching those rows must wait their turn. Every stock query becomes slow. This is where the trouble starts.',
};

/* ---------- Diagram 2: breaker states ---------- */

const cbCaller: DiagramNode = {
  id: 'caller',
  label: 'Checkout code',
  kind: 'service',
  x: 175,
  y: 170,
  w: 150,
  info: 'The application code inside the Checkout service that needs to ask Inventory about stock.',
};

const cbBreaker: DiagramNode = {
  id: 'breaker',
  label: 'Breaker',
  sublabel: 'wraps every call',
  kind: 'generic',
  x: 385,
  y: 170,
  w: 150,
  info: 'The circuit breaker, usually a library inside the calling service. Every call to Inventory goes through it. It records outcomes and decides whether to let calls through.',
};

const cbInventory: DiagramNode = {
  id: 'inventory',
  label: 'Inventory',
  kind: 'service',
  x: 660,
  y: 170,
  w: 140,
  info: 'The dependency being protected against. It will fail, stay broken for a while, and then recover.',
};

/* ---------- Diagram 3: bulkheads ---------- */

const bhUsers: DiagramNode = {
  id: 'users',
  label: 'Users',
  kind: 'user',
  x: 80,
  y: 170,
  w: 110,
  info: 'Shoppers hitting product pages, checkout and search at the same time.',
};

const bhApi: DiagramNode = {
  id: 'api',
  label: 'Product API',
  sublabel: '3 separate pools',
  kind: 'server',
  x: 300,
  y: 170,
  w: 170,
  info: 'Instead of one shared pool of 30 threads, it gives each dependency its own pool: 15 for payments, 10 for search, 5 for recommendations.',
};

const bhPay: DiagramNode = {
  id: 'pay',
  label: 'Payments',
  sublabel: 'pool: 15',
  kind: 'service',
  x: 640,
  y: 60,
  w: 150,
  info: 'Critical: if payments fail, the shop loses money. It gets the largest pool.',
};

const bhSearch: DiagramNode = {
  id: 'search',
  label: 'Search',
  sublabel: 'pool: 10',
  kind: 'search',
  x: 640,
  y: 170,
  w: 150,
  info: 'Important for finding products. It has its own pool of 10 threads.',
};

const bhRecs: DiagramNode = {
  id: 'recs',
  label: 'Recommender',
  sublabel: 'pool: 5',
  kind: 'service',
  x: 640,
  y: 280,
  w: 150,
  info: 'Shows "you might also like". Nice to have, not essential. It gets only 5 threads, so it can never take more than that.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'In the [previous lesson](lesson:timeouts-retries-and-backoff), timeouts stopped a single hung call from holding a thread forever. But if a dependency is broken for minutes, every request still waits for the full timeout before failing. Retries pile on even more load. In a system of many services, one slow component can drag down everything that calls it. Then it drags down everything that calls *those*.\n\nThis lesson covers three patterns that contain the damage. **Circuit breakers** stop calling a dependency that is clearly broken. **Fallbacks** give users something useful instead. **Bulkheads** make sure one dependency can never use up all of a service’s resources.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'The names come from the physical world. An electrical circuit breaker cuts power when it detects a fault, so one bad appliance cannot burn down the house. You reset it once the fault is fixed. A ship’s bulkheads divide the hull into sealed compartments, so a leak floods one compartment instead of sinking the ship.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Cascading failure', meaning: 'A failure in one component that causes failures in the components that depend on it, spreading through the system.' },
        { term: 'Circuit breaker', meaning: 'A wrapper around calls to a dependency that stops making those calls for a while once too many of them fail, and fails fast instead.' },
        { term: 'Fallback', meaning: 'What to return when the real call cannot be made: cached data, a default value, or a reduced version of the feature.' },
        { term: 'Bulkhead', meaning: 'A separate, limited pool of resources (threads, connections) for each dependency, so one cannot exhaust what the others need.' },
        { term: 'Load shedding', meaning: 'Deliberately rejecting some requests early when overloaded, so the rest can still be served well.' },
      ],
    },
    { kind: 'heading', text: 'How one slow database takes down a website' },
    {
      kind: 'text',
      text: 'Cascading failures usually start with something **slow**, not something dead. A dead service fails fast and callers move on. A slow one holds callers’ threads, and the waiting spreads upstream one layer at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A cascading failure',
        width: 800,
        height: 340,
        nodes: [users, web, checkout, inventory, invDb],
        edges: [
          { id: 'u-w', from: 'users', to: 'web' },
          { id: 'w-c', from: 'web', to: 'checkout' },
          { id: 'c-i', from: 'checkout', to: 'inventory' },
          { id: 'i-d', from: 'inventory', to: 'invdb' },
        ],
        steps: [
          {
            title: 'Everything is healthy',
            caption: 'Requests flow from users to the web frontend, to Checkout, to Inventory and its database. Each service has a fixed pool of worker threads.',
            focus: ['users', 'web', 'checkout', 'inventory', 'invdb'],
            activeEdges: ['u-w', 'w-c', 'c-i', 'i-d'],
            nodeState: { web: { tone: 'ok', badge: '10% busy' }, checkout: { tone: 'ok', badge: '10% busy' }, inventory: { tone: 'ok', badge: '10% busy' } },
            packets: [{ path: ['users', 'web', 'checkout', 'inventory', 'invdb'], label: 'request' }],
            loop: true,
          },
          {
            title: 'The database slows down',
            caption: 'A long-running report locks a table. While it holds the lock, other queries on those rows must wait. Stock queries that took 5 ms now take 10 seconds. Nothing has crashed, so no alarm about a dead server fires.',
            focus: ['invdb'],
            nodeState: { invdb: { tone: 'warn', badge: 'queries 10 s' } },
          },
          {
            title: 'Inventory’s threads fill up',
            caption: 'Every Inventory thread is now waiting on a slow query. New stock requests queue up behind them and Inventory stops answering in time.',
            focus: ['inventory', 'invdb'],
            activeEdges: ['i-d'],
            nodeState: { invdb: { tone: 'warn', badge: 'queries 10 s' }, inventory: { tone: 'error', badge: '100% busy', note: 'all threads waiting' } },
            packets: [{ path: ['inventory', 'invdb'], label: 'SELECT stock', tone: 'request' }],
          },
          {
            title: 'Checkout’s threads fill up',
            caption: 'Checkout calls Inventory with a 5-second timeout. Each order request now holds a Checkout thread for 5 seconds. At normal traffic that is more threads than it has.',
            focus: ['checkout', 'inventory'],
            activeEdges: ['c-i'],
            nodeState: {
              inventory: { tone: 'error', badge: '100% busy' },
              checkout: { tone: 'error', badge: '100% busy', note: 'waiting on Inventory' },
              invdb: { tone: 'warn', badge: 'queries 10 s' },
            },
            packets: [{ path: ['checkout', 'inventory'], label: 'GET /stock', tone: 'request' }],
          },
          {
            title: 'The web frontend’s threads fill up',
            caption: 'The frontend waits on Checkout for cart and checkout pages. Those requests now hold its threads too, and they come from the same shared pool every other page uses.',
            focus: ['web', 'checkout'],
            activeEdges: ['w-c'],
            nodeState: {
              web: { tone: 'error', badge: '100% busy', note: 'waiting on Checkout' },
              checkout: { tone: 'error', badge: '100% busy' },
              inventory: { tone: 'error', badge: '100% busy' },
            },
            packets: [{ path: ['web', 'checkout'], label: 'GET /cart', tone: 'request' }],
          },
          {
            title: 'The whole site is down',
            caption: 'Even the home page, which needs no stock data, cannot get a thread. One locked table has taken down every page. This is a **cascading failure**.',
            focus: ['users', 'web'],
            activeEdges: ['u-w'],
            nodeState: {
              users: { tone: 'error', note: 'home page fails' },
              web: { tone: 'error', badge: '100% busy' },
              checkout: { tone: 'error', badge: '100% busy' },
              inventory: { tone: 'error', badge: '100% busy' },
              invdb: { tone: 'warn', badge: 'queries 10 s' },
            },
            packets: [{ path: ['web', 'users'], label: '503', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'GET / HTTP/1.1\nHost: shop.example.com\n\nHTTP/1.1 503 Service Unavailable\nContent-Type: text/html\n\n(an error page: "Something went wrong")' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Every service in that chain had timeouts. Why did the failure still spread?',
      answer: 'Timeouts limit how long *each* call waits. They do not limit how many calls wait at once. Say Checkout gets 100 order requests per second and uses a 5-second timeout. It then needs about 500 threads tied up just waiting. Timeouts make the failure slower to spread, not impossible. To stop it, you need two more things. A circuit breaker **stops sending calls** to the broken dependency. A bulkhead **caps how many threads** each dependency can hold.',
    },
    { kind: 'heading', text: 'The circuit breaker' },
    {
      kind: 'text',
      text: 'A circuit breaker sits in front of calls to a dependency and watches the results. It has three states.\n\n**Closed** (normal): calls pass through, and the breaker counts successes and failures.\n\n**Open** (tripped): calls are not made at all. They fail immediately, in about a millisecond, without using a thread to wait.\n\n**Half-open** (testing): after a cool-down, a few trial calls go through to see whether the dependency has recovered.\n\nStep through one full cycle. The settings here are typical. The breaker looks at the **last 10 calls** and needs at least **5** before it will judge. It opens at a **50% failure rate** and stays open for a **5-second cool-down**. In half-open it allows **one trial call at a time**, and it closes after **3 successes in a row**.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Closed, open, half-open, closed',
        width: 800,
        height: 300,
        nodes: [cbCaller, cbBreaker, cbInventory],
        edges: [
          { id: 'c-b', from: 'caller', to: 'breaker' },
          { id: 'b-i', from: 'breaker', to: 'inventory' },
        ],
        groups: [{ id: 'svc', label: 'Checkout service', x: 80, y: 105, w: 395, h: 135 }],
        steps: [
          {
            title: 'Closed: calls pass through',
            caption: 'Inventory is healthy. Every call goes through the breaker and succeeds. The breaker records each outcome in its window of the last 10 calls.',
            focus: ['caller', 'breaker', 'inventory'],
            activeEdges: ['c-b', 'b-i'],
            nodeState: { breaker: { tone: 'ok', badge: 'CLOSED', note: 'failures 0/10' }, inventory: { tone: 'ok' } },
            packets: [
              { path: ['caller', 'breaker', 'inventory'], label: 'GET /stock/7' },
              { path: ['inventory', 'breaker', 'caller'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Breaker state', content: 'state:    CLOSED\nwindow:   ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓\nfailures: 0 of 10 (0%)\nopens at: 50%, after at least 5 calls' }],
          },
          {
            title: 'Failures start to arrive',
            caption: 'Inventory starts returning errors and timing out. Each failure is recorded. 3 of the last 10 calls have failed: 30%, below the threshold, so the breaker stays closed.',
            focus: ['caller', 'breaker', 'inventory'],
            activeEdges: ['c-b', 'b-i'],
            nodeState: { breaker: { tone: 'warn', badge: 'CLOSED', note: 'failures 3/10' }, inventory: { tone: 'error', badge: 'failing' } },
            packets: [
              { path: ['caller', 'breaker', 'inventory'], label: 'GET /stock/7' },
              { path: ['inventory', 'breaker'], label: '500', tone: 'error', delay: 2 },
            ],
            inspect: [{ label: 'Breaker state', content: 'state:    CLOSED\nwindow:   ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✗ ✗ ✗\nfailures: 3 of 10 (30%)' }],
          },
          {
            title: 'Threshold reached: the breaker opens',
            caption: 'Two more failures: 5 of the last 10 calls failed, which is 50%. The breaker **trips open** and starts a 5-second cool-down.',
            focus: ['breaker', 'inventory'],
            activeEdges: ['b-i'],
            nodeState: { breaker: { tone: 'error', badge: 'OPEN', note: 'half-open in 5 s' }, inventory: { tone: 'error', badge: 'failing' } },
            packets: [{ path: ['inventory', 'breaker'], label: 'timeout', tone: 'error' }],
            inspect: [{ label: 'Breaker log', content: '14:02:07.410 failure 5 of last 10 (50%)\n14:02:07.410 CLOSED -> OPEN\n14:02:07.410 cool-down 5 s, half-open at 14:02:12.410' }],
          },
          {
            title: 'Open: fail fast',
            caption: 'New calls never reach Inventory. The breaker rejects them in about a millisecond, so Checkout’s threads are not tied up and Inventory gets room to recover.',
            focus: ['caller', 'breaker'],
            activeEdges: ['c-b'],
            nodeState: { breaker: { tone: 'error', badge: 'OPEN', note: 'half-open in 3 s' }, inventory: { badge: 'not called' } },
            packets: [
              { path: ['caller', 'breaker'], label: 'GET /stock/7' },
              { path: ['breaker', 'caller'], label: 'fail fast', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Error returned to the code', content: 'CircuitOpenError: inventory breaker is OPEN\n  (call not attempted, failed in 1 ms)' }],
          },
          {
            title: 'Cool-down over: half-open',
            caption: 'After 5 seconds the breaker moves to **half-open**. It lets one trial call through to test Inventory. Other calls keep failing fast until the trial finishes.',
            focus: ['caller', 'breaker', 'inventory'],
            activeEdges: ['c-b', 'b-i'],
            nodeState: { breaker: { tone: 'warn', badge: 'HALF-OPEN', note: 'trial 1' }, inventory: { tone: 'error', badge: 'still failing' } },
            packets: [{ path: ['caller', 'breaker', 'inventory'], label: 'trial call' }],
          },
          {
            title: 'The trial fails: open again',
            caption: 'Inventory is still broken and the trial times out. The breaker goes straight back to **open** for a fresh 5-second cool-down. Only one call was risked.',
            focus: ['breaker', 'inventory'],
            activeEdges: ['b-i'],
            nodeState: { breaker: { tone: 'error', badge: 'OPEN', note: 'half-open in 5 s' }, inventory: { tone: 'error', badge: 'still failing' } },
            packets: [{ path: ['inventory', 'breaker'], label: 'timeout', tone: 'error' }],
            inspect: [{ label: 'Breaker log', content: '14:02:14.412 trial call timed out\n14:02:14.412 HALF-OPEN -> OPEN\n14:02:14.412 cool-down 5 s' }],
          },
          {
            title: 'Inventory recovers, the next trial succeeds',
            caption: 'Someone stops the long report and the database is fast again. After the next cool-down, the trial call succeeds. One success is promising, but not proof.',
            focus: ['caller', 'breaker', 'inventory'],
            activeEdges: ['c-b', 'b-i'],
            nodeState: { breaker: { tone: 'warn', badge: 'HALF-OPEN', note: 'successes 1/3' }, inventory: { tone: 'ok', badge: 'healthy' } },
            packets: [
              { path: ['caller', 'breaker', 'inventory'], label: 'trial call' },
              { path: ['inventory', 'breaker', 'caller'], label: '200 OK', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'Three successes: closed again',
            caption: 'Two more trials succeed, 3 in a row. The breaker **closes**, clears its window, and normal traffic flows to Inventory again.',
            focus: ['caller', 'breaker', 'inventory'],
            activeEdges: ['c-b', 'b-i'],
            nodeState: { breaker: { tone: 'ok', badge: 'CLOSED', note: 'failures 0/10' }, inventory: { tone: 'ok', badge: 'healthy' } },
            packets: [
              { path: ['caller', 'breaker', 'inventory'], label: 'GET /stock/7' },
              { path: ['inventory', 'breaker', 'caller'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Breaker log', content: '14:02:20.031 trial 3 of 3 succeeded\n14:02:20.031 HALF-OPEN -> CLOSED\n14:02:20.031 window cleared' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Choosing the thresholds' },
    {
      kind: 'list',
      items: [
        '**What counts as a failure**: timeouts, connection errors and `5xx` responses. A `404` or `400` usually means the request was wrong, not that the dependency is sick, so most teams do not count it.',
        '**When to trip**: use either a failure *rate* over a window, or a count of failures *in a row*. A rate might be 50% of the last 10 calls, or of the last 30 seconds. A count might be 5 failures in a row. A rate is less jumpy under high traffic.',
        '**Minimum calls**: do not judge on too little data. Two failures out of two calls is 100%, but it might be noise. Require a minimum number of calls in the window before tripping.',
        '**Cool-down**: make it long enough for the dependency to recover, often a few seconds to a minute. Keep it short enough that you notice recovery quickly.',
        '**Half-open trials**: allow only a few calls through, so a still-broken dependency is not flooded the moment the cool-down ends.',
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'A breaker does not save the first requests',
      text: 'The breaker can only count a failure once a call has failed. If the dependency hangs, the first wave of calls still waits for its full timeout before the breaker has enough evidence to open. Timeouts and breakers work together. The timeout limits how long the first wave waits. The breaker stops the waves after it.',
    },
    { kind: 'heading', text: 'Fallbacks: what to return instead' },
    {
      kind: 'text',
      text: 'Failing fast protects your threads, but the user still gets an error unless you have something better to return. A **fallback** is a planned answer for when the real call is not possible. Good fallbacks depend on the feature:',
    },
    {
      kind: 'table',
      columns: ['Fallback', 'Example', 'Cost'],
      rows: [
        ['Cached or stale data', 'Show the stock level from the cache, even if it is a few minutes old', 'Users may see outdated information'],
        ['A sensible default', 'Show "usually ships in 2–3 days" instead of an exact delivery date', 'Less precise, must be clearly safe'],
        ['Degrade the feature', 'Hide the "you might also like" panel when recommendations are down', 'Lost value from that feature for a while'],
        ['Queue for later', 'Accept a review and publish it when the service is back', 'Needs a durable queue and a way to tell the user'],
        ['Fail clearly', 'Payment provider down: tell the user to try again in a few minutes', 'Honest, but no work gets done'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'Some operations must not have a "pretend it worked" fallback. Never report a payment as successful, or a permission check as passed, just because the real service is down. For those, failing clearly is the correct fallback.',
    },
    { kind: 'heading', text: 'Bulkheads: one leak, one compartment' },
    {
      kind: 'text',
      text: 'In the cascading failure, the web frontend used one shared [thread pool](lesson:timeouts-retries-and-backoff) for everything. So the slow checkout calls used up threads that the home page needed. A **bulkhead** gives each dependency its own limited pool. The pool can be threads, connections, or a simple cap on how many calls run at once. A dependency that hangs can fill its own pool, but no more.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Separate pools per dependency',
        width: 800,
        height: 340,
        nodes: [bhUsers, bhApi, bhPay, bhSearch, bhRecs],
        edges: [
          { id: 'u-a', from: 'users', to: 'api' },
          { id: 'a-p', from: 'api', to: 'pay' },
          { id: 'a-s', from: 'api', to: 'search' },
          { id: 'a-r', from: 'api', to: 'recs' },
        ],
        steps: [
          {
            title: 'Each dependency has its own pool',
            caption: 'The Product API splits its 30 threads: 15 may call Payments, 10 may call Search, 5 may call the recommender. All three are healthy.',
            focus: ['users', 'api', 'pay', 'search', 'recs'],
            activeEdges: ['u-a', 'a-p', 'a-s', 'a-r'],
            nodeState: { pay: { tone: 'ok', badge: '2/15 busy' }, search: { tone: 'ok', badge: '1/10 busy' }, recs: { tone: 'ok', badge: '1/5 busy' } },
            packets: [
              { path: ['users', 'api', 'pay'], label: 'pay' },
              { path: ['users', 'api', 'search'], label: 'search', delay: 0.4 },
              { path: ['users', 'api', 'recs'], label: 'recs', delay: 0.8 },
            ],
            loop: true,
          },
          {
            title: 'The recommender hangs',
            caption: 'The recommender stops answering. Calls to it wait for their timeout, and its pool fills up: 5 of 5 threads busy.',
            focus: ['api', 'recs'],
            activeEdges: ['a-r'],
            nodeState: { recs: { tone: 'error', badge: '5/5 busy', note: 'pool full' } },
            packets: [{ path: ['api', 'recs'], label: 'recs' }],
          },
          {
            title: 'Extra recommender calls are refused at once',
            caption: 'The next recommendation request finds its pool full. Instead of waiting, it is rejected immediately, and the page simply hides the panel. That is a fallback.',
            focus: ['users', 'api', 'recs'],
            activeEdges: ['u-a'],
            nodeState: { recs: { tone: 'error', badge: '5/5 busy' }, api: { tone: 'warn', badge: 'recs rejected' } },
            inspect: [{ label: 'API log', content: '09:12:44 recs pool full (5/5), call rejected\n09:12:44 product page rendered without "you\n         might also like" panel' }],
          },
          {
            title: 'Payments and search are untouched',
            caption: 'The other 25 threads were never available to the recommender, so checkout and search work normally. The leak flooded one compartment.',
            focus: ['users', 'api', 'pay', 'search'],
            activeEdges: ['u-a', 'a-p', 'a-s'],
            nodeState: {
              pay: { tone: 'ok', badge: '2/15 busy' },
              search: { tone: 'ok', badge: '1/10 busy' },
              recs: { tone: 'error', badge: '5/5 busy' },
            },
            packets: [
              { path: ['users', 'api', 'pay'], label: 'pay' },
              { path: ['users', 'api', 'search'], label: 'search', delay: 0.4 },
            ],
            loop: true,
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The trade-off is efficiency. With fixed pools, Search cannot borrow idle Payments threads during a search spike. Size pools from real traffic, and protect the critical paths first.\n\nBulkheads exist at other levels too. You can keep separate connection pools per database. You can run separate server groups for paying customers or for internal [batch jobs](lesson:batch-and-stream-processing). A batch job is a large background task, such as a nightly sales report. You can also deploy critical and non-critical features separately. For example, a shop can run its checkout code on its own servers, so a bug that crashes the product-review servers cannot touch checkout.',
    },
    { kind: 'heading', text: 'Load shedding' },
    {
      kind: 'text',
      text: 'Sometimes the problem is not a broken dependency. There is simply more traffic than the service can handle. If it tries to serve everything, requests queue up and every request gets slow. Many time out after the work was already done. **Load shedding** means rejecting the excess early with a quick `503`, often with `Retry-After`. That way, the requests that are accepted still finish fast.\n\nGood shedding is selective. Drop background jobs and prefetches before checkout or login requests. A prefetch is a request an app makes in advance, in case the user needs the data soon. A concrete rule: when the server is above 90% of its capacity, reject requests marked low priority, such as `GET /recommendations`. Keep accepting `POST /checkout`. Limiting each client’s share of traffic is the subject of the next lesson, [Rate limiting](lesson:rate-limiting).',
    },
    {
      kind: 'lab',
      lab: 'circuit-breaker',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Netflix’s Hystrix',
      text: 'Netflix’s open-source Java library Hystrix helped make these patterns widely known. Its [wiki](https://github.com/Netflix/Hystrix/wiki) says it "evolved out of resilience engineering work that the Netflix API team began in 2011." Hystrix wraps every call to a dependency. It keeps "a small thread-pool (or semaphore) for each dependency". A semaphore is a simple counter that caps how many calls may run at once. When that pool is full, Hystrix rejects calls instead of queueing them, which is a bulkhead. Circuit breakers and fallbacks sit on top.\n\nThe wiki warns that under high traffic, a single slow (“latent”) backend dependency "can cause all resources to become saturated in seconds on all servers". That is the cascade in the first diagram. Hystrix is now in maintenance mode. [Its README](https://github.com/Netflix/Hystrix) says Netflix would use active projects such as resilience4j for new internal projects.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Use a library or the mesh',
      text: 'You rarely write a breaker from scratch. Resilience libraries exist for most languages. The sidecar proxies of a [service mesh](lesson:service-discovery-and-communication) can also apply breaker-like rules outside the application. These include connection and request limits, and **outlier detection**. Outlier detection temporarily stops sending traffic to one instance after it returns too many errors in a row. The concepts and settings are the same as in this lesson.',
    },
  ],
  takeaways: [
    'Cascading failures usually start with something **slow**: waiting callers run out of threads, then their callers do, until unrelated features fail.',
    'A **circuit breaker** starts closed, and calls pass. It opens when failures cross a threshold, and calls fail fast. After a cool-down it goes **half-open** to test with a few trial calls.',
    'Trip on a failure rate or on failures in a row over a window. Require a minimum number of calls, and count only real dependency failures.',
    'Pair failing fast with a **fallback**: cached data, a default, or a degraded feature. Never fake success for payments or permissions.',
    '**Bulkheads** give each dependency its own limited pool so one cannot use up shared resources. **Load shedding** rejects excess traffic early.',
  ],
  explainIt:
    'A slow dependency is more dangerous than a dead one. Callers hold threads while they wait, and the shortage cascades upstream until even unrelated pages fail. I wrap calls to each dependency in a circuit breaker. While closed, it counts failures over a window. When the failure rate crosses a threshold, it opens and fails calls instantly, which frees our threads and gives the dependency room to recover. After a cool-down it goes half-open and lets a few trial calls through. It closes if they succeed and reopens if they fail. While it is open we serve a fallback, such as cached data or a hidden feature. Bulkheads give each dependency its own limited pool, so one bad dependency can’t take everything down.',
  references: [
    {
      title: 'Circuit Breaker',
      url: 'https://martinfowler.com/bliki/CircuitBreaker.html',
      source: 'Martin Fowler',
      note: 'A short, classic description of the pattern and its closed, open and half-open states. Beginner.',
    },
    {
      title: 'Addressing Cascading Failures',
      url: 'https://sre.google/sre-book/addressing-cascading-failures/',
      source: 'Google SRE book',
      note: 'How overload, retries and resource exhaustion feed each other, and how to stop the spiral. Intermediate.',
    },
    {
      title: 'Home · Netflix/Hystrix Wiki',
      url: 'https://github.com/Netflix/Hystrix/wiki',
      source: 'Netflix (GitHub)',
      note: 'Why Netflix built per-dependency thread pools, circuit breakers and fallbacks, with diagrams of the failure it prevents.',
    },
  ],
});
