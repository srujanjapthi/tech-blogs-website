import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Diagram 1: what `docker compose up -d` does
// ---------------------------------------------------------------------------

const kabir: DiagramNode = {
  id: 'kabir',
  label: 'Kabir',
  sublabel: 'terminal',
  kind: 'user',
  x: 75,
  y: 215,
  w: 110,
  info: 'Kabir, Maya’s new teammate, in a terminal inside the `notes/` folder. Git gave him `compose.yaml` and the API’s Dockerfile. The password file he made himself, because it never goes into Git.',
};

const composeCli: DiagramNode = {
  id: 'compose',
  label: 'Compose',
  sublabel: 'docker compose',
  kind: 'service',
  x: 240,
  y: 120,
  w: 150,
  info: 'Docker Compose, a plugin for the Docker CLI. It reads `compose.yaml`, works out what must exist and in which order, and sends the matching requests to the Docker Engine. It never runs a container itself.',
};

const engine: DiagramNode = {
  id: 'engine',
  label: 'Docker Engine',
  sublabel: 'dockerd',
  kind: 'server',
  x: 240,
  y: 310,
  w: 150,
  info: 'The Docker daemon. It gets the same API requests that `docker network create`, `docker volume create` and `docker run` would send, and does the actual work.',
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
  info: 'A named volume that Compose created from the `volumes:` section. Compose adds the project name in front, so `pgdata` becomes `notes_pgdata`. `docker compose down` leaves it alone unless you add `-v`.',
};

