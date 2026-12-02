import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramGroup, DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Main architecture                                                   */
/* ------------------------------------------------------------------ */

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'editor UI',
  kind: 'browser',
  x: 60,
  y: 230,
  w: 110,
  info: 'The keyboard and screen in front of the developer. The whole editor runs here: text buffers, rendering, syntax highlighting, the file tree. Typing never waits for the network. Only file access, terminals and language features travel to the workspace.',
};

const gateway: DiagramNode = {
  id: 'gateway',
  label: 'Gateway',
  sublabel: 'auth, routing',
  kind: 'gateway',
  x: 225,
  y: 230,
  w: 134,
  info: 'The front door for every request and WebSocket. It checks who the user is and whether they may open this workspace, then routes the traffic to the right host. It also serves port previews. See [Reverse Proxies and API Gateways](lesson:reverse-proxies-and-api-gateways).',
};

const orch: DiagramNode = {
  id: 'orch',
  label: 'Orchestrator',
  sublabel: 'control plane',
  kind: 'service',
  x: 560,
  y: 55,
  w: 150,
  info: 'The lab assistant. It decides where each workspace runs, starts and stops it, tracks its state and closes idle ones. It’s the **control plane**: it sets things up, but no keystroke ever passes through it.',
};

const wsdb: DiagramNode = {
  id: 'wsdb',
  label: 'Workspace DB',
  sublabel: 'workspace state',
  kind: 'database',
  x: 360,
  y: 55,
  w: 150,
  info: 'The sign-in register at the front of the lab: which workspaces exist, who owns each one, which host it runs on, and which snapshot brings it back. It also tracks hosts and prebuilds.',
};

const git: DiagramNode = {
  id: 'git',
  label: 'Git host',
  sublabel: 'repos',
  kind: 'git',
  x: 740,
  y: 55,
  w: 110,
  info: 'Where the code lives (a GitHub-like service). The workspace clones from it and pushes back to it with a short-lived token that works for that one repository only.',
};

const hostd: DiagramNode = {
  id: 'hostd',
  label: 'Host daemon',
  sublabel: 'per host',
  kind: 'server',
  x: 545,
  y: 160,
  w: 132,
  info: 'One per machine, like a helper at each row of the lab. It takes commands from the orchestrator, pulls images, restores snapshots, starts and stops sandboxes, and reports how much room the host has left.',
};

const agent: DiagramNode = {
  id: 'agent',
  label: 'Agent',
  sublabel: 'in sandbox',
  kind: 'container',
  x: 555,
  y: 265,
  w: 120,
  info: 'A server process inside each workspace sandbox (a container or microVM). The editor talks to it over one WebSocket, and it serves everything else: the file system, terminals, language servers and the extension host.',
};

const volume: DiagramNode = {
  id: 'volume',
  label: 'Volume',
  sublabel: '/workspace',
  kind: 'storage',
  x: 555,
  y: 380,
  w: 130,
  info: 'The workspace’s disk, like a student’s personal drive: the cloned repo, installed dependencies, build output. It outlives the sandbox, and it’s snapshotted when the workspace stops.',
};

const lsp: DiagramNode = {
  id: 'lsp',
  label: 'LSP server',
  sublabel: 'TypeScript',
  kind: 'service',
  x: 727,
  y: 205,
  w: 132,
  info: 'A language server: a process that understands one language and answers questions like "what can come after `cart.`?" using the Language Server Protocol. It runs next to the files, so it can read the whole project.',
};

const pty: DiagramNode = {
  id: 'pty',
  label: 'Shell (PTY)',
  sublabel: 'bash',
  kind: 'server',
  x: 727,
  y: 300,
  w: 132,
  info: 'A shell attached to a pseudo-terminal (PTY), so programs behave as if a real terminal were plugged in. Keystrokes and output ride on the editor’s WebSocket.',
};

const ext: DiagramNode = {
  id: 'ext',
  label: 'Ext. host',
  sublabel: 'extensions',
  kind: 'function',
  x: 727,
  y: 395,
  w: 132,
  info: 'A separate process that runs editor extensions (linters, formatters, test runners) inside the workspace, right next to the files and tools they need.',
};

const registry: DiagramNode = {
  id: 'registry',
  label: 'Image registry',
  sublabel: 'base images',
  kind: 'storage',
  x: 365,
  y: 300,
  w: 156,
  info: 'Stores the workspace images. An image is a packaged file system a sandbox starts from: an operating system plus runtimes and tools. Images are built in layers, so images with the same base share layers, and hosts keep popular layers cached locally.',
};

const snapshots: DiagramNode = {
  id: 'snapshots',
  label: 'Snapshot store',
  sublabel: 'object storage',
  kind: 'storage',
  x: 365,
  y: 400,
  w: 156,
  info: 'Point-in-time copies of workspace volumes (and prebuilds), kept in [object storage](lesson:object-storage). A stopped workspace costs only this storage, like a personal drive with no desk attached.',
};

const hostGroup: DiagramGroup = { id: 'host', label: 'Host', x: 465, y: 108, w: 333, h: 347 };

const archEdges: DiagramEdge[] = [
  { id: 'e-b-g', from: 'browser', to: 'gateway' },
  { id: 'e-g-o', from: 'gateway', to: 'orch', hidden: true },
  { id: 'e-o-db', from: 'orch', to: 'wsdb', hidden: true },
  { id: 'e-o-h', from: 'orch', to: 'hostd', hidden: true },
  { id: 'e-h-a', from: 'hostd', to: 'agent', hidden: true },
  { id: 'e-g-a', from: 'gateway', to: 'agent', hidden: true },
  { id: 'e-a-v', from: 'agent', to: 'volume', hidden: true },
  { id: 'e-r-h', from: 'registry', to: 'hostd', dashed: true, hidden: true },
  { id: 'e-a-p', from: 'agent', to: 'pty', hidden: true },
  { id: 'e-a-l', from: 'agent', to: 'lsp', hidden: true },
  { id: 'e-a-e', from: 'agent', to: 'ext', hidden: true },
  { id: 'e-a-git', from: 'agent', to: 'git', hidden: true },
  { id: 'e-s-v', from: 'snapshots', to: 'volume', dashed: true, hidden: true },
];

const allNodes = [browser, gateway, orch, wsdb, git, hostd, agent, volume, lsp, pty, ext, registry, snapshots];
const flowNodes = allNodes.map((n) => ({ ...n, hidden: false }));
const flowEdges = archEdges.map((e) => ({ ...e, hidden: false }));

/* ------------------------------------------------------------------ */
/* Autocomplete diagram                                                */
/* ------------------------------------------------------------------ */

const acEditor: DiagramNode = { ...browser, x: 85, y: 140, w: 140, label: 'Editor', sublabel: 'in the browser' };
const acGateway: DiagramNode = { ...gateway, x: 260, y: 140 };
const acAgent: DiagramNode = { ...agent, x: 440, y: 140 };
const acLsp: DiagramNode = { ...lsp, x: 640, y: 140, w: 150 };
const acVolume: DiagramNode = { ...volume, x: 440, y: 255 };

/* ------------------------------------------------------------------ */
/* Idle stop and resume diagram                                        */
/* ------------------------------------------------------------------ */

const irBrowser: DiagramNode = { ...browser, x: 75, y: 190 };
const irOrch: DiagramNode = { ...orch, x: 400, y: 55 };
const irDb: DiagramNode = { ...wsdb, x: 620, y: 55 };
const ws17: DiagramNode = {
  id: 'ws17',
  label: 'Sandbox on h-17',
  sublabel: 'ws_7f3a',
  kind: 'container',
  x: 300,
  y: 190,
  w: 165,
  info: 'Yesterday’s sandbox for Meera’s workspace `ws_7f3a`, running on host h-17.',
};
const ws31: DiagramNode = {
  id: 'ws31',
  label: 'Sandbox on h-31',
  sublabel: 'ws_7f3a',
  kind: 'container',
  x: 560,
  y: 190,
  w: 165,
  hidden: true,
  info: 'Today’s sandbox for the same workspace, on a different host. Nothing tied the workspace to h-17, because everything it needs lives in the snapshot.',
};
const irSnap: DiagramNode = { ...snapshots, x: 430, y: 330 };

/* ------------------------------------------------------------------ */
/* Port preview diagram                                                */
/* ------------------------------------------------------------------ */

