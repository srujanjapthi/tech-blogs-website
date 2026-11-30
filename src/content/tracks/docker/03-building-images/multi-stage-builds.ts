import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

const multiStage = `# syntax=docker/dockerfile:1

# ---------- Stage 1: production dependencies ----------
# The full node image includes compilers (gcc, g++, make),
# which npm packages with native code may need to install.
FROM node:22 AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ---------- Stage 2: tests (built only when asked for) ----------
FROM node:22 AS test
WORKDIR /app
COPY package.json package-lock.json ./
# All dependencies, including test tools from devDependencies
RUN npm ci
COPY . .
RUN npm test

# ---------- Stage 3: the image we ship ----------
FROM node:22-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY package.json server.js ./
COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "server.js"]`;

const distroless = `# ---------- Stage 3, distroless version ----------
FROM gcr.io/distroless/nodejs22-debian13:nonroot AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY package.json server.js ./
COPY src ./src
EXPOSE 3000
# The image's entrypoint is already "node"
CMD ["server.js"]`;

/* ---------- Diagram 1: a multi-stage build, stage by stage ---------- */

const ctx: DiagramNode = {
  id: 'ctx',
  label: 'Build context',
  sublabel: 'notes-api folder',
  kind: 'file',
  x: 100,
  y: 195,
  w: 160,
  info: 'The notes-api project folder: `package.json`, `package-lock.json`, `server.js`, `src/` and the tests in `test/`. Both stages can copy from it.',
};

const depsStage: DiagramNode = {
  id: 'deps',
  label: 'Stage: deps',
  sublabel: 'FROM node:22',
  kind: 'container',
  x: 400,
  y: 90,
  w: 200,
  info: 'A **build stage**: a temporary image that exists only during the build. It starts from the full `node:22` image, which has compilers and other build tools, and installs the production dependencies.',
};

const runtimeStage: DiagramNode = {
  id: 'runtime',
  label: 'Stage: runtime',
  sublabel: 'FROM node:22-slim',
  kind: 'container',
  x: 400,
  y: 300,
  w: 200,
  info: 'The last stage. It starts again from scratch on the small `node:22-slim` image and takes only what it needs from the other stage. The final image is built from this stage alone.',
};

const cacheNode: DiagramNode = {
  id: 'cache',
  label: 'Build cache',
  sublabel: 'kept, not shipped',
  kind: 'cache',
  x: 680,
  y: 90,
  w: 170,
  info: 'Where BuildKit keeps the layers of every stage, so the next build can reuse them. Nothing here is part of the final image.',
};

const imageNode: DiagramNode = {
  id: 'image',
  label: 'notes-api:1.4.2',
  sublabel: 'the final image',
  kind: 'storage',
  x: 680,
  y: 300,
  w: 170,
  info: 'The image that gets tagged, pushed and run. It contains the slim base, the production `node_modules` and the app code. Nothing else.',
};

const flowEdges: DiagramEdge[] = [
  { id: 'c-d', from: 'ctx', to: 'deps' },
  { id: 'c-r', from: 'ctx', to: 'runtime' },
  { id: 'd-r', from: 'deps', to: 'runtime', label: 'COPY --from' },
  { id: 'd-c', from: 'deps', to: 'cache' },
  { id: 'r-i', from: 'runtime', to: 'image' },
];

/* ---------- Diagram 2: which stages a build target needs ---------- */

const tNode22: DiagramNode = {
  id: 'node22',
  label: 'node:22',
  sublabel: 'full image',
  kind: 'storage',
  x: 110,
  y: 130,
  w: 150,
  info: 'The full official Node.js image. Two stages start from it: `deps` and `test`.',
};

const tSlim: DiagramNode = {
  id: 'slim',
  label: 'node:22-slim',
  sublabel: 'small base',
  kind: 'storage',
  x: 110,
  y: 320,
  w: 150,
  info: 'The slim official image. Only the `runtime` stage starts from it.',
};

