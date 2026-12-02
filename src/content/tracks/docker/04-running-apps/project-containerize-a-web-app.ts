import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

const IMAGE = 'registry.example.com/acme/notes-api:1.4.2';

// ---------------------------------------------------------------------------
// Diagram 1: from source code to a healthy app
// ---------------------------------------------------------------------------

const maya: DiagramNode = {
  id: 'maya',
  label: 'Maya',
  sublabel: 'terminal',
  kind: 'user',
  x: 80,
  y: 100,
  w: 130,
  info: 'Maya, in the `notes/` project folder on her laptop. The same commands work on a CI machine or a single server.',
};

const compose: DiagramNode = {
  id: 'compose',
  label: 'Compose',
  sublabel: 'compose.yaml',
  kind: 'service',
  x: 80,
  y: 250,
  w: 130,
  info: 'Docker Compose reads `compose.yaml`, builds what needs building, then asks the Docker Engine to create the network, volumes and containers in dependency order.',
};

const buildkit: DiagramNode = {
  id: 'build',
  label: 'BuildKit',
  sublabel: 'builds the image',
  kind: 'worker',
  x: 250,
  y: 100,
  w: 160,
  info: 'Docker’s build engine. It runs the multi-stage Dockerfile, reuses cached layers where the inputs did not change, and tags the result with the `image:` name from the Compose file.',
};

const api: DiagramNode = {
  id: 'api',
  label: 'api',
  sublabel: 'notes-api:1.4.2',
  kind: 'container',
  x: 450,
  y: 175,
  w: 150,
  info: 'The notes API container: runs as the `node` user with a read-only root filesystem and no capabilities. It listens on port 3000 inside the project network.',
};

const cache: DiagramNode = {
  id: 'cache',
  label: 'cache',
  sublabel: 'redis:7',
  kind: 'cache',
  x: 690,
  y: 100,
  w: 150,
  info: 'Redis, used to cache the list of notes for 30 seconds. It saves a snapshot to the `notes_redisdata` volume, but the app treats it as disposable.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'db',
  sublabel: 'postgres:17',
  kind: 'database',
  x: 690,
  y: 250,
  w: 150,
  info: 'PostgreSQL 17, the source of truth for notes. Its data directory `/var/lib/postgresql/data` is the `notes_pgdata` named volume.',
};

const secret: DiagramNode = {
  id: 'secret',
  label: 'db_password',
  sublabel: 'secret file',
  kind: 'file',
  x: 450,
  y: 370,
  w: 150,
  info: 'The file `secrets/db_password.txt` on the host. Compose mounts it read-only at `/run/secrets/db_password` in both `db` and `api`. It is never copied into an image.',
};

const volume: DiagramNode = {
  id: 'vol',
  label: 'notes_pgdata',
  sublabel: 'named volume',
  kind: 'storage',
  x: 690,
  y: 370,
  w: 150,
  info: 'The named volume holding the database files. It survives `docker compose down` and image upgrades. Only `docker compose down -v` deletes it.',
};

// ---------------------------------------------------------------------------
// Diagram 2: one request through the stack
// ---------------------------------------------------------------------------

const curl: DiagramNode = {
  id: 'curl',
  label: 'curl',
  sublabel: 'on the host',
  kind: 'user',
  x: 75,
  y: 190,
  w: 120,
  info: 'Maya testing the API from the host machine with `curl`, a command-line HTTP client. A browser on the same machine would take the same path.',
};

const port: DiagramNode = {
  id: 'port',
  label: 'Port 8080',
  sublabel: '127.0.0.1 only',
  kind: 'gateway',
  x: 250,
  y: 190,
  w: 150,
  info: 'The published port. Docker set up a forwarding rule on the host: traffic to `127.0.0.1:8080` goes to port 3000 of the `api` container. Because it is bound to 127.0.0.1, other machines cannot connect.',
};

const apiReq: DiagramNode = { ...api, x: 460, y: 190, info: 'The API container at 172.18.0.4 on the project network. It looks up `cache` and `db` by name through Docker’s DNS.' };
const cacheReq: DiagramNode = { ...cache, x: 680, y: 90 };
const dbReq: DiagramNode = { ...db, x: 680, y: 290 };

// ---------------------------------------------------------------------------
// Diagram 3: build, scan, push, pull by digest
// ---------------------------------------------------------------------------

const builder: DiagramNode = {
  id: 'ci',
  label: 'Build machine',
  sublabel: 'laptop or CI',
  kind: 'worker',
  x: 100,
  y: 200,
  w: 150,
  info: 'Where the release image is built. For a team this is usually a CI job that runs on every merge, so every release goes through the same steps.',
};

const scanner: DiagramNode = {
  id: 'scan',
  label: 'Scanner',
  sublabel: 'Trivy or Scout',
  kind: 'monitor',
  x: 310,
  y: 70,
  w: 150,
  info: 'A vulnerability scanner. It lists the packages in the image and matches them against databases of known CVEs. Here it runs before the push, so a bad image never reaches the registry.',
};

const registry: DiagramNode = {
  id: 'reg',
  label: 'Registry',
  sublabel: 'registry.example.com',
  kind: 'storage',
  x: 500,
  y: 200,
  w: 180,
  info: 'Acme’s private registry. It stores the image layers and records which digest the tag `1.4.2` points to.',
};

const server: DiagramNode = {
  id: 'server',
  label: 'App server',
  sublabel: 'pulls by digest',
  kind: 'server',
  x: 715,
  y: 200,
  w: 150,
  info: 'The machine that runs the app. It refers to the image by digest, so it runs exactly the bytes that were scanned, even if someone later moves the tag.',
};

// ---------------------------------------------------------------------------
// Files
// ---------------------------------------------------------------------------

const layout = `notes/
├── compose.yaml
├── Dockerfile
├── .dockerignore
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
├── secrets/
│   └── db_password.txt      never committed, never in the image
└── src/
    ├── config.ts
    ├── healthcheck.ts
    └── server.ts`;

const configTs = `import { readFileSync } from 'node:fs';

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error('Missing environment variable ' + name);
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  db: {
    host: required('DB_HOST'),
    user: required('DB_USER'),
    database: required('DB_NAME'),
    // The password arrives as a file, not as an environment variable
    password: readFileSync(required('DB_PASSWORD_FILE'), 'utf8').trim(),
  },
  redisUrl: required('REDIS_URL'),
};`;

