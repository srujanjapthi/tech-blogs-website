import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

const dockerfile = `# Start from Debian (slim) with Node.js 22 installed
FROM node:22-slim

# Later relative paths start from /app
WORKDIR /app

# Tell Node.js and npm that this is a production build
ENV NODE_ENV=production

# Install the exact dependencies from the lock file
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy the application code
COPY . .

# Run as the unprivileged "node" user, not root
USER node

# Document the port the app listens on
EXPOSE 3000

# The command that starts the app
CMD ["node", "server.js"]`;

const dockerfileShort = lines(
  'FROM node:22-slim',
  'WORKDIR /app',
  'ENV NODE_ENV=production',
  'COPY package.json package-lock.json ./',
  'RUN npm ci --omit=dev',
  'COPY . .',
  'USER node',
  'EXPOSE 3000',
  'CMD ["node", "server.js"]',
);

/* ---------- Diagram 1: what docker build does ---------- */

const cli: DiagramNode = {
  id: 'cli',
  label: 'Docker CLI',
  sublabel: 'Buildx client',
  kind: 'user',
  x: 100,
  y: 100,
  w: 150,
  info: 'Maya’s terminal. `docker build` is a front end called **Buildx**. It reads her options, sends a build request to the builder and prints the progress. It doesn’t run any build step itself.',
};

const context: DiagramNode = {
  id: 'context',
  label: 'Build context',
  sublabel: 'the notes-api folder',
  kind: 'file',
  x: 100,
  y: 300,
  w: 180,
  info: 'The **build context**: the folder named at the end of `docker build`, here `.` (the current folder). It’s the shelf the recipe cooks from: `COPY` can only take files from here. It holds the Dockerfile, `package.json`, `package-lock.json`, `server.js` and `src/`.',
};

const buildkit: DiagramNode = {
  id: 'buildkit',
  label: 'BuildKit',
  sublabel: 'the builder',
  kind: 'worker',
  x: 400,
  y: 200,
  w: 150,
  info: '**BuildKit** is the builder that comes with Docker Engine. It reads the Dockerfile, works out the steps, runs them and stores the results as layers. It also keeps the build cache, which gets the whole next lesson.',
};

const hub: DiagramNode = {
  id: 'hub',
  label: 'Docker Hub',
  sublabel: 'node:22-slim',
  kind: 'storage',
  x: 690,
  y: 90,
  w: 150,
  info: 'Docker’s public registry, home of the official `node` images. BuildKit downloads the base image from here the first time, then reuses the local copy.',
};

const store: DiagramNode = {
  id: 'store',
  label: 'Image store',
  sublabel: 'local images',
  kind: 'database',
  x: 690,
  y: 310,
  w: 150,
  info: 'Where Docker Engine keeps images on this machine. `docker images` lists what’s here, and `docker run` starts containers from it.',
};

const flowEdges: DiagramEdge[] = [
  { id: 'cli-bk', from: 'cli', to: 'buildkit' },
  { id: 'ctx-cli', from: 'context', to: 'cli' },
  { id: 'hub-bk', from: 'hub', to: 'buildkit' },
  { id: 'bk-store', from: 'buildkit', to: 'store' },
];

/* ---------- Diagram 2: instruction by instruction ---------- */

const LAYER_X = 230;
const LAYER_W = 290;
const LAYER_H = 44;

const lBase: DiagramNode = {
  id: 'base',
  label: 'node:22-slim layers',
  sublabel: 'Debian 12 + Node.js 22',
  kind: 'storage',
  x: LAYER_X,
  y: 360,
  w: LAYER_W,
  h: LAYER_H,
  hidden: true,
  info: 'The layers of the base image: a trimmed-down Debian 12 ("bookworm") plus Node.js 22 and npm. Your image reuses them exactly as they are. Nothing is copied or changed.',
};

const lWorkdir: DiagramNode = {
  id: 'workdir',
  label: 'WORKDIR /app',
  sublabel: 'creates the folder',
  kind: 'file',
  x: LAYER_X,
  y: 304,
  w: LAYER_W,
  h: LAYER_H,
  hidden: true,
  info: 'A tiny change: the empty folder `/app`. From here on, relative paths such as `./` mean `/app`.',
};

