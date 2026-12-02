import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Shared nodes                                                         */
/* ------------------------------------------------------------------ */

const lbInfo =
  'The **load balancer** has the public address that DNS points to. Every request arrives here first, and the load balancer forwards it to one healthy server from its pool.';

const server = (id: string, name: string, ip: string, y: number): DiagramNode => ({
  id,
  label: `Server ${name}`,
  sublabel: ip,
  kind: 'server',
  x: 640,
  y,
  info: `App server ${name}, one of three identical copies. It has only a private address (\`${ip}\`), so users can’t reach it directly. Only the load balancer can.`,
});

/* Diagram 1: spreading requests */
const priya: DiagramNode = { id: 'priya', label: 'Priya', sublabel: '198.51.100.7', kind: 'browser', x: 90, y: 80, info: 'Priya, one of Neha’s customers. Her browser only knows the name `api.example.com`, which resolves to the load balancer.' };
const ravi: DiagramNode = { id: 'ravi', label: 'Ravi', sublabel: '198.51.100.23', kind: 'browser', x: 90, y: 200, info: 'Another customer, sending requests to the same name.' };
const meera: DiagramNode = { id: 'meera', label: 'Meera', sublabel: '192.0.2.44', kind: 'browser', x: 90, y: 320, info: 'A third customer.' };
const lb1: DiagramNode = { id: 'lb', label: 'Load balancer', sublabel: '203.0.113.20', kind: 'loadbalancer', x: 320, y: 200, w: 150, info: lbInfo };

/* Diagram 2: health checks */
const users: DiagramNode = { id: 'users', label: 'Users', sublabel: 'all traffic', kind: 'user', x: 90, y: 180, info: 'Everyone sending requests to `api.example.com`.' };
const lb2: DiagramNode = { ...lb1, y: 180 };

/* Diagram 3: layer 4 vs layer 7 */
const browserL7: DiagramNode = { id: 'client', label: 'Browser', sublabel: '198.51.100.7', kind: 'browser', x: 90, y: 180, info: 'A customer’s browser, talking HTTPS to `shop.example.com`.' };
const lbL7: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  sublabel: '203.0.113.20',
  kind: 'loadbalancer',
  x: 320,
  y: 180,
  w: 150,
  info: 'A load balancer that can work at layer 4, with connections, or at layer 7, with HTTP requests. What it can see depends on the mode.',
};
const apiPool: DiagramNode = { id: 'api', label: 'API servers', sublabel: 'pool: /api/*', kind: 'server', x: 640, y: 90, info: 'A pool of servers that only handle API calls. It’s drawn as one box, but it’s several machines.' };
const webPool: DiagramNode = { id: 'web', label: 'Web servers', sublabel: 'pool: default', kind: 'server', x: 640, y: 270, info: 'A pool of servers for everything else, such as pages and scripts.' };

