import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Diagram 1: pulling an image from Docker Hub                          */
/* ------------------------------------------------------------------ */

const term: DiagramNode = {
  id: 'term',
  label: 'Terminal',
  sublabel: 'docker pull',
  kind: 'user',
  x: 110,
  y: 150,
  w: 150,
  info: 'Where you type `docker` commands. The command itself does little: it passes your request to Docker running on your machine.',
};

const docker: DiagramNode = {
  id: 'docker',
  label: 'Docker',
  sublabel: 'on your machine',
  kind: 'server',
  x: 370,
  y: 150,
  w: 170,
  info: 'Docker’s background program, which downloads images and runs containers. [Docker Architecture](lesson:docker-architecture) looks at its parts.',
};

const store: DiagramNode = {
  id: 'store',
  label: 'Local images',
  sublabel: 'on your disk',
  kind: 'storage',
  x: 370,
  y: 265,
  w: 170,
  info: 'The images already on your machine. Docker always looks here first and downloads only what’s missing.',
};

const hub: DiagramNode = {
  id: 'hub',
  label: 'Docker Hub',
  sublabel: 'registry, docker.io',
  kind: 'cdn',
  x: 670,
  y: 150,
  w: 170,
  info: 'Docker’s public **registry**: a server that stores images so anyone can download them. Docker uses it whenever an image name doesn’t name another registry.',
};

/* ------------------------------------------------------------------ */
/* Diagram 2: one image, three containers                               */
/* ------------------------------------------------------------------ */

const layer = (id: string, label: string, sublabel: string, y: number, info: string): DiagramNode => ({
  id,
  label,
  sublabel,
  kind: 'file',
  x: 400,
  y,
  w: 220,
  h: 48,
  info,
});