const lPkg: DiagramNode = {
  id: 'pkg',
  label: 'COPY package files',
  sublabel: 'package.json, package-lock.json',
  kind: 'file',
  x: LAYER_X,
  y: 248,
  w: LAYER_W,
  h: LAYER_H,
  hidden: true,
  info: 'A layer with two files: the list of dependencies, and the lock file that pins their exact versions.',
};

const lDeps: DiagramNode = {
  id: 'deps',
  label: 'RUN npm ci',
  sublabel: 'adds node_modules/',
  kind: 'file',
  x: LAYER_X,
  y: 192,
  w: LAYER_W,
  h: LAYER_H,
  hidden: true,
  info: 'Everything `npm ci` wrote to disk: the `node_modules` folder, with `pg` and the packages it depends on.',
};

const lSrc: DiagramNode = {
  id: 'src',
  label: 'COPY . .',
  sublabel: 'server.js, src/',
  kind: 'file',
  x: LAYER_X,
  y: 136,
  w: LAYER_W,
  h: LAYER_H,
  hidden: true,
  info: 'The application code from the build context. It sits on top because it was added last.',
};

const config: DiagramNode = {
  id: 'config',
  label: 'Image config',
  sublabel: 'settings, not files',
  kind: 'generic',
  x: 610,
  y: 248,
  w: 200,
  hidden: true,
  info: 'A small JSON document stored with the image. It holds settings such as environment variables, the user, the working folder, documented ports and the start command. Docker reads it every time it creates a container.',
};

const configJson = lines(
  '{',
  '  "User": "node",',
  '  "ExposedPorts": { "3000/tcp": {} },',
  '  "Env": [',
  '    "PATH=/usr/local/sbin:/usr/local/bin:…",',
  '    "NODE_VERSION=22.23.5",',
  '    "YARN_VERSION=1.22.22",',
  '    "NODE_ENV=production"',
  '  ],',
  '  "Entrypoint": ["docker-entrypoint.sh"],',
  '  "Cmd": ["node", "server.js"],',
  '  "WorkingDir": "/app"',
  '}',
);

