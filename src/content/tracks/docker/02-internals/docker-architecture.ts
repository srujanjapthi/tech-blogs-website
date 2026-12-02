import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/*
 * Values used across this lesson.
 * Engine API v1.57 is the latest version, served by Docker Engine 29.10
 * (docs.docker.com/reference/api/engine/, checked November 2026).
 */
const IMAGE = 'registry.example.com/acme/notes-api:1.4.2';
const CID = '17dc31b9a55d77eef50af98d08857e61ddf6be4a7fd679265cb082770abf6352';
const CID_SHORT = '17dc31b9a55d';

/* ---------- Diagram 1: one docker run, end to end ---------- */

const cli: DiagramNode = {
  id: 'cli',
  label: 'docker CLI',
  sublabel: 'Maya’s terminal',
  kind: 'user',
  x: 90,
  y: 90,
  w: 150,
  info: 'The **Docker client**: the `docker` program Maya types into. It turns each command into HTTP requests for the daemon and prints the replies. Like a waiter, it never cooks: it never creates a container itself.',
};

const dockerd: DiagramNode = {
  id: 'dockerd',
  label: 'dockerd',
  sublabel: 'Docker daemon',
  kind: 'server',
  x: 345,
  y: 90,
  w: 150,
  info: 'The **Docker daemon**, the manager of the kitchen. It serves the Docker Engine API on `/var/run/docker.sock` and keeps track of containers, images, networks and volumes. For the low-level work of running a process, it calls containerd.',
};

const containerd: DiagramNode = {
  id: 'containerd',
  label: 'containerd',
  sublabel: 'container manager',
  kind: 'service',
  x: 620,
  y: 90,
  w: 160,
  info: '**containerd** runs the kitchen on this machine: image storage, container records and running processes. On a standard Linux install it’s a system service of its own, and dockerd talks to it over gRPC.',
};

const shim: DiagramNode = {
  id: 'shim',
  label: 'containerd-shim',
  sublabel: 'runc-v2',
  kind: 'worker',
  x: 620,
  y: 230,
  w: 180,
  info: 'The **shim** (`containerd-shim-runc-v2`): a small process containerd starts for this one container, like a steward who stays with one table. It runs runc when needed, becomes the parent of the container’s process, holds its input and output, and reports how it exited.',
};

const runc: DiagramNode = {
  id: 'runc',
  label: 'runc',
  sublabel: 'OCI runtime',
  kind: 'function',
  x: 345,
  y: 230,
  w: 150,
  info: '**runc** is the low-level runtime, the cook. It reads an OCI runtime spec and asks the Linux kernel for namespaces, a cgroup and the container’s filesystem. Then it exits, so it runs for only a moment on each call.',
};

const proc: DiagramNode = {
  id: 'proc',
  label: 'node server.js',
  sublabel: 'container process',
  kind: 'container',
  x: 620,
  y: 370,
  w: 180,
  hidden: true,
  info: 'The container itself: an ordinary Linux process running the image’s command, `node server.js`. Namespaces fence it off and a cgroup limits it. Inside its namespaces it’s PID 1.',
};

/* ---------- Diagram 2: pulling a missing image ---------- */

const pCli: DiagramNode = {
  id: 'cli',
  label: 'docker CLI',
  sublabel: 'Maya’s terminal',
  kind: 'user',
  x: 90,
  y: 160,
  w: 150,
  info: 'The `docker` client. When the daemon says the image is missing, it’s the CLI that decides to ask for a pull, and then sends the create again.',
};

const pEngine: DiagramNode = {
  id: 'engine',
  label: 'Docker Engine',
  sublabel: 'dockerd + containerd',
  kind: 'server',
  x: 380,
  y: 160,
  w: 180,
  info: 'dockerd and containerd, drawn as one box. On fresh installs of Docker Engine 29 and later, containerd downloads and stores images (the **containerd image store**). Older and upgraded installs use dockerd’s own image store. The requests to the registry are the same either way.',
};

const pRegistry: DiagramNode = {
  id: 'registry',
  label: 'Registry',
  sublabel: 'registry.example.com',
  kind: 'storage',
  x: 680,
  y: 160,
  w: 180,
  info: 'Acme’s private **registry**, the supplier: an HTTPS server that stores images as a manifest plus separate layer files, each named by its SHA-256 digest. It speaks the OCI distribution spec.',
};

