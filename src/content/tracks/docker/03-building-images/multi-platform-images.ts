import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

const REPO = 'registry.example.com/acme/notes-api';

/* Example digests (illustrative values). */
const D151 = 'sha256:5c2e8f1a9d04…';
const D151_AMD = 'sha256:b81f3c07e2d5…';
const D151_ARM = 'sha256:e4a9d26b1f88…';

/* ---------- Diagram 1: the hotfix built on the laptop ---------- */

const hLaptop: DiagramNode = {
  id: 'laptop',
  label: 'Maya’s laptop',
  sublabel: 'linux/arm64',
  kind: 'user',
  x: 120,
  y: 130,
  w: 170,
  info: 'Maya’s new laptop has an Apple silicon chip, which is an arm64 CPU. Docker Desktop runs her containers in a small Linux VM on that chip, so everything she builds by default is `linux/arm64`.',
};

const hRegistry: DiagramNode = {
  id: 'registry',
  label: 'Registry',
  sublabel: 'acme/notes-api',
  kind: 'storage',
  x: 400,
  y: 130,
  w: 170,
  info: 'Acme’s private registry. Tag `1.5.0` points to an index with two images, one per platform. Whatever Maya pushes as `1.5.1` is all the registry will have for that tag.',
};

const hServer: DiagramNode = {
  id: 'server',
  label: 'Server',
  sublabel: 'linux/amd64',
  kind: 'server',
  x: 680,
  y: 130,
  w: 160,
  info: 'The production server. It has an Intel CPU, so it runs `linux/amd64` code natively. It runs notes-api 1.5.0 and has no emulation set up.',
};

/* ---------- Diagram 2: one buildx command, QEMU for the other platform ---------- */

const bMaya: DiagramNode = {
  id: 'maya',
  label: 'Maya',
  sublabel: 'docker buildx',
  kind: 'user',
  x: 375,
  y: 80,
  w: 150,
  info: 'Maya types one `docker buildx build` command that asks for two platforms. The CLI sends the build to BuildKit and shows the progress of both.',
};

const bBuildkit: DiagramNode = {
  id: 'buildkit',
  label: 'BuildKit',
  sublabel: 'on the laptop, arm64',
  kind: 'worker',
  x: 375,
  y: 250,
  w: 180,
  info: 'The builder that runs every Dockerfile step. It runs on Maya’s arm64 laptop, so arm64 steps run natively, and amd64 steps need help.',
};

const bQemu: DiagramNode = {
  id: 'qemu',
  label: 'QEMU',
  sublabel: 'amd64 emulator',
  kind: 'service',
  x: 110,
  y: 250,
  w: 170,
  info: 'An emulator: a program that reads amd64 machine instructions and carries out the same work with arm64 instructions. Docker Desktop ships with it set up.',
};

const bRegistry: DiagramNode = {
  ...hRegistry,
  x: 645,
  y: 250,
  w: 180,
  info: 'Acme’s registry. After this push, tag `1.5.1` points to an index that lists an amd64 image and an arm64 image.',
};

const bServer: DiagramNode = {
  ...hServer,
  x: 645,
  y: 80,
  info: 'The same amd64 production server. It still asks for plain `notes-api:1.5.1`. Picking the right image is Docker’s job, not the deploy script’s.',
};

/* ---------- Diagram 3: native builder nodes ---------- */

const nCi: DiagramNode = {
  id: 'ci',
  label: 'CI job',
  sublabel: 'buildx client',
  kind: 'worker',
  x: 110,
  y: 180,
  w: 150,
  info: 'Acme’s release pipeline. It runs the buildx client, which splits the build by platform and hands each part to the node that matches it.',
};

const nAmd: DiagramNode = {
  id: 'amd',
  label: 'amd64 node',
  sublabel: 'context ci-amd64',
  kind: 'server',
  x: 390,
  y: 80,
  w: 170,
  info: 'An Intel build machine running BuildKit. It builds the `linux/amd64` image natively, at full speed.',
};

const nArm: DiagramNode = {
  id: 'arm',
  label: 'arm64 node',
  sublabel: 'context ci-arm64',
  kind: 'server',
  x: 390,
  y: 280,
  w: 170,
  info: 'An arm64 build machine running BuildKit, such as an ARM cloud instance. It builds the `linux/arm64` image natively, at full speed.',
};

const nRegistry: DiagramNode = {
  ...hRegistry,
  x: 665,
  y: 180,
  w: 170,
  info: 'Acme’s registry. It receives one image from each node, and then the index that puts both under the tag `1.6.0`.',
};

