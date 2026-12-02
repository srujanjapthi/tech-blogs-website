import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Where requests are sent from (CORS)                                 */
/* ------------------------------------------------------------------ */

const desktop: DiagramNode = {
  id: 'desktop',
  label: 'Desktop app',
  sublabel: 'no browser rules',
  kind: 'monitor',
  x: 100,
  y: 75,
  w: 150,
  info: 'A native application. It sends HTTP requests from its own networking code, outside any browser, so the browser’s same-origin rules don’t apply to it. This is your own shop’s counter.',
};
const webapp: DiagramNode = {
  id: 'webapp',
  label: 'Web app',
  sublabel: 'in a browser',
  kind: 'browser',
  x: 100,
  y: 235,
  w: 150,
  info: 'The same product as a web page at `https://app.apiclient.example`. Its JavaScript runs under the browser’s same-origin policy.',
};
const cloudProxy: DiagramNode = {
  id: 'proxy',
  label: 'Cloud proxy',
  sublabel: 'our servers',
  kind: 'service',
  x: 400,
  y: 235,
  w: 140,
  info: 'Our server-side sender, the head office that ships what the web app can’t. Servers aren’t bound by CORS, so it can call any public API for the web app, after checking that the destination is allowed.',
};
const targetApi: DiagramNode = {
  id: 'target',
  label: 'Target API',
  sublabel: 'public API',
  kind: 'internet',
  x: 690,
  y: 155,
  w: 140,
  info: 'The API the user is testing, for example `https://api.partner.example`. We don’t control it and can’t ask it to change its headers for us.',
};
const localAgent: DiagramNode = {
  id: 'agent',
  label: 'Local agent',
  sublabel: 'on the laptop',
  kind: 'worker',
  x: 400,
  y: 365,
  w: 140,
  hidden: true,
  info: 'A small helper the user installs. It listens on `127.0.0.1`, the address that always means this same machine. It accepts requests only from our web app’s origin, with a pairing token that the user copies from the agent into the web app. It sends them from the user’s machine.',
};
const localApi: DiagramNode = {
  id: 'localApi',
  label: 'localhost:8080',
  sublabel: 'API in dev',
  kind: 'server',
  x: 690,
  y: 365,
  w: 156,
  hidden: true,
  info: 'An API running on the developer’s own laptop or private network. A cloud proxy can’t reach it, and must never be able to.',
};

/* ------------------------------------------------------------------ */
/* Platform architecture                                               */
/* ------------------------------------------------------------------ */

const clients: DiagramNode = {
  id: 'clients',
  label: 'Clients',
  sublabel: 'desktop + web',
  kind: 'monitor',
  x: 68,
  y: 250,
  w: 132,
  info: 'Desktop and web apps. Both keep a full local copy of the workspaces the user belongs to, so they work offline and feel instant.',
};
const gateway: DiagramNode = {
  id: 'gateway',
  label: 'API gateway',
  sublabel: 'auth, limits',
  kind: 'gateway',
  x: 240,
  y: 250,
  w: 134,
  info: 'Authenticates users, applies rate limits, and routes to the services behind it. See [Reverse Proxies and API Gateways](lesson:reverse-proxies-and-api-gateways).',
};
const push: DiagramNode = {
  id: 'push',
  label: 'Push service',
  sublabel: 'WebSocket',
  kind: 'service',
  x: 240,
  y: 85,
  w: 145,
  info: 'Holds a WebSocket per online client and sends small "workspace changed" hints. See [Real-Time: Polling, WebSockets and SSE](lesson:real-time-communication).',
};
const sync: DiagramNode = {
  id: 'sync',
  label: 'Sync service',
  sublabel: 'change log',
  kind: 'service',
  x: 440,
  y: 150,
  w: 140,
  info: 'Accepts batches of changes from clients, checks them against current versions, appends them to the workspace’s change log, and serves "everything since seq N".',
};
const wsdb: DiagramNode = {
  id: 'wsdb',
  label: 'Workspace DB',
  sublabel: 'collections',
  kind: 'database',
  x: 640,
  y: 150,
  w: 150,
  info: 'Workspaces, members, the collection tree, environments, examples, monitors and the append-only change log. Sharded by workspace id.',
};
const reqProxy: DiagramNode = { ...cloudProxy, label: 'Request proxy', sublabel: 'for the web app', x: 440, y: 250, w: 145 };
const targets: DiagramNode = { ...targetApi, label: 'Target APIs', sublabel: 'the internet', x: 733, y: 250, w: 132 };
const scheduler: DiagramNode = {
  id: 'scheduler',
  label: 'Scheduler',
  sublabel: 'due monitors',
  kind: 'clock',
  x: 400,
  y: 370,
  w: 124,
  info: 'Finds monitors that are due and turns each into a job. Several instances can run at once without double-scheduling.',
};
const runQueue: DiagramNode = {
  id: 'runQueue',
  label: 'Run queue',
  sublabel: 'jobs',
  kind: 'queue',
  x: 564,
  y: 370,
  w: 124,
  info: 'Buffers collection runs so a burst of due monitors waits in line instead of overloading the runners. See [Message Queues](lesson:message-queues).',
};
const runners: DiagramNode = {
  id: 'runners',
  label: 'Runners',
  sublabel: '4 regions',
  kind: 'worker',
  x: 728,
  y: 370,
  w: 124,
  info: 'Workers in several cloud regions that execute collections: send requests, run test scripts in a sandbox, and record results.',
};
const vault: DiagramNode = {
  id: 'vault',
  label: 'Secrets vault',
  sublabel: 'cloud secrets',
  kind: 'auth',
  x: 564,
  y: 470,
  w: 150,
  info: 'Encrypted storage for the few secrets that cloud runs need. Runners get short-lived access to exactly the values a job uses.',
};
const results: DiagramNode = {
  id: 'results',
  label: 'Results DB',
  sublabel: 'run history',
  kind: 'database',
  x: 728,
  y: 470,
  w: 124,
  info: 'Monitor and runner results: pass/fail per test, timings, status codes. Kept for a fixed period.',
};

const archEdges: DiagramEdge[] = [
  { id: 'e-c-t', from: 'clients', to: 'target' },
  { id: 'e-c-g', from: 'clients', to: 'gateway', hidden: true },
  { id: 'e-g-s', from: 'gateway', to: 'sync', hidden: true },
  { id: 'e-s-db', from: 'sync', to: 'wsdb', hidden: true },
  { id: 'e-g-push', from: 'gateway', to: 'push', hidden: true },
  { id: 'e-s-push', from: 'sync', to: 'push', hidden: true },
  { id: 'e-g-p', from: 'gateway', to: 'proxy', hidden: true },
  { id: 'e-p-t', from: 'proxy', to: 'target', hidden: true },
  { id: 'e-sch-q', from: 'scheduler', to: 'runQueue', hidden: true },
  { id: 'e-q-r', from: 'runQueue', to: 'runners', hidden: true },
  { id: 'e-r-t', from: 'runners', to: 'target', hidden: true },
  { id: 'e-r-v', from: 'runners', to: 'vault', hidden: true },
  { id: 'e-r-res', from: 'runners', to: 'results', hidden: true },
];

/* ------------------------------------------------------------------ */
/* Send-a-request diagram                                              */
/* ------------------------------------------------------------------ */

const editor: DiagramNode = {
  id: 'editor',
  label: 'Request editor',
  sublabel: 'desktop app',
  kind: 'monitor',
  x: 140,
  y: 120,
  w: 156,
  info: 'Where the user builds the request. It resolves variables, runs scripts, sends the request and shows the response.',
};
const localStore: DiagramNode = {
  id: 'localStore',
  label: 'Local store',
  sublabel: 'on disk',
  kind: 'database',
  x: 140,
  y: 240,
  w: 140,
  info: 'An embedded database on the user’s machine holding workspaces, environments, local secret values and history. Secret values are encrypted with a key kept in the operating system’s keychain.',
};
const sandbox: DiagramNode = {
  id: 'sandbox',
  label: 'Script sandbox',
  sublabel: 'isolated JS',
  kind: 'function',
  x: 390,
  y: 240,
  w: 156,
  info: 'An isolated JavaScript context for pre-request and test scripts. It has no file system or operating-system access, only a small, controlled API.',
};
const sendTarget: DiagramNode = { ...targetApi, x: 680, y: 120 };

/* ------------------------------------------------------------------ */
/* Sync diagram                                                        */
/* ------------------------------------------------------------------ */

const asha: DiagramNode = {
  id: 'asha',
  label: 'Asha’s app',
  sublabel: 'local + outbox',
  kind: 'monitor',
  x: 90,
  y: 90,
  w: 150,
  info: 'Asha’s desktop app. Each edit lands in her local copy at once, in pencil, and waits in an outbox until the server confirms it.',
};
const rohan: DiagramNode = {
  id: 'rohan',
  label: 'Rohan’s app',
  sublabel: 'same workspace',
  kind: 'monitor',
  x: 90,
  y: 250,
  w: 150,
  info: 'Rohan’s app, open on the same workspace. It remembers the number of the last change it applied, like a bookmark in the shared register.',
};
const sSync: DiagramNode = { ...sync, x: 340, y: 170 };
// Conflict diagram: Rohan (who pushes) on top, Asha (who is nudged) below.
const cfRohan: DiagramNode = { ...rohan, y: 90, sublabel: 'was offline', info: 'Rohan edited "List orders" on a train with no network. His change waited in his outbox.' };
const cfAsha: DiagramNode = { ...asha, y: 250, sublabel: 'online', info: 'Asha’s app. Her URL change was committed earlier as seq 1088, version 42.' };
const sDb: DiagramNode = { ...wsdb, x: 590, y: 90 };
const sPush: DiagramNode = { ...push, x: 590, y: 250 };