const curlSession = `# Create a container (a trimmed version of what docker run sends)
$ curl --unix-socket /var/run/docker.sock \\
    -H "Content-Type: application/json" \\
    -d '{"Image": "${IMAGE}"}' \\
    -X POST "http://localhost/v1.57/containers/create?name=notes-api"
{"Id":"${CID}","Warnings":[]}

# Start it (a name works wherever an ID does)
$ curl --unix-socket /var/run/docker.sock \\
    -X POST http://localhost/v1.57/containers/notes-api/start

# Read its state, using jq to pick one field from the JSON
$ curl -s --unix-socket /var/run/docker.sock \\
    http://localhost/v1.57/containers/notes-api/json | jq .State.Status
"running"`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Maya types one line, `docker run -d --name notes-api -p 8080:3000 …`, and a second later the notes API answers on port 8080. It feels as if the `docker` command did all the work.\n\nThen she tries the same command on a new build server, and it fails at once: "Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?" But the `docker` program is right there. What’s this daemon, and why can’t `docker` just start the container by itself?\n\nBecause `docker` never starts containers. One `docker run` passes through at least five programs, and each has a single job. Once you know them, that error makes sense. So does the warning that Docker access means root access. So does the way Kubernetes runs the same images with no Docker installed. Let’s follow one `docker run` from the keyboard to a running process.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Daemon', meaning: 'A program that runs in the background and waits for requests. Docker’s daemon is called `dockerd`.' },
        { term: 'Docker Engine API', meaning: 'The HTTP API that dockerd serves. Every `docker` command becomes one or more requests to it.' },
        { term: 'containerd', meaning: 'A daemon that manages containers on one machine: image storage, container records and running processes. Docker and many Kubernetes clusters both use it.' },
        { term: 'Shim', meaning: 'A small process containerd starts for each container. It stays alive with the container, holds its input and output, and reports how it exited.' },
        { term: 'runc', meaning: 'The low-level tool that asks the Linux kernel to create a container. It follows the OCI runtime spec and exits once its job is done.' },
        { term: 'OCI', meaning: 'The Open Container Initiative: a Linux Foundation project that publishes open standards for images, runtimes and registries.' },
      ],
    },
    { kind: 'heading', text: 'Five programs behind one command' },
    {
      kind: 'text',
      text: 'Docker is a **client-server** system. The `docker` CLI is the client. The server is **dockerd**, and it listens on a **Unix socket**: a special file, `/var/run/docker.sock`, that programs on the same machine use to talk to each other. By default, no network port is opened at all.\n\nUnder dockerd sit two more layers. **containerd** keeps track of containers and their processes. **runc** does the kernel work of creating one. And for each running container, a small **shim** process stays behind to look after it. `docker build` takes a different path. It goes to **BuildKit**, the build engine inside the Docker Engine, covered in [Writing a Dockerfile](lesson:writing-a-dockerfile).\n\nThat’s a lot of names for one command. A restaurant keeps them straight.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A restaurant',
      text: 'The waiter takes your order at the table and carries it to the counter, but never cooks. The manager checks the order and keeps track of every table. The head chef runs the kitchen and passes each dish to a cook. The cook lights the stove, gets the dish going and moves on to the next order. And a steward stays with your table for the whole meal, then tells the manager when you leave.',
    },
    {
      kind: 'table',
      caption: 'Who does what on one Linux host. The registry is usually a separate server.',
      columns: ['Component', 'In the restaurant', 'Its job', 'How long it runs'],
      rows: [
        ['`docker` (the CLI)', 'The waiter', 'Turns your command into Engine API requests and prints the replies', 'Only while your command runs'],
        ['`dockerd`', 'The manager', 'Serves the Engine API; manages containers, images, networks and volumes; runs builds with BuildKit', 'Always, as a system service'],
        ['`containerd`', 'The head chef', 'Stores container records and (on newer installs) images; starts and tracks container processes', 'Always, as a system service'],
        ['`runc`', 'The cook', 'Creates namespaces, the cgroup and the root filesystem, then starts the process', 'Only during create or start, then it exits'],
        ['`containerd-shim-runc-v2`', 'The table steward', 'Parent of the container’s process; holds its input and output; reports its exit status', 'As long as its container runs'],
        ['Registry', 'The supplier', 'Stores images and serves them over HTTPS', 'A separate server, such as Docker Hub or `registry.example.com`'],
      ],
    },
    {
      kind: 'text',
      text: 'Keep one picture in mind for the rest of the lesson: **the `docker` command only places the order. Everything else happens in the kitchen.**',
    },
    { kind: 'heading', text: 'Following docker run, step by step' },
    {
      kind: 'text',
      text: 'Maya starts the notes API with a 512 MiB memory limit. The image is already on her machine, so nothing needs downloading. Let’s follow her order from the waiter to the stove. The panels show the real requests and files at each stop.\n\nTwo words come up on the way. A **namespace** gives a process its own private view of part of the system, such as its own list of processes. A **cgroup** caps how much CPU and memory a group of processes can use. Both get a full lesson next, in [Namespaces and cgroups](lesson:namespaces-and-cgroups).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'docker run, from the CLI to a running process',
        width: 800,
        height: 440,
        nodes: [cli, dockerd, containerd, shim, runc, proc],
        edges: [
          { id: 'c-d', from: 'cli', to: 'dockerd', label: 'docker.sock' },
          { id: 'd-c', from: 'dockerd', to: 'containerd', label: 'gRPC' },
          { id: 'c-s', from: 'containerd', to: 'shim', label: 'ttrpc' },
          { id: 's-r', from: 'shim', to: 'runc' },
          { id: 'r-p', from: 'runc', to: 'proc', hidden: true },
          { id: 's-p', from: 'shim', to: 'proc', label: 'parent', hidden: true },
        ],
        groups: [{ id: 'host', label: 'Linux host', x: 240, y: 30, w: 550, h: 400 }],
        steps: [
          {
            title: 'Maya runs one command',
            caption: 'Maya starts the notes API in the background, sends host port 8080 to container port 3000, and caps memory at 512 MiB. Like a waiter, the `docker` program doesn’t cook anything. It turns this command into HTTP requests for the daemon.',
            focus: ['cli'],
            inspect: [{ label: 'Command', content: `$ docker run -d --name notes-api -p 8080:3000 \\\n    --memory 512m \\\n    ${IMAGE}` }],
          },
          {
            title: 'A create request over the Unix socket',
            caption: 'The CLI connects to `/var/run/docker.sock` and sends `POST /containers/create`. Each flag became a JSON field: `--memory 512m` is now `536870912` bytes. The `v1.57` in the path is the API version, the latest at the time of writing.',
            focus: ['cli', 'dockerd'],
            activeEdges: ['c-d'],
            packets: [{ path: ['cli', 'dockerd'], label: 'POST create' }],
            inspect: [
              {
                label: 'HTTP request (headers trimmed)',
                content: `POST /v1.57/containers/create?name=notes-api HTTP/1.1\nContent-Type: application/json\n\n{ "Image": "${IMAGE}",\n  "ExposedPorts": { "3000/tcp": {} },\n  "HostConfig": {\n    "Memory": 536870912,\n    "PortBindings": {\n      "3000/tcp": [ { "HostPort": "8080" } ] } } }`,
              },
            ],
          },
          {
            title: 'dockerd records the container',
            caption: 'dockerd checks the request, finds the image on disk and saves the container’s settings. It also prepares an empty writable layer for files the app will write. There’s still no process. dockerd replies `201 Created` with the new container’s ID.',
            focus: ['cli', 'dockerd'],
            activeEdges: ['c-d'],
            nodeState: { dockerd: { tone: 'ok', badge: 'created' } },
            packets: [{ path: ['dockerd', 'cli'], label: '201 Created', tone: 'response' }],
            inspect: [{ label: 'HTTP response (ID shortened)', content: `HTTP/1.1 201 Created\nContent-Type: application/json\n\n{ "Id": "${CID.slice(0, 28)}…",\n  "Warnings": [] }` }],
          },
          {
            title: 'The CLI asks to start it',
            caption: 'Because of `-d` (detached), the CLI won’t wait around for the app’s output. It sends a second request: start the container it just created.',
            focus: ['cli', 'dockerd'],
            activeEdges: ['c-d'],
            packets: [{ path: ['cli', 'dockerd'], label: 'POST start' }],
            inspect: [{ label: 'HTTP request (ID shortened)', content: `POST /v1.57/containers/${CID_SHORT}…/start HTTP/1.1` }],
          },
          {
            title: 'dockerd prepares the container',
            caption: 'dockerd mounts the image layers and the writable layer as one filesystem, and sets up a private network. Then it writes an **OCI runtime spec**: a standard JSON document that describes the process to run, its namespaces and its limits. It’s the order slip the kitchen will cook from.',
            focus: ['dockerd'],
            nodeState: { dockerd: { tone: 'busy', badge: 'preparing' } },
            inspect: [
              {
                label: 'OCI runtime spec (trimmed)',
                content: `{ "process": {\n    "args": [ "node", "server.js" ],\n    "cwd": "/app" },\n  "hostname": "${CID_SHORT}",\n  "linux": {\n    "namespaces": [ { "type": "pid" }, { "type": "mount" },\n      { "type": "network" }, { "type": "uts" },\n      { "type": "ipc" }, { "type": "cgroup" } ],\n    "resources": { "memory": { "limit": 536870912 } } } }`,
              },
            ],
          },
          {
            title: 'dockerd hands the order to containerd',
            caption: 'dockerd calls containerd over **gRPC**, a way for one program to call functions in another. Docker files its objects under `moby`, a containerd namespace: containerd’s own label for grouping objects, not a Linux namespace. The runtime name tells containerd which shim to use.',
            focus: ['dockerd', 'containerd'],
            activeEdges: ['d-c'],
            packets: [
              { path: ['dockerd', 'containerd'], label: 'Containers/Create' },
              { path: ['containerd', 'dockerd'], label: 'ok', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'gRPC call (simplified)',
                content: `/containerd.services.containers.v1.Containers/Create\nnamespace: moby\ncontainer:\n  id:      ${CID.slice(0, 32)}…\n  runtime: io.containerd.runc.v2\n  spec:    (the OCI runtime spec from the last step)`,
              },
            ],
          },
          {
            title: 'dockerd asks for a task',
            caption: 'In containerd, a **container** is only a record: settings and metadata. The live process is a separate object called a **task**. So dockerd makes a second call and asks containerd to create the task.',
            focus: ['dockerd', 'containerd'],
            activeEdges: ['d-c'],
            packets: [{ path: ['dockerd', 'containerd'], label: 'Tasks/Create' }],
            inspect: [{ label: 'gRPC call (simplified)', content: `/containerd.services.tasks.v1.Tasks/Create\nnamespace: moby\ncontainer_id: ${CID.slice(0, 32)}…` }],
          },
          {
            title: 'containerd starts a shim',
            caption: 'containerd writes a **bundle**: a directory holding the runtime spec as `config.json`. Then it runs the shim binary, whose name comes from the runtime name: `io.containerd.runc.v2` becomes `containerd-shim-runc-v2`. The shim, our table steward, stays for as long as the container runs.',
            focus: ['containerd', 'shim'],
            activeEdges: ['c-s'],
            nodeState: { shim: { tone: 'ok', badge: 'started' } },
            packets: [{ path: ['containerd', 'shim'], label: 'start shim' }],
            inspect: [{ label: 'Bundle directory', content: `/run/containerd/io.containerd.runtime.v2.task/\n  moby/${CID.slice(0, 32)}…/\n    config.json     the OCI runtime spec` }],
          },
          {
            title: 'The shim runs runc create',
            caption: 'Now the cook gets to work. runc creates the namespaces and the cgroup with the 512 MiB limit, and switches into the container’s filesystem. The OCI spec says `create` must not run the program yet, so the new process waits.',
            show: ['proc', 'r-p'],
            focus: ['shim', 'runc', 'proc'],
            activeEdges: ['s-r', 'r-p'],
            nodeState: { runc: { tone: 'busy', badge: 'creating' }, proc: { tone: 'warn', badge: 'created', note: 'waiting to start' } },
            packets: [
              { path: ['shim', 'runc'], label: 'runc create' },
              { path: ['runc', 'proc'], label: 'new process', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'What the shim runs (simplified)', language: 'bash', content: `runc create \\\n  --bundle <bundle directory> \\\n  --pid-file <bundle directory>/init.pid \\\n  ${CID.slice(0, 32)}…` }],
          },
          {
            title: 'runc exits',
            caption: 'Its job done, runc exits with status 0. Earlier, the shim registered as a **subreaper**: a process that adopts orphaned descendants. So the waiting process becomes the shim’s child. The shim reports the new PID, and containerd answers dockerd: the task is created.',
            show: ['s-p'],
            focus: ['dockerd', 'containerd', 'shim', 'runc', 'proc'],
            activeEdges: ['s-r', 's-p', 'c-s', 'd-c'],
            nodeState: { runc: { badge: 'exited' }, proc: { tone: 'warn', badge: 'created', note: 'waiting to start' } },
            packets: [
              { path: ['runc', 'shim'], label: 'exit 0', tone: 'response' },
              { path: ['shim', 'containerd'], label: 'pid 48211', tone: 'response', delay: 1 },
              { path: ['containerd', 'dockerd'], label: 'task created', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Process tree now', content: 'containerd-shim-runc-v2\n └─ runc init      (waiting to run the program)' }],
          },
          {
            title: 'The start request travels down',
            caption: 'dockerd asks containerd to start the task. containerd passes the request on to the shim over **ttrpc**, a lighter version of gRPC made to keep shims small.',
            focus: ['dockerd', 'containerd', 'shim'],
            activeEdges: ['d-c', 'c-s'],
            nodeState: { proc: { tone: 'warn', badge: 'created', note: 'waiting to start' } },
            packets: [{ path: ['dockerd', 'containerd', 'shim'], label: 'Tasks/Start' }],
            inspect: [{ label: 'gRPC call (simplified)', content: `/containerd.services.tasks.v1.Tasks/Start\nnamespace: moby\ncontainer_id: ${CID.slice(0, 32)}…` }],
          },
          {
            title: 'runc start runs the program',
            caption: 'The shim runs `runc start`. runc tells the waiting process to go ahead, and that process replaces itself with the image’s command, `node server.js`. runc exits again. The app now runs as PID 1 inside its own namespaces.',
            focus: ['shim', 'runc', 'proc'],
            activeEdges: ['s-r', 'r-p', 's-p'],
            nodeState: { runc: { badge: 'exited' }, proc: { tone: 'ok', badge: 'running', note: 'PID 1 inside, 48211 on the host' } },
            packets: [
              { path: ['shim', 'runc'], label: 'runc start' },
              { path: ['runc', 'proc'], label: 'go', tone: 'event', delay: 1 },
              { path: ['runc', 'shim'], label: 'exit 0', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'The CLI gets 204 and prints the ID',
            caption: 'The shim and containerd report that the task started. dockerd answers the start request with `204 No Content`, and the CLI prints the ID and exits. Still running: dockerd, containerd, one shim and the app. The waiter and the cook have both left.',
            focus: ['cli', 'dockerd', 'containerd', 'shim', 'proc'],
            activeEdges: ['c-s', 'd-c', 'c-d', 's-p'],
            nodeState: { proc: { tone: 'ok', badge: 'running' }, runc: { badge: 'not running' } },
            packets: [
              { path: ['shim', 'containerd', 'dockerd'], label: 'started', tone: 'response' },
              { path: ['dockerd', 'cli'], label: '204 No Content', tone: 'response', delay: 2 },
            ],
            inspect: [
              { label: 'Terminal', content: `$ docker run -d --name notes-api -p 8080:3000 ...\n${CID}` },
              {
                label: 'Processes on the host (trimmed)',
                content: '$ ps -eo pid,ppid,cmd\n    PID    PPID CMD\n    812       1 /usr/bin/containerd\n    905       1 /usr/bin/dockerd -H fd:// --containerd=/run/…\n  48190       1 /usr/bin/containerd-shim-runc-v2 …\n  48211   48190 node server.js',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Back to Maya’s error',
      text: '"Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?" comes from the CLI. It means the very first hop failed: nothing answered on the socket. Either dockerd isn’t running, or the CLI is pointed at a different daemon. On Maya’s new build server, the Docker service hadn’t been started yet. The waiter was fine. Nobody was at the counter.',
    },
    { kind: 'heading', text: 'When the image is not on the machine' },
    {
      kind: 'text',
      text: 'So far the image was already on disk. On a fresh machine, the create request fails first, and the CLI fetches the image before trying again. That’s the "pull if missing" part of `docker run`. In restaurant terms, the kitchen is out of an ingredient, so the waiter asks the manager to order it from the supplier, then places the order again.\n\nA pull follows the **OCI distribution spec**, a standard HTTP API that every major registry speaks. First comes the **manifest**: a small JSON document that lists the image’s layers by their SHA-256 digest. Then the Engine downloads each layer it doesn’t already have.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'docker run when the image is missing',
        width: 800,
        height: 290,
        nodes: [pCli, pEngine, pRegistry],
        edges: [
          { id: 'c-e', from: 'cli', to: 'engine', label: 'Engine API' },
          { id: 'e-r', from: 'engine', to: 'registry', label: 'HTTPS' },
        ],
        steps: [
          {
            title: 'Create fails: no such image',
            caption: 'The CLI sends the same create request as before. The Engine has no image with that name, so it answers `404` with an error message.',
            focus: ['cli', 'engine'],
            activeEdges: ['c-e'],
            packets: [
              { path: ['cli', 'engine'], label: 'POST create' },
              { path: ['engine', 'cli'], label: '404', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'HTTP response (body wrapped)', content: `HTTP/1.1 404 Not Found\nContent-Type: application/json\n\n{ "message": "No such image:\n    ${IMAGE}" }` }],
          },
          {
            title: 'The CLI asks for a pull',
            caption: 'The CLI prints a notice and asks the Engine to pull the image. It splits the image reference into a name and a tag, and writes each slash in the URL as `%2F`.',
            focus: ['cli', 'engine'],
            activeEdges: ['c-e'],
            packets: [{ path: ['cli', 'engine'], label: 'POST images/create' }],
            inspect: [
              { label: 'CLI output (wrapped)', content: `Unable to find image\n  '${IMAGE}' locally` },
              { label: 'HTTP request', content: 'POST /v1.57/images/create\n  ?fromImage=registry.example.com%2Facme%2Fnotes-api\n  &tag=1.4.2 HTTP/1.1' },
            ],
          },
          {
            title: 'Fetch the manifest',
            caption: 'The Engine asks the registry for the manifest of tag `1.4.2`. The `Accept` headers list the manifest formats it understands. Simplified: a private registry usually wants a login token first.',
            focus: ['engine', 'registry'],
            activeEdges: ['e-r'],
            packets: [{ path: ['engine', 'registry'], label: 'GET manifest' }],
            inspect: [{ label: 'HTTP request (Accept trimmed)', content: 'GET /v2/acme/notes-api/manifests/1.4.2 HTTP/1.1\nHost: registry.example.com\nAccept: application/vnd.oci.image.index.v1+json\nAccept: application/vnd.oci.image.manifest.v1+json' }],
          },
          {
            title: 'The manifest lists the layers',
            caption: 'The manifest points to a **config** file, which holds settings such as the command to run. It also lists each layer by digest and size. A **digest** is a hash of the content, so it names exactly one set of bytes.',
            focus: ['engine', 'registry'],
            activeEdges: ['e-r'],
            packets: [{ path: ['registry', 'engine'], label: 'manifest', tone: 'response' }],
            inspect: [
              {
                label: 'Manifest (trimmed)',
                content: '{ "schemaVersion": 2,\n  "mediaType":\n    "application/vnd.oci.image.manifest.v1+json",\n  "config": { "digest": "sha256:df76fcef0b6c…",\n              "size": 7023 },\n  "layers": [\n    { "digest": "sha256:5b8096006f34…", "size": 29153104 },\n    { "digest": "sha256:288dffc6e238…", "size": 48210337 },\n    { "digest": "sha256:344c42d2f90c…", "size": 21633018 },\n    { "digest": "sha256:9e1af9e1665e…", "size": 84190 } ] }',
              },
            ],
          },
          {
            title: 'Download each missing layer',
            caption: 'For each layer it lacks, the Engine downloads the blob by its digest. Then it hashes what arrived and compares the result with the digest. A corrupted or tampered layer wouldn’t match, and the pull would fail.',
            focus: ['engine', 'registry'],
            activeEdges: ['e-r'],
            packets: [
              { path: ['engine', 'registry'], label: 'GET blob' },
              { path: ['registry', 'engine'], label: 'layer blobs', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'HTTP request (one per layer)', content: 'GET /v2/acme/notes-api/blobs/sha256:5b8096006f34… HTTP/1.1\nHost: registry.example.com' },
              { label: 'Check', content: 'sha256(received bytes) == sha256:5b8096006f34…  -> OK' },
            ],
          },
          {
            title: 'Unpack and report progress',
            caption: 'The Engine unpacks each layer onto disk. Its reply to the pull is a stream of JSON messages, which the CLI turns into the progress lines you see in the terminal.',
            focus: ['cli', 'engine'],
            activeEdges: ['c-e'],
            nodeState: { engine: { tone: 'busy', badge: 'unpacking' } },
            packets: [{ path: ['engine', 'cli'], label: 'progress', tone: 'data' }],
            inspect: [
              { label: 'Response stream (trimmed)', content: '{"status":"Pulling from acme/notes-api","id":"1.4.2"}\n{"status":"Pull complete","id":"5b8096006f34"}\n{"status":"Pull complete","id":"288dffc6e238"}\n{"status":"Digest: sha256:091a75ea0924…"}' },
              { label: 'What the CLI prints (trimmed)', content: '1.4.2: Pulling from acme/notes-api\n5b8096006f34: Pull complete\n288dffc6e238: Pull complete\nDigest: sha256:091a75ea0924…', language: 'text' },
            ],
          },
          {
            title: 'Create again, and carry on',
            caption: 'With the image on disk, the CLI sends the create request again, and this time it works. From here everything goes exactly as in the first diagram: start, containerd, shim, runc.',
            focus: ['cli', 'engine'],
            activeEdges: ['c-e'],
            nodeState: { engine: { tone: 'ok', badge: 'image on disk' } },
            packets: [
              { path: ['cli', 'engine'], label: 'POST create' },
              { path: ['engine', 'cli'], label: '201 Created', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Why runc leaves and the shim stays' },
    {
      kind: 'text',
      text: 'Why hand the container to a steward at all? Why doesn’t the cook just stay?\n\nBecause runc runs in **detached** mode here. Its documentation says that in this mode "there is no long-running `runc` process at all". So someone else has to collect the container’s output and notice when it ends. That someone is the shim.\n\nThe shim is the parent of the container’s process. When the app exits, the shim reads its **exit status**: the number a process returns when it ends, where 0 means success. It reports the exit to containerd, which tells dockerd. That’s how `docker ps` can later show `Exited (0)` or `Exited (137)`.\n\nThis split pays off when something restarts. The container is a child of the shim, not of containerd, so containerd can restart and reconnect to its running shims. dockerd is different. By default, when dockerd stops, it stops running containers too. Docker’s **live restore** setting (`"live-restore": true`) keeps them running while dockerd is down.\n\n**The cook leaves once the dish is going. The steward stays until the meal is over.**',
    },
    {
      kind: 'think',
      question: 'An administrator restarts containerd on Maya’s server with `systemctl restart containerd`. Does the notes API go down?',
      answer: 'No. The app’s parent process is its shim, not containerd, and the shim keeps running. It still holds the app’s input and output and is still waiting for its exit status. When containerd comes back, it reconnects to the shims it started and carries on. The head chef stepped out for a minute, and every table kept eating. Restarting dockerd is a different story: by default that stops containers, unless live restore is turned on.',
    },
    { kind: 'heading', text: 'Open standards underneath: OCI' },
    {
      kind: 'text',
      text: 'Docker isn’t the only kitchen that can cook from these order slips, and that’s on purpose. The **Open Container Initiative (OCI)** was launched on June 22, 2015, by Docker, CoreOS and other container companies, under the Linux Foundation. Docker donated its container format and runc to it. The OCI now publishes three specifications:',
    },
    {
      kind: 'list',
      items: [
        '**Image spec**: how an image is laid out. That means a manifest, a config file and layers, all named by digest. You saw a manifest in the pull above.',
        '**Runtime spec**: the `config.json` bundle format and the operations a runtime must support, such as `create`, `start`, `kill` and `delete`. runc is the reference implementation.',
        '**Distribution spec**: the registry HTTP API, such as `GET /v2/<name>/manifests/<tag>` and `GET /v2/<name>/blobs/<digest>`.',
      ],
    },
    {
      kind: 'text',
      text: 'Because each piece follows a standard, the pieces can be swapped. An image built with Docker runs under Podman, or on a Kubernetes node that uses containerd or CRI-O and has no Docker installed at all. You’ll see that setup in [Cluster architecture](lesson:kubernetes/cluster-architecture).\n\n**Shared standards are why one image runs in so many places.**',
    },
    { kind: 'heading', text: 'Talking to the Engine API yourself' },
    {
      kind: 'text',
      text: 'The waiter isn’t the only one who can place an order. Docker Compose, IDE plugins and CI tools all send the same HTTP requests as the CLI. You can send them yourself with `curl`, a command-line HTTP client, through the socket. These commands need the same permissions as `docker` itself.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The same create and start calls, sent by hand. The ID is what the daemon returned.',
      code: curlSession,
    },
    {
      kind: 'text',
      text: '**What just happened.** The first `curl` created the container and got its ID back as JSON. The second started it and printed nothing, because a `204 No Content` reply has no body. The third read the container’s details, and `jq` picked out one field: `running`. No `docker` command took part.\n\nEach Docker Engine release supports a range of API versions. The client and daemon agree on the highest version both support, so an older CLI still works with a newer daemon. `docker version --format \'{{.Server.APIVersion}}\'` prints the daemon’s current version, such as `1.57` on Docker Engine 29.10.\n\nThe CLI can also reach a daemon on another machine. For example, `DOCKER_HOST=ssh://maya@build01.example.com docker ps` sends the requests over SSH and lists the containers on that server.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Access to the socket is root access',
      text: 'Anyone who can send requests to dockerd can start a container that mounts the host’s whole filesystem, with full privileges. Docker’s installation guide says it plainly: "The `docker` group grants root-level privileges to the user." So treat membership of the `docker` group, and any container that mounts `/var/run/docker.sock`, like a root password. [Container security](lesson:container-security) covers safer options such as rootless mode.\n\n**Whoever can talk to the socket can control the whole machine.**',
    },
  ],
  takeaways: [
    'The `docker` CLI is only a client, the waiter. It sends HTTP requests, such as `POST /v1.57/containers/create`, to **dockerd** over the Unix socket `/var/run/docker.sock`.',
    'dockerd prepares the container and calls **containerd** over gRPC. containerd starts a **shim**, and the shim runs **runc** to create and start the process.',
    '**runc exits** once the container is running. The shim stays as the process’s parent, holds its input and output, and reports its exit status.',
    'A missing image triggers a pull: the manifest first, then each missing layer by **digest**, checked against its hash.',
    'The **OCI** image, runtime and distribution specs let other tools, including Kubernetes nodes without Docker, run the same images.',
    'Access to the Docker socket is the same as **root** on the host.',
  ],
  explainIt:
    'The docker command is just a client. It turns docker run into two HTTP calls on the Engine API, a create and a start, sent over the Unix socket /var/run/docker.sock. The daemon, dockerd, prepares the filesystem, the network and an OCI runtime spec. Then it asks containerd over gRPC to create a container and a task. containerd launches a shim, and the shim runs runc, which sets up the namespaces and the cgroup and starts the process. Then runc exits, and the shim stays as the parent, collecting output and the exit status. All of this follows the OCI specs, which is why the same image also runs on Kubernetes nodes that use containerd without Docker.',
  references: [
    {
      title: 'Docker Engine API',
      url: 'https://docs.docker.com/reference/api/engine/',
      source: 'Docker documentation',
      note: 'API versions, version negotiation and the full endpoint reference.',
    },
    {
      title: 'Examples using the Docker Engine SDKs and Docker API',
      url: 'https://docs.docker.com/reference/api/engine/sdk/examples/',
      source: 'Docker documentation',
      note: 'Runnable curl examples of create, start, wait and logs over the Unix socket.',
    },
    {
      title: 'Runtime v2',
      url: 'https://github.com/containerd/containerd/blob/main/docs/runtime-v2.md',
      source: 'containerd project',
      note: 'How containerd finds, starts and talks to shims, with a full flow diagram. Advanced.',
    },
    {
      title: 'runc',
      url: 'https://github.com/opencontainers/runc',
      source: 'Open Container Initiative',
      note: 'Build an OCI bundle by hand and run it with runc create, start and delete.',
    },
    {
      title: 'About the Open Container Initiative',
      url: 'https://opencontainers.org/about/overview/',
      source: 'Open Container Initiative',
      note: 'Who founded the OCI and what its three specifications cover.',
    },
    {
      title: 'Live restore',
      url: 'https://docs.docker.com/engine/daemon/live-restore/',
      source: 'Docker documentation',
      note: 'Keep containers running while dockerd is stopped or upgraded, and the limits of that setting.',
    },
  ],
});