const upEdges: DiagramEdge[] = [
  { id: 'k-c', from: 'kabir', to: 'compose' },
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
      text: 'It’s Kabir’s first morning at Acme, and Maya wants the notes app running on his laptop before lunch. She scrolls up her shell history and sends him the commands: a network, a volume, two `docker run` lines for Postgres and Redis, a build, and a last `docker run` for the API. Plus a note: create the password file first, because it isn’t in Git.\n\nLunch comes and goes. One `--network` flag got lost when Kabir copied a long line, so the API couldn’t find the database. Then he had to ask what *wait until Postgres is ready* means in practice. None of Maya’s commands was wrong. The trouble is where they live: the recipe for running three containers is spread across one person’s shell history and memory.',
    },
    { kind: 'heading', text: 'Six commands and a wait' },
    {
      kind: 'text',
      text: 'Here’s what Maya sent. Every line uses something from the earlier lessons: a user-defined bridge network for [name-based DNS](lesson:container-networking), a [named volume](lesson:volumes-and-data) for the database and a [mounted secret file](lesson:configuration-and-secrets).',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Six commands, one wait that no command does, and an order that matters.',
      code: byHand,
    },
    {
      kind: 'text',
      text: 'Read it the way Kabir had to. The network and the volume must exist before the containers that use them. The API finds the database only because `DB_HOST=postgres` happens to match `--name postgres`. And the comment in the middle is a step only a person can do.\n\n**When the setup lives in someone’s shell history, every new laptop is a small adventure.**',
    },
    { kind: 'heading', text: 'Describe the app, don’t script it' },
    {
      kind: 'text',
      text: 'What Kabir needed was a description, not a sequence: these are the three parts, this is what each one needs, and this one waits for those two. That’s what **Docker Compose** gives you. You describe the whole app in one file, and one command creates everything in the right order.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'One sheet for the whole wedding',
      text: 'Think of a family planning a wedding. Instead of phoning the hall, the caterer and the decorator themselves, they hand a wedding planner one sheet: the hall for 300 guests on the 14th, lunch from the caterer, flowers on the stage.\n\nThe planner doesn’t cook or decorate. She calls the people who do, in the right order: the caterer starts only once the hall confirms it’s open. Every booking goes under the family’s name. When it’s over, the hall is cleared, but the photo album stays. And next year, a cousin’s wedding can reuse the same sheet.',
    },
    {
      kind: 'table',
      caption: 'The wedding sheet, mapped to Compose.',
      columns: ['At the wedding', 'In Docker Compose'],
      rows: [
        ['The planner’s sheet', '`compose.yaml`, the Compose file'],
        ['One booking: the hall, the caterer, the decorator', 'One service: `db`, `cache`, `api`'],
        ['The planner, who calls the people doing the work', 'Compose, which sends requests to the Docker Engine'],
        ['The caterer waits until the hall is open', '`depends_on` with `condition: service_healthy`'],
        ['The family’s name on every booking', 'The project name, `notes`, on every container, network and volume'],
        ['The hall is cleared, the photo album stays', '`docker compose down` removes containers but keeps named volumes'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Compose file', meaning: 'The YAML file that describes the app, named `compose.yaml` by default. YAML is a text format that uses indentation to show structure.' },
        { term: 'Service', meaning: 'One part of the app, such as `api` or `db`. Compose runs each service as one or more containers from the same image and settings.' },
        { term: 'Project', meaning: 'One running copy of a Compose app. Its name, by default the folder name, goes in front of every network, volume and container Compose creates.' },
        { term: 'Healthcheck', meaning: 'A command Docker runs inside a container at regular intervals. Its exit code marks the container as `healthy` or `unhealthy`.' },
      ],
    },
    { kind: 'heading', text: 'The whole app in one file' },
    {
      kind: 'text',
      text: 'Here’s Maya’s sheet. She saves it as `compose.yaml` in the project folder, next to the Dockerfile. The `secrets/db_password.txt` file from the previous lesson stays where it is, out of Git.\n\nShe also picks shorter names. In Compose, each **service name** is also the host name other containers use. So the database is now reached as `db` instead of `postgres`, and Redis as `cache` instead of `redis`.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'compose.yaml for the notes app. Comments start with #.',
      code: composeYaml,
    },
    {
      kind: 'text',
      text: 'The six commands are all in there, turned into a description. The file has three top-level sections. `services` lists the containers to run. `volumes` declares the named volumes they use. `secrets` declares sensitive files and where they come from. A fourth section, `networks`, is optional, and Maya leaves it out on purpose: Compose creates one default network for the project.\n\nNow find the line that replaces Maya’s comment: `condition: service_healthy`. The wait is part of the file now.',
    },
    {
      kind: 'table',
      caption: 'Each service key, and the docker run flag it replaces.',
      columns: ['Key', 'What it does', 'docker run equivalent'],
      rows: [
        ['`image`', 'Run this image, pulling it from a registry if it’s missing.', 'the image argument'],
        ['`build`', 'Build the image from this folder’s Dockerfile first. A service needs `image`, `build` or both.', '`docker build` before `docker run`'],
        ['`ports`', 'Publish a container port on the host, as `HOST:CONTAINER`. Without a host IP, it listens on all interfaces (`0.0.0.0`).', '`-p 8080:3000`'],
        ['`environment`', 'Set environment variables in the container.', '`-e KEY=value`'],
        ['`volumes`', 'Mount a named volume (`pgdata:/path`) or a host folder (`./src:/path`).', '`-v`'],
        ['`secrets`', 'Mount a declared secret read-only at `/run/secrets/<name>`.', 'a read-only bind mount of the file'],
        ['`depends_on`', 'Start other services first. The long form can wait until they’re healthy.', 'you, waiting by hand'],
        ['`healthcheck`', 'How Docker checks that the container is working.', '`--health-cmd` and related flags'],
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'No version line',
      text: 'Older tutorials start the file with `version: "3.8"` and call it `docker-compose.yml`. Today’s Compose follows the **Compose Specification**, where the top-level `version` key is obsolete: Compose ignores it and prints a warning. The preferred file name is `compose.yaml`. Compose still finds `compose.yml`, `docker-compose.yaml` and `docker-compose.yml`, but `compose.yaml` wins if several exist.',
    },
    {
      kind: 'text',
      text: 'One more look at the secret. Compose mounts `secrets/db_password.txt` into each service that lists it, as the file `/run/secrets/db_password`. The official `postgres` image reads `POSTGRES_PASSWORD_FILE` and loads the password from that file, and Acme’s API reads `DB_PASSWORD_FILE` the same way. The password never sits in an environment variable, so `docker inspect` and crash logs can’t leak it.\n\n**Six commands and a memory became one file that lives in Git.**',
    },
    { kind: 'heading', text: 'What docker compose up does' },
    {
      kind: 'text',
      text: 'The next morning, Kabir removes yesterday’s hand-made containers, pulls the new file and runs one command in the `notes/` folder. Every action below is an ordinary request to the Docker Engine, the same requests Maya’s six commands sent.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'docker compose up -d, step by step',
        width: 800,
        height: 420,
        nodes: [kabir, composeCli, engine, { ...cacheBox, hidden: true }, { ...dbBox, hidden: true }, { ...apiBox, hidden: true }, { ...volumeBox, hidden: true }],
        edges: upEdges,
        groups: [{ id: 'net', label: 'Network notes_default', x: 370, y: 30, w: 410, h: 270, hidden: true }],
        steps: [
          {
            title: 'Kabir runs one command',
            caption: 'Compose looks for `compose.yaml` in the current folder. `-d` means detached: start everything in the background and give the terminal back.',
            focus: ['kabir', 'compose'],
            activeEdges: ['k-c'],
            packets: [{ path: ['kabir', 'compose'], label: 'up -d' }],
            inspect: [{ label: 'Command', content: lines('$ cd ~/notes', '$ docker compose up -d') }],
          },
          {
            title: 'Compose reads the file and plans',
            caption: 'The **project name** comes from the folder: `notes`. Compose sorts the services by `depends_on`. `db` and `cache` depend on nothing, so they go first, and `api` waits until both are healthy. The `api` image doesn’t exist on Kabir’s laptop yet, so Compose builds it now, before creating anything.',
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
            packets: [
              { path: ['compose', 'engine'], label: 'create network' },
              { path: ['engine', 'compose'], label: 'created', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'docker network ls (trimmed)',
                content: lines('NETWORK ID     NAME            DRIVER    SCOPE', '3f1c2a9b7d4e   notes_default   bridge    local'),
              },
            ],
          },
          {
            title: 'Create the named volume',
            caption: 'The `volumes:` section declares `pgdata`, and Compose puts the project name in front. On a later run, Compose finds the volume already there and reuses it, data included.',
            show: ['vol'],
            focus: ['compose', 'engine', 'vol'],
            activeEdges: ['c-e'],
            packets: [
              { path: ['compose', 'engine'], label: 'create volume' },
              { path: ['engine', 'compose'], label: 'created', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'docker volume ls', content: lines('DRIVER    VOLUME NAME', 'local     notes_pgdata') }],
          },
          {
            title: 'Start db and cache together',
            caption: 'Neither depends on the other, so Compose creates and starts both at once. Each container joins `notes_default` under its service name. The secret file is mounted into `db` at `/run/secrets/db_password`.',
            show: ['db', 'cache', 'd-v'],
            focus: ['compose', 'engine', 'db', 'cache', 'vol'],
            activeEdges: ['c-e', 'd-v'],
            nodeState: {
              db: { tone: 'busy', badge: 'starting' },
              cache: { tone: 'busy', badge: 'starting' },
            },
            packets: [
              { path: ['compose', 'engine'], label: 'start db, cache' },
              { path: ['engine', 'compose'], label: 'started', tone: 'response', delay: 1 },
            ],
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
            caption: 'Every 5 seconds, Docker runs `pg_isready` inside the `db` container. Exit code 0 means healthy. On a first start this takes a few seconds, because Postgres first creates its database files.',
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
            caption: 'For Redis, the check is `redis-cli ping`. A running Redis answers `PONG`, and the command exits with 0.',
            focus: ['cache'],
            nodeState: { db: { tone: 'ok', badge: 'healthy' }, cache: { tone: 'ok', badge: 'healthy' } },
            inspect: [{ label: 'Healthcheck command and output', content: lines('$ redis-cli ping', 'PONG') }],
          },
          {
            title: 'Now api starts',
            caption: 'Both `service_healthy` conditions are met: the wait from Maya’s comment, now done by Compose. It creates and starts `api` from the image it built, with host port 8080 forwarded to port 3000 inside. Compose’s work is done, so it gives Kabir his terminal back.',
            show: ['api'],
            focus: ['kabir', 'compose', 'engine', 'api'],
            activeEdges: ['c-e', 'k-c'],
            packets: [
              { path: ['compose', 'engine'], label: 'start api' },
              { path: ['engine', 'compose'], label: 'started', tone: 'response', delay: 1 },
              { path: ['compose', 'kabir'], label: 'all started', tone: 'response', delay: 2 },
            ],
            nodeState: {
              db: { tone: 'ok', badge: 'healthy' },
              cache: { tone: 'ok', badge: 'healthy' },
              api: { tone: 'busy', badge: 'starting' },
            },
            inspect: [{ label: 'docker compose logs api', content: lines('api-1  | notes-api listening on 0.0.0.0:3000') }],
          },
          {
            title: 'api finds db and cache by name',
            caption: 'The API connects to the hosts `db` and `cache`. Docker’s built-in DNS server on the network answers with each container’s IP address. No IP address appears anywhere in the Compose file.',
            show: ['a-d', 'a-r'],
            focus: ['api', 'db', 'cache'],
            activeEdges: ['a-d', 'a-r'],
            nodeState: { api: { tone: 'ok', badge: 'running' } },
            packets: [
              { path: ['api', 'db'], label: 'connect db:5432', tone: 'data' },
              { path: ['api', 'cache'], label: 'cache:6379', tone: 'data' },
              { path: ['db', 'api'], label: 'connected', tone: 'response', delay: 1 },
              { path: ['cache', 'api'], label: 'connected', tone: 'response', delay: 1 },
            ],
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
            caption: 'Three containers, one network and one volume, created in dependency order from one file. Run `docker compose up -d` again and nothing changes, unless the file or an image changed. Then Compose recreates only the affected containers.',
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
      text: 'Look at the names. Compose builds every one from the project name, like the family name on each booking: the network is `notes_default`, the volume `notes_pgdata`, and the containers `notes-db-1`, `notes-cache-1` and `notes-api-1`. The `-1` is a replica number, because one service can run several identical containers.\n\n**Compose is the planner, not the worker. It reads the sheet and asks the Docker Engine to do each step, in order.**',
    },
    { kind: 'heading', text: 'Started is not the same as ready' },
    {
      kind: 'text',
      text: 'Remember the comment in the middle of Maya’s commands: *wait until Postgres is ready*. Why does that wait matter so much?\n\nThe short form of `depends_on` is just a list: `depends_on: [db]`. It makes Compose **start** `db` before `api`, and that’s all. Compose waits until the database container is running, not until the database is ready. A Postgres container can run for several seconds before it accepts a single connection. Watch what happens in that gap.',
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
            caption: 'This version of the file uses the short `depends_on` form and has no healthcheck. It promises a start order, nothing more.',
            focus: ['compose'],
            inspect: [{ label: 'compose.yaml (excerpt)', language: 'yaml', content: lines('services:', '  api:', '    build: .', '    depends_on:', '      - db', '  db:', '    image: postgres:17') }],
          },
          {
            title: 'Compose starts db',
            caption: 'The `db` container starts. Inside, the Postgres entrypoint script begins setting up an empty data directory. It doesn’t accept connections from other containers yet.',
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
            packets: [
              { path: ['api', 'db'], label: 'connect' },
              { path: ['db', 'api'], label: 'refused', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'docker compose logs api', content: lines('api-1  | Error: connect ECONNREFUSED 172.18.0.2:5432') }],
          },
          {
            title: 'The API has exited',
            caption: 'The process crashed at startup, so the container stopped. Without a restart policy, it stays stopped.',
            focus: ['api'],
            nodeState: { db: { tone: 'busy', badge: 'initializing' }, api: { tone: 'error', badge: 'exited (1)', note: 'not serving' } },
            inspect: [{ label: 'docker compose ps -a (trimmed)', content: lines('NAME          STATUS', 'notes-api-1   Exited (1) 2 seconds ago', 'notes-db-1    Up 4 seconds') }],
          },
          {
            title: 'Postgres becomes ready, too late',
            caption: 'A few seconds later, Postgres finishes and starts listening. Nobody is there to connect. A healthcheck plus `condition: service_healthy` closes this gap: Compose waits for `healthy`, not just for the container to start.',
            focus: ['db', 'api'],
            nodeState: { db: { tone: 'ok', badge: 'ready' }, api: { tone: 'error', badge: 'exited (1)' } },
            inspect: [{ label: 'docker compose logs db', content: 'db-1  | ... database system is ready to accept connections' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'In wedding terms, the caterer arrived at a hall that was still locked, and went home.\n\n**A running container isn’t a ready service. Wait for healthy, not for started.**',
    },
    { kind: 'heading', text: 'Healthchecks and depends_on conditions' },
    {
      kind: 'text',
      text: 'So how does Docker know a container is ready? You give it a test. A healthcheck is a command Docker runs inside the container on a timer. Exit code 0 counts as a pass and 1 as a failure. The container starts in the `starting` state. One pass makes it `healthy`. After `retries` failures in a row, it becomes `unhealthy`.\n\nThe `test` value is a list. If it starts with `CMD`, Docker runs the program directly. If it starts with `CMD-SHELL`, Docker runs the rest as one string through the container’s shell, which you need for pipes or `||`. A plain string means the same as `CMD-SHELL`.',
    },
    {
      kind: 'table',
      caption: 'Healthcheck settings. The defaults come from the Dockerfile HEALTHCHECK instruction and apply when you leave a setting out.',
      columns: ['Setting', 'Meaning', 'Default'],
      rows: [
        ['`interval`', 'Time between checks.', '30s'],
        ['`timeout`', 'A check that runs longer than this counts as a failure.', '30s'],
        ['`retries`', 'Failures in a row before the container is `unhealthy`.', '3'],
        ['`start_period`', 'Start-up time during which failures don’t count towards `retries`.', '0s'],
        ['`start_interval`', 'Time between checks during the start period. Needs Docker Engine 25.0 or later.', '5s'],
      ],
    },
    {
      kind: 'text',
      text: 'With a healthcheck in place, the long form of `depends_on` names a **condition** for each dependency:',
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
      text: 'What if a dependency turns `unhealthy` instead? Compose stops with an error such as `dependency failed to start: container notes-db-1 is unhealthy`, and doesn’t start `api` at all. That’s what you want: a clear failure at the cause, not a crash somewhere downstream.\n\nOne detail in the `db` check is deliberate. On its first start, the `postgres` image runs a temporary server that listens only on a local socket while it creates the database. `-h 127.0.0.1` makes `pg_isready` connect over TCP instead, so the check passes only once the real server is listening.',
    },
    {
      kind: 'think',
      question: 'With `service_healthy` in place, does the API still need to retry its database connection?',
      answer: 'Yes. `depends_on` only affects the order in which Compose starts things. Later, the database can restart, run out of connections or be briefly unreachable, and Compose won’t hold the API back. A well-behaved service retries with a delay and keeps serving what it can. Compose’s `restart: true` option on a dependency helps a little: when Compose itself restarts `db`, it restarts `api` too. Health gating removes the startup race; retries handle everything after that.',
    },
    { kind: 'heading', text: 'Networking inside a project' },
    {
      kind: 'text',
      text: 'Compose creates one network per project, named `<project>_default`, and attaches every service to it. Each service is registered in Docker’s DNS under its service name. That’s why the API can use `db` and `redis://cache:6379` as addresses.\n\nInside that network, containers talk on **container ports**: the API connects to `db:5432`, not to a host port. The `ports` key matters only for traffic from outside, such as Kabir’s browser on `localhost:8080`. `db` and `cache` publish no ports at all, so nothing outside the project network can reach them. That’s exactly right for a database.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Without a host IP, `"8080:3000"` listens on every network interface of the machine, and Docker’s docs warn that this can bypass host firewall rules. On a laptop or a shared server, write `"127.0.0.1:8080:3000"` to accept connections only from the machine itself.',
    },
    {
      kind: 'text',
      text: 'You can still declare your own networks under a top-level `networks:` key and list them per service. The usual reason is separation: put a web proxy and the API on a `frontend` network, and the API and database on a `backend` network. The proxy then can’t reach the database at all. For a three-service app, the default network is enough.\n\n**Inside the project, services call each other by name. `ports` is only the front door for the outside world.**',
    },
    { kind: 'heading', text: 'Everyday commands' },
    {
      kind: 'text',
      text: 'Run these from the folder that holds `compose.yaml`. Most of them take a service name, so you can act on just one service.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The Compose commands you’ll use every day.',
      code: everyday,
    },
    {
      kind: 'text',
      text: '`ps` shows a lot at a glance: `db` and `cache` report their health in the status, and only `api` has a host port. `logs` and `exec` take a service name, not a container ID. And `down` comes in two strengths.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'down keeps data, down -v deletes it',
      text: '`docker compose down` removes the containers and the project network. Named volumes survive, so the next `up` finds the database exactly as it was: the hall is cleared, the photo album stays. `docker compose down -v` also removes the named volumes declared in the file. For this app, that means every note is gone. Use `-v` when you want a clean start, never out of habit.',
    },
    {
      kind: 'text',
      text: 'A few more you’ll reach for: `docker compose up -d --build` rebuilds images before starting, `docker compose restart api` restarts one service, `docker compose stop` stops containers without removing them, and `docker compose config` prints the final file after Compose has filled in defaults and variables. `config` is the quickest way to spot a typo or an indentation mistake.',
    },
    { kind: 'heading', text: 'Project names' },
    {
      kind: 'text',
      text: 'Everything Compose creates carries the project name, and Compose uses that name to find "its" containers later. By default, it’s the folder’s name. You can set it three ways: a top-level `name: notes` line in the file, the `-p` flag (`docker compose -p notes-review up -d`), or the `COMPOSE_PROJECT_NAME` environment variable.\n\nDifferent project names give fully separate copies of the app on one machine, each with its own network and volumes. Only published host ports can clash, so a second copy needs a different host port. Setting `name:` in the file is a good habit. Names then stay the same even if someone clones the repository into a folder with a different name.',
    },
    {
      kind: 'think',
      question: 'Maya changes `interval: 5s` to `interval: 10s` in the `db` healthcheck and runs `docker compose up -d` again. What happens to the notes she created yesterday?',
      answer: 'They’re still there. Compose sees that the `db` service’s settings changed, so it stops and removes the old `db` container and creates a new one. But the data doesn’t live in the container. It lives in the `notes_pgdata` volume, which Compose mounts into the new container unchanged. The `cache` container isn’t touched, because its settings didn’t change. Only `docker compose down -v`, or removing the volume yourself, would delete the notes.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where Compose stops',
      text: 'Compose runs an app on **one** Docker host. It’s ideal for development, tests in CI and small single-server deployments. It doesn’t spread containers across machines or move them when a machine fails. That’s an orchestrator’s job, which the [Kubernetes course](lesson:kubernetes/why-kubernetes) covers. The ideas carry over: services, health checks, named storage and secrets all have Kubernetes equivalents.',
    },
  ],
  takeaways: [
    'A **Compose file** (`compose.yaml`) describes an app’s services, volumes, networks and secrets. `docker compose up -d` creates them all in dependency order.',
    'Compose is the planner, not the worker: it turns the file into ordinary requests to the Docker Engine.',
    'Modern Compose files follow the Compose Specification and need no `version:` line, which is obsolete.',
    'Every service is reachable by its **service name** on its container port inside the `<project>_default` network. `ports` is only for traffic from outside.',
    'Short `depends_on` waits only until a container has started. Use `condition: service_healthy` with a **healthcheck** to wait until it’s ready.',
    '`docker compose down` keeps named volumes. `down -v` deletes them, and the data with them. The **project name** (folder name, `name:`, `-p`) goes in front of everything Compose creates.',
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
