import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const IMAGE = 'registry.example.com/acme/notes-api:1.4.2';
const TOKEN = 'npm_x8Kq2Lm9Wd4Rt7Yb1Zc5';

/* ---------- Diagram 1: where settings come from ---------- */

const cDockerfile: DiagramNode = {
  id: 'dockerfile',
  label: 'Dockerfile',
  sublabel: 'ENV defaults',
  kind: 'file',
  x: 90,
  y: 90,
  w: 140,
  info: 'The image recipe. `ENV` lines set default values that are safe to share with everyone who can pull the image: the house way.',
};

const cImage: DiagramNode = {
  id: 'image',
  label: 'notes-api:1.4.2',
  sublabel: 'image config',
  kind: 'storage',
  x: 300,
  y: 90,
  w: 170,
  info: 'The built image. Besides its layers, it carries a small JSON config that includes the `ENV` defaults, the user and the start command.',
};

const cEnvFile: DiagramNode = {
  id: 'envfile',
  label: 'notes.env',
  sublabel: 'per environment',
  kind: 'file',
  x: 90,
  y: 250,
  w: 150,
  info: 'An env file: one `NAME=value` per line, like an order slip. Maya keeps a different one for her laptop, staging and production. It never goes into the image.',
};

const cCli: DiagramNode = {
  id: 'cli',
  label: 'docker run',
  sublabel: 'Docker CLI',
  kind: 'user',
  x: 300,
  y: 250,
  w: 140,
  info: 'The Docker CLI. It reads `--env-file` and `-e` flags on Maya’s machine and puts the variables into its create-container request.',
};

const cEngine: DiagramNode = {
  id: 'engine',
  label: 'Docker Engine',
  sublabel: 'dockerd',
  kind: 'server',
  x: 520,
  y: 170,
  w: 150,
  info: 'The daemon from [Docker architecture](lesson:docker-architecture). It merges the image’s defaults with the run-time values and stores the result in the container’s config.',
};

const cContainer: DiagramNode = {
  id: 'ctr',
  label: 'notes-api',
  sublabel: 'container',
  kind: 'container',
  x: 705,
  y: 170,
  w: 130,
  hidden: true,
  info: 'The running container. Its main process starts with the merged environment, and Node.js reads it through `process.env`.',
};

/* ---------- Diagram 2: a token leaks through history ---------- */

const lDockerfile: DiagramNode = {
  id: 'dockerfile',
  label: 'Dockerfile',
  sublabel: 'uses ARG NPM_TOKEN',
  kind: 'file',
  x: 100,
  y: 170,
  w: 170,
  info: 'A Dockerfile that passes an npm access token in as a build argument. It looks careful: it deletes the token file in the same step.',
};

const lBuilder: DiagramNode = {
  id: 'builder',
  label: 'BuildKit',
  sublabel: 'runs the build',
  kind: 'worker',
  x: 320,
  y: 170,
  w: 140,
  info: 'Docker’s build engine. It runs each Dockerfile instruction and records both the resulting layer and a line of **history** saying how the layer was made.',
};

const lImage: DiagramNode = {
  id: 'image',
  label: 'notes-api:1.4.2',
  sublabel: 'layers + history',
  kind: 'storage',
  x: 520,
  y: 170,
  w: 170,
  info: 'The finished image. Its config holds the history of every step, including the build arguments a `RUN` step could see.',
};

const lRegistry: DiagramNode = {
  id: 'registry',
  label: 'Registry',
  sublabel: 'registry.example.com',
  kind: 'storage',
  x: 690,
  y: 70,
  w: 180,
  hidden: true,
  info: 'The image registry. Anyone with pull access gets the full image, config and history included.',
};

const lReader: DiagramNode = {
  id: 'reader',
  label: 'Anyone who pulls',
  sublabel: 'teammate, CI, attacker',
  kind: 'user',
  x: 690,
  y: 290,
  w: 190,
  hidden: true,
  info: 'Every person and machine that can pull the image: other teams, CI runners, a contractor, or an attacker with a leaked registry password.',
};

/* ---------- Diagram 3: a build secret mount ---------- */