/* ------------------------------------------------------------------ */
/* Monitor run diagram                                                 */
/* ------------------------------------------------------------------ */

const mScheduler: DiagramNode = { ...scheduler, x: 85, y: 190 };
const mQueue: DiagramNode = { ...runQueue, x: 280, y: 190 };
const mDb: DiagramNode = { ...wsdb, x: 280, y: 60 };
const mRunner: DiagramNode = { ...runners, label: 'Runner', sublabel: 'eu-west', x: 500, y: 190 };
const mVault: DiagramNode = { ...vault, x: 280, y: 320 };
const mTarget: DiagramNode = { ...targetApi, x: 710, y: 190 };
const mResults: DiagramNode = { ...results, x: 500, y: 320 };
const alerts: DiagramNode = {
  id: 'alerts',
  label: 'Alerts',
  sublabel: 'email, chat',
  kind: 'monitor',
  x: 710,
  y: 320,
  w: 130,
  info: 'Notifies the team by email or a chat integration when a monitor fails, and again when it recovers.',
};

/* ------------------------------------------------------------------ */
/* Mock server diagram                                                 */
/* ------------------------------------------------------------------ */

const caller: DiagramNode = {
  id: 'caller',
  label: 'Frontend app',
  sublabel: 'calls the mock',
  kind: 'browser',
  x: 95,
  y: 140,
  w: 150,
  info: 'A frontend under development. It calls the mock because the real backend doesn’t exist yet.',
};
const mockServer: DiagramNode = {
  id: 'mock',
  label: 'Mock server',
  sublabel: 'routes by URL',
  kind: 'server',
  x: 320,
  y: 140,
  w: 145,
  info: 'A shared, stateless service. The hostname identifies which mock (and so which collection) a request is for.',
};
const routeCache: DiagramNode = {
  id: 'routeCache',
  label: 'Route cache',
  sublabel: 'compiled routes',
  kind: 'cache',
  x: 560,
  y: 60,
  w: 150,
  info: 'Each mock’s routes and examples, compiled into a lookup table and cached in memory. See [Caching Fundamentals](lesson:caching-fundamentals).',
};
const mockDb: DiagramNode = { ...wsdb, sublabel: 'saved examples', x: 560, y: 220 };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Monday morning in Pune, and Asha is testing her team’s new orders API. She types the URL, pastes a token and clicks Send. A green 200 comes back in 182 ms. She saves the request in a folder called "Orders API", switches from Staging to Production, and sends it again. A minute later her teammate Rohan opens the same folder on his laptop. It’s already there.\n\nIn this project we design that tool: an API client platform for sending requests, saving them in collections, sharing them, testing, mocking and monitoring APIs. It’s a design *in the style of* Postman-like tools, not a description of any product’s internals.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The courier counter',
      text: 'Picture a courier counter. You hand over a parcel with an address, something inside, and a label marked "fragile". The clerk writes it in a booking register. Next week, to send the same parcel again, the clerk finds the old entry and resends it in one go. An API client is that counter, built for HTTP requests.',
    },
    {
      kind: 'table',
      caption: 'Each part of the courier counter has a partner in the design.',
      columns: ['At the courier counter', 'In the API client'],
      rows: [
        ['A parcel: address, contents, label', 'A request: URL, body, headers'],
        ['The register of resendable entries', 'Collections and history'],
        ['"Home" and "office" versions of an address', 'Environments and variables (`{{baseUrl}}`)'],
        ['Your own shop’s counter, shipping directly', 'The desktop app sending straight to the target'],
        ['A branch that must hand some parcels to head office', 'The web app using our cloud proxy, because of CORS'],
        ['Branches sharing one register, writing in pencil first', 'Offline-first sync: an outbox and a numbered change log'],
        ['A standing order: resend every 15 minutes, call if it bounces', 'Monitors'],
        ['A locked drawer of keys that stays at your counter', 'Secrets kept on the device'],
        ['Never delivering to the courier’s own back office', 'SSRF protection'],
      ],
    },
    {
      kind: 'text',
      text: 'Three things make it hard. Browsers limit where a web page may send requests. Teams edit shared collections, often offline. And the platform holds keys to other people’s APIs and can send traffic anywhere, so it must guard secrets and never become an attack tool.\n\nWe’ll follow [A Framework for Any Design](lesson:system-design-framework). "Where requests are sent from" shapes everything else, so we settle it right after the data model.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Collection', meaning: 'A tree of saved requests grouped into folders, usually one per API or project.' },
        { term: 'Environment and variables', meaning: 'A named set of values (`baseUrl`, `token`) filled into requests written as `{{baseUrl}}/orders`. Switch from "staging" to "production", and every request switches at once.' },
        { term: 'Origin', meaning: 'Scheme + host + port, for example `https://app.apiclient.example`. Browsers use it to decide what a page’s scripts may read.' },
        { term: 'CORS', meaning: '[Cross-Origin Resource Sharing](lesson:web-security-essentials): the way a server tells browsers "pages from this other origin may read my responses", using `Access-Control-Allow-*` headers.' },
        { term: 'Monitor', meaning: 'A collection run on a schedule from cloud regions, with alerts when its tests fail.' },
        { term: 'Mock server', meaning: 'A fake API that answers requests with saved example responses.' },
      ],
    },

    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Functional requirements.',
      columns: ['Requirement', 'What it means'],
      rows: [
        ['Build and send requests', 'Any method, URL, headers, body and auth; see status, headers, body and timing.'],
        ['Collections and folders', 'Save requests in a tree; reorder, move, duplicate.'],
        ['Environments and variables', 'Fill in `{{variables}}`; mark some as secret.'],
        ['Team workspaces', 'Share collections; changes appear for teammates; full change history; works offline.'],
        ['Runner and test scripts', 'Run a collection in order; JavaScript pre-request and test scripts with assertions.'],
        ['Mock servers', 'A URL that answers with saved examples, so frontend work can start early.'],
        ['Scheduled monitors', 'Run a collection every N minutes from chosen regions; alert on failure.'],
        ['Search', 'Find requests and collections across all workspaces the user can access.'],
      ],
    },
    {
      kind: 'table',
      caption: 'Non-functional requirements (targets chosen for this exercise).',
      columns: ['Quality', 'Target'],
      rows: [
        ['Responsiveness', 'Editing is instant (local); a sent request adds no noticeable delay beyond the network.'],
        ['Offline', 'The desktop app keeps working with no connection and syncs later.'],
        ['Secret safety', 'Secret values are never logged, never shown in shared views, and not synced unless the user opts in.'],
        ['Abuse resistance', 'Nobody can use the platform to attack third parties or reach our own internal network.'],
        ['Monitor reliability', 'Scheduled runs happen on time, exactly once per schedule slot as far as the user can tell.'],
      ],
    },

    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'code',
      language: 'text',
      caption: 'How busy is the counter? All figures are assumptions for this exercise.',
      code: `Assumptions
  Monthly active users              5 million; daily active 1 million
  Requests sent per user per day    50
  Share sent from the web app       30% (the rest go direct from desktop)
  Edits synced per user per day     20
  Active monitors                   200,000; every 15 min on average;
                                    5 requests each; 1 region each
  Peak factor                       3x

User-sent requests
  1M x 50                         = 50M/day, but only 30% touch our servers
  50M x 0.3 / 86,400 s            ≈ 175 proxied requests/s, ≈ 520/s at peak

Sync
  1M x 20                         = 20M changes/day ≈ 230/s, ≈ 700/s at peak

Monitors
  200,000 x 96 runs/day           = 19.2M runs/day ≈ 220 runs/s
  x 5 requests                    ≈ 1,100 outbound requests/s, all day
  Results at ~2 KB per run        ≈ 38 GB/day; 30 days ≈ 1.2 TB

Workspace data
  50M collections x ~50 KB        ≈ 2.5 TB`,
    },
    {
      kind: 'text',
      text: 'Only the 30% of sends from the web app touch our servers: 15 million a day, or about 175 a second. A 15-minute monitor runs 96 times a day, so 200,000 monitors make 19.2 million runs, about 220 a second. Three things stand out.',
    },
    {
      kind: 'list',
      items: [
        '**Most traffic never reaches us.** Desktop users send straight to the target, which keeps our costs and our liability low.',
        '**Monitors are the steady load.** About 1,100 outbound requests per second around the clock, all from our IP addresses. That’s why outbound abuse controls matter.',
        '**Data is small.** A few terabytes fit comfortably in a sharded relational database.',
      ],
    },
    {
      kind: 'text',
      text: '**The hard parts here are correctness and safety, not volume.**',
    },

    { kind: 'heading', text: 'Data model' },
    {
      kind: 'text',
      text: 'A collection in the sidebar is a tree: "Orders API", a folder inside it, requests inside that. So collections, folders and requests are stored as one tree, each row with a `parent_id`.\n\nRohan will drag siblings around. With positions 1, 2, 3, one move would renumber every sibling after it. Instead each row has a `sort_key`, a fractional index as in the [collaborative workspace](lesson:design-collaborative-workspace). Drag "Create order" between keys `a0` and `a1`, and it gets a key such as `a0V`. One row changes.',
    },
    {
      kind: 'text',
      text: 'If a deleted row simply vanished, Rohan’s laptop would have nothing to sync and would keep the folder forever. So a deleted item stays as a **tombstone**: the row keeps a `deleted_at` time, and the deletion syncs like any other change.\n\nEvery change also goes into an append-only **change log**, numbered per workspace (`seq`): the register’s numbered lines. The log drives sync ("send me everything after 1085"), history and search indexing, in the spirit of [Event Sourcing and CQRS](lesson:event-sourcing-and-cqrs).',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Core tables (PostgreSQL syntax). Secret values are deliberately absent.',
      code: `CREATE TABLE workspaces (
  id         text PRIMARY KEY,
  name       text NOT NULL,
  team_id    text NOT NULL,
  last_seq   bigint NOT NULL DEFAULT 0     -- newest change number
);

CREATE TABLE members (
  workspace_id text, user_id text, role text,  -- viewer | editor | admin
  PRIMARY KEY (workspace_id, user_id)
);

-- Collections, folders and requests: one tree.
CREATE TABLE items (
  id            text PRIMARY KEY,
  workspace_id  text NOT NULL,
  parent_id     text,                 -- NULL for a collection root
  kind          text NOT NULL,        -- collection | folder | request
  name          text NOT NULL,
  sort_key      text NOT NULL,        -- fractional index among siblings
  spec          jsonb,                -- method, url, headers, body, scripts
  version       int NOT NULL,         -- +1 on every change
  deleted_at    timestamptz           -- tombstone, so deletes sync too
);
CREATE INDEX ON items (workspace_id, parent_id, sort_key);

CREATE TABLE examples (               -- saved responses, used by mocks
  id text PRIMARY KEY, request_id text NOT NULL, name text,
  status int, headers jsonb, body text
);

CREATE TABLE environments (id text PRIMARY KEY, workspace_id text, name text);
CREATE TABLE variables (
  environment_id  text,
  key             text,
  shared_value    text,               -- synced; NULL when is_secret
  is_secret       boolean NOT NULL,   -- value stays on each device
  vault_ref       text,               -- set only if cloud runs need it
  PRIMARY KEY (environment_id, key)
);

-- Append-only change log: sync, history and search all read it.
CREATE TABLE changes (
  workspace_id  text NOT NULL,
  seq           bigint NOT NULL,      -- 1, 2, 3 ... per workspace
  item_id       text NOT NULL,
  author_id     text NOT NULL,
  op            jsonb NOT NULL,       -- {"set":{"url":"..."}}
  item_version  int NOT NULL,         -- item version after this change
  created_at    timestamptz NOT NULL,
  PRIMARY KEY (workspace_id, seq)
);

CREATE TABLE monitors (
  id text PRIMARY KEY, collection_id text NOT NULL,
  environment_id text, interval_s int NOT NULL,
  regions text[] NOT NULL, next_run_at timestamptz NOT NULL
);
CREATE INDEX ON monitors (next_run_at);`,
    },
    {
      kind: 'text',
      text: 'Notice three things. Every change bumps an item’s `version`, and sync leans on that. A secret variable keeps its name, but `shared_value` stays `NULL`, and `vault_ref` is set only if a cloud run needs the value. And `changes` is keyed by `(workspace_id, seq)`, so "everything after 1085" is one range scan.\n\n**One tree, one numbered log, and no secret values on our side.**',
    },

    { kind: 'heading', text: 'Where requests are actually sent from' },
    {
      kind: 'text',
      text: 'On Tuesday Asha is on a borrowed laptop, so she opens our web app in the browser. Same request, same token, Send. All the page gets is `TypeError: Failed to fetch`. What changed?\n\nThe sender. Under the browser’s **same-origin policy**, JavaScript on a page from one origin can’t read responses from another origin unless that server opts in with CORS headers. For requests that aren’t "simple" (say, with an `Authorization` header or a JSON body), the browser first sends a **preflight**: an `OPTIONS` request asking permission. The real request goes only if the server agrees.',
    },
    {
      kind: 'text',
      text: 'This rule protects *users*. It stops a malicious page from using your browser, with your cookies and network access, to read other sites. It doesn’t protect servers, because `curl`, servers and native apps ignore it. That’s why a desktop API client can call any API, and a web-based one can’t. The web app is the branch that must hand some parcels to head office.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Desktop, web, and the CORS wall',
        width: 800,
        height: 420,
        nodes: [desktop, webapp, cloudProxy, targetApi, localAgent, localApi],
        edges: [
          { id: 'c-d-t', from: 'desktop', to: 'target' },
          { id: 'c-w-t', from: 'webapp', to: 'target', dashed: true, curve: -40 },
          { id: 'c-w-p', from: 'webapp', to: 'proxy' },
          { id: 'c-p-t', from: 'proxy', to: 'target' },
          { id: 'c-w-a', from: 'webapp', to: 'agent', hidden: true },
          { id: 'c-a-l', from: 'agent', to: 'localApi', hidden: true },
        ],
        groups: [{ id: 'cloud', label: 'Our cloud', x: 315, y: 180, w: 170, h: 100 }],
        steps: [
          {
            title: 'The desktop app sends directly',
            caption: 'On Monday, Asha clicks Send in the desktop app. The app’s own networking code sends the request, with no browser involved, so there’s no same-origin policy and no CORS. The request goes straight to the target.',
            focus: ['desktop', 'target'],
            activeEdges: ['c-d-t'],
            packets: [{ path: ['desktop', 'target'], label: 'GET /v1/orders' }],
            inspect: [{ label: 'HTTP request', content: 'GET /v1/orders?status=open HTTP/1.1\nHost: api.partner.example\nAuthorization: Bearer sk_live_51H...\nAccept: application/json' }],
          },
          {
            title: 'The response comes straight back',
            caption: 'The target answers, and the app shows status, headers, body and timing. Nobody needed `Access-Control-*` headers, and our servers never saw the request or its token.',
            focus: ['desktop', 'target'],
            activeEdges: ['c-d-t'],
            packets: [{ path: ['target', 'desktop'], label: '200 OK', tone: 'response' }],
            nodeState: { desktop: { tone: 'ok', badge: '200 in 182 ms' } },
          },
          {
            title: 'The web app tries the same',
            caption: 'On Tuesday, Asha sends the same request from the web app at `https://app.apiclient.example`. It carries an `Authorization` header, so the browser first sends a preflight: may this origin make this request?',
            focus: ['webapp', 'target'],
            activeEdges: ['c-w-t'],
            packets: [{ path: ['webapp', 'target'], label: 'OPTIONS preflight' }],
            inspect: [{ label: 'Preflight (sent by the browser)', content: 'OPTIONS /v1/orders?status=open HTTP/1.1\nHost: api.partner.example\nOrigin: https://app.apiclient.example\nAccess-Control-Request-Method: GET\nAccess-Control-Request-Headers: authorization' }],
          },
          {
            title: 'The browser blocks it',
            caption: 'The partner API has never heard of our origin, so its reply has no `Access-Control-Allow-Origin` header. The browser never sends the real request. The page’s `fetch()` fails with a generic `TypeError` that hides the details.',
            focus: ['webapp', 'target'],
            activeEdges: ['c-w-t'],
            packets: [{ path: ['target', 'webapp'], label: 'no CORS headers', tone: 'error' }],
            nodeState: { webapp: { tone: 'error', badge: 'blocked by CORS' } },
            inspect: [
              { label: 'Preflight response', content: 'HTTP/1.1 204 No Content\nAllow: GET, POST, OPTIONS\n(no Access-Control-Allow-Origin header)' },
              { label: 'In the page', content: 'TypeError: Failed to fetch   (Chrome’s wording)' },
            ],
          },
          {
            title: 'Hand it to head office',
            caption: 'So the web app describes the request to our own API, which it’s allowed to call. The browser has already filled in the variables, so the proxy receives the final request.',
            focus: ['webapp', 'proxy'],
            activeEdges: ['c-w-p'],
            packets: [{ path: ['webapp', 'proxy'], label: 'POST /v1/send' }],
            inspect: [{ label: 'Request to our API', content: 'POST /v1/send HTTP/1.1\nHost: app.apiclient.example\nCookie: session=...\n\n{ "method": "GET",\n  "url": "https://api.partner.example/v1/orders?status=open",\n  "headers": { "Authorization": "Bearer sk_live_51H..." },\n  "timeout_ms": 30000 }' }],
          },
          {
            title: 'The proxy checks the destination',
            caption: 'Before sending anything, the proxy looks up the hostname’s IP. It refuses private addresses such as `10.0.0.5`, loopback (`127.0.0.1`, the proxy itself) and the cloud metadata address, then checks the user’s outbound rate limit. Without this, anyone could make our servers fetch `http://10.0.0.5/admin`. That attack is server-side request forgery (SSRF).',
            focus: ['proxy'],
            nodeState: { proxy: { tone: 'busy', badge: 'checking' } },
            inspect: [{ label: 'Checks', content: 'resolve api.partner.example -> 203.0.113.40\n  private / loopback / link-local?   no    ok\n  connect to the checked IP only           ok\noutbound limit u_42: 41 of 120 per min    ok\nrequest size 312 B (max 10 MB)            ok' }],
          },
          {
            title: 'The proxy sends the real request',
            caption: 'Server to server, there’s no browser and no CORS. The proxy connects to the IP it just checked, so a second DNS lookup can’t swap in a private address.',
            focus: ['proxy', 'target'],
            activeEdges: ['c-p-t'],
            packets: [{ path: ['proxy', 'target'], label: 'GET /v1/orders' }],
          },
          {
            title: 'The target answers the proxy',
            caption: 'The partner API responds normally. It sees our proxy’s IP address and a `User-Agent` identifying the platform.',
            focus: ['target', 'proxy'],
            activeEdges: ['c-p-t'],
            packets: [{ path: ['target', 'proxy'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'The proxy returns an envelope',
            caption: 'The proxy wraps status, headers, body and timings in JSON for the web app, and Asha sees her 200. It never logs the request’s headers or bodies, because they hold other people’s credentials.',
            focus: ['proxy', 'webapp'],
            activeEdges: ['c-w-p'],
            packets: [{ path: ['proxy', 'webapp'], label: 'envelope', tone: 'response' }],
            nodeState: { webapp: { tone: 'ok', badge: '200 in 231 ms' } },
            inspect: [{ label: 'Response envelope', content: '{ "status": 200,\n  "headers": { "content-type": "application/json" },\n  "body": "{\\"orders\\":[{\\"id\\":91,...}]}",\n  "timings": { "dns": 4, "connect": 21, "tls": 38,\n               "ttfb": 152, "total": 231 },\n  "size_bytes": 4210 }' }],
          },
          {
            title: 'APIs on the laptop need a local agent',
            caption: 'Now Asha wants to test an API running at `localhost:8080` on her own laptop. Our cloud can’t reach it, and must never be able to. So she installs a local agent, and the web app talks to it on `127.0.0.1`.',
            show: ['agent', 'localApi', 'c-w-a', 'c-a-l'],
            focus: ['webapp', 'agent', 'localApi'],
            activeEdges: ['c-w-a', 'c-a-l'],
            packets: [{ path: ['webapp', 'agent', 'localApi'], label: 'GET /health' }],
          },
          {
            title: 'The agent answers only our web app',
            caption: 'The agent is our code, so it sends CORS headers that allow exactly our web app’s origin, and it requires a pairing token. Otherwise any website Asha visits could use it to probe her local network.',
            focus: ['localApi', 'agent', 'webapp'],
            activeEdges: ['c-a-l', 'c-w-a'],
            packets: [{ path: ['localApi', 'agent', 'webapp'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'Agent response headers', content: 'HTTP/1.1 200 OK\nAccess-Control-Allow-Origin: https://app.apiclient.example\nVary: Origin\nContent-Type: application/json' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why not just ask users to enable CORS on the APIs they test, so the web app can call them directly?',
      answer: 'Often they can’t: it’s a third-party API they don’t control. Even for their own APIs, letting another origin read authenticated responses is a security decision nobody should make just to use a tool. CORS protects users inside browsers, so the fix is to send from a place browsers don’t police: a native app, our server-side proxy, or a local agent.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Postman’s answer to the same problem',
      text: 'Postman’s [documentation](https://learning.postman.com/docs/getting-started/basics/about-postman-agent/) says its agent "is required to bypass the cross-origin resource sharing (CORS) limitations of web browsers." Its Desktop Agent sends requests from the user’s own machine, while its Cloud Agent uses Postman’s servers and "can’t access private or local resources on your network".',
    },
    {
      kind: 'text',
      text: '**The browser decides what a page may read, so the web app hands its parcels to a sender the browser doesn’t police.**',
    },

    { kind: 'heading', text: 'Architecture, one component at a time' },
    {
      kind: 'text',
      text: 'Let’s grow the platform from one desktop app, adding a piece only when a need forces it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building up the API client platform',
        width: 800,
        height: 500,
        nodes: [clients, gateway, push, sync, wsdb, reqProxy, targets, scheduler, runQueue, runners, vault, results].map((n) =>
          n.id === 'clients' || n.id === 'target' ? n : { ...n, hidden: true },
        ),
        edges: archEdges,
        steps: [
          {
            title: 'Start local-first',
            caption: 'Version one is a desktop app with a local database: a counter in your own shop. Collections and environments live on the user’s disk, and requests go straight to target APIs. It works offline and costs us nothing per request.',
            focus: ['clients', 'target'],
            activeEdges: ['e-c-t'],
          },
          {
            title: 'Add accounts and a sync service',
            caption: 'Asha wants Rohan to see her collection. Shared data needs accounts, so an API gateway checks who each user is. A sync service takes each client’s local changes and hands back everyone else’s. The desktop app still sends requests to target APIs directly.',
            show: ['gateway', 'sync', 'e-c-g', 'e-g-s'],
            hide: ['e-c-t'],
            focus: ['clients', 'gateway', 'sync'],
            activeEdges: ['e-c-g', 'e-g-s'],
          },
          {
            title: 'Keep a change log in a database',
            caption: 'The sync service needs one shared register that survives restarts and can answer "everything after change 1085". A workspace database holds the collection tree and the append-only change log.',
            show: ['wsdb', 'e-s-db'],
            focus: ['sync', 'wsdb'],
            activeEdges: ['e-s-db'],
          },
          {
            title: 'Tell teammates when things change',
            caption: 'How does Rohan’s app learn that something changed? Asking every few seconds would waste work. A push service keeps a WebSocket per online client and sends a tiny hint when a workspace changes. The client then pulls the changes.',
            show: ['push', 'e-g-push', 'e-s-push'],
            focus: ['sync', 'push', 'gateway', 'clients'],
            activeEdges: ['e-s-push', 'e-g-push', 'e-c-g'],
          },
          {
            title: 'Add the request proxy',
            caption: 'The web app can’t send cross-origin requests itself, so head office ships them: a server-side proxy with destination checks and outbound rate limits.',
            show: ['proxy', 'e-g-p', 'e-p-t'],
            focus: ['gateway', 'proxy', 'target'],
            activeEdges: ['e-g-p', 'e-p-t'],
          },
          {
            title: 'Add a scheduler',
            caption: 'Monitors are standing orders: run this collection every 15 minutes, even with every laptop closed. A scheduler keeps waking up and finds monitors that are due. Their definitions live in the workspace database.',
            show: ['scheduler'],
            focus: ['scheduler'],
          },
          {
            title: 'Add a run queue',
            caption: 'Due monitors arrive unevenly, and a run takes seconds. So the scheduler doesn’t run anything itself. It puts one job per run on a [queue](lesson:message-queues), and a burst waits in line instead of overloading anything.',
            show: ['runQueue', 'e-sch-q'],
            focus: ['scheduler', 'runQueue'],
            activeEdges: ['e-sch-q'],
          },
          {
            title: 'Add regional runners',
            caption: 'Runners in several cloud regions take jobs from the queue and call the target APIs. Now a team can check that its API answers from Europe as well as from the US.',
            show: ['runners', 'e-q-r', 'e-r-t'],
            focus: ['runQueue', 'runners', 'target'],
            activeEdges: ['e-q-r', 'e-r-t'],
          },
          {
            title: 'Give cloud runs their secrets',
            caption: 'A monitor calling a production API needs a token, but secret values never sync to our database. Users who opt in store those few values in a vault, and runners get short-lived access per job.',
            show: ['vault', 'e-r-v'],
            focus: ['runners', 'vault'],
            activeEdges: ['e-r-v'],
          },
          {
            title: 'Store results',
            caption: 'Each run’s results go to a results store for dashboards, history and alerting, kept for a fixed period.',
            show: ['results', 'e-r-res'],
            focus: ['runners', 'results'],
            activeEdges: ['e-r-res'],
          },
          {
            title: 'The whole picture',
            caption: 'Top: collaboration (sync and push). Middle: sending for the web app. Bottom: scheduled runs. Each part scales on its own, and none of them is involved when Asha clicks Send in the desktop app.',
          },
        ],
      },
    },

    { kind: 'heading', text: 'Key flow: sending a request with variables' },
    {
      kind: 'text',
      text: 'Zoom in on Asha clicking Send in the desktop app. Everything happens on her laptop until `GET {{baseUrl}}/orders` leaves for the target: variables, a script, the send, tests and history.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Send, test and record',
        width: 800,
        height: 310,
        nodes: [editor, localStore, sandbox, sendTarget],
        edges: [
          { id: 's-e-l', from: 'editor', to: 'localStore' },
          { id: 's-e-s', from: 'editor', to: 'sandbox' },
          { id: 's-e-t', from: 'editor', to: 'target' },
        ],
        groups: [{ id: 'laptop', label: 'Developer’s laptop', x: 20, y: 40, w: 495, h: 250 }],
        steps: [
          {
            title: 'Asha clicks Send',
            caption: 'The saved request is a template, like a register entry with "home" or "office" still to be chosen. Anything in double braces is a variable, filled in from the active environment, here "Production".',
            focus: ['editor'],
            inspect: [{ label: 'Saved request', content: 'GET {{baseUrl}}/v1/orders?status=open\nAuthorization: Bearer {{token}}\nAccept: application/json' }],
          },
          {
            title: 'Resolve the variables',
            caption: 'The editor reads the environment from the local store. `token` is a secret: the team shares only its name, and this device keeps its own value in the locked drawer, encrypted at rest.',
            focus: ['editor', 'localStore'],
            activeEdges: ['s-e-l'],
            packets: [{ path: ['localStore', 'editor'], label: 'Production env', tone: 'data' }],
            inspect: [{ label: 'Environment: Production', content: 'baseUrl  shared value: https://api.partner.example\n\ntoken    secret: only the name is shared\n         value on this device: sk_live_51H...\n         (encrypted at rest)' }],
          },
          {
            title: 'Run the pre-request script',
            caption: 'The request has a short script that adds a timestamp header. It runs in an isolated sandbox. It can change the outgoing request, but it can’t touch the file system or the rest of the app.',
            focus: ['editor', 'sandbox'],
            activeEdges: ['s-e-s'],
            packets: [
              { path: ['editor', 'sandbox'], label: 'pre-request', tone: 'data' },
              { path: ['sandbox', 'editor'], label: '+1 header', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Pre-request script', content: 'const ts = new Date().toISOString();\nrequest.headers.set("X-Request-Time", ts);' }],
          },
          {
            title: 'Send it',
            caption: 'The finished request goes straight to the target API. The screen shows the token masked, but on the wire it’s the real value, protected by TLS.',
            focus: ['editor', 'target'],
            activeEdges: ['s-e-t'],
            packets: [{ path: ['editor', 'target'], label: 'GET /v1/orders' }],
            inspect: [{ label: 'On the wire (inside TLS)', content: 'GET /v1/orders?status=open HTTP/1.1\nHost: api.partner.example\nAuthorization: Bearer sk_live_51H...\nAccept: application/json\nX-Request-Time: 2026-11-29T10:15:02.114Z' }],
          },
          {
            title: 'The response arrives',
            caption: 'The editor records status, headers, body, size and a timing breakdown. A large body streams to disk instead of sitting in memory.',
            focus: ['target', 'editor'],
            activeEdges: ['s-e-t'],
            packets: [{ path: ['target', 'editor'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'Response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "orders": [ { "id": 91, "total": 42.5 }, ... ] }\n\ndns 4 ms  connect 21  tls 38  first byte 152  total 182' }],
          },
          {
            title: 'Run the tests',
            caption: 'The test script runs in the same sandbox. It gets the response as read-only input and reports each assertion.',
            focus: ['editor', 'sandbox'],
            activeEdges: ['s-e-s'],
            packets: [
              { path: ['editor', 'sandbox'], label: 'tests + response', tone: 'data' },
              { path: ['sandbox', 'editor'], label: '2 passed', tone: 'data', delay: 1 },
            ],
            nodeState: { editor: { tone: 'ok', badge: '2/2 passed' } },
            inspect: [{ label: 'Test script', content: 'test("status is 200", () => {\n  expect(response.status).toBe(200);\n});\ntest("returns open orders", () => {\n  expect(response.json().orders.length).toBeGreaterThan(0);\n});' }],
          },
          {
            title: 'Save to history, redacted',
            caption: 'The request goes into the local register, with secret values replaced by their variable names. A shared screen or an exported history never leaks the token.',
            focus: ['editor', 'localStore'],
            activeEdges: ['s-e-l'],
            packets: [{ path: ['editor', 'localStore'], label: 'history entry', tone: 'data' }],
            inspect: [{ label: 'History entry', content: '{ "method": "GET",\n  "url": "https://api.partner.example/v1/orders?status=open",\n  "headers": { "Authorization": "Bearer {{token}}" },\n  "status": 200, "ms": 182, "tests": "2/2" }' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**From the desktop, our servers never see the request or its token.**',
    },

    { kind: 'heading', text: 'Key flow: syncing a change to teammates' },
    {
      kind: 'text',
      text: 'Asha is editing on a train to Mumbai with patchy network. She can’t wait for a server to confirm every keystroke. So her app writes each edit into her local copy at once, in pencil, and queues it in an **outbox**. Clients like this are **offline-first**. When the network returns, the server writes each accepted change into the workspace’s log, in ink, with the next sequence number. Asha changes a URL while Rohan is online.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One edit, two apps',
        width: 800,
        height: 330,
        nodes: [asha, rohan, sSync, sDb, sPush],
        edges: [
          { id: 'y-a-s', from: 'asha', to: 'sync' },
          { id: 'y-s-db', from: 'sync', to: 'wsdb' },
          { id: 'y-s-p', from: 'sync', to: 'push' },
          { id: 'y-p-b', from: 'push', to: 'rohan' },
          { id: 'y-b-s', from: 'rohan', to: 'sync' },
        ],
        steps: [
          {
            title: 'Asha edits, locally first',
            caption: 'Asha changes the URL of "List orders". Her app updates the local copy at once, in pencil, and adds the change to its outbox with the version it started from.',
            focus: ['asha'],
            nodeState: { asha: { badge: '1 in outbox' } },
            inspect: [{ label: 'Outbox entry', content: '{ "client_change_id": "cc_77a1",\n  "item_id": "rq_51",\n  "base_version": 41,\n  "op": { "set": { "url": "{{baseUrl}}/v2/orders" } } }' }],
          },
          {
            title: 'Push the outbox',
            caption: 'The app sends its outbox to the sync service: right away when online, or later after a spell offline. `client_change_id` makes a resend after a timeout harmless.',
            focus: ['asha', 'sync'],
            activeEdges: ['y-a-s'],
            packets: [{ path: ['asha', 'sync'], label: 'POST /changes' }],
            inspect: [{ label: 'HTTP request', content: 'POST /v1/workspaces/w_9/changes HTTP/1.1\nAuthorization: Bearer eyJhbGciOi...\n\n{ "changes": [ { "client_change_id": "cc_77a1",\n    "item_id": "rq_51", "base_version": 41,\n    "op": { "set": { "url": "{{baseUrl}}/v2/orders" } } } ] }' }],
          },
          {
            title: 'Check the version and commit',
            caption: 'In one transaction, the sync service updates the item only if it’s still at version 41, takes the workspace’s next sequence number, and appends to the change log. See [Transactions and ACID](lesson:transactions-and-acid).',
            focus: ['sync', 'wsdb'],
            activeEdges: ['y-s-db'],
            packets: [{ path: ['sync', 'wsdb'], label: 'transaction', tone: 'data' }],
            inspect: [{ label: 'SQL', content: "BEGIN;\nUPDATE items\nSET spec = jsonb_set(spec, '{url}', '\"{{baseUrl}}/v2/orders\"'),\n    version = 42\nWHERE id = 'rq_51' AND version = 41;          -- 1 row\nUPDATE workspaces SET last_seq = last_seq + 1\nWHERE id = 'w_9' RETURNING last_seq;          -- 1088\nINSERT INTO changes VALUES ('w_9', 1088, 'rq_51',\n  'u_asha', '{\"set\":{\"url\":\"...\"}}', 42, now());\nCOMMIT;" }],
          },
          {
            title: 'Acknowledge to Asha',
            caption: 'Asha’s app gets the sequence number and the new version, and removes the entry from its outbox. The pencil entry is now ink.',
            focus: ['sync', 'asha'],
            activeEdges: ['y-a-s'],
            packets: [{ path: ['sync', 'asha'], label: 'accepted 1088', tone: 'response' }],
            nodeState: { asha: { tone: 'ok', badge: 'synced' } },
            inspect: [{ label: 'HTTP response', content: '200 OK\n{ "accepted": [ { "client_change_id": "cc_77a1",\n    "seq": 1088, "version": 42 } ] }' }],
          },
          {
            title: 'Announce the change',
            caption: 'After the commit, the sync service tells the push service that workspace `w_9` now has changes up to 1088.',
            focus: ['sync', 'push'],
            activeEdges: ['y-s-p'],
            packets: [{ path: ['sync', 'push'], label: 'w_9 @ 1088', tone: 'event' }],
          },
          {
            title: 'Nudge Rohan',
            caption: 'The push service sends a tiny message over Rohan’s WebSocket. It carries no data, only "there’s something newer than what you have".',
            focus: ['push', 'rohan'],
            activeEdges: ['y-p-b'],
            packets: [{ path: ['push', 'rohan'], label: 'changed: 1088', tone: 'event' }],
            inspect: [{ label: 'WebSocket message', content: '{ "type": "workspace_changed", "workspace_id": "w_9",\n  "latest_seq": 1088 }' }],
          },
          {
            title: 'Rohan pulls what he’s missing',
            caption: 'Rohan’s app last applied seq 1085, so it asks for everything after that and gets three changes, including Asha’s.',
            focus: ['rohan', 'sync'],
            activeEdges: ['y-b-s'],
            packets: [
              { path: ['rohan', 'sync'], label: 'since=1085' },
              { path: ['sync', 'rohan'], label: '3 changes', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Pull', content: 'GET /v1/workspaces/w_9/changes?since=1085\n\n200 OK\n{ "changes": [\n  { "seq": 1086, "item_id": "fd_3", "op": {...} },\n  { "seq": 1087, "item_id": "rq_60", "op": {...} },\n  { "seq": 1088, "item_id": "rq_51", "version": 42,\n    "op": { "set": { "url": "{{baseUrl}}/v2/orders" } } } ] }' }],
          },
          {
            title: 'Rohan’s app applies them',
            caption: 'Rohan’s app applies the changes in sequence order to its local copy and records 1088 as its place in the log. If the push hint had been lost, his next periodic pull would have caught up anyway.',
            focus: ['rohan'],
            nodeState: { rohan: { tone: 'ok', badge: 'at seq 1088', note: 'sees the new URL' } },
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why does the push service send only "something changed" instead of the change itself?',
      answer: 'Because then the push channel doesn’t have to be reliable. If a hint is lost, delayed or duplicated, nothing breaks: the client always pulls "everything after the last seq I applied" from the change log, which is naturally idempotent and ordered. Pushing full changes would force the push service to guarantee delivery and ordering per client, which is much harder (see [Delivery Guarantees and Idempotency](lesson:delivery-guarantees-and-idempotency)).',
    },
    {
      kind: 'text',
      text: '**The log is the truth. A push only says "go and look".**',
    },
    { kind: 'heading', text: 'When two people edit the same request' },
    {
      kind: 'text',
      text: 'Suppose Rohan had been offline instead, and had also edited `rq_51` from version 41. When his change arrives, `UPDATE … WHERE version = 41` matches no rows: Asha already made it 42. Two pencil entries, one line in the register.\n\nThe sync service reads the log since version 41 to see which fields changed. If Rohan touched a different field, say a header, his change is **rebased** onto version 42 (reapplied as if he had started from it) and accepted. If both edited the same field, it’s a real conflict, and the strategy depends on the data.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two edits from version 41',
        width: 800,
        height: 330,
        nodes: [cfRohan, cfAsha, sSync, sDb, sPush],
        edges: [
          { id: 'c-r-s', from: 'rohan', to: 'sync' },
          { id: 'c-s-db', from: 'sync', to: 'wsdb' },
          { id: 'c-s-p', from: 'sync', to: 'push' },
          { id: 'c-p-a', from: 'push', to: 'asha' },
          { id: 'c-a-s', from: 'asha', to: 'sync' },
        ],
        steps: [
          {
            title: 'Rohan edits offline',
            caption: 'On the train, Rohan adds an `Accept` header to "List orders". His copy is at version 41, the same version Asha started from before she changed the URL.',
            focus: ['rohan'],
            nodeState: { rohan: { badge: '1 in outbox' } },
            inspect: [{ label: 'Outbox entry', content: '{ "client_change_id": "cc_19b4",\n  "item_id": "rq_51",\n  "base_version": 41,\n  "op": { "set": { "headers.Accept": "application/json" } } }' }],
          },
          {
            title: 'He pushes his outbox',
            caption: 'Back in network range, Rohan’s app sends its outbox to the sync service, exactly as Asha’s did.',
            focus: ['rohan', 'sync'],
            activeEdges: ['c-r-s'],
            packets: [{ path: ['rohan', 'sync'], label: 'POST /changes' }],
          },
          {
            title: 'The version check fails',
            caption: 'The sync service tries the usual update, but only if the item is still at version 41. Asha’s change already made it 42, so no row matches.',
            focus: ['sync', 'wsdb'],
            activeEdges: ['c-s-db'],
            packets: [
              { path: ['sync', 'wsdb'], label: 'UPDATE … v41' },
              { path: ['wsdb', 'sync'], label: '0 rows', tone: 'data', delay: 1 },
            ],
            nodeState: { wsdb: { tone: 'warn', badge: 'rq_51 is v42' } },
            inspect: [{ label: 'SQL', content: "UPDATE items\nSET spec = jsonb_set(spec, '{headers,Accept}',\n                 '\"application/json\"'),\n    version = 42\nWHERE id = 'rq_51' AND version = 41;    -- 0 rows" }],
          },
          {
            title: 'What changed since 41?',
            caption: 'The sync service reads the change log for this item after version 41. One change: Asha’s new URL.',
            focus: ['sync', 'wsdb'],
            activeEdges: ['c-s-db'],
            packets: [
              { path: ['sync', 'wsdb'], label: 'changes since v41' },
              { path: ['wsdb', 'sync'], label: 'url changed', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: "SELECT seq, author_id, op FROM changes\nWHERE workspace_id = 'w_9' AND item_id = 'rq_51'\n  AND item_version > 41;\n\n1088 | u_asha | {\"set\":{\"url\":\"{{baseUrl}}/v2/orders\"}}" }],
          },
          {
            title: 'Different fields: rebase and commit',
            caption: 'Asha changed the URL and Rohan changed a header, so the edits don’t overlap. The sync service reapplies Rohan’s change on top of version 42 and commits it as version 43, seq 1089.',
            focus: ['sync', 'wsdb'],
            activeEdges: ['c-s-db'],
            packets: [{ path: ['sync', 'wsdb'], label: 'transaction', tone: 'data' }],
            nodeState: { sync: { tone: 'busy', badge: 'rebased' }, wsdb: { tone: 'ok', badge: 'v43, seq 1089' } },
            inspect: [{ label: 'Rebase', content: 'Asha (seq 1088):  url\nRohan (base 41):  headers.Accept\noverlap:          none → rebase onto version 42\n\nUPDATE items ... version = 43\nWHERE id = \'rq_51\' AND version = 42;     -- 1 row\nINSERT INTO changes ... (\'w_9\', 1089, ...);' }],
          },
          {
            title: 'Rohan’s change is accepted',
            caption: 'Rohan’s app gets seq 1089 and version 43, and clears its outbox. His pencil entry is now ink, even though he started from an older version.',
            focus: ['sync', 'rohan'],
            activeEdges: ['c-r-s'],
            packets: [{ path: ['sync', 'rohan'], label: 'accepted 1089', tone: 'response' }],
            nodeState: { rohan: { tone: 'ok', badge: 'synced' } },
            inspect: [{ label: 'HTTP response', content: '200 OK\n{ "accepted": [ { "client_change_id": "cc_19b4",\n    "seq": 1089, "version": 43 } ] }' }],
          },
          {
            title: 'Asha gets a nudge',
            caption: 'After the commit, the push service tells Asha’s app that workspace `w_9` has changes up to 1089.',
            focus: ['sync', 'push', 'asha'],
            activeEdges: ['c-s-p', 'c-p-a'],
            packets: [{ path: ['sync', 'push', 'asha'], label: 'changed: 1089', tone: 'event' }],
          },
          {
            title: 'Both apps catch up',
            caption: 'Each app pulls what it’s missing. Rohan gets Asha’s URL, and Asha gets Rohan’s header, so both show version 43 with both edits. Had both changed the URL, the later write would win, and the overwritten value would stay in history.',
            focus: ['rohan', 'asha', 'sync'],
            activeEdges: ['c-r-s', 'c-a-s'],
            packets: [
              { path: ['rohan', 'sync'], label: 'since=1085' },
              { path: ['asha', 'sync'], label: 'since=1088' },
              { path: ['sync', 'rohan'], label: '4 changes', tone: 'response', delay: 1 },
              { path: ['sync', 'asha'], label: '1 change', tone: 'response', delay: 1 },
            ],
            nodeState: { rohan: { tone: 'ok', badge: 'at seq 1089' }, asha: { tone: 'ok', badge: 'at seq 1089' } },
          },
        ],
      },
    },
    {
      kind: 'table',
      columns: ['Data', 'Conflict strategy'],
      rows: [
        ['Single values (URL, method, one header)', 'Last writer wins in server order, per field. The overwritten value stays in history and the author is told, so it can be restored.'],
        ['Tree structure (move, rename, reorder)', 'Apply operations in server order. A move into a folder that was deleted meanwhile restores the folder or moves the item to the collection root.'],
        ['Long text (scripts, bodies, docs)', 'Merge instead of overwrite. For occasional edits, use a three-way merge, as git does: compare both versions with their common ancestor and keep both sets of changes. For live co-editing, use a CRDT (see [Real-Time Collaboration: OT and CRDTs](lesson:real-time-collaboration-crdts)).'],
        ['Edit vs delete', 'Deletes are tombstones (`deleted_at`), so they sync like edits. An edit to a deleted item restores it, or asks the user.'],
      ],
    },
    {
      kind: 'text',
      text: '**Different fields merge quietly. The same field needs a rule that fits the data.**',
    },

    { kind: 'heading', text: 'Key flow: a scheduled monitor run' },
    {
      kind: 'text',
      text: 'Every laptop on Asha’s team can be closed, and the orders API still needs checking. So the team places a standing order: monitor `mon_12` runs the "Orders API smoke test" collection every 15 minutes from `eu-west`, and alerts the team if anything fails.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One monitor run',
        width: 800,
        height: 380,
        nodes: [mScheduler, mQueue, mDb, mRunner, mVault, mTarget, mResults, alerts],
        edges: [
          { id: 'm-s-db', from: 'scheduler', to: 'wsdb' },
          { id: 'm-s-q', from: 'scheduler', to: 'runQueue' },
          { id: 'm-q-r', from: 'runQueue', to: 'runners' },
          { id: 'm-r-db', from: 'runners', to: 'wsdb' },
          { id: 'm-r-v', from: 'runners', to: 'vault' },
          { id: 'm-r-t', from: 'runners', to: 'target' },
          { id: 'm-r-res', from: 'runners', to: 'results' },
          { id: 'm-r-a', from: 'runners', to: 'alerts' },
        ],
        steps: [
          {
            title: 'Claim the due monitors',
            caption: 'In one transaction, the scheduler picks monitors whose time has come and moves their next run forward. `FOR UPDATE` locks the picked rows until the commit. `SKIP LOCKED` makes another scheduler skip rows that are already locked instead of waiting. So several schedulers can run side by side without claiming the same monitor twice.',
            focus: ['scheduler', 'wsdb'],
            activeEdges: ['m-s-db'],
            packets: [
              { path: ['scheduler', 'wsdb'], label: 'claim due' },
              { path: ['wsdb', 'scheduler'], label: 'mon_12', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: "BEGIN;\nSELECT id, collection_id, regions FROM monitors\nWHERE next_run_at <= now()\nORDER BY next_run_at\nLIMIT 100\nFOR UPDATE SKIP LOCKED;          -- mon_12, ...\nUPDATE monitors\nSET next_run_at = next_run_at + interval '15 minutes'\nWHERE id = 'mon_12';\nCOMMIT;" }],
          },
          {
            title: 'Enqueue a job per region',
            caption: 'One job per region goes on the queue. Its id combines the monitor, the scheduled time and the region. A duplicate from a retry or redelivery has the same id, so it’s spotted and dropped.',
            focus: ['scheduler', 'runQueue'],
            activeEdges: ['m-s-q'],
            packets: [{ path: ['scheduler', 'runQueue'], label: 'run job', tone: 'event' }],
            inspect: [{ label: 'Job', content: '{ "job_id": "mon_12:2026-11-29T10:15Z:eu-west",\n  "monitor_id": "mon_12", "collection_id": "col_4",\n  "collection_version": 1088,\n  "environment_id": "env_prod", "region": "eu-west" }' }],
          },
          {
            title: 'A runner in eu-west takes it',
            caption: 'Runners in each region pull only jobs for their region. If a runner dies mid-run, it never acknowledges the job, so the job becomes visible again after a timeout and another runner retries it ([acknowledgements](lesson:message-queues)).',
            focus: ['runQueue', 'runners'],
            activeEdges: ['m-q-r'],
            packets: [{ path: ['runQueue', 'runners'], label: 'job' }],
            nodeState: { runners: { tone: 'busy', badge: 'running' } },
          },
          {
            title: 'Load the collection',
            caption: 'The runner loads the collection exactly as it was at the version recorded in the job. If Rohan edits it mid-run, this run still tests what was scheduled.',
            focus: ['runners', 'wsdb'],
            activeEdges: ['m-r-db'],
            packets: [{ path: ['wsdb', 'runners'], label: '5 requests', tone: 'data' }],
          },
          {
            title: 'Fetch secrets for this job',
            caption: 'The environment marks `token` as a secret stored in the vault. The runner gets it with a short-lived lease for this job only. It holds the value in memory and never writes it to logs or results.',
            focus: ['runners', 'vault'],
            activeEdges: ['m-r-v'],
            packets: [
              { path: ['runners', 'vault'], label: 'read token' },
              { path: ['vault', 'runners'], label: 'lease 5 min', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Vault access', content: 'principal: runner eu-west, job mon_12:...:eu-west\nread:      ws/w_9/env_prod/token\nlease:     5 minutes, then revoked\naudit log: recorded (value never logged)' }],
          },
          {
            title: 'Send the requests',
            caption: 'The runner sends the five requests in order. They pass the same destination checks and outbound rate limits as the proxy.',
            focus: ['runners', 'target'],
            activeEdges: ['m-r-t'],
            packets: [
              { path: ['runners', 'target'], label: '5 requests' },
              { path: ['target', 'runners'], label: '5 responses', tone: 'response', delay: 1 },
            ],
            nodeState: { runners: { tone: 'busy', badge: 'running' } },
            inspect: [{ label: 'Run log', content: '1 GET  /v1/orders?status=open     200   182 ms\n2 POST /v1/orders                 201   240 ms\n3 GET  /v1/orders/9921            200    97 ms\n4 PATCH /v1/orders/9921           200   131 ms\n5 GET  /v1/orders/9921/invoice    200  2410 ms' }],
          },
          {
            title: 'Evaluate the tests',
            caption: 'Each request’s test script runs in a sandbox. The invoice endpoint answered, but it took 2.4 seconds against a 1-second budget, so one assertion fails.',
            focus: ['runners'],
            nodeState: { runners: { tone: 'warn', badge: '7/8 passed' } },
            inspect: [{ label: 'Test results', content: 'pass  list returns 200\npass  create returns 201 with an id\n...\nFAIL  invoice responds within 1000 ms (took 2410 ms)' }],
          },
          {
            title: 'Record the results',
            caption: 'The runner writes a result row with timings and assertion outcomes. Request and response bodies aren’t stored by default, and secrets never are.',
            focus: ['runners', 'results'],
            activeEdges: ['m-r-res'],
            packets: [{ path: ['runners', 'results'], label: 'run result', tone: 'data' }],
            inspect: [{ label: 'Result row', content: '{ "job_id": "mon_12:2026-11-29T10:15Z:eu-west",\n  "status": "failed", "passed": 7, "failed": 1,\n  "duration_ms": 3060,\n  "failures": ["invoice responds within 1000 ms"] }' }],
          },
          {
            title: 'Alert the team',
            caption: 'The parcel bounced, so someone gets a call. The previous run passed and this one failed, so the state changed and an alert goes out. Alerting on changes, not on every failed run, keeps a flapping API from flooding the channel.',
            focus: ['runners', 'alerts'],
            activeEdges: ['m-r-a'],
            packets: [{ path: ['runners', 'alerts'], label: 'monitor failing', tone: 'error' }],
            nodeState: { alerts: { tone: 'error', badge: 'sent' } },
            inspect: [{ label: 'Alert', content: 'Orders API smoke test is FAILING (eu-west)\n1 of 8 tests failed: invoice responds within 1000 ms\nRun: 10:15 UTC, previous run passed' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'A queue pattern PostgreSQL documents',
      text: 'The [PostgreSQL documentation](https://www.postgresql.org/docs/current/sql-select.html) warns that `SKIP LOCKED` is not suitable for general-purpose work, because it gives an inconsistent view of the data. But it says it "can be used to avoid lock contention with multiple consumers accessing a queue-like table", which is what the monitors table is.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Avoid the quarter-hour stampede',
      text: 'If every 15-minute monitor ran at :00, :15, :30 and :45, all 200,000 would fire in the same second, then sit idle for minutes. So give each monitor a fixed random offset within its interval when it’s created. Runs spread evenly, and the queue sees a steady ~220 runs per second.',
    },
    {
      kind: 'text',
      text: '**Claim each slot once, run it once, and call only when the result changes.**',
    },

    { kind: 'heading', text: 'Key flow: a mock server' },
    {
      kind: 'text',
      text: 'Neha is building the order page, but the backend team hasn’t finished `GET /orders/{id}`. Rather than wait, she points her app at a mock URL. The mock server matches each request to a saved request and replies with one of its saved examples.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Answering from saved examples',
        width: 800,
        height: 290,
        nodes: [caller, mockServer, routeCache, mockDb],
        edges: [
          { id: 'k-c-m', from: 'caller', to: 'mock' },
          { id: 'k-m-c', from: 'mock', to: 'routeCache' },
          { id: 'k-m-db', from: 'mock', to: 'wsdb' },
          { id: 'k-db-c', from: 'wsdb', to: 'routeCache', dashed: true },
        ],
        steps: [
          {
            title: 'A request arrives',
            caption: 'The hostname names the mock (`m-7f3a`), which belongs to the "Orders API" collection. One shared service answers for every mock.',
            focus: ['caller', 'mock'],
            activeEdges: ['k-c-m'],
            packets: [{ path: ['caller', 'mock'], label: 'GET /orders/42' }],
            inspect: [{ label: 'HTTP request', content: 'GET /orders/42 HTTP/1.1\nHost: m-7f3a.mock.apiclient.example\nx-mock-example: not-found' }],
          },
          {
            title: 'Look up the routes',
            caption: 'The mock’s routes were compiled from the collection into a lookup table and cached in memory, so most requests never touch the database.',
            focus: ['mock', 'routeCache'],
            activeEdges: ['k-m-c'],
            packets: [
              { path: ['mock', 'routeCache'], label: 'routes m-7f3a' },
              { path: ['routeCache', 'mock'], label: 'hit', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Compiled routes', content: 'GET  /orders          -> rq_51  [ok-200]\nGET  /orders/{id}     -> rq_60  [ok-200, not-found-404]\nPOST /orders          -> rq_61  [created-201, invalid-422]' }],
          },
          {
            title: 'Match and pick an example',
            caption: 'Method and path match `GET /orders/{id}`. The caller asked for a specific example by name in a header. Without that header, the first example would be used.',
            focus: ['mock'],
            nodeState: { mock: { tone: 'busy', badge: 'not-found-404' } },
          },
          {
            title: 'Return the saved example',
            caption: 'The mock replies with the example’s status, headers and body exactly as saved. It can wait a configured delay first, to imitate a slow backend.',
            focus: ['mock', 'caller'],
            activeEdges: ['k-c-m'],
            packets: [{ path: ['mock', 'caller'], label: '404 example', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 404 Not Found\nContent-Type: application/json\n\n{ "error": "order_not_found", "id": 42 }' }],
          },
          {
            title: 'An edit evicts the routes',
            caption: 'Later, a teammate edits the not-found example. The change log entry for that edit evicts this mock’s compiled routes, so a stale example can’t be served. See [Cache Invalidation and Eviction](lesson:cache-invalidation-and-eviction).',
            focus: ['wsdb', 'routeCache'],
            activeEdges: ['k-db-c'],
            packets: [{ path: ['wsdb', 'routeCache'], label: 'evict m-7f3a', tone: 'event' }],
            nodeState: { routeCache: { badge: 'm-7f3a evicted' } },
          },
          {
            title: 'The next request misses',
            caption: 'Neha’s app sends `GET /orders/42` again. This time the route cache has nothing for `m-7f3a`.',
            focus: ['mock', 'routeCache'],
            activeEdges: ['k-m-c'],
            packets: [
              { path: ['mock', 'routeCache'], label: 'routes m-7f3a' },
              { path: ['routeCache', 'mock'], label: 'miss', tone: 'data', delay: 1 },
            ],
            nodeState: { routeCache: { tone: 'warn', badge: 'miss' } },
          },
          {
            title: 'Rebuild from the database',
            caption: 'The mock loads the collection’s requests and saved examples from the database, the edit included, and compiles them into a lookup table again.',
            focus: ['mock', 'wsdb'],
            activeEdges: ['k-m-db'],
            packets: [
              { path: ['mock', 'wsdb'], label: 'load m-7f3a' },
              { path: ['wsdb', 'mock'], label: 'examples', tone: 'data', delay: 1 },
            ],
            nodeState: { mock: { tone: 'busy', badge: 'compiling' } },
          },
          {
            title: 'Cache it, then answer',
            caption: 'The mock stores the new table in the cache and answers with the edited example. Only this one request paid for the rebuild. The ones after it are memory lookups again.',
            focus: ['mock', 'routeCache', 'caller'],
            activeEdges: ['k-m-c', 'k-c-m'],
            packets: [
              { path: ['mock', 'routeCache'], label: 'SET routes', tone: 'data' },
              { path: ['mock', 'caller'], label: '404 (edited)', tone: 'response' },
            ],
            nodeState: { routeCache: { tone: 'ok', badge: 'rebuilt' } },
          },
        ],
      },
    },

    { kind: 'heading', text: 'Deep dive: secrets' },
    {
      kind: 'text',
      text: 'Asha’s production token can read every order her company has. Treat it like the keys in the counter’s locked drawer: they stay put unless there’s a clear reason to move them.',
    },
    {
      kind: 'list',
      items: [
        '**Local by default.** A variable marked secret syncs only its name. Each device stores its own value, encrypted at rest with a key held by the operating system’s keychain.',
        '**Opt in for cloud runs.** Only values that monitors need go to the vault, with envelope encryption: each value is encrypted with a data key, itself encrypted by a master key in a key management service. Runners get short-lived, per-job access, and every access is audited.',
        '**Never log.** The proxy and runners don’t log request headers or bodies. Results and history replace known secret values with their variable names, and always redact headers such as `Authorization` and `Cookie`.',
        '**Redact in shared views.** Shared collections, exported files and screenshots show `{{token}}`, never the value.',
        '**Warn about leaks.** If someone types a value that looks like a credential into a *shared* field, suggest making it a secret before it syncs.',
        '**Be honest about the proxy.** Web-app requests pass through our proxy with real credentials inside. That’s the price of a browser-based client. Desktop users who prefer otherwise can send directly.',
      ],
    },
    {
      kind: 'text',
      text: '**A secret’s name can travel. Its value stays in the drawer.**',
    },

    { kind: 'heading', text: 'Deep dive: sandboxing user scripts' },
    {
      kind: 'text',
      text: 'Rohan clicks Send in a shared collection, and a test script he didn’t write runs on his laptop. Could it read his SSH keys? It mustn’t. Scripts are arbitrary JavaScript, often written by *other* users.\n\nOn the desktop, they run in an isolated JavaScript context with no file system, no operating-system APIs and no access to the app’s data. It exposes only `request`, `response`, assertion helpers and a send function that goes through the app’s normal sender.',
    },
    {
      kind: 'text',
      text: 'In the cloud, each run’s scripts execute in a fresh isolate or microVM, as in the [deployment platform](lesson:design-deployment-platform). An isolate is a small sandbox with its own memory inside a JavaScript engine. Each run gets a CPU time limit (so `while (true) {}` is stopped), a memory limit, no network except that send function, and nothing from any other tenant.\n\nAs in [AI Agents and Tool Execution](lesson:ai-agents-and-tool-execution): **untrusted code gets the smallest possible set of capabilities.**',
    },

    { kind: 'heading', text: 'Deep dive: not becoming an attack tool' },
    {
      kind: 'text',
      text: 'The proxy and runners send requests anywhere, for anyone with an account. Without limits, they’d be a free, anonymous source of attack traffic, and a doorway into our own network: a counter that delivers a stranger’s parcel to the courier’s own back office. That second attack is server-side request forgery (SSRF).',
    },
    {
      kind: 'table',
      columns: ['Threat', 'Control'],
      rows: [
        ['Reaching our internal network', 'Resolve DNS, then reject private and special ranges. They’re written in CIDR notation: `10.0.0.0/8` means every address starting with `10.`. Block `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `127.0.0.0/8` and `169.254.0.0/16`, which includes the metadata address `169.254.169.254`. Block the IPv6 equivalents too, such as `::1`, `fc00::/7` and `fe80::/10`. Then connect to the checked IP, and re-check every redirect.'],
        ['DNS rebinding', 'An attacker’s DNS server answers `203.0.113.40` (public) when the proxy checks the name, then `10.0.0.5` a second later when the proxy connects. Never resolve twice: the address you checked is the address you connect to.'],
        ['Flooding a third party', 'Token-bucket limits per account *and* per destination host, plus a global cap per destination (see [Rate Limiting](lesson:rate-limiting)). Minimum monitor intervals per plan.'],
        ['Load testing someone else’s site', 'High-volume runs require proving control of the domain, for example with a DNS TXT record.'],
        ['Resource abuse', 'Timeouts, maximum request and response sizes, a cap on redirects.'],
        ['Accountability', 'An identifying `User-Agent`, published egress IP ranges so API owners can allow or block us, and an abuse contact.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'What OWASP recommends',
      text: 'The OWASP [SSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) gives the same core advice: check the resolved IP, connect only to that IP, and block loopback, private ranges and `169.254.169.254`. It goes further in two ways: prefer allow-lists to deny-lists, and turn off redirect following.',
    },
    {
      kind: 'text',
      text: 'The flooding row rests on token buckets. The playground starts with one that refills 5 tokens a second and holds 5. Press **Burst ×10** and watch the bucket run dry: the rest get 429. Then switch to the fixed window, burst late in one window and again just after the counter resets, and try to get 1.8× the limit through within one second.',
    },
    { kind: 'lab', lab: 'rate-limiter' },
    {
      kind: 'text',
      text: '**Traffic sent for strangers must be checked: where to, how much, and for whom.**',
    },

    { kind: 'heading', text: 'Deep dive: large responses and search' },
    {
      kind: 'text',
      text: '**Large responses.** A 200 MB JSON export freezes the app if it parses and highlights the body on the main thread. Instead, stream bodies to disk and show the first part immediately. Pretty-print and highlight in a background worker, only below a size threshold. Render long bodies with a virtualized view that draws only the visible lines. The proxy streams too, with a hard size cap. History and monitor results keep a truncated preview.',
    },
    {
      kind: 'text',
      text: '**Search across workspaces.** Search reads from an inverted index (see [Search and Inverted Indexes](lesson:search-and-inverted-indexes)), kept up to date by consuming the change log. It holds item names, URLs, descriptions and docs, never secret values. Each document carries its `workspace_id`, and every query is filtered to the user’s workspaces. The index is [eventually consistent](lesson:consistency-models): an edit may take a second or two to become searchable, which is fine for search but not for the collection itself.',
    },

    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'table',
      columns: ['Bottleneck', 'Symptom', 'Optimization'],
      rows: [
        ['Monitor schedule alignment', 'Spikes at :00, :15, :30, :45.', 'Random fixed offsets per monitor; the queue absorbs the rest.'],
        ['Very busy workspaces', 'Contention on `last_seq` for one workspace.', 'Batch changes per request; shard by workspace id so busy workspaces don’t share a database.'],
        ['Reconnect storms', 'After an outage, every client pulls at once.', 'Jittered reconnects ([backoff with jitter](lesson:timeouts-retries-and-backoff)); pulls are cheap range scans on `(workspace_id, seq)`.'],
        ['Long offline periods', 'A client thousands of changes behind.', 'Past a threshold, send a fresh snapshot of the workspace instead of replaying the log.'],
        ['Large responses', 'Frozen UI, memory spikes.', 'Streaming, size caps, worker-based formatting, virtualized rendering.'],
        ['Proxy egress', 'Bandwidth and abuse from web-app sends.', 'Per-account limits, response caps; encourage the desktop app for heavy use.'],
      ],
    },

    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'We chose', 'Alternative', 'What it costs'],
      rows: [
        ['Sending from the web app', 'Cloud proxy, plus a local agent for private APIs', 'Ask API owners to enable CORS', 'Works with any public API, but credentials pass through our servers and we take on abuse prevention.'],
        ['Data ownership', 'Offline-first local copy with a change log', 'Server-only, online editing', 'Instant and works offline, but needs conflict handling and outbox logic on every client.'],
        ['Conflict resolution', 'Per-field last-writer-wins, merges for long text', 'CRDTs everywhere', 'Simple and predictable for structured fields; CRDTs only where concurrent text editing matters.'],
        ['Secrets', 'Local by default, vault on opt-in', 'Sync all values encrypted', 'Smallest exposure, but each teammate must enter secrets on each device.'],
        ['Push channel', 'Hints only; clients pull', 'Push full changes', 'Push can be lossy and simple; costs one extra round trip per update.'],
        ['Monitor results', 'Assertions and timings only', 'Store full responses', 'Small and safe to keep; debugging a failure may need a re-run with capture enabled.'],
      ],
    },
    {
      kind: 'think',
      question: 'The queue redelivers a monitor job because a runner was slow to acknowledge it. Two runners now execute the same run. What prevents a double alert?',
      answer: 'The job id is deterministic: monitor + scheduled time + region. The results store has a unique key on it, so the second runner’s insert fails (or becomes an upsert of the same row), and alerts come from the stored state change, not from the runner. The target may still get the five requests twice, so monitor collections should be safe to repeat (see [Message Queues](lesson:message-queues)).',
    },
  ],
  takeaways: [
    'Browsers stop a page from reading cross-origin responses unless the server allows it with CORS, so the web app needs a server-side proxy (and a local agent for private APIs). A desktop app sends directly.',
    'Model collections as a tree with fractional sort keys, and record every change in a per-workspace, numbered change log that drives sync, history and search.',
    'Clients are offline-first: write edits locally in pencil, push an outbox, pull "everything after seq N". Push messages are only hints.',
    'Keep secret values on the device by default, put only opted-in values in a vault with short-lived access, and redact them everywhere.',
    'Monitors are a scheduler, a queue and regional runners, with deterministic job ids and random offsets.',
    'Anything that sends traffic for users needs SSRF protection, per-destination rate limits and sandboxed scripts, or it becomes an attack tool.',
  ],
  references: [
    {
      title: 'Cross-Origin Resource Sharing (CORS)',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS',
      source: 'MDN Web Docs',
      note: 'Simple requests, preflights and every Access-Control header, with examples. Beginner to intermediate.',
    },
    {
      title: 'About the Postman Agent',
      url: 'https://learning.postman.com/docs/getting-started/basics/about-postman-agent/',
      source: 'Postman',
      note: 'How a real API client works around CORS with desktop and cloud agents. Beginner.',
    },
    {
      title: 'Server-Side Request Forgery Prevention Cheat Sheet',
      url: 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html',
      source: 'OWASP',
      note: 'The standard checklist for any service that fetches URLs on users’ behalf. Intermediate.',
    },
    {
      title: 'SELECT',
      url: 'https://www.postgresql.org/docs/current/sql-select.html',
      source: 'PostgreSQL documentation',
      note: 'FOR UPDATE, NOWAIT and SKIP LOCKED, the building blocks of a database-backed job queue. Intermediate.',
    },
  ],
  explainIt:
    'The desktop app sends requests directly. A web page can’t read cross-origin responses unless the target allows it with CORS. So the web app sends through a server-side proxy that blocks private addresses and rate-limits per account and destination, plus an optional local agent for localhost APIs.\n\nCollections are a tree stored locally on each client. Edits go into an outbox and are pushed to a sync service that checks versions, assigns a per-workspace sequence number, and appends to a change log. A push service sends teammates a small hint, and they pull every change after their last sequence number. Simple fields use per-field last-writer-wins, and long text is merged. Secrets stay on the device unless a monitor needs them. Then they live in a vault, and runners get short-lived per-job access. Monitors are a scheduler using `SKIP LOCKED`, a queue with deterministic job ids, and regional runners with sandboxed scripts.',
});
