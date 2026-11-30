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
  info: 'A native application. It sends HTTP requests from its own networking code, outside any browser, so the browser’s same-origin rules do not apply to it.',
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
  info: 'Our server-side sender. Servers are not subject to CORS, so it can call any public API on the web app’s behalf, after checking that the destination is allowed.',
};
const targetApi: DiagramNode = {
  id: 'target',
  label: 'Target API',
  sublabel: 'public API',
  kind: 'internet',
  x: 690,
  y: 155,
  w: 140,
  info: 'The API the user is testing, for example `https://api.partner.example`. We do not control it and cannot ask it to change its headers for us.',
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
  info: 'An API running on the developer’s own laptop or private network. A cloud proxy cannot reach it, and must not be able to.',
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
  info: 'Buffers collection runs so a burst of due monitors does not overload the runners. See [Message Queues](lesson:message-queues).',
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
  info: 'An isolated JavaScript context for pre-request and test scripts. It has no file system or operating-system access and only a small, controlled API.',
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
  info: 'Asha’s desktop app. Edits are applied to the local copy at once and queued in an outbox until they are acknowledged by the server.',
};
const ben: DiagramNode = {
  id: 'ben',
  label: 'Ben’s app',
  sublabel: 'same workspace',
  kind: 'monitor',
  x: 90,
  y: 250,
  w: 150,
  info: 'Ben’s app, open on the same workspace. It remembers the last change sequence number it has applied.',
};
const sSync: DiagramNode = { ...sync, x: 340, y: 170 };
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
  info: 'A frontend under development that calls the mock instead of a backend that does not exist yet.',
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
      text: 'In this project we design an API client platform: a tool developers use to build and send HTTP requests. They also use it to organize requests into collections, share them with a team, run them as automated tests, mock APIs that do not exist yet, and monitor production APIs on a schedule. It is a design *in the style of* Postman-like tools, not a description of any product’s internals.\n\nThree things make it interesting. Requests must be sent from somewhere, and browsers restrict where a web page may send them. Teams edit shared collections, often offline. And the platform holds credentials to other people’s APIs and can send traffic anywhere, so it must protect secrets and must not become an attack tool.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'How this lesson is organized',
      text: 'We follow [A Framework for Any Design](lesson:system-design-framework). Because "where requests are sent from" shapes everything else, we look at it right after the data model, before building the full architecture.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Collection', meaning: 'A tree of saved requests grouped into folders, usually one per API or project.' },
        { term: 'Environment and variables', meaning: 'A named set of values (`baseUrl`, `token`) substituted into requests written as `{{baseUrl}}/orders`. Switching from "staging" to "production" switches every request at once.' },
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
        ['Environments and variables', 'Substitute `{{variables}}`; mark some as secret.'],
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
        ['Responsiveness', 'Editing is instant (local); a sent request adds no noticeable overhead beyond the network.'],
        ['Offline', 'The desktop app keeps working with no connection and syncs later.'],
        ['Secret safety', 'Secret values are never logged, never shown in shared views, and not synced unless the user opts in.'],
        ['Abuse resistance', 'The platform cannot be used to attack third parties or reach our own internal network.'],
        ['Monitor reliability', 'Scheduled runs happen on time, exactly once per schedule slot as far as the user can tell.'],
      ],
    },

    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'code',
      language: 'text',
      caption: 'All figures are assumptions for this exercise.',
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
      kind: 'list',
      items: [
        '**Most traffic never reaches us.** Desktop users send requests straight to the target, which keeps our costs and our liability low.',
        '**Monitors are the steady load.** About 1,100 outbound requests per second around the clock, from our IP addresses, which is why outbound abuse controls matter.',
        '**Data is small.** A few terabytes fit comfortably in a sharded relational database. The hard parts are correctness (sync, conflicts) and safety, not volume.',
      ],
    },

    { kind: 'heading', text: 'Data model' },
    {
      kind: 'text',
      text: 'Collections, folders and requests form one tree, stored as rows with a `parent_id`. Siblings are ordered by a `sort_key`, a fractional index as in the [collaborative workspace](lesson:design-collaborative-workspace). Dragging "Create order" between keys `a0` and `a1` gives it a key such as `a0V`. So a move rewrites one row, and no siblings are renumbered. Deleted items stay as **tombstones**: the row keeps a `deleted_at` time, so the deletion syncs to other devices like any other change.\n\nEvery change also goes into an append-only **change log** numbered per workspace (`seq`). The log drives sync ("send me everything after 1085"), history and search indexing, in the spirit of [Event Sourcing and CQRS](lesson:event-sourcing-and-cqrs).',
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

    { kind: 'heading', text: 'Where requests are actually sent from' },
    {
      kind: 'text',
      text: 'This is the first real design decision, and it comes from a browser rule. Under the **same-origin policy**, JavaScript on a page from one origin cannot read responses from another origin unless that server opts in with CORS headers. For requests that are not "simple" (for example, ones with an `Authorization` header or a JSON body), the browser first sends a **preflight** `OPTIONS` request to ask permission, and only sends the real request if the server agrees.\n\nCORS protects *users*: it stops a malicious page from using your browser, with your cookies and your network access, to read data from other sites. It does not protect servers from anyone else, since `curl`, servers and native apps simply ignore it. That is exactly why a desktop API client can call any API, and a web-based one cannot.',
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
            caption: 'In the desktop app, the request is sent by native networking code. No browser is involved, so there is no same-origin policy and no CORS. The request goes straight to the target.',
            focus: ['desktop', 'target'],
            activeEdges: ['c-d-t'],
            packets: [{ path: ['desktop', 'target'], label: 'GET /v1/orders' }],
            inspect: [{ label: 'HTTP request', content: 'GET /v1/orders?status=open HTTP/1.1\nHost: api.partner.example\nAuthorization: Bearer sk_live_51H...\nAccept: application/json' }],
          },
          {
            title: 'The response comes straight back',
            caption: 'The target answers, and the app shows status, headers, body and timing. No `Access-Control-*` headers are needed, and our servers never saw the request or its token.',
            focus: ['desktop', 'target'],
            activeEdges: ['c-d-t'],
            packets: [{ path: ['target', 'desktop'], label: '200 OK', tone: 'response' }],
            nodeState: { desktop: { tone: 'ok', badge: '200 in 182 ms' } },
          },
          {
            title: 'The web app tries the same',
            caption: 'Now the same request from the web app at `https://app.apiclient.example`. Because it carries an `Authorization` header, the browser first sends a preflight asking whether this origin may make it.',
            focus: ['webapp', 'target'],
            activeEdges: ['c-w-t'],
            packets: [{ path: ['webapp', 'target'], label: 'OPTIONS preflight' }],
            inspect: [{ label: 'Preflight (sent by the browser)', content: 'OPTIONS /v1/orders?status=open HTTP/1.1\nHost: api.partner.example\nOrigin: https://app.apiclient.example\nAccess-Control-Request-Method: GET\nAccess-Control-Request-Headers: authorization' }],
          },
          {
            title: 'The browser blocks it',
            caption: 'The partner API has never heard of our origin, so its reply has no `Access-Control-Allow-Origin` header. The browser never sends the real request, and the page’s `fetch()` fails with a generic `TypeError` that hides the details.',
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
            title: 'Send it to our proxy instead',
            caption: 'So the web app describes the request to our own API, which it is allowed to call. The variables are already resolved in the browser; the proxy receives the final request.',
            focus: ['webapp', 'proxy'],
            activeEdges: ['c-w-p'],
            packets: [{ path: ['webapp', 'proxy'], label: 'POST /v1/send' }],
            inspect: [{ label: 'Request to our API', content: 'POST /v1/send HTTP/1.1\nHost: app.apiclient.example\nCookie: session=...\n\n{ "method": "GET",\n  "url": "https://api.partner.example/v1/orders?status=open",\n  "headers": { "Authorization": "Bearer sk_live_51H..." },\n  "timeout_ms": 30000 }' }],
          },
          {
            title: 'The proxy checks the destination',
            caption: 'Before sending anything, the proxy resolves the hostname. It refuses private addresses such as `10.0.0.5`, loopback (`127.0.0.1`, the proxy itself) and the cloud metadata address. Then it checks the user’s outbound rate limit. Without this, anyone could make our servers fetch `http://10.0.0.5/admin`, an attack called server-side request forgery (SSRF).',
            focus: ['proxy'],
            nodeState: { proxy: { tone: 'busy', badge: 'checking' } },
            inspect: [{ label: 'Checks', content: 'resolve api.partner.example -> 203.0.113.40\n  private / loopback / link-local?   no    ok\n  connect to the checked IP only           ok\noutbound limit u_42: 41 of 120 per min    ok\nrequest size 312 B (max 10 MB)            ok' }],
          },
          {
            title: 'The proxy sends the real request',
            caption: 'Server to server, there is no browser and no CORS. The proxy connects to the IP it just checked, so a second DNS lookup cannot swap in a private address.',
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
            caption: 'The proxy wraps status, headers, body and timings in JSON for the web app. It never logs the request’s headers or bodies, because they contain other people’s credentials.',
            focus: ['proxy', 'webapp'],
            activeEdges: ['c-w-p'],
            packets: [{ path: ['proxy', 'webapp'], label: 'envelope', tone: 'response' }],
            nodeState: { webapp: { tone: 'ok', badge: '200 in 231 ms' } },
            inspect: [{ label: 'Response envelope', content: '{ "status": 200,\n  "headers": { "content-type": "application/json" },\n  "body": "{\\"orders\\":[{\\"id\\":91,...}]}",\n  "timings": { "dns": 4, "connect": 21, "tls": 38,\n               "ttfb": 152, "total": 231 },\n  "size_bytes": 4210 }' }],
          },
          {
            title: 'APIs on the laptop need a local agent',
            caption: 'An API at `localhost:8080` is on the user’s machine, which our cloud cannot (and must not) reach. For this, the user installs a local agent that the web app talks to on `127.0.0.1`.',
            show: ['agent', 'localApi', 'c-w-a', 'c-a-l'],
            focus: ['webapp', 'agent', 'localApi'],
            activeEdges: ['c-w-a', 'c-a-l'],
            packets: [{ path: ['webapp', 'agent', 'localApi'], label: 'GET /health' }],
          },
          {
            title: 'The agent answers only our web app',
            caption: 'The agent is our code, so it sends CORS headers allowing exactly our web app’s origin, and requires a pairing token. Otherwise any website you visit could use it to probe your local network.',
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
      answer: 'Often they cannot: they are testing a third-party API they do not control. Even for their own APIs, allowing a third-party origin to read authenticated responses is a security decision they should not make just to use a tool, and it would differ between staging and production. CORS is a browser protection for users, so the right fix is to send from a place browsers do not police: a native app, our server-side proxy, or a local agent.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Postman’s answer to the same problem',
      text: 'Postman’s [documentation](https://learning.postman.com/docs/getting-started/basics/about-postman-agent/) says its agent "is required to bypass the cross-origin resource sharing (CORS) limitations of web browsers." Its Desktop Agent sends requests from the user’s own machine, while its Cloud Agent uses Postman’s servers and "can’t access private or local resources on your network".',
    },

    { kind: 'heading', text: 'Architecture, one component at a time' },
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
            caption: 'Version one is a desktop app with a local database. Collections and environments live on the user’s disk; requests go straight to target APIs. It works offline and costs us nothing per request.',
            focus: ['clients', 'target'],
            activeEdges: ['e-c-t'],
          },
          {
            title: 'Add accounts and a sync service',
            caption: 'Asha wants Ben to see her collection. Shared data needs accounts, so an API gateway authenticates each user, and a sync service accepts clients’ local changes and hands back other people’s. The desktop app still sends requests to target APIs directly.',
            show: ['gateway', 'sync', 'e-c-g', 'e-g-s'],
            hide: ['e-c-t'],
            focus: ['clients', 'gateway', 'sync'],
            activeEdges: ['e-c-g', 'e-g-s'],
          },
          {
            title: 'Keep a change log in a database',
            caption: 'The sync service needs a source of truth that survives restarts and can answer "everything after change 1085". A workspace database holds the collection tree and the append-only change log.',
            show: ['wsdb', 'e-s-db'],
            focus: ['sync', 'wsdb'],
            activeEdges: ['e-s-db'],
          },
          {
            title: 'Tell teammates when things change',
            caption: 'Polling every few seconds would waste work. A push service keeps a WebSocket per online client and sends a tiny hint when a workspace changes; the client then pulls the changes.',
            show: ['push', 'e-g-push', 'e-s-push'],
            focus: ['sync', 'push', 'gateway', 'clients'],
            activeEdges: ['e-s-push', 'e-g-push', 'e-c-g'],
          },
          {
            title: 'Add the request proxy',
            caption: 'The web app cannot send cross-origin requests itself, so it sends them through a server-side proxy with destination checks and outbound rate limits.',
            show: ['proxy', 'e-g-p', 'e-p-t'],
            focus: ['gateway', 'proxy', 'target'],
            activeEdges: ['e-g-p', 'e-p-t'],
          },
          {
            title: 'Add a scheduler',
            caption: 'Monitors run collections on a schedule, with nobody’s laptop open. A scheduler wakes up continuously and finds monitors that are due (their definitions live in the workspace database).',
            show: ['scheduler'],
            focus: ['scheduler'],
          },
          {
            title: 'Add a run queue',
            caption: 'Due monitors arrive unevenly, and a run takes seconds. The scheduler puts one job per run on a [queue](lesson:message-queues) instead of running it, so a burst waits in line rather than overloading anything.',
            show: ['runQueue', 'e-sch-q'],
            focus: ['scheduler', 'runQueue'],
            activeEdges: ['e-sch-q'],
          },
          {
            title: 'Add regional runners',
            caption: 'Runners in several cloud regions take jobs from the queue and call the target APIs, so a team can check that its API answers from Europe as well as from the US.',
            show: ['runners', 'e-q-r', 'e-r-t'],
            focus: ['runQueue', 'runners', 'target'],
            activeEdges: ['e-q-r', 'e-r-t'],
          },
          {
            title: 'Give cloud runs their secrets',
            caption: 'A monitor calling a production API needs a token, but secret values are not synced to our database. Users who opt in store those few values in a vault; runners get short-lived access per job.',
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
            caption: 'Top: collaboration (sync and push). Middle: sending for the web app. Bottom: scheduled execution. Each part scales on its own, and none of them is involved when a desktop user sends a request.',
          },
        ],
      },
    },

    { kind: 'heading', text: 'Key flow: sending a request with variables' },
    {
      kind: 'text',
      text: 'On the desktop, sending a request is entirely local until the request leaves for the target. Follow `GET {{baseUrl}}/orders` through variable substitution, scripts, sending, tests and history.',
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
            title: 'The user clicks Send',
            caption: 'The saved request is a template. Anything in double braces is a variable to fill in from the active environment, here "Production".',
            focus: ['editor'],
            inspect: [{ label: 'Saved request', content: 'GET {{baseUrl}}/v1/orders?status=open\nAuthorization: Bearer {{token}}\nAccept: application/json' }],
          },
          {
            title: 'Resolve the variables',
            caption: 'The editor reads the environment from the local store. `token` is a secret: the team shares only its name, and this device holds its own value, encrypted at rest.',
            focus: ['editor', 'localStore'],
            activeEdges: ['s-e-l'],
            packets: [{ path: ['localStore', 'editor'], label: 'Production env', tone: 'data' }],
            inspect: [{ label: 'Environment: Production', content: 'baseUrl  shared value: https://api.partner.example\n\ntoken    secret: only the name is shared\n         value on this device: sk_live_51H...\n         (encrypted at rest)' }],
          },
          {
            title: 'Run the pre-request script',
            caption: 'The request has a short script that adds a timestamp header. It runs in an isolated sandbox that can change the outgoing request but cannot touch the file system or the rest of the app.',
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
            caption: 'The fully resolved request goes straight to the target API. The UI shows the token masked, but on the wire it is the real value, protected by TLS.',
            focus: ['editor', 'target'],
            activeEdges: ['s-e-t'],
            packets: [{ path: ['editor', 'target'], label: 'GET /v1/orders' }],
            inspect: [{ label: 'On the wire (inside TLS)', content: 'GET /v1/orders?status=open HTTP/1.1\nHost: api.partner.example\nAuthorization: Bearer sk_live_51H...\nAccept: application/json\nX-Request-Time: 2026-11-29T10:15:02.114Z' }],
          },
          {
            title: 'The response arrives',
            caption: 'The editor records status, headers, body, size and a timing breakdown. Large bodies are streamed to disk rather than held in memory.',
            focus: ['target', 'editor'],
            activeEdges: ['s-e-t'],
            packets: [{ path: ['target', 'editor'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'Response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "orders": [ { "id": 91, "total": 42.5 }, ... ] }\n\ndns 4 ms  connect 21  tls 38  first byte 152  total 182' }],
          },
          {
            title: 'Run the tests',
            caption: 'The test script runs in the same sandbox, with the response as read-only input, and reports each assertion.',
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
            caption: 'The request goes into local history with secret values replaced by their variable names, so a shared screen or an exported history never leaks the token.',
            focus: ['editor', 'localStore'],
            activeEdges: ['s-e-l'],
            packets: [{ path: ['editor', 'localStore'], label: 'history entry', tone: 'data' }],
            inspect: [{ label: 'History entry', content: '{ "method": "GET",\n  "url": "https://api.partner.example/v1/orders?status=open",\n  "headers": { "Authorization": "Bearer {{token}}" },\n  "status": 200, "ms": 182, "tests": "2/2" }' }],
          },
        ],
      },
    },

    { kind: 'heading', text: 'Key flow: syncing a change to teammates' },
    {
      kind: 'text',
      text: 'Clients are **offline-first**: every edit is applied to the local copy immediately and queued in an outbox. Sync is then a matter of exchanging changes with the server, which gives each accepted change a sequence number in the workspace’s log. Asha changes a request’s URL; Ben is online in the same workspace.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One edit, two apps',
        width: 800,
        height: 330,
        nodes: [asha, ben, sSync, sDb, sPush],
        edges: [
          { id: 'y-a-s', from: 'asha', to: 'sync' },
          { id: 'y-s-db', from: 'sync', to: 'wsdb' },
          { id: 'y-s-p', from: 'sync', to: 'push' },
          { id: 'y-p-b', from: 'push', to: 'ben' },
          { id: 'y-b-s', from: 'ben', to: 'sync' },
        ],
        steps: [
          {
            title: 'Asha edits, locally first',
            caption: 'Asha changes the URL of "List orders". Her app updates the local copy at once and adds the change to its outbox, remembering the version it was based on.',
            focus: ['asha'],
            nodeState: { asha: { badge: '1 in outbox' } },
            inspect: [{ label: 'Outbox entry', content: '{ "client_change_id": "cc_77a1",\n  "item_id": "rq_51",\n  "base_version": 41,\n  "op": { "set": { "url": "{{baseUrl}}/v2/orders" } } }' }],
          },
          {
            title: 'Push the outbox',
            caption: 'The app sends its outbox to the sync service (immediately when online, or later after being offline). `client_change_id` makes a resend after a timeout harmless.',
            focus: ['asha', 'sync'],
            activeEdges: ['y-a-s'],
            packets: [{ path: ['asha', 'sync'], label: 'POST /changes' }],
            inspect: [{ label: 'HTTP request', content: 'POST /v1/workspaces/w_9/changes HTTP/1.1\nAuthorization: Bearer eyJhbGciOi...\n\n{ "changes": [ { "client_change_id": "cc_77a1",\n    "item_id": "rq_51", "base_version": 41,\n    "op": { "set": { "url": "{{baseUrl}}/v2/orders" } } } ] }' }],
          },
          {
            title: 'Check the version and commit',
            caption: 'In one transaction, the sync service updates the item only if it is still at version 41, takes the next sequence number for the workspace, and appends to the change log. See [Transactions and ACID](lesson:transactions-and-acid).',
            focus: ['sync', 'wsdb'],
            activeEdges: ['y-s-db'],
            packets: [{ path: ['sync', 'wsdb'], label: 'transaction', tone: 'data' }],
            inspect: [{ label: 'SQL', content: "BEGIN;\nUPDATE items\nSET spec = jsonb_set(spec, '{url}', '\"{{baseUrl}}/v2/orders\"'),\n    version = 42\nWHERE id = 'rq_51' AND version = 41;          -- 1 row\nUPDATE workspaces SET last_seq = last_seq + 1\nWHERE id = 'w_9' RETURNING last_seq;          -- 1088\nINSERT INTO changes VALUES ('w_9', 1088, 'rq_51',\n  'u_asha', '{\"set\":{\"url\":\"...\"}}', 42, now());\nCOMMIT;" }],
          },
          {
            title: 'Acknowledge to Asha',
            caption: 'Asha’s app gets the sequence number and new version, and removes the entry from its outbox.',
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
            title: 'Nudge Ben',
            caption: 'The push service sends a tiny message over Ben’s WebSocket. It carries no data, only "there is something newer than what you have".',
            focus: ['push', 'ben'],
            activeEdges: ['y-p-b'],
            packets: [{ path: ['push', 'ben'], label: 'changed: 1088', tone: 'event' }],
            inspect: [{ label: 'WebSocket message', content: '{ "type": "workspace_changed", "workspace_id": "w_9",\n  "latest_seq": 1088 }' }],
          },
          {
            title: 'Ben pulls what he is missing',
            caption: 'Ben’s app last applied seq 1085, so it asks for everything after that and receives three changes, including Asha’s.',
            focus: ['ben', 'sync'],
            activeEdges: ['y-b-s'],
            packets: [
              { path: ['ben', 'sync'], label: 'since=1085' },
              { path: ['sync', 'ben'], label: '3 changes', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Pull', content: 'GET /v1/workspaces/w_9/changes?since=1085\n\n200 OK\n{ "changes": [\n  { "seq": 1086, "item_id": "fd_3", "op": {...} },\n  { "seq": 1087, "item_id": "rq_60", "op": {...} },\n  { "seq": 1088, "item_id": "rq_51", "version": 42,\n    "op": { "set": { "url": "{{baseUrl}}/v2/orders" } } } ] }' }],
          },
          {
            title: 'Ben’s app applies them',
            caption: 'Ben’s app applies the changes in sequence order to its local copy and records 1088 as its position. If the push hint had been lost, his next periodic pull would have caught up anyway.',
            focus: ['ben'],
            nodeState: { ben: { tone: 'ok', badge: 'at seq 1088', note: 'sees the new URL' } },
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why does the push service send only "something changed" instead of the change itself?',
      answer: 'Because then the push channel does not have to be reliable. If a hint is lost, delayed or duplicated, nothing breaks: the change log is the source of truth, and the client always pulls "everything after the last seq I applied", which is naturally idempotent and ordered. Pushing full changes would force the push service to guarantee delivery and ordering per client, which is much harder (see [Delivery Guarantees and Idempotency](lesson:delivery-guarantees-and-idempotency)).',
    },
    {
      kind: 'text',
      text: '**Conflicts.** Suppose Ben, offline, also edited `rq_51` starting from version 41. When his change arrives, the `UPDATE … WHERE version = 41` matches no rows. The sync service then reads the log entries since version 41 to see which fields changed. If Ben touched a different field (say a header), his change is rebased onto version 42 (reapplied on top of the newer version, as if he had started from it) and accepted automatically. If both edited the same field, it is a real conflict, and the strategy depends on the kind of data:',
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

    { kind: 'heading', text: 'Key flow: a scheduled monitor run' },
    {
      kind: 'text',
      text: 'Monitor `mon_12` runs the "Orders API smoke test" collection every 15 minutes from `eu-west` and alerts the team if anything fails.',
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
            caption: 'The scheduler selects monitors whose time has come and moves their next run forward, in one transaction. `FOR UPDATE` locks the selected rows until the commit. `SKIP LOCKED` makes another scheduler skip rows that are already locked instead of waiting. So several schedulers can run side by side without claiming the same monitor twice.',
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
            caption: 'One job per region goes on the queue. Its id combines the monitor, the scheduled time and the region, so a duplicate (from a retry or redelivery) is recognized and dropped.',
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
            caption: 'The runner loads the collection exactly as it was at the version recorded in the job, so a teammate editing it mid-run does not change what this run tests.',
            focus: ['runners', 'wsdb'],
            activeEdges: ['m-r-db'],
            packets: [{ path: ['wsdb', 'runners'], label: '5 requests', tone: 'data' }],
          },
          {
            title: 'Fetch secrets for this job',
            caption: 'The environment marks `token` as a secret stored in the vault. The runner gets it with a short-lived lease scoped to this job, holds it in memory only, and never writes it to logs or results.',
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
            caption: 'The runner sends the five requests in order, through the same destination checks and outbound rate limits as the proxy.',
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
            caption: 'Each request’s test script runs in a sandbox. The invoice endpoint answered, but took 2.4 seconds against a 1-second budget, so one assertion fails.',
            focus: ['runners'],
            nodeState: { runners: { tone: 'warn', badge: '7/8 passed' } },
            inspect: [{ label: 'Test results', content: 'pass  list returns 200\npass  create returns 201 with an id\n...\nFAIL  invoice responds within 1000 ms (took 2410 ms)' }],
          },
          {
            title: 'Record the results',
            caption: 'The runner writes a result row with timings and assertion outcomes. Request and response bodies are not stored by default; secrets are never stored.',
            focus: ['runners', 'results'],
            activeEdges: ['m-r-res'],
            packets: [{ path: ['runners', 'results'], label: 'run result', tone: 'data' }],
            inspect: [{ label: 'Result row', content: '{ "job_id": "mon_12:2026-11-29T10:15Z:eu-west",\n  "status": "failed", "passed": 7, "failed": 1,\n  "duration_ms": 3060,\n  "failures": ["invoice responds within 1000 ms"] }' }],
          },
          {
            title: 'Alert the team',
            caption: 'The previous run passed and this one failed, so the state changed and an alert goes out. Alerting on state changes, not on every failed run, keeps a flapping API from flooding the channel.',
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
      text: 'If every 15-minute monitor ran at :00, :15, :30 and :45, all 200,000 would fire in the same second, followed by idle minutes. Give each monitor a fixed random offset within its interval when it is created, so runs spread evenly and the queue sees a steady ~220 runs per second.',
    },

    { kind: 'heading', text: 'Key flow: a mock server' },
    {
      kind: 'text',
      text: 'A frontend developer points their app at a mock URL. The mock server matches each request to a saved request in the collection and replies with one of its saved examples.',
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
            caption: 'The hostname identifies the mock (`m-7f3a`), which belongs to the "Orders API" collection. One shared service handles every mock.',
            focus: ['caller', 'mock'],
            activeEdges: ['k-c-m'],
            packets: [{ path: ['caller', 'mock'], label: 'GET /orders/42' }],
            inspect: [{ label: 'HTTP request', content: 'GET /orders/42 HTTP/1.1\nHost: m-7f3a.mock.apiclient.example\nx-mock-example: not-found' }],
          },
          {
            title: 'Look up the routes',
            caption: 'The mock’s routes are compiled from the collection into a table and cached in memory, so most requests never touch the database.',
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
            caption: 'Method and path match `GET /orders/{id}`. The caller asked for a specific example by name in a header; without it, the first example would be used.',
            focus: ['mock'],
            nodeState: { mock: { tone: 'busy', badge: 'not-found-404' } },
          },
          {
            title: 'Return the saved example',
            caption: 'The mock replies with the example’s status, headers and body exactly as saved, optionally after a configured delay to imitate a slow backend.',
            focus: ['mock', 'caller'],
            activeEdges: ['k-c-m'],
            packets: [{ path: ['mock', 'caller'], label: '404 example', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 404 Not Found\nContent-Type: application/json\n\n{ "error": "order_not_found", "id": 42 }' }],
          },
          {
            title: 'Edits invalidate the cache',
            caption: 'When someone edits an example, the change log entry triggers eviction of that mock’s compiled routes, and the next request rebuilds them from the database. See [Cache Invalidation and Eviction](lesson:cache-invalidation-and-eviction).',
            focus: ['wsdb', 'routeCache'],
            activeEdges: ['k-db-c'],
            packets: [{ path: ['wsdb', 'routeCache'], label: 'evict m-7f3a', tone: 'event' }],
          },
        ],
      },
    },

    { kind: 'heading', text: 'Deep dive: secrets' },
    {
      kind: 'list',
      items: [
        '**Local by default.** A variable marked secret syncs only its name. Each device stores its own value, encrypted at rest with a key held by the operating system’s keychain.',
        '**Opt in for cloud runs.** Only values that monitors need go to the vault, encrypted with envelope encryption (each value encrypted with a data key, which is itself encrypted by a master key in a key management service). Runners get short-lived, per-job access, and every access is audited.',
        '**Never log.** Proxy and runners do not log request headers or bodies. Results and history replace known secret values with their variable names, and always redact headers such as `Authorization` and `Cookie`.',
        '**Redact in shared views.** Shared collections, exported files and screenshots show `{{token}}`, never the value.',
        '**Warn about leaks.** If a value that looks like a credential is typed into a *shared* field, suggest making it a secret before it syncs.',
        '**Be honest about the proxy.** Web-app requests pass through our proxy with real credentials inside. That is the price of a browser-based client; desktop users who prefer it can send directly.',
      ],
    },

    { kind: 'heading', text: 'Deep dive: sandboxing user scripts' },
    {
      kind: 'text',
      text: 'Test and pre-request scripts are arbitrary JavaScript written by users, and in a team workspace, written by *other* users. On the desktop, they run in an isolated JavaScript context with no file system, no operating-system APIs and no access to the app’s own data. That context exposes only `request`, `response`, assertion helpers and a send function that goes through the app’s normal sender.\n\nIn the cloud, each run’s scripts execute in a fresh isolate or microVM, as in the [deployment platform](lesson:design-deployment-platform). An isolate is a small sandbox with its own memory inside a JavaScript engine. Each run gets a CPU time limit (so `while (true) {}` is stopped), a memory limit, no network except that send function, and nothing belonging to any other tenant. The general pattern is the same as in [AI Agents and Tool Execution](lesson:ai-agents-and-tool-execution): untrusted code gets the smallest possible set of capabilities.',
    },

    { kind: 'heading', text: 'Deep dive: not becoming an attack tool' },
    {
      kind: 'text',
      text: 'The proxy and runners send requests anywhere, on behalf of anyone with an account. Without limits they would be a free, anonymous traffic source for attacks, and a doorway into our own network (server-side request forgery, or SSRF).',
    },
    {
      kind: 'table',
      columns: ['Threat', 'Control'],
      rows: [
        ['Reaching our internal network', 'Resolve DNS, then reject private and special ranges. They are written in CIDR notation: `10.0.0.0/8` means every address starting with `10.`. Block `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `127.0.0.0/8` and `169.254.0.0/16`, which includes the metadata address `169.254.169.254`. Block the IPv6 equivalents too, such as `::1`, `fc00::/7` and `fe80::/10`. Then connect to the checked IP, and re-check every redirect.'],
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
    { kind: 'lab', lab: 'rate-limiter' },

    { kind: 'heading', text: 'Deep dive: large responses and search' },
    {
      kind: 'text',
      text: '**Large responses.** A 200 MB JSON export can freeze a UI that parses and highlights it on the main thread. Stream bodies to disk, show the first part immediately, pretty-print and highlight in a background worker only below a size threshold, and render long bodies with a virtualized view that draws only visible lines. The proxy streams too, with a hard size cap. History and monitor results keep a truncated preview, never the whole body.\n\n**Search across workspaces.** Search reads from an inverted index (see [Search and Inverted Indexes](lesson:search-and-inverted-indexes)) kept up to date by consuming the change log: item names, URLs, descriptions and docs, never secret values. Each document carries its `workspace_id`, and every query is filtered to the workspaces the user belongs to. The index is [eventually consistent](lesson:consistency-models): an edit may take a second or two to become searchable, which users accept for search but would not accept for the collection itself.',
    },

    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'table',
      columns: ['Bottleneck', 'Symptom', 'Optimization'],
      rows: [
        ['Monitor schedule alignment', 'Spikes at :00, :15, :30, :45.', 'Random fixed offsets per monitor; queue absorbs the rest.'],
        ['Very busy workspaces', 'Contention on `last_seq` for one workspace.', 'Batch changes per request; shard by workspace id so busy workspaces do not share a database.'],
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
        ['Sending from the web app', 'Cloud proxy, plus a local agent for private APIs', 'Ask API owners to enable CORS', 'Works with any public API, but credentials transit our servers and we take on abuse prevention.'],
        ['Data ownership', 'Offline-first local copy with a change log', 'Server-only, online editing', 'Instant and offline-capable, but needs conflict handling and outbox logic on every client.'],
        ['Conflict resolution', 'Per-field last-writer-wins, merges for long text', 'CRDTs everywhere', 'Simple and predictable for structured fields; CRDTs only where concurrent text editing matters.'],
        ['Secrets', 'Local by default, vault on opt-in', 'Sync all values encrypted', 'Smallest exposure, but each teammate must enter secrets on each device.'],
        ['Push channel', 'Hints only; clients pull', 'Push full changes', 'Push can be lossy and simple; costs one extra round trip per update.'],
        ['Monitor results', 'Assertions and timings only', 'Store full responses', 'Small and safe to retain; debugging a failure may need a re-run with capture enabled.'],
      ],
    },
    {
      kind: 'think',
      question: 'The queue redelivers a monitor job because a runner was slow to acknowledge it. Two runners now execute the same run. What prevents a double alert?',
      answer: 'The job id is deterministic: monitor + scheduled time + region. The results store has a unique key on it, so the second runner’s insert fails (or becomes an upsert of the same row), and alerting is driven by the stored state transition, not by the runner directly. The target API may still receive the five requests twice, which is why monitor collections should be safe to repeat, and why redelivery is rare but not impossible (see [Message Queues](lesson:message-queues)).',
    },
  ],
  takeaways: [
    'Browsers stop a page from reading cross-origin responses unless the server allows it with CORS, so a web-based API client needs a server-side proxy (and a local agent for private APIs), while a desktop app can send directly.',
    'Model collections as a tree with fractional sort keys, and record every change in a per-workspace, sequence-numbered change log that drives sync, history and search.',
    'Clients are offline-first: apply edits locally, push an outbox, pull "everything after seq N"; push notifications are only hints.',
    'Keep secret values on the device by default, put only opted-in values in a vault with short-lived access, and redact them everywhere.',
    'Monitors are a scheduler, a queue and regional runners, with deterministic job ids for idempotency and random offsets to avoid stampedes.',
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
    'The desktop app sends requests directly. A web page cannot read cross-origin responses unless the target allows it with CORS. So the web app sends through a server-side proxy that blocks private addresses and rate-limits per account and destination, plus an optional local agent for localhost APIs.\n\nCollections are a tree stored locally on each client. Edits go into an outbox and are pushed to a sync service that checks versions, assigns a per-workspace sequence number, and appends to a change log. A push service sends teammates a small hint, and they pull every change after their last sequence number, with per-field last-writer-wins for simple fields and merges for long text. Secrets stay on the device unless a monitor needs them, in which case they live in a vault and runners get short-lived per-job access. Monitors are a scheduler using `SKIP LOCKED`, a queue with deterministic job ids, and regional runners that execute sandboxed test scripts and store results.',
});