const serverTs = `import { createServer } from 'node:http';
import { config } from './config.js';
import { handle } from './routes.js';

const server = createServer(handle);

// Listen on all interfaces. Inside a container, 127.0.0.1 is
// reachable only from inside that same container.
server.listen(config.port, '0.0.0.0', () => {
  console.log('notes-api listening on 0.0.0.0:' + config.port);
});

// docker stop sends SIGTERM: stop accepting connections, then exit
process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});`;

const healthcheckTs = `// Exit 0 if GET /healthz answers 2xx within 2 seconds, otherwise exit 1
fetch('http://127.0.0.1:3000/healthz', { signal: AbortSignal.timeout(2000) })
  .then((res) => process.exit(res.ok ? 0 : 1))
  .catch(() => process.exit(1));`;

const dockerignore = `# Rebuilt inside the image, never copied from the host
node_modules
dist

# Secrets and local settings must never reach the build context
secrets
.env

# Not needed to build
.git
*.log`;

const dockerfile = `# syntax=docker/dockerfile:1

# Stage 1: install all dependencies and compile TypeScript
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Stage 2: production dependencies only
FROM node:22-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev

# Stage 3: the image we ship
FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \\
  CMD ["node", "dist/healthcheck.js"]
CMD ["node", "dist/server.js"]`;

const composeYaml = `name: notes

services:
  api:
    build: .
    image: ${IMAGE}
    init: true                         # a tiny init as PID 1 forwards signals
    ports:
      - "127.0.0.1:8080:3000"          # reachable from this machine only
    environment:
      DB_HOST: db
      DB_USER: notes
      DB_NAME: notes
      DB_PASSWORD_FILE: /run/secrets/db_password
      REDIS_URL: redis://cache:6379
    secrets:
      - db_password
    depends_on:
      db:
        condition: service_healthy
        restart: true                  # restart api when Compose restarts db
      cache:
        condition: service_healthy
    read_only: true
    tmpfs:
      - /tmp
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    restart: unless-stopped

  db:
    image: postgres:17
    environment:
      POSTGRES_USER: notes
      POSTGRES_DB: notes
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets:
      - db_password
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "notes", "-d", "notes"]
      interval: 5s
      timeout: 3s
      retries: 10
      start_period: 10s
    restart: unless-stopped

  cache:
    image: redis:7
    command: ["redis-server", "--save", "60", "1", "--loglevel", "warning"]
    volumes:
      - redisdata:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5
    restart: unless-stopped

volumes:
  pgdata:
  redisdata:

secrets:
  db_password:
    file: ./secrets/db_password.txt`;

const firstRun = `# One-time setup: a random database password, kept out of Git
mkdir -p secrets
# secrets/ is listed in .gitignore, so this file is never committed
openssl rand -base64 24 > secrets/db_password.txt

# Build the image and start everything
docker compose up -d --build

# Wait until all three services report healthy
docker compose ps

# Try it
curl -i -X POST http://127.0.0.1:8080/notes \\
  -H 'Content-Type: application/json' \\
  -d '{"title": "Buy milk"}'
curl -s http://127.0.0.1:8080/notes`;

const debugSession = `# 1. What state is each container in? (-a includes stopped ones)
$ docker compose ps -a
NAME            SERVICE   STATUS
notes-api-1     api       Restarting (1) 4 seconds ago
notes-cache-1   cache     Up 2 minutes (healthy)
notes-db-1      db        Up 2 minutes (healthy)

# 2. Why does it keep stopping? Read its last log lines
$ docker compose logs --tail 5 api
api-1  | error: password authentication failed for user "notes"

# 3. Look inside: which files and settings does the container see?
$ docker compose exec db ls /run/secrets
db_password
$ docker compose exec db psql -U notes -d notes -c 'SELECT 1;'
 ?column?
----------
        1
(1 row)

# 4. What does Docker's health log say about the database?
$ docker inspect --format '{{json .State.Health.Status}}' notes-db-1
"healthy"`;

const statsSession = `# After the fix: is anything using too much CPU or memory?
$ docker stats --no-stream --format "table {{.Name}}\\t{{.CPUPerc}}\\t{{.MemUsage}}"
NAME            CPU %     MEM USAGE / LIMIT
notes-api-1     0.08%     52.4MiB / 7.66GiB
notes-cache-1   0.31%     4.2MiB / 7.66GiB
notes-db-1      0.02%     31.6MiB / 7.66GiB`;

