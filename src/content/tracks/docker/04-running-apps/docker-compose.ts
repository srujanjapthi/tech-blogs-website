import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Diagram 1: what `docker compose up -d` does
// ---------------------------------------------------------------------------

const maya: DiagramNode = {
  id: 'maya',
  label: 'Maya',
  sublabel: 'terminal',
  kind: 'user',
  x: 75,
  y: 215,
  w: 110,
  info: 'Maya, a developer at Acme, in a terminal inside the `notes/` folder. That folder holds the `compose.yaml` file and the API’s Dockerfile.',
};

const composeCli: DiagramNode = {
  id: 'compose',
  label: 'Compose',
  sublabel: 'docker compose',
  kind: 'service',
  x: 240,
  y: 120,
  w: 150,
  info: 'Docker Compose, a plugin for the Docker CLI. It reads `compose.yaml`, works out what must exist and in which order, and sends the matching requests to the Docker Engine. It does not run containers itself.',
};

const engine: DiagramNode = {
  id: 'engine',
  label: 'Docker Engine',
  sublabel: 'dockerd',
  kind: 'server',
  x: 240,
  y: 310,
  w: 150,
  info: 'The Docker daemon. It receives the same API requests that `docker network create`, `docker volume create` and `docker run` would send, and does the actual work.',
};

const cacheBox: DiagramNode = {
  id: 'cache',
  label: 'cache',
  sublabel: 'redis:7',
  kind: 'cache',
  x: 480,
  y: 100,
  w: 140,
  info: 'The `cache` service: one container from the official `redis:7` image. Other containers reach it by the name `cache` on port 6379.',
};

const dbBox: DiagramNode = {
  id: 'db',
  label: 'db',
  sublabel: 'postgres:17',
  kind: 'database',
  x: 480,
  y: 230,
  w: 140,
  info: 'The `db` service: one container from the official `postgres:17` image. Its data directory lives on the `notes_pgdata` volume, so the data survives when the container is replaced.',
};

const apiBox: DiagramNode = {
  id: 'api',
  label: 'api',
  sublabel: 'built from .',
  kind: 'container',
  x: 680,
  y: 165,
  w: 150,
  info: 'The `api` service: Acme’s `notes-api`, built from the Dockerfile in the project folder. It listens on port 3000 and talks to `db` and `cache` by name.',
};

const volumeBox: DiagramNode = {
  id: 'vol',
  label: 'notes_pgdata',
  sublabel: 'named volume',
  kind: 'storage',
  x: 480,
  y: 360,
  w: 150,
  info: 'A named volume that Compose created from the `volumes:` section. Compose adds the project name as a prefix, so `pgdata` becomes `notes_pgdata`. It is not removed by `docker compose down` unless you add `-v`.',
};

const upEdges: DiagramEdge[] = [
  { id: 'm-c', from: 'maya', to: 'compose' },
  { id: 'c-e', from: 'compose', to: 'engine' },
  { id: 'a-d', from: 'api', to: 'db', hidden: true },
  { id: 'a-r', from: 'api', to: 'cache', hidden: true },
  { id: 'd-v', from: 'db', to: 'vol', hidden: true },
];

// ---------------------------------------------------------------------------
// Diagram 2: the race without a health gate
// ---------------------------------------------------------------------------

const composeSmall: DiagramNode = {
  ...composeCli,
  x: 130,
  y: 150,
  info: 'Compose, following a file that uses the short form `depends_on: [db]`. That form only promises that `db` is **started** before `api`.',
};

const apiRace: DiagramNode = {
  ...apiBox,
  x: 470,
  y: 75,
  info: 'The API. On startup it opens a connection to Postgres at `db:5432`. If that fails, the process exits with an error.',
};

const dbRace: DiagramNode = {
  ...dbBox,
  x: 470,
  y: 225,
  w: 150,
  info: 'Postgres on its very first start. Before it accepts connections, the image’s entrypoint script creates the database files, the `notes` user and the `notes` database. That takes a few seconds.',
};

