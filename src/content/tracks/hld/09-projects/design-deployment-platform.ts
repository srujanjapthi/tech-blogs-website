import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Architecture nodes. Top half: control plane (build and record deployments).
// Bottom half: data plane (serve traffic).
// ---------------------------------------------------------------------------

const dev: DiagramNode = {
  id: 'dev',
  label: 'Developer',
  sublabel: 'git push',
  kind: 'user',
  x: 64,
  y: 55,
  w: 116,
  info: 'A developer pushing commits. They never upload files by hand: every push to the connected repository becomes a deployment.',
};

const git: DiagramNode = {
  id: 'git',
  label: 'Git provider',
  sublabel: 'hosts the repo',
  kind: 'git',
  x: 229,
  y: 55,
  w: 138,
  info: 'Where the code lives. When the platform is connected to a repository, the provider sends a **webhook** (an HTTP POST) to the platform on every push.',
};

const api: DiagramNode = {
  id: 'api',
  label: 'Deploy API',
  sublabel: 'control plane',
  kind: 'server',
  x: 402,
  y: 55,
  info: 'The control plane’s front door. Receives webhooks and dashboard calls, creates deployment records, queues builds, promotes and rolls back deployments, and publishes routing changes.',
};

const queue: DiagramNode = {
  id: 'queue',
  label: 'Build queue',
  sublabel: 'jobs + status',
  kind: 'queue',
  x: 572,
  y: 55,
  info: 'Buffers build jobs so a burst of pushes waits in line instead of overwhelming the workers ([message queues](lesson:message-queues)). Workers also report results back through it.',
};

const workers: DiagramNode = {
  id: 'workers',
  label: 'Build workers',
  sublabel: 'one microVM each',
  kind: 'container',
  x: 572,
  y: 170,
  w: 150,
  info: 'Run untrusted customer build scripts. Each build gets a fresh, isolated microVM with CPU, memory, disk and time limits, destroyed when the build ends.',
};

const config: DiagramNode = {
  id: 'config',
  label: 'Routing config',
  sublabel: 'host → deployment',
  kind: 'database',
  x: 229,
  y: 170,
  w: 156,
  info: 'A small, versioned table mapping every hostname to the deployment it serves. The control plane writes it; every edge location keeps a full copy in memory.',
};

const deploydb: DiagramNode = {
  id: 'deploydb',
  label: 'Deployments',
  sublabel: 'database',
  kind: 'database',
  x: 402,
  y: 170,
  info: 'The source of truth for projects, deployments, domains and encrypted environment variables. Only the control plane reads and writes it.',
};

const storage: DiagramNode = {
  id: 'storage',
  label: 'Artifacts',
  sublabel: 'object storage',
  kind: 'storage',
  x: 520,
  y: 285,
  w: 140,
  info: 'Build outputs in [object storage](lesson:object-storage), stored by content hash and never modified. A deployment is a manifest that maps paths to hashes, so unchanged files are shared between deployments.',
};

const buildcache: DiagramNode = {
  id: 'buildcache',
  label: 'Build cache',
  sublabel: 'per project',
  kind: 'cache',
  x: 716,
  y: 55,
  info: 'Saved package downloads and intermediate build outputs, keyed by a hash of their inputs (such as the lockfile). With a warm cache, installing dependencies needs no downloads and finishes much faster.',
};

const visitors: DiagramNode = {
  id: 'visitors',
  label: 'Visitors',
  sublabel: 'anywhere',
  kind: 'user',
  x: 62,
  y: 395,
  w: 110,
  info: 'People opening the deployed sites, from anywhere in the world.',
};

const edge: DiagramNode = {
  id: 'edge',
  label: 'Edge network',
  sublabel: 'CDN + routing',
  kind: 'cdn',
  x: 229,
  y: 395,
  w: 146,
  info: 'Hundreds of locations close to users ([CDN](lesson:content-delivery-networks)). Each one terminates TLS ([TLS termination](lesson:load-balancers)), looks up the hostname in its local routing table, serves static files from cache, and forwards dynamic requests to functions.',
};

const functions: DiagramNode = {
  id: 'functions',
  label: 'Functions',
  sublabel: 'serverless',
  kind: 'function',
  x: 410,
  y: 395,
  info: 'Serverless functions for dynamic routes such as `/api/checkout`. The customer uploads only the function code. The platform starts instances when requests arrive and stops them when idle. Their code is part of the immutable deployment, so a rollback rolls functions back too.',
};

const logs: DiagramNode = {
  id: 'logs',
  label: 'Logs',
  sublabel: 'pipeline + store',
  kind: 'monitor',
  x: 410,
  y: 490,
  w: 150,
  info: 'Collects build logs, request logs and function output, partitioned by project, for live tailing, search and metrics ([observability](lesson:observability)).',
};

const archEdges: DiagramEdge[] = [
  { id: 'dev-git', from: 'dev', to: 'git' },
  { id: 'git-api', from: 'git', to: 'api' },
  { id: 'api-queue', from: 'api', to: 'queue', both: true },
  { id: 'queue-workers', from: 'queue', to: 'workers', both: true },
  { id: 'workers-cache', from: 'workers', to: 'buildcache', both: true },
  { id: 'workers-storage', from: 'workers', to: 'storage' },
  { id: 'api-db', from: 'api', to: 'deploydb' },
  { id: 'api-config', from: 'api', to: 'config' },
  { id: 'config-edge', from: 'config', to: 'edge' },
  { id: 'vis-edge', from: 'visitors', to: 'edge', both: true },
  { id: 'edge-storage', from: 'edge', to: 'storage' },
  { id: 'edge-fn', from: 'edge', to: 'functions' },
  { id: 'fn-storage', from: 'functions', to: 'storage', dashed: true },
  { id: 'edge-logs', from: 'edge', to: 'logs', dashed: true },
  { id: 'fn-logs', from: 'functions', to: 'logs', dashed: true },
];

const pick = (...ids: string[]) => archEdges.filter((e) => ids.includes(e.id));

// ---------------------------------------------------------------------------
// Function request diagram nodes (800 x 290)
// ---------------------------------------------------------------------------

const fnVisitors: DiagramNode = { ...visitors, x: 70, y: 145 };
const fnEdge: DiagramNode = { ...edge, x: 255, y: 145 };
const fnHost: DiagramNode = {
  ...functions,
  label: 'Function host',
  sublabel: 'nearby region',
  w: 150,
  x: 475,
  y: 145,
  info: 'Runs serverless function instances in sandboxes. It starts an instance when a request arrives and none is warm, and stops instances that stay idle.',
};
const fnStorage: DiagramNode = { ...storage, x: 690, y: 145 };

// ---------------------------------------------------------------------------
// Rollback diagram nodes
// ---------------------------------------------------------------------------

const rbNodes: DiagramNode[] = [
  {
    id: 'owner',
    label: 'Site owner',
    sublabel: 'dashboard',
    kind: 'user',
    x: 80,
    y: 80,
    w: 126,
    info: 'The person responsible for the site, using the dashboard or CLI.',
  },
  { ...api, label: 'Platform API', w: 140, x: 300, y: 80 },
  { ...deploydb, x: 540, y: 80 },
  { ...config, x: 540, y: 230 },
  { ...edge, x: 300, y: 230 },
  { ...visitors, x: 80, y: 230 },
];

const rbEdges: DiagramEdge[] = [
  { id: 'o-api', from: 'owner', to: 'api' },
  { id: 'api-db', from: 'api', to: 'deploydb' },
  { id: 'api-config', from: 'api', to: 'config' },
  { id: 'config-edge', from: 'config', to: 'edge' },
  { id: 'vis-edge', from: 'visitors', to: 'edge', both: true },
];

// ---------------------------------------------------------------------------
// Custom domain diagram nodes
// ---------------------------------------------------------------------------

const domNodes: DiagramNode[] = [
  rbNodes[0]!,
  { ...api, label: 'Platform API', w: 140, x: 300, y: 80 },
  {
    id: 'ca',
    label: 'Cert authority',
    sublabel: 'speaks ACME',
    kind: 'auth',
    x: 600,
    y: 80,
    w: 160,
    info: 'A certificate authority that issues TLS certificates automatically through the **ACME** protocol (RFC 8555), as Let’s Encrypt does. It only issues after the requester proves control of the domain.',
  },
  {
    id: 'dns',
    label: 'DNS provider',
    sublabel: 'acme.example',
    kind: 'dns',
    x: 80,
    y: 220,
    w: 140,
    info: 'Hosts the customer’s DNS zone ([DNS](lesson:ip-addresses-and-dns)). Only the domain owner can add records here, which is what makes DNS records good proof of ownership.',
  },
  {
    id: 'certs',
    label: 'Cert store',
    sublabel: 'encrypted keys',
    kind: 'auth',
    x: 600,
    y: 220,
    w: 140,
    info: 'Stores certificates and their private keys, encrypted at rest, and tracks expiry dates so renewal runs automatically.',
  },
  { ...edge, x: 300, y: 360 },
  { ...visitors, x: 80, y: 360 },
];

