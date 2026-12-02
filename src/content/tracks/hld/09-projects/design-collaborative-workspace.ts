import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Architecture diagram nodes
// ---------------------------------------------------------------------------

const clients: DiagramNode = {
  id: 'clients',
  label: 'Clients',
  sublabel: 'web + mobile',
  kind: 'browser',
  x: 66,
  y: 250,
  w: 126,
  info: 'Browser, desktop and mobile apps. Each keeps a local copy of open pages, applies edits instantly, and syncs with the server in the background.',
};

const cdn: DiagramNode = {
  id: 'cdn',
  label: 'CDN',
  sublabel: 'file downloads',
  kind: 'cdn',
  x: 78,
  y: 60,
  w: 140,
  info: 'Serves uploaded images and files from locations near users ([CDN](lesson:content-delivery-networks)). Private files use short-lived signed URLs ([pre-signed URLs](lesson:object-storage)), so a leaked link stops working.',
};

const storage: DiagramNode = {
  id: 'storage',
  label: 'Object storage',
  sublabel: 'uploads',
  kind: 'storage',
  x: 270,
  y: 60,
  w: 160,
  info: 'Holds uploaded files and page snapshots ([object storage](lesson:object-storage)). Clients upload directly using a pre-signed URL, so large files never pass through the API servers.',
};

const cache: DiagramNode = {
  id: 'cache',
  label: 'Page cache',
  sublabel: 'hot snapshots',
  kind: 'cache',
  x: 520,
  y: 60,
  info: 'Caches a serialized copy of recently opened pages, keyed by page id and version, plus permission decisions. A page that many people open loads without rebuilding its block tree.',
};

const search: DiagramNode = {
  id: 'search',
  label: 'Search index',
  sublabel: 'full text',
  kind: 'search',
  x: 718,
  y: 60,
  w: 140,
  info: 'An [inverted index](lesson:search-and-inverted-indexes) of page titles and text. Each document also stores who may see it, so results can be filtered by permission.',
};

const gateway: DiagramNode = {
  id: 'gateway',
  label: 'API gateway',
  sublabel: 'auth, routing',
  kind: 'gateway',
  x: 234,
  y: 250,
  info: 'Terminates TLS ([TLS termination](lesson:load-balancers)), authenticates the session, applies rate limits, and routes HTTP calls to the API service and WebSocket upgrades to the collaboration servers ([gateways](lesson:reverse-proxies-and-api-gateways)).',
};

const api: DiagramNode = {
  id: 'api',
  label: 'API service',
  sublabel: 'pages, perms',
  kind: 'server',
  x: 390,
  y: 170,
  w: 140,
  info: 'Stateless HTTP service for loading pages, creating pages, comments, sharing settings, search and upload URLs. Checks permissions on every request.',
};

const collab: DiagramNode = {
  id: 'collab',
  label: 'Collab servers',
  sublabel: 'WebSockets',
  kind: 'service',
  x: 390,
  y: 330,
  w: 160,
  info: 'Hold long-lived [WebSocket](lesson:real-time-communication) connections. They receive edits, check permissions, order and persist them, and broadcast them to everyone on the same page.',
};

const blockdb: DiagramNode = {
  id: 'blockdb',
  label: 'Block store',
  sublabel: 'by workspace',
  kind: 'database',
  x: 576,
  y: 170,
  info: 'The current state of every block, page, permission and comment. [Sharded](lesson:sharding) by workspace id, so one page’s data always lives on one shard.',
};

const oplog: DiagramNode = {
  id: 'oplog',
  label: 'Op log',
  sublabel: 'ordered ops',
  kind: 'database',
  x: 576,
  y: 330,
  info: 'An append-only, per-page record of every edit, numbered 1, 2, 3… It lets clients catch up after a disconnect, feeds history and snapshots, and is the ordering point for concurrent edits. Stored on the same shard as the blocks.',
};

const pubsub: DiagramNode = {
  id: 'pubsub',
  label: 'Pub/sub',
  sublabel: 'page channels',
  kind: 'queue',
  x: 390,
  y: 450,
  info: 'A [pub/sub](lesson:pub-sub-and-event-streaming) system with one channel per open page. Lets collaboration servers forward edits to each other, because editors of one page may be connected to different servers.',
};

const stream: DiagramNode = {
  id: 'stream',
  label: 'Change stream',
  sublabel: 'committed ops',
  kind: 'queue',
  x: 718,
  y: 450,
  w: 146,
  info: 'A durable stream of committed changes. Search indexing, notifications and analytics consume it without slowing down editing.',
};

const indexer: DiagramNode = {
  id: 'indexer',
  label: 'Indexer',
  sublabel: 'async worker',
  kind: 'worker',
  x: 718,
  y: 250,
  info: 'Reads changes, waits until a page has been quiet for a few seconds, then re-indexes its text together with the list of principals allowed to see it. A principal is anyone a grant can name: a user, a group, the whole workspace or a public link.',
};

const archEdges: DiagramEdge[] = [
  { id: 'c-gw', from: 'clients', to: 'gateway' },
  { id: 'c-cdn', from: 'clients', to: 'cdn' },
  { id: 'c-st', from: 'clients', to: 'storage' },
  { id: 'cdn-st', from: 'cdn', to: 'storage' },
  { id: 'gw-api', from: 'gateway', to: 'api' },
  { id: 'gw-collab', from: 'gateway', to: 'collab' },
  { id: 'api-db', from: 'api', to: 'blockdb' },
  { id: 'api-cache', from: 'api', to: 'cache' },
  { id: 'api-search', from: 'api', to: 'search' },
  { id: 'collab-oplog', from: 'collab', to: 'oplog' },
  { id: 'collab-db', from: 'collab', to: 'blockdb' },
  { id: 'collab-ps', from: 'collab', to: 'pubsub', both: true },
  { id: 'oplog-stream', from: 'oplog', to: 'stream' },
  { id: 'stream-idx', from: 'stream', to: 'indexer' },
  { id: 'idx-search', from: 'indexer', to: 'search' },
];

// ---------------------------------------------------------------------------
// Real-time and offline diagram nodes
// ---------------------------------------------------------------------------

// Page load layout (800 x 330)
const plPriya: DiagramNode = {
  id: 'priya',
  label: 'Priya',
  sublabel: 'browser',
  kind: 'browser',
  x: 75,
  y: 170,
  w: 120,
  info: 'Priya is opening the page "Q3 roadmap" (`p_42`) for the first time this morning.',
};
const plGateway: DiagramNode = { ...gateway, x: 250, y: 170 };
const plApi: DiagramNode = { ...api, x: 430, y: 90 };
const plCollab: DiagramNode = { ...collab, x: 430, y: 260 };
const plCache: DiagramNode = { ...cache, x: 660, y: 40 };
const plBlockdb: DiagramNode = { ...blockdb, x: 660, y: 140 };
const plOplog: DiagramNode = { ...oplog, x: 660, y: 260 };

const priya: DiagramNode = {
  id: 'priya',
  label: 'Priya',
  sublabel: 'browser',
  kind: 'browser',
  x: 85,
  y: 100,
  w: 120,
  info: 'Priya has page `p_42` open. Her client holds a local copy of the page and applies her edits to it immediately.',
};

const ravi: DiagramNode = {
  id: 'ravi',
  label: 'Ravi',
  sublabel: 'browser',
  kind: 'browser',
  x: 85,
  y: 330,
  w: 120,
  info: 'Ravi has the same page open on another device. His WebSocket happens to be connected to a different collaboration server.',
};

const c1: DiagramNode = {
  id: 'c1',
  label: 'Collab server 1',
  sublabel: 'Priya’s socket',
  kind: 'service',
  x: 320,
  y: 100,
  w: 164,
  info: 'The collaboration server holding Priya’s WebSocket. Any server can accept edits for any page; the op log decides the order.',
};

