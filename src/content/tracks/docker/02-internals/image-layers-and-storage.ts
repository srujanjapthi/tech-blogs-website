import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const IMAGE = 'registry.example.com/acme/notes-api:1.4.2';

/* ---------- Diagram 1: layers shared between images and containers ---------- */

const img142: DiagramNode = {
  id: 'img142',
  label: 'notes-api:1.4.2',
  sublabel: 'manifest',
  kind: 'file',
  x: 100,
  y: 140,
  w: 170,
  info: 'The image `notes-api:1.4.2`. Its manifest is a small JSON file that lists the image’s layers, bottom to top, by digest. The layers themselves are stored separately.',
};

const img143: DiagramNode = {
  id: 'img143',
  label: 'notes-api:1.4.3',
  sublabel: 'manifest',
  kind: 'file',
  x: 705,
  y: 46,
  w: 170,
  hidden: true,
  info: 'The next release. Only the application code changed, so its manifest lists the same lower layers as 1.4.2 and one new top layer.',
};

const contA: DiagramNode = {
  id: 'ca',
  label: 'Container A',
  sublabel: 'writable layer',
  kind: 'container',
  x: 250,
  y: 46,
  w: 140,
  hidden: true,
  info: 'A container started from 1.4.2. It owns only a thin writable layer. Everything below it is shared, read-only image data.',
};

const contB: DiagramNode = {
  id: 'cb',
  label: 'Container B',
  sublabel: 'writable layer',
  kind: 'container',
  x: 420,
  y: 46,
  w: 140,
  hidden: true,
  info: 'A second container from the same image. It reads the very same layer files as container A, and has its own separate writable layer.',
};

const layApp142: DiagramNode = {
  id: 'l5a',
  label: 'App code',
  sublabel: 'COPY . . (1.4.2)',
  kind: 'file',
  x: 330,
  y: 140,
  w: 160,
  info: 'The top image layer of 1.4.2: the files copied by `COPY . .`, about 84 kB of JavaScript.',
};

const layApp143: DiagramNode = {
  id: 'l5b',
  label: 'App code',
  sublabel: 'COPY . . (1.4.3)',
  kind: 'file',
  x: 560,
  y: 140,
  w: 160,
  hidden: true,
  info: 'The top layer of 1.4.3, with the new code. It is the only layer that 1.4.3 does not share with 1.4.2.',
};

const layDeps: DiagramNode = {
  id: 'l4',
  label: 'Dependencies',
  sublabel: 'RUN npm ci',
  kind: 'file',
  x: 445,
  y: 212,
  w: 390,
  info: 'The `node_modules` directory created by `npm ci`, about 21.6 MB. Both versions use the same dependencies, so they share this layer.',
};

const layPkg: DiagramNode = {
  id: 'l3',
  label: 'Package files',
  sublabel: 'COPY package*.json',
  kind: 'file',
  x: 445,
  y: 280,
  w: 390,
  info: 'Just `package.json` and `package-lock.json`. Copying them in their own step lets the build reuse the dependency layer when only code changes.',
};

const layBase: DiagramNode = {
  id: 'l1',
  label: 'Base image layers',
  sublabel: 'node:22-slim: Debian + Node.js',
  kind: 'file',
  x: 445,
  y: 348,
  w: 390,
  info: 'Several layers inherited from the public base image `node:22-slim`: the files of a minimal Debian system plus the Node.js runtime. This is most of the image’s size.',
};

/* ---------- Diagram 2: inside one container's filesystem ---------- */

const fsProc: DiagramNode = {
  id: 'proc',
  label: 'Processes inside',
  sublabel: 'node server.js, sh',
  kind: 'container',
  x: 105,
  y: 200,
  w: 180,
  info: 'The processes in the container: the notes API, plus a shell Maya opened with `docker exec`. They open, write and delete files with ordinary system calls, and none of them knows that its files come from several layers.',
};