const pvBrowser: DiagramNode = { ...browser, x: 75, y: 150, w: 120, sublabel: 'preview tab' };
const pvGateway: DiagramNode = { ...gateway, x: 250, y: 150, sublabel: 'previews' };
const pvAuth: DiagramNode = {
  id: 'auth',
  label: 'Auth service',
  sublabel: 'checks access',
  kind: 'auth',
  x: 250,
  y: 270,
  w: 150,
  info: 'Confirms who the user is and whether they may see this workspace’s preview, then issues a short-lived token for the preview host. See [Authentication and Authorization](lesson:authentication-and-authorization).',
};
const pvAgent: DiagramNode = { ...agent, x: 455, y: 150 };
const devServer: DiagramNode = {
  id: 'devServer',
  label: 'Dev server',
  sublabel: ':3000 in sandbox',
  kind: 'server',
  x: 650,
  y: 150,
  w: 150,
  info: 'Meera’s own app (started with `npm run dev`), listening on port 3000 inside the sandbox. Nobody on the internet can reach it directly.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Meera joins a new team in Pune. Last time, getting the project to run on her laptop took two days: the right Node.js version, a local database, a missing environment file. This time her lead sends a link. She opens it, and a few seconds later she’s editing `acme/shop`, with a terminal and autocomplete ready.\n\nIn this project we design what sits behind that link: a code editor in the browser, connected to a **cloud workspace**. That’s a private machine in a data center with the repository, the toolchain, a terminal and language intelligence. It’s a design *in the style of* VS Code in the browser and cloud development environments, not a description of any vendor’s internals.\n\nThe hard part: the editor must feel as instant as a local one, while the code runs hundreds or thousands of kilometers away, on shared machines, next to code nobody has reviewed. We’ll follow [A Framework for Any Design](lesson:system-design-framework), from requirements to trade-offs.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A computer lab with locked desks',
      text: 'Picture a college computer lab. Each student gets a locked desk, and nobody can touch the machine next door. When one machine freezes, the lab assistant restarts it without disturbing anyone else. Your files live on your personal drive, so tomorrow you can sit at any free desk and find them waiting.',
    },
    {
      kind: 'table',
      caption: 'Every part of the lab has a partner in the design.',
      columns: ['In the lab', 'In the design'],
      rows: [
        ['The building, with rows of machines', 'The host fleet. Each row is one host.'],
        ['A student’s locked desk and machine', 'One workspace sandbox (a microVM), isolated from its neighbors.'],
        ['The lab assistant who assigns desks, restarts frozen machines and closes idle ones', 'The orchestrator (control plane), with a host daemon doing the work at each row.'],
        ['The sign-in register at the front', 'The workspace database.'],
        ['The personal drive, still there when the desk goes to someone else', 'The volume and its snapshot in object storage.'],
        ['A desk set up in advance with the course software', 'A prebuild, or a warm pool sandbox.'],
        ['The keyboard and screen in front of the student', 'The editor in the browser. Typing never waits.'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Workspace', meaning: 'One developer’s environment for one repository: a sandbox to run code in, plus a disk that survives restarts.' },
        { term: 'Container / microVM', meaning: 'Two ways to isolate a workspace. A **[container](lesson:containers-and-orchestration)** shares the host’s operating system kernel; a **microVM** is a lightweight virtual machine with its own kernel, which gives stronger isolation.' },
        { term: 'PTY', meaning: 'Pseudo-terminal: an operating-system device that lets a shell behave as if a real terminal were attached, so colors, prompts and full-screen programs work. Without one, `vim` or `top` can’t redraw the screen, and Ctrl+C won’t interrupt a running program.' },
        { term: 'Language Server Protocol (LSP)', meaning: 'A standard protocol between an editor and a language server, for completions, go-to-definition, diagnostics and more. Messages use JSON-RPC: each one is a JSON object with a method name, parameters and, for requests, an `id` so the reply can be matched to it. One server per language works with any editor that speaks LSP.' },
        { term: 'Snapshot', meaning: 'A point-in-time copy of a disk. Restoring it recreates the disk exactly, on any machine.' },
        { term: 'Prebuild', meaning: 'A snapshot taken after the slow setup work (clone, install dependencies, first build) has already run, so new workspaces start from it.' },
      ],
    },

    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Functional requirements.',
      columns: ['Requirement', 'What it means'],
      rows: [
        ['Open a repo in a workspace', 'Pick a repository and branch; get a running environment with the code checked out.'],
        ['Edit files', 'Open, edit and save files with a full editor: tabs, search, syntax highlighting.'],
        ['Terminal', 'One or more shells in the workspace, as if logged into the machine.'],
        ['Run and debug', 'Run the app or tests, set breakpoints, inspect variables.'],
        ['Language features', 'Autocomplete, errors as you type, go-to-definition, rename, powered by language servers.'],
        ['Extensions', 'Install editor extensions such as linters, formatters and test explorers.'],
        ['Port previews', 'Open the app running on port 3000 in a browser tab, privately.'],
        ['Persistence', 'Stop for the night and come back to the same files, branches and uncommitted changes.'],
        ['Collaboration (optional)', 'Share a session so a teammate can edit alongside you.'],
      ],
    },
    {
      kind: 'table',
      caption: 'Non-functional requirements (targets chosen for this exercise).',
      columns: ['Quality', 'Target'],
      rows: [
        ['Typing latency', 'Characters appear on the next frame, with no network wait. Language features within a few hundred ms.'],
        ['Startup', 'A few seconds from a prebuild or snapshot; under a minute cold.'],
        ['Isolation', 'Workspaces run untrusted code. One must never read or disturb another, or the platform itself.'],
        ['Durability', 'Uncommitted work survives stops, restarts and host failures.'],
        ['Cost', 'Pay for compute only while someone is working; stopped workspaces cost only storage.'],
      ],
    },

    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'Every figure below is an assumption for this exercise. What we’re really hunting for is the resource that runs out first.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Capacity, storage and traffic (assumptions labeled).',
      code: `Assumptions
  Registered developers           2 million
  Peak concurrent workspaces      40,000 (2% of users)
  Default machine                 2 vCPU, 4 GB RAM, 32 GB disk
  Host machine                    64 vCPU, 256 GB RAM

Workspaces per host
  Memory (not overcommitted): (256 GB - 16 GB for the host) / 4 GB = 60
  CPU (2x overcommit; editors are idle most of the time): 128 / 2  = 64
  Memory is the binding limit                                     ≈ 60

Hosts at peak
  40,000 / 60                    ≈ 670 hosts
  + 20% headroom and warm pool   ≈ 800 hosts

Storage
  Workspaces kept (running or stopped)   300,000
  Average disk actually used             5 GB (thin provisioned)
  300,000 x 5 GB                 = 1.5 PB of snapshots, before deduplication

Network
  Edits, LSP and terminal traffic: a few KB/s per active user
  40,000 x 5 KB/s                ≈ 200 MB/s (≈ 1.6 Gbit/s) across the fleet

Startup
  Cold: pull a 1 GB image at 1 Gbit/s ≈ 8 s, then clone + install
        dependencies, often 1-5 minutes for a real project
  From a cached image and a prebuild snapshot: a few seconds`,
    },
    {
      kind: 'text',
      text: 'Walk through the middle block. A host has 256 GB, we keep 16 GB for the host itself, and each workspace takes 4 GB: room for 60. CPU is more forgiving. A vCPU is one virtual processor core, and a 64-core host can promise 128 vCPUs, because most editors sit idle at any moment. That’s **overcommitting**. Memory can’t be overcommitted: taking it back from a running process makes it crash or swap to disk, which is very slow. So memory runs out first, and 40,000 workspaces need about 670 hosts, or 800 with headroom.\n\n**An idle workspace holds just as much memory as a busy one.**',
    },
    {
      kind: 'list',
      items: [
        '**Idle time is the cost lever.** Developers step away for hours. Every idle workspace we stop frees 4 GB of RAM for someone else.',
        '**Startup is dominated by setup, not booting.** Installing dependencies takes far longer than starting a sandbox, which is why prebuilds matter so much.',
        '**Bandwidth is small, latency is not.** Editing is text. How long each round trip takes matters far more than how many bytes flow.',
        '**Storage is thin provisioned.** A 32 GB disk only uses space for the blocks actually written, which is why the average is 5 GB. The warm pool (sandboxes booted in advance with no user data) comes up in the scheduling deep dive.',
      ],
    },

    { kind: 'heading', text: 'API and data model' },
    {
      kind: 'text',
      text: 'A handful of REST calls manage workspaces, a few per session. The real work flows over one WebSocket per open editor.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'The control-plane API (REST) and the one data-plane connection.',
      code: `POST   /v1/workspaces                { repo, branch, machine }  -> 202
GET    /v1/workspaces/{id}           status: starting | running | stopping | stopped
POST   /v1/workspaces/{id}/start     resume a stopped workspace
POST   /v1/workspaces/{id}/stop
DELETE /v1/workspaces/{id}
GET    /v1/workspaces/{id}/ports     forwarded ports and who may see them

WebSocket  wss://edit.example/ws/{id}/agent
  one connection, many channels: files, terminals, LSP, extensions`,
    },
    {
      kind: 'text',
      text: 'Notice that creating a workspace returns `202`, not a running workspace; the first key flow shows why. And files, terminals, LSP and extensions share one WebSocket as channels, so the browser keeps one connection open, not four.\n\nThe database is the lab’s sign-in register: which workspaces exist and where, never the code itself.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Control-plane tables. The file contents themselves live on volumes and in snapshots, not in this database.',
      code: `CREATE TABLE workspaces (
  id              text PRIMARY KEY,
  owner_id        text NOT NULL,
  repo            text NOT NULL,
  branch          text NOT NULL,
  machine_type    text NOT NULL,          -- '2cpu-4gb', '4cpu-8gb', ...
  state           text NOT NULL,          -- pending | starting | running
                                          -- | stopping | stopped | deleted
  host_id         text,                   -- set only while running
  snapshot_id     text,                   -- latest snapshot of the volume
  image_digest    text NOT NULL,
  last_active_at  timestamptz NOT NULL,
  created_at      timestamptz NOT NULL
);

CREATE TABLE hosts (
  id              text PRIMARY KEY,
  region          text NOT NULL,
  mem_total_mb    int NOT NULL,
  mem_free_mb     int NOT NULL,
  vcpu_free       int NOT NULL,           -- after overcommit
  state           text NOT NULL           -- active | draining | down
);

CREATE TABLE snapshots (
  id              text PRIMARY KEY,
  workspace_id    text,                   -- NULL for prebuilds
  parent_id       text,                   -- incremental: only changed blocks
  object_prefix   text NOT NULL,          -- location in object storage
  size_bytes      bigint NOT NULL,
  created_at      timestamptz NOT NULL
);

CREATE TABLE prebuilds (
  repo text, branch text, commit_sha text,
  snapshot_id text, status text, created_at timestamptz,
  PRIMARY KEY (repo, branch, commit_sha)
);`,
    },
    {
      kind: 'text',
      text: 'Three columns carry the design. `host_id` is set only while a workspace runs: a stopped one lives on no machine, only in its `snapshot_id`. A snapshot’s `parent_id` lets it store only the blocks that changed. And prebuilds are keyed by repo, branch and commit, so the newest ready one is a single lookup.\n\n**The register says where your work is. It never holds the work.**',
    },

    { kind: 'heading', text: 'Architecture, one component at a time' },
    {
      kind: 'text',
      text: 'In the lab, the assistant decides who sits where, but once you’re typing, they could step out for tea and you wouldn’t notice. Our system splits the same way. The **control plane** (orchestrator and its database) decides where workspaces run and manages their lifecycle. The **data plane** (gateway, hosts and workspace processes) carries every keystroke, file and terminal byte. So the control plane can be slow, or briefly down, without interrupting anyone already editing.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building up the cloud editor',
        width: 800,
        height: 460,
        nodes: allNodes.map((n) => (n.id === 'browser' || n.id === 'gateway' ? n : { ...n, hidden: true })),
        edges: archEdges,
        groups: [{ ...hostGroup, hidden: true }],
        steps: [
          {
            title: 'The editor runs in the browser',
            caption: 'Start with what Meera sees. The editor is a web app that runs entirely in her browser: buffers, rendering, highlighting. In front of everything sits a gateway that checks who she is. So far there’s nothing to edit.',
            focus: ['browser', 'gateway'],
            activeEdges: ['e-b-g'],
          },
          {
            title: 'Add an orchestrator',
            caption: 'Meera clicks "Open acme/shop". Something must create the workspace, start it somewhere and, later, stop it. That’s the orchestrator, our lab assistant. It’s the **control plane**: it manages workspaces but never sits in the path of keystrokes.',
            show: ['orch', 'e-g-o'],
            focus: ['gateway', 'orch'],
            activeEdges: ['e-g-o'],
          },
          {
            title: 'Give it a database',
            caption: 'The orchestrator must remember which workspaces exist, who owns them, where each one runs and which snapshot restores it, even after it restarts itself. That state goes in a workspace database, the lab’s sign-in register.',
            show: ['wsdb', 'e-o-db'],
            focus: ['orch', 'wsdb'],
            activeEdges: ['e-o-db'],
          },
          {
            title: 'Add a pool of hosts',
            caption: 'Workspaces run on a fleet of large machines, the rows of the lab. Each host (one is drawn here) runs a host daemon. It takes orders from the orchestrator and reports its free memory and CPU, so the orchestrator knows where there’s room.',
            show: ['host', 'hostd', 'e-o-h'],
            focus: ['orch', 'hostd'],
            activeEdges: ['e-o-h'],
          },
          {
            title: 'One sandbox per workspace',
            caption: 'Each workspace gets its own isolated sandbox (a container or microVM, see the terms above), like a locked desk. Inside runs an agent: the one server the editor talks to, over a single WebSocket that the gateway routes.',
            show: ['agent', 'e-h-a', 'e-g-a'],
            focus: ['gateway', 'hostd', 'agent'],
            activeEdges: ['e-h-a', 'e-g-a'],
          },
          {
            title: 'Give each workspace a disk',
            caption: 'The code, installed dependencies and uncommitted edits need a disk that outlives any one sandbox. Each workspace gets its own volume, mounted at `/workspace`, which the agent reads and writes.',
            show: ['volume', 'e-a-v'],
            focus: ['agent', 'volume'],
            activeEdges: ['e-a-v'],
          },
          {
            title: 'Images come from a registry',
            caption: 'A sandbox starts from an **image**: a packaged file system with the operating system, runtimes and tools. Images stack in layers, say a Linux base, then Node.js, then project tools, and images with the same base share those layers. Hosts pull images from a registry and cache layers, so popular images start without a download.',
            show: ['registry', 'e-r-h'],
            focus: ['registry', 'hostd'],
            activeEdges: ['e-r-h'],
          },
          {
            title: 'Add terminals',
            caption: 'The agent starts shells attached to pseudo-terminals. Terminal input and output ride the same WebSocket as everything else, on a channel of their own.',
            show: ['pty', 'e-a-p'],
            focus: ['agent', 'pty'],
            activeEdges: ['e-a-p'],
          },
          {
            title: 'Add language servers',
            caption: 'For each language in the project, the agent starts a language server right next to the files. The editor’s LSP requests pass through the agent, and the server reads the project straight from the local disk.',
            show: ['lsp', 'e-a-l'],
            focus: ['agent', 'lsp'],
            activeEdges: ['e-a-l'],
          },
          {
            title: 'Add the extension host',
            caption: 'Extensions that need files or tools (linters, test runners, debuggers) run in a separate extension host process inside the workspace. Purely visual extensions can run in the browser instead.',
            show: ['ext', 'e-a-e'],
            focus: ['agent', 'ext'],
            activeEdges: ['e-a-e'],
          },
          {
            title: 'Connect to Git',
            caption: 'The workspace clones the repository and later pushes Meera’s commits, using a short-lived token that works for that one repository only.',
            show: ['git', 'e-a-git'],
            focus: ['agent', 'git'],
            activeEdges: ['e-a-git'],
          },
          {
            title: 'Persist with snapshots',
            caption: 'When a workspace stops, its volume is snapshotted to object storage and the host is freed. Restoring the snapshot recreates the disk on any host, the way a personal drive follows a student to any free desk. No workspace is tied to one machine.',
            show: ['snapshots', 'e-s-v'],
            focus: ['snapshots', 'volume'],
            activeEdges: ['e-s-v'],
          },
          {
            title: 'Control plane and data plane',
            caption: 'Top: the control plane, used only when workspaces start, stop or move. Middle and right: the data plane, carrying every edit and terminal byte. The orchestrator can restart without disconnecting anyone who’s already editing.',
            focus: ['orch', 'wsdb', 'gateway', 'agent', 'lsp', 'pty', 'ext', 'volume'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The control plane sets up the desk, then gets out of the way.**',
    },

    { kind: 'heading', text: 'Key flow: opening a workspace' },
    {
      kind: 'text',
      text: 'Meera opens `acme/shop` on branch `main`, and a prebuild for the latest commit already exists. Let’s follow her click to the file tree.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From click to a running workspace',
        width: 800,
        height: 460,
        nodes: flowNodes,
        edges: flowEdges,
        groups: [hostGroup],
        steps: [
          {
            title: 'Ask for a workspace',
            caption: 'Meera’s browser asks for a new workspace. The gateway checks her session and passes the request to the orchestrator, along with her verified user id.',
            focus: ['browser', 'gateway', 'orch'],
            activeEdges: ['e-b-g', 'e-g-o'],
            packets: [{ path: ['browser', 'gateway', 'orch'], label: 'POST /workspaces' }],
            inspect: [{ label: 'HTTP request', content: 'POST /v1/workspaces HTTP/1.1\nHost: edit.example\nCookie: session=...\nContent-Type: application/json\n\n{ "repo": "acme/shop", "branch": "main",\n  "machine": "2cpu-4gb" }' }],
          },
          {
            title: 'Record the workspace',
            caption: 'The orchestrator writes a row in state `pending`, like a new name in the sign-in register. Then it looks up the newest ready prebuild for this branch.',
            focus: ['orch', 'wsdb'],
            activeEdges: ['e-o-db'],
            packets: [{ path: ['orch', 'wsdb'], label: 'INSERT', tone: 'data' }],
            inspect: [{ label: 'SQL', content: "INSERT INTO workspaces (id, owner_id, repo, branch,\n  machine_type, state, image_digest, last_active_at,\n  created_at)\nVALUES ('ws_7f3a', 'u_42', 'acme/shop', 'main',\n  '2cpu-4gb', 'pending', 'sha256:9c1e...', now(), now());\n\nSELECT snapshot_id FROM prebuilds\nWHERE repo = 'acme/shop' AND branch = 'main'\n  AND status = 'ready'\nORDER BY created_at DESC LIMIT 1;  -- snap_pb_4821" }],
          },
          {
            title: 'Reply right away',
            caption: 'Starting takes seconds, so the API doesn’t hold the request open. It returns `202 Accepted` with the workspace id right away. The browser shows a progress screen and watches the status.',
            focus: ['orch', 'gateway', 'browser'],
            activeEdges: ['e-g-o', 'e-b-g'],
            packets: [{ path: ['orch', 'gateway', 'browser'], label: '202 Accepted', tone: 'response' }],
            nodeState: { browser: { note: 'Starting workspace…' } },
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 202 Accepted\nLocation: /v1/workspaces/ws_7f3a\n\n{ "id": "ws_7f3a", "state": "pending" }' }],
          },
          {
            title: 'Choose a host',
            caption: 'The orchestrator keeps only hosts in the user’s region with 4 GB of memory free. Among those, it prefers the tightest fit: the host with the least room left over that already has the image cached. Packing hosts tightly, like boxes into as few trucks as possible, leaves whole machines free for large workspaces.',
            focus: ['orch'],
            nodeState: { orch: { tone: 'busy', badge: 'scheduling' }, browser: { note: 'Starting workspace…' } },
            inspect: [{ label: 'Candidate hosts (eu-west)', content: 'host   free mem  free vCPU  image cached\nh-12   3.5 GB    11         yes       no: too little memory\nh-17   9.0 GB    14         yes       chosen: tightest fit\nh-31   40 GB     60         no        fits, but wastes room\n\n(vCPU counted after 2x overcommit)' }],
          },
          {
            title: 'Tell the host to start it',
            caption: 'The orchestrator sends the host daemon on h-17 a start command: which image, which snapshot to restore, how much CPU and memory, which network policy, and a reference to the secrets to inject.',
            focus: ['orch', 'hostd'],
            activeEdges: ['e-o-h'],
            packets: [{ path: ['orch', 'hostd'], label: 'start ws_7f3a' }],
            nodeState: { browser: { note: 'Starting workspace…' } },
            inspect: [{ label: 'Start command', content: '{ "workspace_id": "ws_7f3a",\n  "image": "registry.example/node-20@sha256:9c1e...",\n  "restore": "snap_pb_4821",\n  "cpu": 2, "memory_mb": 4096, "disk_gb": 32,\n  "network_policy": "default-egress",\n  "secrets": ["git-token:acme/shop (1 h)"] }' }],
          },
          {
            title: 'Pull any missing image layers',
            caption: 'Images are made of layers, and h-17 already has most of them cached. Only one small layer needs downloading.',
            focus: ['registry', 'hostd'],
            activeEdges: ['e-r-h'],
            packets: [{ path: ['registry', 'hostd'], label: '1 layer, 38 MB', tone: 'data' }],
            nodeState: { browser: { note: 'Starting workspace…' } },
            inspect: [{ label: 'Image pull', content: 'node-20@sha256:9c1e... (6 layers)\n  5 layers already cached on h-17\n  pulling sha256:41ab...  38 MB' }],
          },
          {
            title: 'Restore the prebuild',
            caption: 'The volume is created from the prebuild snapshot: code checked out, dependencies installed, build cache warm. It’s the desk with the software already set up. Blocks are fetched lazily on first read, so the sandbox can start before every byte has arrived.',
            focus: ['snapshots', 'volume'],
            activeEdges: ['e-s-v'],
            packets: [{ path: ['snapshots', 'volume'], label: 'restore', tone: 'data' }],
            nodeState: { browser: { note: 'Starting workspace…' } },
            inspect: [{ label: 'Restore', content: 'snap_pb_4821 -> vol_ws_7f3a\n  repo at commit 8c2d1e0\n  node_modules installed, build cache warm\n  mode: lazy (blocks fetched on first read)' }],
          },
          {
            title: 'Boot the sandbox',
            caption: 'The host daemon starts the sandbox with the volume mounted at `/workspace` and the secrets injected as environment variables. The agent process starts inside it.',
            focus: ['hostd', 'agent', 'volume'],
            activeEdges: ['e-h-a', 'e-a-v'],
            packets: [{ path: ['hostd', 'agent'], label: 'boot' }],
            nodeState: { agent: { tone: 'busy', badge: 'booting' }, browser: { note: 'Starting workspace…' } },
          },
          {
            title: 'The agent reports ready',
            caption: 'The agent signals that it’s listening. The host daemon passes the news up, and the orchestrator marks the workspace `running` on h-17.',
            focus: ['agent', 'hostd', 'orch', 'wsdb'],
            activeEdges: ['e-h-a', 'e-o-h', 'e-o-db'],
            packets: [{ path: ['agent', 'hostd', 'orch', 'wsdb'], label: 'ready', tone: 'event' }],
            nodeState: { agent: { tone: 'ok', badge: 'ready' }, browser: { note: 'Starting workspace…' } },
            inspect: [{ label: 'SQL', content: "UPDATE workspaces\nSET state = 'running', host_id = 'h-17',\n    last_active_at = now()\nWHERE id = 'ws_7f3a';" }],
          },
          {
            title: 'The browser learns it is running',
            caption: 'The browser has been watching the status endpoint. Now it sees `running`, about four seconds after Meera’s click.',
            focus: ['orch', 'gateway', 'browser'],
            activeEdges: ['e-g-o', 'e-b-g'],
            packets: [{ path: ['orch', 'gateway', 'browser'], label: 'running', tone: 'response' }],
            inspect: [{ label: 'Status', content: 'GET /v1/workspaces/ws_7f3a\n\n200 OK\n{ "id": "ws_7f3a", "state": "running",\n  "agent_url": "wss://edit.example/ws/ws_7f3a/agent" }' }],
          },
          {
            title: 'Open the WebSocket',
            caption: 'The browser opens one WebSocket to the agent. The gateway checks the session cookie and the `Origin` header, which the browser sets to the site that opened the socket. Browsers attach cookies to WebSockets but skip their usual cross-site rules for them. Without this check, any web page could open a socket with Meera’s cookie. Then the gateway finds the host for `ws_7f3a` and connects the two.',
            focus: ['browser', 'gateway', 'agent'],
            activeEdges: ['e-b-g', 'e-g-a'],
            packets: [{ path: ['browser', 'gateway', 'agent'], label: 'Upgrade' }],
            inspect: [
              { label: 'Upgrade request', content: 'GET /ws/ws_7f3a/agent HTTP/1.1\nHost: edit.example\nUpgrade: websocket\nConnection: Upgrade\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\nSec-WebSocket-Version: 13\nOrigin: https://edit.example\nCookie: session=...' },
              { label: 'Response', content: 'HTTP/1.1 101 Switching Protocols\nUpgrade: websocket\nConnection: Upgrade\nSec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=' },
            ],
          },
          {
            title: 'Load the file tree',
            caption: 'The editor asks the agent for the top-level directory and draws the file tree. From here on, the control plane is out of the picture: the editor talks only to the agent. Shells, language servers and the extension host start when Meera opens a terminal or a file, and Git isn’t needed yet, because the prebuild already holds the code.',
            focus: ['browser', 'gateway', 'agent', 'volume'],
            activeEdges: ['e-b-g', 'e-g-a', 'e-a-v'],
            packets: [{ path: ['agent', 'gateway', 'browser'], label: 'file tree', tone: 'response' }],
            nodeState: { browser: { tone: 'ok', badge: 'ready', note: 'editing acme/shop' } },
            inspect: [{ label: 'Agent protocol (JSON-RPC)', content: '-> {"jsonrpc":"2.0","id":1,\n    "method":"fs/readDirectory",\n    "params":{"path":"/workspace"}}\n<- {"jsonrpc":"2.0","id":1,"result":[\n    ["src","dir"],["tests","dir"],\n    ["package.json","file"],["README.md","file"]]}' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why does `POST /workspaces` return `202 Accepted` instead of waiting and returning `201 Created` with a running workspace?',
      answer: 'Because starting can take anywhere from a couple of seconds to several minutes (a cold image pull, or no prebuild). Holding an HTTP request open that long ties up connections and runs into proxy timeouts, and a retry might start a second workspace. Returning `202` with a status URL separates "we got your request" from "the work is done". The client then watches the status, by polling or through a server-sent event stream, to show progress.',
    },

    { kind: 'heading', text: 'Key flow: typing and autocomplete' },
    {
      kind: 'text',
      text: 'Meera opens `src/cart.ts` and starts typing. If letters lag behind her fingers, she’ll notice at once, so this flow decides whether the product feels good. The rule: **anything she sees as she types is handled in the browser**. Only questions that need the whole project (completions, errors, definitions) go to the language server, in the background. The messages follow the [LSP specification](https://microsoft.github.io/language-server-protocol/); the agent relays them.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Typing `cart.` and getting suggestions',
        width: 800,
        height: 320,
        nodes: [acEditor, acGateway, acAgent, acLsp, acVolume],
        edges: [
          { id: 'a-e-g', from: 'browser', to: 'gateway' },
          { id: 'a-g-a', from: 'gateway', to: 'agent' },
          { id: 'a-a-l', from: 'agent', to: 'lsp' },
          { id: 'a-a-v', from: 'agent', to: 'volume' },
        ],
        steps: [
          {
            title: 'The keystroke is handled locally',
            caption: 'Meera types `.` after `cart`. The editor updates its in-memory buffer and draws the character at once. No network is involved, so typing feels just like a local editor.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'ok', badge: 'drawn locally' } },
            inspect: [{ label: 'Editor buffer', content: 'src/cart.ts   version 41 -> 42 (local)\n\n12 |   const total = cart.\n                           ^ cursor' }],
          },
          {
            title: 'Send the change',
            caption: 'In the background, the editor sends only the change (one character at line 12) with the new document version. The agent and server keep their own copy of the open file in sync.',
            focus: ['browser', 'gateway', 'agent'],
            activeEdges: ['a-e-g', 'a-g-a'],
            packets: [{ path: ['browser', 'gateway', 'agent'], label: 'didChange' }],
            inspect: [{ label: 'LSP notification', content: '{"jsonrpc":"2.0",\n "method":"textDocument/didChange",\n "params":{\n  "textDocument":{"uri":"file:///workspace/src/cart.ts",\n                  "version":42},\n  "contentChanges":[{\n   "range":{"start":{"line":11,"character":20},\n            "end":{"line":11,"character":20}},\n   "text":"."}]}}' }],
          },
          {
            title: 'Relay to the language server',
            caption: 'The agent writes the message to the language server’s standard input (stdin, the stream a process reads from). Over stdio, LSP frames each message with a `Content-Length` header and a blank line. One catch: LSP lines are zero-based, so the editor’s line 12 is line 11.',
            focus: ['agent', 'lsp'],
            activeEdges: ['a-a-l'],
            packets: [{ path: ['agent', 'lsp'], label: 'didChange' }],
            inspect: [{ label: 'On the server’s stdin', content: 'Content-Length: 236\n\n{"jsonrpc":"2.0","method":"textDocument/didChange",...}' }],
          },
          {
            title: 'Ask for completions',
            caption: 'A `.` is a trigger character, so the editor also sends a completion request for the cursor position. This one is a request with an `id`, so a reply is expected.',
            focus: ['browser', 'gateway', 'agent', 'lsp'],
            activeEdges: ['a-e-g', 'a-g-a', 'a-a-l'],
            packets: [{ path: ['browser', 'gateway', 'agent', 'lsp'], label: 'completion' }],
            inspect: [{ label: 'LSP request', content: '{"jsonrpc":"2.0","id":7,\n "method":"textDocument/completion",\n "params":{\n  "textDocument":{"uri":"file:///workspace/src/cart.ts"},\n  "position":{"line":11,"character":21},\n  "context":{"triggerKind":2,"triggerCharacter":"."}}}' }],
          },
          {
            title: 'The server works it out',
            caption: 'The language server keeps a parsed, type-checked model of the project in memory. It resolves `cart` to type `Cart` (declared in another file it read from the local disk) and lists its members.',
            focus: ['lsp', 'volume'],
            nodeState: { lsp: { tone: 'busy', badge: 'type-checking' } },
            inspect: [{ label: 'Server view', content: 'cart: Cart        (src/types.ts:4)\nmembers: items, subtotal(), applyCoupon(code)' }],
          },
          {
            title: 'Suggestions come back',
            caption: 'The reply travels back the same way. `kind` tells the editor which icon to show (5 is a field, 2 is a method). The whole exchange costs roughly one network round trip plus the server’s thinking time.',
            focus: ['lsp', 'agent', 'gateway', 'browser'],
            activeEdges: ['a-a-l', 'a-g-a', 'a-e-g'],
            packets: [{ path: ['lsp', 'agent', 'gateway', 'browser'], label: '3 items', tone: 'response' }],
            inspect: [{ label: 'LSP response', content: '{"jsonrpc":"2.0","id":7,"result":{\n "isIncomplete":false,\n "items":[\n  {"label":"items","kind":5,"detail":"CartItem[]"},\n  {"label":"subtotal","kind":2,"detail":"(): number"},\n  {"label":"applyCoupon","kind":2,\n   "detail":"(code: string): void"}]}}' }],
          },
          {
            title: 'Keep typing, filter locally',
            caption: 'Meera types `su`. The server said the list is complete (`isIncomplete: false`), so the editor filters it down to `subtotal` locally, without asking again. Each keystroke still sends a small `didChange` in the background.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'ok', badge: '1 match' } },
          },
          {
            title: 'Save writes to the volume',
            caption: 'When Meera saves, the editor sends the file to the agent, which writes it to the volume and tells the language server with `textDocument/didSave`. The volume, not the browser, is the source of truth.',
            focus: ['browser', 'gateway', 'agent', 'volume'],
            activeEdges: ['a-e-g', 'a-g-a', 'a-a-v'],
            packets: [{ path: ['browser', 'gateway', 'agent', 'volume'], label: 'write file', tone: 'data' }],
            inspect: [{ label: 'Agent protocol', content: '-> {"jsonrpc":"2.0","id":31,"method":"fs/writeFile",\n    "params":{"path":"/workspace/src/cart.ts",\n              "version":45,"content":"..."}}' }],
          },
          {
            title: 'Saved, and the server knows',
            caption: 'Once the bytes are on the volume, the agent answers the editor, which clears the unsaved dot on the tab. In parallel it sends `textDocument/didSave` to the language server. Typing never waited for any of this.',
            focus: ['browser', 'gateway', 'agent', 'lsp'],
            activeEdges: ['a-e-g', 'a-g-a', 'a-a-l'],
            packets: [
              { path: ['agent', 'gateway', 'browser'], label: 'saved', tone: 'response' },
              { path: ['agent', 'lsp'], label: 'didSave', tone: 'event' },
            ],
            nodeState: { browser: { tone: 'ok', badge: 'saved' } },
            inspect: [
              { label: 'Agent reply', content: '<- {"jsonrpc":"2.0","id":31,"result":{"ok":true}}' },
              { label: 'LSP notification', content: '{"jsonrpc":"2.0",\n "method":"textDocument/didSave",\n "params":{"textDocument":\n   {"uri":"file:///workspace/src/cart.ts"}}}' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Typing is local. Everything else is allowed to be a little late.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'Simplified: some editors run language extensions in a remote extension host, which in turn talks LSP to the language server, rather than relaying LSP straight from the browser. Either way the expensive part, the language server reading the whole project, runs next to the files.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'How VS Code splits extensions',
      text: 'Microsoft’s VS Code [documentation](https://code.visualstudio.com/api/advanced-topics/remote-extensions) describes this split: UI extensions always run on the user’s machine, while workspace extensions run in a remote extension host next to the workspace. The [LSP site](https://microsoft.github.io/language-server-protocol/) states the protocol’s goal: one language server reused by many development tools.',
    },
    {
      kind: 'think',
      question: 'The user types quickly and a completion response for version 42 arrives after the buffer is already at version 45. What should the editor do?',
      answer: 'Compare versions and positions. Every request is tied to a document version and a cursor position. Maybe the document changed in a way that makes the reply wrong: the cursor moved elsewhere, or the text before it changed. Then the editor drops the stale result, or re-filters it against the current word. That’s why language features can be asynchronous without ever blocking typing: a late answer is simply ignored.',
    },

    { kind: 'heading', text: 'Key flow: idle shutdown and fast resume' },
    {
      kind: 'text',
      text: 'At 18:05 Meera closes the tab and heads home. Her workspace still holds 4 GB of memory. Multiply that by thousands of sleeping developers, and the lab is full of reserved desks with nobody at them. Most of this design’s savings come from closing idle desks and bringing them back quickly the next morning, on whichever host has room.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Stopping overnight, resuming in the morning',
        width: 800,
        height: 380,
        nodes: [irBrowser, irOrch, irDb, ws17, ws31, irSnap],
        edges: [
          { id: 'i-b-o', from: 'browser', to: 'orch' },
          { id: 'i-o-db', from: 'orch', to: 'wsdb' },
          { id: 'i-o-17', from: 'orch', to: 'ws17' },
          { id: 'i-17-s', from: 'ws17', to: 'snapshots' },
          { id: 'i-o-31', from: 'orch', to: 'ws31', hidden: true },
          { id: 'i-s-31', from: 'snapshots', to: 'ws31', hidden: true },
          { id: 'i-b-31', from: 'browser', to: 'ws31', curve: 110, hidden: true },
        ],
        steps: [
          {
            title: 'Heartbeats show no activity',
            caption: 'The agent reports activity every minute: editor connections, keystrokes, terminal output. Meera closed the tab at 18:05, so by 18:35 the workspace has been idle for 30 minutes.',
            focus: ['ws17', 'orch'],
            activeEdges: ['i-o-17'],
            packets: [{ path: ['ws17', 'orch'], label: 'heartbeat', tone: 'event' }],
            nodeState: { ws17: { badge: 'idle 30 min' } },
            inspect: [{ label: 'Heartbeat', content: '{ "workspace_id": "ws_7f3a", "connections": 0,\n  "last_input_at": "2026-11-28T18:05:12Z",\n  "busy_processes": 0 }' }],
          },
          {
            title: 'The orchestrator stops it',
            caption: 'The idle timeout (30 minutes, a user setting) has passed and nothing is running in the background, so the orchestrator sends a stop command.',
            focus: ['orch', 'ws17'],
            activeEdges: ['i-o-17'],
            packets: [{ path: ['orch', 'ws17'], label: 'stop' }],
            nodeState: { ws17: { tone: 'warn', badge: 'stopping' } },
          },
          {
            title: 'Snapshot the volume',
            caption: 'The host flushes the file system and uploads a snapshot. It’s incremental: only blocks that changed since the prebuild it started from are uploaded, compressed.',
            focus: ['ws17', 'snapshots'],
            activeEdges: ['i-17-s'],
            packets: [{ path: ['ws17', 'snapshots'], label: '412 MB changed', tone: 'data' }],
            nodeState: { ws17: { tone: 'warn', badge: 'snapshotting' } },
            inspect: [{ label: 'Snapshot', content: 'snap_ws_7f3a_0042\n  parent: snap_pb_4821 (prebuild)\n  changed blocks: 412 MB -> 160 MB compressed\n  includes: uncommitted edits, new branch, caches' }],
          },
          {
            title: 'Free the host',
            caption: 'The sandbox and its local volume are deleted, and 4 GB of memory on h-17 goes back to the pool. The database records the new snapshot. Overnight, this workspace costs only snapshot storage: a personal drive with no desk attached.',
            focus: ['orch', 'wsdb'],
            activeEdges: ['i-o-db'],
            packets: [{ path: ['orch', 'wsdb'], label: 'state stopped', tone: 'data' }],
            hide: ['ws17', 'i-o-17', 'i-17-s'],
            inspect: [{ label: 'SQL', content: "UPDATE workspaces\nSET state = 'stopped', host_id = NULL,\n    snapshot_id = 'snap_ws_7f3a_0042'\nWHERE id = 'ws_7f3a';" }],
          },
          {
            title: 'Next morning: open it again',
            caption: 'At 09:10 the next morning, Meera opens the workspace again. Her browser calls `POST /v1/workspaces/ws_7f3a/start` and gets `202 Accepted` at once, as with the first start.',
            focus: ['browser', 'orch'],
            activeEdges: ['i-b-o'],
            packets: [
              { path: ['browser', 'orch'], label: 'POST …/start' },
              { path: ['orch', 'browser'], label: '202 Accepted', tone: 'response', delay: 1 },
            ],
            nodeState: { browser: { note: 'Resuming…' } },
          },
          {
            title: 'Any host with room will do',
            caption: 'h-17 is full now, and that doesn’t matter. The orchestrator picks h-31 and tells it to start the sandbox from the workspace’s latest snapshot. Any free desk will do.',
            show: ['ws31', 'i-o-31'],
            focus: ['orch', 'ws31'],
            activeEdges: ['i-o-31'],
            packets: [{ path: ['orch', 'ws31'], label: 'start + restore' }],
            nodeState: { browser: { note: 'Resuming…' }, ws31: { tone: 'busy', badge: 'starting' } },
          },
          {
            title: 'Restore lazily',
            caption: 'The volume is rebuilt from the snapshot chain. Blocks are fetched on first read, so the sandbox boots in seconds, and files Meera never touches are fetched in the background or not at all.',
            show: ['snapshots', 'i-s-31'],
            focus: ['snapshots', 'ws31'],
            activeEdges: ['i-s-31'],
            packets: [{ path: ['snapshots', 'ws31'], label: 'blocks on demand', tone: 'data' }],
            nodeState: { browser: { note: 'Resuming…' }, ws31: { tone: 'busy', badge: 'restoring' } },
          },
          {
            title: 'Running again, on h-31',
            caption: 'The agent inside the new sandbox reports ready, and the orchestrator records where the workspace lives now. The register points to h-31, and h-17 isn’t mentioned anywhere.',
            focus: ['ws31', 'orch', 'wsdb'],
            activeEdges: ['i-o-31', 'i-o-db'],
            packets: [{ path: ['ws31', 'orch', 'wsdb'], label: 'ready', tone: 'event' }],
            nodeState: { browser: { note: 'Resuming…' }, ws31: { tone: 'ok', badge: 'ready' } },
            inspect: [{ label: 'SQL', content: "UPDATE workspaces\nSET state = 'running', host_id = 'h-31'\nWHERE id = 'ws_7f3a';" }],
          },
          {
            title: 'Reconnect and carry on',
            caption: 'The browser sees `running` on the status endpoint, reconnects and reopens the same tabs, uncommitted edits intact. Terminals start fresh: yesterday’s running processes are gone, because only the disk was saved.',
            show: ['i-b-31'],
            focus: ['browser', 'ws31'],
            activeEdges: ['i-b-31'],
            packets: [{ path: ['browser', 'ws31'], label: 'WebSocket' }],
            nodeState: { browser: { tone: 'ok', note: 'same files, fresh shell' }, ws31: { tone: 'ok', badge: 'running' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A stopped workspace is just a snapshot, and a snapshot can wake up anywhere.**',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Prebuilds cut startup time',
      text: 'When someone pushes to `main`, a prebuild job starts a workspace, runs the repository’s setup commands (install dependencies, generate code, first build), and snapshots the result. New workspaces restore that snapshot instead of repeating minutes of setup. Prebuild jobs are retryable batch work, so they can run on cheaper interruptible capacity (spare cloud machines sold at a discount that the provider can take back at short notice). Some microVM technologies can also snapshot memory, restoring running processes too, at the cost of much larger snapshots.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'GitHub Codespaces does both',
      text: 'GitHub’s documentation says a codespace stops after [30 minutes of inactivity by default](https://docs.github.com/en/codespaces/setting-your-user-preferences/setting-your-timeout-period-for-github-codespaces). Its [prebuilds](https://docs.github.com/en/codespaces/prebuilding-your-codespaces/about-github-codespaces-prebuilds) download source code, editor extensions and dependencies ahead of time, and by default are updated on every push.',
    },

    { kind: 'heading', text: 'Key flow: a private port preview' },
    {
      kind: 'text',
      text: 'Meera runs `npm run dev` on port 3000 and wants to see the app in a browser tab. That server isn’t on the internet, so the gateway forwards traffic to it, but only for people allowed to see this workspace.\n\nThe preview also runs code the platform must treat as untrusted. So it’s served from a **separate domain** (`wsprev.example`, not a subdomain of `edit.example`). The browser then treats it as a different site, and code in it can’t read the editor’s cookies or the responses of the editor’s APIs.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Opening https://3000-ws-7f3a.wsprev.example',
        width: 800,
        height: 330,
        nodes: [pvBrowser, pvGateway, pvAuth, pvAgent, devServer],
        edges: [
          { id: 'p-b-g', from: 'browser', to: 'gateway' },
          { id: 'p-b-a', from: 'browser', to: 'auth' },
          { id: 'p-g-a', from: 'gateway', to: 'agent' },
          { id: 'p-a-d', from: 'agent', to: 'devServer' },
        ],
        groups: [{ id: 'sandbox', label: 'Workspace sandbox', x: 375, y: 85, w: 415, h: 120 }],
        steps: [
          {
            title: 'A server starts listening',
            caption: 'Meera runs `npm run dev`. The agent watches for new listening sockets inside the sandbox and notices port 3000.',
            focus: ['devServer', 'agent'],
            activeEdges: ['p-a-d'],
            packets: [{ path: ['devServer', 'agent'], label: 'LISTEN :3000', tone: 'event' }],
            inspect: [{ label: 'Detected', content: 'tcp  LISTEN  0.0.0.0:3000   pid 4121 (node)\nvisibility: private (default)' }],
          },
          {
            title: 'Open the preview URL',
            caption: 'The editor shows a link, and Meera opens it in a new tab. Her browser has no preview cookie for this host yet, so the gateway redirects her to the auth service.',
            focus: ['browser', 'gateway'],
            activeEdges: ['p-b-g'],
            packets: [
              { path: ['browser', 'gateway'], label: 'GET /' },
              { path: ['gateway', 'browser'], label: '302 to auth', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Response', content: 'HTTP/1.1 302 Found\nLocation: https://auth.edit.example/preview\n  ?host=3000-ws-7f3a.wsprev.example&state=...' }],
          },
          {
            title: 'Check access',
            caption: 'The auth service knows Meera (user `u_42`) from her editor session and checks that she may view `ws_7f3a`. It redirects back with a one-time code that only this preview host can redeem.',
            focus: ['browser', 'auth'],
            activeEdges: ['p-b-a'],
            packets: [
              { path: ['browser', 'auth'], label: 'who am I?' },
              { path: ['auth', 'browser'], label: 'code, redirect', tone: 'response', delay: 1 },
            ],
            nodeState: { auth: { tone: 'ok', badge: 'u_42 owns it' } },
          },
          {
            title: 'Get a cookie for this host only',
            caption: 'The gateway redeems the code and sets a short-lived cookie scoped to exactly `3000-ws-7f3a.wsprev.example`. It is `HttpOnly`, so scripts in the preview cannot read it.',
            focus: ['browser', 'gateway'],
            activeEdges: ['p-b-g'],
            packets: [
              { path: ['browser', 'gateway'], label: 'GET /?code=…' },
              { path: ['gateway', 'browser'], label: 'Set-Cookie', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Response header', content: 'Set-Cookie: pv=eyJ3cyI6IndzXzdmM2Ei...;\n  Secure; HttpOnly; SameSite=Lax; Path=/;\n  Max-Age=3600' }],
          },
          {
            title: 'Forward into the sandbox',
            caption: 'With a valid cookie, the gateway looks up where `ws_7f3a` runs and forwards the request through the agent to port 3000. Meera’s app never sees the preview cookie, because the gateway strips it.',
            focus: ['browser', 'gateway', 'agent', 'devServer'],
            activeEdges: ['p-b-g', 'p-g-a', 'p-a-d'],
            packets: [{ path: ['browser', 'gateway', 'agent', 'devServer'], label: 'GET /' }],
          },
          {
            title: 'The app responds',
            caption: 'The response comes back the same way. Anyone without access, even a logged-in user who doesn’t own the workspace, gets `403` from the gateway and never reaches the app.',
            focus: ['devServer', 'agent', 'gateway', 'browser'],
            activeEdges: ['p-a-d', 'p-g-a', 'p-b-g'],
            packets: [{ path: ['devServer', 'agent', 'gateway', 'browser'], label: '200 HTML', tone: 'response' }],
            nodeState: { browser: { tone: 'ok', note: 'app preview' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The preview is private to Meera, and a stranger to the editor.**',
    },

    { kind: 'heading', text: 'Deep dive: keystroke latency' },
    {
      kind: 'list',
      items: [
        '**Local first.** The editor, its buffers and syntax highlighting run in the browser. Typing, cursor movement, selection, undo and local search never wait for the network.',
        '**Remote is asynchronous.** Completions, diagnostics and hover info arrive when they arrive, and stale replies are discarded by document version. A slow language server makes suggestions late, never typing slow.',
        '**Terminals are the exception.** A terminal echoes characters only when the shell sends them back, so every keystroke costs a full network round trip. At ~20 ms it feels local; at ~150 ms (another continent) it feels sluggish. This is why workspaces are placed in the region nearest the user (see [Latency, Throughput and Bandwidth](lesson:latency-and-throughput)).',
        '**One connection, many channels.** Files, terminals and LSP share one WebSocket with lightweight channel ids, avoiding a new [TLS handshake](lesson:https-and-tls) for each feature. A large file transfer is split into chunks, so it can’t hold up terminal keystrokes queued behind it.',
      ],
    },
    {
      kind: 'text',
      text: '**The browser owns typing, the workspace owns answers, and only the terminal pays for distance.**',
    },

    { kind: 'heading', text: 'Deep dive: file sync' },
    {
      kind: 'text',
      text: 'The volume is the **source of truth**. The browser holds working copies of open files. So what happens when a file changes on disk while it’s open? `git checkout`, a formatter or a code generator in the terminal can all rewrite files under Meera.\n\nThe agent watches the file system and pushes change events to the editor. On Linux it uses inotify, a kernel feature that reports file changes. If the open buffer has no unsaved edits, the editor quietly reloads it. If it does, the editor shows a conflict and lets Meera compare and choose. Very large or binary files are fetched only when opened.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Adding live collaboration',
      text: 'With one editor per file, ordered messages on one WebSocket are enough. Once two people edit the same file at the same time, you need a merge algorithm such as OT or a CRDT, hosted by the agent or a collaboration service. That is exactly the problem in [Real-Time Collaboration: OT and CRDTs](lesson:real-time-collaboration-crdts).',
    },

    { kind: 'heading', text: 'Deep dive: scheduling and bin packing' },
    {
      kind: 'text',
      text: 'A queue of students waits at the lab door, some needing the big machines. Where should each sit? Placing workspaces on hosts is **bin packing**: fit items of different sizes into as few machines as possible.',
    },
    {
      kind: 'list',
      items: [
        '**Hard limit: memory.** Never place more memory than a host has. CPU is overcommitted (2× here) because most workspaces are idle most of the time, and a host that runs CPU-hot stops receiving new workspaces.',
        '**Pack tightly, but not blindly.** Best-fit placement keeps some hosts completely empty, so a 16 GB workspace always finds room. Pure packing can put many busy workspaces together, so the scheduler also caps CPU load per host.',
        '**Locality.** Prefer hosts that already cache the image, and hosts in the user’s region. A cache miss can cost several seconds.',
        '**Warm pool.** Keep a few sandboxes booted with popular images but no user data, like desks switched on before the students arrive. Assigning one and attaching a volume is faster than booting from scratch. It costs idle capacity, so size it from the observed start rate.',
        '**Draining.** To patch a host, mark it `draining`: no new workspaces, and existing ones move when they next stop, or are snapshotted and restarted elsewhere.',
      ],
    },

    { kind: 'heading', text: 'Deep dive: isolation and security' },
    {
      kind: 'text',
      text: 'Here the lab picture runs out. Lab students are classmates, but workspaces run code nobody reviewed: dependencies, scripts, extensions. Treat each one as potentially hostile, to the platform and to every other workspace.',
    },
    {
      kind: 'table',
      columns: ['Risk', 'Control'],
      rows: [
        ['Escape to the host', 'Containers share the host kernel, so a kernel exploit can escape. For untrusted code, use microVMs (each workspace has its own kernel) or a sandboxed runtime that intercepts system calls, the requests a program makes to the kernel. Never run privileged containers, which may do almost anything the host can.'],
        ['Reaching internal systems', 'Egress rules block the [cloud metadata endpoint](lesson:web-security-essentials) (`169.254.169.254`, an internal address where a cloud machine fetches its own credentials), the platform’s private networks and other workspaces. Outbound internet is allowed but monitored.'],
        ['Abuse', 'Watch for sustained CPU use (crypto mining), outbound spam (block port 25, which mail servers use to deliver email) and scanning. Rate-limit and suspend automatically.'],
        ['Leaked secrets', 'Inject short-lived, narrowly scoped tokens at start from a secrets vault. Never bake them into images or prebuilds. Encrypt snapshots, which can contain whatever the user wrote to disk.'],
        ['Hijacked connections', 'Every request and WebSocket is authorized per workspace. Check `Origin` on WebSocket upgrades. Previews live on a separate domain with per-host cookies.'],
        ['Malicious extensions', 'Extensions run with the workspace’s permissions, not the platform’s. Admins can restrict which extensions may be installed.'],
      ],
    },
    {
      kind: 'text',
      text: '**Lock every desk as if the person sitting at it were an attacker.**',
    },

    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'table',
      columns: ['Bottleneck', 'Symptom', 'Optimization'],
      rows: [
        ['Dependency install on start', 'Minutes before the first edit.', 'Prebuilds on push; cached images with tools preinstalled.'],
        ['Image pulls', 'Seconds of download on a new host.', 'Layer caching, image-aware placement, small base images.'],
        ['Memory per host', 'Hosts fill up at peak hours.', 'Idle shutdown, right-sized default machines, warm pool sized to demand.'],
        ['Terminal round trips', 'Laggy shells for distant users.', 'Run workspaces in the user’s nearest region.'],
        ['Snapshot storage', 'Petabytes of rarely used disks.', 'Incremental snapshots on a prebuild parent, compression, deleting long-stopped workspaces after warning.'],
        ['Language server memory', 'Large projects need gigabytes for type checking.', 'Offer larger machines; start servers only for languages actually opened.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**Cost: stop idle workspaces.** Idle timeouts, with a warning in the editor first.',
        '**Cost: cap machine sizes.** Limit the largest machine and monthly hours per plan.',
        '**Cost: expire storage.** Delete stopped workspaces after, say, 30 days of inactivity, after notifying the owner.',
        '**Cost: prebuild selectively.** Only for active branches, on cheaper interruptible capacity.',
        '**Cost: measure the unit.** Track cost per active developer-hour, not per host.',
      ],
    },

    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'We chose', 'Alternative', 'What it costs'],
      rows: [
        ['Isolation', 'microVM per workspace', 'Plain containers', 'Much stronger isolation for untrusted code, at the cost of some boot time and memory overhead per workspace.'],
        ['Where the editor runs', 'Editor UI in the browser', 'Stream pixels of a remote desktop', 'Local typing speed and crisp text, but the editor must be a web app and extensions must work remotely.'],
        ['Persistence', 'Snapshots to object storage', 'Keep volumes on the host’s disk', 'Any host can resume any workspace and host failures lose nothing, but resume needs a restore step.'],
        ['Start speed', 'Prebuilds plus a warm pool', 'Build everything on demand', 'Starts in seconds, but you pay for prebuild compute and idle warm capacity.'],
        ['Placement', 'Best-fit packing with CPU caps', 'Spread evenly', 'Fewer hosts and room for big machines, but more noisy-neighbor risk (one busy workspace slowing the others on its host).'],
        ['Language features', 'Language servers in the workspace', 'Run them in the browser (WebAssembly, a format for running compiled code in the browser)', 'Full project knowledge and any language, at the cost of a network round trip per request.'],
      ],
    },
    {
      kind: 'think',
      question: 'Why not keep a stopped workspace’s volume on the host’s local disk? Restarting would be instant.',
      answer: 'It ties the workspace to that host. If the host is full in the morning, being patched, or has failed, the workspace can’t start, and a disk failure loses uncommitted work. Local disks of stopped workspaces also fill hosts with data nobody is using. A common compromise is to keep the local copy as a **cache**: resume on the same host if it has room (fast), and restore from the snapshot anywhere else (still correct).',
    },
  ],
  takeaways: [
    'Split the system into a **control plane** (orchestrator, scheduling, lifecycle) and a **data plane** (gateway, agent, terminals, language servers).',
    'Typing is local: the editor runs in the browser, and only file I/O, terminals and language features cross the network, asynchronously.',
    'Each workspace is an isolated sandbox (preferably a microVM) with an agent that serves files, PTYs, language servers and an extension host over one WebSocket.',
    'Memory runs out first, so stop idle workspaces, snapshot volumes to object storage, and resume on any host with room.',
    'Prebuilds and cached images turn minutes of setup into seconds.',
    'Treat workspace code as hostile: strong isolation, egress controls, short-lived secrets, and previews on a separate domain behind per-user auth.',
  ],
  references: [
    {
      title: 'Language Server Protocol Specification - 3.17',
      url: 'https://microsoft.github.io/language-server-protocol/specifications/lsp/3.17/specification/',
      source: 'Microsoft',
      note: 'The exact message formats used in the autocomplete flow: framing, positions, completion items. Reference level.',
    },
    {
      title: 'Supporting Remote Development and GitHub Codespaces',
      url: 'https://code.visualstudio.com/api/advanced-topics/remote-extensions',
      source: 'Visual Studio Code',
      note: 'Where extensions run when the workspace is remote, and why. Intermediate.',
    },
    {
      title: 'About GitHub Codespaces prebuilds',
      url: 'https://docs.github.com/en/codespaces/prebuilding-your-codespaces/about-github-codespaces-prebuilds',
      source: 'GitHub Docs',
      note: 'A production version of prebuilds: what they contain and when they are refreshed. Beginner.',
    },
    {
      title: 'What is gVisor?',
      url: 'https://gvisor.dev/docs/',
      source: 'gVisor (originally created by Google)',
      note: 'A sandbox that intercepts system calls to isolate containers from the host, an alternative to microVMs. Advanced.',
    },
  ],
  explainIt:
    'The editor UI runs entirely in the browser, so typing never waits for the network. When a developer opens a repo, an orchestrator records the workspace, picks a host with enough free memory using best-fit packing, and tells that host to start an isolated microVM from a cached image and a prebuild snapshot. Inside, an agent exposes the file system, terminals over a PTY, language servers speaking LSP, and an extension host, all over one authenticated WebSocket through the gateway.\n\nWhen the workspace goes idle, we snapshot its volume to object storage and free the host, then restore it lazily on any host the next time. Security comes from treating all workspace code as untrusted: strong isolation, blocked access to internal networks and metadata endpoints, short-lived scoped secrets, and port previews on a separate domain behind per-user auth.',
});
