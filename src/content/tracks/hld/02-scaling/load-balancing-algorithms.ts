import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const lbInfo = 'The load balancer. For every request it runs its **algorithm** to choose one server from the pool.';

const users: DiagramNode = { id: 'users', label: 'Users', sublabel: 'requests', kind: 'user', x: 90, y: 180, info: 'Incoming traffic from many users.' };
const lb: DiagramNode = { id: 'lb', label: 'Load balancer', kind: 'loadbalancer', x: 300, y: 180, w: 150, info: lbInfo };

const srv = (id: string, name: string, y: number, info: string, hidden = false): DiagramNode => ({
  id,
  label: `Server ${name}`,
  kind: 'server',
  x: 600,
  y,
  hidden,
  info,
});

const threeServers = [
  srv('a', 'A', 70, 'Server A: a modern machine that can handle about 150 requests per second.'),
  srv('b', 'B', 180, 'Server B: the same kind of machine as A, about 150 requests per second.'),
  srv('c', 'C', 290, 'Server C: an older machine. It runs the same code but handles only about 60 requests per second.'),
];

const threeEdges = [
  { id: 'u-lb', from: 'users', to: 'lb' },
  { id: 'lb-a', from: 'lb', to: 'a' },
  { id: 'lb-b', from: 'lb', to: 'b' },
  { id: 'lb-c', from: 'lb', to: 'c' },
];

/* Hashing diagram */
const clientX: DiagramNode = { id: 'cx', label: 'Client X', sublabel: '198.51.100.7', kind: 'browser', x: 90, y: 120, info: 'A client whose IP address is `198.51.100.7`. Its address is the input to the hash.' };
const clientY: DiagramNode = { id: 'cy', label: 'Client Y', sublabel: '192.0.2.44', kind: 'browser', x: 90, y: 300, info: 'Another client, with address `192.0.2.44`.' };
const lbHash: DiagramNode = { id: 'lb', label: 'Load balancer', sublabel: 'IP hash', kind: 'loadbalancer', x: 310, y: 210, w: 150, info: 'A load balancer that picks a server by hashing the client’s IP address.' };
const hashServers = [
  srv('a', 'A', 65, 'Server A, position 0 in the server list.'),
  srv('b', 'B', 160, 'Server B, position 1 in the server list.'),
  srv('c', 'C', 255, 'Server C, position 2 in the server list.'),
  srv('d', 'D', 350, 'Server D, added later at position 3.', true),
].map((n) => ({ ...n, x: 620 }));

