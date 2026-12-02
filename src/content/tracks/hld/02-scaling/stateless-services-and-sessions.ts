import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'Asha, user 42',
  kind: 'browser',
  x: 90,
  y: 170,
  info: 'Asha’s browser. It stores the cookies a site sets and sends them back with every request to that site.',
};

const lb: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  sublabel: 'round robin',
  kind: 'loadbalancer',
  x: 300,
  y: 170,
  w: 150,
  info: 'A load balancer that takes turns between the servers. It has no idea who is logged in.',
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
/* Signed token layout */
const serverAT: DiagramNode = { ...serverA, sublabel: 'has the key', info: 'An app server that holds the secret signing key. It signs tokens at login and keeps no sessions at all.' };
const serverBT: DiagramNode = { ...serverB, sublabel: 'has the key', info: 'The other app server. It holds the same secret key, so it can check any token that A signed, without asking anyone.' };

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
      text: 'It’s the first evening of a big sale on shop.example.com. Asha logs in to buy running shoes and taps **Cart**. The login page appears. She refreshes, and now she’s logged in again. One more tap, and she’s logged out.\n\nNothing has crashed. Both app servers are healthy, and the load balancer in front of them is spreading requests evenly. The team added that second server last week for the sale, and that’s exactly when the complaints began. The bug isn’t inside either server. It’s in **where the servers remember who Asha is**.',
    },
    { kind: 'heading', text: 'How a server remembers you' },
    {
      kind: 'text',
      text: 'HTTP doesn’t remember anything between requests. Each one arrives on its own. So when Asha logs in, the server writes itself a note: "session `s_9f2c` belongs to user 42". That note is her **session**. The browser gets only the label, `s_9f2c`, inside a cookie, and shows it with every later request.\n\nWith one server, this just works: the note and every request meet in the same place. Now add a second server and watch where the note ends up.',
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
            caption: 'Asha types her email and password and taps Log in. The load balancer sends the request to server A.',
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
            title: 'Server A writes the note in its own memory',
            caption: 'A checks the password, then creates a session: a random ID linked to user 42. It keeps the session in a variable in its own memory, where no other server can see it.',
            focus: ['a'],
            nodeState: { a: { tone: 'busy', badge: '1 session' }, b: { badge: '0 sessions' } },
            inspect: [{ label: 'Server A memory', content: 'sessions = {\n  "s_9f2c": { userId: 42, cart: [] }\n}' }],
          },
          {
            title: 'A sends back a session cookie',
            caption: 'A replies with a `Set-Cookie` header, which you met in the [HTTP lesson](lesson:http-and-request-lifecycle). From now on, Asha’s browser sends `session=s_9f2c` with every request to this site. `HttpOnly` keeps scripts on the page from reading the cookie, and `Secure` means it only travels over HTTPS.',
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
            caption: 'Asha taps Cart. The browser includes the cookie, but the load balancer doesn’t look at sessions. It’s B’s turn, so B gets the request.',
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
            caption: 'As far as B can tell, nobody is logged in, so it refuses the request.',
            focus: ['browser', 'lb', 'b'],
            activeEdges: ['b-lb', 'lb-b'],
            nodeState: { b: { tone: 'error', badge: 'unknown session' } },
            packets: [{ path: ['b', 'lb', 'browser'], label: '401 Unauthorized', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 401 Unauthorized\nContent-Type: application/json\n\n{ "error": "Not logged in" }' }],
          },
          {
            title: 'Asha appears logged out',
            caption: 'Her browser shows the login page. If she refreshes and lands on A, she’s logged in again. Logins that come and go at random are a classic sign: something about the user lives inside one server behind a load balancer.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'warn', badge: 'logged out?', note: 'sent back to the login page' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Neither server is broken. Each one only knows what’s in its own memory. **If the note lives on one server, the user only exists on that server.**',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The bank with four counters',
      text: 'A bank branch has the same problem. Asha walks in to update her address and gets token 47. Counter 2 calls her number. The clerk checks her ID, takes her form and says "come back after lunch to sign". He keeps her details in his head.\n\nAfter lunch, the display sends token 47 to counter 4. That clerk has never seen her, so she starts again.\n\nThe bank has three ways out. The guard can always send her back to counter 2, which works until that clerk goes home sick. Every clerk can type her details into the bank’s computer under token 47, so any counter can look them up. Or the clerk can write her details on the token itself and stamp it with the branch seal, so any clerk can read it and trust the stamp.',
    },
    {
      kind: 'table',
      caption: 'Each part of the bank has a partner in the system.',
      columns: ['At the bank', 'In the system'],
      rows: [
        ['Clerk 2 keeps the details in his head', 'Server A keeps the session in its own memory'],
        ['Token 47, a number that points to her details', 'The session ID in Asha’s cookie, `s_9f2c`'],
        ['The guard always sends her to counter 2', 'Fix 1: sticky sessions'],
        ['Her details in the bank’s computer, found by token number', 'Fix 2: a shared session store'],
        ['Her details written on the token and stamped with the seal', 'Fix 3: a signed token the client keeps'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'State', meaning: 'Anything a server must remember between requests, such as who is logged in or what’s in a cart.' },
        { term: 'Session', meaning: 'The server’s note about a logged-in user: who they are, and sometimes short-lived data such as a cart.' },
        { term: 'Session cookie', meaning: 'A cookie holding a random **session ID**. The browser sends it with every request so the server can find the session.' },
        { term: 'Stateful server', meaning: 'A server that keeps state in its own memory or on its own disk, so requests only work if they reach that server.' },
        { term: 'Stateless server', meaning: 'A server that keeps nothing between requests. Each request carries, or points to, everything needed to handle it.' },
        { term: 'Sticky sessions', meaning: 'A load balancer feature that sends all of a user’s requests to the same server. Also called **session affinity**.' },
      ],
    },
    { kind: 'heading', text: 'What counts as state' },
    {
      kind: 'text',
      text: 'Sessions are the best-known kind of state, but they aren’t the only one. Watch for these four.',
    },
    {
      kind: 'list',
      items: [
        '**Sessions in memory.** "Session `s_9f2c` belongs to user 42", stored in a variable inside the app process.',
        '**Files on local disk.** A profile photo saved to one server’s disk is invisible to every other server, and it’s lost when that server is replaced.',
        '**In-memory caches.** A cache is a copy of data kept close at hand so it doesn’t have to be fetched again, such as the product list held in one server’s memory. Each server has its own copy, so two servers can disagree.',
        '**Work in progress.** A long job, such as a large upload halfway through, or an open connection that lives on one particular server.',
      ],
    },
    {
      kind: 'text',
      text: 'So does a stateless system have no state? Of course it does. Users, carts and photos have to live somewhere. The question is **where**. In a stateless design, the app servers keep none of it. It lives in shared places that every server can reach: a database, a session store or file storage.\n\n**Stateless doesn’t mean no state. It means no state inside the app servers.**',
    },
    { kind: 'heading', text: 'Fix 1: sticky sessions' },
    {
      kind: 'text',
      text: 'The quickest fix is the bank guard’s: send each user back to the same server every time. A layer 7 load balancer can add its own cookie that records which server the user got, then read that cookie on later requests. IP hashing, from [Load balancing algorithms](lesson:load-balancing-algorithms), is another way.\n\nReal load balancers offer this. AWS documents it for its Application Load Balancer. With duration-based stickiness, the load balancer creates a cookie named `AWSALB` that records the chosen server in encrypted form. If that server later becomes unhealthy, the load balancer picks a new one and updates the cookie. The next diagram shows exactly that moment.',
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
            caption: 'As before, the login lands on A, and A keeps the session in its memory.',
            focus: ['browser', 'lb', 'a'],
            activeEdges: ['b-lb', 'lb-a'],
            nodeState: { a: { tone: 'busy', badge: '1 session' } },
            packets: [{ path: ['browser', 'lb', 'a'], label: 'POST /login' }],
          },
          {
            title: 'The load balancer adds its own cookie',
            caption: 'On the way back, the load balancer adds a second cookie. It records that this user belongs to server A, like the guard writing "counter 2" on her token.',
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
            caption: 'The load balancer can’t use A any more, so it picks B and updates the affinity cookie to point there. But B has no session for Asha. Everyone who was stuck to A is logged out at the same moment.',
            focus: ['browser', 'lb', 'b'],
            activeEdges: ['b-lb', 'lb-b'],
            nodeState: { a: { tone: 'error', badge: 'down' }, b: { tone: 'error', badge: 'unknown session' }, browser: { tone: 'warn', note: 'logged out' } },
            packets: [
              { path: ['browser', 'lb', 'b'], label: 'GET /api/cart' },
              { path: ['b', 'lb', 'browser'], label: '401 Unauthorized', tone: 'error', delay: 2 },
            ],
            inspect: [
              { label: 'Load balancer decision', content: 'Cookie: lb_affinity=srv-a\nserver A is unhealthy → pick another: B\nupdate the affinity cookie to srv-b' },
              { label: 'HTTP response (example)', content: 'HTTP/1.1 401 Unauthorized\nSet-Cookie: lb_affinity=srv-b        ← updated by LB' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'That’s clerk 2 going home sick with a whole queue attached. Sticky sessions also cost you in quieter ways. Load gets uneven, because a few very busy users stay pinned to one server however loaded it gets. A newly added server only receives new users, so scaling out helps slowly. And every planned restart, such as a deploy, logs out that server’s users unless you wait for their sessions to end.\n\nThey’re fine as a short-term patch. But **sticky sessions hide the problem. They don’t remove it.**',
    },
    { kind: 'heading', text: 'Fix 2: a shared session store' },
    {
      kind: 'text',
      text: 'The usual fix is the bank’s computer: move sessions out of the app servers into one store they all share. A popular choice is **Redis**, an in-memory **key-value store**. That’s a database that keeps everything in memory and saves each value under a name, its **key**. Give it the key and it hands back the value, the way a clerk types in token 47 and gets Asha’s file. Inside a data center it typically answers a simple lookup in under a millisecond, network trip included.\n\nNow the app servers are stateless. They keep nothing between requests and fetch the session each time.',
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
            caption: 'Instead of keeping the session in its own memory, A stores it in Redis, under a key built from the session ID and with an expiry time.',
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
            caption: 'Redis stores the value and replies `OK`. The session now lives in one shared place.',
            focus: ['a', 'redis'],
            activeEdges: ['a-r'],
            nodeState: { redis: { tone: 'ok', badge: '1 session' } },
            packets: [{ path: ['redis', 'a'], label: 'OK', tone: 'data' }],
          },
          {
            title: 'A sends back the session cookie',
            caption: 'A replies with the same kind of cookie as before. Nothing about the session stays on A.',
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
            caption: 'B loads user 42’s cart and replies `200 OK`. Asha stays logged in, whichever server she reaches.',
            focus: ['browser', 'lb', 'b'],
            activeEdges: ['b-lb', 'lb-b'],
            nodeState: { browser: { tone: 'ok', note: 'still logged in' } },
            packets: [{ path: ['b', 'lb', 'browser'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "items": [] }' }],
          },
          {
            title: 'Server A crashes',
            caption: 'Now server A crashes. It held no sessions, so nothing is lost: Asha’s session is still safe in Redis.',
            focus: ['a', 'redis'],
            nodeState: { a: { tone: 'error', badge: 'down' }, redis: { tone: 'ok', badge: '1 session', note: 'nothing lost' } },
            inspect: [{ label: 'Redis', content: '> EXISTS session:s_9f2c\n(integer) 1' }],
          },
          {
            title: 'Asha carries on, and nobody notices',
            caption: 'Asha opens her orders. The load balancer now sends everyone to B, which reads each session from Redis as usual and answers. Asha stays logged in and never learns that A is gone.',
            focus: ['browser', 'lb', 'b', 'redis'],
            activeEdges: ['b-lb', 'lb-b', 'b-r'],
            nodeState: { a: { tone: 'error', badge: 'down' }, browser: { tone: 'ok', note: 'still logged in' } },
            packets: [
              { path: ['browser', 'lb', 'b'], label: 'GET /api/orders' },
              { path: ['b', 'lb', 'browser'], label: '200 OK', tone: 'response', delay: 2 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'This isn’t free. Every request now makes one extra network call: small, but real. And every request now depends on the session store. If it goes down, nobody is logged in. So in production it runs with copies on more than one machine, which [Database replication](lesson:database-replication) explains. Some teams keep sessions in their main database instead: slower than Redis, but one less system to run.\n\n**Any server can serve any user, as long as the note sits where they can all read it.**',
    },
    { kind: 'heading', text: 'Fix 3: signed tokens kept by the client' },
    {
      kind: 'text',
      text: 'The third fix is the stamped token, and it skips the lookup altogether. A **token** is a small piece of data the client stores and sends back. At login, the server writes the user’s identity into a token and **signs** it with a secret key. A signature is a short code calculated from the token’s contents and the key. Change a single character, say user 42 to user 43, and the signature no longer matches. It’s the same idea as the certificate signatures in the [HTTPS lesson](lesson:https-and-tls).\n\nThe client sends the token with each request. Any server that holds the key can check the signature and trust what’s inside, without asking anyone. **JSON Web Tokens (JWTs)** are a common format.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Signed tokens: any server can check them',
        width: 800,
        height: 340,
        nodes: [browser, lb, serverAT, serverBT],
        edges: baseEdges,
        steps: [
          {
            title: 'Asha logs in on server A',
            caption: 'This time the servers keep no sessions at all. Asha logs in, and the load balancer sends the request to server A, which checks her password.',
            focus: ['browser', 'lb', 'a'],
            activeEdges: ['b-lb', 'lb-a'],
            packets: [{ path: ['browser', 'lb', 'a'], label: 'POST /login' }],
          },
          {
            title: 'A signs a token instead of saving a session',
            caption: 'A writes Asha’s user ID and an expiry time into a token, then signs it with a secret key that only the servers have. Nothing about Asha is stored on A.',
            focus: ['a'],
            nodeState: { a: { tone: 'busy', badge: 'signing' } },
            inspect: [
              {
                label: 'The token A builds (simplified)',
                content: 'header     {"alg":"HS256","typ":"JWT"}\npayload    {"sub":"42","exp":1767225600}\nsignature  HMAC-SHA256(header.payload, secret key)\n\nHS256: the signature is an HMAC using SHA-256',
              },
            ],
          },
          {
            title: 'The browser keeps the token',
            caption: 'A sends the token back. Asha’s browser keeps it and attaches it to every later request. The servers remember nothing about her.',
            focus: ['browser', 'lb', 'a'],
            activeEdges: ['b-lb', 'lb-a'],
            nodeState: { browser: { tone: 'ok', note: 'holds the token' } },
            packets: [{ path: ['a', 'lb', 'browser'], label: '200 + token', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIi…" }' }],
          },
          {
            title: 'Her next request goes to server B',
            caption: 'Asha taps Cart. The load balancer takes turns as usual, so B gets the request, with the token in the `Authorization` header.',
            focus: ['browser', 'lb', 'b'],
            activeEdges: ['b-lb', 'lb-b'],
            nodeState: { browser: { note: 'holds the token' } },
            packets: [{ path: ['browser', 'lb', 'b'], label: 'GET /api/cart' }],
            inspect: [{ label: 'HTTP request', content: 'GET /api/cart HTTP/1.1\nHost: shop.example.com\nAuthorization: Bearer eyJhbGciOiJIUzI1NiIs…' }],
          },
          {
            title: 'B checks the signature itself',
            caption: 'B has never seen Asha, and it doesn’t ask anyone. It recomputes the signature with the same secret key and gets a match, so nobody changed the token. The expiry time hasn’t passed, so this is user 42.',
            focus: ['b'],
            nodeState: { b: { tone: 'ok', badge: 'signature OK' } },
            inspect: [
              {
                label: 'Checking the token on B',
                content: 'recompute HMAC-SHA256(header.payload, secret key)\n  → same as the signature in the token\nexp 1767225600 → not passed yet\nresult: user 42, with no lookup anywhere',
              },
            ],
          },
          {
            title: 'B answers with her cart',
            caption: 'B replies `200 OK` with Asha’s cart. No session store and no sticky cookie: any server with the key could have answered.',
            focus: ['browser', 'lb', 'b'],
            activeEdges: ['b-lb', 'lb-b'],
            nodeState: { browser: { tone: 'ok', note: 'still logged in' } },
            packets: [{ path: ['b', 'lb', 'browser'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "items": [] }' }],
          },
          {
            title: 'An edited token is refused',
            caption: 'Now someone edits a copy of the token so its payload says user 43, and sends it. B recomputes the signature over the edited payload, and it doesn’t match. Without the secret key, nobody can make a matching one, so B answers `401`. The signature is what lets any server trust a token without asking anyone.',
            focus: ['browser', 'lb', 'b'],
            activeEdges: ['b-lb', 'lb-b'],
            nodeState: { b: { tone: 'error', badge: 'bad signature' } },
            packets: [
              { path: ['browser', 'lb', 'b'], label: 'GET /api/cart' },
              { path: ['b', 'lb', 'browser'], label: '401 Unauthorized', tone: 'error', delay: 2 },
            ],
            inspect: [
              {
                label: 'Checking the edited token on B',
                content: 'payload    {"sub":"43","exp":1767225600}   ← edited\nsignature  MtRWa3DpAkTJ7iAD…   (made for "sub":"42")\nrecomputed signature is different → reject',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'What a signed token carries (simplified).',
      code: 'Payload (readable by anyone who has the token):\n{ "sub": "42", "exp": 1767225600 }\n  sub = the user ID, exp = expiry time (2026-01-01 00:00 UTC)\n\nSent with each request:\nAuthorization: Bearer <header>.<payload>.<signature>',
    },
    {
      kind: 'text',
      text: 'Look at the first line. A standard JWT is signed, not encrypted, so anyone holding it can read what’s inside. The signature only proves nobody changed it. The token also travels with every request, so it should stay small.\n\nThe real catch is logging out. A token stays valid until it expires, just as the bank can’t take back a stamped slip once it’s in Asha’s hand. Logging someone out early, or cutting off a stolen token, needs extra machinery. One approach is short expiry times plus a list of canceled tokens that servers check. The details are in [access tokens, refresh tokens and JWT](lesson:access-and-refresh-tokens).',
    },
    { kind: 'heading', text: 'Files and caches' },
    {
      kind: 'text',
      text: 'Sessions are the most common kind of server state, but not the only one. Say Asha uploads a profile photo and server A saves it to its own disk. Server B can’t serve it, and it disappears when A is replaced. Uploaded files belong in shared storage, usually **object storage**: a service built to hold huge numbers of files that every server can reach ([Object storage](lesson:object-storage)).\n\nA cache inside each server is fine, as long as it only holds **copies** that can be rebuilt, never the only copy of anything. Just remember that each server’s cache is separate, so two servers can briefly give different answers. Shared caches are covered in [Caching fundamentals](lesson:caching-fundamentals).',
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
        '**Scaling** is just adding or removing servers. A new server can take any request the moment it’s healthy, and any server can be removed without losing anything.',
        '**Deploys** can replace servers one at a time while the rest keep serving, and nobody gets logged out ([Deployment strategies](lesson:deployment-strategies)).',
        '**Failover** happens on its own. When a server dies, the load balancer sends its traffic elsewhere and users carry on.',
        '**Autoscaling** works smoothly, because servers are interchangeable and can come and go at any time.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'The Twelve-Factor App',
      text: 'This advice is old and widely followed. [The Twelve-Factor App](https://12factor.net/processes) is a set of guidelines for web apps written by Adam Wiggins. It’s based on what its contributors saw of "hundreds of thousands of apps" through their work on the Heroku hosting platform. It says: "Twelve-factor processes are stateless and share-nothing." It allows a process’s memory or disk to be used only as "a brief, single-transaction cache". It names Memcached and Redis, two in-memory stores, as places for session data. And it states that "Sticky sessions are a violation of twelve-factor and should never be used or relied upon."',
    },
    {
      kind: 'think',
      question: 'A teammate says: "Our system is stateless, so we don’t need to worry about losing data." What’s wrong with that?',
      answer:
        'Stateless describes the **app servers**, not the system. The state didn’t disappear. It moved to the database, the session store and object storage. Those shared stores now hold everything that matters, so that’s exactly where you need backups, copies on several machines and careful failover. Making servers stateless gathers the hard problems into a few places that are built to handle them.',
    },
  ],
  takeaways: [
    '**State** is anything remembered between requests: sessions, uploaded files, caches.',
    'If state lives inside one app server, requests that reach another server fail. Users see it as random logouts.',
    '**Sticky sessions** pin each user to one server. They’re quick to set up, but load gets uneven and sessions vanish when that server dies.',
    'A **shared session store** such as Redis, or a **signed token** the client keeps, lets any server handle any request.',
    'Uploaded files go to shared **object storage**, never a server’s local disk.',
    'Stateless app servers make scaling, deploys and failover simple. The state moves to shared stores, and those must be made reliable.',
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
    'With several app servers behind a load balancer, a user’s requests can land on any of them, so no server should keep the user’s state in its own memory or disk. If server A holds the session, the next request may reach server B, which doesn’t know the user, and they appear logged out. Sticky sessions hide this by pinning users to one server, but load gets uneven and sessions vanish when that server dies. The better fix is stateless servers: sessions in a shared store like Redis or in signed tokens the client sends, and uploaded files in object storage. Then any server can handle any request, and scaling, deploys and failover become simple.',
});