const tDeps: DiagramNode = {
  id: 'deps',
  label: 'deps',
  sublabel: 'npm ci --omit=dev',
  kind: 'container',
  x: 400,
  y: 60,
  w: 170,
  info: 'Installs production dependencies with the full toolchain. `runtime` copies its `node_modules`.',
};

const tTest: DiagramNode = {
  id: 'test',
  label: 'test',
  sublabel: 'npm ci + npm test',
  kind: 'container',
  x: 400,
  y: 200,
  w: 170,
  info: 'Installs every dependency, including test tools, copies the whole project and runs the tests. No other stage uses its files.',
};

const tRuntime: DiagramNode = {
  id: 'runtime',
  label: 'runtime',
  sublabel: 'the shipped image',
  kind: 'container',
  x: 680,
  y: 230,
  w: 170,
  info: 'The last stage in the file, so it is the default build target. It needs `node:22-slim` and the `deps` stage.',
};

const targetEdges: DiagramEdge[] = [
  { id: 'n-d', from: 'node22', to: 'deps' },
  { id: 'n-t', from: 'node22', to: 'test' },
  { id: 'd-r', from: 'deps', to: 'runtime' },
  { id: 's-r', from: 'slim', to: 'runtime' },
];

const stageLines = lines(
  'FROM node:22 AS deps',
  '  ...',
  'FROM node:22 AS test',
  '  ...',
  'FROM node:22-slim AS runtime',
  '  COPY --from=deps /app/node_modules ./node_modules',
  '  ...',
);

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Building an app and running it need different things. To install packages that contain native code, you need compilers. To run the tests, you need test tools from `devDependencies` and the test files. To *run* notes-api, you need none of that: only Node.js, the production packages and the code.\n\nIf one image does both jobs, every server ships the build tools too. The image gets larger, so it takes longer to push and pull. Worse, every extra program is one more thing that can have a security flaw, and one more tool for an attacker who gets in. **Multi-stage builds** fix this inside a single Dockerfile.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'A carpenter builds a chair in a workshop full of saws, clamps and glue. The customer receives the chair, not the workshop. A multi-stage build is the same: one stage is the workshop, and the final image is the chair.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Stage', meaning: 'A section of a Dockerfile that starts with `FROM`. Each `FROM` starts a new stage with a fresh filesystem.' },
        { term: 'Multi-stage build', meaning: 'A Dockerfile with several stages, where later stages copy selected files from earlier ones. Only the last stage (or the one you pick) becomes the image.' },
        { term: 'Artifact', meaning: 'A file a build produces that you want to keep, such as an installed `node_modules` folder or a compiled program.' },
        { term: 'Attack surface', meaning: 'Everything in a system that an attacker could try to use or exploit. In an image, every program and library adds to it.' },
        { term: 'Distroless image', meaning: 'A base image with only an app’s runtime and the libraries it needs: no shell, no package manager.' },
      ],
    },
    { kind: 'heading', text: 'One Dockerfile, three stages' },
    {
      kind: 'text',
      text: 'Here is notes-api’s Dockerfile rewritten with stages. Two new pieces of syntax do all the work.\n\n`FROM image AS name` starts a stage and gives it a name.\n\n`COPY --from=name source dest` copies files from another stage instead of from the build context. Stages can also be referred to by number, starting at 0, but names keep working if you reorder the file.',
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'notes-api with three stages. The final image is built from the last stage, runtime.',
      code: multiStage,
    },
    {
      kind: 'text',
      text: 'The `deps` stage installs production dependencies with the full toolchain. The `runtime` stage starts over on the slim image, copies the finished `node_modules` from `deps`, then adds the code from the build context. The `test` stage is for running tests, and you will see below why a normal build skips it.\n\nThe order inside `runtime` keeps the lesson from [The Build Cache and Layer Order](lesson:build-cache-and-layer-order): dependencies first, code last.',
    },
    { kind: 'heading', text: 'What happens in a multi-stage build' },
    {
      kind: 'text',
      text: 'Step through a normal build of the image. The sizes are the compressed download sizes of the base images, as listed by Docker Hub in November 2026 for `linux/amd64`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building notes-api with a build stage and a runtime stage',
        width: 800,
        height: 380,
        nodes: [ctx, depsStage, runtimeStage, cacheNode, imageNode],
        edges: flowEdges,
        steps: [
          {
            title: 'Stage deps starts from the full image',
            caption: '`FROM node:22 AS deps` starts the first stage. The full image includes compilers such as `gcc`, `g++` and `make`, plus many development libraries. Its compressed download is about 410 MB.',
            focus: ['deps'],
            nodeState: { deps: { tone: 'busy', badge: 'base ~410 MB' } },
            inspect: [{ label: 'Stage deps', language: 'dockerfile', content: 'FROM node:22 AS deps\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci --omit=dev' }],
          },
          {
            title: 'Install the production dependencies',
            caption: 'The two package files come from the build context, then `npm ci --omit=dev` installs only what the app needs at run time. If a package must compile native code, the tools are here.',
            focus: ['ctx', 'deps'],
            activeEdges: ['c-d'],
            nodeState: { deps: { tone: 'busy', badge: 'npm ci' } },
            packets: [{ path: ['ctx', 'deps'], label: 'package files', tone: 'data' }],
            inspect: [{ label: 'Files in stage deps', language: 'text', content: '/app/package.json\n/app/package-lock.json\n/app/node_modules/      production packages only\n\n+ everything in node:22: gcc, g++, make, git, …' }],
          },
          {
            title: 'Stage runtime starts fresh',
            caption: '`FROM node:22-slim AS runtime` starts a new stage with a new, separate filesystem. None of the files from `deps` are here. BuildKit can prepare this stage while `deps` is still running, because nothing links them yet.',
            focus: ['runtime'],
            nodeState: { runtime: { tone: 'busy', badge: 'base ~80 MB' }, deps: { tone: 'busy', badge: 'npm ci' } },
            inspect: [{ label: 'Files in stage runtime', language: 'text', content: '/app/                   empty folder from WORKDIR\n\n+ everything in node:22-slim: Node.js 22, npm' }],
          },
          {
            title: 'Copy node_modules across',
            caption: '`COPY --from=deps /app/node_modules ./node_modules` reaches into the finished `deps` stage and copies one folder. BuildKit waits for `deps` to finish before this step.',
            focus: ['deps', 'runtime'],
            activeEdges: ['d-r'],
            packets: [{ path: ['deps', 'runtime'], label: 'node_modules/', tone: 'data' }],
            inspect: [{ label: 'Instruction', language: 'dockerfile', content: 'COPY --from=deps /app/node_modules ./node_modules' }],
          },
          {
            title: 'Copy the code from the build context',
            caption: 'The ordinary `COPY` lines still read from the build context. Only `package.json`, `server.js` and `src/` are copied. The tests in `test/` stay out of the image.',
            focus: ['ctx', 'runtime'],
            activeEdges: ['c-r'],
            packets: [{ path: ['ctx', 'runtime'], label: 'server.js, src/', tone: 'data' }],
            inspect: [{ label: 'Instructions', language: 'dockerfile', content: 'COPY package.json server.js ./\nCOPY src ./src' }],
          },
          {
            title: 'Only the last stage becomes the image',
            caption: 'After `ENV`, `USER`, `EXPOSE` and `CMD`, BuildKit exports the `runtime` stage as `notes-api:1.4.2`. The image holds the slim base, one `node_modules` layer and the code layers.',
            focus: ['runtime', 'image'],
            activeEdges: ['r-i'],
            nodeState: { image: { tone: 'ok', badge: 'exported' } },
            packets: [{ path: ['runtime', 'image'], label: 'notes-api:1.4.2', tone: 'data' }],
            inspect: [{ label: 'Files in the final image', language: 'text', content: '/app/package.json\n/app/server.js\n/app/src/\n/app/node_modules/      production packages only\n\n+ everything in node:22-slim' }],
          },
          {
            title: 'The build stage is left behind',
            caption: 'Stage `deps`, with its compilers and its 410 MB base, is not in the image. BuildKit keeps its layers in the build cache, so the next build can reuse them. Nobody pulls them.',
            focus: ['deps', 'cache'],
            activeEdges: ['d-c'],
            nodeState: { deps: { tone: 'warn', badge: 'not shipped' }, cache: { tone: 'ok', badge: 'cached' } },
            packets: [{ path: ['deps', 'cache'], label: 'stage layers', tone: 'data' }],
          },
          {
            title: 'A smaller image with fewer programs',
            caption: 'Shipping the full image would add about 330 MB of compressed download, and with it compilers, git and many other packages the app never uses. The slim image leaves them all out.',
            focus: ['image'],
            nodeState: { image: { tone: 'ok', badge: 'slim base' }, deps: { tone: 'warn', badge: 'not shipped' } },
            inspect: [{ label: 'Base image downloads', language: 'text', content: 'node:22        about 410 MB   compilers, git, dev libraries\nnode:22-slim   about  80 MB   Node.js, npm, minimal Debian\n\n(compressed, linux/amd64, Docker Hub, November 2026)' }],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Illustrative output (Docker 29 layout). CONTENT SIZE is the compressed size, close to what a pull downloads. DISK USAGE adds the unpacked files. Your numbers will differ.',
      code: `$ docker image ls notes-api
IMAGE                    ID             DISK USAGE   CONTENT SIZE   EXTRA
notes-api:1.4.2          3f9c2d7e1a05        331MB         86.1MB
notes-api:single-stage   b81e4a6c09d2       1.62GB          431MB`,
    },
    {
      kind: 'think',
      question: 'A teammate suggests skipping multi-stage builds. Instead, the last line of a single-stage Dockerfile would be `RUN apt-get purge -y gcc g++ make`. Would that make the image as small as the multi-stage one?',
      answer: 'No. Layers are read-only and stack on top of each other. The compilers are already stored in the layers of the base image. A later `RUN` that deletes them only adds a new layer that marks the files as removed, as you saw with copy-on-write in [Image Layers and Storage](lesson:image-layers-and-storage). Every pull still downloads the original bytes. The only way to leave files out of an image is to never add them to the stages it is built from. That is what a separate build stage does.',
    },
    { kind: 'heading', text: 'Build targets: which stages actually run' },
    {
      kind: 'text',
      text: 'BuildKit does not simply run a Dockerfile from top to bottom. It works out which stages the **target** needs, builds only those, and runs independent stages at the same time. The target is the last stage, unless you choose another with `--target`. That has a surprising effect on the `test` stage.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'What BuildKit builds for each target',
        width: 800,
        height: 380,
        nodes: [tNode22, tSlim, tDeps, tTest, tRuntime],
        edges: targetEdges,
        steps: [
          {
            title: 'Three stages, two base images',
            caption: 'The Dockerfile defines `deps` and `test` on `node:22`, and `runtime` on `node:22-slim`. The lines show what each stage needs: its base image, plus any stage it copies from.',
            focus: ['node22', 'slim', 'deps', 'test', 'runtime'],
            inspect: [{ label: 'Stage outline', language: 'dockerfile', content: stageLines }],
          },
          {
            title: 'A normal build targets the last stage',
            caption: 'Maya runs the usual command with no `--target`. The target is the last stage in the file: `runtime`.',
            focus: ['runtime'],
            nodeState: { runtime: { tone: 'busy', badge: 'target' } },
            inspect: [{ label: 'Terminal', content: '$ docker build -t notes-api:1.4.2 .' }],
          },
          {
            title: 'BuildKit follows what the target needs',
            caption: '`runtime` needs `node:22-slim` because of its `FROM`, and `deps` because of `COPY --from=deps`. In turn, `deps` needs `node:22`.',
            focus: ['runtime', 'slim', 'deps', 'node22'],
            activeEdges: ['s-r', 'd-r', 'n-d'],
            nodeState: { runtime: { tone: 'busy', badge: 'target' }, deps: { badge: 'needed' }, slim: { badge: 'needed' }, node22: { badge: 'needed' } },
          },
          {
            title: 'Independent work runs in parallel',
            caption: '`deps` and the start of `runtime` do not depend on each other, so BuildKit works on both at once. `runtime` waits only at the `COPY --from=deps` step.',
            focus: ['node22', 'deps', 'slim', 'runtime'],
            activeEdges: ['n-d', 's-r'],
            nodeState: { deps: { tone: 'busy', badge: 'running' }, runtime: { tone: 'busy', badge: 'running' } },
            packets: [
              { path: ['node22', 'deps'], label: 'node:22', tone: 'data' },
              { path: ['slim', 'runtime'], label: 'node:22-slim', tone: 'data' },
            ],
          },
          {
            title: 'The test stage is skipped',
            caption: 'Nothing the target needs comes from `test`, so BuildKit skips it entirely. The tests did not run, and the build still succeeds. This surprises many teams.',
            focus: ['test'],
            nodeState: { test: { tone: 'warn', badge: 'skipped' }, runtime: { tone: 'ok', badge: 'built' } },
            inspect: [{ label: 'Build output (stage lines)', language: 'text', content: '=> [deps 4/4] RUN npm ci --omit=dev\n=> [runtime 3/5] COPY --from=deps /app/node_modules …\n=> [runtime 4/5] COPY package.json server.js ./\n=> [runtime 5/5] COPY src ./src\n\n(no lines for the test stage)' }],
          },
          {
            title: 'Building the test target',
            caption: 'To run the tests, choose the stage with `--target test`. Now `test` is the target. It needs only `node:22`, so `deps` and `runtime` are skipped this time.',
            focus: ['node22', 'test'],
            activeEdges: ['n-t'],
            nodeState: { test: { tone: 'busy', badge: 'target' }, deps: { tone: 'warn', badge: 'skipped' }, runtime: { tone: 'warn', badge: 'skipped' } },
            packets: [{ path: ['node22', 'test'], label: 'node:22', tone: 'data' }],
            inspect: [{ label: 'Terminal', content: '$ docker build --target test -t notes-api:test .\n=> [test 4/6] RUN npm ci\n=> [test 5/6] COPY . .\n=> [test 6/6] RUN npm test' }],
          },
          {
            title: 'A failing test fails the build',
            caption: 'If a test fails, `npm test` exits with a non-zero code, so the `RUN` step fails and so does the build. A CI pipeline builds `--target test` first and builds the runtime image only if that succeeds.',
            focus: ['test'],
            nodeState: { test: { tone: 'ok', badge: 'tests passed' } },
            inspect: [{ label: 'Output of npm test', language: 'text', content: '> notes-api@1.4.2 test\n> node --test\n\nℹ tests 24\nℹ pass 24\nℹ fail 0' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'The old builder that Docker used before BuildKit built every stage up to the target, whether the target needed it or not. If you read older tutorials that rely on a test stage always running, that is why. With BuildKit, a stage runs only if the target depends on it.',
    },
    { kind: 'heading', text: 'Choosing a base image for the final stage' },
    {
      kind: 'text',
      text: 'The build stages can be as large as you like, since they never ship. The runtime stage’s base image decides most of the final size and most of what is inside. Here are the common choices for a Node.js app.',
    },
    {
      kind: 'table',
      caption: 'Sizes are compressed download sizes for linux/amd64, as listed by Docker Hub and Google’s registry in November 2026. Unpacked on disk, every image is larger.',
      columns: ['Base image', 'What is inside', 'Size', 'Good for'],
      rows: [
        ['`node:22`', 'Debian 12 plus many common packages: compilers, git, development libraries', 'about 410 MB', 'Build stages; rarely the final image'],
        ['`node:22-slim`', 'Debian 12 with the minimal packages Node.js needs, plus npm and a shell', 'about 80 MB', 'A safe default for the runtime stage'],
        ['`node:22-alpine`', 'Alpine Linux, which uses the musl C library instead of glibc', 'about 61 MB', 'Small images, if every native package works with musl'],
        ['`gcr.io/distroless/nodejs22-debian13`', 'Node.js and the libraries it needs; no shell, no package manager, no npm', 'about 55 MB', 'Production images with the fewest programs'],
        ['`scratch`', 'Nothing: an empty filesystem', '0', 'A single self-contained program, such as a static Go binary. Not Node.js'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**Alpine and musl.** Most Linux distributions use the glibc C library. Alpine uses musl instead. Docker Hub’s `node` page warns that software "will often run into issues depending on the depth of their libc requirements/assumptions". A native package built for glibc will not load on musl. Build and run on the same family: do not copy `node_modules` from a `node:22` stage into an Alpine stage.',
        '**Distroless.** There is no shell, so you cannot `docker exec` into the container with `sh`, and `CMD` must use the exec form. The image’s entrypoint is already `node`, so `CMD ["server.js"]` is enough. The `nonroot` tag runs as a non-root user. A `debug` tag adds a small shell for troubleshooting.',
        '**scratch.** It is not a real image you can pull. `FROM scratch` simply means "start with nothing". Node.js needs a C library and other system files, so it cannot run on `scratch` alone.',
      ],
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'The same runtime stage on distroless. No USER line is needed: the nonroot tag already runs as a non-root user.',
      code: distroless,
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Smaller is not free',
      text: 'Every step down in size removes tools you may want during an incident. On distroless there is no shell, `curl` or `ps` inside the container. You debug from outside instead, with logs, metrics and tools that attach to the container. Pick the smallest base your team can still operate confidently. `node:22-slim` is a sound default.',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: '`COPY --from` also accepts an image name instead of a stage, for example `COPY --from=nginx:latest /etc/nginx/nginx.conf ./`. Docker pulls the image if needed and copies the file out of it.',
    },
  ],
  takeaways: [
    'Each `FROM` starts a new **stage** with a fresh filesystem. `FROM image AS name` names it, and `COPY --from=name` copies files out of it.',
    'Only the **target stage** (by default the last one) becomes the image. Build stages stay in the build cache and are never shipped.',
    'Deleting files in a later `RUN` does not shrink an image. Leaving them out of the final stage does.',
    'BuildKit builds only the stages the target needs, in parallel where it can. A `test` stage runs only with `--target test` or if the target depends on it.',
    'For a Node.js runtime stage, `node:22-slim` is a sound default. Alpine needs musl-compatible packages, distroless has no shell, and `scratch` cannot run Node.js.',
  ],
  explainIt:
    'Building an image needs tools that running it does not, like compilers and test frameworks. With a multi-stage build, I install dependencies in a stage based on the full `node:22` image, then start a fresh stage on `node:22-slim` and copy in only `node_modules` with `COPY --from`. Only the last stage becomes the image, so the compilers never ship. That makes it several times smaller to pull and leaves fewer programs to patch or abuse. BuildKit only builds the stages the target needs, so I run tests explicitly with `--target test` in CI before building the runtime image.',
  references: [
    {
      title: 'Multi-stage builds',
      url: 'https://docs.docker.com/build/building/multi-stage/',
      source: 'Docker Docs',
      note: 'The official guide: naming stages, COPY --from, --target, and how BuildKit skips unused stages.',
    },
    {
      title: 'Building best practices',
      url: 'https://docs.docker.com/build/building/best-practices/',
      source: 'Docker Docs',
      note: 'Choosing a base image, multi-stage builds, pinning versions and keeping images small.',
    },
    {
      title: 'Distroless container images',
      url: 'https://github.com/GoogleContainerTools/distroless',
      source: 'GoogleContainerTools (GitHub)',
      note: 'What distroless images contain, the available tags (nonroot, debug), and how to debug without a shell.',
    },
    {
      title: 'node (Docker Official Image)',
      url: 'https://hub.docker.com/_/node',
      source: 'Docker Hub',
      note: 'The official Node.js image variants (full, slim, alpine) and the caveats of each.',
    },
  ],
});