/* Power of two choices diagram */
const usersP2c: DiagramNode = { ...users, y: 210 };
const lbP2c: DiagramNode = { id: 'lb', label: 'Load balancer', sublabel: 'two choices', kind: 'loadbalancer', x: 300, y: 210, w: 150, info: 'A load balancer using **power of two random choices**: pick two servers at random, send to the one with fewer active requests.' };
const fiveServers = ['A', 'B', 'C', 'D', 'E'].map((name, i) =>
  srv(name.toLowerCase(), name, 50 + i * 80, `Server ${name}, one of five identical servers.`),
);
const fiveEdges = [{ id: 'u-lb', from: 'users', to: 'lb' }, ...['a', 'b', 'c', 'd', 'e'].map((id) => ({ id: `lb-${id}`, from: 'lb', to: id }))];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Back at the restaurant door, it’s Friday night. A dozen families are waiting, and three waiters are on the floor. Two are old hands. The third joined last week and is still slow. Each time a family steps in, the host has a second to decide: which waiter gets them?\n\nHosts fall into a few habits. Seat families with each waiter in turn. Look for the waiter with the fewest tables right now. Or always give a regular the same waiter, who already knows their order. A [load balancer](lesson:load-balancers) faces the same choice for every request, often thousands of times a second. The rule it follows is its **load balancing algorithm**.\n\nA good rule keeps every server comfortably busy. A poor one buries one server while the others sit idle. The rules fall into two groups. **Static** algorithms follow a fixed rule and ignore how busy servers are right now. **Dynamic** algorithms look at live information, such as how many requests each server is handling, and adapt.',
    },
    {
      kind: 'table',
      caption: 'The host’s habits, and the algorithms they become.',
      columns: ['At the restaurant door', 'Algorithm'],
      rows: [
        ['Seat families with each waiter in turn', 'Round robin'],
        ['Give the new waiter fewer tables on purpose', 'Weighted round robin'],
        ['Send the family to the waiter with the fewest tables', 'Least connections'],
        ['Regulars always get the same waiter', 'Hash-based'],
        ['Glance at two waiters and pick the less busy one', 'Power of two random choices'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Static algorithm', meaning: 'Chooses by a fixed rule (take turns, hash a value, pick at random) without looking at current server load.' },
        { term: 'Dynamic algorithm', meaning: 'Chooses using live information about each server, such as active connections or recent response times.' },
        { term: 'Active connections', meaning: 'Requests (or connections) a server is handling right now: sent to it but not yet finished.' },
        { term: 'Weight', meaning: 'A number that says how big a share of traffic a server should get relative to the others.' },
        { term: 'Hash', meaning: 'A function that turns any input, such as an IP address, into a number. The same input always gives the same number.' },
      ],
    },
    { kind: 'heading', text: 'Round robin, and where it goes wrong' },
    {
      kind: 'text',
      text: '**Round robin** sends requests to each server in turn: A, B, C, A, B, C, and so on. It’s simple, needs no information about the servers, and spreads requests evenly by count. That’s perfect when the servers are equal. Ours aren’t: server C is the slow new waiter.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Round robin with one slow server',
        width: 800,
        height: 360,
        nodes: [users, lb, ...threeServers],
        edges: threeEdges,
        steps: [
          {
            title: 'Request 1 goes to A',
            caption: 'Round robin keeps a pointer to the next server in the list. It starts at A.',
            focus: ['users', 'lb', 'a'],
            activeEdges: ['u-lb', 'lb-a'],
            nodeState: { a: { badge: '1 request' } },
            packets: [{ path: ['users', 'lb', 'a'], label: 'request 1' }],
            inspect: [{ label: 'Round robin state', content: 'order:  A → B → C → back to A\nsent:   request 1 → A\nnext:   B' }],
          },
          {
            title: 'Request 2 goes to B',
            caption: 'The pointer moves on to B.',
            focus: ['users', 'lb', 'b'],
            activeEdges: ['u-lb', 'lb-b'],
            nodeState: { a: { badge: '1 request' }, b: { badge: '1 request' } },
            packets: [{ path: ['users', 'lb', 'b'], label: 'request 2' }],
            inspect: [{ label: 'Round robin state', content: 'sent:   request 2 → B\nnext:   C' }],
          },
          {
            title: 'Request 3 goes to C',
            caption: 'Then C.',
            focus: ['users', 'lb', 'c'],
            activeEdges: ['u-lb', 'lb-c'],
            nodeState: { a: { badge: '1 request' }, b: { badge: '1 request' }, c: { badge: '1 request' } },
            packets: [{ path: ['users', 'lb', 'c'], label: 'request 3' }],
            inspect: [{ label: 'Round robin state', content: 'sent:   request 3 → C\nnext:   A (wrap around)' }],
          },
          {
            title: 'Request 4 wraps around to A',
            caption: 'At the end of the list, the pointer wraps back to the start.',
            focus: ['users', 'lb', 'a'],
            activeEdges: ['u-lb', 'lb-a'],
            nodeState: { a: { badge: '2 requests' }, b: { badge: '1 request' }, c: { badge: '1 request' } },
            packets: [{ path: ['users', 'lb', 'a'], label: 'request 4' }],
            inspect: [{ label: 'Round robin state', content: 'sent:   request 4 → A\nnext:   B' }],
          },
          {
            title: 'After 300 requests: perfectly even',
            caption: 'Each server has received exactly 100 requests. That’s fair only if every server is equally fast and every request costs about the same.',
            focus: ['users', 'lb', 'a', 'b', 'c'],
            activeEdges: ['u-lb', 'lb-a', 'lb-b', 'lb-c'],
            loop: true,
            nodeState: { a: { tone: 'ok', badge: '100 requests' }, b: { tone: 'ok', badge: '100 requests' }, c: { tone: 'ok', badge: '100 requests' } },
            packets: [
              { path: ['users', 'lb', 'a'], label: 'request' },
              { path: ['users', 'lb', 'b'], label: 'request', delay: 0.4 },
              { path: ['users', 'lb', 'c'], label: 'request', delay: 0.8 },
            ],
          },
          {
            title: 'But server C is slower',
            caption: 'C is an older machine: it handles about 60 requests per second, while A and B handle about 150. Traffic is 270 per second, so each server gets 90. A and B cope easily. C falls behind by 30 requests every second.',
            focus: ['users', 'lb', 'a', 'b', 'c'],
            activeEdges: ['u-lb', 'lb-a', 'lb-b', 'lb-c'],
            loop: true,
            nodeState: {
              a: { tone: 'ok', badge: '60% busy' },
              b: { tone: 'ok', badge: '60% busy' },
              c: { tone: 'error', badge: 'queue +30/s' },
            },
            packets: [
              { path: ['users', 'lb', 'a'], label: 'request' },
              { path: ['users', 'lb', 'b'], label: 'request', delay: 0.4 },
              { path: ['users', 'lb', 'c'], label: 'request', delay: 0.8 },
            ],
            inspect: [
              {
                label: 'Per server, at 270 requests/s',
                content: 'SERVER  CAN DO   RECEIVES  BUSY\nA       150/s    90/s       60%\nB       150/s    90/s       60%\nC        60/s    90/s      overloaded',
              },
            ],
          },
          {
            title: 'Ten seconds later, C is drowning',
            caption: 'About 300 requests are now waiting on C. At 60 per second, a new request there waits roughly 5 seconds, and many time out. One request in three has a bad time while A and B still have room to spare. Round robin never looks at how busy a server is.',
            focus: ['users', 'lb', 'c'],
            activeEdges: ['lb-c'],
            nodeState: {
              a: { tone: 'ok', badge: '60% busy' },
              b: { tone: 'ok', badge: '60% busy' },
              c: { tone: 'error', badge: '300 waiting', note: 'new requests wait ~5 s' },
            },
            packets: [
              { path: ['users', 'lb', 'c'], label: 'request' },
              { path: ['lb', 'users'], label: '504 timeout', tone: 'error', delay: 2 },
            ],
            inspect: [{ label: 'The arithmetic', content: 'C falls behind by 90 − 60 = 30 requests/s\nafter 10 s:  30 × 10 = 300 waiting\nwait time:   300 ÷ 60 per second = ~5 s' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Equal servers can hit the same problem when requests cost very different amounts. Say most requests take 5 ms, but some, such as generating a report, take 5 seconds. Round robin may hand several slow ones to the same server, and it keeps sending that server its normal share anyway.\n\n**Round robin is fair by count, not by effort.**',
    },
    { kind: 'heading', text: 'Weighted round robin' },
    {
      kind: 'text',
      text: 'A sensible host gives the new waiter fewer tables on purpose. **Weighted round robin** does exactly that: each server gets a weight, and turns in proportion to it. A and B can each do 150 requests per second and C can do 60, so weights of 5, 5 and 2 match their capacity exactly. Out of every 12 requests, A gets 5, B gets 5 and C gets 2.\n\nAt 270 requests per second, that’s about 112, 112 and 45, which keeps all three servers about 75% busy. Good implementations spread the turns out instead of sending five requests in a row to A.\n\nWeights are still static, though. They work well when you know the differences in advance, such as different machine sizes. They can’t react to a server that turns slow for some other reason.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Weighted round robin with weights 5, 5 and 2',
        width: 800,
        height: 360,
        nodes: [users, lb, ...threeServers],
        edges: threeEdges,
        steps: [
          {
            title: 'Each server gets a weight',
            caption: 'The same three servers, now with weights that match their capacity: 5 for A, 5 for B and 2 for C. Out of every 12 requests, A should get 5, B should get 5 and C should get 2.',
            focus: ['lb', 'a', 'b', 'c'],
            nodeState: { a: { badge: 'weight 5' }, b: { badge: 'weight 5' }, c: { badge: 'weight 2' } },
            inspect: [{ label: 'Weights', content: 'A  weight 5   can do 150 requests/s\nB  weight 5   can do 150 requests/s\nC  weight 2   can do  60 requests/s\n   total 12' }],
          },
          {
            title: 'Turns in proportion, spread out',
            caption: 'The load balancer hands out turns in proportion to the weights. A good implementation mixes them, so A never gets five requests in a row and C gets a turn every few requests.',
            focus: ['users', 'lb', 'a', 'b', 'c'],
            activeEdges: ['u-lb', 'lb-a', 'lb-b', 'lb-c'],
            loop: true,
            nodeState: { a: { badge: '5 of 12' }, b: { badge: '5 of 12' }, c: { badge: '2 of 12' } },
            packets: [
              { path: ['users', 'lb', 'a'], label: 'request' },
              { path: ['users', 'lb', 'b'], label: 'request', delay: 0.3 },
              { path: ['users', 'lb', 'c'], label: 'request', delay: 0.6 },
              { path: ['users', 'lb', 'a'], label: 'request', delay: 0.9 },
              { path: ['users', 'lb', 'b'], label: 'request', delay: 1.2 },
            ],
            inspect: [{ label: 'One smooth order for 12 requests', content: 'A B C A B A B A B C A B\n\nA: 5   B: 5   C: 2   then the order repeats' }],
          },
          {
            title: 'Every server about 75% busy',
            caption: 'At 270 requests per second, A and B each get about 112 and C gets about 45. That’s three quarters of what each server can do, so even the old machine keeps up.',
            focus: ['users', 'lb', 'a', 'b', 'c'],
            activeEdges: ['u-lb', 'lb-a', 'lb-b', 'lb-c'],
            loop: true,
            nodeState: { a: { tone: 'ok', badge: '~112 req/s' }, b: { tone: 'ok', badge: '~112 req/s' }, c: { tone: 'ok', badge: '~45 req/s' } },
            packets: [
              { path: ['users', 'lb', 'a'], label: 'request' },
              { path: ['users', 'lb', 'b'], label: 'request', delay: 0.3 },
              { path: ['users', 'lb', 'c'], label: 'request', delay: 0.6 },
              { path: ['users', 'lb', 'a'], label: 'request', delay: 0.9 },
              { path: ['users', 'lb', 'b'], label: 'request', delay: 1.2 },
            ],
            inspect: [
              {
                label: 'Per server, at 270 requests/s',
                content: 'SERVER  CAN DO   RECEIVES  BUSY\nA       150/s    ~112/s    ~75%\nB       150/s    ~112/s    ~75%\nC        60/s     ~45/s    ~75%',
              },
            ],
          },
          {
            title: 'But weights can’t react',
            caption: 'Now say a backup job starts on C, and C slows to about 30 requests per second. Its weight is still 2, so it still gets about 45 per second, and a queue builds again. Weights handle differences you know in advance, not surprises.',
            focus: ['users', 'lb', 'c'],
            activeEdges: ['u-lb', 'lb-c'],
            nodeState: {
              a: { tone: 'ok', badge: '~75% busy' },
              b: { tone: 'ok', badge: '~75% busy' },
              c: { tone: 'error', badge: 'queue +15/s', note: 'backup job running' },
            },
            packets: [{ path: ['users', 'lb', 'c'], label: 'request' }],
            inspect: [{ label: 'Server C now', content: 'can do:    ~30 requests/s   (backup job running)\nreceives:  ~45 requests/s   (weight 2 of 12)\nfalls behind by ~15 requests every second' }],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'nginx',
      caption: 'Weights in an Nginx configuration. Nginx’s documented default method is weighted round robin. With no `weight`, each server counts as 1.',
      code: 'upstream app_servers {\n    server 10.0.1.11:8080 weight=5;   # server A\n    server 10.0.1.12:8080 weight=5;   # server B\n    server 10.0.1.13:8080 weight=2;   # server C, the older machine\n}',
    },
    { kind: 'heading', text: 'Least connections' },
    {
      kind: 'text',
      text: 'The best hosts don’t follow a fixed order at all. They look at the floor and send the family to the waiter with the fewest tables right now. **Least connections** does the same: each new request goes to the server with the fewest active requests.\n\nSome products call it **least outstanding requests**. AWS’s Application Load Balancer, for example, offers it under that name, with round robin as its default. The lab at the end of this lesson calls it **least busy**. The load balancer has to keep a live count for each server. That’s easy, because every request and every response passes through it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Least connections',
        width: 800,
        height: 360,
        nodes: [users, lb, ...threeServers],
        edges: threeEdges,
        steps: [
          {
            title: 'The load balancer counts active requests',
            caption: 'Right now A is handling 3 requests, B is handling 1, and C is handling 2.',
            focus: ['lb', 'a', 'b', 'c'],
            nodeState: { a: { badge: '3 active' }, b: { badge: '1 active' }, c: { badge: '2 active' } },
            inspect: [{ label: 'Active requests', content: 'A: 3\nB: 1\nC: 2' }],
          },
          {
            title: 'A new request goes to B',
            caption: 'B has the fewest active requests, so the new request goes to B, and B’s count rises to 2.',
            focus: ['users', 'lb', 'b'],
            activeEdges: ['u-lb', 'lb-b'],
            nodeState: { a: { badge: '3 active' }, b: { tone: 'busy', badge: '2 active' }, c: { badge: '2 active' } },
            packets: [{ path: ['users', 'lb', 'b'], label: 'new request' }],
            inspect: [{ label: 'Decision', content: 'A: 3   B: 1   C: 2\nfewest: B  → send to B' }],
          },
          {
            title: 'A finishes two requests',
            caption: 'Two of A’s requests finish, and their responses pass back through the load balancer, which lowers A’s count to 1.',
            focus: ['users', 'lb', 'a'],
            activeEdges: ['u-lb', 'lb-a'],
            nodeState: { a: { tone: 'ok', badge: '1 active' }, b: { badge: '2 active' }, c: { badge: '2 active' } },
            packets: [
              { path: ['a', 'lb', 'users'], label: '200 OK', tone: 'response' },
              { path: ['a', 'lb', 'users'], label: '200 OK', tone: 'response', delay: 0.4 },
            ],
            inspect: [{ label: 'Active requests', content: 'A: 1   (was 3)\nB: 2\nC: 2' }],
          },
          {
            title: 'The next request goes to A',
            caption: 'Now A has the fewest, so it gets the next request. The choice follows the real state of the servers, not a fixed order.',
            focus: ['users', 'lb', 'a'],
            activeEdges: ['u-lb', 'lb-a'],
            nodeState: { a: { tone: 'busy', badge: '2 active' }, b: { badge: '2 active' }, c: { badge: '2 active' } },
            packets: [{ path: ['users', 'lb', 'a'], label: 'new request' }],
            inspect: [{ label: 'Decision', content: 'A: 1   B: 2   C: 2\nfewest: A  → send to A' }],
          },
          {
            title: 'The slow server limits itself',
            caption: 'Remember that C is slower. Its requests take longer to finish, so its count drops more slowly, and it’s less often the one with the fewest. So it gets fewer new requests. The counts stay level, but each server gets traffic roughly in proportion to its speed, with no weights configured.',
            focus: ['users', 'lb', 'a', 'b', 'c'],
            activeEdges: ['u-lb', 'lb-a', 'lb-b', 'lb-c'],
            loop: true,
            nodeState: { a: { tone: 'ok', badge: '~112 req/s' }, b: { tone: 'ok', badge: '~112 req/s' }, c: { tone: 'ok', badge: '~45 req/s' } },
            packets: [
              { path: ['users', 'lb', 'a'], label: 'request' },
              { path: ['users', 'lb', 'b'], label: 'request', delay: 0.3 },
              { path: ['users', 'lb', 'a'], label: 'request', delay: 0.6 },
              { path: ['users', 'lb', 'b'], label: 'request', delay: 0.9 },
              { path: ['users', 'lb', 'c'], label: 'request', delay: 1.2 },
            ],
            inspect: [
              {
                label: 'Roughly, at 270 requests/s',
                content: 'SERVER  CAN DO   RECEIVES  BUSY\nA       150/s    ~112/s    ~75%\nB       150/s    ~112/s    ~75%\nC        60/s     ~45/s    ~75%',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Least connections is a strong default, with two weak spots. First, an active connection isn’t the same as real load: a long-lived connection that sits mostly idle counts the same as a heavy one. Second, when there are several load balancer instances, each one only sees the requests that passed through it.\n\n**Least response time** goes a step further. It prefers servers that have been answering fastest recently, often combined with the active count. It reacts to slowness from any cause. But response times are measured after the fact, so the information always lags a little behind reality.\n\n**Count the work in flight, and each server’s speed sets its own share.**',
    },
    { kind: 'heading', text: 'Hash-based: the same client to the same server' },
    {
      kind: 'text',
      text: 'Every restaurant has its regulars. Joseph comes in every Thursday, and his waiter already knows his order: filter coffee, no sugar. Send him to a different waiter each week, and that knowledge goes to waste.\n\nServers have regulars too. A server may keep a **cache**: copies of data it fetched recently, held in its own memory, so the next request for the same thing can skip the database. If user 42’s requests keep reaching the same server, that server’s copy of user 42’s data stays useful. Caches get their own module, starting with [Caching fundamentals](lesson:caching-fundamentals).\n\n**Hash-based** balancing computes a hash of something in the request, most often the client’s IP address (**IP hash**), and uses it to choose the server. The same input always gives the same hash, so the same client goes to the same server, with no table to remember. Think of a host with a fixed rule, such as "surnames A to H go to the first waiter", instead of a memory for faces.\n\nThe simplest version divides the hash by the number of servers and uses the remainder, written `hash mod N`. For example, `7 mod 3 = 1`, because 7 is 2 × 3 with 1 left over. The remainder is always between 0 and N − 1, so it works directly as a position in the server list.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'IP hash with hash mod N',
        width: 800,
        height: 420,
        nodes: [clientX, clientY, lbHash, ...hashServers],
        edges: [
          { id: 'x-lb', from: 'cx', to: 'lb' },
          { id: 'y-lb', from: 'cy', to: 'lb' },
          { id: 'lb-a', from: 'lb', to: 'a' },
          { id: 'lb-b', from: 'lb', to: 'b' },
          { id: 'lb-c', from: 'lb', to: 'c' },
          { id: 'lb-d', from: 'lb', to: 'd', hidden: true },
        ],
        steps: [
          {
            title: 'Client X is hashed to server B',
            caption: 'The load balancer hashes X’s IP address and gets a number. With 3 servers, it takes the remainder after dividing by 3. The remainder is 1, which is position 1 in the list: server B.',
            focus: ['cx', 'lb', 'b'],
            activeEdges: ['x-lb', 'lb-b'],
            nodeState: { b: { tone: 'busy', badge: 'client X' } },
            packets: [{ path: ['cx', 'lb', 'b'], label: 'request' }],
            inspect: [{ label: 'Choosing a server', content: 'key:      198.51.100.7\nhash:     7516        (example value)\nservers:  [A, B, C]   N = 3\n7516 mod 3 = 1  →  servers[1] = B' }],
          },
          {
            title: 'Client X again: B again',
            caption: 'X sends another request. Same address, same hash, same remainder, so it reaches B again. The load balancer didn’t need to remember anything.',
            focus: ['cx', 'lb', 'b'],
            activeEdges: ['x-lb', 'lb-b'],
            nodeState: { b: { tone: 'busy', badge: 'client X' } },
            packets: [{ path: ['cx', 'lb', 'b'], label: 'request' }],
            inspect: [{ label: 'Choosing a server', content: '7516 mod 3 = 1  →  B   (same as before)' }],
          },
          {
            title: 'Client Y is hashed to server C',
            caption: 'Y has a different address, so it gets a different hash, and here a different server.',
            focus: ['cy', 'lb', 'c'],
            activeEdges: ['y-lb', 'lb-c'],
            nodeState: { b: { badge: 'client X' }, c: { tone: 'busy', badge: 'client Y' } },
            packets: [{ path: ['cy', 'lb', 'c'], label: 'request' }],
            inspect: [{ label: 'Choosing a server', content: 'key:      192.0.2.44\nhash:     3302        (example value)\n3302 mod 3 = 2  →  servers[2] = C' }],
          },
          {
            title: 'Add server D: clients get reshuffled',
            caption: 'A fourth server joins, so N becomes 4. Y still lands on C, but X now lands on A. Everything B had cached for X is no use any more, and A starts from nothing.',
            show: ['d', 'lb-d'],
            focus: ['cx', 'cy', 'lb', 'a', 'c', 'd'],
            activeEdges: ['x-lb', 'y-lb', 'lb-a', 'lb-c'],
            nodeState: { a: { tone: 'warn', badge: 'X moved here' }, b: { badge: 'X was here' }, c: { tone: 'ok', badge: 'Y stayed' }, d: { badge: 'new' } },
            packets: [
              { path: ['cx', 'lb', 'a'], label: 'request' },
              { path: ['cy', 'lb', 'c'], label: 'request', delay: 0.5 },
            ],
            inspect: [{ label: 'Same clients, N = 4', content: 'X: 7516 mod 4 = 0  →  A   (was B: moved)\nY: 3302 mod 4 = 2  →  C   (was C: stayed)' }],
          },
          {
            title: 'About 3 in every 4 clients move',
            caption: 'X and Y are only two clients. Try every hash value and a pattern appears: out of every 12, only 3 keep their server. D takes a quarter of the clients, and A, B and C each swap two thirds of theirs, so most cached data is suddenly on the wrong server.',
            focus: ['lb', 'a', 'b', 'c', 'd'],
            activeEdges: ['lb-a', 'lb-b', 'lb-c', 'lb-d'],
            nodeState: {
              a: { tone: 'warn', badge: '2 of 3 new' },
              b: { tone: 'warn', badge: '2 of 3 new' },
              c: { tone: 'warn', badge: '2 of 3 new' },
              d: { tone: 'warn', badge: 'all new' },
            },
            inspect: [
              {
                label: 'Each hash, before and after',
                content: 'HASH  N=3  N=4\n 0    A    A    same\n 1    B    B    same\n 2    C    C    same\n 3    A    D    moved\n 4    B    A    moved\n 5    C    B    moved\n 6    A    C    moved\n 7    B    D    moved\n 8    C    A    moved\n 9    A    B    moved\n10    B    C    moved\n11    C    D    moved\nthen it repeats: 3 of every 12 stay',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'That reshuffle is the main weakness of simple hashing. It’s the host redrawing all the surname ranges the day a fourth waiter joins: most regulars meet a stranger who doesn’t know their order. [Consistent hashing](lesson:consistent-hashing), covered later, fixes it: adding a fourth server moves only about a quarter of the clients.\n\nThere are two more catches. First, many users can share one IP address. The laptops in an office use private addresses inside the building and reach the internet through one public address (the private addresses from the [DNS lesson](lesson:ip-addresses-and-dns)). Mobile carriers do the same for many phones. All of them hash to the same server. Nginx’s `ip_hash`, for example, is documented to use only the first three parts of an IPv4 address (`198.51.100` for `198.51.100.7`). So even neighbors with different addresses land together.\n\nSecond, hashing ignores load completely. You can also hash other values, such as a user ID from a header or cookie, or the URL.\n\n**Hashing remembers nobody, yet sends everyone back to the same place, until the list of servers changes.**',
    },
    { kind: 'heading', text: 'Random, and the power of two random choices' },
    {
      kind: 'text',
      text: '**Random** picks any server with equal probability. It needs no shared state at all, and over many requests it evens out. Over short stretches, though, some servers get noticeably more than others. Like round robin, it ignores load.\n\n**Power of two random choices** adds one small step, like a host who glances at just two waiters and picks the less busy one. Pick **two** servers at random, then send the request to whichever has fewer active requests.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Power of two random choices',
        width: 800,
        height: 420,
        nodes: [usersP2c, lbP2c, ...fiveServers],
        edges: fiveEdges,
        steps: [
          {
            title: 'Five servers with different loads',
            caption: 'The load balancer knows how many requests each server is handling right now. C is the busiest, B the least busy.',
            focus: ['lb', 'a', 'b', 'c', 'd', 'e'],
            nodeState: { a: { badge: '4 active' }, b: { badge: '1 active' }, c: { tone: 'warn', badge: '6 active' }, d: { badge: '2 active' }, e: { badge: '3 active' } },
            inspect: [{ label: 'Active requests', content: 'A: 4   B: 1   C: 6   D: 2   E: 3' }],
          },
          {
            title: 'Pick two servers at random',
            caption: 'A request arrives. The load balancer picks two servers at random and compares only those two. This time it draws C and D.',
            focus: ['users', 'lb', 'c', 'd'],
            activeEdges: ['u-lb', 'lb-c', 'lb-d'],
            nodeState: { a: { badge: '4 active' }, b: { badge: '1 active' }, c: { tone: 'warn', badge: 'picked: 6' }, d: { tone: 'busy', badge: 'picked: 2' }, e: { badge: '3 active' } },
            packets: [{ path: ['users', 'lb'], label: 'request' }],
            inspect: [{ label: 'Decision', content: 'random pair:  C (6), D (2)' }],
          },
          {
            title: 'Send it to the less busy one',
            caption: 'D has fewer active requests than C, so D gets the request. The busy server C is spared.',
            focus: ['lb', 'd'],
            activeEdges: ['lb-d'],
            nodeState: { a: { badge: '4 active' }, b: { badge: '1 active' }, c: { tone: 'warn', badge: '6 active' }, d: { tone: 'ok', badge: '3 active' }, e: { badge: '3 active' } },
            packets: [{ path: ['lb', 'd'], label: 'request' }],
            inspect: [{ label: 'Decision', content: 'random pair:  C (6), D (2)\nless busy:    D  → send to D' }],
          },
          {
            title: 'The next request: A or E',
            caption: 'The next request draws A (4) and E (3). E is less busy, so E gets it.',
            focus: ['users', 'lb', 'a', 'e'],
            activeEdges: ['u-lb', 'lb-a', 'lb-e'],
            nodeState: { a: { badge: 'picked: 4' }, b: { badge: '1 active' }, c: { tone: 'warn', badge: '6 active' }, d: { badge: '3 active' }, e: { tone: 'ok', badge: '4 active' } },
            packets: [{ path: ['users', 'lb', 'e'], label: 'request' }],
            inspect: [{ label: 'Decision', content: 'random pair:  A (4), E (3)\nless busy:    E  → send to E' }],
          },
          {
            title: 'The third request: B or C',
            caption: 'The third request draws B (1) and C (6). B wins easily, and C loses again.',
            focus: ['users', 'lb', 'b', 'c'],
            activeEdges: ['u-lb', 'lb-b', 'lb-c'],
            nodeState: { a: { badge: '4 active' }, b: { tone: 'ok', badge: '2 active' }, c: { tone: 'warn', badge: 'picked: 6' }, d: { badge: '3 active' }, e: { badge: '4 active' } },
            packets: [{ path: ['users', 'lb', 'b'], label: 'request' }],
            inspect: [{ label: 'Decision', content: 'random pair:  B (1), C (6)\nless busy:    B  → send to B' }],
          },
          {
            title: 'The busiest server is left alone',
            caption: 'C lost every comparison it was drawn into, so it got no new work while it finished two of its requests. Once its count drops below another server’s, it can win again. The method doesn’t always find the least busy server: when A and E were drawn, B had only 1. But it reliably avoids the worst ones, and that gives most of the benefit.',
            focus: ['users', 'lb', 'a', 'b', 'c', 'd', 'e'],
            activeEdges: ['u-lb', 'lb-c'],
            nodeState: { a: { badge: '4 active' }, b: { badge: '2 active' }, c: { tone: 'ok', badge: 'draining: 4' }, d: { badge: '3 active' }, e: { badge: '4 active' } },
            packets: [
              { path: ['c', 'lb', 'users'], label: '200 OK', tone: 'response' },
              { path: ['c', 'lb', 'users'], label: '200 OK', tone: 'response', delay: 0.4 },
            ],
            inspect: [{ label: 'Active requests', content: 'A: 4   B: 2   C: 4   D: 3   E: 4\n(C finished two requests and got none)' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Why not always pick the single least busy server? Because load information is often slightly out of date, and large systems usually run several load balancers side by side. If every load balancer sends its next request to "the least busy server", they can all pick the **same** one at the same moment and flood it. Picture a wedding hall with a host at each of five doors, all spotting the same idle waiter at once. This is called **herding**. A brand-new server with zero connections is especially at risk, since it looks like the best choice to everyone at once.\n\nWith two random choices, each load balancer compares a different random pair, so their decisions spread out naturally while still steering away from busy servers. A well-known result in probability shows that this single extra choice makes the busiest server far less overloaded than picking purely at random. Michael Mitzenmacher analyzed it in his 1996 PhD thesis, [The Power of Two Choices in Randomized Load Balancing](https://www.eecs.harvard.edu/~michaelm/abstracts/mythesis.html).\n\n**One extra random look is enough to stay away from the worst servers.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Two random choices in Envoy and Nginx',
      text: 'Envoy, a widely used open-source proxy, uses this method for its **least request** balancer. According to its [documentation](https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/load_balancers), when servers have equal weights, it picks a configurable number of random servers, two by default, and sends the request to the one with the fewest active requests. Nginx offers the same idea with one line in its configuration, `random two least_conn;` (see its [upstream module documentation](https://nginx.org/en/docs/http/ngx_http_upstream_module.html)).',
    },
    { kind: 'heading', text: 'Sticky sessions' },
    {
      kind: 'text',
      text: 'Sometimes keeping a user on one server isn’t just helpful: it’s required. Usually that’s because the server keeps the user’s login **session** in its own memory, where other servers can’t see it. A session is the server’s record that "this browser belongs to user 42, who is logged in". Load balancers can handle this with **sticky sessions**, also called **session affinity**. A layer 7 balancer adds a cookie naming the chosen server, or the balancer uses IP hashing.\n\nIt works, but it fights against good balancing, and a user’s session is lost if their server dies. The [next lesson](lesson:stateless-services-and-sessions) explains the problem and the better fixes.',
    },
    {
      kind: 'table',
      caption: 'Summary of common algorithms.',
      columns: ['Algorithm', 'How it chooses', 'Uses live load?', 'Good for', 'Watch out for'],
      rows: [
        ['Round robin', 'Each server in turn', 'No', 'Equal servers, similar requests', 'Slow servers and uneven request costs'],
        ['Weighted round robin', 'In turn, in proportion to weights', 'No', 'Servers of known, different sizes', 'Cannot react to unexpected slowness'],
        ['Least connections', 'Fewest active requests', 'Yes', 'Varied request costs; a good default', 'Idle long connections; herding across many balancers'],
        ['Least response time', 'Fastest recent responses', 'Yes', 'Servers that slow down for any reason', 'Measurements lag behind reality'],
        ['IP hash / hash-based', 'Hash of a key, such as client IP', 'No', 'Keeping a client on one server', 'Reshuffles when servers change; uneven if many share an IP'],
        ['Random', 'Any server, equally likely', 'No', 'Simplicity, no shared state', 'Short-term imbalance'],
        ['Two random choices', 'Two at random, then the less busy', 'Yes', 'Many balancers, large pools', 'Needs active counts (from that balancer’s view)'],
      ],
    },
    {
      kind: 'think',
      question: 'You use IP hash across 10 servers. A company in Bengaluru with 5,000 employees starts using your product, and all of their traffic leaves the office through a single IP address. What happens?',
      answer:
        'Every one of those 5,000 users has the same client IP, so they all hash to the **same** server. That server gets a large share of total traffic while the other nine are unaffected. Hashing on a user ID instead of the IP, or using a load-aware algorithm, avoids the problem.',
    },
    { kind: 'heading', text: 'Compare algorithms in the lab' },
    {
      kind: 'text',
      text: 'This is the same playground as in the previous lesson, now with the focus on the **Algorithm** setting. It offers round robin, random, and **Least busy**. Least busy is a least-connections variant that also accounts for speed: it picks the server whose queue is shortest compared with how fast that server works. The "Make server 1 slow" toggle turns server 1 into the slow waiter, an older machine that handles 60 requests per second instead of 150. Try this:',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        'Add servers until you have three, set traffic to 300 requests per second, and turn on **Make server 1 slow**.',
        'With **Round robin**, watch server 1. It receives a third of the traffic, more than it can handle. Errors appear while the other two have room.',
        'Switch to **Random**. On average it gives server 1 the same share, so the errors stay.',
        'Switch to **Least busy**. Server 1 now receives less traffic, in line with its speed, and errors drop to zero.',
      ],
    },
    { kind: 'lab', lab: 'load-balancer' },
  ],
  takeaways: [
    '**Round robin** takes turns. It’s simple but breaks down when servers differ in speed or requests differ in cost.',
    '**Weighted round robin** handles known differences in capacity. It’s still static.',
    '**Least connections** sends work to the server with the fewest active requests and adapts to slow servers automatically.',
    '**Hash-based** balancing keeps a client on the same server, but plain `hash mod N` reshuffles most clients when servers change.',
    '**Power of two random choices** compares two random servers and picks the less busy one, which avoids overloaded servers without herding.',
  ],
  references: [
    {
      title: 'Module ngx_http_upstream_module',
      url: 'https://nginx.org/en/docs/http/ngx_http_upstream_module.html',
      source: 'nginx.org',
      note: 'Official reference for weights, least_conn, ip_hash, hash with consistent hashing, and random two.',
    },
    {
      title: 'Supported load balancers',
      url: 'https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/load_balancers',
      source: 'Envoy documentation',
      note: 'How a production proxy implements round robin, least request with two choices, ring hash and Maglev.',
    },
    {
      title: 'The Power of Two Choices in Randomized Load Balancing',
      url: 'https://www.eecs.harvard.edu/~michaelm/abstracts/mythesis.html',
      source: 'Michael Mitzenmacher (PhD thesis, 1996)',
      note: 'The analysis behind why one extra random choice helps so much.',
    },
  ],
  explainIt:
    'The load balancer runs an algorithm for every request. Round robin just takes turns, which is fine when all servers and requests are alike, but a slow server still gets an equal share and falls behind. Weighted round robin fixes known differences in capacity. Least connections adapts while running by sending work to whichever server has the fewest requests in flight. Hashing on the client IP keeps a user on the same server, but plain hash mod N reshuffles most users when the pool changes, which is why consistent hashing exists. With many load balancers, I’d consider power of two random choices. It compares two random servers and picks the less busy one, which avoids herding onto a single server.',
});