const indexOneEntry = lines(
  '{',
  '  "mediaType": "application/vnd.oci.image.index.v1+json",',
  '  "manifests": [',
  `    { "digest": "${D151_ARM}",`,
  '      "platform": { "os": "linux", "architecture": "arm64" } }',
  '  ]',
  '}',
);

const indexTwoEntries = lines(
  '{',
  '  "mediaType": "application/vnd.oci.image.index.v1+json",',
  '  "manifests": [',
  `    { "digest": "${D151_AMD}",`,
  '      "platform": { "os": "linux", "architecture": "amd64" } },',
  `    { "digest": "${D151_ARM}",`,
  '      "platform": { "os": "linux", "architecture": "arm64" } }',
  '  ]',
  '}',
);

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Maya’s new laptop arrived on Monday, with an Apple silicon chip. Everything runs fast. On Friday at 6 pm, a customer finds a bug that loses edits, and the fix is two lines. CI is busy for the next hour, so Maya builds `notes-api:1.5.1` on her laptop, tests it there and pushes it.\n\nThe deploy fails at the very first step. The production server refuses to even download the image:\n\n`no matching manifest for linux/amd64 in the manifest list entries`\n\nThe image works perfectly on her laptop. Same Dockerfile, same tag, same registry. What does the server know that her laptop doesn’t?\n\nThe answer is the CPU. Her laptop speaks one machine language and the server speaks another. In [Tags, Digests and Registries](lesson:tags-and-registries) you saw that one tag can hold an image for each platform. This lesson is about where those images come from: how to build them, and what goes wrong when you build only one.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'One novel, many editions',
      text: 'A bestselling novel comes out in Tamil, Hindi and English editions. You order it from an online bookstore by its title. You don’t pick an edition: the store looks at the language in your profile and ships the one you can read.\n\nNow suppose the publisher printed only the Tamil edition so far. A reader who reads only Hindi either hears "not available in your language", or, worse, gets a Tamil copy and can’t read a single line. There are three ways to fix that. A translator can read the Tamil copy aloud in Hindi, line by line, which works but is slow. The publisher can hire a native writer for each language. Or one author who knows both languages can write each edition directly.',
    },
    {
      kind: 'table',
      caption: 'Each part of the bookstore has a partner in Docker.',
      columns: ['At the bookstore', 'In Docker'],
      rows: [
        ['The language a reader can read', 'The CPU architecture of a machine, such as amd64 or arm64'],
        ['The title you order by', 'The tag, such as `notes-api:1.5.1`'],
        ['The list of editions for one title', 'An image index: one image per platform'],
        ['The store picking your edition', 'A pull picking the image for the host’s platform'],
        ['A translator reading aloud, line by line', 'Emulation with QEMU'],
        ['A native writer per language', 'A separate builder machine per CPU type'],
        ['One author writing both editions', 'Cross-compilation'],
      ],
    },
    {
      kind: 'text',
      text: '**The tag is the title. The platform decides which edition you can actually read.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'CPU architecture', meaning: 'The set of machine instructions a processor understands. Two common ones are amd64 (Intel and AMD) and arm64 (Apple silicon and many cloud servers).' },
        { term: 'Platform', meaning: 'An operating system plus a CPU architecture, written like `linux/amd64` or `linux/arm64`. Some add a variant, as in `linux/arm/v7`.' },
        { term: 'Image index', meaning: 'A small document in the registry that lists one image manifest per platform under one tag. Docker’s older name for it is **manifest list**.' },
        { term: 'Emulation', meaning: 'Running code built for one CPU on another, by having a program translate every instruction. It works, but slowly.' },
        { term: 'Cross-compilation', meaning: 'Compiling a program on one CPU into machine code for a different CPU. The result runs natively on the target.' },
        { term: 'Buildx', meaning: 'The client behind `docker build`. It sends builds to one or more BuildKit builders, and can ask for several platforms at once.' },
      ],
    },
    { kind: 'heading', text: 'Why the CPU matters' },
    {
      kind: 'text',
      text: 'A container isn’t a little virtual machine. Its process runs straight on the host’s CPU, using the host’s kernel, as you saw in [Containers vs Virtual Machines](lesson:containers-vs-virtual-machines). Nothing sits in between to translate. Docker’s own guide puts it simply: the code in a container must be compatible with the host’s architecture.\n\nSo what is inside an image? For notes-api, the base image `node:22-slim` brings the `node` program, the C library and a shell. Every one of those is a file of machine code. That code was compiled for exactly one CPU architecture. An amd64 CPU can’t run arm64 instructions, and an arm64 CPU can’t run amd64 instructions.\n\nThe names are confusing at first, because each architecture has two. **amd64** is also called x86-64 or x86_64. **arm64** is also called AArch64. Docker and image indexes use `amd64` and `arm64`, while `uname -m` prints `x86_64` and `aarch64`.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Asking each machine, and the image, which platform it is.',
      code: `# On Maya's laptop: the Linux VM inside Docker Desktop
$ docker version --format '{{.Server.Os}}/{{.Server.Arch}}'
linux/arm64

# The image she built there
$ docker image inspect --format '{{.Os}}/{{.Architecture}}' \\
    ${REPO}:1.5.1
linux/arm64

# On the production server
$ uname -m
x86_64`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The Docker engine on Maya’s laptop reports `linux/arm64`, and a plain `docker build` builds for the engine’s own platform. So the image is `linux/arm64` too. The server reports `x86_64`, which is amd64 under its other name. The image and the server simply don’t share a machine language.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Friday’s hotfix meets the server',
        width: 800,
        height: 280,
        nodes: [hLaptop, hRegistry, hServer],
        edges: [
          { id: 'l-r', from: 'laptop', to: 'registry' },
          { id: 's-r', from: 'server', to: 'registry' },
        ],
        steps: [
          {
            title: 'A hotfix built on the laptop',
            caption: 'Maya’s laptop has an arm64 chip. The server has an amd64 one and runs 1.5.0. Maya builds 1.5.1 with a plain `docker build`, so BuildKit builds for the laptop’s own platform.',
            focus: ['laptop'],
            nodeState: { laptop: { tone: 'busy', badge: 'linux/arm64' }, server: { tone: 'ok', badge: 'runs 1.5.0' } },
            inspect: [{ label: 'Terminal', content: `$ docker build -t ${REPO}:1.5.1 .\n…\n=> => naming to ${REPO}:1.5.1` }],
          },
          {
            title: 'Push to the registry',
            caption: 'She pushes the new tag. By default, Docker Desktop saves a build as an index with a small record of how it was built attached, and that’s what goes up. So tag `1.5.1` points to an index with one image in it, for `linux/arm64`.',
            focus: ['laptop', 'registry'],
            activeEdges: ['l-r'],
            nodeState: { registry: { badge: '1.5.1: arm64' }, server: { tone: 'ok', badge: 'runs 1.5.0' } },
            packets: [
              { path: ['laptop', 'registry'], label: 'push 1.5.1', tone: 'data' },
              { path: ['registry', 'laptop'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Tags in acme/notes-api', language: 'text', content: '1.5.0  -> index: linux/amd64, linux/arm64\n1.5.1  -> index: linux/arm64' }],
          },
          {
            title: 'The server asks for 1.5.1',
            caption: 'The deploy script on the server runs `docker pull` for 1.5.1. The registry answers with the index the tag points to.',
            focus: ['server', 'registry'],
            activeEdges: ['s-r'],
            nodeState: { server: { tone: 'ok', badge: 'runs 1.5.0' } },
            packets: [
              { path: ['server', 'registry'], label: 'GET 1.5.1' },
              { path: ['registry', 'server'], label: 'image index', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Index for 1.5.1 (shortened)', language: 'json', content: indexOneEntry }],
          },
          {
            title: 'No edition for amd64',
            caption: 'Docker looks through the index for an entry matching its own platform, `linux/amd64`. There’s only the `linux/arm64` image (the build record matches no platform), so there’s nothing it can use.',
            focus: ['server'],
            nodeState: { server: { tone: 'warn', badge: 'no amd64 entry' } },
            inspect: [{ label: 'Selection', language: 'text', content: `wanted   linux/amd64\nlinux/arm64  ${D151_ARM}  no match\nresult   nothing to pull` }],
          },
          {
            title: 'The pull fails',
            caption: 'Docker stops before downloading a single layer and reports the error. The deploy stops too, so the old 1.5.0 container keeps serving customers. The bug fix just isn’t live.',
            focus: ['server'],
            nodeState: { server: { tone: 'error', badge: 'pull failed', note: 'still serving 1.5.0' } },
            inspect: [
              {
                label: 'On the server',
                content: `$ docker pull ${REPO}:1.5.1\nError response from daemon: no matching manifest for\n  linux/amd64 in the manifest list entries: no match for\n  platform in manifest: not found`,
              },
            ],
          },
          {
            title: 'Works on my machine',
            caption: 'On the laptop, the same tag runs fine, because the laptop speaks arm64. Nothing is wrong with the image, and the registry holds exactly what Maya pushed. It was built for one CPU, and the server has the other one.',
            focus: ['laptop', 'registry', 'server'],
            nodeState: { laptop: { tone: 'ok', badge: 'runs 1.5.1' }, registry: { badge: '1.5.1: arm64' }, server: { tone: 'error', badge: 'can’t use 1.5.1' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Docker stopped this one early, at the pull. That’s the kind outcome. Sometimes the wrong machine code gets all the way to the CPU. That happens when a tag points to a plain manifest with no index, which is what a build on Docker’s older image store pushes. Docker downloads it anyway, and `docker run` only warns that the platforms don’t match. It also happens when someone forces a platform with `--platform`.\n\nEither way, the container starts, and the very first program fails. The kernel looks at the file, sees instructions for a different CPU, and refuses to run it. The Linux manual describes this error, `ENOEXEC`, as an executable that "is for the wrong architecture" among other causes. Docker shows it as **exec format error**.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Forcing the arm64 image on the amd64 server, which has no emulation set up.',
      code: `$ docker run --rm --platform linux/arm64 node:22-slim uname -m
exec /usr/local/bin/docker-entrypoint.sh: exec format error`,
    },
    {
      kind: 'text',
      text: '**What just happened.** `--platform linux/arm64` told Docker to pull the arm64 image from `node:22-slim`’s index, and it did. Then the container started its entrypoint script. A script needs a shell to run it, and that shell is arm64 code. The amd64 kernel refused it before `uname` ever got a turn. If you see `exec format error` on a program you know is fine, check the platform first.\n\n**An image is machine code for one CPU. No tag can change what it was compiled for.**',
    },
    { kind: 'heading', text: 'What a pull does with each kind of tag' },
    {
      kind: 'text',
      text: 'The fix for Friday isn’t a smarter server. It’s a tag that holds an edition for every CPU you run. Recall from the registries lesson how a pull works: the registry returns what the tag points to, and if that’s an **image index**, Docker picks the entry whose platform matches the host. The OCI image specification describes the index as a higher-level manifest that points to image manifests, "ideal for one or more platforms".\n\nHere’s what an amd64 server ends up with in each case.',
    },
    {
      kind: 'table',
      caption: 'What `docker pull notes-api:<tag>` does on a linux/amd64 server.',
      columns: ['The tag points to', 'What happens'],
      rows: [
        ['An index with a `linux/amd64` entry', 'Docker downloads that image only. The arm64 layers never leave the registry.'],
        ['An index without `linux/amd64`', 'The pull fails: `no matching manifest for linux/amd64`. Friday’s case.'],
        ['A plain manifest for `linux/arm64`', 'The pull works. `docker run` warns that the platforms differ, then the container fails with `exec format error`, unless emulation is set up.'],
        ['Any of these, pulled with `--platform linux/arm64`', 'Docker takes the arm64 image on purpose. It runs only with emulation.'],
      ],
    },
    {
      kind: 'text',
      text: 'Only the first row is what you want. So every image that might run on more than one kind of machine should be built for each of them and pushed under one tag.\n\n**Build every edition you’ll run, and let each machine pick its own.**',
    },
    { kind: 'heading', text: 'Building for two platforms with one command' },
    {
      kind: 'text',
      text: 'Maya rebuilds the hotfix, this time asking Buildx for both platforms.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Building notes-api 1.5.1 for amd64 and arm64, and pushing both under one tag.',
      code: `docker buildx build --platform linux/amd64,linux/arm64 \\
  -t ${REPO}:1.5.1 --push .`,
    },
    {
      kind: 'text',
      text: 'Two flags do the work. `--platform` takes a comma-separated list, and BuildKit runs the Dockerfile once for each entry. `--push` sends the result straight to the registry: two images and the index that ties them together. Pushing directly is the reliable route, because some builders, such as the `docker-container` kind, don’t load what they build into the local engine by default.\n\nBut wait. Maya’s laptop is arm64. How can it run `npm ci` for amd64? Watch the build.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One command, two platforms, one tag',
        width: 800,
        height: 340,
        nodes: [bMaya, bBuildkit, bQemu, bRegistry, bServer],
        edges: [
          { id: 'm-b', from: 'maya', to: 'buildkit' },
          { id: 'b-q', from: 'buildkit', to: 'qemu' },
          { id: 'b-r', from: 'buildkit', to: 'registry' },
          { id: 's-r', from: 'server', to: 'registry' },
        ],
        steps: [
          {
            title: 'Ask for two platforms',
            caption: 'Maya runs the buildx command. The CLI sends the Dockerfile and the list of platforms to BuildKit, which plans two builds of the same Dockerfile: one for each platform.',
            focus: ['maya', 'buildkit'],
            activeEdges: ['m-b'],
            packets: [{ path: ['maya', 'buildkit'], label: '2 platforms' }],
            inspect: [{ label: 'Terminal', content: `$ docker buildx build \\\n    --platform linux/amd64,linux/arm64 \\\n    -t ${REPO}:1.5.1 --push .` }],
          },
          {
            title: 'arm64: native',
            caption: 'The arm64 build runs exactly like a normal build. The laptop’s CPU speaks arm64, so every `RUN` step runs directly on it.',
            focus: ['buildkit'],
            nodeState: { buildkit: { tone: 'busy', badge: 'arm64: native' } },
            inspect: [{ label: 'Build output (arm64 lines)', language: 'text', content: '=> [linux/arm64 deps 3/4] COPY package.json …\n=> [linux/arm64 deps 4/4] RUN npm ci --omit=dev' }],
          },
          {
            title: 'amd64: through QEMU',
            caption: '`FROM` and `COPY` only move files, so they need no CPU translation. A `RUN` step runs programs, and for amd64 those are amd64 programs. BuildKit runs them through QEMU, which translates each instruction to arm64. It works, but it’s much slower.',
            focus: ['buildkit', 'qemu'],
            activeEdges: ['b-q'],
            nodeState: { buildkit: { tone: 'busy', badge: 'amd64: emulated' }, qemu: { tone: 'busy', badge: 'translating' } },
            packets: [
              { path: ['buildkit', 'qemu'], label: 'RUN npm ci', tone: 'data' },
              { path: ['qemu', 'buildkit'], label: 'amd64 files', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Build output (amd64 lines)', language: 'text', content: '=> [linux/amd64 deps 4/4] RUN npm ci --omit=dev\n   (same step, same result, many times slower)' }],
          },
          {
            title: 'Push the layers of both images',
            caption: 'Each build produced its own image, with its own layers. BuildKit uploads the blobs the registry is missing, for both platforms, using the same `HEAD`-then-upload dance as any push.',
            focus: ['buildkit', 'registry'],
            activeEdges: ['b-r'],
            packets: [
              { path: ['buildkit', 'registry'], label: 'layers ×2', tone: 'data' },
              { path: ['registry', 'buildkit'], label: '201 Created', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Push two manifests, then the index',
            caption: 'BuildKit pushes each image’s manifest by its digest, then an index that lists both, under the tag `1.5.1`. The tag that held one arm64 entry now has an edition for each CPU.',
            focus: ['buildkit', 'registry'],
            activeEdges: ['b-r'],
            nodeState: { registry: { tone: 'ok', badge: 'amd64 + arm64' } },
            packets: [
              { path: ['buildkit', 'registry'], label: 'PUT index 1.5.1' },
              { path: ['registry', 'buildkit'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Index for 1.5.1 (shortened)', language: 'json', content: indexTwoEntries }],
          },
          {
            title: 'The server pulls again',
            caption: 'The deploy script runs the very same `docker pull` as before. This time the index has an entry for `linux/amd64`.',
            focus: ['server', 'registry'],
            activeEdges: ['s-r'],
            nodeState: { server: { tone: 'busy', badge: 'picks amd64' } },
            packets: [
              { path: ['server', 'registry'], label: 'GET 1.5.1' },
              { path: ['registry', 'server'], label: 'image index', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Selection', language: 'text', content: `wanted   linux/amd64\nlinux/amd64  ${D151_AMD}  use\nlinux/arm64  ${D151_ARM}  skip` }],
          },
          {
            title: 'The fix goes live',
            caption: 'The server fetches the amd64 manifest and its layers, verifies each digest and starts the container. Same tag on both machines, native code on each.',
            focus: ['server', 'registry'],
            activeEdges: ['s-r'],
            nodeState: { server: { tone: 'ok', badge: 'runs 1.5.1' }, registry: { tone: 'ok', badge: 'amd64 + arm64' } },
            packets: [
              { path: ['server', 'registry'], label: 'GET amd64 image' },
              { path: ['registry', 'server'], label: 'amd64 layers', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Maya’s laptop has been running 1.5.0 all week, and CI built 1.5.0 on amd64 machines. Was her laptop running it under emulation the whole time?',
      answer: 'No. CI built 1.5.0 for both platforms, so its index has a `linux/arm64` entry, and her laptop pulled that one natively. Emulation would only come in if she asked for the amd64 image with `--platform linux/amd64`. If 1.5.0 had been amd64 only, her plain pull would have failed with `no matching manifest for linux/arm64`, the mirror image of Friday’s error.',
    },
    { kind: 'heading', text: 'Three ways to build the other platform' },
    {
      kind: 'text',
      text: 'The diagram used the first way: emulation. Docker’s documentation describes three, and they map to the bookstore’s translator, native writers and bilingual author.\n\n**Emulation with QEMU.** QEMU is an open-source emulator. Linux has a feature called `binfmt_misc` that recognizes a program by the first bytes of its file and hands it to a registered helper. Register QEMU as the helper for arm64 files, and the kernel quietly runs any arm64 program through it. Docker Desktop ships with this set up. On a Linux build machine, you register it once with a small image.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Setting up emulation on the amd64 server, then trying the arm64 image again.',
      code: `# Before: no emulation
$ docker run --rm --platform linux/arm64 node:22-slim uname -m
exec /usr/local/bin/docker-entrypoint.sh: exec format error

# Register QEMU emulators with the kernel (its output is left out)
$ docker run --privileged --rm tonistiigi/binfmt --install all

# After: the same arm64 image runs, translated by QEMU
$ docker run --rm --platform linux/arm64 node:22-slim uname -m
aarch64`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The first run failed exactly as before. The `tonistiigi/binfmt` image registered QEMU with the host kernel for every architecture it supports. After that, the kernel handed each arm64 program to QEMU, and `uname -m` reported `aarch64`, the arm64 machine it was pretending to be.\n\nNotice the `--privileged`. [Container Security](lesson:container-security) warned against it, and the warning stands. This container changes a setting of the host kernel, and only a privileged container is allowed to do that. Run it once, from a trusted image, on build machines only. The registration lives in kernel memory, so it’s gone after a restart.\n\nThe catch is speed. Docker’s guide warns that emulation "can be much slower than native builds". Heavy steps such as compiling code or `npm ci` feel it the most.',
    },
    {
      kind: 'text',
      text: '**Native nodes.** Instead of translating, give the builder a real machine of each kind. One Buildx builder can be made of several **nodes**, each a BuildKit running on a different machine. Buildx sends each platform to a node that runs it natively. Acme’s release pipeline does this with two build machines, saved as Docker contexts. A Docker context is a saved connection to a Docker engine, made with `docker context create`.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'A builder with one amd64 node and one arm64 node. ci-amd64 and ci-arm64 are existing Docker contexts.',
      code: `# Create the builder from the first machine and switch to it
docker buildx create --name acme-multi --use ci-amd64

# Add the second machine as another node of the same builder
docker buildx create --name acme-multi --append ci-arm64

# Same build command as before; each platform runs natively
docker buildx build --platform linux/amd64,linux/arm64 \\
  -t ${REPO}:1.6.0 --push .`,
    },
    {
      kind: 'text',
      text: '`--name` picks the builder, `--use` makes it the one later builds go to, and `--append` adds a node to an existing builder instead of replacing it. The build command itself doesn’t change at all.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two native builder nodes, one tag',
        width: 800,
        height: 360,
        nodes: [nCi, nAmd, nArm, nRegistry],
        edges: [
          { id: 'c-a', from: 'ci', to: 'amd' },
          { id: 'c-r64', from: 'ci', to: 'arm' },
          { id: 'a-reg', from: 'amd', to: 'registry' },
          { id: 'r-reg', from: 'arm', to: 'registry' },
          { id: 'c-reg', from: 'ci', to: 'registry' },
        ],
        steps: [
          {
            title: 'One builder, two machines',
            caption: 'Acme’s CI uses the builder `acme-multi`. It has two nodes: an Intel machine and an arm64 machine, each running BuildKit. The pipeline is about to release 1.6.0.',
            focus: ['ci', 'amd', 'arm'],
            inspect: [{ label: 'Builder acme-multi', language: 'text', content: 'node 1   context ci-amd64   native: linux/amd64\nnode 2   context ci-arm64   native: linux/arm64' }],
          },
          {
            title: 'Each platform goes to its own node',
            caption: 'The CI job runs the usual `buildx build` for two platforms. Buildx sends the amd64 build to the Intel node and the arm64 build to the arm64 node, at the same time.',
            focus: ['ci', 'amd', 'arm'],
            activeEdges: ['c-a', 'c-r64'],
            packets: [
              { path: ['ci', 'amd'], label: 'linux/amd64' },
              { path: ['ci', 'arm'], label: 'linux/arm64' },
            ],
          },
          {
            title: 'Both build natively, in parallel',
            caption: 'Every `RUN` step runs on a CPU that speaks its language. No QEMU anywhere, so the whole build takes about as long as one normal build.',
            focus: ['amd', 'arm'],
            nodeState: { amd: { tone: 'busy', badge: 'native build' }, arm: { tone: 'busy', badge: 'native build' } },
          },
          {
            title: 'Each node pushes its image',
            caption: 'Each node uploads its own layers and manifest to the registry. At this point both images exist, but nothing ties them to the tag yet.',
            focus: ['amd', 'arm', 'registry'],
            activeEdges: ['a-reg', 'r-reg'],
            nodeState: { amd: { tone: 'ok', badge: 'done' }, arm: { tone: 'ok', badge: 'done' } },
            packets: [
              { path: ['amd', 'registry'], label: 'amd64 image', tone: 'data' },
              { path: ['arm', 'registry'], label: 'arm64 image', tone: 'data' },
              { path: ['registry', 'amd'], label: '201 Created', tone: 'response', delay: 1 },
              { path: ['registry', 'arm'], label: '201 Created', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Buildx joins them under one tag',
            caption: 'Buildx pushes one index that lists both manifests, under `1.6.0`. Now a pull from any amd64 or arm64 machine finds its own edition.',
            focus: ['ci', 'registry'],
            activeEdges: ['c-reg'],
            nodeState: { registry: { tone: 'ok', badge: '1.6.0: 2 images' } },
            packets: [
              { path: ['ci', 'registry'], label: 'PUT index 1.6.0' },
              { path: ['registry', 'ci'], label: '201 Created', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Fast, at a price',
            caption: 'Both editions were built at full speed. The cost is two build machines to run, patch and secure instead of one.',
            focus: ['ci', 'amd', 'arm', 'registry'],
            nodeState: { ci: { tone: 'ok', badge: 'released 1.6.0' }, registry: { tone: 'ok', badge: '1.6.0: 2 images' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Docker also offers this as a service: Docker Build Cloud provides managed builders with native nodes on Docker’s machines.\n\n**Cross-compilation.** Some compilers can write machine code for a CPU other than the one they run on. Go is the classic example. Acme has a small Go service, `notes-preview`, that fetches link previews for notes. Its Dockerfile runs the compiler natively and only asks it for different output.',
    },
    {
      kind: 'code',
      language: 'dockerfile',
      filename: 'Dockerfile',
      caption: 'Cross-compiling a Go service: the build stage always runs on the builder’s own CPU.',
      code: `# syntax=docker/dockerfile:1
FROM --platform=$BUILDPLATFORM golang:1.27-alpine AS build
ARG TARGETOS
ARG TARGETARCH
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH \\
    go build -o /out/notes-preview .

FROM alpine:3.24
COPY --from=build /out/notes-preview /usr/local/bin/notes-preview
ENTRYPOINT ["notes-preview"]`,
    },
    {
      kind: 'text',
      text: 'BuildKit fills in a few build arguments by itself. `BUILDPLATFORM` is the platform of the machine doing the build. `TARGETPLATFORM` is the platform being built right now, and `TARGETOS` and `TARGETARCH` are its two halves. A `FROM` line can use them straight away. Inside a stage, you declare the ones you need with `ARG`, as the build stage does.\n\n`FROM --platform=$BUILDPLATFORM` pins the build stage to the builder’s own CPU, so the Go compiler always runs natively, with no emulation. `GOOS` and `GOARCH` tell it which machine code to write: `linux` and `amd64` in one pass, `linux` and `arm64` in the other. `CGO_ENABLED=0` keeps C code out, which gives a self-contained binary. The final stage has no `--platform`, so it uses the Alpine image for the target CPU.\n\n**Emulate when it’s easy, go native when it’s slow, cross-compile when your language lets you.**',
    },
    {
      kind: 'think',
      question: 'Why isn’t the final `FROM alpine:3.24` stage also pinned to `$BUILDPLATFORM`? Wouldn’t that avoid emulation there too?',
      answer: 'The final stage is what ships. It has to contain Alpine’s files for the **target** CPU, such as its C library and shell, because those will run on the server. Pinned to `$BUILDPLATFORM` and built on Maya’s arm64 laptop, the amd64 edition would carry arm64 Alpine files, and anything in it besides the Go binary would fail with `exec format error`. And there’s nothing to emulate in that stage anyway: it has only a `COPY`, no `RUN`, so no program executes during the build.',
    },
    {
      kind: 'table',
      caption: 'The three ways to build for a platform your machine doesn’t have.',
      columns: ['Approach', 'How it works', 'Speed', 'Cost'],
      rows: [
        ['Emulation (QEMU)', 'One builder; programs for the other CPU are translated instruction by instruction', 'Native for the builder’s own CPU; much slower for the other', 'Easiest: built into Docker Desktop, one command on Linux. Heavy `RUN` steps crawl.'],
        ['Native nodes', 'One builder made of a machine for each CPU type', 'Full speed for every platform, in parallel', 'A machine per architecture to run and secure, or a paid service'],
        ['Cross-compilation', 'The compiler runs natively and writes code for the target CPU', 'Full speed, no emulation', 'Only for toolchains that can target another CPU, such as Go; the Dockerfile needs care'],
      ],
    },
    { kind: 'heading', text: 'Checking what a tag holds' },
    {
      kind: 'text',
      text: 'Before telling the team the hotfix is ready, Maya checks the registry directly. `docker buildx imagetools inspect` shows what a tag points to, without pulling anything.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Reading the index behind 1.5.1. Output trimmed: Docker also adds small attestation entries, left out here.',
      code: `$ docker buildx imagetools inspect ${REPO}:1.5.1
Name:      ${REPO}:1.5.1
MediaType: application/vnd.oci.image.index.v1+json
Digest:    ${D151}

Manifests:
  Name:      ${REPO}:1.5.1@${D151_AMD}
  MediaType: application/vnd.oci.image.manifest.v1+json
  Platform:  linux/amd64

  Name:      ${REPO}:1.5.1@${D151_ARM}
  MediaType: application/vnd.oci.image.manifest.v1+json
  Platform:  linux/arm64`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The tag points to an index, and the index lists two images, one per platform, each with its own digest. If `linux/amd64` were missing here, Friday’s deploy would fail again, and now Maya can see that before the server does. Adding `--raw` prints the index JSON itself. Teams often run this check in CI right after the push.\n\nOne more option for the rare case where you need a specific edition: `docker pull --platform` and `docker run --platform` pick it by name, and Compose has a `platform:` key for the same thing.\n\n**Don’t guess which editions a tag has. Inspect it.**',
    },
  ],
  takeaways: [
    'A container runs the host CPU’s machine code directly, so an image built for `linux/arm64` can’t run on `linux/amd64` without emulation.',
    'A multi-platform tag points to an **image index** with one image per platform, and every pull picks the entry for its own platform automatically.',
    'No entry for your platform means `no matching manifest`. Wrong machine code that reaches the CPU means `exec format error`.',
    '`docker buildx build --platform linux/amd64,linux/arm64 -t <name> --push .` builds both editions and pushes them under one tag.',
    'Build the other platform with QEMU emulation (easy, slow), native builder nodes (fast, more machines) or cross-compilation with `BUILDPLATFORM` and `TARGETARCH` (fast, needs a capable compiler).',
    'Check what a tag really holds with `docker buildx imagetools inspect`.',
  ],
  explainIt:
    'A container runs directly on the host’s CPU, so an image is machine code for one architecture. If you build on an Apple silicon laptop and deploy to an Intel server, the pull fails with "no matching manifest", or, if the code reaches the CPU, the container dies with "exec format error". The fix is a multi-platform image: the tag points to an image index that lists one image per platform, and each machine pulls its own. I build it with `docker buildx build --platform linux/amd64,linux/arm64 --push`. The non-native platform can be built under QEMU emulation, which is easy but slow, on native builder nodes, which are fast but cost more machines, or by cross-compiling with `BUILDPLATFORM` and `TARGETARCH`, which is fast for languages like Go. Then I check the tag with `imagetools inspect`.',
  references: [
    {
      title: 'Multi-platform builds',
      url: 'https://docs.docker.com/build/building/multi-platform/',
      source: 'Docker Docs',
      note: 'The official guide: emulation, native nodes and cross-compilation, with a worked Go example.',
    },
    {
      title: 'docker buildx imagetools inspect',
      url: 'https://docs.docker.com/reference/cli/docker/buildx/imagetools/inspect/',
      source: 'Docker Docs',
      note: 'Reading the index and manifests behind a tag, with `--raw` and `--format` options.',
    },
    {
      title: 'docker buildx create',
      url: 'https://docs.docker.com/reference/cli/docker/buildx/create/',
      source: 'Docker Docs',
      note: 'Creating builders, appending nodes and setting the platforms each node supports.',
    },
    {
      title: 'OCI Image Index Specification',
      url: 'https://github.com/opencontainers/image-spec/blob/main/image-index.md',
      source: 'Open Container Initiative',
      note: 'The format of an image index and its platform fields. Reference level.',
    },
    {
      title: 'execve(2) - Linux manual page',
      url: 'https://man7.org/linux/man-pages/man2/execve.2.html',
      source: 'man7.org (Linux man-pages project)',
      note: 'Where `exec format error` comes from: the `ENOEXEC` error for executables built for the wrong architecture.',
    },
  ],
});