const sFile: DiagramNode = {
  id: 'file',
  label: 'Token file',
  sublabel: '~/.npmrc on laptop',
  kind: 'file',
  x: 100,
  y: 90,
  w: 170,
  info: 'Maya’s own npm config file, which holds her access token. It stays on her machine, outside the build context folder.',
};

const sCli: DiagramNode = {
  id: 'cli',
  label: 'docker build',
  sublabel: 'Docker CLI',
  kind: 'user',
  x: 100,
  y: 260,
  w: 150,
  info: 'The CLI starts the build and offers the secret to BuildKit under the id `npmrc`.',
};

const sBuilder: DiagramNode = {
  id: 'builder',
  label: 'BuildKit',
  sublabel: 'RUN npm ci',
  kind: 'worker',
  x: 390,
  y: 110,
  w: 150,
  info: 'Runs the build. For the one `RUN` step that asks for the secret, it mounts the secret as a file; every other step never sees it.',
};

const sMount: DiagramNode = {
  id: 'mount',
  label: 'Secret mount',
  sublabel: '/root/.npmrc',
  kind: 'file',
  x: 390,
  y: 270,
  w: 160,
  hidden: true,
  info: 'A temporary file inside the build container, present only while that one `RUN` instruction runs. It isn’t written into the layer.',
};