const domEdges: DiagramEdge[] = [
  { id: 'o-api', from: 'owner', to: 'api' },
  { id: 'o-dns', from: 'owner', to: 'dns' },
  { id: 'api-dns', from: 'api', to: 'dns' },
  { id: 'api-ca', from: 'api', to: 'ca', label: 'ACME' },
  { id: 'ca-edge', from: 'ca', to: 'edge' },
  { id: 'api-certs', from: 'api', to: 'certs' },
  { id: 'certs-edge', from: 'certs', to: 'edge' },
  { id: 'api-edge', from: 'api', to: 'edge', label: 'config' },
  { id: 'vis-edge', from: 'visitors', to: 'edge', both: true },
  { id: 'vis-dns', from: 'visitors', to: 'dns' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Friday, 5:40 pm. Asha has redesigned the pricing table on her company’s website, and she wants her manager to see it before the weekend. She types `git push`. Two minutes later, a link appears on her pull request. Her manager opens it on his phone in a cab, replies "looks good", and Asha merges. A couple of minutes after that, the new page is live on `acme.example`, with HTTPS, for visitors everywhere. And if checkout breaks on Monday morning, one click rolls it back in seconds.\n\nThat’s a modern deployment platform: it turns `git push` into a live, global website. Every push builds automatically, and every branch and commit gets its own preview URL.\n\nBehind that simple experience sit some serious problems. You have to run thousands of strangers’ build scripts safely on shared machines. You have to serve millions of sites from hundreds of locations. And you have to switch a site to a new version atomically, everywhere at once. You met pipelines in [CI/CD Pipelines and Environments](lesson:ci-cd-and-environments); this platform runs one for every customer. Let’s design it with the [nine-step framework](lesson:system-design-framework).',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'This is a design *in the style of* Vercel-like or Netlify-like platforms, assembled from the concepts in this course. It doesn’t describe how any particular company builds its product.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A cloud kitchen with many outlets',
      text: 'Think of a cloud kitchen chain. You hand in a recipe. The central kitchen cooks it at a clean station that’s scrubbed down afterwards, so nothing from the last order gets into yours. The result is written up as a numbered recipe card that’s never edited again, so the dish comes out the same way every time. Before it goes on the menu, the owner gets a tasting plate.\n\nThe chain serves from outlets all over the city. A board in each outlet says which card is today’s menu. To launch a new recipe, head office sends the new card to every outlet, and each one swaps its board in one go. For a few seconds some outlets have the new card and some the old, but no plate is ever half of each. If customers complain, head office puts yesterday’s card back up. It’s still in the binder.',
    },
    {
      kind: 'table',
      caption: 'Each part of the cloud kitchen has a partner in the design.',
      columns: ['At the cloud kitchen', 'On the platform'],
      rows: [
        ['Handing in a new recipe', 'Pushing a commit'],
        ['A clean station, scrubbed after every order', 'A fresh microVM for each build, destroyed afterwards'],
        ['Masala ground last time, reused if the recipe asks for the same', 'The build cache, keyed by the lockfile'],
        ['A numbered recipe card that’s never edited', 'An immutable deployment with its own id'],
        ['The owner’s tasting plate', 'A preview URL'],
        ['The board in each outlet', 'The routing table at each edge location'],
        ['Swapping the card on every board', 'Promoting a deployment: one pointer change'],
        ['Putting yesterday’s card back up', 'Rollback'],
      ],
    },
    {
      kind: 'text',
      text: '**Build it once, never change it, and deploy by switching a pointer.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Deployment', meaning: 'The immutable result of one build: a set of files and functions for one commit, with its own id (`dep_8k2P`). It’s never changed after it’s created.' },
        { term: 'Preview deployment', meaning: 'A deployment of a branch or commit with its own URL, for review before merging.' },
        { term: 'Artifact', meaning: 'A file produced by a build (HTML, JavaScript, images, function bundles).' },
        { term: 'Control plane / data plane', meaning: 'The control plane builds and configures (API, queue, workers, database). The data plane serves traffic (edge, functions). Keeping them separate means a control plane outage doesn’t take sites down.' },
        { term: 'microVM', meaning: 'A stripped-down virtual machine that boots in a fraction of a second. Containers share the host’s kernel, so one kernel bug can expose them all ([Containers, VMs and Orchestration](lesson:containers-and-orchestration)). A microVM runs its own kernel, as a full VM does, so it keeps that strong isolation. Yet it starts almost as fast as a container.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Out of scope: managed databases, analytics products, team billing, and the details of function runtimes.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', 'Connect a Git repository. **Every push triggers a build.**'],
        ['Functional', 'Every commit gets a **unique preview URL**; every branch gets a URL that follows its latest commit.'],
        ['Functional', 'Pushing to the production branch deploys to production, served on **custom domains with automatic HTTPS**.'],
        ['Functional', '**Instant rollback** to any previous deployment.'],
        ['Functional', '**Logs**: live build logs, plus request and function logs.'],
        ['Functional', '**Environment variables and secrets**, separate for preview and production.'],
        ['Functional', '**Serverless functions** for dynamic routes, at a high level.'],
        ['Latency', 'Static files served from a location near the visitor. A build starts within seconds of a push.'],
        ['Availability', 'Serving at 99.99%, and it must keep working even if the build system is down.'],
        ['Consistency', 'Deploys are **atomic**: a visitor never gets a mix of old and new files from one deployment switch.'],
        ['Security', 'Builds are isolated: one customer’s build can never read another customer’s code, secrets or artifacts.'],
        ['Cost', 'Builds are the largest compute cost, so they must be cached and limited fairly.'],
      ],
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'code',
      language: 'text',
      caption: 'Assumptions chosen for this exercise, then the arithmetic. All results are rounded.',
      code: `Assumptions
  Builds              500,000 per day across all projects
  Build time          2 minutes average, 4 vCPUs each
  Deployment output   50 MB average (static files + function bundles)
  New unique data     10% per deployment (most files are unchanged)
  Requests served     10 billion per day across all sites
  Edge cache hits     85% of requests
  Peak                3× the average

Builds      500,000 ÷ 86,400 ≈ 5.8 per second, peak ≈ 17.4 per second
Concurrent  rate × duration (Little’s law): 5.8/s × 120 s ≈ 700
            builds running on average, peak ≈ 17.4 × 120 ≈ 2,100
vCPUs       2,100 × 4 ≈ 8,400 vCPUs at peak
Artifacts   500,000 × 50 MB = 25 TB per day produced,
            ~2.5 TB per day actually new after deduplication
Requests    10B ÷ 86,400 ≈ 116,000/s average, peak ≈ 350,000/s
Past edge   15% of peak ≈ 52,000/s reach functions or storage
Logs        10B requests × ~500 B ≈ 5 TB of request logs per day`,
    },
    {
      kind: 'list',
      items: [
        '**The build fleet is the main compute cost.** The concurrency line uses [Little’s law](lesson:latency-and-throughput): work in progress equals arrival rate times how long each item takes. A vCPU is one virtual processor core. The fleet must grow and shrink with the queue, and enforce fair limits per team.',
        '**Deduplication keeps artifacts manageable.** Storing only new files cuts writes tenfold, and old preview deployments can expire.',
        '**Serving must come from the edge.** 350,000 requests per second couldn’t all go to one central origin, and 85% never need to.',
        '**Logs outweigh artifacts.** Request logs need a streaming pipeline and short retention.',
      ],
    },
    {
      kind: 'text',
      text: '**Builds eat the compute. Serving needs the reach.**',
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'table',
      columns: ['Endpoint', 'Purpose'],
      rows: [
        ['`POST /v1/webhooks/git`', 'Called by the Git provider on every push. Signed with a shared secret.'],
        ['`GET /v1/deployments/{id}`', 'State (`QUEUED`, `BUILDING`, `READY`, `ERROR`), URLs and timings.'],
        ['`GET /v1/deployments/{id}/logs?follow=true`', 'Build logs, streamed while the build runs ([SSE](lesson:real-time-communication)).'],
        ['`POST /v1/projects/{id}/promote`', 'Point production domains at a given deployment.'],
        ['`POST /v1/projects/{id}/rollback`', 'Point production domains back at an earlier deployment.'],
        ['`POST /v1/projects/{id}/domains`', 'Add a custom domain; returns the DNS records to create.'],
        ['`PUT /v1/projects/{id}/env/{key}`', 'Set an environment variable for preview, production or both. Values are write-only: the API never returns a secret.'],
      ],
    },
    { kind: 'heading', text: 'Data model' },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Control plane tables. The routing config that edges use is derived from the domains and deployments tables.',
      code: `CREATE TABLE deployments (
  id            TEXT PRIMARY KEY,       -- 'dep_8k2P'
  project_id    TEXT NOT NULL,
  git_sha       TEXT NOT NULL,
  git_ref       TEXT NOT NULL,          -- 'refs/heads/pricing'
  target        TEXT NOT NULL,          -- 'preview' or 'production'
  state         TEXT NOT NULL,          -- QUEUED, BUILDING, READY, ERROR
  manifest_key  TEXT,                   -- object key of the file manifest
  created_at    TIMESTAMPTZ NOT NULL,
  ready_at      TIMESTAMPTZ
);

CREATE TABLE domains (
  name           TEXT PRIMARY KEY,      -- 'shop.acme.example'
  project_id     TEXT NOT NULL,
  verified       BOOLEAN NOT NULL,
  deployment_id  TEXT,                  -- what this domain serves now
  cert_id        TEXT
);

CREATE TABLE env_vars (
  project_id  TEXT,
  key         TEXT,                     -- 'DATABASE_URL'
  target      TEXT,                     -- 'preview' or 'production'
  ciphertext  BYTEA NOT NULL,           -- encrypted; never stored in plain text
  PRIMARY KEY (project_id, key, target)
);`,
    },
    {
      kind: 'code',
      language: 'json',
      caption: 'A deployment manifest, stored in object storage. Every file is addressed by the hash of its content, so a file shared by 1,000 deployments is stored once.',
      code: `{
  "deployment": "dep_8k2P",
  "files": {
    "/index.html":            "sha256:4be1…",
    "/pricing/index.html":    "sha256:91c0…",
    "/assets/app.3f9a1c.js":  "sha256:3f9a…"
  },
  "functions": {
    "/api/checkout":          "sha256:c7d2…"
  }
}`,
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the deployment platform',
        width: 800,
        height: 520,
        nodes: [
          dev,
          git,
          api,
          { ...queue, hidden: true },
          { ...workers, hidden: true },
          { ...config, hidden: true },
          { ...deploydb, hidden: true },
          { ...storage, hidden: true },
          { ...buildcache, hidden: true },
          { ...visitors, hidden: true },
          { ...edge, hidden: true },
          { ...functions, hidden: true },
          { ...logs, hidden: true },
        ],
        edges: archEdges,
        steps: [
          {
            title: 'A push triggers a webhook',
            caption:
              'Everything starts with the Git provider. When the platform is connected to a repository, every push makes the provider send a **webhook** to the Deploy API: an HTTP POST to a URL the platform registered, saying which branch moved to which commit.',
            focus: ['dev', 'git', 'api'],
            activeEdges: ['dev-git', 'git-api'],
          },
          {
            title: 'Add a build queue',
            caption:
              'Builds take minutes and arrive in bursts: a team merging ten pull requests before lunch sends ten pushes in a minute. So the API never builds anything itself. It puts a job on a [queue](lesson:message-queues), which holds the burst until there’s capacity.',
            show: ['queue'],
            focus: ['api', 'queue'],
            activeEdges: ['api-queue'],
          },
          {
            title: 'Add isolated build workers',
            caption:
              'A pool of workers takes jobs from the queue one at a time. A build runs the customer’s own scripts, which could be hostile. So each job gets a fresh, isolated **microVM**, a stripped-down virtual machine with its own kernel. Like the kitchen’s clean station, it’s scrubbed away when the build ends.',
            show: ['workers'],
            focus: ['queue', 'workers'],
            activeEdges: ['queue-workers'],
          },
          {
            title: 'Add a build cache',
            caption:
              'Most pushes change a few lines, yet a clean build downloads every dependency again. Workers restore saved package downloads and build outputs keyed by a hash of their inputs. The main input is the **lockfile** (`package-lock.json`), which pins the exact version of every dependency. Same lockfile, same packages, so the saved copy can be reused. This can cut build time a lot.',
            show: ['buildcache'],
            focus: ['workers', 'buildcache'],
            activeEdges: ['workers-cache'],
          },
          {
            title: 'Add artifact storage',
            caption:
              'Build outputs go to [object storage](lesson:object-storage), addressed by **content hash**. Each file is stored under the SHA-256 hash of its bytes, so identical files get the same key. Files are never modified. If Asha’s push changes only the pricing page, the other files already exist, so only a handful are uploaded.',
            show: ['storage'],
            focus: ['workers', 'storage'],
            activeEdges: ['workers-storage'],
          },
          {
            title: 'Add a deployments database',
            caption:
              'Each build becomes a deployment record: which commit, which branch, preview or production, its state, and where its manifest lives. This is the control plane’s source of truth.',
            show: ['deploydb'],
            focus: ['api', 'deploydb'],
            activeEdges: ['api-db'],
          },
          {
            title: 'Add a routing config',
            caption:
              'Something must decide which deployment a hostname serves. A small, versioned routing table maps every hostname to one deployment id. It’s the board in each outlet: changing that mapping is how deploys and rollbacks happen.',
            show: ['config'],
            focus: ['api', 'config'],
            activeEdges: ['api-config'],
          },
          {
            title: 'Add the edge network',
            caption:
              'Visitors connect to the nearest edge location. Each holds a copy of the routing table, so it can look up any hostname locally, then serve files from its cache or fetch them from artifact storage on a miss.',
            show: ['visitors', 'edge'],
            focus: ['visitors', 'edge', 'config', 'storage'],
            activeEdges: ['vis-edge', 'config-edge', 'edge-storage'],
          },
          {
            title: 'Add functions for dynamic routes',
            caption:
              'Requests for dynamic routes, such as `/api/checkout`, need code to run. They go to **serverless functions**: the platform keeps the function’s code and starts an instance only when requests arrive, so customers never run servers. A function’s code is part of the deployment, loaded from artifact storage when a new instance starts.',
            show: ['functions'],
            focus: ['edge', 'functions', 'storage'],
            activeEdges: ['edge-fn', 'fn-storage'],
          },
          {
            title: 'Add a log pipeline',
            caption:
              'Edges and functions stream request logs and function output into a log pipeline partitioned by project. Build logs flow the same way. Customers can tail them live or search recent history.',
            show: ['logs'],
            focus: ['edge', 'functions', 'logs'],
            activeEdges: ['edge-logs', 'fn-logs'],
          },
          {
            title: 'Two planes',
            caption:
              'The top half is the **control plane**: it builds and records deployments. The bottom half is the **data plane**: it serves traffic using only the routing config and immutable artifacts. If the whole control plane went down, every site would keep serving; only new deploys would wait. Head office can close for the day, and every outlet still serves today’s menu.',
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow: from git push to a built deployment' },
    {
      kind: 'text',
      text: 'Back to Friday evening. Asha pushes a commit to the `pricing` branch of the `acme/web` project. Let’s follow it until its files are safely stored. Commit hashes are shortened here, and the webhook is simplified: real formats vary by Git provider.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Push to build',
        width: 800,
        height: 330,
        nodes: [dev, git, api, queue, workers, deploydb, storage, buildcache],
        edges: pick('dev-git', 'git-api', 'api-queue', 'queue-workers', 'workers-cache', 'workers-storage', 'api-db'),
        steps: [
          {
            title: 'Asha pushes a commit',
            caption: 'An ordinary push to a feature branch. Nothing about it is specific to the platform.',
            focus: ['dev', 'git'],
            activeEdges: ['dev-git'],
            packets: [
              { path: ['dev', 'git'], label: 'git push' },
              { path: ['git', 'dev'], label: 'pushed', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Terminal',
                content: lines(
                  '$ git commit -m "New pricing table"',
                  '$ git push origin pricing',
                  'To git.example.com:acme/web.git',
                  '   4d81b0a..9f2c1e7  pricing -> pricing',
                ),
              },
            ],
          },
          {
            title: 'The Git provider sends a webhook',
            caption:
              'The provider POSTs a push event to the Deploy API. It signs the body with an **HMAC**: a hash computed from the body mixed with a secret that only the provider and the platform know. Anyone can send a POST to the webhook URL, but only the real provider can produce a matching signature, so the API can reject forged requests.',
            focus: ['git', 'api'],
            activeEdges: ['git-api'],
            packets: [{ path: ['git', 'api'], label: 'webhook: push' }],
            inspect: [
              {
                label: 'Webhook (simplified)',
                content: lines(
                  'POST /v1/webhooks/git HTTP/1.1',
                  'Content-Type: application/json',
                  'X-Signature: sha256=5c1f…   (HMAC of the body)',
                  '',
                  '{ "event": "push",',
                  '  "repository": "acme/web",',
                  '  "ref": "refs/heads/pricing",',
                  '  "before": "4d81b0a",',
                  '  "after": "9f2c1e7",',
                  '  "pusher": "asha" }',
                ),
              },
            ],
          },
          {
            title: 'Verify and create a deployment record',
            caption:
              'The API recomputes the HMAC and compares it with the header, finds the project linked to `acme/web`, and records a new deployment in state `QUEUED`. A branch that isn’t the production branch means a preview deployment.',
            focus: ['api', 'deploydb'],
            activeEdges: ['api-db'],
            packets: [{ path: ['api', 'deploydb'], label: 'INSERT', tone: 'data' }],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'INSERT INTO deployments',
                  '  (id, project_id, git_sha, git_ref,',
                  '   target, state, created_at)',
                  "VALUES ('dep_8k2P', 'prj_web', '9f2c1e7',",
                  "        'refs/heads/pricing', 'preview',",
                  "        'QUEUED', now());",
                ),
              },
            ],
          },
          {
            title: 'Queue the build job',
            caption:
              'The API puts a job on the build queue. The job carries everything a worker needs: the commit, the resource limits and which project’s cache it may use.',
            focus: ['api', 'queue'],
            activeEdges: ['api-queue'],
            packets: [{ path: ['api', 'queue'], label: 'build job', tone: 'event' }],
            inspect: [
              {
                label: 'Job message',
                content: lines(
                  '{ "jobId": "job_51x",',
                  '  "deploymentId": "dep_8k2P",',
                  '  "repo": "acme/web", "sha": "9f2c1e7",',
                  '  "target": "preview",',
                  '  "limits": { "vcpu": 4, "memoryGb": 8,',
                  '              "timeoutMin": 45 },',
                  '  "cacheScope": "prj_web" }',
                ),
              },
            ],
          },
          {
            title: 'Answer the webhook',
            caption: 'Then the API answers the webhook with `202 Accepted` straight away. Git providers expect a quick reply, and the build will take minutes. Nothing has been built yet, but the job is safely queued.',
            focus: ['api', 'git'],
            activeEdges: ['git-api'],
            packets: [{ path: ['api', 'git'], label: '202 Accepted', tone: 'response' }],
            nodeState: { deploydb: { badge: 'QUEUED' } },
          },
          {
            title: 'A worker claims the job',
            caption:
              'A free worker takes the job and boots a fresh microVM for it. The VM can reach the internet to download packages but has no route to internal services or to any other customer’s build. Preview environment variables are decrypted and injected now.',
            focus: ['queue', 'workers'],
            activeEdges: ['queue-workers'],
            packets: [{ path: ['queue', 'workers'], label: 'job_51x', tone: 'event' }],
            nodeState: { workers: { tone: 'busy', badge: 'booting' } },
            inspect: [
              {
                label: 'Worker log',
                content: lines(
                  '[00:00] job_51x claimed by worker w-0193',
                  '[00:01] microVM started: 4 vCPU, 8 GB, 45 min limit',
                  '[00:02] cloning acme/web @ 9f2c1e7 (shallow)',
                  '[00:03] injected 6 preview environment variables',
                ),
              },
            ],
          },
          {
            title: 'Restore the build cache',
            caption:
              'The worker hashes the lockfile (the file listing exact dependency versions) and asks the build cache for the matching package cache. The lockfile has not changed since the last build, so the cache hits and the install step needs nothing from the internet.',
            focus: ['workers', 'buildcache'],
            activeEdges: ['workers-cache'],
            nodeState: { buildcache: { tone: 'ok', badge: 'hit' } },
            packets: [
              { path: ['workers', 'buildcache'], label: 'get deps cache' },
              { path: ['buildcache', 'workers'], label: '412 MB', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Cache lookup',
                content: lines(
                  'key   prj_web/deps/sha256(package-lock.json)',
                  '      = prj_web/deps/a91e…',
                  'hit   restored npm package cache (412 MB) in 6 s',
                ),
              },
            ],
          },
          {
            title: 'Run the build',
            caption: 'The worker runs the project’s build command. Every line of output streams to the log pipeline, so Asha can watch it live in the dashboard.',
            focus: ['workers'],
            nodeState: { workers: { tone: 'busy', badge: 'building' } },
            inspect: [
              {
                label: 'Build log',
                content: lines(
                  '$ npm ci',
                  'added 1204 packages in 9s     (all from local cache)',
                  '$ npm run build',
                  'Generated 38 static pages',
                  'Bundled 3 functions',
                  'Build completed in 1m 12s',
                ),
              },
            ],
          },
          {
            title: 'Upload only the new files',
            caption:
              'The worker hashes every output file and asks storage which hashes it lacks. Only those are uploaded. Then it writes the manifest, which maps each path to a hash and is what makes this deployment unique.',
            focus: ['workers', 'storage'],
            activeEdges: ['workers-storage'],
            packets: [{ path: ['workers', 'storage'], label: '6 new files', tone: 'data' }],
            inspect: [
              {
                label: 'Upload summary',
                content: lines(
                  'hashed 142 output files',
                  '  136 already stored (same content hash): skipped',
                  '    6 new: uploaded',
                  'PUT artifacts/sha256/91c0…  (pricing/index.html)',
                  'PUT artifacts/sha256/3f9a…  (assets/app.3f9a1c.js)',
                  '...',
                  'PUT manifests/dep_8k2P.json',
                ),
              },
            ],
          },
          {
            title: 'Report success',
            caption:
              'The worker sends a status message back through the queue, and its microVM is destroyed: nothing from this build remains on the machine for the next tenant. The Deploy API consumes the message.',
            focus: ['workers', 'queue', 'api'],
            activeEdges: ['queue-workers', 'api-queue'],
            nodeState: { workers: { tone: 'ok', badge: 'VM destroyed' } },
            packets: [{ path: ['workers', 'queue', 'api'], label: 'build succeeded', tone: 'event' }],
            inspect: [
              {
                label: 'Status message',
                content: lines(
                  '{ "jobId": "job_51x", "deploymentId": "dep_8k2P",',
                  '  "result": "succeeded", "buildMs": 72000,',
                  '  "manifestKey": "manifests/dep_8k2P.json" }',
                ),
              },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow: from a built deployment to a live URL' },
    {
      kind: 'text',
      text: 'The build is done, but nobody can see it yet. The new recipe card exists; now it has to go up on the boards.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Ready to live',
        width: 800,
        height: 440,
        nodes: [git, api, config, deploydb, storage, visitors, edge],
        edges: pick('git-api', 'api-db', 'api-config', 'config-edge', 'vis-edge', 'edge-storage'),
        steps: [
          {
            title: 'Mark the deployment ready',
            caption: 'The API records that `dep_8k2P` built successfully and where its manifest is. The deployment now exists, but no hostname points at it yet.',
            focus: ['api', 'deploydb'],
            activeEdges: ['api-db'],
            nodeState: { deploydb: { tone: 'ok', badge: 'READY' } },
            packets: [{ path: ['api', 'deploydb'], label: 'UPDATE', tone: 'data' }],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'UPDATE deployments',
                  "SET state = 'READY',",
                  "    manifest_key = 'manifests/dep_8k2P.json',",
                  '    ready_at = now()',
                  "WHERE id = 'dep_8k2P';",
                ),
              },
            ],
          },
          {
            title: 'Point the preview hostnames at it',
            caption:
              'Two hostnames get a routing entry: one for this exact commit, which never changes, and one for the branch, which moves to each new commit on `pricing`. The routing table gets a new version number.',
            focus: ['api', 'config'],
            activeEdges: ['api-config'],
            packets: [{ path: ['api', 'config'], label: 'routing v8813', tone: 'data' }],
            inspect: [
              {
                label: 'Routing change v8812 → v8813',
                content: lines(
                  '+ web-8k2p-acme.platform.example',
                  '      → dep_8k2P        (this commit, forever)',
                  '~ web-git-pricing-acme.platform.example',
                  '      → dep_8k2P        (was dep_3Jd1)',
                ),
              },
            ],
          },
          {
            title: 'The change reaches every edge location',
            caption:
              'The new routing version is pushed to all edge locations, which apply it to their in-memory copy, typically within seconds. Versions are applied in order, so an edge never goes back to an older mapping.',
            focus: ['config', 'edge'],
            activeEdges: ['config-edge'],
            packets: [{ path: ['config', 'edge'], label: 'v8813', tone: 'event' }],
            nodeState: { edge: { badge: 'routing v8813' } },
          },
          {
            title: 'Report back to the Git provider',
            caption: 'The API attaches the preview URL to the commit as a status, so reviewers see a link right on the pull request.',
            focus: ['api', 'git'],
            activeEdges: ['git-api'],
            packets: [
              { path: ['api', 'git'], label: 'commit status' },
              { path: ['git', 'api'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Commit status (simplified)',
                content: lines(
                  'POST /repos/acme/web/statuses/9f2c1e7',
                  '{ "state": "success",',
                  '  "context": "deploy/preview",',
                  '  "target_url":',
                  '    "https://web-8k2p-acme.platform.example" }',
                ),
              },
            ],
          },
          {
            title: 'A reviewer opens the branch URL',
            caption: 'DNS sends the reviewer to the nearest edge location, which terminates TLS and receives the request.',
            focus: ['visitors', 'edge'],
            activeEdges: ['vis-edge'],
            packets: [{ path: ['visitors', 'edge'], label: 'GET /pricing' }],
            inspect: [
              {
                label: 'HTTP request',
                content: lines(
                  'GET /pricing HTTP/2',
                  'Host: web-git-pricing-acme.platform.example',
                ),
              },
            ],
          },
          {
            title: 'The edge resolves host, deployment and file',
            caption:
              'Everything here is local to the edge: the routing table gives the deployment, and the deployment’s manifest (cached after first use) gives the file’s content hash. Its cache has no copy of that file yet.',
            focus: ['edge'],
            nodeState: { edge: { tone: 'busy', badge: 'cache miss' } },
            inspect: [
              {
                label: 'Lookup at the edge',
                content: lines(
                  'host web-git-pricing-acme.platform.example',
                  '  → dep_8k2P              (routing table v8813)',
                  'path /pricing',
                  '  → /pricing/index.html   (manifest)',
                  '  → sha256:91c0…',
                  'cache key dep_8k2P:/pricing/index.html → MISS',
                ),
              },
            ],
          },
          {
            title: 'Fetch the file from artifact storage',
            caption: 'On a miss, the edge fetches the object by its hash. Because artifacts never change, the edge can keep this copy for as long as it has space.',
            focus: ['edge', 'storage'],
            activeEdges: ['edge-storage'],
            packets: [
              { path: ['edge', 'storage'], label: 'GET sha256:91c0…' },
              { path: ['storage', 'edge'], label: '14 KB', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Serve the page',
            caption:
              'The edge caches the file and responds. Through the `cache-control` header ([CDN caching](lesson:content-delivery-networks)), browsers are told to revalidate HTML on every visit, so they never hold on to an outdated page; the next reviewer near this location gets the file straight from the edge cache.',
            focus: ['visitors', 'edge'],
            activeEdges: ['vis-edge'],
            nodeState: { visitors: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['edge', 'visitors'], label: '200 OK', tone: 'response' }],
            inspect: [
              {
                label: 'HTTP response',
                content: lines(
                  'HTTP/2 200',
                  'content-type: text/html; charset=utf-8',
                  'cache-control: public, max-age=0, s-maxage=31536000',
                  'etag: "91c0…"',
                  'x-robots-tag: noindex      (keep previews unindexed)',
                ),
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Two preview URLs, as Vercel documents them',
      text: 'Vercel’s [documentation](https://vercel.com/docs/deployments/generated-urls) describes the same two preview addresses. A commit URL always shows that one commit, while a branch URL "will always show you the most recent changes for the branch", so it is the link to share during review.',
    },
    {
      kind: 'text',
      text: '**Production works the same way.** A push to `main` produces a deployment with target `production`. When it’s ready, the API updates the production domains (`acme.example`, `www.acme.example`) to point at it, in one routing change. That pointer switch *is* the deploy.\n\n**Dynamic requests** follow the same lookup. When the manifest maps a path such as `/api/checkout` to a function, the edge forwards the request to a function host in a nearby region. If a warm instance of that deployment’s function is running, it handles the request immediately. Otherwise the host starts a new sandbox, loads the function bundle from artifact storage, starts the runtime and runs the code’s initialization: a **cold start**. Function code belongs to the deployment, so it’s as immutable as the static files.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'POST /api/checkout, cold then warm',
        width: 800,
        height: 290,
        nodes: [fnVisitors, fnEdge, fnHost, fnStorage],
        edges: pick('vis-edge', 'edge-fn', 'fn-storage'),
        steps: [
          {
            title: 'A visitor checks out',
            caption: 'A shopper on `acme.example` presses Pay. The browser sends the order to `/api/checkout`, and it reaches the nearest edge location like any other request.',
            focus: ['visitors', 'edge'],
            activeEdges: ['vis-edge'],
            packets: [{ path: ['visitors', 'edge'], label: 'POST /api/checkout' }],
            inspect: [{ label: 'HTTP request', content: lines('POST /api/checkout HTTP/2', 'Host: acme.example', 'content-type: application/json') }],
          },
          {
            title: 'The manifest points to a function',
            caption: 'The edge does the same local lookup as for a page. This time the manifest maps the path to a function, not a file, so there’s nothing to serve from the edge cache.',
            focus: ['edge'],
            nodeState: { edge: { tone: 'busy', badge: 'dynamic route' } },
            inspect: [
              {
                label: 'Lookup at the edge',
                content: lines(
                  'host acme.example',
                  '  → dep_7Hk2             (routing table)',
                  'path /api/checkout',
                  '  → function sha256:c7d2…   (manifest)',
                ),
              },
            ],
          },
          {
            title: 'Forward to a function host',
            caption: 'The edge forwards the request to a function host in a nearby region, naming the deployment and the function.',
            focus: ['edge', 'functions'],
            activeEdges: ['edge-fn'],
            packets: [{ path: ['edge', 'functions'], label: 'POST /api/checkout' }],
          },
          {
            title: 'No warm instance: load the bundle',
            caption: 'No instance of this deployment’s function is running on the host, so this request pays for a **cold start**. The host creates a fresh sandbox and loads the function bundle from artifact storage by its hash.',
            focus: ['functions', 'storage'],
            activeEdges: ['fn-storage'],
            packets: [
              { path: ['functions', 'storage'], label: 'GET sha256:c7d2…' },
              { path: ['storage', 'functions'], label: 'bundle', tone: 'data', delay: 1 },
            ],
            nodeState: { functions: { tone: 'warn', badge: 'cold start' } },
          },
          {
            title: 'Start the runtime, run init',
            caption: 'The host starts the language runtime and runs the code’s initialization, such as creating a database client. In container- or VM-based runtimes, this whole cold start can add hundreds of milliseconds or more.',
            focus: ['functions'],
            nodeState: { functions: { tone: 'busy', badge: 'starting' } },
            inspect: [
              {
                label: 'A cold start, in order',
                content: lines(
                  '1. allocate a sandbox',
                  '2. load the bundle       sha256:c7d2…',
                  '3. start the runtime',
                  '4. run init code         (top of the module)',
                  '5. handle the request',
                  '',
                  'A warm instance starts at step 5.',
                ),
              },
            ],
          },
          {
            title: 'The answer goes back',
            caption: 'The function handles the checkout, and the response travels back through the edge to the shopper.',
            focus: ['functions', 'edge', 'visitors'],
            activeEdges: ['edge-fn', 'vis-edge'],
            packets: [{ path: ['functions', 'edge', 'visitors'], label: '200 OK', tone: 'response' }],
            nodeState: { visitors: { tone: 'ok', badge: '200 OK' } },
          },
          {
            title: 'The next checkout is warm',
            caption: 'A minute later another shopper pays. The instance is still running, so the host skips the sandbox, the download and the startup, and the handler runs at once. Keeping instances warm costs idle memory, one of the trade-offs in the deep dives below.',
            focus: ['visitors', 'edge', 'functions'],
            activeEdges: ['vis-edge', 'edge-fn'],
            packets: [
              { path: ['visitors', 'edge', 'functions'], label: 'POST /api/checkout' },
              { path: ['functions', 'edge', 'visitors'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            nodeState: { functions: { tone: 'ok', badge: 'warm' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'Atomic deploys and instant rollback' },
    {
      kind: 'text',
      text: 'A deployment is immutable and complete before any hostname points at it. So a deploy is a single change of pointer: "this domain now serves `dep_7Hk2`". No files are copied over the live site, so there’s never a moment when half the files are old and half are new. Old HTML keeps working too. It references hashed asset names like `app.3f9a1c.js`, and those files still exist in storage. So a visitor who loaded the page just before a deploy can still fetch everything it needs.\n\nRollback is the same move in reverse: put yesterday’s card back on the board. That’s why it takes seconds. Nothing is rebuilt.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Rolling back a bad deploy',
        width: 800,
        height: 320,
        nodes: rbNodes,
        edges: rbEdges,
        steps: [
          {
            title: 'A bad deploy is live',
            caption: 'Production was just switched to `dep_9Zt4`, and its checkout function throws errors. Visitors are affected right now.',
            focus: ['visitors', 'edge'],
            activeEdges: ['vis-edge'],
            nodeState: { edge: { tone: 'error', badge: '5xx rising' } },
            packets: [
              { path: ['visitors', 'edge'], label: 'POST /api/checkout' },
              { path: ['edge', 'visitors'], label: '500', tone: 'error', delay: 1 },
            ],
            inspect: [
              {
                label: 'Routing table at the edge',
                content: lines(
                  'acme.example      → dep_9Zt4   (production)',
                  'www.acme.example  → dep_9Zt4   (production)',
                ),
              },
            ],
          },
          {
            title: 'The owner picks the last good deployment',
            caption: 'In the dashboard, the owner chooses the previous production deployment, `dep_7Hk2`, and clicks rollback.',
            focus: ['owner', 'api'],
            activeEdges: ['o-api'],
            packets: [{ path: ['owner', 'api'], label: 'rollback' }],
            inspect: [
              {
                label: 'HTTP request',
                content: lines(
                  'POST /v1/projects/prj_web/rollback',
                  'Content-Type: application/json',
                  '',
                  '{ "deploymentId": "dep_7Hk2" }',
                ),
              },
            ],
          },
          {
            title: 'Switch the domains in the database',
            caption: 'In one transaction, the API confirms `dep_7Hk2` is a ready production deployment of this project and points the production domains at it. Its files are untouched in storage, so there’s nothing to rebuild.',
            focus: ['api', 'deploydb'],
            activeEdges: ['api-db'],
            packets: [
              { path: ['api', 'deploydb'], label: 'UPDATE domains', tone: 'data' },
              { path: ['deploydb', 'api'], label: 'COMMIT', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL (one transaction)',
                content: lines(
                  'SELECT state FROM deployments',
                  "WHERE id = 'dep_7Hk2' AND project_id = 'prj_web'",
                  "  AND target = 'production';      -- READY",
                  '',
                  "UPDATE domains SET deployment_id = 'dep_7Hk2'",
                  "WHERE project_id = 'prj_web'",
                  "  AND name IN ('acme.example', 'www.acme.example');",
                ),
              },
            ],
          },
          {
            title: 'Publish a new routing version',
            caption: 'The API publishes the changed entries as routing version 8814 and, at the same time, answers the dashboard. The owner sees the rollback accepted while the change spreads to the edges.',
            focus: ['api', 'config', 'owner'],
            activeEdges: ['api-config', 'o-api'],
            packets: [
              { path: ['api', 'config'], label: 'routing v8814', tone: 'data' },
              { path: ['api', 'owner'], label: '200 OK', tone: 'response' },
            ],
            inspect: [
              {
                label: 'Routing change v8813 → v8814',
                content: lines(
                  '~ acme.example      → dep_7Hk2   (was dep_9Zt4)',
                  '~ www.acme.example  → dep_7Hk2   (was dep_9Zt4)',
                ),
              },
            ],
          },
          {
            title: 'Edges apply the change',
            caption: 'Every edge location applies version 8814, typically within seconds. No files move and no caches need purging, because cache entries are keyed by deployment id.',
            focus: ['config', 'edge'],
            activeEdges: ['config-edge'],
            packets: [{ path: ['config', 'edge'], label: 'v8814', tone: 'event' }],
            nodeState: { edge: { badge: 'routing v8814' } },
          },
          {
            title: 'Visitors get the good version',
            caption: 'The next checkout runs `dep_7Hk2`’s function, and its files may still be warm in the edge cache from before the bad deploy. The site is healthy again, and `dep_9Zt4` still exists for debugging.',
            focus: ['visitors', 'edge'],
            activeEdges: ['vis-edge'],
            nodeState: { edge: { tone: 'ok', badge: 'healthy' }, visitors: { tone: 'ok', badge: '200 OK' } },
            packets: [
              { path: ['visitors', 'edge'], label: 'POST /api/checkout' },
              { path: ['edge', 'visitors'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why does the serving path never call the Deploy API or the deployments database, even on a cache miss?',
      answer:
        'So that the data plane keeps working when the control plane doesn’t. Edges hold the routing table in memory and fetch only immutable files from storage. If the API, the queue or the database is down, or swamped by a burst of builds, every site keeps serving its current deployment; only new deploys wait. This property is sometimes called **static stability**: the system keeps doing what it was doing without needing to change anything. It also keeps an extra round trip to a central database out of every request.',
    },
    { kind: 'heading', text: 'Custom domains and automatic HTTPS' },
    {
      kind: 'text',
      text: 'Asha’s company wants its shop on `shop.acme.example`. Two things must happen. The platform must confirm the company controls the domain, and it must get a TLS certificate for it ([HTTPS and TLS](lesson:https-and-tls)), all without anyone handling certificate files.\n\nOwnership is proved with DNS records ([DNS record types](lesson:ip-addresses-and-dns)). A **CNAME** record says "this name is an alias for that name". A **TXT** record holds any text. Only someone who controls the domain’s **zone**, its set of DNS records, can publish them.\n\nCertificates come from **ACME** (Automatic Certificate Management Environment). It is a protocol that lets software get a certificate from a certificate authority (CA) with no human involved. The software proves it controls the domain by passing a **challenge**. In the HTTP-01 challenge, the CA hands out a random token, then checks that a URL on the domain serves it.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'ACME and Let’s Encrypt',
      text: 'ACME was standardized as [RFC 8555](https://www.rfc-editor.org/rfc/rfc8555) in March 2019, and Let’s Encrypt, a free CA, issues certificates with it. Its [challenge-types documentation](https://letsencrypt.org/docs/challenge-types/) notes that HTTP-01 works only on port 80 and cannot issue wildcard certificates.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Adding shop.acme.example',
        width: 800,
        height: 420,
        nodes: domNodes,
        edges: domEdges,
        steps: [
          {
            title: 'The owner adds the domain',
            caption: 'The API records the domain as unverified and replies with the DNS records the owner must create.',
            focus: ['owner', 'api'],
            activeEdges: ['o-api'],
            packets: [
              { path: ['owner', 'api'], label: 'add domain' },
              { path: ['api', 'owner'], label: 'DNS records', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Response',
                content: lines(
                  '{ "name": "shop.acme.example", "verified": false,',
                  '  "dns": [',
                  '    { "type": "CNAME", "name": "shop",',
                  '      "value": "cname.platform.example" },',
                  '    { "type": "TXT",',
                  '      "name": "_platform-challenge.shop",',
                  '      "value": "pv=8f3k2q" } ] }',
                ),
              },
            ],
          },
          {
            title: 'The owner creates the DNS records',
            caption:
              'The CNAME sends the domain’s traffic to the platform’s edge. The TXT record proves ownership: only someone who controls the zone could publish this exact token.',
            focus: ['owner', 'dns'],
            activeEdges: ['o-dns'],
            packets: [{ path: ['owner', 'dns'], label: 'add records' }],
            inspect: [
              {
                label: 'Zone acme.example',
                content: lines(
                  'shop.acme.example.        CNAME  cname.platform.example.',
                  '_platform-challenge.shop.acme.example.',
                  '                          TXT    "pv=8f3k2q"',
                ),
              },
            ],
          },
          {
            title: 'The platform verifies ownership',
            caption: 'The API looks up both records through normal DNS resolution, which ends at the provider’s authoritative servers. Both match, so the domain is marked verified.',
            focus: ['api', 'dns'],
            activeEdges: ['api-dns'],
            nodeState: { api: { tone: 'ok', badge: 'verified' } },
            packets: [
              { path: ['api', 'dns'], label: 'TXT? CNAME?' },
              { path: ['dns', 'api'], label: 'records', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Equivalent lookups',
                content: lines(
                  '$ dig +short TXT _platform-challenge.shop.acme.example',
                  '"pv=8f3k2q"',
                  '$ dig +short CNAME shop.acme.example',
                  'cname.platform.example.',
                ),
              },
            ],
          },
          {
            title: 'Order a certificate over ACME',
            caption:
              'The API asks the certificate authority for a certificate. The CA replies with a challenge: to prove control, serve a specific token at a well-known URL on that domain (the **HTTP-01** challenge).',
            focus: ['api', 'ca'],
            activeEdges: ['api-ca'],
            packets: [
              { path: ['api', 'ca'], label: 'new order' },
              { path: ['ca', 'api'], label: 'http-01 token', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'ACME challenge',
                content: lines(
                  'identifier  shop.acme.example',
                  'challenge   http-01',
                  'token       Jx7Q…k2',
                  'CA will request:',
                  ' http://shop.acme.example/.well-known/',
                  '        acme-challenge/Jx7Q…k2',
                  'expected body: Jx7Q…k2.<account key thumbprint>',
                ),
              },
            ],
          },
          {
            title: 'Publish the challenge response to the edge',
            caption: 'The API pushes the expected response to the edge configuration, so any edge location can answer the CA’s request for that path.',
            focus: ['api', 'edge'],
            activeEdges: ['api-edge'],
            packets: [{ path: ['api', 'edge'], label: 'challenge', tone: 'data' }],
          },
          {
            title: 'The CA checks the challenge',
            caption:
              'The CA resolves `shop.acme.example`, follows the CNAME to the platform’s edge, and requests the token URL, often from several network locations. The edge returns the expected value.',
            focus: ['ca', 'edge'],
            activeEdges: ['ca-edge'],
            packets: [
              { path: ['ca', 'edge'], label: 'GET /.well-known/…' },
              { path: ['edge', 'ca'], label: '200 + token', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The certificate is issued',
            caption:
              'With the challenge passed, the API sends a certificate signing request (CSR: a small signed file listing the domain name and the platform’s public key), and the CA issues the certificate. The private key was generated by the platform and never leaves it.',
            focus: ['ca', 'api'],
            activeEdges: ['api-ca'],
            packets: [{ path: ['ca', 'api'], label: 'certificate', tone: 'response' }],
            inspect: [
              {
                label: 'Certificate (summary)',
                content: lines(
                  'Subject Alt Name  shop.acme.example',
                  'Issuer            the ACME certificate authority',
                  'Validity          short-lived (weeks to months)',
                  'Renewal           automatic, well before expiry',
                ),
              },
            ],
          },
          {
            title: 'Store the key and certificate',
            caption: 'The certificate and its private key are stored encrypted, with the expiry date tracked so the same flow reruns automatically for renewal.',
            focus: ['api', 'certs'],
            activeEdges: ['api-certs'],
            packets: [{ path: ['api', 'certs'], label: 'cert + key', tone: 'data' }],
          },
          {
            title: 'Distribute to the edge',
            caption: 'The certificate is delivered to the edge locations. At the same time the API adds `shop.acme.example → dep_7Hk2`, the current production deployment, to the routing table.',
            focus: ['certs', 'edge', 'api'],
            activeEdges: ['certs-edge', 'api-edge'],
            packets: [
              { path: ['certs', 'edge'], label: 'cert', tone: 'data' },
              { path: ['api', 'edge'], label: 'route → dep_7Hk2', tone: 'data' },
            ],
            nodeState: { edge: { badge: 'cert installed' } },
          },
          {
            title: 'A visitor looks up the name',
            caption:
              'A visitor types `shop.acme.example`. The customer’s DNS answers with the CNAME, and the platform’s own DNS (not drawn) turns `cname.platform.example` into the address of a nearby edge location.',
            focus: ['visitors', 'dns'],
            activeEdges: ['vis-dns'],
            packets: [
              { path: ['visitors', 'dns'], label: 'shop.acme.example?' },
              { path: ['dns', 'visitors'], label: 'CNAME → platform', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Equivalent lookup',
                content: lines(
                  '$ dig +short shop.acme.example',
                  'cname.platform.example.',
                  '203.0.113.10',
                ),
              },
            ],
          },
          {
            title: 'The first HTTPS visit',
            caption:
              'The browser connects to that edge and starts a TLS handshake. Its first message names the host it wants (**SNI**, Server Name Indication), so the edge can pick the right certificate among thousands. The page arrives over HTTPS, and nobody handled a certificate file.',
            focus: ['visitors', 'edge'],
            activeEdges: ['vis-edge'],
            nodeState: { visitors: { tone: 'ok', badge: 'HTTPS' } },
            packets: [
              { path: ['visitors', 'edge'], label: 'ClientHello' },
              { path: ['edge', 'visitors'], label: 'cert + page', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'TLS ClientHello (excerpt)',
                content: lines(
                  'server_name (SNI): shop.acme.example',
                  'supported_versions: TLS 1.3, TLS 1.2',
                  'alpn: h2, http/1.1',
                ),
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'Two DNS details. The zone apex (`acme.example` itself) cannot be a CNAME under DNS rules, so apex domains use A/AAAA records pointing at the platform’s IP addresses, or a DNS provider feature that flattens a CNAME at the apex. And wildcard certificates (`*.acme.example`) require the **DNS-01** ACME challenge, a TXT record, because serving a file on one hostname cannot prove control of every hostname.',
    },
    { kind: 'heading', text: 'Cache invalidation on deploy' },
    {
      kind: 'text',
      text: 'Caching and deploying usually fight each other. Cache hard, and visitors see stale files. Cache little, and everything is slow. Immutable deployments settle most of that fight ([cache invalidation](lesson:cache-invalidation-and-eviction)):',
    },
    {
      kind: 'list',
      items: [
        '**Versioned assets.** Build tools put a content hash in asset file names (`app.3f9a1c.js`). A changed file gets a new name, so the old name can be cached by browsers and edges for a year with the `immutable` directive.',
        '**HTML is revalidated.** HTML keeps stable URLs (`/pricing`), so it is served with `max-age=0, s-maxage=31536000`. The `max-age=0` part makes browsers check back each time (cheaply, with the ETag) and pick up a new deployment immediately. The `s-maxage` part applies only to shared caches, so the edge may keep each copy. That is safe because the edge’s cache key includes the deployment id (next point). A cached copy can never be outdated for its deployment.',
        '**Edge cache keys include the deployment id.** A new deployment means new cache keys, so nothing needs purging on deploy or rollback. A design that keyed the edge cache by URL alone would have to purge every HTML path for the domain on each deploy, a slow fan-out to hundreds of locations.',
      ],
    },
    {
      kind: 'code',
      language: 'http',
      code: `GET /assets/app.3f9a1c.js
cache-control: public, max-age=31536000, immutable

GET /pricing
cache-control: public, max-age=0, s-maxage=31536000`,
    },
    {
      kind: 'text',
      text: '**Put the deployment id in the cache key, and a cached copy can never be out of date.**',
    },
    { kind: 'heading', text: 'Multi-tenancy and security' },
    {
      kind: 'text',
      text: 'Every build runs code written by a stranger: a `postinstall` script in some dependency, or a build script written to attack you. So the platform assumes every build is hostile, and gives it nothing it doesn’t need.',
    },
    {
      kind: 'list',
      items: [
        '**Isolate every build.** A fresh microVM (or a container inside a strong sandbox) per build, destroyed afterwards. CPU, memory, disk and wall-clock limits are enforced by the hypervisor (the layer that runs the virtual machines) and the kernel. The VM’s network can reach the public internet for packages but has no route to internal services or other builds. It also can’t reach the [cloud metadata endpoint](lesson:web-security-essentials) (usually `169.254.169.254`), an internal address where a cloud machine fetches its own credentials. A build that reached it could act as the platform.',
        '**Scope every credential.** The worker gets a token that can upload artifacts for this one deployment and read this one project’s cache, and nothing else. A compromised build can’t touch another tenant’s data.',
        '**Encrypt secrets.** Environment variable values are encrypted with a per-project key, which is itself encrypted by a master key in a key management service (envelope encryption). They are decrypted only at the moment they are injected into a build or function, and the API never returns them. Values are masked in logs, but masking is a safety net: a build script that wants to leak a secret can encode it first.',
        '**Separate preview from production.** Previews get their own variable values, so a preview build can never read production credentials. Builds triggered by pull requests from forks of a public repository get no secrets at all, because anyone can open one with a modified build script.',
        '**Limit abuse.** Build minutes, concurrent builds, bandwidth and function invocations are capped per plan. Free subdomains attract phishing pages, so new deployments are scanned and reported pages can be taken down by removing their routing entry.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'microVMs in practice: Firecracker',
      text: '[Firecracker](https://firecracker-microvm.github.io/) is open-source software that Amazon Web Services built to run microVMs for services such as AWS Lambda. Its site lists boot times under 125 ms and under 5 MiB of memory overhead per microVM.',
    },
    { kind: 'heading', text: 'Logs and observability' },
    {
      kind: 'text',
      text: '**Build logs** stream from the worker line by line into the log pipeline; the dashboard tails them live and keeps them with the deployment. **Runtime logs** are much larger (about 5 TB a day in our estimate). Edge and function hosts write structured log lines to a local agent that batches them and ships them to a stream partitioned by project. Consumers index the last few days for search, archive older logs to object storage, and forward copies to customers’ own tools through **log drains**. Per-project rate caps stop one noisy function from flooding the pipeline for everyone.\n\nRequest counts, error rates and latency percentiles are aggregated per deployment, which makes "is the new deployment worse than the previous one?" a question the dashboard can answer within minutes of a deploy ([observability](lesson:observability)).',
    },
    { kind: 'heading', text: 'Deep dives' },
    {
      kind: 'text',
      text: '**Build cache.** What is cached: the package manager’s download cache, keyed by a hash of the lockfile, and intermediate build outputs keyed by a hash of their inputs (source files, configuration, tool versions). The worker restores the cache at the start and saves a new entry only if the key changed. Entries are scoped per project with a size cap and least-recently-used eviction ([eviction policies](lesson:cache-invalidation-and-eviction)). Scoping is also a security boundary: if a build from an untrusted branch could write cache entries that production builds later restore, it could plant malicious code in production (**cache poisoning**). So production builds only restore entries written by trusted builds.\n\n**Cold starts.** A function instance that doesn’t exist yet must be created before it can answer: allocate a sandbox, load the bundle, start the runtime, run initialization code. In container- or VM-based runtimes this can add hundreds of milliseconds or more. There are four mitigations, and each has a cost. Keep instances warm for a while after use (costs idle memory). Keep bundles small (costs engineering effort). Keep a minimum number of instances always running for critical functions (costs money). Or run edge functions in lightweight **isolates** that start in milliseconds (costs a restricted runtime without arbitrary native code). An isolate is a small sandbox with its own memory inside a JavaScript engine that is already running. Starting one is much cheaper than booting a machine or a container.\n\n**Noisy neighbors.** One team pushing 200 commits in a minute must not delay everyone else’s builds. The queue schedules fairly across teams (per-team queues served in turn rather than one global first-in-first-out line), each team has a concurrency limit, and production builds take priority over previews. At serving time, per-project rate limits and function concurrency caps act as [bulkheads](lesson:circuit-breakers-and-bulkheads), so one viral site can’t exhaust a shared function host.\n\n**Edge config propagation.** The routing table must reach hundreds of locations within seconds and must never be applied out of order. The control plane writes each change as a new version. Edges subscribe to a change stream and apply versions strictly in sequence; if an edge detects a gap or restarts, it downloads a full snapshot and then resumes from the stream. Edges always serve from their last applied version, so a propagation problem delays new deploys but never breaks existing sites. The cost is a few seconds during which different locations may serve different versions of a site.',
    },
    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'list',
      items: [
        '**Build capacity at peak** (about 2,100 concurrent builds). Autoscale workers on queue depth, keep a warm pool of pre-booted microVMs so a build starts in seconds, and track queue wait time as a key metric.',
        '**Artifact writes.** Content addressing means only new files are uploaded; preview deployments past a retention period are deleted, and a background job deletes files that no remaining manifest references (garbage collection).',
        '**Edge cache misses.** A mid-tier cache between edges and storage (often called an **origin shield**) collapses misses from many locations into one fetch from storage.',
        '**Function cold starts.** Warm pools, small bundles and isolate-based edge functions, as above.',
        '**Routing fan-out.** Hundreds of locations each subscribing to the control plane is a lot of connections; regional relays fan the stream out in a tree.',
        '**Log volume.** Batch at the source, partition by project, and keep retention short by default.',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Build isolation', 'Fresh microVM per build', 'Shared, long-lived containers', 'Hardware-level isolation for hostile code. Costs boot time and memory overhead, reduced with warm pools.'],
        ['Deployments', 'Immutable, content-addressed', 'Update files in place', 'Atomic switches, instant rollback, cache forever. Costs storage, reduced by deduplication and retention.'],
        ['Routing', 'Config pushed to every edge', 'Edge asks a central service per request', 'Sites keep serving if the control plane is down, with no extra latency. Costs seconds of propagation delay.'],
        ['Previews', 'One deployment per commit', 'One shared staging environment', 'Every change reviewed in isolation. Costs extra builds and storage.'],
        ['Edge functions', 'Lightweight isolates', 'Containers or microVMs', 'Millisecond cold starts. Costs a restricted runtime.'],
        ['Edge cache keys', 'Include deployment id', 'URL only', 'No purges on deploy or rollback. Costs a cold edge cache after each deploy, even for unchanged files; an origin shield absorbs most of those misses.'],
      ],
    },
  ],
  takeaways: [
    'A push becomes a signed webhook, a queued job, an isolated build in a fresh microVM, and immutable, content-addressed artifacts plus a manifest.',
    'A deployment never changes. Deploying and rolling back are both one change to which deployment a hostname points at.',
    'Edges serve from a local copy of the routing table and immutable files, so sites keep serving even when the control plane is down.',
    'Custom domains are verified through DNS. Certificates are issued automatically over ACME, stored encrypted and picked at the edge by SNI.',
    'Treat every build as hostile: isolate it, scope its credentials, encrypt secrets and never give secrets to untrusted builds.',
    'Hashed asset names, revalidated HTML and cache keys that include the deployment id remove the need to purge caches on deploy.',
  ],
  references: [
    {
      title: 'RFC 8555: Automatic Certificate Management Environment (ACME)',
      url: 'https://www.rfc-editor.org/rfc/rfc8555',
      source: 'IETF',
      note: 'The protocol behind automatic HTTPS: orders, challenges and issuance. Reference level.',
    },
    {
      title: 'Challenge Types',
      url: 'https://letsencrypt.org/docs/challenge-types/',
      source: 'Let\'s Encrypt',
      note: 'The challenge types a CA uses to check domain control, with the limits of each. Beginner to intermediate.',
    },
    {
      title: 'Accessing Deployments through Generated URLs',
      url: 'https://vercel.com/docs/deployments/generated-urls',
      source: 'Vercel',
      note: 'How a real platform names per-commit and per-branch preview deployments. Beginner.',
    },
    {
      title: 'Firecracker',
      url: 'https://firecracker-microvm.github.io/',
      source: 'Firecracker project (AWS)',
      note: 'The microVM monitor built at AWS for services such as Lambda, with its design goals and limits. Intermediate.',
    },
  ],
  explainIt:
    'A push to a connected repository sends a signed webhook to the Deploy API, which records a deployment and queues a build job. A worker runs the build in a fresh, isolated microVM with resource limits and scoped credentials, restores a build cache keyed by the lockfile, and uploads only new files to object storage, addressed by content hash, plus a manifest. When the build succeeds, the API points hostnames at the new deployment in a versioned routing table that is pushed to every edge location. Edges look up the host locally, serve cached immutable files, fetch misses from storage and forward dynamic routes to functions. Because deployments never change, deploys and rollbacks are just pointer switches, and the serving path keeps working even if the build system is down.',
});