const fsMerged: DiagramNode = {
  id: 'merged',
  label: 'merged',
  sublabel: 'the container’s /',
  kind: 'storage',
  x: 340,
  y: 200,
  w: 160,
  info: 'The **merged** directory: the single view OverlayFS builds from all the layers. It is mounted as the container’s root directory, `/`.',
};

const fsUpper: DiagramNode = {
  id: 'upper',
  label: 'upperdir',
  sublabel: 'writable layer',
  kind: 'file',
  x: 630,
  y: 90,
  w: 170,
  info: 'The **upperdir**: the container’s own writable layer, empty when the container is created. Every change lands here: new files, copied-up files and whiteouts.',
};

const fsLowApp: DiagramNode = {
  id: 'lapp',
  label: 'App layers',
  sublabel: 'code, node_modules',
  kind: 'file',
  x: 630,
  y: 230,
  w: 180,
  info: 'The image’s own layers (package files, dependencies, code). They are part of the **lowerdir** list and are never written to.',
};

const fsLowBase: DiagramNode = {
  id: 'lbase',
  label: 'Base layers',
  sublabel: 'node:22-slim',
  kind: 'file',
  x: 630,
  y: 330,
  w: 180,
  info: 'The layers from the base image, at the bottom of the lowerdir list. Every container from any image built on `node:22-slim` can share them.',
};

const dockerfile = `FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]`;

const historySession = `$ docker history --format "table {{.CreatedBy}}\\t{{.Size}}" \\
    ${IMAGE}
CREATED BY                                      SIZE
CMD ["node" "server.js"]                        0B
EXPOSE map[3000/tcp:{}]                         0B
COPY . . # buildkit                             84.2kB
RUN /bin/sh -c npm ci --omit=dev # buildkit     21.6MB
COPY package.json package-lock.json ./ # bui…   31.2kB`;

const inspectSession = `$ docker image inspect -f '{{range .RootFS.Layers}}{{println .}}{{end}}' \\
    ${IMAGE}
sha256:425d8021fbaf0c591f8b18ba15be532fc34e1d11c2a2f2868876095e2ef6e67e
sha256:ecc05329f21cbbccbb5173698d04d84f1d8ee1dc6b05694e75edd0893708d970
sha256:b2cb0047972ead77e49032d95d224afe03a77daa4e2577fb5111aee0ea01c478
sha256:5538c001b85b8600303151f9132b14bd8446ff4a7eb0000f4d5b4cc856410ba1
sha256:8b65bdd69126e626e55e1f4240ca1117cd7a139d82457a2d414fd7934d7b7691`;