const composeYaml = `services:
  api:
    build: .                       # build from ./Dockerfile
    ports:
      - "8080:3000"                # host 8080 -> container 3000
    environment:
      DB_HOST: db                  # the service name is the host name
      DB_USER: notes
      DB_NAME: notes
      DB_PASSWORD_FILE: /run/secrets/db_password
      REDIS_URL: redis://cache:6379
    secrets:
      - db_password
    depends_on:
      db:
        condition: service_healthy
      cache:
        condition: service_healthy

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

  cache:
    image: redis:7
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5

volumes:
  pgdata:

secrets:
  db_password:
    file: ./secrets/db_password.txt`;

const byHand = `docker network create notes-net
docker volume create notes-pgdata

docker run -d --name postgres --network notes-net \\
  --mount type=volume,src=notes-pgdata,dst=/var/lib/postgresql/data \\
  --mount type=bind,src="$(pwd)"/secrets/db_password.txt,dst=/run/secrets/db_password,readonly \\
  -e POSTGRES_USER=notes -e POSTGRES_DB=notes \\
  -e POSTGRES_PASSWORD_FILE=/run/secrets/db_password \\
  postgres:17

docker run -d --name redis --network notes-net redis:7

# Now wait until Postgres is ready to accept connections, then:
docker build -t notes-api .
docker run -d --name notes-api --network notes-net -p 8080:3000 \\
  --mount type=bind,src="$(pwd)"/secrets/db_password.txt,dst=/run/secrets/db_password,readonly \\
  -e DB_HOST=postgres -e DB_USER=notes -e DB_NAME=notes \\
  -e DB_PASSWORD_FILE=/run/secrets/db_password \\
  -e REDIS_URL=redis://redis:6379 \\
  notes-api`;