const pushCommands = `# Log in once per machine
docker login registry.example.com

# Push the image named in the api service's image: key
docker compose push api

# Or, with plain Docker
docker push ${IMAGE}`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Monday, just after lunch, and Acme’s team lead has two requests for Maya. Neha joins the team tomorrow, and she should be able to run the notes app with one command. And the next release must be the exact image that was tested, not something rebuilt on a server.\n\nSo this afternoon, Maya takes notes-api from a folder of source code to a running, healthy, three-container app: the API, PostgreSQL 17 and Redis 7. Then she ships the API image to a registry. Nearly every step uses something from an earlier lesson, linked where it first matters. The goal isn’t only a setup that works. It’s one she can explain line by line.\n\nOne thing has changed since the earlier lessons. notes-api has moved from plain JavaScript (`server.js` and `src/*.js`) to TypeScript, a typed form of JavaScript. Node.js runs JavaScript, so `npm run build` compiles `src/*.ts` into plain JavaScript in `dist/`, and the app starts with `node dist/server.js`. That adds a compile step, and the Dockerfile gets a separate build stage for the compiler.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Multi-stage build', meaning: 'A Dockerfile with several `FROM` stages. Build in one, then copy only what the app needs into a small final image.' },
        { term: 'Healthcheck', meaning: 'A command Docker runs inside a container every few seconds to see whether the app is really working, not just running.' },
        { term: '`depends_on` with `service_healthy`', meaning: 'A Compose setting that starts a service only after the services it needs pass their healthchecks.' },
        { term: 'Named volume', meaning: 'Storage that Docker manages and keeps when containers are removed. Here it holds the database files.' },
        { term: 'Secret file', meaning: 'A password mounted into the container as a file under `/run/secrets/`, so it never sits in the image or in environment variables.' },
        { term: 'Image digest', meaning: 'A `sha256:` fingerprint of an image’s exact contents. Pulling by digest gets exactly the image that was tested.' },
      ],
    },
    { kind: 'heading', text: 'What “done” means' },
    {
      kind: 'text',
      text: 'Before she touches a Dockerfile, Maya writes down what “done” means. If every row is true by evening, the afternoon worked.',
    },
    {
      kind: 'table',
      caption: 'Running across many machines is out of scope; that’s the Kubernetes course.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', 'A new teammate can clone the repository and start the whole app with **one command**.'],
        ['Functional', 'The API serves `GET /notes`, `POST /notes` and `GET /healthz` on port 3000 inside its container.'],
        ['Durability', 'Notes survive container restarts, rebuilds and `docker compose down`.'],
        ['Startup', 'The API starts only after Postgres and Redis are **healthy**, not merely started.'],
        ['Security', 'No password in the image, in Git or in environment variables. The API runs as a non-root user with a read-only root filesystem and no capabilities.'],
        ['Exposure', 'Only the API is published, and only on `127.0.0.1`. The database and cache are reachable only inside the project network.'],
        ['Image', 'Small and repeatable: a multi-stage build, production dependencies only, a lockfile-based install.'],
        ['Release', 'Every release image is scanned for known vulnerabilities before it’s pushed, and servers run it by digest.'],
      ],
    },
    { kind: 'heading', text: 'The project layout' },
    {
      kind: 'code',
      language: 'text',
      caption: 'The files in the repository. The secrets folder exists only on machines that run the app.',
      code: layout,
    },
    { kind: 'heading', text: 'First, an app that behaves in a container' },
    {
      kind: 'text',
      text: 'Before writing any Docker files, Maya checks that the app itself behaves well in a container. Three habits matter. Read settings from the environment, and the password from a file. Listen on `0.0.0.0`, not `127.0.0.1`, because inside a container `127.0.0.1` is the container’s own loopback. And exit cleanly on `SIGTERM`, the signal `docker stop` sends first ([container lifecycle](lesson:container-lifecycle)).',
    },
    {
      kind: 'code',
      language: 'ts',
      caption: 'src/config.ts: settings from the environment, the password from a mounted file.',
      code: configTs,
    },
    {
      kind: 'text',
      text: 'Notice `required`. A missing setting stops the app at startup with a clear message, instead of failing on the first request an hour later. The password comes from whatever file `DB_PASSWORD_FILE` names, so it never sits in the environment.',
    },
    {
      kind: 'code',
      language: 'ts',
      caption: 'src/server.ts (the routes live in routes.js and aren’t shown).',
      code: serverTs,
    },
    {
      kind: 'text',
      text: 'The other two habits are right there: `listen` on `0.0.0.0`, and a `SIGTERM` handler that stops taking new connections and then exits.\n\nOne more piece. The `/healthz` route answers `200 OK` whenever the HTTP server can answer at all; it doesn’t check the database. Docker needs a command to run for its healthcheck, and the slim Node.js image has no `curl`. So the project includes a tiny script that calls the route with Node’s built-in `fetch`.',
    },
    {
      kind: 'code',
      language: 'ts',
      caption: 'src/healthcheck.ts, compiled to dist/healthcheck.js.',
      code: healthcheckTs,
    },
    {
      kind: 'text',
      text: '**A container-friendly app takes its settings from outside, listens on every interface and leaves when asked.**',
    },
    { kind: 'heading', text: 'The .dockerignore file' },
    {
      kind: 'text',
      text: 'Around two, Maya starts on the Docker files. The build context is everything in the folder that Docker sends to the builder, and a [.dockerignore](lesson:build-cache-and-layer-order) file keeps it small and safe. Excluding `node_modules` and `dist` means the image always gets dependencies and compiled code built inside it, for Linux, never copied from a laptop. Excluding `secrets` and `.env` means a careless `COPY . .` can never put a password in a layer.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: '.dockerignore',
      code: dockerignore,
    },
    { kind: 'heading', text: 'The Dockerfile' },
    {
      kind: 'text',
      text: 'Now the image itself. Read it once from top to bottom; the notes after it explain each choice.',
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'Dockerfile: three stages, and only the last one is shipped.',
      code: dockerfile,
    },
    {
      kind: 'list',
      items: [
        '**Three stages** ([multi-stage builds](lesson:multi-stage-builds)). `build` has dev dependencies and the TypeScript compiler. `deps` installs production dependencies only. The final stage copies just `node_modules` from `deps` and `dist` from `build`, so the compiler never reaches the shipped image.',
        '**Lockfile first, source later** ([build cache](lesson:build-cache-and-layer-order)). Changing a `.ts` file reruns only `COPY src` and `npm run build`. The slow `npm ci` stays cached until `package-lock.json` changes. The cache mount keeps npm’s download cache between builds without storing it in a layer.',
        '**`npm ci`** installs exactly what the lockfile lists, so every build gets the same dependency versions.',
        '**Files belong to root, the process doesn’t.** `COPY` creates files owned by root. `USER node` switches to the image’s built-in user (UID 1000), which can read the code but can’t change it ([container security](lesson:container-security)).',
        '**`HEALTHCHECK` travels with the image.** Anyone who runs it, with or without Compose, gets the same health signal. `--start-period=10s` gives the app time to connect before failures count.',
        '**Exec-form `CMD`** runs `node` directly, so `SIGTERM` reaches the app instead of a shell or `npm` in between. Compose’s `init: true` adds a tiny init process as PID 1 that forwards signals and reaps child processes.',
      ],
    },
    {
      kind: 'text',
      text: '**Build with everything, ship with almost nothing.**',
    },
    { kind: 'heading', text: 'The compose.yaml file' },
    {
      kind: 'text',
      text: 'Next, one file that starts all three services in the right order.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'compose.yaml: the whole app. No version: line; that key is obsolete in the Compose Specification.',
      code: composeYaml,
    },
    {
      kind: 'text',
      text: 'Most of this file is familiar from [Docker Compose](lesson:docker-compose). A few lines are new or worth a second look:',
    },
    {
      kind: 'list',
      items: [
        '`name: notes` fixes the project name, so resource names stay the same whatever folder the repository is cloned into.',
        '`build` plus `image` on `api`: Compose builds from the Dockerfile and tags the result with the registry name. That name is what `docker compose push` uploads later.',
        'The `api` service gets the hardening from the security lesson: `read_only` with a `tmpfs` at `/tmp`, `cap_drop: [ALL]` and `no-new-privileges`. The official `postgres` and `redis` images start as root and then switch to their own users, so they keep their default settings.',
        'The `db` healthcheck uses `-h 127.0.0.1` to test over TCP. During its first start, Postgres runs a temporary server that only accepts local socket connections, and that server mustn’t count as ready.',
        '`restart: unless-stopped` restarts a container that exits, until you stop it yourself. It reacts to the process **exiting**, not to an `unhealthy` status: plain Docker reports health but doesn’t act on it.',
        'Redis gets `--save 60 1`: write a snapshot to `/data` every 60 seconds if at least one key changed. The cache can be rebuilt from Postgres, so losing a minute of it is fine.',
      ],
    },
    { kind: 'heading', text: 'The first run' },
    {
      kind: 'text',
      text: 'A little after three, Maya runs everything for the first time, exactly the way Neha will tomorrow.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'From a fresh clone to a working API.',
      code: firstRun,
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'docker compose up -d --build, from source to healthy',
        width: 800,
        height: 420,
        nodes: [
          maya,
          compose,
          buildkit,
          { ...api, hidden: true },
          { ...cache, hidden: true },
          { ...db, hidden: true },
          { ...secret, hidden: true },
          { ...volume, hidden: true },
        ],
        edges: [
          { id: 'm-c', from: 'maya', to: 'compose' },
          { id: 'c-b', from: 'compose', to: 'build' },
          { id: 'b-a', from: 'build', to: 'api', hidden: true },
          { id: 'a-r', from: 'api', to: 'cache', hidden: true },
          { id: 'a-d', from: 'api', to: 'db', hidden: true },
          { id: 's-a', from: 'secret', to: 'api', hidden: true },
          { id: 's-d', from: 'secret', to: 'db', hidden: true },
          { id: 'd-v', from: 'db', to: 'vol', hidden: true },
        ],
        groups: [{ id: 'net', label: 'Network notes_default', x: 350, y: 30, w: 440, h: 290, hidden: true }],
        steps: [
          {
            title: 'One command',
            caption: '`--build` tells Compose to build images for services that have a `build:` key before starting anything.',
            focus: ['maya', 'compose'],
            activeEdges: ['m-c'],
            packets: [{ path: ['maya', 'compose'], label: 'up -d --build' }],
            inspect: [{ label: 'Command', content: '$ docker compose up -d --build' }],
          },
          {
            title: 'Build the API image',
            caption: 'BuildKit runs the three stages. `build` and `deps` don’t depend on each other, so it can run them in parallel. The final stage is tagged with the `image:` name from the Compose file.',
            focus: ['compose', 'build'],
            activeEdges: ['c-b'],
            nodeState: { build: { tone: 'busy', badge: 'building' } },
            packets: [
              { path: ['compose', 'build'], label: 'build api' },
              { path: ['build', 'compose'], label: 'image tagged', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Build stages (simplified)',
                content: lines(
                  'build   npm ci, COPY src, npm run build',
                  'deps    npm ci --omit=dev',
                  'final   COPY --from=deps node_modules',
                  '        COPY --from=build dist',
                  '        USER node',
                  '',
                  'tagged  ' + IMAGE,
                ),
              },
            ],
          },
          {
            title: 'Create the network, volumes and secret mount',
            caption: 'Compose creates the project network and the two named volumes. The secret is just a file on the host. Compose will mount it into each service that lists it.',
            show: ['net', 'secret', 'vol'],
            focus: ['compose', 'secret', 'vol'],
            nodeState: { build: { tone: 'ok', badge: 'done' } },
            inspect: [
              {
                label: 'Created (output simplified)',
                content: lines('Network notes_default       Created', 'Volume  notes_pgdata        Created', 'Volume  notes_redisdata     Created'),
              },
            ],
          },
          {
            title: 'Start db and cache',
            caption: 'They have no dependencies, so they start together. `db` gets the volume at `/var/lib/postgresql/data` and the secret at `/run/secrets/db_password`.',
            show: ['db', 'cache', 's-d', 'd-v'],
            focus: ['db', 'cache', 'secret', 'vol'],
            activeEdges: ['s-d', 'd-v'],
            nodeState: { db: { tone: 'busy', badge: 'starting' }, cache: { tone: 'busy', badge: 'starting' } },
            inspect: [
              {
                label: 'docker compose ps (trimmed)',
                content: lines('NAME            STATUS', 'notes-cache-1   Up 1 second (health: starting)', 'notes-db-1      Up 1 second (health: starting)'),
              },
            ],
          },
          {
            title: 'Postgres initializes its empty volume',
            caption: 'The volume is empty, so the entrypoint script reads the password from `POSTGRES_PASSWORD_FILE` and creates the `notes` user and database. This happens only on a first start with an empty data directory. Remember that; it matters in an hour.',
            focus: ['db', 'vol'],
            activeEdges: ['d-v'],
            nodeState: { db: { tone: 'busy', badge: 'initializing' }, cache: { tone: 'ok', badge: 'healthy' } },
            inspect: [
              {
                label: 'docker compose logs db (trimmed)',
                content: lines(
                  'db-1  | The files belonging to this database system',
                  'db-1  | will be owned by user "postgres".',
                  'db-1  | ...',
                  'db-1  | PostgreSQL init process complete; ready for',
                  'db-1  | start up.',
                  'db-1  | ... database system is ready to accept connections',
                ),
              },
            ],
          },
          {
            title: 'Both dependencies are healthy',
            caption: '`pg_isready` now succeeds over TCP, and Redis has been answering `PONG` for a while. Both `service_healthy` conditions for `api` are met.',
            focus: ['db', 'cache'],
            nodeState: { db: { tone: 'ok', badge: 'healthy' }, cache: { tone: 'ok', badge: 'healthy' } },
            inspect: [
              { label: 'db healthcheck', content: lines('$ pg_isready -h 127.0.0.1 -U notes -d notes', '127.0.0.1:5432 - accepting connections') },
              { label: 'cache healthcheck', content: lines('$ redis-cli ping', 'PONG') },
            ],
          },
          {
            title: 'Start api, as a non-root user',
            caption: 'Compose creates the `api` container from the image it just built, with the secret mounted, a read-only root filesystem and no capabilities. Everything is started, so `up -d` returns and Maya gets her terminal back.',
            show: ['api', 'b-a', 's-a'],
            focus: ['maya', 'compose', 'build', 'api', 'secret'],
            activeEdges: ['b-a', 's-a', 'm-c'],
            nodeState: { db: { tone: 'ok', badge: 'healthy' }, cache: { tone: 'ok', badge: 'healthy' }, api: { tone: 'busy', badge: 'starting' } },
            packets: [
              { path: ['build', 'api'], label: 'image', tone: 'data' },
              { path: ['secret', 'api'], label: 'mounted', tone: 'data' },
              { path: ['compose', 'maya'], label: 'started', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Inside the api container', content: lines('$ docker compose exec api id', 'uid=1000(node) gid=1000(node) groups=1000(node)') }],
          },
          {
            title: 'api connects to db and cache by name',
            caption: 'The app reads its password from `/run/secrets/db_password`, then connects to `db:5432` and `cache:6379`. Docker’s DNS turns the service names into container IP addresses.',
            show: ['a-d', 'a-r'],
            focus: ['api', 'db', 'cache'],
            activeEdges: ['a-d', 'a-r'],
            nodeState: { db: { tone: 'ok', badge: 'healthy' }, cache: { tone: 'ok', badge: 'healthy' }, api: { tone: 'busy', badge: 'starting' } },
            packets: [
              { path: ['api', 'db'], label: 'connect', tone: 'data' },
              { path: ['api', 'cache'], label: 'connect', tone: 'data' },
              { path: ['db', 'api'], label: 'connected', tone: 'response', delay: 1 },
              { path: ['cache', 'api'], label: 'connected', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'docker compose logs api', content: 'api-1  | notes-api listening on 0.0.0.0:3000' }],
          },
          {
            title: 'api passes its own healthcheck',
            caption: 'Docker runs `node dist/healthcheck.js` inside `api`: every 10 seconds, and more often during the start period. The script calls `/healthz`, which answers as soon as the HTTP server is up. The first pass marks the container healthy.',
            focus: ['api'],
            nodeState: { db: { tone: 'ok', badge: 'healthy' }, cache: { tone: 'ok', badge: 'healthy' }, api: { tone: 'ok', badge: 'healthy' } },
            inspect: [{ label: 'Health status', content: lines("$ docker inspect --format '{{.State.Health.Status}}' \\", '    notes-api-1', 'healthy') }],
          },
          {
            title: 'The app is ready',
            caption: 'Maya checks with `docker compose ps`: three healthy containers, one private network, two volumes and one secret. Only the API is published, on `127.0.0.1:8080`.',
            focus: ['maya', 'compose', 'api', 'db', 'cache', 'vol', 'secret'],
            activeEdges: ['m-c', 'a-d', 'a-r', 'd-v'],
            nodeState: { db: { tone: 'ok', badge: 'healthy' }, cache: { tone: 'ok', badge: 'healthy' }, api: { tone: 'ok', badge: 'healthy' } },
            packets: [
              { path: ['maya', 'compose'], label: 'ps' },
              { path: ['compose', 'maya'], label: 'all healthy', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'docker compose ps (trimmed)',
                content: lines(
                  'NAME           STATUS                  PORTS',
                  'notes-api-1    Up 15 seconds (healthy) 127.0.0.1:8080->3000/tcp',
                  'notes-cache-1  Up 27 seconds (healthy) 6379/tcp',
                  'notes-db-1     Up 27 seconds (healthy) 5432/tcp',
                ),
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Should `/healthz` also check the database, so that `api` turns `unhealthy` when Postgres is down for a minute?',
      answer: 'It depends on who reads the signal. For `depends_on` and for a person running `docker compose ps`, "the API can’t reach its database" is useful to know. But a health signal that also covers dependencies can mislead an orchestrator: restarting the API wouldn’t fix Postgres. Plain Docker doesn’t restart unhealthy containers, so here the cost would be low. Kubernetes splits the two questions into **liveness** (restart me) and **readiness** (send me traffic), and a database check belongs only in readiness. That’s why `/healthz` stays a simple "the process answers" check. See [probes and pod health](lesson:kubernetes/probes-and-pod-health).',
    },
    { kind: 'heading', text: 'Following one request' },
    {
      kind: 'text',
      text: 'Everything shows healthy. Right after adding "Buy milk", Maya follows one `GET /notes` request all the way through. The API caches the note list in Redis under the key `notes:all` for 30 seconds, and `POST /notes` deletes that key so the next read is fresh.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'GET /notes, from the host to the database and back',
        width: 800,
        height: 380,
        nodes: [curl, port, apiReq, cacheReq, dbReq],
        edges: [
          { id: 'c-p', from: 'curl', to: 'port' },
          { id: 'p-a', from: 'port', to: 'api' },
          { id: 'a-r', from: 'api', to: 'cache' },
          { id: 'a-d', from: 'api', to: 'db' },
        ],
        groups: [{ id: 'net', label: 'Network notes_default', x: 360, y: 30, w: 430, h: 330 }],
        steps: [
          {
            title: 'Maya sends a request',
            caption: '`curl` connects to port 8080 on the host’s loopback address. Nothing in the request mentions containers.',
            focus: ['curl', 'port'],
            activeEdges: ['c-p'],
            packets: [{ path: ['curl', 'port'], label: 'GET /notes' }],
            inspect: [{ label: 'Command', content: '$ curl -i http://127.0.0.1:8080/notes' }],
          },
          {
            title: 'Docker forwards it into the container',
            caption: 'The published port is a forwarding rule Docker set up on the host ([container networking](lesson:container-networking)). It rewrites the destination to the `api` container’s address and port 3000.',
            focus: ['port', 'api'],
            activeEdges: ['p-a'],
            packets: [{ path: ['port', 'api'], label: 'to :3000' }],
            inspect: [
              {
                label: 'The mapping',
                content: lines('$ docker compose port api 3000', '127.0.0.1:8080', '', '127.0.0.1:8080  ->  172.18.0.4:3000  (api)'),
              },
            ],
          },
          {
            title: 'The API receives the request',
            caption: 'To the app, this is an ordinary HTTP request on port 3000. The route handler asks the cache first.',
            focus: ['api'],
            nodeState: { api: { tone: 'busy', badge: 'handling' } },
            inspect: [{ label: 'HTTP request', content: lines('GET /notes HTTP/1.1', 'Host: 127.0.0.1:8080', 'User-Agent: curl/8.11.1', 'Accept: */*') }],
          },
          {
            title: 'Check the cache',
            caption: 'The API sends `GET notes:all` to `cache:6379`. The name `cache` resolves through Docker’s DNS to the Redis container.',
            focus: ['api', 'cache'],
            activeEdges: ['a-r'],
            packets: [{ path: ['api', 'cache'], label: 'GET notes:all' }],
            inspect: [{ label: 'Redis command', language: 'redis', content: 'GET notes:all' }],
          },
          {
            title: 'Cache miss',
            caption: 'The `POST /notes` for "Buy milk" a moment ago deleted the key. Redis has nothing to return.',
            focus: ['api', 'cache'],
            activeEdges: ['a-r'],
            nodeState: { cache: { tone: 'warn', badge: 'miss' } },
            packets: [{ path: ['cache', 'api'], label: '(nil)', tone: 'response' }],
          },
          {
            title: 'Query the database',
            caption: 'The API asks Postgres at `db:5432` for the newest notes, using the `notes` user and the password it read from the secret file.',
            focus: ['api', 'db'],
            activeEdges: ['a-d'],
            packets: [{ path: ['api', 'db'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL', content: lines('SELECT id, title, created_at', 'FROM notes', 'ORDER BY created_at DESC', 'LIMIT 50;') }],
          },
          {
            title: 'Rows come back',
            caption: 'Postgres reads the rows from its data files, which live on the `notes_pgdata` volume, and returns them.',
            focus: ['api', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'ok', badge: '3 rows' } },
            packets: [{ path: ['db', 'api'], label: '3 rows', tone: 'response' }],
            inspect: [
              {
                label: 'Rows returned',
                content: lines(
                  ' id |    title     |       created_at',
                  '----+--------------+------------------------',
                  '  3 | Buy milk     | 2026-11-30 09:41:07+00',
                  '  2 | Call dentist | 2026-11-30 09:39:55+00',
                  '  1 | Hello        | 2026-11-30 09:36:12+00',
                ),
              },
            ],
          },
          {
            title: 'Fill the cache',
            caption: 'The API stores the JSON list in Redis with a 30-second expiry, so the next reads skip the database.',
            focus: ['api', 'cache'],
            activeEdges: ['a-r'],
            packets: [{ path: ['api', 'cache'], label: 'SET … EX 30', tone: 'data' }],
            inspect: [{ label: 'Redis command', language: 'redis', content: lines('SET notes:all \'[{"id":3,"title":"Buy milk",...}]\'', '    EX 30') }],
          },
          {
            title: 'The response goes back',
            caption: 'The reply leaves port 3000, and Docker’s forwarding rule maps it back to `127.0.0.1:8080`, so `curl` sees an answer from the address it called.',
            focus: ['curl', 'port', 'api'],
            activeEdges: ['p-a', 'c-p'],
            nodeState: { curl: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['api', 'port', 'curl'], label: '200 OK', tone: 'response' }],
            inspect: [
              {
                label: 'HTTP response',
                content: lines(
                  'HTTP/1.1 200 OK',
                  'Content-Type: application/json',
                  '',
                  '[{"id":3,"title":"Buy milk",',
                  '  "createdAt":"2026-11-30T09:41:07Z"}, ...]',
                ),
              },
            ],
          },
          {
            title: 'The next request is a cache hit',
            caption: 'A second `GET /notes` within 30 seconds finds `notes:all` in Redis, and the API answers `curl` straight away. The database isn’t touched at all.',
            focus: ['curl', 'port', 'api', 'cache'],
            activeEdges: ['a-r', 'p-a', 'c-p'],
            nodeState: { cache: { tone: 'ok', badge: 'hit' }, db: { note: 'not involved' }, curl: { tone: 'ok', badge: '200 OK' } },
            packets: [
              { path: ['api', 'cache'], label: 'GET notes:all' },
              { path: ['cache', 'api'], label: 'cached list', tone: 'response', delay: 1 },
              { path: ['api', 'port', 'curl'], label: '200 OK', tone: 'response', delay: 2 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**From outside, the app is one address: `127.0.0.1:8080`. Inside, three containers find each other by name.**',
    },
    { kind: 'heading', text: 'Debugging' },
    {
      kind: 'text',
      text: 'Around four, Maya makes a classic mistake. While asking a question in the team chat, she pastes the contents of `secrets/db_password.txt` by accident. A leaked password must be changed, so she generates a new one with the same `openssl` command, runs `docker compose down`, then `docker compose up -d`. The API never comes back.\n\nThe way to debug is from the outside in: the state of each container, then its logs, then what it sees inside, then its health.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'A debugging session. The api container keeps restarting; the database is healthy.',
      code: debugSession,
    },
    {
      kind: 'text',
      text: '**What just happened.** Step 1 shows the API stuck in a restart loop while the database looks fine. Step 2 gives the reason in one line. Steps 3 and 4 show the database side is healthy and has its secret file. So the trouble is the password itself.\n\nRemember the first run: the `postgres` image uses `POSTGRES_PASSWORD_FILE` only when it **initializes an empty data directory**. `down` kept the volume, so Postgres kept the old password, while the API read the new one. There are two ways out. Change the password inside Postgres with `ALTER USER notes PASSWORD \'...\'` through `psql`, which keeps the data. Or, on a development machine only, run `docker compose down -v` and start over with an empty volume.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'docker stats shows live CPU and memory per container. --no-stream prints one snapshot instead of updating.',
      code: statsSession,
    },
    {
      kind: 'table',
      caption: 'Common failures, where to look first, and the usual cause.',
      columns: ['Symptom', 'Look with', 'Usual cause'],
      rows: [
        ['`dependency failed to start: container notes-db-1 is unhealthy`', '`docker inspect --format \'{{json .State.Health}}\' notes-db-1`', 'The healthcheck command is wrong, or the database itself is failing; the health log shows each check’s output'],
        ['`Error: connect ECONNREFUSED 127.0.0.1:5432` in the API log', '`docker compose exec api printenv DB_HOST`', 'The app connects to `localhost`, which is its own container; it must use the service name `db`'],
        ['`curl` gets a reset connection or an empty reply, while the log says "listening"', '`docker compose port api 3000`, then the app’s listen address', 'The app listens on `127.0.0.1` inside the container; it must listen on `0.0.0.0`'],
        ['`Bind for 127.0.0.1:8080 failed: port is already allocated`', '`docker ps` and other running Compose projects', 'Another container or program already uses host port 8080'],
        ['`EROFS: read-only file system` in the API log', 'The path in the error', 'The app writes outside `/tmp`; add a `tmpfs` or a volume for that path, or stop writing there'],
        ['`password authentication failed for user "notes"`', '`docker compose logs api`, then `psql`', 'The secret changed after the volume was initialized'],
        ['A container is slow or killed', '`docker stats`, `docker compose ps -a` (exit code 137 means it was killed, often for memory)', 'A memory limit that’s too low, or a leak'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'A read-only root filesystem doesn’t block `docker compose exec`. You can still open a shell with `docker compose exec api sh` to look around. You just can’t change files outside `/tmp`, which is the point.',
    },
    {
      kind: 'text',
      text: '**Debug from the outside in: state, then logs, then inside, then health.**',
    },
    { kind: 'heading', text: 'Shipping the image' },
    {
      kind: 'text',
      text: 'By five, everything works on Maya’s laptop. That’s half the job. The release server should run the **same** image, not rebuild it from source.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'One central kitchen',
      text: 'Think of a biryani chain with forty outlets. If every outlet cooked from the recipe card on its own, the biryani in Pune would never quite match the one in Kochi. So the chain cooks in one central kitchen. Each batch is checked before it leaves, sealed, and stamped with a batch number. The outlets only heat and serve. If a batch turns out bad, the chain recalls it by its number and sends out the previous one.',
    },
    {
      kind: 'table',
      caption: 'The central kitchen, mapped to the release pipeline.',
      columns: ['In the biryani chain', 'For the notes API'],
      rows: [
        ['The recipe card', 'The Dockerfile'],
        ['Cooking once in the central kitchen', 'Building the image once, on a build machine'],
        ['The check before a batch leaves', 'The vulnerability scan before the push'],
        ['A sealed packet with a batch number', 'An image in the registry, named by its digest'],
        ['Outlets heat and serve, never cook', 'Servers pull by digest, never build from source'],
        ['Recalling a bad batch by its number', 'Rolling back to the previous digest'],
      ],
    },
    {
      kind: 'text',
      text: 'So the image goes through a short pipeline: build, scan, push, then deploy by digest ([tags and registries](lesson:tags-and-registries)).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Build, scan, push, pull by digest',
        width: 800,
        height: 320,
        nodes: [builder, scanner, registry, server],
        edges: [
          { id: 'ci-scan', from: 'ci', to: 'scan' },
          { id: 'ci-reg', from: 'ci', to: 'reg' },
          { id: 'reg-srv', from: 'reg', to: 'server' },
        ],
        steps: [
          {
            title: 'Build the release image',
            caption: '`--pull` makes Docker fetch the newest `node:22-slim` first, so the image picks up the latest security fixes in the base layers.',
            focus: ['ci'],
            nodeState: { ci: { tone: 'busy', badge: 'building' } },
            inspect: [{ label: 'Command', content: lines('$ docker build --pull \\', '    -t ' + IMAGE + ' .') }],
          },
          {
            title: 'Scan before pushing',
            caption: 'The scanner lists every package in the image and checks it against known CVEs. With `--exit-code 1`, any high or critical finding makes the command, and the CI job, fail.',
            focus: ['ci', 'scan'],
            activeEdges: ['ci-scan'],
            nodeState: { scan: { tone: 'busy', badge: 'scanning' } },
            packets: [{ path: ['ci', 'scan'], label: 'image' }],
            inspect: [{ label: 'Command', content: lines('$ trivy image --severity HIGH,CRITICAL \\', '    --exit-code 1 ' + IMAGE) }],
          },
          {
            title: 'A finding stops the pipeline',
            caption: 'This time one package has a critical CVE. The report names the package, the installed version and the version that fixes it. The image isn’t pushed.',
            focus: ['ci', 'scan'],
            activeEdges: ['ci-scan'],
            nodeState: { scan: { tone: 'error', badge: '1 critical' }, ci: { tone: 'error', badge: 'job failed' } },
            packets: [{ path: ['scan', 'ci'], label: 'exit code 1', tone: 'error' }],
            inspect: [{ label: 'Scan result (trimmed)', content: lines('Total: 1 (HIGH: 0, CRITICAL: 1)', '', '$ echo $?', '1') }],
          },
          {
            title: 'Fix, rebuild, rescan',
            caption: 'Maya updates the dependency named in the report and rebuilds. If the fix is in the base image, a rebuild with `--pull` is often enough. The new scan is clean.',
            focus: ['ci', 'scan'],
            activeEdges: ['ci-scan'],
            nodeState: { scan: { tone: 'ok', badge: 'clean' }, ci: { tone: 'ok', badge: 'passed' } },
            packets: [
              { path: ['ci', 'scan'], label: 'new image' },
              { path: ['scan', 'ci'], label: 'exit code 0', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Scan result (trimmed)', content: 'Total: 0 (HIGH: 0, CRITICAL: 0)' }],
          },
          {
            title: 'Push to the registry',
            caption: 'Only layers the registry doesn’t have yet are uploaded. The registry answers with the image’s **digest**, a SHA-256 hash of its manifest that identifies these exact bytes: the batch number.',
            focus: ['ci', 'reg'],
            activeEdges: ['ci-reg'],
            packets: [
              { path: ['ci', 'reg'], label: 'push 1.4.2', tone: 'data' },
              { path: ['reg', 'ci'], label: 'digest', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'docker push (trimmed)',
                content: lines(
                  '$ docker push ' + IMAGE,
                  'The push refers to repository',
                  '  [registry.example.com/acme/notes-api]',
                  '5f3a8e2c7d19: Layer already exists',
                  'c41e8a2f9b07: Pushed',
                  '1.4.2: digest: sha256:7c1e…4b9d size: 1989',
                ),
              },
            ],
          },
          {
            title: 'The server pulls by digest',
            caption: 'The server’s Compose file names the image by digest, not just by tag. A tag can be moved later; a digest can’t. A signing step with Cosign or Notation would sit between push and deploy.',
            focus: ['reg', 'server'],
            activeEdges: ['reg-srv'],
            packets: [
              { path: ['server', 'reg'], label: 'pull @sha256:7c1e' },
              { path: ['reg', 'server'], label: 'layers', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'compose.yaml on the server',
                language: 'yaml',
                content: lines('services:', '  api:', '    image: registry.example.com/acme/notes-api@sha256:7c1e…4b9d'),
              },
            ],
          },
          {
            title: 'Production runs what was scanned',
            caption: 'The bytes on the server are exactly the bytes the scanner checked. Next week a new CVE may be published against them, so scan the registry image again on a schedule and repeat the pipeline when needed.',
            focus: ['ci', 'scan', 'reg', 'server'],
            nodeState: { server: { tone: 'ok', badge: 'running 1.4.2' }, scan: { tone: 'ok', badge: 'clean' } },
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Pushing the image. `docker compose push` uploads every service that has an image: name.',
      code: pushCommands,
    },
    {
      kind: 'think',
      question: 'Why doesn’t the server just clone the repository and run `docker compose up --build` itself?',
      answer: 'Because then production would run an image nobody tested or scanned: an outlet cooking its own biryani. A build on the server can produce different bytes: a newer base image, a different npm mirror, a missing file. Building once and promoting the same image, identified by digest, means the thing you tested is the thing you run. It also keeps compilers, source code and build secrets off production machines, and makes a rollback as simple as pointing back to the previous digest.',
    },
    {
      kind: 'text',
      text: 'It’s a quarter to six. Every row in Maya’s list is true, and tomorrow Neha needs exactly one command.\n\n**Build once, check once, and run those exact bytes everywhere.**',
    },
    { kind: 'heading', text: 'Command cheat sheet' },
    {
      kind: 'table',
      caption: 'Run Compose commands from the folder with compose.yaml.',
      columns: ['Task', 'Command'],
      rows: [
        ['Build images', '`docker compose build`'],
        ['Start, rebuilding if needed', '`docker compose up -d --build`'],
        ['Status and health', '`docker compose ps` (add `-a` for stopped containers)'],
        ['Follow logs', '`docker compose logs -f api`'],
        ['Shell inside a service', '`docker compose exec api sh`'],
        ['Database shell', '`docker compose exec db psql -U notes -d notes`'],
        ['Health details', '`docker inspect --format \'{{json .State.Health}}\' notes-api-1`'],
        ['CPU and memory', '`docker stats`'],
        ['Which host port maps to a container port', '`docker compose port api 3000`'],
        ['The final, resolved configuration', '`docker compose config`'],
        ['Restart one service', '`docker compose restart api`'],
        ['Stop and remove, keep data', '`docker compose down`'],
        ['Stop and remove, delete data', '`docker compose down -v`'],
        ['Scan an image', '`trivy image IMAGE` or `docker scout cves IMAGE`'],
        ['Push', '`docker login registry.example.com`, then `docker compose push api`'],
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Base image', '`node:22-slim`', 'Distroless or Alpine', 'Slim keeps glibc and a shell for debugging. Distroless has a smaller attack surface but no shell; Alpine uses musl, which some native modules handle differently.'],
        ['Secrets', 'Compose file secrets', 'Environment variables or `.env`', 'Not visible in `docker inspect` or crash logs. The file still sits in plain text on the host, so production often uses a secret manager instead.'],
        ['Database', 'Postgres in Compose', 'A managed database service', 'Simple and identical on every laptop. For production, a managed service handles backups, failover and upgrades, which a single container doesn’t.'],
        ['Healthcheck', 'In the Dockerfile', 'Only in compose.yaml', 'Travels with the image to every runtime. The check is then the same everywhere, which suits a stable endpoint like `/healthz`.'],
        ['Published port', '`127.0.0.1:8080`', 'All interfaces', 'Nothing else on the network can reach the API. Real traffic needs a reverse proxy in front, which is where TLS belongs anyway.'],
        ['Hardening', 'Full hardening for `api` only', 'Harden every service', 'The official database and cache images need root at startup. Your own image is the one you control, and the one most likely to have an app bug.'],
        ['Image reference on servers', 'Digest', 'Tag only', 'Repeatable and tamper-evident. Every update means a deliberate digest change, which is extra work without automation.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this goes next',
      text: 'This setup runs one copy of each service on one machine. When you need several copies across several machines, rolling updates and automatic replacement of failed machines, you need an orchestrator. The Kubernetes course ends with the same app deployed there: [Project: deploy a web app](lesson:kubernetes/project-deploy-a-web-app).',
    },
  ],
  takeaways: [
    'Make the app container-friendly first: settings from the environment, secrets from files, listen on `0.0.0.0`, exit cleanly on `SIGTERM`.',
    'A multi-stage Dockerfile with the lockfile copied first gives a small image, fast rebuilds and a compiler-free runtime; `USER node` and a `HEALTHCHECK` belong in it.',
    'One `compose.yaml` defines the app: health-gated `depends_on`, named volumes for data, file secrets, only the API published on `127.0.0.1`, and a hardened `api` service.',
    'Debug from the outside in: `docker compose ps -a`, `logs`, `exec`, `docker inspect` for health, `docker stats` for resources.',
    'Build once, scan before pushing, push to a registry and run by digest, so production runs exactly what was checked.',
  ],
  explainIt:
    'I containerized the notes API with a three-stage Dockerfile: one stage compiles TypeScript, one installs production dependencies, and the final slim stage copies only the results, runs as the non-root node user and defines a healthcheck. A single compose.yaml runs the API with Postgres 17 and Redis 7 on a private project network. The database and cache have healthchecks, and the API waits for both to be healthy. Data lives in named volumes, and the database password is a file secret mounted at /run/secrets, never in the image or the environment. Only the API is published, on localhost, with a read-only filesystem and all capabilities dropped. For releases I build once, scan the image for known CVEs, push it, and have servers run it by digest.',
  references: [
    {
      title: 'Building best practices',
      url: 'https://docs.docker.com/build/building/best-practices/',
      source: 'Docker documentation',
      note: 'Multi-stage builds, .dockerignore, rebuilding with --pull, pinning base images and USER, in one page. Intermediate.',
    },
    {
      title: 'Control startup and shutdown order in Compose',
      url: 'https://docs.docker.com/compose/how-tos/startup-order/',
      source: 'Docker documentation',
      note: 'The healthcheck and `depends_on` pattern this project uses for Postgres.',
    },
    {
      title: 'Manage secrets securely in Docker Compose',
      url: 'https://docs.docker.com/compose/how-tos/use-secrets/',
      source: 'Docker documentation',
      note: 'File-based secrets, `/run/secrets` and the `_FILE` convention used by the postgres image.',
    },
    {
      title: 'postgres - Official Image',
      url: 'https://hub.docker.com/_/postgres',
      source: 'Docker Hub',
      note: 'Environment variables, `_FILE` secrets, data directory paths and when initialization runs.',
    },
    {
      title: 'Docker Security - OWASP Cheat Sheet Series',
      url: 'https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html',
      source: 'OWASP',
      note: 'A checklist to review this project against before running it anywhere real.',
    },
  ],
});
