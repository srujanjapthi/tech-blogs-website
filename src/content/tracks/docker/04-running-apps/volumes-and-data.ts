import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const terminal: DiagramNode = {
  id: 'term',
  label: 'Maya’s terminal',
  sublabel: 'docker and psql',
  kind: 'user',
  x: 95,
  y: 180,
  w: 160,
  info: 'Where Maya types `docker` commands, and SQL through `psql`, the PostgreSQL command-line client that ships in the image.',
};

/* ---------- Diagram 1: no named volume ---------- */

const tPg: DiagramNode = {
  id: 'pg',
  label: 'pg-test',
  sublabel: 'postgres:17',
  kind: 'database',
  x: 360,
  y: 110,
  w: 150,
  hidden: true,
  info: 'A throwaway PostgreSQL 17 container, started with `--rm` so Docker removes it as soon as it stops.',
};

const tLayer: DiagramNode = {
  id: 'layer',
  label: 'Writable layer',
  sublabel: 'this container only',
  kind: 'file',
  x: 360,
  y: 270,
  w: 180,
  hidden: true,
  info: 'The thin read-write layer on top of the image layers, from [Image layers and storage](lesson:image-layers-and-storage). Every file the container changes outside a mount lands here. It is deleted with the container.',
};

const tAnon: DiagramNode = {
  id: 'anon',
  label: 'Anonymous volume',
  sublabel: '3f9c1e0b7a5d…',
  kind: 'storage',
  x: 630,
  y: 110,
  w: 190,
  hidden: true,
  info: 'A volume with a random 64-character name instead of one you chose. Docker created it because the `postgres` image declares `VOLUME /var/lib/postgresql/data`.',
};

/* ---------- Diagram 2: a named volume ---------- */

const nPg: DiagramNode = {
  id: 'pg',
  label: 'postgres',
  sublabel: 'postgres:17',
  kind: 'database',
  x: 360,
  y: 110,
  w: 150,
  hidden: true,
  info: 'The PostgreSQL container the notes app uses. Its data directory, `/var/lib/postgresql/data`, is the named volume.',
};

const nPg2: DiagramNode = {
  id: 'pg2',
  label: 'postgres',
  sublabel: 'new container',
  kind: 'database',
  x: 360,
  y: 110,
  w: 150,
  hidden: true,
  info: 'A brand-new container, with a fresh writable layer. It mounts the same named volume, so it finds the old data files.',
};

const nVol: DiagramNode = {
  id: 'vol',
  label: 'notes-pgdata',
  sublabel: 'named volume',
  kind: 'storage',
  x: 630,
  y: 110,
  w: 170,
  hidden: true,
  info: 'A **named volume**: storage that Docker manages and that has its own lifecycle. Containers come and go; the volume stays until you remove it yourself.',
};