const everyday = `# Start everything in the background (build images if needed)
$ docker compose up -d

# What is running, and is it healthy? (some columns trimmed)
$ docker compose ps
NAME            IMAGE         SERVICE   STATUS                    PORTS
notes-api-1     notes-api     api       Up 8 seconds              0.0.0.0:8080->3000/tcp
notes-cache-1   redis:7       cache     Up 20 seconds (healthy)   6379/tcp
notes-db-1      postgres:17   db        Up 20 seconds (healthy)   5432/tcp

# Follow the logs of one service (Ctrl+C stops following, not the app)
$ docker compose logs -f api
api-1  | notes-api listening on 0.0.0.0:3000

# Run a command inside a running service container
$ docker compose exec db psql -U notes -d notes -c 'SELECT count(*) FROM notes;'
 count
-------
     3
(1 row)

# Stop and remove the containers and the network. Volumes stay.
$ docker compose down

# Also remove named volumes: this deletes the database
$ docker compose down -v`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Acme’s notes app is three containers: the `notes-api` service, a PostgreSQL database and a Redis cache. In the earlier lessons Maya started each piece by hand. She created a network so the containers can find each other, a volume so the database keeps its data, and a secret file for the password. Then she ran three long `docker run` commands in the right order.\n\nThat works once. It does not work for a new teammate on their first day, or for Maya next month when she has forgotten a flag. The setup lives in her shell history instead of in the project. **Docker Compose** fixes this: you describe the whole app in one file, and one command creates everything in the right order.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Docker Compose', meaning: 'A tool, run as `docker compose`, that starts and stops an app made of several containers from one file.' },
        { term: 'Compose file', meaning: 'The YAML file that describes the app, named `compose.yaml` by default. YAML is a text format that uses indentation to show structure.' },
        { term: 'Service', meaning: 'One component of the app, such as `api` or `db`. Compose runs each service as one or more containers from the same image and settings.' },
        { term: 'Project', meaning: 'One running copy of a Compose app. Its name, by default the folder name, prefixes every network, volume and container Compose creates.' },
        { term: 'Healthcheck', meaning: 'A command Docker runs inside a container at regular intervals. Its exit code marks the container as `healthy` or `unhealthy`.' },
      ],
    },
    { kind: 'heading', text: 'The same app, by hand' },
    {
      kind: 'text',
      text: 'Here is everything Maya typed to start the app with plain Docker commands. Each line uses something from the previous lessons: a user-defined bridge network for [name-based DNS](lesson:container-networking), a [named volume](lesson:volumes-and-data) for the database and a [mounted secret file](lesson:configuration-and-secrets).',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Six commands, a manual wait, and the order matters. Forget one flag and the app half works.',
      code: byHand,
    },
    { kind: 'heading', text: 'The whole app in one file' },
    {
      kind: 'text',
      text: 'The Compose file says the same thing as a description instead of a sequence of steps. Maya saves it as `compose.yaml` in the project folder, next to the Dockerfile. The `secrets/db_password.txt` file from the previous lesson stays where it is, out of Git.\n\nShe also picks shorter names. In Compose, each **service name** becomes the host name other containers use. So the database is now reached as `db` instead of `postgres`, and Redis as `cache` instead of `redis`.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'compose.yaml for the notes app. Comments start with #.',
      code: composeYaml,
    },
    {
      kind: 'text',
      text: 'The file has three top-level sections. `services` lists the containers to run. `volumes` declares the named volumes they use. `secrets` declares sensitive files and where they come from. A fourth section, `networks`, is optional, and this file leaves it out on purpose: Compose creates one default network for the project.',
    },
    {
      kind: 'table',
      caption: 'Each service key, and the docker run flag it replaces.',
      columns: ['Key', 'What it does', 'docker run equivalent'],
      rows: [
        ['`image`', 'Run this image, pulling it from a registry if it is missing.', 'the image argument'],
        ['`build`', 'Build the image from this folder’s Dockerfile first. A service needs `image`, `build` or both.', '`docker build` before `docker run`'],
        ['`ports`', 'Publish a container port on the host, as `HOST:CONTAINER`. Without a host IP, it listens on all interfaces (`0.0.0.0`).', '`-p 8080:3000`'],
        ['`environment`', 'Set environment variables in the container.', '`-e KEY=value`'],
        ['`volumes`', 'Mount a named volume (`pgdata:/path`) or a host folder (`./src:/path`).', '`-v`'],
        ['`secrets`', 'Mount a declared secret read-only at `/run/secrets/<name>`.', 'a read-only bind mount of the file'],
        ['`depends_on`', 'Start other services first. The long form can wait until they are healthy.', 'you, waiting by hand'],
        ['`healthcheck`', 'How Docker checks that the container is working.', '`--health-cmd` and related flags'],
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'No version line',
      text: 'Older tutorials start the file with `version: "3.8"` and call it `docker-compose.yml`. Today’s Compose follows the **Compose Specification**. In it, the top-level `version` key is obsolete: Compose ignores it and prints a warning. The preferred file name is `compose.yaml`. Compose still finds `compose.yml`, `docker-compose.yaml` and `docker-compose.yml`, but `compose.yaml` wins if several exist.',
    },
    {
      kind: 'text',
      text: 'Secrets need one more sentence. Compose mounts `secrets/db_password.txt` into each service that lists it, as the file `/run/secrets/db_password`. The official `postgres` image reads `POSTGRES_PASSWORD_FILE` and loads the password from that file. Acme’s API reads `DB_PASSWORD_FILE` the same way. The password never appears in an environment variable, so `docker inspect` and crash logs cannot leak it.',
    },
    { kind: 'heading', text: 'What docker compose up does' },
    {
      kind: 'text',
      text: 'Maya runs one command in the `notes/` folder. Step through what Compose does with the file. Compose is only a planner: every action is an ordinary request to the Docker Engine, the same ones the commands above sent.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'docker compose up -d, step by step',
        width: 800,
        height: 420,
        nodes: [maya, composeCli, engine, { ...cacheBox, hidden: true }, { ...dbBox, hidden: true }, { ...apiBox, hidden: true }, { ...volumeBox, hidden: true }],
        edges: upEdges,
        groups: [{ id: 'net', label: 'Network notes_default', x: 370, y: 30, w: 410, h: 270, hidden: true }],
        steps: [
          {
            title: 'Maya runs one command',
            caption: 'Compose looks for `compose.yaml` in the current folder. `-d` (detached) means: start everything in the background and give the terminal back.',
            focus: ['maya', 'compose'],
            activeEdges: ['m-c'],
            packets: [{ path: ['maya', 'compose'], label: 'up -d' }],
            inspect: [{ label: 'Command', content: lines('$ cd ~/notes', '$ docker compose up -d') }],
          },
          {
            title: 'Compose reads the file and plans',
            caption: 'The **project name** comes from the folder: `notes`. Compose sorts the services by `depends_on`: `db` and `cache` depend on nothing, so they go first, and `api` waits until both are healthy. If the `api` image does not exist yet, Compose builds it now, before creating anything.',
            focus: ['compose'],
            nodeState: { compose: { tone: 'busy', badge: 'planning' } },
            inspect: [
              {
                label: 'The plan',
                content: lines(
                  'project:   notes          (from the folder name)',
                  'network:   notes_default  (created automatically)',
                  'volume:    notes_pgdata',
                  '',
                  'order:     db, cache      (no dependencies)',
                  '           api            (after db and cache',
                  '                           are healthy)',
                ),
              },
            ],
          },
          {
            title: 'Create the project network',
            caption: 'Compose asks the Engine for a user-defined bridge network called `notes_default`. Every service will join it, so containers can reach each other by service name.',
            show: ['net'],
            focus: ['compose', 'engine'],
            activeEdges: ['c-e'],
            packets: [{ path: ['compose', 'engine'], label: 'create network' }],
            inspect: [
              {
                label: 'docker network ls (trimmed)',
                content: lines('NETWORK ID     NAME            DRIVER    SCOPE', '3f1c2a9b7d4e   notes_default   bridge    local'),
              },
            ],
          },
          {
            title: 'Create the named volume',
            caption: 'The `volumes:` section declares `pgdata`. Compose prefixes it with the project name. If the volume already exists from an earlier run, Compose reuses it, data included.',
            show: ['vol'],
            focus: ['compose', 'engine', 'vol'],
            activeEdges: ['c-e'],
            packets: [{ path: ['compose', 'engine'], label: 'create volume' }],
            inspect: [{ label: 'docker volume ls', content: lines('DRIVER    VOLUME NAME', 'local     notes_pgdata') }],
          },
          {
            title: 'Start db and cache together',
            caption: 'Neither depends on the other, so Compose creates and starts both at once. Each container joins `notes_default` under its service name. The secret file is mounted into `db` at `/run/secrets/db_password`.',
            show: ['db', 'cache', 'd-v'],
            focus: ['engine', 'db', 'cache', 'vol'],
            activeEdges: ['d-v'],
            nodeState: {
              db: { tone: 'busy', badge: 'starting' },
              cache: { tone: 'busy', badge: 'starting' },
            },
            inspect: [
              {
                label: 'docker compose ps (trimmed)',
                content: lines(
                  'NAME            STATUS',
                  'notes-cache-1   Up 1 second (health: starting)',
                  'notes-db-1      Up 1 second (health: starting)',
                ),
              },
            ],
          },
          {
            title: 'db passes its healthcheck',
            caption: 'Every 5 seconds Docker runs `pg_isready` inside the `db` container. Exit code 0 means healthy. On the very first start this takes a few seconds, because Postgres first creates its database files.',
            focus: ['db'],
            nodeState: { db: { tone: 'ok', badge: 'healthy' }, cache: { tone: 'busy', badge: 'starting' } },
            inspect: [
              {
                label: 'Healthcheck command and output',
                content: lines('$ pg_isready -h 127.0.0.1 -U notes -d notes', '127.0.0.1:5432 - accepting connections'),
              },
            ],
          },
          {
            title: 'cache passes its healthcheck',
            caption: 'For Redis, the check is `redis-cli ping`. A running Redis answers `PONG` and the command exits with 0.',
            focus: ['cache'],
            nodeState: { db: { tone: 'ok', badge: 'healthy' }, cache: { tone: 'ok', badge: 'healthy' } },
            inspect: [{ label: 'Healthcheck command and output', content: lines('$ redis-cli ping', 'PONG') }],
          },
          {
            title: 'Now api starts',
            caption: 'Both dependencies are healthy, so the `service_healthy` conditions are met. Compose creates and starts the `api` container from the image it built earlier. Port 8080 on the host now forwards to port 3000 inside it.',
            show: ['api'],
            focus: ['engine', 'api'],
            nodeState: {
              db: { tone: 'ok', badge: 'healthy' },
              cache: { tone: 'ok', badge: 'healthy' },
              api: { tone: 'busy', badge: 'starting' },
            },
            inspect: [{ label: 'docker compose logs api', content: lines('api-1  | notes-api listening on 0.0.0.0:3000') }],
          },
          {
            title: 'api finds db by name',
            caption: 'The API connects to host `db`. Docker’s built-in DNS server on the network answers with the `db` container’s IP address. No IP address appears anywhere in the Compose file.',
            show: ['a-d', 'a-r'],
            focus: ['api', 'db'],
            activeEdges: ['a-d'],
            nodeState: { api: { tone: 'ok', badge: 'running' } },
            packets: [{ path: ['api', 'db'], label: 'connect db:5432', tone: 'data' }],
            inspect: [
              {
                label: 'Name lookup inside api',
                content: lines(
                  '$ docker compose exec api getent hosts db',
                  '172.18.0.2      db',
                  '$ docker compose exec api getent hosts cache',
                  '172.18.0.3      cache',
                ),
              },
            ],
          },
          {
            title: 'The app is up',
            caption: 'Three containers, one network and one volume, created in dependency order from one file. Running `docker compose up -d` again changes nothing unless the file or an image changed. Then Compose recreates only the affected containers.',
            focus: ['api', 'db', 'cache', 'vol'],
            activeEdges: ['a-d', 'a-r', 'd-v'],
            nodeState: {
              db: { tone: 'ok', badge: 'healthy' },
              cache: { tone: 'ok', badge: 'healthy' },
              api: { tone: 'ok', badge: 'running' },
            },
            inspect: [
              {
                label: 'docker compose ps (trimmed)',
                content: lines(
                  'NAME            SERVICE   STATUS',
                  'notes-api-1     api       Up 8 seconds',
                  'notes-cache-1   cache     Up 20 seconds (healthy)',
                  'notes-db-1      db        Up 20 seconds (healthy)',
                ),
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice the names. Compose builds them from the project name: the network is `notes_default`, the volume `notes_pgdata`, and the containers `notes-db-1`, `notes-cache-1` and `notes-api-1`. The `-1` is a replica number, because a service can run several identical containers.',
    },
    { kind: 'heading', text: 'Started is not the same as ready' },
    {
      kind: 'text',
      text: 'Why all the healthcheck lines? The short form of `depends_on` is just a list: `depends_on: [db]`. It only makes Compose **start** `db` before `api`. Compose does not wait until the database is ready, only until its container is running. A database container can be running for several seconds before it accepts connections. Watch what happens in that gap.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Short depends_on: a race at startup',
        width: 800,
        height: 300,
        nodes: [composeSmall, apiRace, dbRace],
        edges: [
          { id: 'c-a', from: 'compose', to: 'api' },
          { id: 'c-d', from: 'compose', to: 'db' },
          { id: 'a-d', from: 'api', to: 'db' },
        ],
        steps: [
          {
            title: 'The file only says "start db first"',
            caption: 'This version of the file uses the short `depends_on` form and has no healthcheck. The promise is only about start order.',
            focus: ['compose'],
            inspect: [{ label: 'compose.yaml (excerpt)', language: 'yaml', content: lines('services:', '  api:', '    build: .', '    depends_on:', '      - db', '  db:', '    image: postgres:17') }],
          },
          {
            title: 'Compose starts db',
            caption: 'The `db` container starts. Inside, the Postgres entrypoint script begins setting up an empty data directory. It is not accepting connections from other containers yet.',
            focus: ['compose', 'db'],
            activeEdges: ['c-d'],
            nodeState: { db: { tone: 'busy', badge: 'initializing', note: 'creating the database' } },
            packets: [{ path: ['compose', 'db'], label: 'start' }],
          },
          {
            title: 'Compose starts api right away',
            caption: 'The `db` container is running, which is all the short form asks for. So Compose starts `api` a moment later.',
            focus: ['compose', 'api'],
            activeEdges: ['c-a'],
            nodeState: { db: { tone: 'busy', badge: 'initializing', note: 'creating the database' }, api: { tone: 'busy', badge: 'starting' } },
            packets: [{ path: ['compose', 'api'], label: 'start' }],
          },
          {
            title: 'The first connection is refused',
            caption: 'The API tries `db:5432`. DNS works, so it reaches the right container, but nothing is listening on that port yet. The connection is refused.',
            focus: ['api', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'busy', badge: 'initializing', note: 'creating the database' }, api: { tone: 'error', badge: 'refused' } },
            packets: [{ path: ['api', 'db'], label: 'connect', tone: 'error' }],
            inspect: [{ label: 'docker compose logs api', content: lines('api-1  | Error: connect ECONNREFUSED 172.18.0.2:5432') }],
          },
          {
            title: 'The API has exited',
            caption: 'The process crashed at startup, so the container stopped. Without a restart policy it stays stopped.',
            focus: ['api'],
            nodeState: { db: { tone: 'busy', badge: 'initializing' }, api: { tone: 'error', badge: 'exited (1)', note: 'not serving' } },
            inspect: [{ label: 'docker compose ps -a (trimmed)', content: lines('NAME          STATUS', 'notes-api-1   Exited (1) 2 seconds ago', 'notes-db-1    Up 4 seconds') }],
          },
          {
            title: 'Postgres becomes ready, too late',
            caption: 'A few seconds later Postgres finishes and starts listening. Nobody is there to connect. A `service_healthy` condition with a healthcheck closes this gap: Compose waits for `healthy`, not just for the container to start.',
            focus: ['db', 'api'],
            nodeState: { db: { tone: 'ok', badge: 'ready' }, api: { tone: 'error', badge: 'exited (1)' } },
            inspect: [{ label: 'docker compose logs db', content: 'db-1  | ... database system is ready to accept connections' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Healthchecks and depends_on conditions' },
    {
      kind: 'text',
      text: 'A healthcheck is a command Docker runs inside the container on a timer. Exit code 0 counts as a pass and 1 as a failure. The container starts in the `starting` state. One pass makes it `healthy`. After `retries` failures in a row it becomes `unhealthy`.\n\nThe `test` value is a list. If it starts with `CMD`, Docker runs the program directly. If it starts with `CMD-SHELL`, Docker runs the rest as a string through the container’s shell, which you need for pipes or `||`. A plain string means the same as `CMD-SHELL`.',
    },
    {
      kind: 'table',
      caption: 'Healthcheck settings. The defaults come from the Dockerfile HEALTHCHECK instruction and apply when you leave a setting out.',
      columns: ['Setting', 'Meaning', 'Default'],
      rows: [
        ['`interval`', 'Time between checks.', '30s'],
        ['`timeout`', 'A check that runs longer than this counts as a failure.', '30s'],
        ['`retries`', 'Failures in a row before the container is `unhealthy`.', '3'],
        ['`start_period`', 'Start-up time during which failures do not count towards `retries`.', '0s'],
        ['`start_interval`', 'Time between checks during the start period. Needs Docker Engine 25.0 or later.', '5s'],
      ],
    },
    {
      kind: 'text',
      text: 'The long form of `depends_on` names a **condition** for each dependency:',
    },
    {
      kind: 'list',
      items: [
        '`service_started`: the dependency’s container has started. This is what the short form means.',
        '`service_healthy`: the dependency has passed its healthcheck. The dependency must define one.',
        '`service_completed_successfully`: the dependency ran to the end and exited with code 0. Use this for a one-off job, such as a database migration, that must finish before the app starts.',
      ],
    },
    {
      kind: 'text',
      text: 'If a dependency becomes `unhealthy` instead, Compose stops with an error such as `dependency failed to start: container notes-db-1 is unhealthy`, and does not start `api` at all. That is what you want: a clear failure at the cause, not a crash somewhere downstream.\n\nOne detail in the `db` check is deliberate. On its first start, the `postgres` image runs a temporary server that listens only on a local socket while it creates the database. The `-h 127.0.0.1` makes `pg_isready` connect over TCP, so the check only passes once the real server is listening.',
    },
    {
      kind: 'think',
      question: 'With `service_healthy` in place, does the API still need to retry its database connection?',
      answer: 'Yes. `depends_on` only affects the order in which Compose starts things. Later, the database can restart, run out of connections or be briefly unreachable, and Compose will not hold the API back. A well-behaved service retries with a delay and keeps serving what it can. Compose’s `restart: true` option on a dependency helps a little: when Compose itself restarts `db`, it restarts `api` too. Health gating removes the startup race; the retries handle everything after that.',
    },
    { kind: 'heading', text: 'Networking inside a project' },
    {
      kind: 'text',
      text: 'Compose creates one network per project, named `<project>_default`, and attaches every service to it. Each service is registered in Docker’s DNS under its service name. That is why the API can use `db` and `redis://cache:6379` as addresses.\n\nContainers on that network talk to each other on **container ports**: the API connects to `db:5432`, not to a host port. The `ports` key matters only for traffic from outside, such as Maya’s browser on `localhost:8080`. `db` and `cache` publish no ports at all. Nothing outside the project network can reach them, which is exactly right for a database.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Without a host IP, `"8080:3000"` listens on every network interface of the machine, and Docker’s docs warn that this can bypass host firewall rules. On a laptop or a shared server, write `"127.0.0.1:8080:3000"` to accept connections only from the machine itself.',
    },
    {
      kind: 'text',
      text: 'You can still declare your own networks under a top-level `networks:` key and list them per service. A common reason is separation: put a web proxy and the API on a `frontend` network, and the API and database on a `backend` network. The proxy then cannot reach the database at all. For a three-service app, the default network is enough.',
    },
    { kind: 'heading', text: 'Everyday commands' },
    {
      kind: 'text',
      text: 'Run these from the folder that holds `compose.yaml`. Most commands accept a service name to act on just one service.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The Compose commands you will use daily.',
      code: everyday,
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'down keeps data, down -v deletes it',
      text: '`docker compose down` removes the containers and the project network. Named volumes survive, so the next `up` finds the database exactly as it was. `docker compose down -v` also removes the named volumes declared in the file. For this app that means every note is gone. Use `-v` when you want a clean start, and never by habit.',
    },
    {
      kind: 'text',
      text: 'Other useful commands: `docker compose up -d --build` rebuilds images before starting, `docker compose restart api` restarts one service, `docker compose stop` stops containers without removing them, and `docker compose config` prints the final file after Compose has filled in defaults and variables. `config` is the quickest way to spot a typo or indentation mistake.',
    },
    { kind: 'heading', text: 'Project names' },
    {
      kind: 'text',
      text: 'Everything Compose creates carries the project name, and Compose uses it to find "its" containers later. By default the name is the folder’s name. You can set it in three ways: a top-level `name: notes` line in the file, the `-p` flag (`docker compose -p notes-review up -d`), or the `COMPOSE_PROJECT_NAME` environment variable.\n\nDifferent project names give fully separate copies of the app on one machine, with their own networks and volumes. Only published host ports can clash, so a second copy needs a different host port. Setting `name:` in the file is a good habit. It keeps names stable even if someone clones the repository into a folder with a different name.',
    },
    {
      kind: 'think',
      question: 'Maya changes `interval: 5s` to `interval: 10s` in the `db` healthcheck and runs `docker compose up -d` again. What happens to the notes she created yesterday?',
      answer: 'They are still there. Compose sees that the `db` service’s settings changed, so it stops and removes the old `db` container and creates a new one. The data does not live in the container, though. It lives in the `notes_pgdata` volume, which Compose mounts into the new container unchanged. The `cache` container is untouched because its settings did not change. Only `docker compose down -v`, or removing the volume yourself, would delete the notes.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where Compose stops',
      text: 'Compose runs an app on **one** Docker host. It is ideal for development, tests in CI and small single-server deployments. It does not spread containers across machines or move them when a machine fails. That is an orchestrator’s job, which the [Kubernetes course](lesson:kubernetes/why-kubernetes) covers. The ideas carry over: services, health checks, named storage and secrets all have Kubernetes equivalents.',
    },
  ],
  takeaways: [
    'A **Compose file** (`compose.yaml`) describes an app’s services, volumes, networks and secrets. `docker compose up -d` creates them all in dependency order.',
    'Modern Compose files follow the Compose Specification. They need no `version:` line, which is obsolete.',
    'Compose creates a `<project>_default` network, and every service is reachable by its **service name** on its container port. `ports` is only for traffic from outside.',
    'Short `depends_on` waits only until a container has started. Use `condition: service_healthy` with a **healthcheck** to wait until it is ready.',
    '`docker compose down` keeps named volumes. `down -v` deletes them, and the data with them.',
    'The **project name** (folder name, `name:`, `-p`) prefixes everything Compose creates and keeps separate copies apart.',
  ],
  explainIt:
    'Docker Compose lets me describe a multi-container app in one `compose.yaml`: each service with its image or build, ports, environment, volumes and secrets. `docker compose up -d` creates a project network, the named volumes and the containers in dependency order, and services find each other by name through Docker’s DNS. Plain `depends_on` only orders startup, so for the database I add a healthcheck such as `pg_isready` and use `condition: service_healthy`. Then the API starts only when Postgres actually accepts connections. `docker compose down` removes the containers and network but keeps the data volumes unless I pass `-v`.',
  references: [
    {
      title: 'How Compose works',
      url: 'https://docs.docker.com/compose/intro/compose-application-model/',
      source: 'Docker documentation',
      note: 'The application model: services, networks, volumes, configs, secrets, projects and default file names. Beginner.',
    },
    {
      title: 'Control startup and shutdown order in Compose',
      url: 'https://docs.docker.com/compose/how-tos/startup-order/',
      source: 'Docker documentation',
      note: 'The official guide to `depends_on` conditions and healthchecks, with a Postgres example.',
    },
    {
      title: 'Networking in Compose',
      url: 'https://docs.docker.com/compose/how-tos/networking/',
      source: 'Docker documentation',
      note: 'The default project network, service-name DNS and host versus container ports.',
    },
    {
      title: 'Manage secrets securely in Docker Compose',
      url: 'https://docs.docker.com/compose/how-tos/use-secrets/',
      source: 'Docker documentation',
      note: 'How file-based secrets are mounted under `/run/secrets` and used with `_FILE` variables.',
    },
    {
      title: 'Compose file reference',
      url: 'https://docs.docker.com/reference/compose-file/',
      source: 'Docker documentation',
      note: 'Every key in the Compose Specification. Reference level.',
    },
  ],
});