const buildOutput = lines(
  '$ docker build -t notes-api:1.4.2 .',
  '[+] Building 14.6s (10/10) FINISHED          docker:default',
  ' => [internal] load build definition from Dockerfile    0.0s',
  ' => [internal] load metadata for docker.io/library/node:22-slim',
  ' => [internal] load .dockerignore                       0.0s',
  ' => [1/5] FROM docker.io/library/node:22-slim@sha256:be979e55…',
  ' => [internal] load build context                       0.1s',
  ' => => transferring context: 48.31kB                    0.0s',
  ' => [2/5] WORKDIR /app                                  0.2s',
  ' => [3/5] COPY package.json package-lock.json ./        0.0s',
  ' => [4/5] RUN npm ci --omit=dev                         3.9s',
  ' => [5/5] COPY . .                                      0.1s',
  ' => exporting to image                                  0.5s',
  ' => => naming to docker.io/library/notes-api:1.4.2      0.0s',
);

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'So far you’ve run images that other people built, like `node` and `postgres`. Acme’s `notes-api` has no ready-made image, so Maya has to build one herself.\n\nShe knows the steps, and she could write them in a note for the team. But notes drift. Neha, who joined last week, follows the note and skips a line. The CI server follows last month’s copy. Soon three machines build three slightly different images, and nobody can say which one is right.\n\nMaya needs the steps to live next to the code, in a form a machine follows exactly, every time. That’s a **Dockerfile**: a plain text file that Docker reads from top to bottom to turn the project folder into an image. Let’s write notes-api’s Dockerfile and watch what each line produces.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A recipe card',
      text: 'Think of a recipe card for onion uttapam. It starts from something ready-made: a bowl of dosa batter. Then the steps, in order: bring onions and green chillies from the shelf, chop them, mix them in. It ends with how to serve it: hot, with chutney.\n\nYou read the card top to bottom, and you can’t chop onions you haven’t taken off the shelf yet. Anyone with the same card and the same ingredients gets the same uttapam.',
    },
    {
      kind: 'table',
      caption: 'Each part of the recipe card has a partner in a Dockerfile.',
      columns: ['On the recipe card', 'In a Dockerfile'],
      rows: [
        ['Start from ready-made batter', '`FROM node:22-slim`: start from an image someone else built'],
        ['The shelf you take ingredients from', 'The **build context**: the project folder'],
        ['Bring onions from the shelf', '`COPY`: bring files from the build context into the image'],
        ['Chop them and mix them in', '`RUN npm ci`: do some work and keep what it leaves behind'],
        ['Serve hot, with chutney', '`CMD ["node", "server.js"]`: how to start the app'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Dockerfile', meaning: 'A text file of **instructions**, one per line, that describes how to build an image. By default Docker looks for a file named `Dockerfile` in the build context.' },
        { term: 'Instruction', meaning: 'One line of a Dockerfile: a keyword plus arguments, such as `COPY . .` or `RUN npm ci`. Capital keywords are a convention, not a rule.' },
        { term: 'Base image', meaning: 'The image your build starts from, named by `FROM`. Your image adds its own layers on top of the base image’s layers.' },
        { term: 'Build context', meaning: 'The set of files a build is allowed to use, usually a folder. `COPY` can only copy files from the build context.' },
        { term: 'Builder', meaning: 'The program that runs the build. With Docker it’s **BuildKit**, which ships with Docker Engine and Docker Desktop.' },
        { term: 'Image config', meaning: 'Settings stored with the image, such as environment variables, the user and the start command. They aren’t files in a layer.' },
      ],
    },
    { kind: 'heading', text: 'notes-api’s Dockerfile' },
    {
      kind: 'text',
      text: 'Here’s the whole file. It sits in the root of the project folder, next to `package.json`. Lines that start with `#` are comments, and each comment needs a line of its own: Docker treats a `#` later in a line as part of the instruction.',
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'Dockerfile for notes-api: the file from the first lesson, plus ENV, USER and comments.',
      code: dockerfile,
    },
    {
      kind: 'text',
      text: 'Maya builds it with one command. The `-t` flag gives the image a name and a tag, here `notes-api:1.4.2`. The final `.` is the build context: the current folder.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The first build, trimmed.',
      code: buildOutput,
    },
    {
      kind: 'text',
      text: '**What just happened.** Docker worked through the file in 14.6 seconds. The numbered lines, `[1/5]` to `[5/5]`, are the steps that did real work, and `npm ci` was the slow one at 3.9 seconds. Now count: the file has nine instructions, but only five got a number. `ENV`, `USER`, `EXPOSE` and `CMD` don’t run anything. They only change the image’s settings, so there’s nothing to show.\n\n**A Dockerfile is a recipe that a machine follows the same way every time.**',
    },
    { kind: 'heading', text: 'What happens when you run docker build' },
    {
      kind: 'text',
      text: 'So who actually did the work? [Docker Architecture](lesson:docker-architecture) named BuildKit as the part of Docker that builds images. The `docker` command you type is only the client: it sends a request and shows the progress. BuildKit does the work, and asks the client for files only when it needs them. Here’s Maya’s first build, one hop at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'docker build, from command to image',
        width: 800,
        height: 380,
        nodes: [cli, context, buildkit, hub, store],
        edges: flowEdges,
        steps: [
          {
            title: 'Maya runs docker build',
            caption: 'Maya opens a terminal in the notes-api folder. `-t notes-api:1.4.2` names the result, and the `.` at the end makes the current folder the build context.',
            focus: ['cli'],
            inspect: [{ label: 'Terminal', content: '$ cd ~/code/notes-api\n$ docker build -t notes-api:1.4.2 .' }],
          },
          {
            title: 'The CLI sends a build request',
            caption: 'Buildx, the client behind `docker build`, sends BuildKit the Dockerfile and the build options. Notice what it doesn’t send: the whole project folder.',
            focus: ['cli', 'buildkit'],
            activeEdges: ['cli-bk'],
            packets: [{ path: ['cli', 'buildkit'], label: 'Dockerfile' }],
            inspect: [{ label: 'Dockerfile (comments removed)', language: 'dockerfile', content: dockerfileShort }],
          },
          {
            title: 'BuildKit looks up the base image',
            caption: 'This is Maya’s first build on this machine. BuildKit reads `FROM node:22-slim` and asks Docker Hub which image the tag `22-slim` points to right now. The answer is a **digest**, the hash that names one exact image (see [Image Layers and Storage](lesson:image-layers-and-storage)).',
            focus: ['buildkit', 'hub'],
            activeEdges: ['hub-bk'],
            packets: [
              { path: ['buildkit', 'hub'], label: 'node:22-slim?' },
              { path: ['hub', 'buildkit'], label: 'digest', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Build output', language: 'text', content: '=> [internal] load metadata for\n     docker.io/library/node:22-slim\n=> [1/5] FROM docker.io/library/node:22-slim\n     @sha256:be979e5523c76fa4d5ca4ebd3099078f…' }],
          },
          {
            title: 'The base layers download',
            caption: 'BuildKit downloads the base image’s layers, but only the ones this machine doesn’t have yet. On the next build there’s nothing to download.',
            focus: ['buildkit', 'hub'],
            activeEdges: ['hub-bk'],
            nodeState: { buildkit: { tone: 'busy', badge: '[1/5] FROM' } },
            packets: [
              { path: ['buildkit', 'hub'], label: 'GET layers' },
              { path: ['hub', 'buildkit'], label: 'base layers', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'BuildKit asks for the files it needs',
            caption: 'The `COPY` lines need files from the project, so BuildKit asks the client for them. The client reads them from the folder and sends them over. Files listed in `.dockerignore` are never sent; the next lesson covers that file.',
            focus: ['context', 'cli', 'buildkit'],
            activeEdges: ['ctx-cli', 'cli-bk'],
            packets: [
              { path: ['buildkit', 'cli'], label: 'need files' },
              { path: ['context', 'cli'], label: 'read files', tone: 'data', delay: 1 },
              { path: ['cli', 'buildkit'], label: 'project files', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Build output', language: 'text', content: '=> [internal] load build context\n=> => transferring context: 48.31kB' }],
          },
          {
            title: 'BuildKit runs the steps in order',
            caption: 'A `RUN` command runs inside a temporary container made from the layers so far. Whatever it writes to disk is saved as a new layer, and the temporary container is thrown away. `COPY` needs no container: it adds its files as a layer directly.',
            focus: ['buildkit'],
            nodeState: { buildkit: { tone: 'busy', badge: '[4/5] RUN' } },
            inspect: [{ label: 'Build output', language: 'text', content: '=> [2/5] WORKDIR /app                     0.2s\n=> [3/5] COPY package.json package-lock…  0.0s\n=> [4/5] RUN npm ci --omit=dev            3.9s\n=> [5/5] COPY . .                         0.1s' }],
          },
          {
            title: 'The image is saved and named',
            caption: 'BuildKit writes the image’s config and its list of layers, then names it `notes-api:1.4.2` in the local image store. Nothing was uploaded anywhere: the image lives only on Maya’s laptop. Sharing it through a registry comes in [Tags, Digests and Registries](lesson:tags-and-registries).',
            focus: ['buildkit', 'store'],
            activeEdges: ['bk-store'],
            nodeState: { store: { tone: 'ok', badge: 'notes-api:1.4.2' } },
            packets: [{ path: ['buildkit', 'store'], label: 'notes-api:1.4.2', tone: 'data' }],
            inspect: [{ label: 'Build output', language: 'text', content: '=> exporting to image\n=> => naming to docker.io/library/notes-api:1.4.2' }],
          },
          {
            title: 'The CLI prints FINISHED',
            caption: 'BuildKit tells the client the build is done, and the CLI prints `FINISHED` with the total time. Maya’s terminal sent only the Dockerfile and 48 kB of project files. All the work happened in BuildKit.',
            focus: ['cli', 'buildkit'],
            activeEdges: ['cli-bk'],
            nodeState: { store: { tone: 'ok', badge: 'notes-api:1.4.2' } },
            packets: [{ path: ['buildkit', 'cli'], label: 'FINISHED', tone: 'response' }],
            inspect: [{ label: 'Build output (header line)', language: 'text', content: '[+] Building 14.6s (10/10) FINISHED          docker:default' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Why the client sends so little',
      text: 'Older versions of Docker used a different builder. It copied the entire build context to the daemon before the first step, even files no step used. BuildKit asks for local files only when a step needs them, and on repeat builds it sends only the files that changed.',
    },
    {
      kind: 'text',
      text: '**Your terminal only asks. BuildKit does the building.**',
    },
    { kind: 'heading', text: 'Instruction by instruction' },
    {
      kind: 'text',
      text: 'Now let’s zoom in on what each line adds. Remember from [Image Layers and Storage](lesson:image-layers-and-storage) that an image is a stack of read-only layers plus a small config document. Every instruction does one of two things: it adds a layer of files, or it changes a setting in the config. Watch notes-api’s image take shape, one instruction at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'What each instruction adds to notes-api:1.4.2',
        width: 800,
        height: 400,
        nodes: [lBase, lWorkdir, lPkg, lDeps, lSrc, config],
        steps: [
          {
            title: 'FROM node:22-slim',
            caption: '`FROM` picks the base image, the ready-made batter. Every Dockerfile starts with it. notes-api’s image begins as exactly the layers of `node:22-slim`: Debian’s files, Node.js 22 and npm.',
            show: ['base'],
            focus: ['base'],
            inspect: [{ label: 'Instruction', language: 'dockerfile', content: 'FROM node:22-slim' }],
          },
          {
            title: 'WORKDIR /app',
            caption: '`WORKDIR` sets the folder that later instructions, and later the container, start in. If the folder doesn’t exist, it creates it, which adds a tiny layer.',
            show: ['workdir'],
            focus: ['workdir'],
            inspect: [{ label: 'Instruction', language: 'dockerfile', content: 'WORKDIR /app' }],
          },
          {
            title: 'ENV NODE_ENV=production',
            caption: '`ENV` sets an environment variable. It goes into the image config, not into a layer. Later `RUN` steps see it, and so does every container started from the image.',
            show: ['config'],
            focus: ['config'],
            nodeState: { config: { badge: '+ Env' } },
            inspect: [{ label: 'Instruction', language: 'dockerfile', content: 'ENV NODE_ENV=production' }],
          },
          {
            title: 'COPY the package files',
            caption: '`COPY <source> <destination>` copies files from the build context into the image. The destination `./` means the working folder, `/app`. Two files become one new layer.',
            show: ['pkg'],
            focus: ['pkg'],
            inspect: [{ label: 'Instruction', language: 'dockerfile', content: 'COPY package.json package-lock.json ./' }],
          },
          {
            title: 'RUN npm ci --omit=dev',
            caption: '`RUN` runs a command at build time. `npm ci` installs exactly what the lock file lists, and `--omit=dev` skips packages that are only needed during development. The new `node_modules` folder becomes a layer.',
            show: ['deps'],
            focus: ['deps'],
            nodeState: { deps: { tone: 'busy', badge: 'npm ci' } },
            inspect: [
              { label: 'Instruction', language: 'dockerfile', content: 'RUN npm ci --omit=dev' },
              { label: 'Output of the step', language: 'text', content: 'added 18 packages, and audited 19 packages in 2s\n\nfound 0 vulnerabilities' },
            ],
          },
          {
            title: 'COPY . .',
            caption: 'Now the rest of the build context goes into `/app`: `server.js`, `src/` and so on. This is the code that changes most often, so it goes last. [The next lesson](lesson:build-cache-and-layer-order) shows how much time that order saves.',
            show: ['src'],
            focus: ['src'],
            inspect: [{ label: 'Instruction', language: 'dockerfile', content: 'COPY . .' }],
          },
          {
            title: 'USER node',
            caption: 'Containers run as `root` unless the image says otherwise. The official `node` image comes with a user named `node` (user ID 1000), and `USER node` makes the app run as that user. [Container Security](lesson:container-security) explains why this matters.',
            focus: ['config'],
            nodeState: { config: { badge: '+ User' } },
            inspect: [{ label: 'Instruction', language: 'dockerfile', content: 'USER node' }],
          },
          {
            title: 'EXPOSE 3000',
            caption: '`EXPOSE` notes that the app listens on port 3000. It’s documentation only: it doesn’t publish the port. You still need `-p` on `docker run`, as in [Your First Container](lesson:your-first-container).',
            focus: ['config'],
            nodeState: { config: { badge: '+ ExposedPorts' } },
            inspect: [{ label: 'Instruction', language: 'dockerfile', content: 'EXPOSE 3000' }],
          },
          {
            title: 'CMD ["node", "server.js"]',
            caption: '`CMD` sets the default start command: the "serve hot" line. The image is done, with five groups of layers and one config. The `Entrypoint` came from the base image: a small script that ends by running your `CMD`.',
            focus: ['base', 'workdir', 'pkg', 'deps', 'src', 'config'],
            nodeState: { config: { tone: 'ok', badge: '+ Cmd' } },
            inspect: [{ label: 'docker image inspect, .Config', language: 'json', content: configJson }],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'The instructions you’ll use most. Only the ones that change files add a layer.',
      columns: ['Instruction', 'What it does', 'Adds files?'],
      rows: [
        ['`FROM image`', 'Picks the base image. Must come first (only `ARG` and comments may appear before it).', 'Reuses the base image’s layers'],
        ['`WORKDIR /path`', 'Sets the working folder for later instructions and for the container. Creates it if missing.', 'Only the empty folder, if it had to create it'],
        ['`COPY src dest`', 'Copies files from the build context into the image.', 'Yes'],
        ['`RUN command`', 'Runs a command at build time, in a temporary container.', 'Yes: whatever the command wrote'],
        ['`ENV KEY=value`', 'Sets an environment variable for later steps and for containers.', 'No, config only'],
        ['`ARG NAME=default`', 'Declares a build-time variable you can set with `--build-arg`.', 'No, and it isn’t kept in the image config'],
        ['`USER name`', 'Sets the user for later `RUN` steps and for the container.', 'No, config only'],
        ['`EXPOSE port`', 'Documents the port the app listens on.', 'No, config only'],
        ['`CMD` / `ENTRYPOINT`', 'Set the command a container runs when it starts.', 'No, config only'],
      ],
    },
    {
      kind: 'text',
      text: '**Lines that change files add layers. Lines that change settings only touch the config.**',
    },
    {
      kind: 'think',
      question: 'Maya moves `RUN npm ci --omit=dev` above the `COPY package.json package-lock.json ./` line. What happens when she builds?',
      answer: 'The build fails at the `RUN` step. Each step only sees what the steps above it made. At that point `/app` is still empty, so there’s no `package-lock.json`, and `npm ci` refuses to run without a lock file. It’s the recipe card that says "chop the onions" before anyone has taken them off the shelf. A Dockerfile isn’t a list of facts about the image: it’s a sequence, and order matters.',
    },
    { kind: 'heading', text: 'CMD, ENTRYPOINT, and the two ways to write them' },
    {
      kind: 'text',
      text: 'Here’s a trap that’s easy to fall into. These two lines look almost the same: `CMD ["node", "server.js"]` and `CMD node server.js`. Both start the app. Only the first is sure to let the app hear `docker stop`. The difference is that `CMD`, `ENTRYPOINT` and `RUN` can each be written in two forms.\n\nThe **exec form** is a JSON array: `CMD ["node", "server.js"]`. Docker starts `node` directly, with `server.js` as its argument. The quotes must be double quotes, because it’s JSON.\n\nThe **shell form** is plain text: `CMD node server.js`. Docker wraps it in a shell, so on Linux it really runs `/bin/sh -c "node server.js"`. That gives you shell features such as `$VARIABLE` expansion and `&&`. It also means the shell, not your app, may become the container’s main process.',
    },
    {
      kind: 'text',
      text: 'Why does the main process matter? Because of how stopping works. As [The Container Lifecycle](lesson:container-lifecycle) showed, `docker stop` sends `SIGTERM` to the process with PID 1. If the app never receives it, Docker waits 10 seconds and then kills it. Docker’s reference warns that a shell-form `ENTRYPOINT` "does not pass signals". So the safe habit is simple: use the exec form for `CMD` and `ENTRYPOINT`. Shell form is fine for `RUN`, where nobody needs to send a signal.\n\n**Brackets on `CMD` and `ENTRYPOINT`, so the stop signal reaches your app.**',
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'The same start command in both forms. Prefer the first.',
      code: `# Exec form: node is started directly and receives signals
CMD ["node", "server.js"]

# Shell form: runs /bin/sh -c "node server.js"
CMD node server.js`,
    },
    {
      kind: 'text',
      text: '`CMD` and `ENTRYPOINT` work as a pair. `ENTRYPOINT` is the program the container always runs. `CMD` is the default arguments, and anything you type after the image name in `docker run` replaces `CMD`. If a Dockerfile has several `CMD` lines, only the last one counts.',
    },
    {
      kind: 'table',
      caption: 'How ENTRYPOINT and CMD combine (both in exec form).',
      columns: ['Dockerfile', '`docker run notes-api:1.4.2`', '`docker run notes-api:1.4.2 node --version`'],
      rows: [
        ['`CMD ["node", "server.js"]` only', 'runs `node server.js`', 'runs `node --version` (CMD replaced)'],
        ['`ENTRYPOINT ["node"]` + `CMD ["server.js"]`', 'runs `node server.js`', 'runs `node node --version`, which fails: the arguments are added after `node`'],
        ['`ENTRYPOINT ["node", "server.js"]` only', 'runs `node server.js`', 'runs `node server.js node --version`: the extra words become arguments'],
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'The entrypoint inside the node image',
      text: 'The official `node` image sets `ENTRYPOINT ["docker-entrypoint.sh"]`. The script checks whether your first argument is a command. If it isn’t, for example `server.js`, it puts `node` in front. Then it uses `exec` to replace itself with your command, so `node` still ends up as PID 1. That’s why `CMD ["node", "server.js"]` works the way you’d expect.',
    },
    { kind: 'heading', text: 'ARG and ENV' },
    {
      kind: 'text',
      text: 'Both set variables, but they live at different times. Think of the recipe card again. Some notes are only for the cook, like "two chillies, or one if it’s for the kids". Others travel with the dish, like a "very spicy" sticker on the box.\n\n`ENV` travels with the dish. Its value is stored in the image config, so every container sees it.\n\n`ARG` is for the cook. It exists only during the build, and you can set it with `docker build --build-arg NAME=value`. Its value isn’t stored as an environment variable in the image. An `ARG` declared before `FROM` can even be used in the `FROM` line itself, which is handy for choosing a version.',
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'ARG before FROM lets one Dockerfile build on different Node.js versions. Build with: docker build --build-arg NODE_MAJOR=24 -t notes-api:node24 .',
      code: `ARG NODE_MAJOR=22
FROM node:\${NODE_MAJOR}-slim

WORKDIR /app
ENV NODE_ENV=production
# ...the rest is unchanged`,
    },
    {
      kind: 'text',
      text: 'Without `--build-arg`, the build starts from `node:22-slim` as before. With `--build-arg NODE_MAJOR=24`, the same file starts from `node:24-slim`.\n\n**`ARG` is for the build. `ENV` travels with the image.**',
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'Never pass a password or token with `ARG` or `ENV`. Docker’s reference says build arguments are visible in `docker history`, and `ENV` values are stored in the image config for anyone to read. [Configuration and Secrets](lesson:configuration-and-secrets) shows the safe ways.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'The syntax line',
      text: 'Many Dockerfiles start with the comment `# syntax=docker/dockerfile:1`. It isn’t an ordinary comment but a parser directive. It tells BuildKit to fetch the latest stable 1.x version of the Dockerfile syntax before building, so newer features work even with an older Docker. It must be the very first line of the file, and you’ll see it at the top of the Dockerfiles in the next lessons.',
    },
    { kind: 'heading', text: 'Run what you built' },
    {
      kind: 'text',
      text: 'The image runs like any other. Maya publishes port 3000 and checks the health endpoint.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Starting notes-api from the new image. The container ID is shortened.',
      code: `$ docker run -d --name notes-api -p 3000:3000 notes-api:1.4.2
7c1f3e9a2b44
$ curl http://localhost:3000/healthz
{"status":"ok"}
$ docker exec notes-api whoami
node`,
    },
    {
      kind: 'text',
      text: '**What just happened.** `docker run -d` started a container in the background and printed its ID. `curl` reached the app through the published port and got `{"status":"ok"}` back. And `whoami` inside the container answered `node`, not `root`: the `USER node` line did its job.',
    },
    {
      kind: 'think',
      question: 'The Dockerfile says `EXPOSE 3000`. Maya runs `docker run -d notes-api:1.4.2` with no `-p` flag. Can she reach the app at `http://localhost:3000`?',
      answer: 'No. `EXPOSE` only records the port in the image config, as a note for whoever runs the image. The container still listens on port 3000 inside its own network namespace, but nothing on the host forwards traffic to it. She needs `-p 3000:3000` (or `-P`, which publishes every exposed port on random host ports).',
    },
  ],
  takeaways: [
    'A **Dockerfile** is a recipe Docker follows top to bottom. Each step only sees what earlier steps produced, so order matters.',
    '`docker build -t name:tag .` sends a request to **BuildKit**. The final `.` is the **build context**, the only place `COPY` can read files from.',
    '`RUN`, `COPY` and a `WORKDIR` that creates a folder add **layers**. `ENV`, `USER`, `EXPOSE`, `CMD` and `ENTRYPOINT` only change the **image config**.',
    '`EXPOSE` documents a port; it doesn’t publish it. `ARG` is for build time; `ENV` stays with the image.',
    'Write `CMD` and `ENTRYPOINT` in **exec form** (`["node", "server.js"]`) so your app is PID 1 and receives `SIGTERM`.',
  ],
  explainIt:
    'A Dockerfile is a recipe for an image. `FROM` picks the base image, `WORKDIR` sets the folder, `COPY` brings in files from the build context and `RUN` executes commands such as `npm ci`. Each of those file changes becomes a read-only layer. Settings like `ENV`, `USER`, `EXPOSE` and `CMD` go into the image config instead. When I run `docker build -t notes-api:1.4.2 .`, the CLI sends the request to BuildKit, which pulls the base image, asks for the files it needs and runs the steps in order. I write `CMD` in exec form so Node.js runs as PID 1 and shuts down cleanly on `SIGTERM`.',
  references: [
    {
      title: 'Dockerfile reference',
      url: 'https://docs.docker.com/reference/dockerfile/',
      source: 'Docker Docs',
      note: 'The authoritative list of every instruction, its forms and flags, including the CMD and ENTRYPOINT table.',
    },
    {
      title: 'Docker Build Overview',
      url: 'https://docs.docker.com/build/concepts/overview/',
      source: 'Docker Docs',
      note: 'How the Buildx client and the BuildKit builder split the work during a build.',
    },
    {
      title: 'Build context',
      url: 'https://docs.docker.com/build/concepts/context/',
      source: 'Docker Docs',
      note: 'What the build context is, the kinds you can use, and how `.dockerignore` filters it.',
    },
    {
      title: 'Docker and Node.js Best Practices',
      url: 'https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md',
      source: 'Node.js Docker team (GitHub)',
      note: 'Short, practical advice from the maintainers of the official node image: the node user, CMD and signals.',
    },
  ],
});