const web = (id: string, name: string, x: number, hidden = false): DiagramNode => ({
  id,
  label: name,
  sublabel: '+ writable layer',
  kind: 'container',
  x,
  y: 345,
  w: 170,
  hidden,
  info: `The ${name} container: the image’s read-only layers, plus one writable layer that belongs only to ${name}, plus the running nginx process.`,
});

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Neha joins Maya’s team on Monday. Maya sends her one line to get started: “Pull the notes-api image and run a container from it.” Neha does, and it works. Then she asks the question almost everyone asks in their first week: “Wait. What’s the difference between an image and a container?”\n\nThey’re the two words you’ll use most with Docker, and mixing them up causes real surprises: fixes that vanish, and files that disappear. By the end of this lesson you’ll know exactly what each one is, where images come from, and what happens to a file a container writes.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A cookie cutter and its cookies',
      text: 'Think of a cookie cutter. It has one fixed shape, and nobody changes it while baking. Press it into the dough and you get a cookie. Press it ten times and you get ten cookies, all the same shape. Ice one cookie, and the other nine stay plain. Eat the iced one, and the icing is gone, but the cutter is exactly as it was. Want a star instead of a circle? You need a new cutter.\n\nThe image is the cutter. Each container is a cookie.',
    },
    {
      kind: 'table',
      caption: 'The cutter and the cookies, next to Docker.',
      columns: ['In the kitchen', 'In Docker'],
      rows: [
        ['The cutter, with its one fixed shape', 'An **image**: read-only files plus settings'],
        ['Pressing the cutter into dough', '`docker run`, which creates a **container**'],
        ['Ten cookies from one cutter', 'Many containers from one image'],
        ['Icing on one cookie', 'File changes in that one container'],
        ['Eating the cookie: the icing goes, the cutter stays', 'Removing a container: its changes go, the image stays'],
        ['A new shape needs a new cutter', 'Any change to the app needs a new image'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Image', meaning: 'A read-only template for a container: the files an app needs plus settings such as the command to run.' },
        { term: 'Layer', meaning: 'One set of file changes inside an image: files added, changed or removed. An image is a stack of layers.' },
        { term: 'Container', meaning: 'A running instance of an image. It’s the image’s files plus a writable layer of its own, with a process running inside.' },
        { term: 'Writable layer', meaning: 'A thin layer on top of the image, empty at first, where all of one container’s file changes go.' },
        { term: 'Registry', meaning: 'A server that stores images so other machines can download them. Docker Hub is the default one.' },
      ],
    },
    { kind: 'heading', text: 'An image: the cutter' },
    {
      kind: 'text',
      text: 'An image holds everything a container needs to start: a set of files, called the **filesystem**, and a few settings. For notes-api, the files are Debian’s system libraries, Node.js 22, the npm packages and the app code. The settings include the command to run, `node server.js`, and the working folder.\n\nAn image has no kernel, as you saw in the [last lesson](lesson:containers-vs-virtual-machines). And an image is **read-only**: once it’s built, it never changes. To change anything, even one line of code, you build a new image. New shape, new cutter.',
    },
    {
      kind: 'text',
      text: 'Inside, an image is a stack of **layers**, and each layer records one set of file changes. For notes-api, a base layer holds Debian’s files, the next adds Node.js, the next the npm packages, and the top one the app code. Stacked together, they look like one complete filesystem.\n\nLayers are shared. Two images built on the same base store that base layer only once, and download it only once. [Image Layers and Storage](lesson:image-layers-and-storage) shows how the stacking works on disk.\n\n**An image is a frozen stack of files, plus a note that says what to run.**',
    },
    { kind: 'heading', text: 'Where images come from: registries' },
    {
      kind: 'text',
      text: 'You can build images yourself, and [Writing a Dockerfile](lesson:writing-a-dockerfile) shows how. But most images start from a ready-made one that you download from a **registry**. **Docker Hub** is Docker’s public registry and the default. It hosts official images for common software, such as Node.js, PostgreSQL, Redis and nginx. (nginx is a popular web server: a program that serves web pages over HTTP.)\n\nA registry is organized into **repositories**. A repository holds the versions of one image, such as `redis`. Each version has a **tag**, a short name such as `7` or `latest`. Downloading an image is called a **pull**.',
    },
    {
      kind: 'table',
      caption: 'How Docker reads an image name. Parts you leave out get the default values.',
      columns: ['Part', 'Example', 'Default if you leave it out'],
      rows: [
        ['Registry', '`docker.io` (Docker Hub), `registry.example.com`', '`docker.io`'],
        ['Namespace', '`library` (official images), `acme`', '`library` on Docker Hub'],
        ['Repository', '`redis`, `nginx`, `notes-api`', 'Required'],
        ['Tag', '`7`, `1.4.2`, `latest`', '`latest`'],
      ],
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Short names are expanded with the defaults. The last one is Acme’s own image in its private registry.',
      code: 'redis:7          ->  docker.io/library/redis:7\nnginx            ->  docker.io/library/nginx:latest\nregistry.example.com/acme/notes-api:1.4.2   (nothing to fill in)',
    },
    {
      kind: 'text',
      text: 'So when you type `redis:7`, Docker hears “Docker Hub, the official `redis` repository, tag `7`”. Acme’s image already names everything, so Docker has nothing to fill in.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '`latest` is just a name',
      text: '`latest` is the tag Docker uses when you don’t give one. It doesn’t mean “newest”. It points to whatever image the publisher last tagged `latest`, which can change at any time. For anything that matters, use a specific tag such as `redis:7`. [Tags and Registries](lesson:tags-and-registries) explains why even that can move, and how to pin an exact image.',
    },
    {
      kind: 'text',
      text: 'Now let’s watch Docker pull `redis:7` onto a machine that has never seen it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Pulling an image from Docker Hub',
        width: 800,
        height: 320,
        nodes: [term, docker, store, hub],
        edges: [
          { id: 't-d', from: 'term', to: 'docker' },
          { id: 'd-s', from: 'docker', to: 'store', both: true },
          { id: 'd-h', from: 'docker', to: 'hub', both: true },
        ],
        groups: [{ id: 'pc', label: 'Your computer', x: 20, y: 30, w: 480, h: 275 }],
        steps: [
          {
            title: 'You ask for an image by name',
            caption: 'You run `docker pull redis:7`. Docker fills in the missing parts of the name: registry `docker.io`, namespace `library`, repository `redis`, tag `7`.',
            focus: ['term', 'docker'],
            activeEdges: ['t-d'],
            packets: [{ path: ['term', 'docker'], label: 'pull redis:7' }],
            inspect: [
              {
                label: 'How Docker reads the name',
                content: 'you typed    redis:7\nfull name    docker.io/library/redis:7\n\nregistry     docker.io   (Docker Hub)\nnamespace    library     (official images)\nrepository   redis\ntag          7',
                language: 'text',
              },
            ],
          },
          {
            title: 'Docker checks the local images',
            caption: 'Docker looks at the images already on your disk first. This machine has never had `redis:7`, so it has to download it.',
            focus: ['docker', 'store'],
            activeEdges: ['d-s'],
            nodeState: { store: { tone: 'warn', badge: 'not found' } },
            packets: [
              { path: ['docker', 'store'], label: 'redis:7?' },
              { path: ['store', 'docker'], label: 'not found', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Docker asks for the image’s layer list',
            caption: 'Docker asks Docker Hub for the **manifest** of `redis:7`. A manifest is a small JSON file that lists the image’s layers. Registries share a standard HTTP API for this.',
            focus: ['docker', 'hub'],
            activeEdges: ['d-h'],
            packets: [{ path: ['docker', 'hub'], label: 'GET manifest' }],
            inspect: [
              {
                label: 'HTTP request (simplified)',
                content: 'GET /v2/library/redis/manifests/7 HTTP/1.1\nHost: registry-1.docker.io\nAccept: application/vnd.oci.image.index.v1+json',
              },
            ],
          },
          {
            title: 'The registry sends the list',
            caption: 'The registry returns the manifest. Each layer is named by a **digest**: a SHA-256 fingerprint of its contents. Simplified: Docker first picks the version built for your CPU type.',
            focus: ['docker', 'hub'],
            activeEdges: ['d-h'],
            packets: [{ path: ['hub', 'docker'], label: 'manifest', tone: 'response' }],
            inspect: [
              {
                label: 'Manifest (simplified)',
                content: '{\n  "layers": [\n    { "digest": "sha256:a2318d6c47ec…", "size": 28227259 },\n    { "digest": "sha256:5e2a5e6f4c32…", "size": 1103 },\n    { "digest": "sha256:9d4c8a1b7f03…", "size": 1265428 },\n    …\n  ]\n}',
              },
            ],
          },
          {
            title: 'The layers download',
            caption: 'Docker downloads each layer it doesn’t have and checks it against its digest. If a layer were already on disk, say from another image with the same base, Docker would print “Already exists” and skip it.',
            focus: ['docker', 'hub'],
            activeEdges: ['d-h'],
            nodeState: { docker: { tone: 'busy', badge: 'downloading' } },
            packets: [
              { path: ['docker', 'hub'], label: 'GET layers' },
              { path: ['hub', 'docker'], label: 'layers', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'docker pull output so far',
                content: '$ docker pull redis:7\n7: Pulling from library/redis\na2318d6c47ec: Pull complete\n5e2a5e6f4c32: Pull complete\n9d4c8a1b7f03: Pull complete\n…',
              },
            ],
          },
          {
            title: 'The image is stored',
            caption: 'Docker unpacks the layers onto your disk. The image is now local, so running it won’t download anything.',
            focus: ['docker', 'store'],
            activeEdges: ['d-s'],
            nodeState: { store: { tone: 'ok', badge: 'redis:7' } },
            packets: [{ path: ['docker', 'store'], label: 'store layers', tone: 'data' }],
            inspect: [
              {
                label: 'Local images (trimmed)',
                content: '$ docker images\nIMAGE     ID\nredis:7   3c1a8f9d2b7e',
              },
            ],
          },
          {
            title: 'The pull finishes',
            caption: 'Docker tells the terminal it’s done, and the CLI prints the image’s digest and full name. Nothing is running yet, though: an image on disk is just files. A cutter in the drawer, no cookies.',
            focus: ['term', 'docker', 'store'],
            activeEdges: ['t-d'],
            nodeState: { store: { tone: 'ok', badge: 'redis:7' } },
            packets: [{ path: ['docker', 'term'], label: 'Downloaded', tone: 'response' }],
            inspect: [
              {
                label: 'End of docker pull output',
                content: 'Digest: sha256:3f7c0b2d…\nStatus: Downloaded newer image for redis:7\ndocker.io/library/redis:7',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'A container: the image plus a writable layer' },
    {
      kind: 'text',
      text: 'When you run an image, Docker creates a **container**. It stacks the image’s read-only layers, adds one thin, empty **writable layer** on top, and starts the image’s command as a process. To the process, it all looks like one normal filesystem.\n\nAny file the process creates or changes goes into the writable layer, and the image underneath stays untouched. That’s the icing on one cookie.\n\nHere the cookies mislead in one way. Each cookie has its own dough, but containers don’t copy the image. They all read the same image files on disk, and each adds only its own thin writable layer. That’s why many containers can run from one image at once, and why each one starts so quickly.\n\nThe next diagram uses one more command: `docker exec` runs an extra command inside a container that’s already running.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One image, three containers',
        width: 800,
        height: 420,
        nodes: [
          layer('l3', 'Start-up scripts', 'docker-entrypoint.sh', 70, 'The top layers: small scripts that prepare nginx’s configuration before it starts. The command to run, `nginx -g "daemon off;"`, isn’t a file in a layer. It’s one of the settings stored with the image.'),
          layer('l2', 'nginx', 'the web server program', 130, 'The layer that installs the nginx program and its own libraries.'),
          layer('l1', 'Debian files', 'base: system libraries', 190, 'The base layer: the files of a minimal Debian system, such as the shell and the C library. No kernel.'),
          web('w1', 'web1', 150, true),
          web('w2', 'web2', 400, true),
          web('w3', 'web3', 650, true),
        ],
        edges: [
          { id: 'w1-l', from: 'w1', to: 'l1', dashed: true, hidden: true },
          { id: 'w2-l', from: 'w2', to: 'l1', dashed: true, hidden: true },
          { id: 'w3-l', from: 'w3', to: 'l1', dashed: true, hidden: true },
        ],
        groups: [{ id: 'img', label: 'Image nginx:latest (read-only)', x: 270, y: 20, w: 260, h: 215 }],
        steps: [
          {
            title: 'One image, a stack of layers',
            caption: 'The `nginx` image is a stack of read-only layers. Simplified: the real image has several more small layers. Nothing is running, and these files can’t be changed.',
            focus: ['l1', 'l2', 'l3'],
          },
          {
            title: 'Run it: the first container',
            caption: '`docker run` creates a container named `web1`. Docker adds an empty writable layer on top of the image’s layers, starts nginx inside, and prints the new container’s ID.',
            show: ['w1', 'w1-l'],
            focus: ['w1', 'l1', 'l2', 'l3'],
            activeEdges: ['w1-l'],
            nodeState: { w1: { tone: 'ok', badge: 'running' } },
            inspect: [
              {
                label: 'Terminal',
                content: '$ docker run -d --name web1 nginx\n0f5e8c2a9b1d7e4f3a6c8b0d2e9f1a7c5b3d8e0f6a2c4b9d1e7f3a5c8b0d2e9f',
              },
            ],
          },
          {
            title: 'Two more containers, no copies',
            caption: 'Run the same image twice more. Docker doesn’t copy the image: all three containers read the same layers on disk, and each gets its own empty writable layer. Each starts in about a second.',
            show: ['w2', 'w3', 'w2-l', 'w3-l'],
            focus: ['w1', 'w2', 'w3', 'l1'],
            activeEdges: ['w1-l', 'w2-l', 'w3-l'],
            nodeState: { w1: { tone: 'ok' }, w2: { tone: 'ok', badge: 'running' }, w3: { tone: 'ok', badge: 'running' } },
            inspect: [
              {
                label: 'Terminal',
                content: '$ docker run -d --name web2 nginx\n$ docker run -d --name web3 nginx\n$ docker ps --format "table {{.Names}}\\t{{.Image}}\\t{{.Status}}"\nNAMES     IMAGE     STATUS\nweb3      nginx     Up 3 seconds\nweb2      nginx     Up 5 seconds\nweb1      nginx     Up 2 minutes',
              },
            ],
          },
          {
            title: 'web1 writes a file',
            caption: 'A command inside `web1` creates a file. The image is read-only, so the new file lands in web1’s writable layer: icing on one cookie.',
            focus: ['w1'],
            nodeState: { w1: { tone: 'busy', badge: '1 new file', note: '/tmp/note.txt' } },
            inspect: [
              {
                label: 'Terminal',
                content: '$ docker exec web1 sh -c \'echo hello > /tmp/note.txt\'\n$ docker exec web1 cat /tmp/note.txt\nhello',
              },
            ],
          },
          {
            title: 'web2 doesn’t see it',
            caption: 'In web2, the file doesn’t exist. Each container’s writable layer is private, and the shared image didn’t change.',
            focus: ['w1', 'w2'],
            nodeState: { w1: { badge: '1 new file', note: '/tmp/note.txt' }, w2: { tone: 'warn', badge: 'no such file' } },
            inspect: [
              {
                label: 'Terminal',
                content: '$ docker exec web2 cat /tmp/note.txt\ncat: /tmp/note.txt: No such file or directory',
              },
            ],
          },
          {
            title: 'Remove web1',
            caption: 'Removing a container deletes its writable layer, and `note.txt` goes with it. The image is still there, unchanged. (`-f` kills the running container first.)',
            hide: ['w1', 'w1-l'],
            focus: ['w2', 'w3', 'l1', 'l2', 'l3'],
            inspect: [{ label: 'Terminal', content: '$ docker rm -f web1\nweb1' }],
          },
          {
            title: 'A new web1 starts clean',
            caption: 'A new container from the same image starts with an empty writable layer again, so the note is gone for good. Data worth keeping must live outside the writable layer, which [Volumes and Data](lesson:volumes-and-data) covers.',
            show: ['w1', 'w1-l'],
            focus: ['w1', 'l1'],
            activeEdges: ['w1-l'],
            nodeState: { w1: { tone: 'ok', badge: 'new, empty' } },
            inspect: [
              {
                label: 'Terminal',
                content: '$ docker run -d --name web1 nginx\n22729c0a8742a356da84c4f0f459813bf3c0dd8737cd33c801bfc96fe3140c47\n$ docker exec web1 cat /tmp/note.txt\ncat: /tmp/note.txt: No such file or directory',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Containers come and go. The image stays exactly as it was built.**',
    },
    {
      kind: 'table',
      caption: 'Image versus container at a glance.',
      columns: ['', 'Image', 'Container'],
      rows: [
        ['What it is', 'A read-only template: files plus settings', 'An instance of an image, with its own writable layer and a process'],
        ['Can it change?', 'Never. You build a new image instead', 'Yes. Its file changes go into its writable layer'],
        ['Created by', '`docker pull` or `docker build`', '`docker run`'],
        ['How many', 'One image per version of the app', 'Any number from the same image'],
        ['When removed', 'Its layers are deleted once no image or container uses them', 'Its writable layer, and everything written there, is deleted'],
        ['List them', '`docker images`', '`docker ps` (running) or `docker ps -a` (all)'],
      ],
    },
    {
      kind: 'think',
      question: 'Three containers run from the same notes-api image. Each one saves uploaded files to `/app/uploads`. Can one container see the files uploaded to another?',
      answer: 'No. Each container writes into its own writable layer, so each has its own private `/app/uploads`. A user who uploads through one container won’t find the file when the next request lands on another. And each container’s uploads disappear when that container is removed. Shared, lasting data belongs outside the containers: in a database, in object storage, or in a volume ([Volumes and Data](lesson:volumes-and-data)).',
    },
    {
      kind: 'think',
      question: 'A teammate says: “I fixed the bug inside the running container, so the image is fixed now.” Is that right?',
      answer: 'No. The change went into that one container’s writable layer. The image is read-only and didn’t change, so every new container from it still has the bug. When this container is removed, the fix disappears too. Trimming one cookie with a knife doesn’t reshape the cutter. The fix belongs in the code, followed by building a new image.',
    },
  ],
  takeaways: [
    'An **image** is the cutter: a read-only stack of **layers** of files, plus settings such as the command to run. It never changes after it’s built.',
    'A **container** is a cookie: the image’s layers, plus its own **writable layer**, plus a running process.',
    'Many containers can run from one image. They share its layers, and each writes only to its own writable layer.',
    'Removing a container deletes its writable layer and everything written there. The image is untouched.',
    'Images live in a **registry**, such as Docker Hub, organized into repositories and named with **tags**. Downloading one is a **pull**.',
  ],
  explainIt:
    'An image is a read-only template for a container: the app’s files, made of stacked layers, plus settings such as the start command. A container is a running instance of an image, the way a cookie comes from a cutter. Docker adds a thin writable layer on top of the image’s layers and starts the process. Many containers can share one image, and each writes only to its own layer, which is deleted when the container is removed. Images live in registries like Docker Hub and are named repository:tag, such as redis:7.',
  references: [
    {
      title: 'What is a container?',
      url: 'https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/',
      source: 'Docker documentation',
      note: 'Docker’s beginner guide to images, layers, registries, repositories and tags.',
    },
    {
      title: 'docker image pull',
      url: 'https://docs.docker.com/reference/cli/docker/image/pull/',
      source: 'Docker CLI reference',
      note: 'The pull command, its default tag and registry, and example output.',
    },
    {
      title: 'Storage drivers',
      url: 'https://docs.docker.com/engine/storage/drivers/',
      source: 'Docker documentation',
      note: 'How read-only image layers and a container’s writable layer fit together. Intermediate.',
    },
    {
      title: 'OCI Image Format',
      url: 'https://github.com/opencontainers/image-spec',
      source: 'Open Container Initiative',
      note: 'The open standard that defines what an image is. Advanced; for later in the course.',
    },
  ],
});