const c2: DiagramNode = {
  id: 'c2',
  label: 'Collab server 2',
  sublabel: 'Ravi’s socket',
  kind: 'service',
  x: 320,
  y: 330,
  w: 164,
  info: 'The collaboration server holding Ravi’s WebSocket. It subscribed to the channel `page:p_42` when Ravi opened the page.',
};

const ps: DiagramNode = {
  id: 'ps',
  label: 'Pub/sub',
  sublabel: 'channel page:p_42',
  kind: 'queue',
  x: 320,
  y: 215,
  w: 164,
  info: 'Delivers each committed op to every collaboration server subscribed to the page’s channel. Messages are not stored: a server that misses one catches up from the op log.',
};

const log: DiagramNode = {
  id: 'log',
  label: 'Op log',
  sublabel: 'page_ops',
  kind: 'database',
  x: 600,
  y: 100,
  w: 140,
  info: 'The per-page, numbered list of committed ops. Its primary key `(page_id, seq)` means only one op batch can ever claim a given version number.',
};

const blocks: DiagramNode = {
  id: 'blocks',
  label: 'Block store',
  sublabel: 'current state',
  kind: 'database',
  x: 600,
  y: 215,
  w: 140,
  info: 'Current block rows. Updated in the same transaction as the op log insert, because both tables live on the workspace’s shard.',
};

