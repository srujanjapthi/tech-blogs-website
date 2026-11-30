import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'Asha, user 42',
  kind: 'browser',
  x: 90,
  y: 170,
  info: 'Asha’s browser. It stores cookies the server sets and sends them back with every request to the same site.',
};

const lb: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  sublabel: 'round robin',
  kind: 'loadbalancer',
  x: 300,
  y: 170,
  w: 150,
  info: 'A load balancer taking turns between the servers. It has no idea who is logged in.',
};

const serverA: DiagramNode = {
  id: 'a',
  label: 'Server A',
  sublabel: 'app server',
  kind: 'server',
  x: 600,
  y: 80,
  info: 'One of two identical app servers.',
};

const serverB: DiagramNode = {
  id: 'b',
  label: 'Server B',
  sublabel: 'app server',
  kind: 'server',
  x: 600,
  y: 260,
  info: 'The other app server. Same code as A, but its own separate memory.',
};

const baseEdges = [
  { id: 'b-lb', from: 'browser', to: 'lb' },
  { id: 'lb-a', from: 'lb', to: 'a' },
  { id: 'lb-b', from: 'lb', to: 'b' },
];

/* Shared session store layout */
const browserS: DiagramNode = { ...browser, y: 180 };
const lbS: DiagramNode = { ...lb, x: 280, y: 180 };
const serverAS: DiagramNode = { ...serverA, x: 500, y: 80, info: 'An app server that keeps **no** session data in its own memory.' };
const serverBS: DiagramNode = { ...serverB, x: 500, y: 280, info: 'An identical app server. It can serve any user, because it reads sessions from the shared store.' };
const redis: DiagramNode = {
  id: 'redis',
  label: 'Session store',
  sublabel: 'Redis',
  kind: 'cache',
  x: 700,
  y: 180,
  w: 150,
  info: '**Redis** is an in-memory key-value store: a very fast database that keeps data in memory and looks it up by key. Here it holds every user’s session, and every app server can reach it.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'You have two app servers behind a load balancer. Everything looks fine in testing, then users start complaining: "I log in, click one link, and I am logged out again. Then I refresh and I am logged in." Nothing is crashing. The problem is where the servers keep information about users.\n\nThis lesson explains what "state" is, why keeping it inside an app server breaks horizontal scaling, and where it should live instead.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'Think of calling a support line. Suppose the agent keeps notes about your problem only in their head. The next time you call and get a different agent, you have to start from scratch. If every agent writes notes into a shared ticket system, any agent can pick up where the last one left off. Stateless servers are agents who always use the ticket system.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'State', meaning: 'Information that must be remembered between requests, such as who is logged in or what is in a cart.' },
        { term: 'Session', meaning: 'The server-side record of a logged-in user: who they are, and sometimes short-lived data such as a cart.' },
        { term: 'Session cookie', meaning: 'A cookie holding a random **session ID**. The browser sends it with every request so the server can find the session.' },
        { term: 'Stateful server', meaning: 'A server that keeps state in its own memory or disk, so requests depend on reaching that particular server.' },
        { term: 'Stateless server', meaning: 'A server that keeps nothing between requests. Each request carries, or points to, everything needed to handle it.' },
        { term: 'Sticky sessions', meaning: 'A load balancer feature that sends all of a user’s requests to the same server. Also called **session affinity**.' },
      ],
    },
    { kind: 'heading', text: 'What counts as state' },
    {
      kind: 'list',
      items: [
        '**Session data in memory.** "Session `s_9f2c` belongs to user 42" stored in a variable inside the app process.',
        '**Files on local disk.** A profile photo saved to the server’s own disk is invisible to every other server, and lost if that server is replaced.',
        '**In-memory caches.** A cache is a copy of data kept close at hand so it does not have to be fetched again, for example the product list held in one server’s memory. Each server has its own copy, so they can disagree with each other.',
        '**Work in progress.** A long job, such as a large file upload halfway through, or an open connection that lives on one specific server.',
      ],
    },
    {
      kind: 'text',
      text: 'A stateless system still has state, of course: users, carts and photos must live somewhere. The point is **where**. In a stateless design, the app servers keep none of it. It lives in shared places that every server can reach, such as a database, a session store or file storage.',
    },
    { kind: 'heading', text: 'The failure: logged in on A, unknown on B' },
    {
      kind: 'text',
      text: 'Here is the bug from the introduction, step by step. Each server keeps sessions in its own memory.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Sessions kept in server memory',
        width: 800,
        height: 340,
        nodes: [browser, lb, serverA, serverB],
        edges: baseEdges,
        steps: [
          {
            title: 'Asha logs in',
            caption: 'Asha submits her email and password. The load balancer sends the request to server A.',
            focus: ['browser', 'lb', 'a'],
            activeEdges: ['b-lb', 'lb-a'],
            packets: [{ path: ['browser', 'lb', 'a'], label: 'POST /login' }],
            inspect: [
              {
                label: 'HTTP request',
                content: 'POST /login HTTP/1.1\nHost: shop.example.com\nContent-Type: application/json\n\n{ "email": "asha@example.com", "password": "…" }',
              },
            ],
          },
          {
            title: 'Server A stores her session in its memory',
            caption: 'A checks the password, then creates a session: a random ID linked to user 42. It stores the session in a variable in its own memory.',
            focus: ['a'],
            nodeState: { a: { tone: 'busy', badge: '1 session' }, b: { badge: '0 sessions' } },
            inspect: [{ label: 'Server A memory', content: 'sessions = {\n  "s_9f2c": { userId: 42, cart: [] }\n}' }],
          },
          {
            title: 'A sends back a session cookie',
            caption: 'A replies with a `Set-Cookie` header. Cookies were introduced in the [HTTP lesson](lesson:http-and-request-lifecycle). From now on, Asha’s browser will send `session=s_9f2c` with every request to this site. `HttpOnly` stops scripts on the page from reading the cookie, and `Secure` means it is only sent over HTTPS.',
            focus: ['browser', 'lb', 'a'],
            activeEdges: ['b-lb', 'lb-a'],
            nodeState: { a: { badge: '1 session' }, b: { badge: '0 sessions' }, browser: { tone: 'ok', note: 'logged in' } },
            packets: [{ path: ['a', 'lb', 'browser'], label: '200 + cookie', tone: 'response' }],
            inspect: [
              {
                label: 'HTTP response',
                content: 'HTTP/1.1 200 OK\nSet-Cookie: session=s_9f2c; HttpOnly; Secure\n\n(real session IDs are long random strings)',
              },
            ],
          },
          {
            title: 'Her next request goes to server B',
            caption: 'Asha opens her cart. The browser includes the cookie, but the load balancer knows nothing about sessions. It is B’s turn, so B gets the request.',
            focus: ['browser', 'lb', 'b'],
            activeEdges: ['b-lb', 'lb-b'],
            nodeState: { a: { badge: '1 session' }, b: { badge: '0 sessions' } },
            packets: [{ path: ['browser', 'lb', 'b'], label: 'GET /api/cart' }],
            inspect: [{ label: 'HTTP request', content: 'GET /api/cart HTTP/1.1\nHost: shop.example.com\nCookie: session=s_9f2c' }],
          },
          {
            title: 'Server B has never heard of her',
            caption: 'B looks up `s_9f2c` in its own memory and finds nothing. The session exists, but only on A.',
            focus: ['a', 'b'],
            nodeState: { a: { badge: '1 session' }, b: { tone: 'error', badge: 'unknown session' } },
            inspect: [
              { label: 'Server B memory', content: 'sessions = {}' },
              { label: 'Server A memory', content: 'sessions = {\n  "s_9f2c": { userId: 42, cart: [] }\n}' },
            ],
          },
          {
            title: 'B answers 401 Unauthorized',
            caption: 'As far as B can tell, this user is not logged in, so it refuses the request.',
            focus: ['browser', 'lb', 'b'],
            activeEdges: ['b-lb', 'lb-b'],
            nodeState: { b: { tone: 'error', badge: 'unknown session' } },
            packets: [{ path: ['b', 'lb', 'browser'], label: '401 Unauthorized', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 401 Unauthorized\nContent-Type: application/json\n\n{ "error": "Not logged in" }' }],
          },
          {
            title: 'Asha appears logged out',
            caption: 'Her app shows the login page. If she refreshes and lands on A, she is logged in again. Logins that seem to come and go at random are a classic sign of state kept inside servers behind a load balancer.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'warn', badge: 'logged out?', note: 'sent back to the login page' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'Fix 1: sticky sessions' },
    {
      kind: 'text',
      text: 'The quickest fix is to make the load balancer send each user back to the same server every time. A layer 7 load balancer can add its own cookie that records which server the user was given, then read that cookie on later requests. IP hashing, from the [previous lesson](lesson:load-balancing-algorithms), is another way.\n\nFor example, AWS documents this feature for its Application Load Balancer. With duration-based stickiness, the load balancer creates a cookie named `AWSALB` that records the chosen server in encrypted form. If that server later becomes unhealthy, the load balancer picks a new one and updates the cookie. The next diagram shows exactly that moment.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Sticky sessions, and their weak spot',
        width: 800,
        height: 340,
        nodes: [{ ...lb, sublabel: 'sticky sessions' }, browser, serverA, serverB],
        edges: baseEdges,
        steps: [
          {
            title: 'Asha logs in on server A',
            caption: 'As before, the login goes to A, and A stores the session in its memory.',
            focus: ['browser', 'lb', 'a'],
            activeEdges: ['b-lb', 'lb-a'],
            nodeState: { a: { tone: 'busy', badge: '1 session' } },
            packets: [{ path: ['browser', 'lb', 'a'], label: 'POST /login' }],
          },
          {
            title: 'The load balancer adds its own cookie',
            caption: 'On the way back, the load balancer adds a second cookie recording that this user belongs to server A.',
            focus: ['browser', 'lb', 'a'],
            activeEdges: ['b-lb', 'lb-a'],
            nodeState: { a: { badge: '1 session' }, lb: { tone: 'busy', badge: 'adds cookie' } },
            packets: [{ path: ['a', 'lb', 'browser'], label: '200 + cookies', tone: 'response' }],
            inspect: [{ label: 'HTTP response (example)', content: 'HTTP/1.1 200 OK\nSet-Cookie: session=s_9f2c; HttpOnly; Secure\nSet-Cookie: lb_affinity=srv-a        ← added by LB' }],
          },
          {
            title: 'Later requests stick to A',
            caption: 'Every later request carries the affinity cookie. The load balancer reads it and sends the request to A, skipping its usual algorithm. Asha stays logged in.',
            focus: ['browser', 'lb', 'a'],
            activeEdges: ['b-lb', 'lb-a'],
            nodeState: { a: { tone: 'ok', badge: '1 session' }, browser: { tone: 'ok', note: 'logged in' } },
            packets: [
              { path: ['browser', 'lb', 'a'], label: 'GET /api/cart' },
              { path: ['a', 'lb', 'browser'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Load balancer decision', content: 'Cookie: lb_affinity=srv-a\n→ send to server A (algorithm skipped)' }],
          },
          {
            title: 'Server A crashes',
            caption: 'A goes down, and every session in its memory goes with it.',
            focus: ['a'],
            nodeState: { a: { tone: 'error', badge: 'down', note: 'its sessions are gone' } },
          },
          {
            title: 'Asha is moved to B and logged out',
            caption: 'The load balancer can no longer use A, so it sends Asha to B. B has no session for her. Everyone who was "stuck" to A is logged out at the same moment.',
            focus: ['browser', 'lb', 'b'],
            activeEdges: ['b-lb', 'lb-b'],
            nodeState: { a: { tone: 'error', badge: 'down' }, b: { tone: 'error', badge: 'unknown session' }, browser: { tone: 'warn', note: 'logged out' } },
            packets: [
              { path: ['browser', 'lb', 'b'], label: 'GET /api/cart' },
              { path: ['b', 'lb', 'browser'], label: '401 Unauthorized', tone: 'error', delay: 2 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Sticky sessions have other costs too. Load gets uneven, because a few very active users stay pinned to one server however busy it gets. A newly added server only receives new users, so scaling out helps slowly. And every planned restart, such as a deploy, logs out the users on that server unless you wait for their sessions to end. Sticky sessions can be a useful short-term fix, but they hide the problem rather than remove it.',
    },
    { kind: 'heading', text: 'Fix 2: a shared session store' },
    {
      kind: 'text',
      text: 'The usual fix is to move sessions out of the app servers into a store that all of them share. A popular choice is **Redis**, an in-memory **key-value store**. That is a database that keeps everything in memory and saves each value under a name, its **key**. It works like a coat check that hands back your coat when you show the ticket. It typically answers simple lookups in under a millisecond inside a data center, network trip included. The app servers become stateless. They keep nothing between requests and fetch the session each time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Sessions in a shared store',
        width: 800,
        height: 360,
        nodes: [browserS, lbS, serverAS, serverBS, redis],
        edges: [
          { id: 'b-lb', from: 'browser', to: 'lb' },
          { id: 'lb-a', from: 'lb', to: 'a' },
          { id: 'lb-b', from: 'lb', to: 'b' },
          { id: 'a-r', from: 'a', to: 'redis' },
          { id: 'b-r', from: 'b', to: 'redis' },
        ],
        steps: [
          {
            title: 'Asha logs in on server A',
            caption: 'The login reaches A, which checks her password.',
            focus: ['browser', 'lb', 'a'],
            activeEdges: ['b-lb', 'lb-a'],
            packets: [{ path: ['browser', 'lb', 'a'], label: 'POST /login' }],
          },
          {
            title: 'A writes the session to Redis',
            caption: 'Instead of keeping the session in its own memory, A stores it in Redis under a key built from the session ID, with an expiry time.',
            focus: ['a', 'redis'],
            activeEdges: ['a-r'],
            packets: [{ path: ['a', 'redis'], label: 'SET session:s_9f2c', tone: 'data' }],
            inspect: [
              {
                label: 'Redis command',
                content: 'SET session:s_9f2c \'{"userId":42,"cart":[]}\' EX 1800\n\n# EX 1800: delete automatically after 30 minutes',
              },
            ],
          },
          {
            title: 'Redis confirms',
            caption: 'Redis stores the value and replies `OK`. The session now exists in one shared place.',
            focus: ['a', 'redis'],
            activeEdges: ['a-r'],
            nodeState: { redis: { tone: 'ok', badge: '1 session' } },
            packets: [{ path: ['redis', 'a'], label: 'OK', tone: 'data' }],
          },
          {
            title: 'A sends back the session cookie',
            caption: 'A replies with the same kind of cookie as before. Nothing about the session is left on A.',
            focus: ['browser', 'lb', 'a'],
            activeEdges: ['b-lb', 'lb-a'],
            nodeState: { redis: { badge: '1 session' }, browser: { tone: 'ok', note: 'logged in' } },
            packets: [{ path: ['a', 'lb', 'browser'], label: '200 + cookie', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nSet-Cookie: session=s_9f2c; HttpOnly; Secure' }],
          },
          {
            title: 'Her next request goes to server B',
            caption: 'The load balancer sends the cart request to B, just like in the broken version.',
            focus: ['browser', 'lb', 'b'],
            activeEdges: ['b-lb', 'lb-b'],
            nodeState: { redis: { badge: '1 session' } },
            packets: [{ path: ['browser', 'lb', 'b'], label: 'GET /api/cart' }],
            inspect: [{ label: 'HTTP request', content: 'GET /api/cart HTTP/1.1\nHost: shop.example.com\nCookie: session=s_9f2c' }],
          },
          {
            title: 'B looks up the session in Redis',
            caption: 'B takes the session ID from the cookie and asks Redis for it.',
            focus: ['b', 'redis'],
            activeEdges: ['b-r'],
            nodeState: { redis: { badge: '1 session' } },
            packets: [{ path: ['b', 'redis'], label: 'GET session:s_9f2c', tone: 'data' }],
            inspect: [{ label: 'Redis command', content: 'GET session:s_9f2c' }],
          },
          {
            title: 'Redis returns the session',
            caption: 'Redis returns the stored value. B now knows this is user 42, even though it has never seen her before.',
            focus: ['b', 'redis'],
            activeEdges: ['b-r'],
            nodeState: { redis: { tone: 'ok', badge: 'found' } },
            packets: [{ path: ['redis', 'b'], label: 'session data', tone: 'data' }],
            inspect: [{ label: 'Value returned', content: '{"userId":42,"cart":[]}' }],
          },
          {
            title: 'B answers with her cart',
            caption: 'B loads user 42’s cart and responds `200 OK`. Asha stays logged in, whichever server she reaches.',
            focus: ['browser', 'lb', 'b'],
            activeEdges: ['b-lb', 'lb-b'],
            nodeState: { browser: { tone: 'ok', note: 'still logged in' } },
            packets: [{ path: ['b', 'lb', 'browser'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "items": [] }' }],
          },
          {
            title: 'Server A dies, and nobody notices',
            caption: 'A crashes. No sessions were stored on it, so nothing is lost. The load balancer sends everyone to B, which reads their sessions from Redis as usual.',
            focus: ['browser', 'lb', 'b', 'redis'],
            activeEdges: ['b-lb', 'lb-b', 'b-r'],
            nodeState: { a: { tone: 'error', badge: 'down' }, browser: { tone: 'ok', note: 'still logged in' } },
            packets: [
              { path: ['browser', 'lb', 'b'], label: 'GET /api/orders' },
              { path: ['b', 'redis'], label: 'GET session:…', tone: 'data', delay: 2 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The cost: every request now makes one extra network call, which is small but real. And the session store has become something every request depends on. If it goes down, nobody is logged in. So in production it runs with copies on more than one machine. [Database replication](lesson:database-replication) explains how copies work. Some teams store sessions in their main database instead: slower than Redis, but one less system to run.',
    },
    { kind: 'heading', text: 'Fix 3: signed tokens kept by the client' },
    {
      kind: 'text',
      text: 'A third option removes the lookup altogether. A **token** is a small piece of data the client stores and sends back. At login, the server puts the user’s identity into a token and **signs** it with a secret key. A signature is a short code calculated from the token’s contents and the key. If you change a single character, such as user 42 to user 43, the signature no longer matches. It is the same idea as the certificate signatures in the [HTTPS lesson](lesson:https-and-tls). The client sends the token with each request. Any server holding the key can check the signature and trust the contents without asking anyone. **JSON Web Tokens (JWTs)** are a common format.\n\nThis has trade-offs. A token stays valid until it expires, so logging someone out early or revoking access needs extra machinery. One approach is short expiry times plus a list of canceled tokens that servers check. The token is sent with every request, so it should stay small. And a standard JWT is signed, not encrypted, so anyone holding it can read what is inside. The details are in [access tokens, refresh tokens and JWT](lesson:access-and-refresh-tokens).',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'What a signed token carries (simplified).',
      code: 'Payload (readable by anyone who has the token):\n{ "sub": "42", "exp": 1767225600 }\n  sub = the user ID, exp = expiry time (2026-01-01 00:00 UTC)\n\nSent with each request:\nAuthorization: Bearer <header>.<payload>.<signature>',
    },
    { kind: 'heading', text: 'Files and caches' },
    {
      kind: 'text',
      text: 'Sessions are the most common kind of server state, but not the only one. Suppose a user uploads a profile photo and server A saves it to its own disk. Server B cannot serve it, and it disappears when A is replaced. Uploaded files belong in shared storage, usually **object storage**, a service built to hold huge numbers of files that every server can reach ([Object storage](lesson:object-storage)).\n\nIn-memory caches inside each server are acceptable as long as they only hold **copies** that can be rebuilt, never the only copy of anything. Just remember each server’s cache is separate, so two servers can briefly return different answers. Shared caches are covered in [Caching fundamentals](lesson:caching-fundamentals).',
    },
    {
      kind: 'table',
      caption: 'Three ways to keep users logged in across many servers.',
      columns: ['', 'Sticky sessions', 'Shared session store', 'Signed tokens'],
      rows: [
        ['Where the session lives', 'In one app server’s memory', 'In a shared store such as Redis', 'In the token the client holds'],
        ['If an app server dies', 'Its users are logged out', 'Nothing is lost', 'Nothing is lost'],
        ['Load balancing', 'Uneven; users are pinned', 'Any algorithm works', 'Any algorithm works'],
        ['Extra work per request', 'None', 'One lookup in the store', 'Check the signature'],
        ['Logging a user out', 'Delete the session', 'Delete the session', 'Hard before expiry without extra machinery'],
        ['New dependency', 'None', 'The store must stay available', 'Managing the signing keys'],
      ],
    },
    { kind: 'heading', text: 'Why stateless servers make life easy' },
    {
      kind: 'list',
      items: [
        '**Scaling** is just adding or removing servers. A new server can take any request the moment it is healthy, and any server can be removed without losing anything.',
        '**Deploys** can replace servers one at a time while the rest keep serving, without logging anyone out ([Deployment strategies](lesson:deployment-strategies)).',
        '**Failover** is automatic: when a server dies, the load balancer sends its traffic elsewhere and users carry on.',
        '**Autoscaling** works smoothly, because servers are interchangeable and can come and go at any time.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'The Twelve-Factor App',
      text: 'This advice is old and widely followed. [The Twelve-Factor App](https://12factor.net/processes) is a set of guidelines for web apps written by Adam Wiggins. It is based on what its contributors saw of "hundreds of thousands of apps" through their work on the Heroku hosting platform. It says: "Twelve-factor processes are stateless and share-nothing." It allows a process’s memory or disk to be used only as "a brief, single-transaction cache". It names Memcached and Redis, two in-memory stores, as places for session data. And it states that "Sticky sessions are a violation of twelve-factor and should never be used or relied upon."',
    },
    {
      kind: 'think',
      question: 'A teammate says: "Our system is stateless, so we do not need to worry about losing data." What is wrong with that?',
      answer:
        'Stateless refers to the **app servers**, not the system. The state did not disappear. It moved to the database, the session store and object storage. Those shared stores now hold everything that matters, so they are exactly where you need backups, copies on several machines and careful failover. Making servers stateless concentrates the hard problems in a few places that are built to handle them.',
    },
  ],
  takeaways: [
    '**State** is anything remembered between requests: sessions, uploaded files, caches.',
    'If state lives inside one app server, requests that reach a different server fail, which shows up as random logouts.',
    '**Sticky sessions** pin users to one server. They are quick to set up, but load gets uneven and sessions are lost when a server dies.',
    'A **shared session store** such as Redis, or **signed tokens** held by the client, let any server handle any request.',
    'Uploaded files go to shared **object storage**, not a server’s local disk.',
    'Stateless app servers make scaling, deploys and failover simple. The state moves to shared stores that must be made reliable.',
  ],
  references: [
    {
      title: 'VI. Processes',
      url: 'https://12factor.net/processes',
      source: 'The Twelve-Factor App',
      note: 'The short, widely cited case for stateless, share-nothing app processes and against sticky sessions.',
    },
    {
      title: 'Edit target group attributes for your Application Load Balancer',
      url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/sticky-sessions.html',
      source: 'AWS documentation',
      note: 'How a real load balancer implements sticky sessions with cookies, and what happens when the chosen server fails.',
    },
    {
      title: 'RFC 7519: JSON Web Token (JWT)',
      url: 'https://www.rfc-editor.org/rfc/rfc7519',
      source: 'IETF',
      note: 'The standard behind the signed tokens in Fix 3.',
    },
  ],
  explainIt:
    'Once there are several app servers behind a load balancer, a user’s requests can land on any of them. So the servers should not keep anything about the user in their own memory or disk. If server A stores the session in memory, the next request may go to server B, which does not know the user. Sticky sessions hide this by pinning users to one server, but load gets uneven and sessions vanish when that server dies. The better fix is to make servers stateless. Keep sessions in a shared store like Redis, or in signed tokens the client sends, and keep uploaded files in object storage. Then any server can handle any request, and scaling, deploys and failover become straightforward.',
});