const overlaySession = `# Run as root on any Linux machine
$ mkdir lower upper work merged
$ echo "from the image" > lower/config.txt
$ echo "old notes" > lower/notes.txt
$ mount -t overlay overlay \\
    -o lowerdir=lower,upperdir=upper,workdir=work merged
$ ls merged
config.txt  notes.txt

# Change one file and delete the other, through the merged view
$ echo "changed in the container" > merged/config.txt
$ rm merged/notes.txt
$ ls merged
config.txt

# The lower directory is untouched
$ cat lower/config.txt
from the image
$ ls lower
config.txt  notes.txt

# The upper directory holds a full copy and a whiteout
$ cat upper/config.txt
changed in the container
$ file upper/notes.txt
upper/notes.txt: character special (0/0)`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Maya keeps an eye on the disk of Acme’s small test server. The notes API image, `notes-api:1.4.2`, takes about 231 MB there. She starts one container from it, then a second. The free space barely moves. Shouldn’t two containers need two copies, 462 MB in all?\n\nThe next day she fixes a bug, builds version 1.4.3 on her laptop and pushes it to the registry. On the server she pulls it and braces for another 231 MB. About 84 kB comes down the wire, and the pull is done.\n\nNothing is broken. Two ideas are at work. First, an image is a stack of read-only **layers**, each named by a hash of its content, so identical layers are stored and downloaded once. Second, a **union filesystem** joins those layers into one view and gives each container a private writable layer on top. [Images and containers](lesson:images-and-containers) mentioned layers in passing. Let’s see exactly how they work.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Sheets on an overhead projector',
      text: 'Picture an old overhead projector in a classroom. The teacher stacks transparent sheets on it, and the wall shows one picture. Each sheet adds drawings on top of the sheets below, and nobody draws on the lower sheets. To hide something on a lower sheet, you stick an opaque label over that spot on your own sheet. To change a drawing, you trace the whole thing onto your sheet and change your copy.\n\nA container gets one blank sheet on top to draw on. When the container is removed, that sheet goes in the bin, and the stack underneath is exactly as it was.',
    },
    {
      kind: 'table',
      caption: 'The projector, part by part.',
      columns: ['On the projector', 'In Docker'],
      rows: [
        ['A printed transparent sheet', 'A read-only image layer'],
        ['Your blank sheet on top', 'The container’s writable layer'],
        ['The one picture on the wall', 'The merged view: the container’s `/`'],
        ['Tracing a drawing onto your sheet to change it', 'Copy-up: the whole file is copied into the writable layer first'],
        ['An opaque label over a spot', 'A whiteout, which hides a deleted file'],
      ],
    },
    {
      kind: 'text',
      text: 'One place where the picture breaks down: a real sheet can sit in only one stack. A layer is a set of files on disk, so any number of images and containers can use the same one at once. That sharing is the whole point, as you’re about to see.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Layer', meaning: 'A set of filesystem changes, packed as a tar archive: files added, files changed and files removed.' },
        { term: 'Digest', meaning: 'A name made from a hash of the content, such as `sha256:9e1af9e1665e…`. The same bytes always give the same digest.' },
        { term: 'Union filesystem', meaning: 'A filesystem that shows several directories stacked on top of each other as one directory.' },
        { term: 'OverlayFS', meaning: 'The union filesystem built into the Linux kernel. Docker uses it by default.' },
        { term: 'Copy-on-write', meaning: 'Sharing a file read-only until someone changes it, and only then making a private copy for the writer.' },
        { term: 'Whiteout', meaning: 'A special marker in an upper layer that hides a file from the layers below, which is how deletes are recorded.' },
      ],
    },
    { kind: 'heading', text: 'An image is a stack of layers' },
    {
      kind: 'text',
      text: 'Where do the sheets come from? From the steps that built the image. The OCI image spec defines a layer as a serialized "filesystem and filesystem changes like removed files". In practice, each layer is a tar archive. Layers are applied in order, bottom to top, to produce the full set of files the container sees.\n\nHere’s the Dockerfile for the notes API. You’ll write your own in [Writing a Dockerfile](lesson:writing-a-dockerfile). For now, read each line as one build step. Steps that change files, such as `COPY` and `RUN`, add a layer: a new sheet on the stack. Steps such as `EXPOSE` and `CMD` only record settings in the image’s config file.',
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'The notes API image: a Node.js 22 base, dependencies installed with npm, then the app code.',
      code: dockerfile,
    },
    {
      kind: 'text',
      text: '`docker history` lists the steps behind an image, newest first, with the size each one added. Steps that only changed settings add `0B`.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Output trimmed: the WORKDIR row and the rows inherited from node:22-slim are left out.',
      code: historySession,
    },
    {
      kind: 'text',
      text: 'Read it from the bottom up and it matches the Dockerfile. The package files added 31.2 kB, `npm ci` added 21.6 MB of `node_modules`, and the app code only 84.2 kB. `EXPOSE` and `CMD` added `0B`, because they changed settings, not files. Keep that 84.2 kB in mind: it’s the only layer that changes in 1.4.3.',
    },
    { kind: 'heading', text: 'Layers are named by their content' },
    {
      kind: 'text',
      text: 'Every layer is identified by a **digest**: the SHA-256 hash of its bytes, written as `sha256:` followed by 64 hexadecimal characters. Change one byte of the layer and you get a completely different digest. The OCI spec says a digest "uniquely identifies content by taking a collision-resistant hash of the bytes". This is called **content addressing**: the name comes from the content.\n\nContent addressing gives you two things for free. Identical layers get identical names, so Docker stores each one once, however many images use it. And anyone can check a downloaded layer by hashing it and comparing the result with the digest, as you saw during the pull in [Docker architecture](lesson:docker-architecture).\n\nOne detail trips people up: each layer has two digests. The **manifest** lists the digest of each layer’s compressed file, which is what a registry stores. The image’s **config** lists the digest of each layer’s uncompressed content, called its **diff ID**. `docker image inspect` shows the diff IDs.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The diff IDs of the image’s layers, bottom to top. The base image has a few more layers; output trimmed.',
      code: inspectSession,
    },
    {
      kind: 'text',
      text: 'Now let’s see what content addressing buys Maya on her test server.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Layers shared between images and containers',
        width: 800,
        height: 400,
        nodes: [img142, img143, contA, contB, layApp142, layApp143, layDeps, layPkg, layBase],
        edges: [
          { id: 'e142', from: 'img142', to: 'l5a' },
          { id: 'e143', from: 'img143', to: 'l5b', hidden: true },
          { id: 'ea', from: 'ca', to: 'l5a', hidden: true },
          { id: 'eb', from: 'cb', to: 'l5a', hidden: true },
        ],
        steps: [
          {
            title: 'One image, a stack of layers',
            caption: 'The manifest of `notes-api:1.4.2` lists its layers, bottom to top. Each one is a separate file on disk, named by its digest. The image is nothing more than this list plus a config file.',
            focus: ['img142', 'l5a', 'l4', 'l3', 'l1'],
            activeEdges: ['e142'],
            inspect: [{ label: 'Layers of 1.4.2, bottom to top', content: '5b8096006f34…  base: Debian files\n288dffc6e238…  base: Node.js runtime\nc3d73718583b…  package.json, package-lock.json\n344c42d2f90c…  node_modules from npm ci\n9e1af9e1665e…  app code from COPY . .', language: 'text' }],
          },
          {
            title: 'Same bytes, same name',
            caption: 'A digest is computed from the layer’s bytes alone. Any image built on the same `node:22-slim` base contains the very same base layer files, with the same digests. Docker keeps one copy of each.',
            focus: ['l1', 'l3', 'l4'],
            nodeState: { l1: { tone: 'ok', badge: 'stored once' } },
            inspect: [{ label: 'One layer, one name', content: 'digest = "sha256:" + SHA-256(layer bytes)\n\nsha256:5b8096006f349595c213e3f35effb3d2\n       3dc63b011dca13d60cb031053561d293', language: 'text' }],
          },
          {
            title: 'Version 1.4.3 changes only the code',
            caption: 'Maya fixes a bug and builds 1.4.3. The package files and dependencies didn’t change, so those build steps produced identical layers, with identical digests. Only the top layer is new.',
            show: ['img143', 'l5b', 'e143'],
            focus: ['img143', 'l5b', 'l4', 'l3', 'l1'],
            activeEdges: ['e143'],
            nodeState: { l5b: { tone: 'ok', badge: 'new' } },
            inspect: [{ label: 'Layers of 1.4.3, bottom to top', content: '5b8096006f34…  same as 1.4.2\n288dffc6e238…  same\nc3d73718583b…  same\n344c42d2f90c…  same\n8bf2697d56ab…  new app code', language: 'text' }],
          },
          {
            title: 'Pulling 1.4.3 downloads one layer',
            caption: 'The test server already has 1.4.2, so the pull checks each digest. Four layers are already on disk, and only the new 84 kB code layer comes down. That’s the tiny download that surprised Maya.',
            focus: ['img143', 'l5b'],
            activeEdges: ['e143'],
            nodeState: { l5b: { tone: 'ok', badge: 'downloaded' } },
            inspect: [
              {
                label: 'docker pull (wrapped)',
                content: '$ docker pull registry.example.com/acme/notes-api:1.4.3\n1.4.3: Pulling from acme/notes-api\n5b8096006f34: Already exists\n288dffc6e238: Already exists\nc3d73718583b: Already exists\n344c42d2f90c: Already exists\n8bf2697d56ab: Pull complete\nDigest: sha256:40da00984613…\nStatus: Downloaded newer image for\n  registry.example.com/acme/notes-api:1.4.3',
              },
            ],
          },
          {
            title: 'Container A gets a thin writable layer',
            caption: 'Maya starts a container from 1.4.2. Docker copies none of the image. It adds one empty **writable layer** on top of the read-only stack: a blank sheet on the projector. That’s why a container starts without waiting for gigabytes to be copied.',
            show: ['ca', 'ea'],
            focus: ['ca', 'l5a', 'l4', 'l3', 'l1'],
            activeEdges: ['ea'],
            nodeState: { ca: { tone: 'ok', badge: 'running' } },
            inspect: [{ label: 'Command', content: `$ docker run -d --name notes-a \\\n    ${IMAGE}` }],
          },
          {
            title: 'Container B shares the same layers',
            caption: 'A second container from the same image reads exactly the same layer files. It gets its own blank writable layer, so neither container can see the other’s changes.',
            show: ['cb', 'eb'],
            focus: ['ca', 'cb', 'l5a', 'l4', 'l3', 'l1'],
            activeEdges: ['ea', 'eb'],
            nodeState: { ca: { tone: 'ok', badge: 'running' }, cb: { tone: 'ok', badge: 'running' } },
          },
          {
            title: 'What the sizes really are',
            caption: '`docker ps -s` shows each container’s writable layer, and in brackets its **virtual size**: image plus writable layer. The 231 MB is shared, so the two containers use about 231 MB in total, not 462 MB. That’s why Maya’s free space barely moved.',
            focus: ['ca', 'cb'],
            nodeState: { ca: { badge: '12.3 kB' }, cb: { badge: '0 B' } },
            inspect: [{ label: 'docker ps -s', content: '$ docker ps -s --format "table {{.Names}}\\t{{.Size}}"\nNAMES     SIZE\nnotes-b   0B (virtual 231MB)\nnotes-a   12.3kB (virtual 231MB)' }],
          },
          {
            title: 'Removing a container removes its writable layer',
            caption: 'When container A is removed, its writable layer goes with it. The image layers stay. They’re deleted only when you remove the images, and only if no other image or container still uses them.',
            hide: ['ca', 'ea'],
            focus: ['cb', 'l5a', 'l4', 'l3', 'l1'],
            activeEdges: ['eb'],
            nodeState: { cb: { tone: 'ok', badge: 'running' } },
            inspect: [{ label: 'Command', content: '$ docker rm -f notes-a\nnotes-a' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'OverlayFS: many layers, one view' },
    {
      kind: 'text',
      text: 'Layers are separate directories on disk, but a container needs one root filesystem. A **union filesystem** joins them, the way the projector turns a stack of sheets into one picture. On Linux, Docker uses **OverlayFS**, which is part of the kernel. An OverlayFS mount has four parts:',
    },
    {
      kind: 'list',
      items: [
        '**lowerdir**: one or more read-only directories. For a container, these are the image layers. In the mount option they are separated by colons, and the rightmost one is the bottom of the stack.',
        '**upperdir**: one writable directory. For a container, this is its writable layer.',
        '**merged**: the combined view. For a container, this becomes `/`.',
        '**workdir**: an empty directory that OverlayFS uses internally while it moves files. You never need to look inside it.',
      ],
    },
    {
      kind: 'text',
      text: 'When a file name exists in more than one layer, the upper one wins. Directories with the same name are merged, so `/app` shows files from every layer that has them. This is easier to believe once you’ve seen it, so let’s build a tiny overlay by hand.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'A hand-made overlay with one lower directory. Docker does the same thing with many lower directories.',
      code: overlaySession,
    },
    {
      kind: 'text',
      text: '**What just happened.** We stacked one lower directory under an empty upper one, and `merged` showed both files. Then we changed one file and deleted the other through `merged`, and the lower directory didn’t change at all.\n\nThe upper directory tells the story. Changing `config.txt` copied the whole file up first, then changed the copy: the traced drawing. Deleting `notes.txt` couldn’t touch the lower directory, so OverlayFS created a **whiteout** instead: the opaque label. The kernel documentation says "A whiteout is created as a character device with 0/0 device number". A character device is a special file type, and the kernel treats this one as "hidden".\n\nNow let’s watch the same rules inside a running container.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Reads, writes and deletes inside a container',
        width: 800,
        height: 400,
        nodes: [fsProc, fsMerged, fsUpper, fsLowApp, fsLowBase],
        edges: [
          { id: 'p-m', from: 'proc', to: 'merged' },
          { id: 'm-u', from: 'merged', to: 'upper' },
          { id: 'm-a', from: 'merged', to: 'lapp' },
          { id: 'm-b', from: 'merged', to: 'lbase' },
          { id: 'a-u', from: 'lapp', to: 'upper', label: 'copy up', hidden: true },
        ],
        groups: [{ id: 'lower', label: 'lowerdir (read-only)', x: 520, y: 172, w: 220, h: 210 }],
        steps: [
          {
            title: 'One mount joins the layers',
            caption: 'When the container starts, its root directory is one OverlayFS mount. The image layers form the `lowerdir` list, and the empty writable layer is the `upperdir`. You can see the mount from inside the container.',
            focus: ['merged', 'upper', 'lapp', 'lbase'],
            activeEdges: ['m-u', 'm-a', 'm-b'],
            inspect: [{ label: 'First mount (wrapped, trimmed)', content: '$ docker exec notes-api head -n 1 /proc/mounts\noverlay / overlay rw,relatime,\n  lowerdir=<app layers>:<base layers>,\n  upperdir=<writable layer>,workdir=<work dir> 0 0' }],
          },
          {
            title: 'Reading a file from the image',
            caption: 'The app opens `/app/server.js`. OverlayFS looks in the upper layer first, finds nothing, then looks down the lower layers and finds it in the app layer. The file is read in place. Nothing is copied.',
            focus: ['proc', 'merged', 'lapp'],
            activeEdges: ['p-m', 'm-a'],
            packets: [
              { path: ['proc', 'merged', 'lapp'], label: 'read server.js' },
              { path: ['lapp', 'merged', 'proc'], label: 'file data', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Lookup for /app/server.js', content: 'upperdir      not here\napp layers    found  -> read from here', language: 'text' }],
          },
          {
            title: 'Writing a new file',
            caption: 'The app saves a cache file, `/tmp/notes-cache.json`. New files always go to the upper layer. The image layers are never written to.',
            focus: ['proc', 'merged', 'upper'],
            activeEdges: ['p-m', 'm-u'],
            nodeState: { upper: { tone: 'ok', badge: '1 file' } },
            packets: [{ path: ['proc', 'merged', 'upper'], label: 'write cache', tone: 'data' }],
            inspect: [{ label: 'upperdir now', content: 'tmp/notes-cache.json        new file', language: 'text' }],
          },
          {
            title: 'Changing a file from the image: copy-up',
            caption: 'In a shell inside the container, Maya edits `/app/config/default.json`, which lives in an image layer. Before the first write, OverlayFS copies the **whole file** up to the upper layer, then changes the copy. Docker’s documentation warns that copy-up copies the entire file, "even if the file is large and only a small part of it’s being modified".',
            show: ['a-u'],
            focus: ['proc', 'merged', 'lapp', 'upper'],
            activeEdges: ['p-m', 'a-u'],
            nodeState: { upper: { tone: 'ok', badge: '2 files' } },
            packets: [
              { path: ['proc', 'merged'], label: 'edit config', tone: 'data' },
              { path: ['lapp', 'upper'], label: 'copy up', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'upperdir now', content: 'app/config/default.json     full copy, then edited\ntmp/notes-cache.json        new file', language: 'text' }],
          },
          {
            title: 'From now on, the copy wins',
            caption: 'Every later read of `default.json` finds the copy in the upper layer first. The original in the image layer is hidden from this container, but unchanged. Container B, from the same image, still sees the original.',
            focus: ['proc', 'merged', 'upper'],
            activeEdges: ['p-m', 'm-u'],
            packets: [
              { path: ['proc', 'merged', 'upper'], label: 'read config' },
              { path: ['upper', 'merged', 'proc'], label: 'edited copy', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Lookup for default.json', content: 'upperdir      found  -> read from here\napp layers    (original, hidden)', language: 'text' }],
          },
          {
            title: 'Deleting a file from the image: a whiteout',
            caption: 'Maya deletes `/app/README.md`. The image layer can’t change, so OverlayFS puts a **whiteout** with the same name in the upper layer. The merged view now hides the file, but the original still takes up space in the image.',
            focus: ['proc', 'merged', 'upper'],
            activeEdges: ['p-m', 'm-u'],
            nodeState: { upper: { tone: 'ok', badge: '3 entries' } },
            packets: [{ path: ['proc', 'merged', 'upper'], label: 'delete README', tone: 'data' }],
            inspect: [{ label: 'upperdir now', content: 'app/README.md               whiteout (char device 0/0)\napp/config/default.json     full copy, then edited\ntmp/notes-cache.json        new file', language: 'text' }],
          },
          {
            title: 'docker diff lists the changes',
            caption: '`docker diff` compares the writable layer with the image. `A` means added, `C` changed and `D` deleted. Parent directories show as changed too.',
            focus: ['upper'],
            nodeState: { upper: { tone: 'ok', badge: '3 entries' } },
            inspect: [{ label: 'docker diff', content: '$ docker diff notes-api\nC /app\nD /app/README.md\nC /app/config\nC /app/config/default.json\nC /tmp\nA /tmp/notes-cache.json' }],
          },
          {
            title: 'Removing the container removes every change',
            caption: 'When the container is removed, its upper layer goes with it: the cache file, the edited config and the whiteout. The sheet goes in the bin. A new container from the same image starts clean, so data worth keeping belongs in a volume.',
            focus: ['upper', 'lapp', 'lbase'],
            nodeState: { upper: { tone: 'error', badge: 'deleted' } },
            inspect: [{ label: 'Commands', content: '$ docker rm -f notes-api\nnotes-api' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'What copy-on-write costs' },
    {
      kind: 'table',
      caption: 'How OverlayFS handles each kind of file operation in a container.',
      columns: ['Operation', 'What OverlayFS does', 'Cost'],
      rows: [
        ['Read a file from the image', 'Reads it in place from the lower layer', 'Cheap. Containers reading the same file even share one copy in memory.'],
        ['Create a new file', 'Writes it to the upper layer', 'Cheap'],
        ['Change a file from the image', 'Copies the whole file up on the first write, then changes the copy', 'Slow for large files: a 1 GB file is copied for a 1-byte change'],
        ['Delete a file from the image', 'Creates a whiteout in the upper layer', 'The image does not get smaller'],
        ['Delete a directory from the image', 'Creates one whiteout for the directory, which hides it and everything inside it', 'Same as above'],
        ['Create a directory where one was deleted', 'Marks the new directory **opaque**, so nothing from the lower directory with that name shows through', 'Cheap'],
      ],
    },
    {
      kind: 'text',
      text: 'Two rules follow. First, the writable layer is temporary: it goes when the container goes, so anything worth keeping belongs outside it. Second, it’s a poor place for write-heavy data such as a database. Docker’s documentation says "Volumes provide the best and most predictable performance for write-heavy workloads". A **volume** is storage that lives outside the container’s layers, covered in [Volumes and data](lesson:volumes-and-data).\n\n**Read from the shared stack, write on your own sheet, and keep what matters in a volume.**',
    },
    {
      kind: 'think',
      question: 'A Dockerfile downloads a 300 MB installer in one `RUN` step, and deletes it with `rm` in the next `RUN` step. How much bigger is the image because of the installer?',
      answer: 'About 300 MB. The first `RUN` step made a layer that contains the installer, and layers never change. The second step can only add a layer with a whiteout that hides the file: a label over the drawing, not an eraser. Anyone who pulls the image still downloads the 300 MB layer. The fix is to download, use and delete the file in the same `RUN` step, so it never lands in a layer. [Multi-stage builds](lesson:multi-stage-builds) solves it more cleanly.',
    },
    { kind: 'heading', text: 'Where the layers live on disk' },
    {
      kind: 'text',
      text: 'Docker has two ways to store images, and both use OverlayFS for containers. On fresh installs of Docker Engine 29 and later, the default is the **containerd image store**: containerd keeps the images and prepares each container’s layers with its `overlayfs` **snapshotter**. Hosts that were upgraded from older versions keep the classic `overlay2` **storage driver**, which keeps layers under `/var/lib/docker/overlay2`. Each layer there is a directory, with its files in a `diff` subdirectory.\n\n`docker info` tells you which one a host uses. If it prints `io.containerd.snapshotter.v1`, the host uses the containerd image store. Either way, don’t change files in these directories by hand. Use Docker commands instead.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'This host uses the containerd image store.',
      code: `$ docker info -f '{{ .DriverStatus }}'\n[[driver-type io.containerd.snapshotter.v1]]`,
    },
  ],
  takeaways: [
    'An image is a stack of read-only **layers**. Each layer is a tar archive of file changes: additions, modifications and removals.',
    'Layers are named by **SHA-256 digests** of their content, so identical layers are stored and downloaded once and can be verified on arrival.',
    '**OverlayFS** joins the image layers (lowerdir) and the container’s writable layer (upperdir) into one view (merged), mounted as `/`.',
    'Changing an image file **copies the whole file up** first. Deleting one adds a **whiteout**, so the image never gets smaller.',
    'The writable layer is **deleted with the container**. Keep data in volumes, which are also faster for heavy writes.',  ],
  explainIt:
    'A Docker image is a stack of read-only layers, each a tar archive of file changes, named by the SHA-256 digest of its content. Because names come from content, identical layers are stored once, shared by every image and container that uses them, and only new layers are downloaded on a pull. To run a container, Docker uses OverlayFS: the image layers are the lowerdirs, a fresh empty upperdir is the container’s writable layer, and the merged view becomes its root filesystem. Reads come straight from the lowest layer that has the file. The first write to an image file copies the whole file up, and a delete adds a whiteout. The upperdir is deleted with the container, so persistent or write-heavy data goes in volumes.',
  references: [
    {
      title: 'Image Layer Filesystem Changeset',
      url: 'https://github.com/opencontainers/image-spec/blob/main/layer.md',
      source: 'OCI image specification',
      note: 'The standard format of a layer: tar archives, change types and whiteout files.',
    },
    {
      title: 'Overlay Filesystem',
      url: 'https://docs.kernel.org/filesystems/overlayfs.html',
      source: 'Linux kernel documentation',
      note: 'How lower, upper and merged directories, whiteouts, opaque directories and copy-up work. Advanced.',
    },
    {
      title: 'OverlayFS storage driver',
      url: 'https://docs.docker.com/engine/storage/drivers/overlayfs-driver/',
      source: 'Docker documentation',
      note: 'How Docker’s classic overlay2 driver lays out layers on disk, with performance advice.',
    },
    {
      title: 'containerd image store with Docker Engine',
      url: 'https://docs.docker.com/engine/storage/containerd/',
      source: 'Docker documentation',
      note: 'The default image store on fresh installs of Docker Engine 29 and later, and how to switch.',
    },
    {
      title: 'OCI Content Descriptors',
      url: 'https://github.com/opencontainers/image-spec/blob/main/descriptor.md',
      source: 'OCI image specification',
      note: 'The exact format of digests and how content is verified against them.',
    },
  ],
});