/* Diagram 4: a redundant pair */
const primary: DiagramNode = {
  id: 'lb1',
  label: 'Primary LB',
  sublabel: 'load balancer 1',
  kind: 'loadbalancer',
  x: 330,
  y: 90,
  w: 150,
  info: 'The active load balancer. Right now it owns the shared public address (the **virtual IP**) and handles all traffic.',
};
const standby: DiagramNode = {
  id: 'lb2',
  label: 'Standby LB',
  sublabel: 'load balancer 2',
  kind: 'loadbalancer',
  x: 330,
  y: 270,
  w: 150,
  info: 'An identical load balancer that handles no traffic. It watches the primary and takes over the virtual IP if the primary stops answering.',
};
const pool: DiagramNode = { id: 'servers', label: 'App servers', sublabel: 'A, B and C', kind: 'server', x: 640, y: 180, info: 'The same pool of app servers, drawn as one box. Both load balancers know about all of them.' };
const usersPair: DiagramNode = { ...users, y: 180 };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Neha now runs three identical app servers, but her shop’s app still sends every request to one name, `api.example.com`. So which of the three should each request go to? And what happens at 9 pm, in the middle of the sale, when one of them crashes?\n\nSomething has to stand in front of the servers, take every request, and hand each one to a server that’s up and has room. That something is a **load balancer**. Let’s see how it spreads traffic, how it notices a dead server, and how to stop it from becoming the weak point itself.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The person at the restaurant door',
      text: 'It’s Saturday night at a busy restaurant. Families don’t wander in and pick their own tables. One person stands at the door, greets each family, and sends them to a waiter with a free table. If a waiter goes home sick, the host simply stops sending families to that section. The families never notice.',
    },
    {
      kind: 'table',
      caption: 'Every part of the restaurant door has a partner in the system.',
      columns: ['At the restaurant', 'In the system'],
      rows: [
        ['The one front door', 'One public address that DNS points to'],
        ['Families arriving', 'Requests from users'],
        ['The host at the door', 'The load balancer'],
        ['The waiters and their tables', 'The servers in the backend pool'],
        ['Glancing at each section to check its waiter is there', 'Health checks'],
        ['A second host, ready to take over the door', 'A standby load balancer'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Load balancer', meaning: 'A component that receives incoming requests and distributes them across a group of servers.' },
        { term: 'Backend pool', meaning: 'The group of servers behind a load balancer. Also called a **target group**, **upstream** or **server farm**, depending on the product.' },
        { term: 'Health check', meaning: 'A small test request the load balancer sends to each server on a schedule, to find out whether it’s working.' },
        { term: 'Layer 4 / Layer 7', meaning: 'A layer 4 load balancer works with network connections (TCP and UDP). A layer 7 load balancer reads the HTTP requests inside them.' },
        { term: 'TLS termination', meaning: 'Decrypting HTTPS at the load balancer, so the requests behind it travel as plain HTTP or are re-encrypted.' },
        { term: 'Failover', meaning: 'Switching automatically to a standby component when the active one fails.' },
      ],
    },
    { kind: 'heading', text: 'How a load balancer spreads requests' },
    {
      kind: 'text',
      text: 'DNS points `api.example.com` at the load balancer’s public address. The app servers sit on a private network with no public addresses. When a request arrives, the load balancer picks a server, opens its own connection to it, and passes the request along. The response comes back the same way.\n\nFor now it picks servers in turn: A, then B, then C. This simplest rule is called **round robin**. The [next lesson](lesson:load-balancing-algorithms) covers smarter ways to choose.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Three users, three servers',
        width: 800,
        height: 400,
        nodes: [priya, ravi, meera, lb1, server('a', 'A', '10.0.1.11', 80), server('b', 'B', '10.0.1.12', 200), server('c', 'C', '10.0.1.13', 320)],
        edges: [
          { id: 'pr-lb', from: 'priya', to: 'lb' },
          { id: 'ra-lb', from: 'ravi', to: 'lb' },
          { id: 'me-lb', from: 'meera', to: 'lb' },
          { id: 'lb-a', from: 'lb', to: 'a' },
          { id: 'lb-b', from: 'lb', to: 'b' },
          { id: 'lb-c', from: 'lb', to: 'c' },
        ],
        groups: [{ id: 'private', label: 'Private network', x: 490, y: 30, w: 290, h: 350 }],
        steps: [
          {
            title: 'The load balancer is the front door',
            caption: 'DNS sends every user to the load balancer at `203.0.113.20`. It keeps a list of the servers behind it, called its **backend pool**. The servers only have private addresses, so the load balancer is the only way in.',
            focus: ['lb', 'a', 'b', 'c'],
            activeEdges: ['lb-a', 'lb-b', 'lb-c'],
            inspect: [
              { label: 'DNS record', content: 'api.example.com.  300  IN  A  203.0.113.20' },
              { label: 'Backend pool', content: 'pool "app"\n  A  10.0.1.11:8080\n  B  10.0.1.12:8080\n  C  10.0.1.13:8080' },
            ],
          },
          {
            title: 'Priya’s request arrives',
            caption: 'Priya opens her feed. Her browser connects to the load balancer, the only address it knows, and sends the request.',
            focus: ['priya', 'lb'],
            activeEdges: ['pr-lb'],
            nodeState: { priya: { note: 'waiting…' } },
            packets: [{ path: ['priya', 'lb'], label: 'GET /feed' }],
            inspect: [{ label: 'HTTP request', content: 'GET /feed HTTP/1.1\nHost: api.example.com' }],
          },
          {
            title: 'It forwards the request to server A',
            caption: 'It’s A’s turn, so the load balancer forwards the request to A over its own connection. It adds an `X-Forwarded-For` header with Priya’s address. Without it, A would only ever see the load balancer’s address.',
            focus: ['lb', 'a'],
            activeEdges: ['lb-a'],
            nodeState: { a: { tone: 'busy', badge: 'working' }, priya: { note: 'waiting…' } },
            packets: [{ path: ['lb', 'a'], label: 'GET /feed' }],
            inspect: [
              { label: 'Decision', content: 'pool: A, B, C   last used: none\nnext in turn: A' },
              { label: 'Forwarded to 10.0.1.11:8080', content: 'GET /feed HTTP/1.1\nHost: api.example.com\nX-Forwarded-For: 198.51.100.7' },
            ],
          },
          {
            title: 'The response comes back the same way',
            caption: 'Server A answers the load balancer, which passes the response on to Priya. As far as she can tell, she talked to `api.example.com`. She has no idea server A exists.',
            focus: ['priya', 'lb', 'a'],
            activeEdges: ['lb-a', 'pr-lb'],
            nodeState: { priya: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['a', 'lb', 'priya'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'Ravi’s request goes to server B',
            caption: 'Ravi’s request arrives next. It’s B’s turn, so B gets it.',
            focus: ['ravi', 'lb', 'b'],
            activeEdges: ['ra-lb', 'lb-b'],
            nodeState: { b: { tone: 'busy', badge: 'working' } },
            packets: [
              { path: ['ravi', 'lb', 'b'], label: 'GET /feed' },
              { path: ['b', 'lb', 'ravi'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Decision', content: 'last used: A\nnext in turn: B' }],
          },
          {
            title: 'Meera’s request goes to server C',
            caption: 'Then Meera. It’s C’s turn.',
            focus: ['meera', 'lb', 'c'],
            activeEdges: ['me-lb', 'lb-c'],
            nodeState: { c: { tone: 'busy', badge: 'working' } },
            packets: [
              { path: ['meera', 'lb', 'c'], label: 'GET /feed' },
              { path: ['c', 'lb', 'meera'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Decision', content: 'last used: B\nnext in turn: C' }],
          },
          {
            title: 'Priya again: back to A',
            caption: 'Priya refreshes, and the turn has come back around to A. That’s just timing: the load balancer isn’t tracking who Priya is. With more users, her next request could land on any server. That matters a lot in [Stateless services and sessions](lesson:stateless-services-and-sessions).',
            focus: ['priya', 'lb', 'a'],
            activeEdges: ['pr-lb', 'lb-a'],
            packets: [
              { path: ['priya', 'lb', 'a'], label: 'GET /feed' },
              { path: ['a', 'lb', 'priya'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Decision', content: 'last used: C\nnext in turn: A   (wrapped around)' }],
          },
          {
            title: 'Steady traffic, evenly shared',
            caption: 'With many users, each server gets about a third of the requests. Add a fourth server to the pool and each gets about a quarter, with no change for users.',
            focus: ['priya', 'ravi', 'meera', 'lb', 'a', 'b', 'c'],
            activeEdges: ['pr-lb', 'ra-lb', 'me-lb', 'lb-a', 'lb-b', 'lb-c'],
            loop: true,
            nodeState: {
              a: { tone: 'ok', badge: '33% of requests' },
              b: { tone: 'ok', badge: '33% of requests' },
              c: { tone: 'ok', badge: '33% of requests' },
            },
            packets: [
              { path: ['priya', 'lb', 'a'], label: 'request' },
              { path: ['ravi', 'lb', 'b'], label: 'request', delay: 0.4 },
              { path: ['meera', 'lb', 'c'], label: 'request', delay: 0.8 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Users see one address. Behind it, you can add or remove servers whenever you like.**',
    },
    { kind: 'heading', text: 'Health checks: routing around failures' },
    {
      kind: 'text',
      text: 'Here’s the uncomfortable part. A server can crash, freeze or lose its network at any moment, and it won’t announce that it’s broken. So the load balancer checks for itself, the way the host glances at each section of the restaurant.\n\nWith **active health checks**, it sends a small request such as `GET /health` to every server every few seconds. A server that answers `200 OK` in time passes. After a set number of failures **in a row**, the load balancer marks the server unhealthy and stops sending it traffic. It keeps checking, and after a set number of passes in a row, the server is put back.\n\nMany load balancers also use **passive health checks**. They watch real traffic and treat a server as unhealthy if it keeps refusing connections or returning errors.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'Typical health check settings. This is a generic example; each product names these settings a little differently.',
      code: 'health_check:\n  path: /health\n  interval: 5s            # how often to check each server\n  timeout: 2s             # no answer in 2 s counts as a failure\n  unhealthy_threshold: 3  # failures in a row before "unhealthy"\n  healthy_threshold: 2    # passes in a row before "healthy" again',
    },
    {
      kind: 'text',
      text: 'With these numbers, a dead server needs three failed checks, 5 seconds apart, before it’s taken out. Coming back, it needs two good checks in a row before it’s trusted again. Here’s what that means for users when server B crashes.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A server dies and traffic is rerouted',
        width: 800,
        height: 360,
        nodes: [users, lb2, server('a', 'A', '10.0.1.11', 70), server('b', 'B', '10.0.1.12', 180), server('c', 'C', '10.0.1.13', 290)],
        edges: [
          { id: 'u-lb', from: 'users', to: 'lb' },
          { id: 'lb-a', from: 'lb', to: 'a' },
          { id: 'lb-b', from: 'lb', to: 'b' },
          { id: 'lb-b-off', from: 'lb', to: 'b', dashed: true, hidden: true },
          { id: 'lb-c', from: 'lb', to: 'c' },
        ],
        groups: [{ id: 'private', label: 'Private network', x: 490, y: 20, w: 290, h: 330 }],
        steps: [
          {
            title: 'Every 5 seconds, a health check',
            caption: 'The load balancer sends `GET /health` to each server. All three answer `200 OK` within the timeout, so all three stay in the pool.',
            focus: ['lb', 'a', 'b', 'c'],
            activeEdges: ['lb-a', 'lb-b', 'lb-c'],
            nodeState: { a: { tone: 'ok', badge: 'healthy' }, b: { tone: 'ok', badge: 'healthy' }, c: { tone: 'ok', badge: 'healthy' } },
            packets: [
              { path: ['lb', 'a'], label: 'GET /health', tone: 'data' },
              { path: ['lb', 'b'], label: 'GET /health', tone: 'data', delay: 0.4 },
              { path: ['lb', 'c'], label: 'GET /health', tone: 'data', delay: 0.8 },
              { path: ['a', 'lb'], label: '200 OK', tone: 'response', delay: 1 },
              { path: ['b', 'lb'], label: '200 OK', tone: 'response', delay: 1.4 },
              { path: ['c', 'lb'], label: '200 OK', tone: 'response', delay: 1.8 },
            ],
            inspect: [
              { label: 'Health check request', content: 'GET /health HTTP/1.1\nHost: 10.0.1.12:8080' },
              { label: 'Response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "status": "ok" }' },
            ],
          },
          {
            title: 'Server B crashes',
            caption: 'Server B’s process crashes. Nothing tells the load balancer. As far as it knows, B is still healthy, because the last check passed.',
            focus: ['b'],
            nodeState: { a: { tone: 'ok', badge: 'healthy' }, b: { tone: 'error', badge: 'crashed', note: 'LB still thinks it is fine' }, c: { tone: 'ok', badge: 'healthy' } },
          },
          {
            title: 'A request is sent to B anyway',
            caption: 'It’s B’s turn, so a user’s request goes there. The connection is refused, and the load balancer has to answer the user with an error, typically `502 Bad Gateway`. Some load balancers retry the request on another server, which hides the failure from the user.',
            focus: ['users', 'lb', 'b'],
            activeEdges: ['u-lb', 'lb-b'],
            nodeState: { b: { tone: 'error', badge: 'crashed' }, users: { tone: 'error', note: 'one user gets an error' } },
            packets: [
              { path: ['users', 'lb', 'b'], label: 'GET /feed' },
              { path: ['lb', 'users'], label: '502 Bad Gateway', tone: 'error', delay: 2 },
            ],
            inspect: [{ label: 'Load balancer log', content: '10.0.1.12:8080  connect() failed: connection refused\nreturned 502 to 198.51.100.7' }],
          },
          {
            title: 'Health check fails: 1 of 3',
            caption: 'The next scheduled check reaches B and fails. One failure isn’t enough to act on: it could have been a brief network glitch.',
            focus: ['lb', 'b'],
            activeEdges: ['lb-b'],
            nodeState: { b: { tone: 'error', badge: 'fail 1/3' } },
            packets: [{ path: ['lb', 'b'], label: 'GET /health', tone: 'error' }],
            inspect: [{ label: 'Health check result', content: 'target   10.0.1.12:8080  GET /health\nresult   connection refused\nfailures in a row: 1 of 3' }],
          },
          {
            title: 'Health check fails: 2 of 3',
            caption: 'Five seconds later, another failure. Meanwhile B still gets its share of user requests, and some of them fail.',
            focus: ['lb', 'b'],
            activeEdges: ['lb-b'],
            nodeState: { b: { tone: 'error', badge: 'fail 2/3' } },
            packets: [{ path: ['lb', 'b'], label: 'GET /health', tone: 'error' }],
            inspect: [{ label: 'Health check result', content: 'target   10.0.1.12:8080  GET /health\nresult   connection refused\nfailures in a row: 2 of 3' }],
          },
          {
            title: 'Third failure: B is marked unhealthy',
            caption: 'The third failure in a row crosses the threshold, and the load balancer takes B out of rotation. With these settings, it took roughly 10 to 15 seconds to notice the crash.',
            hide: ['lb-b'],
            show: ['lb-b-off'],
            focus: ['lb', 'b'],
            activeEdges: ['lb-b-off'],
            nodeState: { b: { tone: 'error', badge: 'unhealthy', note: 'no longer receives traffic' } },
            packets: [{ path: ['lb', 'b'], label: 'GET /health', tone: 'error' }],
            inspect: [{ label: 'Backend pool', content: 'pool "app"\n  A  10.0.1.11:8080  healthy\n  B  10.0.1.12:8080  UNHEALTHY (3 failed checks)\n  C  10.0.1.13:8080  healthy' }],
          },
          {
            title: 'Traffic flows to A and C only',
            caption: 'Every request now goes to A or C, so users stop seeing errors. Each remaining server carries half the traffic instead of a third, which is why you keep spare capacity.',
            focus: ['users', 'lb', 'a', 'c'],
            activeEdges: ['u-lb', 'lb-a', 'lb-c'],
            loop: true,
            nodeState: {
              a: { tone: 'busy', badge: '50% of requests' },
              b: { tone: 'error', badge: 'unhealthy' },
              c: { tone: 'busy', badge: '50% of requests' },
            },
            packets: [
              { path: ['users', 'lb', 'a'], label: 'request' },
              { path: ['users', 'lb', 'c'], label: 'request', delay: 0.5 },
            ],
          },
          {
            title: 'B is restarted and passes a check',
            caption: 'An engineer, or an automated system, restarts B. The load balancer never stopped checking it, so the next check succeeds. One pass isn’t enough yet, so B still gets no user traffic.',
            focus: ['lb', 'b'],
            activeEdges: ['lb-b-off'],
            nodeState: { b: { tone: 'warn', badge: 'pass 1/2' } },
            packets: [
              { path: ['lb', 'b'], label: 'GET /health', tone: 'data' },
              { path: ['b', 'lb'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Health check result', content: 'target   10.0.1.12:8080  GET /health\nresult   200 OK\npasses in a row: 1 of 2' }],
          },
          {
            title: 'Pass 2 of 2: B is healthy again',
            caption: 'Five seconds later, the second check passes too. Two passes in a row meet the healthy threshold, so the load balancer puts B back in the pool.',
            hide: ['lb-b-off'],
            show: ['lb-b'],
            focus: ['lb', 'b'],
            activeEdges: ['lb-b'],
            nodeState: { b: { tone: 'ok', badge: 'pass 2/2' } },
            packets: [
              { path: ['lb', 'b'], label: 'GET /health', tone: 'data' },
              { path: ['b', 'lb'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Backend pool', content: 'pool "app"\n  A  10.0.1.11:8080  healthy\n  B  10.0.1.12:8080  healthy (2 passed checks)\n  C  10.0.1.13:8080  healthy' }],
          },
          {
            title: 'B rejoins the rotation',
            caption: 'B gets its share of traffic again, and each server is back to a third. Asking for several results in a row stops a flaky server from bouncing in and out of the pool.',
            focus: ['users', 'lb', 'a', 'b', 'c'],
            activeEdges: ['u-lb', 'lb-a', 'lb-b', 'lb-c'],
            loop: true,
            nodeState: { a: { tone: 'ok', badge: 'healthy' }, b: { tone: 'ok', badge: 'healthy' }, c: { tone: 'ok', badge: 'healthy' } },
            packets: [
              { path: ['users', 'lb', 'a'], label: 'request' },
              { path: ['users', 'lb', 'b'], label: 'request', delay: 0.4 },
              { path: ['users', 'lb', 'c'], label: 'request', delay: 0.8 },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'What should /health check?',
      text: 'If `/health` also checks the database, a database outage makes **every** server fail its health check at once, and the load balancer removes them all. Now nothing is served at all. Many teams keep the load balancer’s check shallow: "is this process up and able to respond?" They track dependencies such as the database separately.',
    },
    {
      kind: 'text',
      text: '**A load balancer can only route around failures it can see. Health checks are its eyes.**',
    },
    { kind: 'heading', text: 'Layer 4 vs layer 7' },
    {
      kind: 'text',
      text: 'Back at the door, one host just counts heads: "a family of four, table 6." Another reads the booking slip and sends the birthday party to the hall upstairs. Load balancers come in the same two styles.\n\nThe layer numbers come from the OSI model, a standard way of describing the layers of networking. **Layer 4** is the transport layer, where TCP and UDP live. **Layer 7** is the application layer, where HTTP lives.\n\nA **layer 4 load balancer** works with connections. It sees IP addresses and ports, picks a server for the whole connection, and passes the bytes along without reading the HTTP inside. A **layer 7 load balancer** reads each HTTP request, so it can decide based on the path, the host name, headers or cookies.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'What each kind of load balancer sees',
        width: 800,
        height: 360,
        nodes: [browserL7, lbL7, apiPool, webPool],
        edges: [
          { id: 'c-lb', from: 'client', to: 'lb' },
          { id: 'lb-api', from: 'lb', to: 'api' },
          { id: 'lb-web', from: 'lb', to: 'web' },
        ],
        groups: [{ id: 'private', label: 'Private network', x: 500, y: 30, w: 280, h: 310 }],
        steps: [
          {
            title: 'At layer 4: addresses and ports',
            caption: 'A layer 4 load balancer sees a TCP connection: where it comes from and where it’s going. The HTTP request inside is encrypted, and the balancer doesn’t try to read it. So it must choose a server without knowing the URL.',
            focus: ['client', 'lb'],
            activeEdges: ['c-lb'],
            nodeState: { lb: { badge: 'layer 4 view' } },
            packets: [{ path: ['client', 'lb'], label: 'TCP connection' }],
            inspect: [
              {
                label: 'What layer 4 sees',
                content: 'protocol   TCP\nfrom       198.51.100.7 : 52114\nto         203.0.113.20 : 443\npayload    TLS records (HTTP inside is encrypted)',
              },
            ],
          },
          {
            title: 'Layer 4 picks one server for the connection',
            caption: 'In layer 4 mode, the balancer picks one server for the whole connection, here one of the web servers, and passes the encrypted bytes both ways unchanged. Every request on that connection lands on that server, whatever its path. It can’t send `/api/` calls to the API servers, because it never sees the path.',
            focus: ['client', 'lb', 'web'],
            activeEdges: ['c-lb', 'lb-web'],
            nodeState: { lb: { badge: 'layer 4 view' }, web: { note: 'gets every request' } },
            packets: [
              { path: ['client', 'lb', 'web'], label: 'TLS bytes' },
              { path: ['web', 'lb', 'client'], label: 'TLS bytes', tone: 'response', delay: 2 },
            ],
            inspect: [
              {
                label: 'Layer 4 decision',
                content: 'connection  198.51.100.7:52114 → 203.0.113.20:443\nchosen      one web server, for the whole connection\nrequests    not visible (still encrypted)\nTLS         decrypted by the web server itself',
              },
            ],
          },
          {
            title: 'At layer 7: the full request',
            caption: 'A layer 7 load balancer holds the site’s TLS certificate and private key. So it can decrypt the traffic and read the actual HTTP request: method, path, host and headers.',
            focus: ['client', 'lb'],
            activeEdges: ['c-lb'],
            nodeState: { lb: { tone: 'busy', badge: 'layer 7 view' } },
            packets: [{ path: ['client', 'lb'], label: 'GET /api/cart' }],
            inspect: [
              {
                label: 'What layer 7 sees',
                content: 'GET /api/cart HTTP/1.1\nHost: shop.example.com\nAccept: application/json\nAccept-Language: en-IN',
              },
            ],
          },
          {
            title: 'A rule routes /api/ to the API servers',
            caption: 'Because it can read the path, the layer 7 balancer can apply routing rules. This request starts with `/api/`, so it goes to the API pool.',
            focus: ['lb', 'api'],
            activeEdges: ['lb-api'],
            nodeState: { lb: { tone: 'busy', badge: 'rule 1 matched' } },
            packets: [{ path: ['lb', 'api'], label: 'GET /api/cart' }],
            inspect: [{ label: 'Routing rules', content: 'rule 1: path starts with /api/   → pool "api"\ndefault:                          → pool "web"' }],
          },
          {
            title: 'The API server answers',
            caption: 'The API server sends its response to the load balancer. The balancer encrypts it and returns it to the browser over the same connection.',
            focus: ['client', 'lb', 'api'],
            activeEdges: ['lb-api', 'c-lb'],
            nodeState: { client: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['api', 'lb', 'client'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "items": 2 }' }],
          },
          {
            title: 'Other paths go to the web servers',
            caption: 'A request for `/checkout` matches no specific rule, so it goes to the default pool, and the web server’s answer comes back the same way.',
            focus: ['client', 'lb', 'web'],
            activeEdges: ['c-lb', 'lb-web'],
            nodeState: { lb: { tone: 'busy', badge: 'default rule' } },
            packets: [
              { path: ['client', 'lb', 'web'], label: 'GET /checkout' },
              { path: ['web', 'lb', 'client'], label: '200 OK', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'One connection, different servers',
            caption: 'Browsers keep one connection open and reuse it for many requests: the **keep-alive** connections from the [HTTP lesson](lesson:http-and-request-lifecycle). A layer 7 balancer routes each request on its own, so two requests on one connection can reach different pools. A layer 4 balancer would send everything on that connection to one server.',
            focus: ['client', 'lb', 'api', 'web'],
            activeEdges: ['c-lb', 'lb-api', 'lb-web'],
            packets: [
              { path: ['client', 'lb', 'api'], label: 'GET /api/user' },
              { path: ['client', 'lb', 'web'], label: 'GET /app.js', delay: 0.6 },
              { path: ['api', 'lb', 'client'], label: '200 OK', tone: 'response', delay: 2 },
              { path: ['web', 'lb', 'client'], label: '200 OK', tone: 'response', delay: 2.6 },
            ],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Many products can work in either mode, so think of these as two modes rather than two kinds of box.',
      columns: ['', 'Layer 4 (transport)', 'Layer 7 (application)'],
      rows: [
        ['Sees', 'IP addresses, ports, protocol (TCP or UDP)', 'The full HTTP request: method, path, host, headers, cookies'],
        ['Decides per', 'Connection', 'Request'],
        ['Can route by', 'Address and port', 'Path, host name, headers, cookies, and address and port'],
        ['HTTPS', 'Can pass encrypted traffic through untouched', 'Must decrypt it (terminate TLS) to read the request'],
        ['Protocols', 'Any protocol on TCP or UDP', 'Mainly HTTP and protocols built on it, such as gRPC'],
        ['Work per request', 'Less: no parsing or decryption', 'More: parsing, often decryption'],
        ['Extra features', 'Few', 'Path routing, header changes, redirects, retries, cookie-based stickiness (keeping each user on one server)'],
        ['Examples', 'AWS Network Load Balancer, HAProxy in TCP mode', 'AWS Application Load Balancer, Nginx, HAProxy in HTTP mode, Envoy'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Layer 4 in front of layer 7 at GitHub',
      text: 'Large sites often use both kinds, one behind the other. GitHub wrote in 2018 that its load balancer, [GLB Director](https://github.blog/engineering/infrastructure/glb-director-open-source-load-balancer/), is a layer 4 load balancer that spreads one IP address across many machines. It "powers the majority of GitHub’s public web and git traffic". It "does not replace services like haproxy and nginx, but rather is a layer in front of these services". The layer 4 tier spreads connections across a fleet of proxy machines, and proxies such as HAProxy and Nginx on those machines do the rest.',
    },
    { kind: 'heading', text: 'TLS termination' },
    {
      kind: 'text',
      text: 'With **TLS termination**, the load balancer holds the site’s certificate and private key. It completes the TLS handshake with the browser, decrypts each request, and forwards it to a server on the private network.\n\nThat buys you three things. Certificates live in one place instead of on every server. The servers skip the work of encryption. And a layer 7 balancer can read the requests it routes.\n\nThe cost: traffic behind the load balancer is no longer encrypted unless you encrypt it again. Many organizations do re-encrypt between the load balancer and the servers, especially when rules or regulations require encryption everywhere. And because the load balancer now holds the private key, it must be guarded carefully. The alternative, **TLS passthrough**, sends the encrypted traffic straight through a layer 4 balancer and lets each server decrypt it.',
    },
    { kind: 'heading', text: 'The load balancer must not be a single point of failure' },
    {
      kind: 'text',
      text: 'Now look at the picture again. Every request passes through the load balancer, so if it dies, the whole site is down, however many app servers you have. You haven’t removed the single point of failure. You’ve just moved it.\n\nThe restaurant’s answer is a second host who can take over the door. A classic setup does the same with a **redundant pair**. Two load balancers (LBs) share one public address, called a **virtual IP**, and only one of them holds it at a time. The standby knows the active one is alive because it receives a **[heartbeat](lesson:failure-detection-and-gossip)**: a tiny "I’m still here" message sent at a fixed interval. When the heartbeats stop, the standby takes over.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Failover between two load balancers',
        width: 800,
        height: 360,
        nodes: [usersPair, primary, standby, pool],
        edges: [
          { id: 'u-lb1', from: 'users', to: 'lb1' },
          { id: 'u-lb2', from: 'users', to: 'lb2', hidden: true },
          { id: 'lb1-s', from: 'lb1', to: 'servers' },
          { id: 'lb2-s', from: 'lb2', to: 'servers', dashed: true },
          { id: 'hb', from: 'lb1', to: 'lb2', label: 'heartbeat', dashed: true },
        ],
        steps: [
          {
            title: 'Two load balancers, one address',
            caption: 'DNS points at the virtual IP `203.0.113.20`. Right now the primary holds it, so all traffic flows through the primary. The standby is running but idle.',
            focus: ['users', 'lb1', 'servers'],
            activeEdges: ['u-lb1', 'lb1-s'],
            nodeState: { lb1: { tone: 'ok', badge: 'active' }, lb2: { badge: 'standby' } },
            packets: [
              { path: ['users', 'lb1', 'servers'], label: 'request' },
              { path: ['servers', 'lb1', 'users'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Virtual IP', content: '203.0.113.20  held by: primary LB\nstandby LB:   watching' }],
          },
          {
            title: 'The primary sends heartbeats',
            caption: 'About once a second, the primary tells the standby "I’m alive", using a protocol such as VRRP (often run by a tool called keepalived). The standby listens.',
            focus: ['lb1', 'lb2'],
            activeEdges: ['hb'],
            loop: true,
            nodeState: { lb1: { tone: 'ok', badge: 'active' }, lb2: { badge: 'standby' } },
            packets: [{ path: ['lb1', 'lb2'], label: 'heartbeat', tone: 'event' }],
          },
          {
            title: 'The primary fails',
            caption: 'The primary’s machine dies. Requests sent to the virtual IP go unanswered, and the heartbeats stop. The standby notices the silence and starts counting.',
            focus: ['users', 'lb1', 'lb2'],
            activeEdges: ['u-lb1'],
            nodeState: { lb1: { tone: 'error', badge: 'down' }, lb2: { tone: 'warn', badge: 'standby', note: 'no heartbeat…' }, users: { tone: 'error', note: 'requests time out' } },
            packets: [{ path: ['users', 'lb1'], label: 'no answer', tone: 'error' }],
          },
          {
            title: 'The standby takes the address',
            caption: 'After missing heartbeats for a few seconds, the standby decides the primary is gone. It takes over the virtual IP and tells the local network that the address now belongs to it. The network then delivers packets for `203.0.113.20` to the standby’s machine instead (simplified).',
            focus: ['lb1', 'lb2'],
            nodeState: { lb1: { tone: 'error', badge: 'down' }, lb2: { tone: 'warn', badge: 'taking over' } },
            inspect: [
              {
                label: 'Standby log',
                content: '12:00:00  heartbeat from primary\n12:00:01  heartbeat from primary\n12:00:04  no heartbeat for 3 s\n12:00:04  becoming active\n12:00:04  claimed 203.0.113.20',
              },
            ],
          },
          {
            title: 'Traffic flows through the standby',
            caption: 'Requests to the same address now reach the former standby. DNS didn’t change, so users saw only a few seconds of errors. Connections that were open on the failed primary are lost, and clients must reconnect.',
            hide: ['u-lb1'],
            show: ['u-lb2'],
            focus: ['users', 'lb2', 'servers'],
            activeEdges: ['u-lb2', 'lb2-s'],
            loop: true,
            nodeState: { lb1: { tone: 'error', badge: 'down' }, lb2: { tone: 'ok', badge: 'active' }, users: { tone: 'ok', note: 'served again' } },
            packets: [
              { path: ['users', 'lb2', 'servers'], label: 'request' },
              { path: ['servers', 'lb2', 'users'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Virtual IP', content: '203.0.113.20  held by: standby LB (now active)' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'If you use a **managed load balancer** from a cloud provider, this redundancy is built in. What you see as "one load balancer" is run by the provider on many machines, usually spread across several data centers, and failed machines are replaced without you doing anything.\n\nVery large sites often run several load balancers at once, all active. All their addresses are published in DNS: a name can have several A records, and each client uses one of them.\n\n**Whatever stands in front of everything needs a twin, or it becomes the new single point of failure.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Google’s Maglev: many load balancers acting as one',
      text: 'Google described its network load balancer, Maglev, in a [2016 paper](https://research.google/pubs/maglev-a-fast-and-reliable-software-network-load-balancer/), saying it "has been serving Google’s traffic since 2008". Instead of a pair of dedicated boxes, Maglev runs on ordinary Linux servers, all active at once. The network’s routers spread incoming packets evenly across the Maglev machines, so capacity grows by adding machines. The paper also describes how Maglev limits the disruption to open connections when a machine fails.',
    },
    {
      kind: 'think',
      question: 'Your load balancer’s health checks run every 10 seconds and mark a server unhealthy after 3 failures. A server crashes. Roughly how long might users keep hitting it, and how could you shorten that?',
      answer:
        'Up to about 30 seconds, plus the check timeout, because it takes three failed checks 10 seconds apart. You could check more often, lower the failure threshold, or add passive health checks so real failed requests count too. Each has a cost: frequent checks add load, and a threshold that’s too low can remove a server over one slow response. Retrying failed requests on another server also hides most of the gap from users.',
    },
    { kind: 'heading', text: 'Try it yourself' },
    {
      kind: 'text',
      text: 'Now it’s your turn. In this playground, users send requests through a load balancer to up to five servers, each able to handle 150 requests per second. You control the traffic, the number of servers and the health checks, and you can click any server to crash it or bring it back. Try this:',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        'Start with one server and raise the traffic until requests fail.',
        'Add servers until you can serve 500 requests per second with no errors.',
        'Turn health checks **off** and crash a server. The load balancer keeps sending it requests, and they all fail.',
        'Turn health checks back **on**. After a short delay the dead server is skipped and errors stop. If they don’t, the remaining servers don’t have enough capacity: add a server or lower the traffic.',
      ],
    },
    { kind: 'lab', lab: 'load-balancer' },
  ],
  takeaways: [
    'A **load balancer** gives users one address and forwards each request to one of many servers.',
    '**Health checks** (for example `GET /health` every few seconds) let it notice a dead server and stop sending it traffic after a few failures in a row.',
    '**Layer 4** balancers route connections by address and port. **Layer 7** balancers read HTTP and can route by path, host and headers.',
    '**TLS termination** at the load balancer keeps certificates in one place and lets it read requests. The cost is unencrypted traffic behind it, unless you re-encrypt.',
    'The load balancer must not be a single point of failure: use a redundant pair with failover, or a managed load balancer that’s redundant internally.',
  ],
  references: [
    {
      title: 'Maglev: A Fast and Reliable Software Network Load Balancer',
      url: 'https://research.google/pubs/maglev-a-fast-and-reliable-software-network-load-balancer/',
      source: 'Google Research (NSDI 2016)',
      note: 'How Google spreads traffic across many software load balancers on ordinary servers instead of one redundant pair.',
    },
    {
      title: 'GLB: GitHub’s open source load balancer',
      url: 'https://github.blog/engineering/infrastructure/glb-director-open-source-load-balancer/',
      source: 'The GitHub Blog',
      note: 'A layer 4 tier in front of HAProxy and Nginx, and how servers are added and drained without breaking connections.',
    },
    {
      title: 'RFC 5798: Virtual Router Redundancy Protocol (VRRP) Version 3 for IPv4 and IPv6',
      url: 'https://www.rfc-editor.org/rfc/rfc5798',
      source: 'IETF',
      note: 'The protocol behind the virtual IP failover in this lesson (since replaced by RFC 9568).',
    },
  ],
  explainIt:
    'A load balancer sits in front of a pool of servers. DNS points at the load balancer, and it forwards each request to a healthy server. Users see one address while we add or remove servers behind it. It runs health checks, say `GET /health` every five seconds, and removes a server after a few failures in a row, so a crash only causes errors for a few seconds. A layer 4 balancer routes connections by IP and port without reading HTTP. A layer 7 balancer terminates TLS, reads the request and can route by path or host. Finally, the load balancer itself must be redundant, either as an active and standby pair sharing a virtual IP or as a managed cloud load balancer.',
});
