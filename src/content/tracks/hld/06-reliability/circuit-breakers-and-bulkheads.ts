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
  info: 'Shoppers loading pages, Meera among them. Every page needs the web frontend, and the cart and checkout pages also need the Checkout service.',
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
  info: 'Inventory’s database. A long-running report locks a table, so other queries touching those rows must wait their turn, and every stock query becomes slow. This is where the trouble starts.',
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
  info: 'The circuit breaker, usually a library inside the calling service. Every call to Inventory goes through it. It records how each call ends and decides whether to let the next one through.',
};

const cbInventory: DiagramNode = {
  id: 'inventory',
  label: 'Inventory',
  kind: 'service',
  x: 660,
  y: 170,
  w: 140,
  info: 'The dependency the breaker protects against. It will fail, stay broken for a while, and then recover.',
};

/* ---------- Diagram 3: bulkheads ---------- */

const bhUsers: DiagramNode = {
  id: 'users',
  label: 'Users',
  kind: 'user',
  x: 80,
  y: 170,
  w: 110,
  info: 'Shoppers using product pages, checkout and search at the same time.',
};

const bhApi: DiagramNode = {
  id: 'api',
  label: 'Product API',
  sublabel: '3 separate pools',
  kind: 'server',
  x: 300,
  y: 170,
  w: 170,
  info: 'Instead of one shared pool of 30 threads, it gives each dependency its own pool: 15 for payments, 10 for search, 5 for recommendations. Each pool is one sealed compartment.',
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
      text: 'It’s 7 pm on sale day. Someone on the finance team starts a long sales report on the stock database, and the report locks a table. A few minutes later Meera opens the shop’s home page to see the offers, and gets an error page. The home page doesn’t even show stock.\n\nHow does one locked table take down a page that never touches it? In the [previous lesson](lesson:timeouts-retries-and-backoff), timeouts stopped a single silent call from holding a thread forever. But when a dependency stays broken for minutes, every request still waits out the full timeout before it fails, and retries pile on more load. One slow service drags down everything that calls it. Then it drags down everything that calls *those*.\n\nThree patterns contain the damage. A **circuit breaker** stops calling a dependency that’s clearly broken. A **fallback** gives users something useful instead of an error. A **bulkhead** makes sure one dependency can never use up all of a service’s resources.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The trip switch and the ship’s hull',
      text: 'Think of the MCB, the little trip switch on your flat’s switchboard. When a short circuit makes far too much current flow, it trips and cuts the power, so the wiring doesn’t overheat and catch fire. Once you’ve found the culprit, say a faulty iron, and unplugged it, you flip the switch back up. If the fault is still there, it trips again at once. If not, it stays up and the lights come back.\n\nA ship’s hull is divided into sealed compartments by walls called bulkheads. If the hull is holed, water floods one compartment instead of the whole ship, and the ship stays afloat.\n\nSoftware borrowed both names, for the same reasons: stop a fault before it spreads, and keep one leak from sinking everything.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Cascading failure', meaning: 'A failure in one part that causes failures in the parts that depend on it, spreading through the system.' },
        { term: 'Circuit breaker', meaning: 'A wrapper around calls to a dependency. Once too many of those calls fail, it stops making them for a while and fails fast instead.' },
        { term: 'Fallback', meaning: 'What to return when the real call can’t be made: cached data, a default value, or a smaller version of the feature.' },
        { term: 'Bulkhead', meaning: 'A separate, limited pool of resources (threads, connections) for each dependency, so one can’t use up what the others need.' },
        { term: 'Load shedding', meaning: 'Turning away some requests early on purpose when overloaded, so the rest can still be served well.' },
      ],
    },
    { kind: 'heading', text: 'How one slow database takes down a website' },
    {
      kind: 'text',
      text: 'Here’s the surprising part: cascading failures usually start with something **slow**, not something dead. A dead service fails fast, and its callers move on. A slow one holds its callers’ threads while they wait, and the waiting spreads upstream one layer at a time. Let’s watch it happen to the shop.',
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
            caption: 'Requests flow from users to the web frontend, to Checkout, to Inventory and its database, and the answers flow back. Each service has a fixed pool of worker threads. Watch what happens when the database at the far end slows down.',
            focus: ['users', 'web', 'checkout', 'inventory', 'invdb'],
            activeEdges: ['u-w', 'w-c', 'c-i', 'i-d'],
            nodeState: { web: { tone: 'ok', badge: '10% busy' }, checkout: { tone: 'ok', badge: '10% busy' }, inventory: { tone: 'ok', badge: '10% busy' } },
            packets: [
              { path: ['users', 'web', 'checkout', 'inventory', 'invdb'], label: 'request' },
              { path: ['invdb', 'inventory', 'checkout', 'web', 'users'], label: '200 OK', tone: 'response', delay: 4 },
            ],
            loop: true,
          },
          {
            title: 'The database slows down',
            caption: 'The sales report locks a table. While it holds the lock, other queries on those rows must wait. Stock queries that took 5 ms now take 10 seconds. Nothing has crashed, so no alarm about a dead server goes off.',
            focus: ['invdb'],
            nodeState: { invdb: { tone: 'warn', badge: 'queries 10 s' } },
          },
          {
            title: 'Inventory’s threads fill up',
            caption: 'Every Inventory thread is now waiting on a slow query. New stock requests queue up behind them, and Inventory stops answering in time.',
            focus: ['inventory', 'invdb'],
            activeEdges: ['i-d'],
            nodeState: { invdb: { tone: 'warn', badge: 'queries 10 s' }, inventory: { tone: 'error', badge: '100% busy', note: 'all threads waiting' } },
            packets: [{ path: ['inventory', 'invdb'], label: 'SELECT stock', tone: 'request' }],
          },
          {
            title: 'Checkout’s threads fill up',
            caption: 'Checkout calls Inventory with a 5-second timeout. Each order request now holds a Checkout thread for 5 seconds. At normal traffic, that’s more threads than it has.',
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
            caption: 'Meera asks for the home page. It needs no stock data, but it can’t get a thread, so she gets an error page. One locked table has taken down every page. This is a **cascading failure**.',
            focus: ['users', 'web'],
            activeEdges: ['u-w'],
            nodeState: {
              users: { tone: 'error', note: 'home page fails' },
              web: { tone: 'error', badge: '100% busy' },
              checkout: { tone: 'error', badge: '100% busy' },
              inventory: { tone: 'error', badge: '100% busy' },
              invdb: { tone: 'warn', badge: 'queries 10 s' },
            },
            packets: [
              { path: ['users', 'web'], label: 'GET /' },
              { path: ['web', 'users'], label: '503', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'HTTP response', content: 'GET / HTTP/1.1\nHost: shop.example.com\n\nHTTP/1.1 503 Service Unavailable\nContent-Type: text/html\n\n(an error page: "Something went wrong")' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Every service in that chain had timeouts. Why did the failure still spread?',
      answer: 'Timeouts limit how long *each* call waits. They don’t limit how many calls wait at once. Say Checkout gets 100 order requests per second and uses a 5-second timeout. Then about 500 of its threads are tied up just waiting. Timeouts make the failure slower to spread, not impossible. To stop it, you need two more things. A circuit breaker **stops sending calls** to the broken dependency. A bulkhead **caps how many threads** each dependency can hold.',
    },
    { kind: 'heading', text: 'The circuit breaker' },
    {
      kind: 'text',
      text: 'What Checkout needed was something that says: "Inventory is broken. Stop calling it for a bit." That’s exactly what a circuit breaker does. It sits in front of the calls to one dependency and watches how they turn out. Like the trip switch, it has a normal position and a tripped one, plus a third for testing.\n\n**Closed** (normal): calls pass through, and the breaker counts successes and failures. Closed means "current flows", just like a closed electrical circuit.\n\n**Open** (tripped): calls aren’t made at all. They fail at once, in about a millisecond, without tying up a thread to wait.\n\n**Half-open** (testing): after a cool-down, a few trial calls go through to see whether the dependency has recovered. Unlike the switch at home, nobody flips it back by hand. The breaker runs the test on its own.',
    },
    {
      kind: 'table',
      columns: ['At home', 'In the Checkout service'],
      rows: [
        ['The MCB on the switchboard', 'The breaker around every call to Inventory'],
        ['Far too much current flows', 'Too many calls fail'],
        ['The switch trips and the power is cut', 'The breaker opens: calls fail fast'],
        ['You flip it back up to test', 'Half-open: one trial call at a time'],
        ['It trips again at once', 'The trial fails: open again, fresh cool-down'],
        ['It stays up', 'Enough trials succeed: closed again'],
      ],
    },
    {
      kind: 'text',
      text: 'Here’s one full cycle, with typical settings. The breaker looks at the **last 10 calls** and needs at least **5** before it will judge. It opens at a **50% failure rate** and stays open for a **5-second cool-down**. In half-open it allows **one trial call at a time**, and it closes after **3 successes in a row**. The simulator further down starts with these same settings.',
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
            caption: 'Inventory is healthy. Every call goes through the breaker and succeeds. The breaker records each outcome in its window of the last 10 calls. Let’s break Inventory and watch the breaker react.',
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
            caption: 'Inventory starts returning errors and timing out. The breaker records each failure. 3 of the last 10 calls have failed: 30%, below the threshold, so it stays closed.',
            focus: ['caller', 'breaker', 'inventory'],
            activeEdges: ['c-b', 'b-i'],
            nodeState: { breaker: { tone: 'warn', badge: 'CLOSED', note: 'failures 3/10' }, inventory: { tone: 'error', badge: 'failing' } },
            packets: [
              { path: ['caller', 'breaker', 'inventory'], label: 'GET /stock/7' },
              { path: ['inventory', 'breaker', 'caller'], label: '500', tone: 'error', delay: 2 },
            ],
            inspect: [{ label: 'Breaker state', content: 'state:    CLOSED\nwindow:   ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✗ ✗ ✗\nfailures: 3 of 10 (30%)' }],
          },
          {
            title: 'Threshold reached: the breaker opens',
            caption: 'Two more calls fail. The last one gets no answer and hits Checkout’s timeout. Now 5 of the last 10 calls have failed, which is 50%. The breaker **trips open** and starts a 5-second cool-down.',
            focus: ['caller', 'breaker', 'inventory'],
            activeEdges: ['c-b', 'b-i'],
            nodeState: { breaker: { tone: 'error', badge: 'OPEN', note: 'half-open in 5 s' }, inventory: { tone: 'error', badge: 'no answer' } },
            packets: [
              { path: ['caller', 'breaker', 'inventory'], label: 'GET /stock/7' },
              { path: ['breaker', 'caller'], label: 'timeout', tone: 'error', delay: 2 },
            ],
            inspect: [{ label: 'Breaker log', content: '14:02:07.410 failure 5 of last 10 (50%)\n14:02:07.410 CLOSED -> OPEN\n14:02:07.410 cool-down 5 s, half-open at 14:02:12.410' }],
          },
          {
            title: 'Open: fail fast',
            caption: 'New calls never reach Inventory. The breaker rejects them in about a millisecond, so Checkout’s threads aren’t tied up, and Inventory gets room to recover.',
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
            caption: 'After 5 seconds the breaker moves to **half-open**, like flipping the switch back up. It lets one trial call through to test Inventory. Other calls keep failing fast until the trial finishes.',
            focus: ['caller', 'breaker', 'inventory'],
            activeEdges: ['c-b', 'b-i'],
            nodeState: { breaker: { tone: 'warn', badge: 'HALF-OPEN', note: 'trial 1' }, inventory: { tone: 'error', badge: 'still failing' } },
            packets: [{ path: ['caller', 'breaker', 'inventory'], label: 'trial call' }],
          },
          {
            title: 'The trial fails: open again',
            caption: 'Inventory is still broken, and the trial hits Checkout’s 5-second timeout. The breaker goes straight back to **open** for a fresh 5-second cool-down, like a switch that trips again the moment you flip it. Only one call was risked.',
            focus: ['caller', 'breaker', 'inventory'],
            activeEdges: ['c-b'],
            nodeState: { breaker: { tone: 'error', badge: 'OPEN', note: 'half-open in 5 s' }, inventory: { tone: 'error', badge: 'still failing' } },
            packets: [{ path: ['breaker', 'caller'], label: 'timeout', tone: 'error' }],
            inspect: [{ label: 'Breaker log', content: '14:02:17.412 trial call timed out\n14:02:17.412 HALF-OPEN -> OPEN\n14:02:17.412 cool-down 5 s' }],
          },
          {
            title: 'Inventory recovers, the next trial succeeds',
            caption: 'Someone stops the sales report and the database is fast again. After the next cool-down, the trial call succeeds. One success is promising, but it isn’t proof.',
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
            inspect: [{ label: 'Breaker log', content: '14:02:23.031 trial 3 of 3 succeeded\n14:02:23.031 HALF-OPEN -> CLOSED\n14:02:23.031 window cleared' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A timeout limits how long one call can hurt you. A breaker stops you from making the call at all.**',
    },
    { kind: 'heading', text: 'Choosing the thresholds' },
    {
      kind: 'list',
      items: [
        '**What counts as a failure**: timeouts, connection errors and `5xx` responses. A `404` or `400` usually means the request was wrong, not that the dependency is sick, so most teams don’t count it.',
        '**When to trip**: use either a failure *rate* over a window, or a count of failures *in a row*. A rate might be 50% of the last 10 calls, or of the last 30 seconds. A count might be 5 failures in a row. A rate is less jumpy under high traffic.',
        '**Minimum calls**: don’t judge on too little data. Two failures out of two calls is 100%, but it might be noise. Require a minimum number of calls in the window before tripping.',
        '**Cool-down**: long enough for the dependency to recover, often a few seconds to a minute. Short enough that you notice the recovery quickly.',
        '**Half-open trials**: let only a few calls through, so a still-broken dependency isn’t flooded the moment the cool-down ends.',
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'A breaker doesn’t save the first requests',
      text: 'The breaker can only count a failure once a call has failed. If the dependency hangs, the first wave of calls still waits out its full timeout before the breaker has enough evidence to open. Timeouts and breakers work as a pair. The timeout limits how long the first wave waits. The breaker stops the waves after it.',
    },
    { kind: 'heading', text: 'Fallbacks: what to return instead' },
    {
      kind: 'text',
      text: 'Failing fast protects your threads. But Meera still sees an error, unless you have something better to give her. A **fallback** is a planned answer for when the real call isn’t possible. The right one depends on the feature:',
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
      text: 'Some operations must never get a "pretend it worked" fallback. Never report a payment as successful, or a permission check as passed, just because the real service is down. For those, failing clearly *is* the right fallback.',
    },
    { kind: 'heading', text: 'Bulkheads: one leak, one compartment' },
    {
      kind: 'text',
      text: 'Back to the cascade. The web frontend used one shared [thread pool](lesson:timeouts-retries-and-backoff) for everything, so slow checkout calls ate the threads that Meera’s home page needed. It was a ship with no inner walls: one hole, and the whole hull fills. A **bulkhead** gives each dependency its own limited pool. The pool can be threads, connections, or a simple cap on how many calls run at once. A dependency that hangs can fill its own pool, but nothing more.',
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
            caption: 'The Product API splits its 30 threads: 15 may call Payments, 10 may call Search, 5 may call the recommender. All three are healthy and answer quickly. Now let’s make one of them hang.',
            focus: ['users', 'api', 'pay', 'search', 'recs'],
            activeEdges: ['u-a', 'a-p', 'a-s', 'a-r'],
            nodeState: { pay: { tone: 'ok', badge: '2/15 busy' }, search: { tone: 'ok', badge: '1/10 busy' }, recs: { tone: 'ok', badge: '1/5 busy' } },
            packets: [
              { path: ['users', 'api', 'pay'], label: 'pay' },
              { path: ['users', 'api', 'search'], label: 'search', delay: 0.4 },
              { path: ['users', 'api', 'recs'], label: 'recs', delay: 0.8 },
              { path: ['pay', 'api', 'users'], label: '200 OK', tone: 'response', delay: 2 },
              { path: ['search', 'api', 'users'], label: '200 OK', tone: 'response', delay: 2.4 },
              { path: ['recs', 'api', 'users'], label: '200 OK', tone: 'response', delay: 2.8 },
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
            caption: 'A shopper opens a product page. Its call to the recommender finds that pool full. Instead of waiting, the call is rejected immediately, and the page comes back without the panel. That’s a fallback.',
            focus: ['users', 'api', 'recs'],
            activeEdges: ['u-a'],
            nodeState: { recs: { tone: 'error', badge: '5/5 busy' }, api: { tone: 'warn', badge: 'recs rejected' } },
            packets: [
              { path: ['users', 'api'], label: 'GET /products/7' },
              { path: ['api', 'users'], label: 'page, no recs', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'API log', content: '09:12:44 recs pool full (5/5), call rejected\n09:12:44 product page rendered without "you\n         might also like" panel' }],
          },
          {
            title: 'Payments and search are untouched',
            caption: 'The other 25 threads were never available to the recommender, so checkout and search work normally. The leak flooded one compartment, and the ship stays afloat.',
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
              { path: ['pay', 'api', 'users'], label: '200 OK', tone: 'response', delay: 2 },
              { path: ['search', 'api', 'users'], label: '200 OK', tone: 'response', delay: 2.4 },
            ],
            loop: true,
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The price is efficiency. With fixed pools, Search can’t borrow idle Payments threads during a search spike. So size pools from real traffic, and protect the critical paths first.\n\nBulkheads exist at other levels too. You can keep a separate connection pool per database. You can run separate server groups for paying customers, or for internal [batch jobs](lesson:batch-and-stream-processing). A batch job is a large background task, such as a nightly sales report. You can also deploy critical and non-critical features separately. For example, a shop can run its checkout code on its own servers, so a bug that crashes the product-review servers can’t touch checkout. **Walls cost a little space, and they’re why the ship still floats.**',
    },
    { kind: 'heading', text: 'Load shedding' },
    {
      kind: 'text',
      text: 'Sometimes nothing is broken. There’s simply more traffic than the service can handle. If it tries to serve everyone, requests queue up and every request gets slow. Many time out after the work was already done. **Load shedding** means turning away the excess early with a quick `503`, often with `Retry-After`. That way, the requests you do accept still finish fast.\n\nGood shedding is selective. Drop background jobs and prefetches before checkout or login requests. A prefetch is a request an app makes in advance, in case the user needs the data soon. A concrete rule: when the server is above 90% of its capacity, reject requests marked low priority, such as `GET /recommendations`, and keep accepting `POST /checkout`. Limiting each client’s share of traffic is the subject of the next lesson, [Rate limiting](lesson:rate-limiting).',
    },
    { kind: 'heading', text: 'Try it: break the dependency yourself' },
    {
      kind: 'text',
      text: 'In the simulator, users send 20 requests a second to our service. The service has 10 worker threads, and every call to its dependency has a 2-second timeout. The breaker follows the same rules as the diagram above. You can move its failure threshold between 20% and 80%, and its cool-down between 2 and 10 seconds.\n\nStart with the breaker off and make the dependency slow. At 20 requests a second, all 10 threads are stuck within about half a second, and new users get a `503`. Then turn on the breaker, and later the fallback, and compare.',
    },
    {
      kind: 'lab',
      lab: 'circuit-breaker',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Netflix’s Hystrix',
      text: 'Netflix’s open-source Java library Hystrix helped make these patterns widely known. Its [wiki](https://github.com/Netflix/Hystrix/wiki) says it "evolved out of resilience engineering work that the Netflix API team began in 2011." Hystrix wraps every call to a dependency. It keeps "a small thread-pool (or semaphore) for each dependency". A semaphore is a simple counter that caps how many calls may run at once. When that pool is full, Hystrix rejects calls instead of queueing them, which is a bulkhead. Circuit breakers and fallbacks sit on top.\n\nThe wiki warns that under high traffic, a single slow (“latent”) backend dependency "can cause all resources to become saturated in seconds on all servers". That’s the cascade in the first diagram. Hystrix is now in maintenance mode. [Its README](https://github.com/Netflix/Hystrix) says Netflix would use active projects such as resilience4j for new internal projects.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Use a library or the mesh',
      text: 'You’ll rarely write a breaker from scratch. Resilience libraries exist for most languages. The sidecar proxies of a [service mesh](lesson:service-discovery-and-communication) can also apply breaker-like rules outside the application. These include connection and request limits, and **outlier detection**. Outlier detection temporarily stops sending traffic to one instance after it returns too many errors in a row. The ideas and settings are the same as in this lesson.',
    },
  ],
  takeaways: [
    'Cascading failures usually start with something **slow**: waiting callers run out of threads, then their callers do, until unrelated pages fail.',
    'A **circuit breaker** starts closed, and calls pass. It opens when failures cross a threshold, and calls fail fast. After a cool-down it goes **half-open** to test with a few trial calls.',
    'Trip on a failure rate or on failures in a row over a window. Require a minimum number of calls, and count only real dependency failures.',
    'Pair failing fast with a **fallback**: cached data, a default, or a degraded feature. Never fake success for payments or permissions.',
    '**Bulkheads** give each dependency its own limited pool so one can’t use up shared resources. **Load shedding** turns away excess traffic early.',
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