const rtEdges: DiagramEdge[] = [
  { id: 'a-c1', from: 'priya', to: 'c1', label: 'WebSocket', both: true },
  { id: 'b-c2', from: 'ravi', to: 'c2', label: 'WebSocket', both: true },
  { id: 'c1-ps', from: 'c1', to: 'ps', both: true },
  { id: 'ps-c2', from: 'ps', to: 'c2', both: true },
  { id: 'c1-log', from: 'c1', to: 'log' },
  { id: 'c1-blocks', from: 'c1', to: 'blocks' },
  { id: 'c2-log', from: 'c2', to: 'log' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Monday morning, and Priya’s team is planning the quarter on a shared page called "Q3 roadmap". Priya is typing at the end of one line. At the same moment Ravi, on a train to Pune, edits the start of the same line. Rohan drops in a screenshot. Nobody presses Save, nobody waits for anyone, and every screen ends up showing the same page.\n\nThat page is made of **blocks**: a paragraph, a heading, a to-do item, an image, or another page nested inside. Pages can be shared with the whole workspace, a group or a single guest, and everything is searchable.\n\nThree things here are hard at scale. Merging simultaneous edits so everyone ends up with the same page (the problem from [OT and CRDTs](lesson:real-time-collaboration-crdts)). Enforcing permissions that are inherited through a tree of pages. And letting people keep working offline, like Ravi when his train enters a tunnel. Let’s design it with the [nine-step framework](lesson:system-design-framework).',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'This is a design *in the style of* Notion-like workspace tools, built from the concepts in this course. It doesn’t describe how any particular product is built.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A shared notebook in a study group',
      text: 'Picture a group study session the night before an exam. Everyone has their own copy of the same notes, and everyone writes at once. You write your change in your own copy first, then call it out. Kabir keeps the master copy: he gives each change the next number, writes it in his list, and the others copy it into their notes.\n\nWhat if two friends change the same line at the same moment? Each one shifts the other’s change so it lands in the right spot, and the pages still agree. What if Ravi steps out to buy snacks? When he’s back, he asks Kabir, "What did I miss after change 1290?" and copies only those.',
    },
    {
      kind: 'table',
      caption: 'Each part of the study group has a partner in the design.',
      columns: ['In the study group', 'In the workspace'],
      rows: [
        ['Your own copy of the notes', 'The copy of the page kept by each browser or app'],
        ['Writing in your copy before calling it out', 'Applying an op locally before the server confirms it'],
        ['Kabir’s numbered list of changes', 'The op log, with one version number per change'],
        ['Calling out a change so everyone copies it', 'Broadcasting the committed op through pub/sub'],
        ['Shifting a friend’s change past your own', 'OT or a CRDT merging concurrent edits'],
        ['"What did I miss after 1290?"', 'A reconnecting client syncing from its last version'],
      ],
    },
    {
      kind: 'text',
      text: '**Everyone writes in their own copy. One numbered list keeps all the copies the same.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Block', meaning: 'The unit of content: one paragraph, heading, to-do, image or embedded page. Each block has an id, a type, properties and a parent.' },
        { term: 'Operation (op)', meaning: 'A small description of one edit, such as "insert ` by Q3` at position 17 of block b_7". Clients send ops, not whole pages.' },
        { term: 'Op log', meaning: 'The ordered, append-only list of every op applied to a page. Each op gets the next version number.' },
        { term: 'Snapshot', meaning: 'The full state of a page at one version. Loading a page means reading a snapshot plus the ops after it.' },
        { term: 'Presence', meaning: 'Short-lived information about who is on a page right now and where their cursor is. Never stored permanently.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Out of scope for this design: database-style table views, AI features, templates, billing and public website publishing.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', 'Pages are made of **blocks** (text, headings, to-dos, images, files, nested pages) that can be reordered and moved.'],
        ['Functional', 'Pages nest inside pages, forming a tree in each workspace.'],
        ['Functional', '**Real-time editing**: several users edit one page at once and see each other’s changes and cursors.'],
        ['Functional', '**Comments** on any block, in threads that can be resolved.'],
        ['Functional', '**Sharing and permissions**: workspace members, groups, guests and public links, with roles (full access, edit, comment, view) inherited by sub-pages.'],
        ['Functional', '**Offline support**: keep editing without a connection; sync on reconnect.'],
        ['Functional', '**Search** across every page the user is allowed to see. **File uploads** up to a size limit.'],
        ['Latency', 'Your own edits appear instantly (applied locally). Others see them within a few hundred milliseconds. A page opens in well under a second.'],
        ['Availability', '99.9% or better for loading and editing. If real-time sync is down, editing continues locally and syncs later.'],
        ['Consistency', 'All editors of a page **converge** to the same content. A revoked permission takes effect within seconds.'],
        ['Durability', 'An edit the server has acknowledged is never lost.'],
        ['Freshness', 'Search reflects edits within about a minute.'],
      ],
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'code',
      language: 'text',
      caption: 'Assumptions chosen for this exercise, then the arithmetic. All results are rounded.',
      code: `Assumptions
  Users              50 million registered, 5 million daily active (DAU)
  Edits              200 op batches per active user per day
                     (clients group keystrokes into batches)
  Op batch size      ~200 bytes
  Page views         30 per active user per day
  Blocks             ~1,000 per registered user, ~300 bytes each
  Uploads            10% of DAU upload one 2 MB file per day
  Online at peak     20% of DAU
  Peak               3× the average

Ops          5M × 200 = 1B per day ÷ 86,400 ≈ 11,600/s, peak ≈ 35,000/s
Page loads   5M × 30 = 150M per day ≈ 1,700/s, peak ≈ 5,200/s
Op log       1B × 200 B = 200 GB per day before compaction
Blocks       50M × 1,000 = 50B blocks × 300 B = 15 TB
Uploads      500,000 × 2 MB = 1 TB per day ≈ 365 TB per year
Connections  20% × 5M = 1M open WebSockets at peak`,
    },
    {
      kind: 'text',
      text: 'DAU means daily active users ([estimation](lesson:back-of-the-envelope)). An op batch is the group of keystrokes a client sends in one message. Here’s what the numbers tell us:',
    },
    {
      kind: 'list',
      items: [
        '**35,000 edits per second at peak** is too many for one database. But edits split naturally by workspace, so [sharding](lesson:sharding) by workspace spreads them evenly across many shards.',
        '**One million open connections** need their own fleet. If one server holds about 50,000 connections (an assumption that depends on memory and message rates, so measure it), that’s 20 servers, plus headroom for failures and deploys.',
        '**The op log grows by 200 GB a day.** It has to be compacted. Every so often, the page is saved as one snapshot, and the older ops it already includes are deleted. Otherwise the log fills storage and pages load slowly.',
        '**Uploads dominate raw storage** at hundreds of terabytes a year. That’s a job for [object storage](lesson:object-storage), not the database.',
        '**Page loads are modest** (about 5,000 per second at peak) and repetitive, so a cache of page snapshots helps a lot.',
      ],
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'text',
      text: 'Most operations are ordinary logged-in HTTP calls ([REST](lesson:apis-rest-graphql-grpc)). Editing uses a WebSocket, because edits flow both ways all the time, and a new HTTP request for every batch of keystrokes would add overhead and delay ([real-time communication](lesson:real-time-communication)).',
    },
    {
      kind: 'table',
      columns: ['Endpoint', 'Purpose'],
      rows: [
        ['`GET /v1/pages/{id}`', 'Load a page: its blocks, child page titles and current version number.'],
        ['`POST /v1/pages`', 'Create a page under a parent page.'],
        ['`WS /v1/collab?page={id}&since={version}`', 'Open the editing channel: send ops, receive acknowledgements, others’ ops and presence.'],
        ['`POST /v1/blocks/{id}/comments`', 'Comment on a block, or reply in an existing thread.'],
        ['`PUT /v1/pages/{id}/permissions`', 'Share a page: add, change or remove a grant.'],
        ['`GET /v1/search?q=roadmap`', 'Search across the pages the caller can see.'],
        ['`POST /v1/uploads`', 'Get a pre-signed URL to upload a file directly to object storage.'],
      ],
    },
    {
      kind: 'code',
      language: 'json',
      caption: 'GET /v1/pages/p_42 → 200 OK. A nested page appears as a block of type "page"; its own content loads only when it is opened.',
      code: `{
  "page": { "id": "p_42", "title": "Q3 roadmap", "version": 1287 },
  "blocks": [
    { "id": "b_1", "type": "heading", "parentId": "p_42", "sortKey": "a0",
      "props": { "text": "Goals" } },
    { "id": "b_7", "type": "text", "parentId": "p_42", "sortKey": "a1",
      "props": { "text": "Ship offline mode" } },
    { "id": "p_88", "type": "page", "parentId": "p_42", "sortKey": "a2",
      "props": { "title": "Launch plan" } }
  ]
}`,
    },
    {
      kind: 'code',
      language: 'json',
      caption: 'Messages on the WebSocket. clientSeq lets the server recognize a batch it has already applied if the client resends it after a reconnect.',
      code: `// client → server: one batch of ops, based on version 1287
{ "type": "ops", "pageId": "p_42", "clientId": "c_9", "clientSeq": 57,
  "baseVersion": 1287,
  "ops": [{ "op": "insertText", "blockId": "b_7", "pos": 17, "text": " by Q3" }] }

// server → the sender: accepted as version 1288
{ "type": "ack", "clientSeq": 57, "version": 1288 }

// server → everyone else on the page
{ "type": "ops", "pageId": "p_42", "version": 1288, "authorId": "u_priya",
  "ops": [{ "op": "insertText", "blockId": "b_7", "pos": 17, "text": " by Q3" }] }`,
    },
    { kind: 'heading', text: 'Data model' },
    {
      kind: 'code',
      language: 'sql',
      caption: 'The core tables. Every table carries workspace_id, the shard key, so a page and everything about it live on one shard.',
      code: `-- Every piece of content is a block. A page is a block of type 'page'.
CREATE TABLE blocks (
  id            UUID PRIMARY KEY,      -- random 128-bit id
  workspace_id  UUID NOT NULL,         -- shard key
  page_id       UUID NOT NULL,         -- the page this block appears in
  parent_id     UUID,                  -- parent block or page
  sort_key      TEXT NOT NULL,         -- order among siblings
  type          TEXT NOT NULL,         -- 'page', 'text', 'todo', 'image'...
  props         JSONB NOT NULL,        -- a JSON document: text, checked...
  version       BIGINT NOT NULL,       -- page version that last changed it
  updated_at    TIMESTAMPTZ NOT NULL,
  deleted_at    TIMESTAMPTZ            -- soft delete: restorable
);
CREATE INDEX blocks_by_page ON blocks (workspace_id, page_id);

CREATE TABLE page_ops (                -- the op log
  page_id     UUID,
  seq         BIGINT,                  -- version number, per page
  client_id   TEXT,
  client_seq  BIGINT,                  -- for deduplicating resends
  author_id   UUID,
  ops         JSONB,
  created_at  TIMESTAMPTZ,
  PRIMARY KEY (page_id, seq),          -- one batch per version number
  UNIQUE (page_id, client_id, client_seq)
);

CREATE TABLE permissions (
  resource_id  UUID,                   -- a page; applies to its sub-pages
  principal    TEXT,                   -- 'user:u_17', 'group:g_3',
                                       -- 'workspace:w_1', 'link'
  role         TEXT,                   -- 'full', 'edit', 'comment', 'view'
  PRIMARY KEY (resource_id, principal)
);

CREATE TABLE comments (
  id UUID PRIMARY KEY, block_id UUID, thread_id UUID, author_id UUID,
  body TEXT, created_at TIMESTAMPTZ, resolved BOOLEAN
);`,
    },
    {
      kind: 'text',
      text: '**Why one row per block**, and not one document per page? Because almost every action touches a single block. You edit a paragraph, tick a to-do, move a block to another page, or comment on one. With a row per block, each of those is a small update. Two people editing different paragraphs never touch the same row. And a block moves to another page by updating its `parent_id` and `page_id` (plus `page_id` on any blocks nested inside it). The cost is that a page is now many rows, so loading a page is the thing to optimize.\n\nWhen Priya edits the line "Ship offline mode", one small row changes. When she drags it into the sub-page "Launch plan", the same row gets a new `parent_id` and `page_id`. Nothing else on either page is rewritten.\n\n**Ordering.** Each block’s position among its siblings is a `sort_key` string. Why not plain numbers 1, 2, 3? Inserting at the top would mean renumbering every block below. Sort keys always leave room in between. Say Priya drags a new to-do between "Goals" (key `a0`) and "Ship offline mode" (key `a1`).\n\nHer client picks a key that sorts between them, such as `a0V`. Keys are compared character by character, so `a0` comes before `a0V`, and `a0V` comes before `a1`. Only the new row is written, and no siblings are renumbered. This is called **fractional indexing**, because it’s like picking a fraction between two others.\n\nTwo people inserting at the same spot at once may pick the same key. Ties are broken by block id, so every client shows the same order. Figma described the same idea in a [2017 post](https://www.figma.com/blog/realtime-editing-of-ordered-sequences/): each object has a fraction between 0 and 1, and a new object between two others gets the average of theirs.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'What Notion has published',
      text: 'In [May 2021](https://www.notion.com/blog/data-model-behind-notion), Notion wrote that "everything you see in Notion is a block", each with an id, a type, properties, a parent and a list of its children’s ids. In [October 2021](https://www.notion.com/blog/sharding-postgres-at-notion), it described sharding its Postgres data by workspace id into 480 logical shards on 32 physical databases.',
    },
    {
      kind: 'text',
      text: '**Loading a page quickly.** When someone opens `p_42`, the API service does five things:',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Check access** to the page (usually answered from the permission cache).',
        '**Try the page cache** for `page:p_42` at the latest version. On a hit, return it: no database work at all.',
        '**On a miss, run one indexed query**: `SELECT … FROM blocks WHERE workspace_id = $1 AND page_id = $2 AND deleted_at IS NULL`. Thanks to the `blocks_by_page` index and the shard key, this is a single range scan on a single shard, however many blocks the page has.',
        '**Build the tree** in the API service by grouping rows by `parent_id` and sorting siblings by `sort_key`, then store the result in the cache.',
        '**Return it with its version number.** The client then opens the WebSocket with `since=1287`, so it receives every op committed after the snapshot it loaded and misses nothing in between.',
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Opening "Q3 roadmap"',
        width: 800,
        height: 330,
        nodes: [plPriya, plGateway, plApi, plCollab, plCache, plBlockdb, plOplog],
        edges: [
          { id: 'p-gw', from: 'priya', to: 'gateway' },
          ...archEdges.filter((e) => ['gw-api', 'gw-collab', 'api-cache', 'api-db', 'collab-oplog'].includes(e.id)),
        ],
        steps: [
          {
            title: 'Priya opens the page',
            caption: 'Monday morning, Priya opens "Q3 roadmap". Loading it is an ordinary HTTP request: the gateway checks her session and routes it to an API server.',
            focus: ['priya', 'gateway', 'api'],
            activeEdges: ['p-gw', 'gw-api'],
            packets: [{ path: ['priya', 'gateway', 'api'], label: 'GET /v1/pages/p_42' }],
          },
          {
            title: 'Check access',
            caption: 'First, may Priya see this page at all? The answer usually comes from the permission cache, from an earlier check of the same user and page.',
            focus: ['api'],
            nodeState: { api: { tone: 'busy', badge: 'edit (cached)' } },
            inspect: [{ label: 'Permission check', content: 'u_priya on p_42 → edit   (cached decision)' }],
          },
          {
            title: 'Try the page cache',
            caption: 'Next comes the page cache, at the page’s latest version, 1287. Nobody has opened this version yet, so it’s a miss. On a hit, the API would answer right now, with no database work at all.',
            focus: ['api', 'cache'],
            activeEdges: ['api-cache'],
            packets: [
              { path: ['api', 'cache'], label: 'GET page:p_42' },
              { path: ['cache', 'api'], label: '(nil)', tone: 'data', delay: 1 },
            ],
            nodeState: { cache: { tone: 'warn', badge: 'miss' } },
            inspect: [{ label: 'Cache command', content: lines('GET page:p_42:v1287', '(nil)') }],
          },
          {
            title: 'One indexed query',
            caption: 'On a miss, one query fetches every live block of the page. The index and the shard key make it a single range scan on a single shard, however many blocks the page has.',
            focus: ['api', 'blockdb'],
            activeEdges: ['api-db'],
            packets: [
              { path: ['api', 'blockdb'], label: 'SELECT … p_42' },
              { path: ['blockdb', 'api'], label: '86 rows', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'SELECT id, parent_id, sort_key, type, props, version',
                  'FROM blocks',
                  "WHERE workspace_id = 'w_1' AND page_id = 'p_42'",
                  '  AND deleted_at IS NULL;',
                ),
              },
            ],
          },
          {
            title: 'Build the tree, then cache it',
            caption: 'The API groups the rows by `parent_id` and sorts siblings by `sort_key`. Then it stores the assembled page in the cache, so the next person who opens version 1287 skips the query.',
            focus: ['api', 'cache'],
            activeEdges: ['api-cache'],
            packets: [{ path: ['api', 'cache'], label: 'SET page:p_42', tone: 'data' }],
            nodeState: { api: { tone: 'busy', badge: 'tree built' } },
            inspect: [
              {
                label: 'Assembled page (abridged)',
                content: lines(
                  'p_42 "Q3 roadmap"  version 1287',
                  '  a0  b_1   heading  "Goals"',
                  '  a1  b_7   text     "Ship offline mode"',
                  '  a2  p_88  page     "Launch plan"',
                  '',
                  'SET page:p_42:v1287 <serialized page>',
                ),
              },
            ],
          },
          {
            title: 'Return it with its version',
            caption: 'Priya’s browser gets the blocks plus the version number, 1287, and draws the page. Nested pages such as "Launch plan" arrive only as titles until she opens them.',
            focus: ['api', 'gateway', 'priya'],
            activeEdges: ['gw-api', 'p-gw'],
            packets: [{ path: ['api', 'gateway', 'priya'], label: '200 + v1287', tone: 'response' }],
            nodeState: { priya: { tone: 'ok', badge: 'v1287' } },
            inspect: [{ label: 'Response (abridged)', content: lines('{ "page": { "id": "p_42", "title": "Q3 roadmap",', '            "version": 1287 },', '  "blocks": [ ... ] }') }],
          },
          {
            title: 'Open the editing channel',
            caption: 'Straight away, the client opens its WebSocket and says which version it already has. Without that number, an edit committed while the page was on its way would never reach Priya.',
            focus: ['priya', 'gateway', 'collab'],
            activeEdges: ['p-gw', 'gw-collab'],
            packets: [{ path: ['priya', 'gateway', 'collab'], label: 'WS since=1287' }],
            inspect: [{ label: 'WebSocket upgrade', content: lines('GET /v1/collab?page=p_42&since=1287 HTTP/1.1', 'Upgrade: websocket', 'Connection: Upgrade') }],
          },
          {
            title: 'Catch up from 1287',
            caption: 'The collaboration server reads the op log after 1287. Nobody has edited since that snapshot, so there’s nothing to send. Had Ravi committed an op in that half second, it would be sent first.',
            focus: ['collab', 'oplog'],
            activeEdges: ['collab-oplog'],
            packets: [
              { path: ['collab', 'oplog'], label: 'seq > 1287' },
              { path: ['oplog', 'collab'], label: '0 ops', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: lines('SELECT seq, author_id, ops FROM page_ops', "WHERE page_id = 'p_42' AND seq > 1287", 'ORDER BY seq;              -- 0 rows') }],
          },
          {
            title: 'Priya is live',
            caption: 'The socket is open and Priya is up to date. From now on, every committed edit reaches her over this connection, and her own edits leave the same way. **Load a snapshot by version, then stream everything after it.**',
            focus: ['collab', 'gateway', 'priya'],
            activeEdges: ['gw-collab', 'p-gw'],
            packets: [{ path: ['collab', 'gateway', 'priya'], label: 'live at 1287', tone: 'response' }],
            nodeState: { priya: { tone: 'ok', badge: 'live @1287' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Store small rows, load them with one query, and cache the assembled page.**',
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the collaborative workspace',
        width: 800,
        height: 500,
        nodes: [
          clients,
          { ...cdn, hidden: true },
          { ...storage, hidden: true },
          { ...cache, hidden: true },
          { ...search, hidden: true },
          gateway,
          api,
          { ...collab, hidden: true },
          blockdb,
          { ...oplog, hidden: true },
          { ...pubsub, hidden: true },
          { ...stream, hidden: true },
          { ...indexer, hidden: true },
        ],
        edges: archEdges,
        steps: [
          {
            title: 'Start with pages over HTTP',
            caption:
              'The simplest version: clients load and save pages through a REST API that reads and writes block rows. This covers pages, nesting, comments and permissions. But nobody sees anyone else’s edits until they reload, and two people saving the same page overwrite each other.',
            focus: ['clients', 'gateway', 'api', 'blockdb'],
            activeEdges: ['c-gw', 'gw-api', 'api-db'],
          },
          {
            title: 'Add a page cache',
            caption:
              'Popular pages are opened again and again. Caching the assembled page, keyed by page id and version, turns most page loads into one memory lookup instead of a query plus tree-building ([caching strategies](lesson:caching-strategies)).',
            show: ['cache'],
            focus: ['api', 'cache'],
            activeEdges: ['api-cache'],
          },
          {
            title: 'Add collaboration servers',
            caption:
              'Real-time editing needs a connection that stays open in both directions. WebSockets go to a separate fleet of collaboration servers, so long-lived connections don’t tie up the stateless API servers, and each fleet can grow on its own.',
            show: ['collab'],
            focus: ['gateway', 'collab', 'blockdb'],
            activeEdges: ['gw-collab', 'collab-db'],
          },
          {
            title: 'Add an op log',
            caption:
              'Every edit becomes a numbered op in a per-page log: Kabir’s list from the study group. The log decides the order of concurrent edits, lets a reconnecting client fetch exactly what it missed, and powers history and snapshots.',
            show: ['oplog'],
            focus: ['collab', 'oplog'],
            activeEdges: ['collab-oplog'],
          },
          {
            title: 'Add pub/sub between servers',
            caption:
              'Priya and Ravi may be connected to different collaboration servers. Each server subscribes to a channel for every page its clients have open, so an edit committed on one server reaches the others in milliseconds.',
            show: ['pubsub'],
            focus: ['collab', 'pubsub'],
            activeEdges: ['collab-ps'],
          },
          {
            title: 'Add a change stream',
            caption:
              'Search, notifications and analytics all need to know when a page changed, but none of them may slow down typing. So every committed op is also copied into a durable change stream ([event streaming](lesson:pub-sub-and-event-streaming)) that other features read at their own pace.',
            show: ['stream'],
            focus: ['oplog', 'stream'],
            activeEdges: ['oplog-stream'],
          },
          {
            title: 'Add a search index',
            caption:
              'Searching 50 billion blocks by scanning rows would be hopeless. An [inverted index](lesson:search-and-inverted-indexes) maps each word to the pages containing it, and the API service queries it when someone searches for "roadmap".',
            show: ['search'],
            focus: ['api', 'search'],
            activeEdges: ['api-search'],
          },
          {
            title: 'Add an indexer to keep search fresh',
            caption:
              'An indexer consumes the change stream, waits for a page to go quiet, and re-indexes it. Search lags edits by seconds, which the requirements allow, and editing never waits for indexing.',
            show: ['indexer'],
            focus: ['stream', 'indexer', 'search'],
            activeEdges: ['stream-idx', 'idx-search'],
          },
          {
            title: 'Add object storage for uploads',
            caption:
              'A 2 MB image doesn’t belong in the block database. When Rohan drops a screenshot into a page, his client asks the API for a pre-signed URL and uploads straight to object storage, so large files never pass through our servers. The image block itself only stores the file’s id.',
            show: ['storage'],
            focus: ['clients', 'storage'],
            activeEdges: ['c-st'],
          },
          {
            title: 'Add a CDN for downloads',
            caption:
              'Everyone who opens that page downloads the screenshot. A [CDN](lesson:content-delivery-networks) serves it from a location near each reader and fetches from object storage only on a miss.',
            show: ['cdn'],
            focus: ['clients', 'cdn', 'storage'],
            activeEdges: ['c-cdn', 'cdn-st'],
          },
          {
            title: 'The complete design',
            caption:
              'Two paths share one source of truth. The HTTP path (API service, cache) loads pages, comments, sharing and search. The real-time path (collaboration servers, op log, pub/sub) carries edits. Search, uploads and other background work hang off the side, so they can’t slow editing down.',
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow: a real-time edit' },
    {
      kind: 'text',
      text: 'Priya and Ravi both have the page "Q3 roadmap" (`p_42`) open at version 1287. Priya types " by Q3" at the end of the block "Ship offline mode". At the same moment, Ravi types "Goal: " at the start of the same block. Let’s follow Priya’s edit from her keyboard to Ravi’s screen, and see how both edits end up on both screens.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One edit, from keystroke to every screen',
        width: 800,
        height: 420,
        nodes: [priya, ravi, c1, c2, ps, log, blocks],
        edges: [...rtEdges, { id: 'c2-blocks', from: 'c2', to: 'blocks' }],
        steps: [
          {
            title: 'Priya’s client applies the edit locally',
            caption:
              'The edit appears on Priya’s screen immediately: her client applies the op to its local copy without waiting for the server. The op is marked **pending** until the server confirms it.',
            focus: ['priya'],
            nodeState: { priya: { tone: 'busy', badge: '1 pending' } },
            inspect: [
              {
                label: 'Local op (applied instantly)',
                content: lines(
                  'block b_7 before: "Ship offline mode"',
                  'op: insertText(b_7, pos 17, " by Q3")',
                  'block b_7 after:  "Ship offline mode by Q3"',
                  '',
                  'pending: [clientSeq 57, baseVersion 1287]',
                ),
              },
            ],
          },
          {
            title: 'The op travels over the WebSocket',
            caption:
              'The client sends the op batch to Collab server 1, stating which version it was based on. Keystrokes typed within a short window travel together in one batch.',
            focus: ['priya', 'c1'],
            activeEdges: ['a-c1'],
            packets: [{ path: ['priya', 'c1'], label: 'ops @1287' }],
            inspect: [
              {
                label: 'WebSocket message',
                content: lines(
                  '{ "type": "ops", "pageId": "p_42",',
                  '  "clientId": "c_9", "clientSeq": 57,',
                  '  "baseVersion": 1287,',
                  '  "ops": [{ "op": "insertText", "blockId": "b_7",',
                  '            "pos": 17, "text": " by Q3" }] }',
                ),
              },
            ],
          },
          {
            title: 'Check permission and order the op',
            caption:
              'The server confirms Priya may edit this page (a cached decision) and that the op is valid. Her op is based on 1287, the latest version, so it becomes 1288 unchanged. Had another op already taken 1288, the server would first adjust hers against it (see below).',
            focus: ['c1'],
            nodeState: { c1: { tone: 'busy', badge: 'next: 1288' } },
            inspect: [
              {
                label: 'Server checks',
                content: lines(
                  'permission   u_priya on p_42 → edit (cached)',
                  'valid        block b_7 exists, pos 17 ≤ length 17',
                  'base vs head 1287 == 1287 → no adjustment needed',
                  'assign       version 1288',
                ),
              },
            ],
          },
          {
            title: 'Persist the op and the new block state',
            caption:
              'In one [transaction](lesson:transactions-and-acid) on the workspace’s shard, the server appends the op to the log and updates the block row. If another server claimed 1288 a moment earlier, the primary key rejects the insert, and this server adjusts the op and retries as 1289.',
            focus: ['c1', 'log', 'blocks'],
            activeEdges: ['c1-log', 'c1-blocks'],
            packets: [
              { path: ['c1', 'log'], label: 'INSERT seq 1288', tone: 'data' },
              { path: ['c1', 'blocks'], label: 'UPDATE b_7', tone: 'data' },
            ],
            inspect: [
              {
                label: 'One transaction',
                content: lines(
                  'BEGIN;',
                  'INSERT INTO page_ops (page_id, seq, client_id,',
                  '                      client_seq, author_id, ops)',
                  "VALUES ('p_42', 1288, 'c_9', 57, 'u_priya', '[…]');",
                  'UPDATE blocks',
                  "   SET props = jsonb_set(props, '{text}',",
                  `         '"Ship offline mode by Q3"'),`,
                  '       version = 1288',
                  " WHERE id = 'b_7';",
                  'COMMIT;',
                ),
              },
            ],
          },
          {
            title: 'Acknowledge Priya',
            caption: 'Only after the commit does the server acknowledge. Priya’s client marks the op as confirmed: it is now durable and has a place in the page’s history.',
            focus: ['priya', 'c1'],
            activeEdges: ['a-c1'],
            nodeState: { priya: { tone: 'ok', badge: 'version 1288' }, log: { tone: 'ok', badge: '1288' } },
            packets: [{ path: ['c1', 'priya'], label: 'ack 1288', tone: 'response' }],
            inspect: [{ label: 'WebSocket message', content: '{ "type": "ack", "clientSeq": 57, "version": 1288 }' }],
          },
          {
            title: 'Publish to the page’s channel',
            caption: 'The server publishes the committed op on the channel for page `p_42`. Every collaboration server with a client on this page is subscribed.',
            focus: ['c1', 'ps'],
            activeEdges: ['c1-ps'],
            packets: [{ path: ['c1', 'ps'], label: 'op 1288', tone: 'event' }],
            inspect: [
              {
                label: 'Pub/sub publish',
                content: lines(
                  'PUBLISH page:p_42',
                  '  {"version":1288,"author":"u_priya",',
                  '   "ops":[{"op":"insertText","blockId":"b_7",',
                  '           "pos":17,"text":" by Q3"}]}',
                ),
              },
            ],
          },
          {
            title: 'Pub/sub delivers to Collab server 2',
            caption:
              'Collab server 2 subscribed to `page:p_42` when Ravi opened the page, so it receives the message. Pub/sub does not store messages: if server 2 had missed it, it would notice the gap in version numbers and read the op log.',
            focus: ['ps', 'c2'],
            activeEdges: ['ps-c2'],
            packets: [{ path: ['ps', 'c2'], label: 'op 1288', tone: 'event' }],
          },
          {
            title: 'Forward to Ravi',
            caption: 'Collab server 2 sends the op to Ravi over his WebSocket, along with its version number.',
            focus: ['c2', 'ravi'],
            activeEdges: ['b-c2'],
            packets: [{ path: ['c2', 'ravi'], label: 'op 1288', tone: 'event' }],
          },
          {
            title: 'Ravi’s client adjusts Priya’s op',
            caption:
              'Ravi has his own pending edit, "Goal: " at the start of the block, typed at the same moment. His client adjusts Priya’s op to account for it: her position 17 becomes 23, after his 6 characters. His screen now shows both edits.',
            focus: ['ravi'],
            nodeState: { ravi: { tone: 'busy', badge: '1 pending' } },
            inspect: [
              {
                label: 'Merging on Ravi’s client',
                content: lines(
                  'Ravi’s pending op (base 1287):',
                  '  insertText(b_7, pos 0, "Goal: ")',
                  'Incoming op 1288 from Priya:',
                  '  insertText(b_7, pos 17, " by Q3")',
                  '  shifted past Ravi’s 6 characters → pos 23',
                  '',
                  'Ravi’s screen: "Goal: Ship offline mode by Q3"',
                ),
              },
            ],
          },
          {
            title: 'Ravi’s op reaches the server',
            caption: 'Meanwhile Ravi’s own batch travels to Collab server 2. It was written against version 1287, the same version Priya started from.',
            focus: ['ravi', 'c2'],
            activeEdges: ['b-c2'],
            packets: [{ path: ['ravi', 'c2'], label: 'ops @1287' }],
            inspect: [
              {
                label: 'WebSocket message',
                content: lines(
                  '{ "type": "ops", "pageId": "p_42",',
                  '  "clientId": "c_4", "clientSeq": 112,',
                  '  "baseVersion": 1287,',
                  '  "ops": [{ "op": "insertText", "blockId": "b_7",',
                  '            "pos": 0, "text": "Goal: " }] }',
                ),
              },
            ],
          },
          {
            title: 'Adjust, then commit as 1289',
            caption:
              'Version 1288 is already taken by Priya’s op, which Collab server 2 received a moment ago. So the server adjusts Ravi’s op against it: an insert at position 0 comes before position 17, so it stays at 0. Then it commits the op as 1289, in one transaction as before.',
            focus: ['c2', 'log', 'blocks'],
            activeEdges: ['c2-log', 'c2-blocks'],
            packets: [
              { path: ['c2', 'log'], label: 'INSERT seq 1289', tone: 'data' },
              { path: ['c2', 'blocks'], label: 'UPDATE b_7', tone: 'data' },
            ],
            nodeState: { c2: { tone: 'busy', badge: 'next: 1289' }, log: { tone: 'ok', badge: '1289' } },
            inspect: [
              {
                label: 'Server checks',
                content: lines(
                  'permission   u_ravi on p_42 → edit (cached)',
                  'base vs head 1287 < 1288 → adjust against 1288',
                  'adjusted     insertText(b_7, pos 0, "Goal: ")',
                  '             (pos 0 is before pos 17: no shift)',
                  'assign       version 1289',
                ),
              },
            ],
          },
          {
            title: 'Both screens match',
            caption:
              'Collab server 2 acks Ravi and publishes op 1289, which reaches Priya by the same route her op took to Ravi. Priya applies it at position 0. Both screens show the same text, and neither person waited for the other.',
            focus: ['c2', 'ravi', 'ps', 'c1', 'priya'],
            activeEdges: ['b-c2', 'ps-c2', 'c1-ps', 'a-c1'],
            packets: [
              { path: ['c2', 'ravi'], label: 'ack 1289', tone: 'response' },
              { path: ['c2', 'ps', 'c1', 'priya'], label: 'op 1289', tone: 'event' },
            ],
            nodeState: { ravi: { tone: 'ok', badge: 'version 1289' }, priya: { tone: 'ok', badge: 'version 1289' } },
            inspect: [{ label: 'Both screens', content: lines('block b_7: "Goal: Ship offline mode by Q3"', 'page p_42 at version 1289') }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'That "adjusting" is the friend in the study group shifting your change past their own. It’s the job of [operational transformation (OT) or a CRDT](lesson:real-time-collaboration-crdts). With **OT**, an op written against an old version is transformed against the ops committed since, just as Ravi’s client shifted Priya’s insert. With a **CRDT**, every character carries a unique identity, so concurrent inserts merge to the same result in any order, with no transformation. Either way, the op log’s version numbers give every op one agreed position. That makes catch-up, history and snapshots simple.\n\nIn this design, text inside a block is merged character by character with OT or a CRDT. Simpler properties use the server’s order. If two people change the same checkbox or move the same block, the op with the higher version number wins (last writer wins). That’s a deliberate choice: there’s no sensible way to merge two checkbox values.\n\nA central server makes all this simpler. Figma wrote in [October 2019](https://www.figma.com/blog/how-figmas-multiplayer-technology-works/) that it chose not to use OT; because its server decides the order of changes, it built a simpler system inspired by CRDTs. In this design, the op log plays that role.\n\n**Merge text character by character. For everything else, the higher version number wins.**',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'An optimization: route each page to one server',
      text: 'If the gateway sends every connection for a page to the same collaboration server, chosen by hashing the page id ([consistent hashing](lesson:consistent-hashing)), that server can order ops in memory and only needs pub/sub when a page’s editors span servers. The cost: when servers are added or removed, some pages move and their clients must reconnect.',
    },
    {
      kind: 'think',
      question: 'Why does Priya’s client apply her edit before the server confirms it? What happens if the server rejects it?',
      answer:
        'Waiting for a round trip on every keystroke would make typing feel sluggish, especially on a slow network: 150 ms of delay per character is very noticeable. So the client applies edits optimistically and keeps them in a pending list, like writing in your own copy before calling the change out. Rejections are rare (say, Priya lost edit access a moment ago). When one happens, the client rolls back the pending op, or rebuilds the page from the last confirmed version, and tells Priya why.',
    },
    { kind: 'heading', text: 'Presence and cursors' },
    {
      kind: 'text',
      text: 'The avatars at the top of the page and the colored cursors are **presence**. Presence is short-lived: if a cursor update is lost, the next one replaces it a moment later. So it takes a cheaper path than edits. Clients send cursor updates over the same WebSocket, a few per second at most. Servers forward them through the page’s pub/sub channel but never write them to the op log or the database. Each entry expires if no heartbeat arrives for about 30 seconds, so a closed laptop doesn’t leave a ghost cursor behind.\n\n**Edits go in the log. Cursors never do.**',
    },
    {
      kind: 'code',
      language: 'json',
      code: `{ "type": "presence", "pageId": "p_42", "userId": "u_ravi",
  "cursor": { "blockId": "b_7", "pos": 6 }, "ts": 1795945267312 }`,
    },
    { kind: 'heading', text: 'Key flow: offline edits and reconnect' },
    {
      kind: 'text',
      text: 'Now Ravi steps out of the study group for real. Later that morning his train enters a tunnel while he’s still editing the roadmap. He ticks a to-do and starts typing in another block.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Ravi edits offline, then reconnects',
        width: 800,
        height: 420,
        nodes: [priya, ravi, c1, c2, ps, log],
        edges: rtEdges.filter((e) => e.id !== 'c1-blocks'),
        steps: [
          {
            title: 'Ravi loses his connection',
            caption:
              'Ravi’s train enters a tunnel at version 1290. His client keeps working: each edit is applied locally and queued as a pending op, saved in the browser’s local database (IndexedDB) so it survives a closed tab.',
            hide: ['b-c2'],
            focus: ['ravi'],
            nodeState: { ravi: { tone: 'warn', badge: 'offline', note: '2 pending ops, based on 1290' } },
            inspect: [
              {
                label: 'Ravi’s local queue',
                content: lines(
                  'lastConfirmedVersion: 1290',
                  'pending:',
                  '  58: setChecked(b_12, true)',
                  '  59: insertText(b_9, pos 0, "Draft: ")',
                ),
              },
            ],
          },
          {
            title: 'The page moves on without him',
            caption: 'Priya keeps editing. Her ops are committed as versions 1291 to 1295 as usual. Ravi’s server has nobody to forward them to.',
            focus: ['priya', 'c1', 'log'],
            activeEdges: ['a-c1', 'c1-log'],
            nodeState: { log: { badge: 'head 1295' }, ravi: { tone: 'warn', badge: 'offline' } },
            packets: [
              { path: ['priya', 'c1'], label: 'ops' },
              { path: ['c1', 'log'], label: '1291–1295', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Ravi reconnects',
            caption: 'The connection comes back (possibly to a different server). The client says which version it last confirmed and sends its pending ops again, still based on 1290. It’s the question from the study group: what did I miss after 1290?',
            show: ['b-c2'],
            focus: ['ravi', 'c2'],
            activeEdges: ['b-c2'],
            packets: [{ path: ['ravi', 'c2'], label: 'sync since 1290' }],
            inspect: [
              {
                label: 'Reconnect message',
                content: lines(
                  '{ "type": "sync", "pageId": "p_42", "since": 1290,',
                  '  "pending": [',
                  '    { "clientSeq": 58, "baseVersion": 1290, ... },',
                  '    { "clientSeq": 59, "baseVersion": 1290, ... }',
                  '  ] }',
                ),
              },
            ],
          },
          {
            title: 'Check access again',
            caption:
              'Permissions may have changed while Ravi was away. The server re-checks before accepting anything. If his access had been revoked, it would reject the pending ops, and his client would keep a local copy so his work isn’t silently thrown away.',
            focus: ['c2'],
            nodeState: { c2: { tone: 'busy', badge: 'checking' } },
            inspect: [{ label: 'Permission check', content: 'u_ravi on p_42 → edit   (fresh check, not cached)' }],
          },
          {
            title: 'Read what Ravi missed',
            caption: 'The server reads every op after 1290 from the op log. This is a range scan on the primary key, so it’s fast even for a busy page.',
            focus: ['c2', 'log'],
            activeEdges: ['c2-log'],
            packets: [
              { path: ['c2', 'log'], label: 'seq > 1290' },
              { path: ['log', 'c2'], label: '5 ops', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'SELECT seq, author_id, ops',
                  'FROM page_ops',
                  "WHERE page_id = 'p_42' AND seq > 1290",
                  'ORDER BY seq;',
                  '',
                  '→ 5 rows: 1291 … 1295',
                ),
              },
            ],
          },
          {
            title: 'Merge and commit Ravi’s ops',
            caption:
              'Ravi’s two ops are adjusted against 1291–1295 (with OT) or merged directly (with a CRDT), then committed as 1296 and 1297. If a resend arrives twice, the unique `(client_id, client_seq)` key turns the duplicate into a no-op.',
            focus: ['c2', 'log'],
            activeEdges: ['c2-log'],
            nodeState: { log: { tone: 'ok', badge: 'head 1297' } },
            packets: [{ path: ['c2', 'log'], label: 'INSERT 1296–1297', tone: 'data' }],
          },
          {
            title: 'Ravi catches up',
            caption: 'The server sends Ravi the five ops he missed and acknowledges his two. His client applies them, and his copy now matches version 1297.',
            focus: ['c2', 'ravi'],
            activeEdges: ['b-c2'],
            nodeState: { ravi: { tone: 'ok', badge: 'version 1297' } },
            packets: [{ path: ['c2', 'ravi'], label: '1291–1295 + acks', tone: 'response' }],
          },
          {
            title: 'Priya receives Ravi’s offline work',
            caption: 'Ops 1296 and 1297 travel to Priya by the usual route: pub/sub to her server, then over her WebSocket. Both copies are identical again.',
            focus: ['c2', 'ps', 'c1', 'priya'],
            activeEdges: ['ps-c2', 'c1-ps', 'a-c1'],
            nodeState: { priya: { tone: 'ok', badge: 'version 1297' }, ravi: { tone: 'ok', badge: 'version 1297' } },
            packets: [{ path: ['c2', 'ps', 'c1', 'priya'], label: 'ops 1296–1297', tone: 'event' }],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Conflict rules in this design. These are product decisions; other tools choose differently.',
      columns: ['Situation', 'Outcome'],
      rows: [
        ['Both edit text in the same block', 'Both edits are kept, merged character by character.'],
        ['Both change the same property (a checkbox, a heading level)', 'The op with the higher version number wins.'],
        ['One deletes a block, the other edits it offline', 'The delete wins. The edited text remains in page history and can be restored.'],
        ['Both move the same block to different places', 'The later move (higher version number) wins.'],
        ['Access revoked while offline', 'Pending ops are rejected; the client keeps a local copy and tells the user.'],
      ],
    },
    { kind: 'heading', text: 'Permissions on every read and write' },
    {
      kind: 'text',
      text: 'Access is checked at every entry point: loading a page, opening a WebSocket, every op batch, comments, file downloads, and every search result ([authorization](lesson:authentication-and-authorization)). Grants are stored on pages and **inherited** by everything beneath them. Share "Q3 roadmap" with the engineering group, and they can also open "Launch plan" inside it. A sub-page can be marked to stop inheriting. That’s how one page in a shared area is made private.\n\nEach grant names a **principal**: who the permission is for. It can be one user (`user:u_17`), a group (`group:g_3`), the whole workspace (`workspace:w_1`) or anyone with the link (`link`).\n\nTo check access, the server walks from the page up through its ancestors. Page trees are rarely more than a few dozen levels deep. On the way, it collects the grants that match the user, their groups and their workspace. It stops at any page that doesn’t inherit. Then it takes the most generous role it found.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Does Ravi have access to p_88? `WITH RECURSIVE` repeats the second SELECT, climbing one level per round, until it reaches the root. Then the grants are joined. The result is cached per (user, page).',
      code: `WITH RECURSIVE ancestors (id, parent_id, depth) AS (
  SELECT id, parent_id, 0 FROM blocks WHERE id = 'p_88'
  UNION ALL
  SELECT b.id, b.parent_id, a.depth + 1
  FROM blocks b JOIN ancestors a ON b.id = a.parent_id
)
SELECT a.depth, p.resource_id, p.principal, p.role
FROM ancestors a
JOIN permissions p ON p.resource_id = a.id
WHERE p.principal IN ('user:u_ravi', 'group:g_eng', 'workspace:w_1')
ORDER BY a.depth;
-- depth 1 | p_42 | group:g_eng | edit   → Ravi can edit p_88`,
    },
    {
      kind: 'text',
      text: 'Checks happen constantly, so their results are cached per (user, page) for a short time. When a grant changes, the API publishes a permission-change event: caches drop the affected entries, and collaboration servers re-check the users connected to affected pages and close the WebSocket of anyone who lost access. That’s how revocation takes effect within seconds, rather than whenever a cache entry happens to expire.\n\nAn alternative is to store each page’s full ancestor path on the row, which makes a check a single lookup. The cost shows up when a page moves: every page beneath it needs a new path, and for a large subtree that’s a big, risky write. Walking parent pointers and caching the result keeps moves cheap.\n\n**Grants flow down the tree. Checks walk up it, and the answer is cached.**',
    },
    {
      kind: 'think',
      question: 'The search index returns the 20 best matches for "salary". How do you make sure none of them are pages the user can’t see?',
      answer:
        'Filter in two layers. First, the indexer stores each page together with the list of principals allowed to see it (`user:…`, `group:…`, `workspace:…`), and every query filters on the caller’s principals, so the index itself only returns candidates the user should be able to see. Second, because that list can be a few seconds stale after a permission change, the API re-checks each of the 20 results with the authoritative permission check before returning them and drops any that fail. The first layer keeps queries efficient; the second guarantees nothing leaks.',
    },
    { kind: 'heading', text: 'Deep dives' },
    {
      kind: 'text',
      text: '**Large pages.** A page with 20,000 blocks shouldn’t have to arrive all at once. The API returns the first screenful of top-level blocks plus a cursor, and the client loads the rest as the user scrolls, rendering only the blocks on screen (virtualized rendering). Nested pages are never loaded until opened. Each op batch has a size limit, so pasting a huge document becomes many batches rather than one giant message.\n\n**Search freshness.** Re-indexing a page on every keystroke would waste most of the indexer’s work. Instead, the indexer debounces: it waits until a page has had no edits for a few seconds (and never longer than about a minute on a busy page), then re-indexes it once. The lag between the newest change and the indexer’s position is a metric with an alert, because a stuck indexer is otherwise invisible. When a permission changes on a page, every page beneath it needs its allowed-principals list updated; a background job re-indexes the subtree, and the API’s re-check covers the gap until it finishes.\n\n**Undo.** In a shared document, undo must not revert other people’s work. Each client keeps its own undo stack of the **inverse** of its own ops. Undoing creates a new op (for example "delete the 6 characters I inserted") that is adjusted against everything committed since, exactly like a late-arriving edit, and then committed normally. Undo is therefore a new forward edit, not a rewind of the log. "Restore a previous version of this page" is a different feature built on snapshots.',
    },
    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'list',
      items: [
        '**Batch ops.** Clients group keystrokes typed within a short window (tens to a few hundred milliseconds) into one op batch, and servers can group several batches into one database transaction. This cuts the number of messages and database writes considerably, with no delay anyone notices.',
        '**Snapshots and op log compaction.** Every 1,000 ops, or when a page goes quiet, a background job writes a snapshot of the page at version N to object storage. Loading becomes "latest snapshot plus the ops after it", and raw ops older than a retention window (say 30 days) are deleted, keeping periodic snapshots for version history. Without this, the log would grow by about 73 TB a year (200 GB × 365).',
        '**Shard by workspace.** A page, its blocks, its op log and its permissions all live on one shard, so a page load is one query and an edit is one local transaction. The weakness is a very large workspace becoming a hot shard ([hot spots](lesson:sharding)); such workspaces get dedicated shards. Guests from other workspaces need no cross-shard joins, because sharing is just a permission row on the page’s own shard.',
        '**Cache by version.** Cache keys include the page version (`page:p_42:v1297`), so an edit never needs to invalidate a cache entry: the next load simply asks for the new version.',
        '**Fan-out for popular pages.** A company-wide announcement might have 5,000 people viewing it while two people edit. Servers batch outgoing ops to viewers (for example, every 100 ms) instead of sending one message per op per viewer.',
        '**Connection draining on deploys.** Restarting a collaboration server disconnects thousands of clients at once. Drain servers one at a time: stop sending them new connections and let clients move off ([deployment strategies](lesson:deployment-strategies)). Clients reconnect with randomized backoff ([retries and backoff](lesson:timeouts-retries-and-backoff)), so reconnections don’t arrive as one spike.',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Storage unit', 'One row per block', 'One document per page', 'Small, independent edits and block moves. Costs many rows per page, solved with an index, snapshots and a cache.'],
        ['Merging text', 'OT or a CRDT, ordered by the op log', 'Lock a block while someone edits it', 'Nobody waits for anyone. Costs real algorithmic complexity on client and server.'],
        ['Ordering', 'Any server; the op log’s primary key decides', 'One owner server per page', 'Simple failover. Costs occasional retries on conflict; per-page routing is an optimization on top.'],
        ['Search', 'Asynchronous indexing', 'Update the index inside each edit', 'Editing stays fast and keeps working if search is down. Results lag by seconds.'],
        ['Permission checks', 'Walk the tree, cache the result', 'Store full ancestor paths', 'Cheap page moves. Costs a few extra lookups on a cache miss.'],
        ['Offline', 'Local queue, merge on reconnect', 'Read-only when offline', 'People keep working on planes and trains. Costs conflict rules and more complex clients.'],
      ],
    },
  ],
  takeaways: [
    'Store each block as its own row with a parent id and a sort key. A page loads with one indexed query on one shard, and the assembled page is cached by version.',
    'Edits are small ops: applied locally first, sent over a WebSocket, numbered by a per-page op log, saved, then broadcast to other servers through pub/sub.',
    'OT or a CRDT merges concurrent text edits. Simple properties use last-writer-wins by version number.',
    'Offline clients queue ops locally. On reconnect they fetch missed ops from the log and merge their own, and a unique client sequence drops duplicate resends.',
    'Check permissions on every read, write and search result. Inherited grants are found by walking up the page tree, cached, and invalidated by events.',
    'Snapshots with op log compaction, op batching and sharding by workspace keep the system fast as it grows.',
  ],
  references: [
    {
      title: 'The data model behind Notion\'s flexibility',
      url: 'https://www.notion.com/blog/data-model-behind-notion',
      source: 'Notion',
      note: 'How Notion models everything as blocks with ids, types, properties, content and parents. Intermediate.',
    },
    {
      title: 'Herding elephants: Lessons learned from sharding Postgres at Notion',
      url: 'https://www.notion.com/blog/sharding-postgres-at-notion',
      source: 'Notion',
      note: 'Why and how Notion sharded by workspace id, including the migration. Advanced.',
    },
    {
      title: 'How Figma\'s multiplayer technology works',
      url: 'https://www.figma.com/blog/how-figmas-multiplayer-technology-works/',
      source: 'Figma',
      note: 'Why Figma chose a CRDT-inspired design with a central server instead of OT, explained by a co-founder. Intermediate.',
    },
    {
      title: 'Realtime editing of ordered sequences',
      url: 'https://www.figma.com/blog/realtime-editing-of-ordered-sequences/',
      source: 'Figma',
      note: 'Fractional indexing for ordering siblings without renumbering. Intermediate.',
    },
  ],
  explainIt:
    'Pages are trees of blocks, stored one row per block with a parent id and a fractional sort key, sharded by workspace so a page loads with one indexed query and is cached by version.\n\nEdits are small ops. The client applies them locally and sends them over a WebSocket to a collaboration server. The server checks permission, appends the op to a per-page log with the next version number, and updates the block in the same transaction. Then it acknowledges the op and broadcasts it through a pub/sub channel to the other servers. Concurrent text edits are merged with OT or a CRDT, and offline clients queue ops and catch up from the log on reconnect. Permissions are inherited down the page tree, checked on every read, write and search result, and cached with event-driven invalidation. To scale, I batch ops, compact the log into snapshots, and keep search and uploads off the editing path.',
});