const sImage: DiagramNode = {
  id: 'image',
  label: 'notes-api:1.4.2',
  sublabel: 'no token inside',
  kind: 'storage',
  x: 660,
  y: 190,
  w: 180,
  info: 'The finished image. Its layers contain the installed packages, and its history shows the command, but neither contains the token.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Acme runs the same image, `notes-api:1.4.2`, in three places: Maya’s laptop, staging and production. On her laptop the database is a container called `postgres`; production uses another host, with a password only a few people know. Staging wants chatty `debug` logs, while production wants plain `info`.\n\nThe quick fix is tempting: build one image per place, with its settings baked in. Two things go wrong. The image you tested in staging is no longer the image you ship. And the production password now sits inside an image that anyone with pull access can open.\n\nThe better rule is to build **one** image and hand it the settings when the container starts. Passwords and keys need extra care on top of that.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'One batter, many order slips',
      text: 'Picture a dosa counter at lunchtime. There’s one batch of batter, made in the morning, the same for every order. What changes is written on the order slip: extra spicy, less oil, no onion. If the slip says nothing about spice, the cook makes it the house way, medium.\n\nOnce the dosa is on the tawa, the slip can’t change it. Want it spicier? Order a new one.\n\nAnd one thing never goes on the slip: the key to your safe deposit box. The slip passes through the cashier, the cook and the counter, then sits on a spike all day.',
    },
    {
      kind: 'table',
      caption: 'Every part of the dosa counter has a partner in Docker.',
      columns: ['At the dosa counter', 'In Docker'],
      rows: [
        ['One batch of batter for every order', 'One image for every environment'],
        ['The house way: medium spice', '`ENV` defaults in the Dockerfile'],
        ['The order slip', '`-e` and `--env-file` at `docker run`'],
        ['The slip beats the house way', 'Run-time values override the image’s defaults'],
        ['A cooked dosa can’t change; you order a new one', 'Settings are fixed when the container is created'],
        ['The safe deposit key, kept off the slip', 'Secrets, which need a path of their own'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Configuration', meaning: 'Everything that changes between environments: host names, ports, log levels, feature switches, credentials.' },
        { term: 'Environment variable', meaning: 'A `NAME=value` pair that the operating system hands to a process when it starts. Node.js reads them from `process.env`.' },
        { term: 'Secret', meaning: 'Configuration that grants access, such as a password, an API token or a private key. Anyone who reads it can act as you.' },
        { term: 'Env file', meaning: 'A text file with one `NAME=value` per line, passed to `docker run --env-file`.' },
        { term: 'Build secret', meaning: 'A secret that BuildKit makes available to one `RUN` step during a build, without storing it in the image.' },
      ],
    },
    { kind: 'heading', text: 'Config belongs outside the image' },
    {
      kind: 'text',
      text: 'The Twelve-Factor App, a widely used set of guidelines for web services, defines config as everything likely to vary between deploys. It offers a quick test: could you make the code public right now without leaking a single credential? If not, config is mixed into the code.\n\nContainers make this natural. The image holds the code and safe defaults. Each environment brings its own values at `docker run` time. Let’s follow one setting from those sources into the running process.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Where a container’s environment comes from',
        width: 800,
        height: 340,
        nodes: [cDockerfile, cImage, cEnvFile, cCli, cEngine, cContainer],
        edges: [
          { id: 'd-i', from: 'dockerfile', to: 'image' },
          { id: 'f-c', from: 'envfile', to: 'cli' },
          { id: 'i-e', from: 'image', to: 'engine' },
          { id: 'c-e', from: 'cli', to: 'engine' },
          { id: 'e-k', from: 'engine', to: 'ctr', hidden: true },
        ],
        steps: [
          {
            title: 'The Dockerfile sets defaults',
            caption: '`ENV` lines give every container from this image a starting value: the house way. These are safe, non-secret defaults: the mode, the port, a normal log level.',
            focus: ['dockerfile'],
            inspect: [
              {
                label: 'Dockerfile',
                content: 'FROM node:22-slim\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci --omit=dev\nCOPY . .\nENV NODE_ENV=production \\\n    PORT=3000 \\\n    LOG_LEVEL=info\nUSER node\nCMD ["node", "server.js"]',
              },
            ],
          },
          {
            title: 'The build records them in the image',
            caption: 'The build stores the `ENV` values in the image config, after the variables inherited from the `node` base image.',
            focus: ['dockerfile', 'image'],
            activeEdges: ['d-i'],
            packets: [{ path: ['dockerfile', 'image'], label: 'docker build', tone: 'data' }],
            inspect: [
              {
                label: 'Image config (trimmed)',
                content: `$ docker image inspect \\\n    -f '{{range .Config.Env}}{{println .}}{{end}}' \\\n    ${IMAGE}\nPATH=/usr/local/sbin:/usr/local/bin:...\n...\nNODE_ENV=production\nPORT=3000\nLOG_LEVEL=info`,
              },
            ],
          },
          {
            title: 'An env file holds this environment’s values',
            caption: 'For staging, Maya writes `notes.env`: the order slip. Lines starting with `#` are comments. It sets the database host and name, and raises the log level to `debug`.',
            focus: ['envfile'],
            inspect: [
              { label: 'notes.env', language: 'ini', content: '# staging settings for notes-api\nDB_HOST=postgres\nDB_NAME=notes\nLOG_LEVEL=debug' },
            ],
          },
          {
            title: 'The CLI reads the file',
            caption: 'Maya starts the container with `--env-file`, plus one extra variable with `-e`. The CLI reads the env file on her machine.',
            focus: ['envfile', 'cli'],
            activeEdges: ['f-c'],
            packets: [{ path: ['envfile', 'cli'], label: '4 lines', tone: 'data' }],
            inspect: [
              {
                label: 'Start the container',
                content: `$ docker run -d --name notes-api --network notes-net \\\n    --env-file notes.env -e FEATURE_SHARING=on \\\n    -p 8080:3000 ${IMAGE}`,
              },
            ],
          },
          {
            title: 'The CLI asks the Engine to create the container',
            caption: 'The variables travel to the Engine as a plain list inside the create request. The comment is gone; only `NAME=value` pairs remain.',
            focus: ['cli', 'engine'],
            activeEdges: ['c-e'],
            packets: [{ path: ['cli', 'engine'], label: 'create container' }],
            inspect: [
              {
                label: 'Engine API request (trimmed)',
                content: `POST /containers/create?name=notes-api HTTP/1.1\nContent-Type: application/json\n\n{\n  "Image": "${IMAGE}",\n  "Env": [\n    "DB_HOST=postgres",\n    "DB_NAME=notes",\n    "LOG_LEVEL=debug",\n    "FEATURE_SHARING=on"\n  ]\n}`,
              },
            ],
          },
          {
            title: 'The Engine merges the two lists',
            caption: 'The Engine starts from the image’s variables and lays the run-time ones on top. `LOG_LEVEL` is in both, so the run-time value, `debug`, wins, just as the slip beats the house way. New names are simply added. The Engine saves the merged list with the new container and answers the CLI: created.',
            focus: ['image', 'engine', 'cli'],
            activeEdges: ['i-e', 'c-e'],
            nodeState: { engine: { tone: 'busy', badge: 'merging' } },
            packets: [
              { path: ['image', 'engine'], label: 'ENV defaults', tone: 'data' },
              { path: ['engine', 'cli'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Container config (trimmed)',
                content: "$ docker inspect \\\n    -f '{{range .Config.Env}}{{println .}}{{end}}' notes-api\nPATH=/usr/local/sbin:/usr/local/bin:...\n...\nNODE_ENV=production\nPORT=3000\nLOG_LEVEL=debug\nDB_HOST=postgres\nDB_NAME=notes\nFEATURE_SHARING=on",
              },
            ],
          },
          {
            title: 'The process starts with that environment',
            caption: 'The Engine starts the container, and `node server.js` receives the merged list as its environment. The code reads each value, with a fallback for anything optional.',
            show: ['ctr', 'e-k'],
            focus: ['engine', 'ctr'],
            activeEdges: ['e-k'],
            packets: [{ path: ['engine', 'ctr'], label: 'start', tone: 'data' }],
            nodeState: { ctr: { tone: 'ok', badge: 'LOG_LEVEL=debug' } },
            inspect: [
              { label: 'In server.js', language: 'js', content: "const logLevel = process.env.LOG_LEVEL ?? 'info';\nconst dbHost = process.env.DB_HOST ?? 'localhost';" },
              { label: 'Check from outside', content: '$ docker exec notes-api printenv LOG_LEVEL\ndebug' },
            ],
          },
          {
            title: 'A restart doesn’t read the file again',
            caption: 'Maya sets `LOG_LEVEL` back to `info` in the file and runs `docker restart`. Nothing changes. The restart reuses the environment saved when the container was created, and nobody reads the file again: a dosa already off the tawa.',
            focus: ['envfile', 'cli', 'engine', 'ctr'],
            activeEdges: ['c-e', 'e-k'],
            nodeState: { envfile: { tone: 'warn', badge: 'now info' }, ctr: { tone: 'warn', badge: 'still debug' } },
            packets: [
              { path: ['cli', 'engine'], label: 'restart' },
              { path: ['engine', 'ctr'], label: 'restart', tone: 'data', delay: 1 },
              { path: ['engine', 'cli'], label: 'restarted', tone: 'response', delay: 2 },
            ],
            inspect: [
              { label: 'Restart is not enough', content: '$ docker restart notes-api\nnotes-api\n$ docker exec notes-api printenv LOG_LEVEL\ndebug' },
            ],
          },
          {
            title: 'Values are fixed at creation',
            caption: 'So Maya removes the container and runs the same command again. The CLI reads `notes.env` afresh, the Engine creates a new container, and `LOG_LEVEL` is now `info`. Settings change only when a container is created.',
            focus: ['envfile', 'cli', 'engine', 'ctr'],
            activeEdges: ['f-c', 'c-e', 'e-k'],
            nodeState: { envfile: { tone: 'ok', badge: 'now info' }, ctr: { tone: 'ok', badge: 'LOG_LEVEL=info' } },
            packets: [
              { path: ['envfile', 'cli'], label: 'LOG_LEVEL=info', tone: 'data' },
              { path: ['cli', 'engine'], label: 'create container', delay: 1 },
              { path: ['engine', 'cli'], label: '201 Created', tone: 'response', delay: 2 },
              { path: ['engine', 'ctr'], label: 'start', tone: 'data', delay: 2 },
            ],
            inspect: [
              {
                label: 'Recreate the container',
                content: `$ docker rm -f notes-api\nnotes-api\n$ docker run -d --name notes-api --network notes-net \\\n    --env-file notes.env -e FEATURE_SHARING=on \\\n    -p 8080:3000 ${IMAGE}\nb4e1c9d27a3f58e60d1b2c7a9e4f3d5b8c6a0e2f1d9b7c3a5e8f0d2b4c6a1e3f\n$ docker exec notes-api printenv LOG_LEVEL\ninfo`,
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Two shortcuts are worth knowing. `-e NAME` without a value copies `NAME` from your own shell, and leaves it unset in the container if your shell doesn’t have it. A line with only a name in an env file does the same. And watch the `#`: it starts a comment only at the beginning of a line. Anywhere else, it’s part of the value.\n\n**One batter, many slips: build one image, and let each environment pass its own settings at `docker run`.**',
    },
    { kind: 'heading', text: 'Secrets don’t belong in images' },
    {
      kind: 'text',
      text: 'A secret in an image is shared with everyone who can pull that image, forever. It’s like stirring your safe deposit key into the batter: every plate from that batch carries it. The obvious mistakes are `ENV DB_PASSWORD=...` or copying a `.env` file into the image. The sneaky ones are build arguments, and files deleted in a later step.\n\nHere’s a sneaky one. `notes-api` depends on a private npm package, `@acme/notes-shared`. Installing it needs an npm access token during the build. Maya passes the token as a build argument and deletes the token file right after use. Watch what happens.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A token leaks through the image history',
        width: 800,
        height: 350,
        nodes: [lDockerfile, lBuilder, lImage, lRegistry, lReader],
        edges: [
          { id: 'd-b', from: 'dockerfile', to: 'builder' },
          { id: 'b-i', from: 'builder', to: 'image' },
          { id: 'i-r', from: 'image', to: 'registry', hidden: true },
          { id: 'r-u', from: 'registry', to: 'reader', hidden: true },
        ],
        steps: [
          {
            title: 'A careful-looking Dockerfile',
            caption: 'The `RUN` step writes the token into `.npmrc`, npm’s config file, installs the packages, then deletes `.npmrc`. All three happen in one instruction, so the file never lands in any layer.',
            focus: ['dockerfile'],
            inspect: [
              {
                label: 'Dockerfile (excerpt)',
                language: 'dockerfile',
                content: 'COPY package.json package-lock.json ./\nARG NPM_TOKEN\nRUN echo "//registry.npmjs.org/:_authToken=$NPM_TOKEN" \\\n      > .npmrc \\\n && npm ci --omit=dev \\\n && rm .npmrc',
              },
            ],
          },
          {
            title: 'Maya passes the token as a build argument',
            caption: '`--build-arg` sets the value of `ARG NPM_TOKEN` for this build.',
            focus: ['dockerfile', 'builder'],
            activeEdges: ['d-b'],
            packets: [{ path: ['dockerfile', 'builder'], label: '--build-arg', tone: 'data' }],
            inspect: [
              {
                label: 'Build',
                content: `$ docker build \\\n    --build-arg NPM_TOKEN=${TOKEN} \\\n    -t ${IMAGE} .`,
              },
            ],
          },
          {
            title: 'The RUN step uses the token',
            caption: 'BuildKit runs the shell command with `NPM_TOKEN` set, and npm downloads the private package. The file is deleted before the step ends, so the new layer holds only `node_modules`. So far, so good.',
            focus: ['builder'],
            nodeState: { builder: { tone: 'busy', badge: 'npm ci' } },
          },
          {
            title: 'BuildKit records the step in the history',
            caption: 'Here’s the catch. For each step, BuildKit also writes a line of history into the image config. For a `RUN` step, that line lists every build argument in scope, **with its value**.',
            focus: ['builder', 'image'],
            activeEdges: ['b-i'],
            packets: [{ path: ['builder', 'image'], label: 'layers + config', tone: 'data' }],
            nodeState: { image: { tone: 'warn', badge: 'token inside' } },
          },
          {
            title: 'The image is pushed',
            caption: 'Maya pushes the image. The history goes with it, because it’s part of the image config.',
            show: ['registry', 'i-r'],
            focus: ['image', 'registry'],
            activeEdges: ['i-r'],
            packets: [{ path: ['image', 'registry'], label: 'docker push', tone: 'data' }],
            nodeState: { registry: { tone: 'warn', badge: 'token inside' } },
          },
          {
            title: 'Anyone who pulls can read the token',
            caption: 'One `docker history` command prints the token in plain text. Nobody had to unpack a single layer.',
            show: ['reader', 'r-u'],
            focus: ['registry', 'reader'],
            activeEdges: ['r-u'],
            packets: [{ path: ['registry', 'reader'], label: 'docker pull', tone: 'error' }],
            nodeState: { reader: { tone: 'error', badge: 'has the token' } },
            inspect: [
              {
                label: 'History (newest first, cut)',
                content: `$ docker history --no-trunc --format '{{.CreatedBy}}' \\\n    ${IMAGE}\nCMD ["node" "server.js"]\nUSER node\nCOPY . . # buildkit\nRUN |1 NPM_TOKEN=${TOKEN} /bin/sh -c echo "//re…\n...`,
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Deleting in a later step is no better. If one instruction copies `.npmrc` in and a later `RUN rm .npmrc` deletes it, the file is still inside the earlier layer, as you saw in [Image layers and storage](lesson:image-layers-and-storage). Anyone can extract that layer and read it. Docker’s documentation states the rule plainly: build arguments and environment variables are inappropriate for secrets, because they persist in the final image.\n\n**If a build argument, an `ENV` line or a copied file carries a secret, everyone who pulls the image has it.**',
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Recent Docker versions run **build checks** during a build. One of them, `SecretsUsedInArgOrEnv`, warns when an `ARG` or `ENV` name suggests it holds sensitive data. Treat that warning as an error.',
    },
    { kind: 'heading', text: 'The fix: build secret mounts' },
    {
      kind: 'text',
      text: 'What the build needs is a way to hand the cook the key for one step and take it straight back. BuildKit has a mount type made for this. `RUN --mount=type=secret` makes a secret available as a file for the length of that one instruction. You pass the secret with `docker build --secret`. It travels separately from the build context and the build arguments, and it’s never written into a layer or into the history.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Using a build secret',
        width: 800,
        height: 340,
        nodes: [sFile, sCli, sBuilder, sMount, sImage],
        edges: [
          { id: 'f-c', from: 'file', to: 'cli' },
          { id: 'c-b', from: 'cli', to: 'builder' },
          { id: 'b-m', from: 'builder', to: 'mount', hidden: true },
          { id: 'b-i', from: 'builder', to: 'image' },
        ],
        steps: [
          {
            title: 'The Dockerfile asks for a secret',
            caption: 'The `RUN` step asks for the secret with id `npmrc`, as a file at `/root/.npmrc`, where npm looks for the build user’s config. There’s no `ARG` and no `rm`.',
            focus: ['builder'],
            inspect: [
              {
                label: 'Dockerfile',
                content: 'FROM node:22-slim\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN --mount=type=secret,id=npmrc,target=/root/.npmrc \\\n    npm ci --omit=dev\nCOPY . .\nUSER node\nCMD ["node", "server.js"]',
              },
            ],
          },
          {
            title: 'The token stays in Maya’s own file',
            caption: 'The token lives in `~/.npmrc` in Maya’s home folder, outside the project, so `COPY . .` can’t pick it up by accident.',
            focus: ['file'],
            inspect: [{ label: 'The secret file', content: `$ cat ~/.npmrc\n//registry.npmjs.org/:_authToken=${TOKEN}` }],
          },
          {
            title: 'Maya passes the secret to the build',
            caption: '`--secret id=npmrc,src=...` tells the CLI which file provides the secret with that id.',
            focus: ['file', 'cli'],
            activeEdges: ['f-c'],
            packets: [{ path: ['file', 'cli'], label: 'read file', tone: 'data' }],
            inspect: [{ label: 'Build', content: `$ docker build --secret id=npmrc,src=$HOME/.npmrc \\\n    -t ${IMAGE} .` }],
          },
          {
            title: 'The CLI hands the secret to BuildKit',
            caption: 'The secret goes to BuildKit on its own channel. It isn’t part of the build context, and it isn’t a build argument.',
            focus: ['cli', 'builder'],
            activeEdges: ['c-b'],
            packets: [{ path: ['cli', 'builder'], label: 'secret npmrc', tone: 'data' }],
          },
          {
            title: 'Mounted for one step only',
            caption: 'While `npm ci` runs, the secret appears as the file `/root/.npmrc`. npm reads it and downloads the private package.',
            show: ['mount', 'b-m'],
            focus: ['builder', 'mount'],
            activeEdges: ['b-m'],
            packets: [{ path: ['builder', 'mount'], label: 'mount', tone: 'data' }],
            nodeState: { builder: { tone: 'busy', badge: 'npm ci' }, mount: { tone: 'ok', badge: 'present' } },
          },
          {
            title: 'The step ends, the secret is gone',
            caption: 'When the instruction finishes, BuildKit removes the mount. The layer it saves holds `node_modules`, and nothing of the token. The key went back to Maya.',
            focus: ['builder', 'mount'],
            nodeState: { mount: { tone: 'warn', badge: 'unmounted' } },
          },
          {
            title: 'The history is clean',
            caption: 'The image is written. Its history records the command, but no token and no build arguments, because there were none.',
            hide: ['mount', 'b-m'],
            focus: ['builder', 'image'],
            activeEdges: ['b-i'],
            packets: [{ path: ['builder', 'image'], label: 'layers + config', tone: 'data' }],
            nodeState: { image: { tone: 'ok', badge: 'clean' } },
            inspect: [
              {
                label: 'History (newest first, cut)',
                content: `$ docker history --no-trunc --format '{{.CreatedBy}}' \\\n    ${IMAGE}\nCMD ["node" "server.js"]\nUSER node\nCOPY . . # buildkit\nRUN /bin/sh -c npm ci --omit=dev # buildkit\n...`,
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A secret can also come from an environment variable on the build machine, which suits CI systems that provide tokens that way. `docker build --secret id=npm_token,env=NPM_TOKEN` reads it from `NPM_TOKEN`. In the Dockerfile, `RUN --mount=type=secret,id=npm_token,env=NPM_TOKEN` exposes it to that one step as an environment variable instead of a file.\n\n**A build secret is lent to one step and taken back. Nothing in the image remembers it.**',
    },
    {
      kind: 'think',
      question: 'Maya finds that she pushed the leaky image a week ago. She deletes the tag from the registry and pushes a fixed build. Is the problem solved?',
      answer: 'No. Anyone who pulled the image in that week has the token, and so does every machine that cached it. The image may also still be pullable by its digest.\n\nThe only real fix for a leaked secret is to **revoke it** and issue a new one. In npm’s case that means deleting the token and creating a fresh one. Cleaning up the image comes second. If a copy of your safe deposit key is out there, you change the lock.',
    },
    { kind: 'heading', text: 'Secrets at run time' },
    {
      kind: 'text',
      text: 'The database password is needed while the container runs, not while it builds. Passing it with `-e DB_PASSWORD=...` works, but that’s writing the secret on the order slip. Environment variables leak easily. Anyone who can run `docker inspect` on the host can read them. Every child process inherits them. Debug output and error reports can print the whole environment.\n\nA safer pattern is a **secret file**. Mount the password as a read-only file, and pass only the file’s path in an environment variable. The slip now names the drawer where the key is kept, not the key itself. The official `postgres` image supports this directly: `POSTGRES_PASSWORD_FILE` instead of `POSTGRES_PASSWORD`.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Generating a password and mounting it as a read-only file into both containers.',
      code: `# Create a random password, outside the image and outside git
mkdir -p secrets
openssl rand -base64 24 > secrets/db_password.txt

docker run -d --name postgres --network notes-net \\
  --mount type=volume,src=notes-pgdata,dst=/var/lib/postgresql/data \\
  --mount type=bind,src="$(pwd)"/secrets/db_password.txt,dst=/run/secrets/db_password,readonly \\
  -e POSTGRES_PASSWORD_FILE=/run/secrets/db_password \\
  postgres:17

docker run -d --name notes-api --network notes-net \\
  --env-file notes.env \\
  --mount type=bind,src="$(pwd)"/secrets/db_password.txt,dst=/run/secrets/db_password,readonly \\
  -e DB_PASSWORD_FILE=/run/secrets/db_password \\
  -p 8080:3000 registry.example.com/acme/notes-api:1.4.2`,
    },
    {
      kind: 'text',
      text: '`openssl` writes a random password into `secrets/db_password.txt`. Both containers then mount that one file, read-only, at `/run/secrets/db_password`, and each gets the path in a `*_FILE` variable. Here’s the `notes-api` side.',
    },
    {
      kind: 'code',
      language: 'ts',
      caption: 'In notes-api: read the password from the file, once, at startup.',
      code: `import { readFileSync } from 'node:fs';

const passwordFile = process.env.DB_PASSWORD_FILE;
if (!passwordFile) throw new Error('DB_PASSWORD_FILE is not set');

// trim() drops the newline that openssl wrote at the end of the file
const dbPassword = readFileSync(passwordFile, 'utf8').trim();`,
    },
    {
      kind: 'text',
      text: 'Now `docker inspect` shows only a path, and the password never appears in the environment. One catch: the image’s setup script reads `POSTGRES_PASSWORD_FILE` only on first start, when the data directory is empty. After that, changing the file doesn’t change the database password; you change it with SQL.\n\nKeep secret files out of the image too. Add `secrets/`, `.env` files and `.npmrc` to `.dockerignore` (from [Build cache and layer order](lesson:build-cache-and-layer-order)), so `COPY . .` can never pick them up. In [Docker Compose](lesson:docker-compose), a `secrets:` section does this same file mounting for you, at `/run/secrets/<name>`.',
    },
    {
      kind: 'table',
      caption: 'Where each kind of setting belongs.',
      columns: ['Setting', 'Example', 'Put it in'],
      rows: [
        ['Safe default', '`NODE_ENV=production`, `PORT=3000`', '`ENV` in the Dockerfile'],
        ['Per-environment value', '`DB_HOST`, `LOG_LEVEL`', '`--env-file` or `-e` at `docker run`'],
        ['Secret needed while running', 'Database password, API key', 'A read-only secret file, with its path in an env variable'],
        ['Secret needed only to build', 'Private npm or Git token', '`RUN --mount=type=secret` with `docker build --secret`'],
        ['Never', 'Any secret', '`ENV`, `ARG`, a copied file, or a file deleted in a later step'],
      ],
    },
    {
      kind: 'text',
      text: '**Settings ride on the slip. Secrets never do: they take their own path, only to the steps and containers that need them.**',
    },
  ],
  takeaways: [
    'Build **one** image and pass configuration in at run time with `-e` and `--env-file`. `ENV` in the Dockerfile is for safe defaults only.',
    'Run-time values override image defaults, and they’re fixed when the container is created: a restart doesn’t reload them.',
    'Secrets baked into an image are readable by anyone who can pull it. `docker history` shows build arguments in plain text.',
    'Use `RUN --mount=type=secret` with `docker build --secret` for secrets the build needs. They never reach a layer or the history.',
    'At run time, prefer a read-only secret file plus a `*_FILE` path variable over putting the secret itself in an environment variable.',
    'If a secret leaks, revoke and replace it. Deleting the image isn’t enough.',
  ],
  explainIt:
    'I build one image and supply configuration when the container starts. Safe defaults go in `ENV` in the Dockerfile, and each environment passes its own values with `--env-file` or `-e`, which override the defaults. Secrets never go into the image: build arguments and `ENV` values are visible to anyone with `docker history`, and deleted files survive in earlier layers. If the build needs a token, I use a BuildKit secret mount, which exists only for one `RUN` step. At run time I mount secrets as read-only files and pass their path, so they don’t show up in `docker inspect` or in logs.',
  references: [
    {
      title: 'The Twelve-Factor App: Config',
      url: 'https://12factor.net/config',
      source: '12factor.net',
      note: 'The short, classic argument for keeping config out of code.',
    },
    {
      title: 'Build secrets',
      url: 'https://docs.docker.com/build/building/secrets/',
      source: 'Docker documentation',
      note: 'Secret mounts, the `--secret` flag and its `src` and `env` sources.',
    },
    {
      title: 'docker container run',
      url: 'https://docs.docker.com/reference/cli/docker/container/run/',
      source: 'Docker CLI reference',
      note: 'The exact behavior of `-e` and `--env-file`, with examples.',
    },
    {
      title: 'Manage secrets securely in Docker Compose',
      url: 'https://docs.docker.com/compose/how-tos/use-secrets/',
      source: 'Docker documentation',
      note: 'Why environment variables are risky for secrets, and file-based secrets in Compose.',
    },
    {
      title: 'postgres Docker official image overview',
      url: 'https://hub.docker.com/_/postgres',
      source: 'Docker Hub',
      note: 'The `POSTGRES_PASSWORD_FILE` option and when the setup variables take effect.',
    },
  ],
});