const nDisk: DiagramNode = {
  id: 'disk',
  label: 'Host disk',
  sublabel: '/var/lib/docker/volumes',
  kind: 'storage',
  x: 630,
  y: 270,
  w: 210,
  hidden: true,
  info: 'With the default `local` driver, a volume is a directory on the Docker host’s own disk. Docker owns this directory: change it only through containers.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'In [Image layers and storage](lesson:image-layers-and-storage) you saw that every file a container writes goes into its own writable layer, and that this layer is deleted with the container. For `notes-api` that is fine: its code lives in the image, and it keeps no files of its own.\n\nFor Postgres it is a disaster. Containers are meant to be replaced. You remove the old one and start a new one to upgrade the image, change a setting or recover from a crash. If the database files live in the writable layer, every replacement starts with an empty database. The data needs a place that outlives any one container.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'A container is like a hotel room. Anything you leave in it is cleared out when you check out. A volume is a storage locker that you rent separately. You can check out, take a new room, and open the same locker.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Mount', meaning: 'Attaching storage at a path inside the container, such as `/var/lib/postgresql/data`. Reads and writes at that path skip the writable layer and go to the mounted storage.' },
        { term: 'Volume', meaning: 'Storage created and managed by Docker, kept in a Docker-owned directory on the host. It exists separately from any container.' },
        { term: 'Named volume', meaning: 'A volume with a name you chose, such as `notes-pgdata`, so you can attach it to the next container.' },
        { term: 'Anonymous volume', meaning: 'A volume with a random name. Docker creates one when an image declares a `VOLUME` and you mount nothing there.' },
        { term: 'Bind mount', meaning: 'A file or directory from the host, at a path you choose, made visible inside the container.' },
        { term: 'tmpfs mount', meaning: 'Storage that lives only in memory and disappears when the container stops.' },
      ],
    },
    { kind: 'heading', text: 'Watching data disappear' },
    {
      kind: 'text',
      text: 'Maya starts a quick test database with `--rm`, which tells Docker to remove the container when it stops. She does not mount anything. The `postgres` image adds one twist: its Dockerfile contains `VOLUME /var/lib/postgresql/data`. That instruction marks the data directory as a place that should be a volume. The password `devpass` in these examples is a throwaway value for local practice; [Configuration and Secrets](lesson:configuration-and-secrets) covers real secrets.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A test database with no named volume',
        width: 800,
        height: 340,
        nodes: [terminal, tPg, tLayer, tAnon],
        edges: [
          { id: 't-p', from: 'term', to: 'pg', hidden: true },
          { id: 'p-l', from: 'pg', to: 'layer', hidden: true },
          { id: 'p-a', from: 'pg', to: 'anon', hidden: true },
        ],
        groups: [{ id: 'host', label: 'Docker host', x: 240, y: 30, w: 545, h: 290 }],
        steps: [
          {
            title: 'Maya starts a test database',
            caption: 'Docker creates the container `pg-test` with its own writable layer on top of the `postgres:17` image layers. `--rm` means the container will be removed the moment it stops.',
            show: ['pg', 'layer', 't-p', 'p-l'],
            focus: ['term', 'pg', 'layer'],
            activeEdges: ['t-p', 'p-l'],
            inspect: [
              {
                label: 'Start it',
                content: '$ docker run -d --rm --name pg-test \\\n    -e POSTGRES_PASSWORD=devpass postgres:17',
              },
            ],
          },
          {
            title: 'Docker creates an anonymous volume',
            caption: 'The image declares a volume at `/var/lib/postgresql/data`, and Maya mounted nothing there. So Docker creates a volume with a random name and mounts it at that path.',
            show: ['anon', 'p-a'],
            focus: ['pg', 'anon'],
            activeEdges: ['p-a'],
            nodeState: { anon: { badge: 'random name' } },
            inspect: [
              {
                label: 'Declared in the image',
                content: "$ docker image inspect -f '{{json .Config.Volumes}}' postgres:17\n{\"/var/lib/postgresql/data\":{}}",
              },
              {
                label: 'The new volume (name trimmed)',
                content: '$ docker volume ls\nDRIVER    VOLUME NAME\nlocal     3f9c1e0b7a5d42c8e9f81b6a0d2c4e7f5a9b…',
              },
            ],
          },
          {
            title: 'Maya stores a note',
            caption: 'Maya opens `psql` inside the container, creates a table and inserts one row.',
            focus: ['term', 'pg'],
            activeEdges: ['t-p'],
            packets: [{ path: ['term', 'pg'], label: 'INSERT …' }],
            inspect: [
              {
                label: 'In psql',
                content: "$ docker exec -it pg-test psql -U postgres\npostgres=# CREATE TABLE notes (id serial, title text);\nCREATE TABLE\npostgres=# INSERT INTO notes (title) VALUES ('Buy milk');\nINSERT 0 1",
              },
            ],
          },
          {
            title: 'The data files land in the volume',
            caption: 'Postgres writes the new table and row to its data files under `/var/lib/postgresql/data`. That path is the anonymous volume, so these writes skip the writable layer.',
            focus: ['pg', 'anon'],
            activeEdges: ['p-a'],
            packets: [{ path: ['pg', 'anon'], label: 'data files', tone: 'data' }],
            nodeState: { anon: { tone: 'ok', badge: '1 row stored' } },
          },
          {
            title: 'Maya stops the container',
            caption: 'Because of `--rm`, stopping also removes the container. Its writable layer is deleted with it.',
            focus: ['pg', 'layer'],
            nodeState: { pg: { tone: 'error', badge: 'removed' }, layer: { tone: 'error', badge: 'deleted' } },
            inspect: [{ label: 'Stop it', content: '$ docker stop pg-test\npg-test' }],
          },
          {
            title: 'The anonymous volume goes too',
            caption: '`--rm` also removes the container’s anonymous volumes. The note is gone. Without `--rm` the volume would survive, but only under its random name, and nothing would attach it again.',
            hide: ['pg', 'layer', 't-p', 'p-l', 'p-a'],
            focus: ['anon'],
            nodeState: { anon: { tone: 'error', badge: 'deleted' } },
            inspect: [{ label: 'No volumes left', content: '$ docker volume ls\nDRIVER    VOLUME NAME' }],
          },
          {
            title: 'A fresh start, with nothing in it',
            caption: 'Maya runs the same command again. She gets a new container, a new writable layer and a new, empty anonymous volume. The table she created no longer exists.',
            show: ['pg', 'layer', 't-p', 'p-l', 'p-a'],
            focus: ['term', 'pg', 'anon'],
            activeEdges: ['t-p'],
            nodeState: { pg: { badge: 'new' }, anon: { tone: 'warn', badge: 'new, empty' } },
            packets: [{ path: ['term', 'pg'], label: 'SELECT …' }],
            inspect: [
              {
                label: 'In psql',
                content: 'postgres=# SELECT * FROM notes;\nERROR:  relation "notes" does not exist\nLINE 1: SELECT * FROM notes;\n                      ^',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Most images do not declare a `VOLUME`. Their data goes straight into the writable layer and disappears on `docker rm`. The `postgres` image adds one as a safety net, but an anonymous volume is still easy to lose and hard to find again. The fix is the same either way: give the data a name.',
    },
    { kind: 'heading', text: 'Named volumes' },
    {
      kind: 'text',
      text: 'A named volume is created once and attached to whichever container needs it. With the default driver, called `local`, Docker keeps it as a directory on the host’s disk. Docker’s documentation says volumes give the same raw file performance as the host filesystem. Watch the notes database survive a container being thrown away.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A named volume outlives its container',
        width: 800,
        height: 340,
        nodes: [terminal, nPg, nPg2, nVol, nDisk],
        edges: [
          { id: 't-p', from: 'term', to: 'pg', hidden: true },
          { id: 'p-v', from: 'pg', to: 'vol', hidden: true },
          { id: 't-p2', from: 'term', to: 'pg2', hidden: true },
          { id: 'p2-v', from: 'pg2', to: 'vol', hidden: true },
          { id: 'v-d', from: 'vol', to: 'disk', hidden: true },
        ],
        groups: [{ id: 'host', label: 'Docker host', x: 240, y: 30, w: 545, h: 290 }],
        steps: [
          {
            title: 'Maya creates a named volume',
            caption: 'Docker creates the volume `notes-pgdata`: an empty directory on the host, under Docker’s own data directory. No container uses it yet.',
            show: ['vol', 'disk', 'v-d'],
            focus: ['term', 'vol', 'disk'],
            activeEdges: ['v-d'],
            inspect: [{ label: 'Create it', content: '$ docker volume create notes-pgdata\nnotes-pgdata' }],
          },
          {
            title: 'Postgres starts with the volume mounted',
            caption: 'Maya mounts the volume at the data directory with `-v name:path`. The volume is empty, so the image’s startup script creates a new database in it. This first-run setup is when `POSTGRES_PASSWORD` is used.',
            show: ['pg', 't-p', 'p-v'],
            focus: ['term', 'pg', 'vol'],
            activeEdges: ['t-p', 'p-v'],
            nodeState: { pg: { tone: 'busy', badge: 'first run' } },
            inspect: [
              {
                label: 'Start it',
                content: '$ docker run -d --name postgres --network notes-net \\\n    -v notes-pgdata:/var/lib/postgresql/data \\\n    -e POSTGRES_PASSWORD=devpass postgres:17',
              },
              { label: 'From docker logs postgres', content: 'PostgreSQL init process complete; ready for start up.' },
            ],
          },
          {
            title: 'Notes are written to the volume',
            caption: '`notes-api` saves notes as usual. Postgres writes every change to its data files, which now live in `notes-pgdata`.',
            focus: ['pg', 'vol'],
            activeEdges: ['p-v'],
            packets: [{ path: ['pg', 'vol'], label: 'data files', tone: 'data' }],
            nodeState: { vol: { tone: 'ok', badge: '1 row stored' } },
          },
          {
            title: 'The container is removed',
            caption: 'Maya force-removes the container. Its writable layer is gone, but Docker never removes a named volume along with a container. `notes-pgdata` is still listed.',
            hide: ['pg', 't-p', 'p-v'],
            focus: ['vol'],
            nodeState: { vol: { tone: 'ok', badge: 'still here' } },
            inspect: [
              { label: 'Remove and check', content: '$ docker rm -f postgres\npostgres\n$ docker volume ls\nDRIVER    VOLUME NAME\nlocal     notes-pgdata' },
            ],
          },
          {
            title: 'Where the data lives',
            caption: '`docker volume inspect` shows the volume’s details. `Mountpoint` is the directory on the host that holds the files. On Docker Desktop this path is inside its Linux VM, not on your Mac or Windows disk.',
            focus: ['vol', 'disk'],
            activeEdges: ['v-d'],
            inspect: [
              {
                label: 'Inspect (indentation reduced)',
                content: '$ docker volume inspect notes-pgdata\n[\n  {\n    "CreatedAt": "2026-11-30T09:12:44Z",\n    "Driver": "local",\n    "Labels": {},\n    "Mountpoint": "/var/lib/docker/volumes/notes-pgdata/_data",\n    "Name": "notes-pgdata",\n    "Options": {},\n    "Scope": "local"\n  }\n]',
              },
            ],
          },
          {
            title: 'A new container mounts the same volume',
            caption: 'Maya starts a new container with the same `-v` flag, perhaps after pulling a `postgres:17` image with security fixes. The startup script sees an existing database and leaves it alone.',
            show: ['pg2', 't-p2', 'p2-v'],
            focus: ['term', 'pg2', 'vol'],
            activeEdges: ['t-p2', 'p2-v'],
            inspect: [
              {
                label: 'docker logs postgres (wrapped)',
                content: 'PostgreSQL Database directory appears to contain a database;\nSkipping initialization',
              },
            ],
          },
          {
            title: 'The data is still there',
            caption: 'The query returns the note saved before the old container was removed. The container was replaced; the data was not.',
            focus: ['term', 'pg2', 'vol'],
            activeEdges: ['t-p2'],
            packets: [{ path: ['term', 'pg2'], label: 'SELECT …' }],
            nodeState: { pg2: { tone: 'ok', badge: '1 row' } },
            inspect: [
              {
                label: 'In psql',
                content: 'postgres=# SELECT * FROM notes;\n id |  title\n----+----------\n  1 | Buy milk\n(1 row)',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A volume is not an upgrade path',
      text: 'Reusing a volume works across patch releases of the same major version, such as two `postgres:17` images. A new major version, such as PostgreSQL 18, cannot simply open a data directory written by 17. You need a dump and restore, or PostgreSQL’s `pg_upgrade` tool. The image’s documentation also notes that from version 18 the data directory path changed, to `/var/lib/postgresql/18/docker`.',
    },
    {
      kind: 'think',
      question: 'The `postgres` image already declares a `VOLUME`. Why should Maya still create a named volume?',
      answer: 'The anonymous volume only protects the data while the same container exists. A new container gets a new anonymous volume, so it starts empty. The old one stays behind under a random name, where it is easy to delete by accident with `--rm`, `docker rm -v` or `docker volume prune`.\n\nA named volume says on purpose "this data belongs to the notes database". Every new container can attach it by that name, and it shows up clearly in `docker volume ls`.',
    },
    { kind: 'heading', text: 'Three kinds of mounts' },
    {
      kind: 'text',
      text: 'Volumes are one of three common ways to put storage at a path inside a container. A **bind mount** shares a file or directory from the host, at a path you choose. A **tmpfs mount** gives the container a directory that lives only in memory.',
    },
    {
      kind: 'table',
      caption: 'Where the data lives decides what each mount is good for.',
      columns: ['Mount', 'Where the data lives', 'Survives container removal', 'Typical use'],
      rows: [
        ['Named volume', 'A Docker-managed directory on the host', 'Yes, until you remove the volume', 'Databases and any data the app must keep'],
        ['Bind mount', 'Any host path you choose', 'Yes, it is just a host directory', 'Source code during development, a config file'],
        ['tmpfs mount', 'Host memory only (Linux)', 'No, it is gone when the container stops', 'Scratch files, data that must never touch the disk'],
      ],
    },
    {
      kind: 'text',
      text: 'Bind mounts are handy while developing. Maya mounts her source folder into the container, and the app inside sees each edit at once, without a rebuild. Be careful with them, though. A bind mount gives the container write access to those host files by default, and a mount hides whatever the image had at that path. Add `readonly` when the container only needs to read.',
    },
    { kind: 'heading', text: '-v or --mount' },
    {
      kind: 'text',
      text: 'Docker has two flags for mounts. The short `-v` (or `--volume`) packs everything into one string with colons. The longer `--mount` uses named `key=value` fields, so it is easier to read and supports every option. Docker’s documentation recommends `--mount`.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The same three mounts, written both ways.',
      code: `# Named volume
docker run -d --name postgres \\
  -v notes-pgdata:/var/lib/postgresql/data \\
  -e POSTGRES_PASSWORD=devpass postgres:17
docker run -d --name postgres \\
  --mount type=volume,src=notes-pgdata,dst=/var/lib/postgresql/data \\
  -e POSTGRES_PASSWORD=devpass postgres:17

# Bind mount of the source folder, read-only
docker run -d --name notes-api -v "$(pwd)"/src:/app/src:ro \\
  registry.example.com/acme/notes-api:1.4.2
docker run -d --name notes-api \\
  --mount type=bind,src="$(pwd)"/src,dst=/app/src,readonly \\
  registry.example.com/acme/notes-api:1.4.2

# In-memory scratch space
docker run -d --name notes-api --tmpfs /tmp \\
  registry.example.com/acme/notes-api:1.4.2
docker run -d --name notes-api --mount type=tmpfs,dst=/tmp \\
  registry.example.com/acme/notes-api:1.4.2`,
    },
    {
      kind: 'text',
      text: 'With `-v`, the first field decides the mount type. A name such as `notes-pgdata` means a volume; an absolute path such as `/home/maya/notes/src` means a bind mount. One difference catches people out. If a bind mount’s host path does not exist, `-v` silently creates an empty directory there. `--mount` fails with an error instead, which is usually what you want when you mistype a path. For volumes, both flags create a missing named volume for you.',
    },
    { kind: 'heading', text: 'Managing volumes' },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Volume commands. `prune` removes only anonymous volumes that no container uses, unless you add `--all`.',
      code: `$ docker volume ls
DRIVER    VOLUME NAME
local     notes-pgdata

$ docker volume inspect notes-pgdata
$ docker volume rm notes-pgdata

$ docker volume prune
WARNING! This will remove anonymous local volumes not used by at least one container.
Are you sure you want to continue? [y/N] y
Deleted Volumes:
3f9c1e0b7a5d42c8e9f81b6a0d2c4e7f5a9b3c1d8e6f20a4b7c9d1e3f5a7b9c2

Total reclaimed space: 47.2MB`,
    },
    {
      kind: 'text',
      text: '`docker volume rm` refuses to remove a volume while a container, even a stopped one, still uses it. `docker rm -v` removes a container together with its anonymous volumes, but never a named one. Deleting named data always takes a deliberate command.',
    },
    { kind: 'heading', text: 'Backing up a volume' },
    {
      kind: 'text',
      text: 'A volume protects data from container removal. It does not protect it from a failed disk, a bad migration or a `DROP TABLE`. You still need backups.\n\nFor a database, use the database’s own dump tool. It produces a consistent copy while the database keeps running. Copying raw data files from a running database can capture them halfway through a write. For other volumes, a common trick is a short-lived container that mounts the volume and writes a tar archive to a bind-mounted folder.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Two backup methods. Run the second one only while Postgres is stopped, or use it for volumes that are not databases.',
      code: `# Logical backup: a SQL file made by pg_dump inside the running container
docker exec postgres pg_dump -U postgres postgres > notes-backup.sql

# Restore it into a database
docker exec -i postgres psql -U postgres postgres < notes-backup.sql

# File-level backup: archive the volume's contents into the current folder
docker run --rm \\
  --mount type=volume,src=notes-pgdata,dst=/data,readonly \\
  --mount type=bind,src="$(pwd)",dst=/backup \\
  ubuntu tar czf /backup/notes-pgdata.tar.gz -C /data .`,
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'In [Docker Compose](lesson:docker-compose) you declare volumes in the same file as the services, and `docker compose down` keeps them unless you add `-v`. On Kubernetes the same idea becomes [persistent volumes](lesson:kubernetes/persistent-volumes).',
    },
  ],
  takeaways: [
    'A container’s writable layer is deleted with the container. Anything that must survive belongs in a mount.',
    'A **named volume** is Docker-managed storage with its own lifecycle. New containers attach it by name and find the old data.',
    'An image `VOLUME` without a named volume gives you an **anonymous volume**: easy to lose, and not reused by the next container.',
    '**Bind mounts** share host paths (good for development); **tmpfs mounts** live in memory only.',
    'Prefer `--mount`: it is explicit, and it fails on a missing bind path instead of creating an empty directory.',
    'Volumes are not backups. Dump databases with their own tools, such as `pg_dump`.',
  ],
  explainIt:
    'A container’s writable layer disappears when the container is removed, so a database must keep its files somewhere else. I create a named volume, for example `notes-pgdata`, and mount it at Postgres’s data directory. When I replace the container, the new one mounts the same volume and finds the existing database. Bind mounts share host folders, which I use for source code in development, and tmpfs mounts keep scratch data in memory. A volume survives container removal but not disk failure or bad queries, so I still take backups with `pg_dump`.',
  references: [
    {
      title: 'Volumes',
      url: 'https://docs.docker.com/engine/storage/volumes/',
      source: 'Docker documentation',
      note: 'Official guide to volumes, the `--mount` options and backups.',
    },
    {
      title: 'Bind mounts',
      url: 'https://docs.docker.com/engine/storage/bind-mounts/',
      source: 'Docker documentation',
      note: 'How bind mounts work, including the `-v` vs `--mount` difference for missing paths.',
    },
    {
      title: 'tmpfs mounts',
      url: 'https://docs.docker.com/engine/storage/tmpfs/',
      source: 'Docker documentation',
      note: 'In-memory mounts, their options and limits.',
    },
    {
      title: 'docker volume prune',
      url: 'https://docs.docker.com/reference/cli/docker/volume/prune/',
      source: 'Docker CLI reference',
      note: 'Exactly which volumes `prune` removes, and the `--all` flag.',
    },
    {
      title: 'postgres Docker official image overview',
      url: 'https://hub.docker.com/_/postgres',
      source: 'Docker Hub',
      note: 'Where the image keeps its data, and how the data directory changed in version 18.',
    },
  ],
});
