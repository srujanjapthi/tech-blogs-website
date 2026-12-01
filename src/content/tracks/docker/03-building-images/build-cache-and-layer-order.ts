import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

/* ---------- Shared layout: Dockerfile steps as a column, top to bottom ---------- */

const STEP_X = 440;
const STEP_W = 300;
const STEP_H = 44;
const stepY = (i: number) => 50 + i * 82;

function step(id: string, i: number, label: string, sublabel: string, info: string): DiagramNode {
  return { id, label, sublabel, kind: 'generic', x: STEP_X, y: stepY(i), w: STEP_W, h: STEP_H, info };
}

const FROM_INFO = 'The base image. BuildKit can reuse everything built on it as long as `node:22-slim` still means the same image (the same digest) as last time.';
const WORKDIR_INFO = 'Creates `/app`. The instruction text and the step before it haven’t changed, so the cached result is still good.';
const NPM_INFO = 'Installs the dependencies listed in `package-lock.json`. This is the slow step: npm downloads and unpacks every package.';

const editCode: DiagramNode = {
  id: 'edit',
  label: 'src/notes.js',
  sublabel: 'one line changed',
  kind: 'file',
  x: 120,
  y: stepY(2),
  w: 170,
  info: 'Maya’s change: one line in one source file. She didn’t add or remove a dependency, so `package.json` and `package-lock.json` are exactly as before.',
};

/* Diagram 1: copy everything, then install */

const bFrom = step('from', 0, 'FROM node:22-slim', 'step 1/4', FROM_INFO);
const bWorkdir = step('workdir', 1, 'WORKDIR /app', 'step 2/4', WORKDIR_INFO);
const bCopyAll = step('copyall', 2, 'COPY . .', 'step 3/4: all project files', 'Copies the whole build context, `src/notes.js` included. Change any copied file, and this step’s checksum changes.');
const bNpm = step('npm', 3, 'RUN npm ci --omit=dev', 'step 4/4', NPM_INFO);

const badEdges: DiagramEdge[] = [
  { id: 'f-w', from: 'from', to: 'workdir' },
  { id: 'w-c', from: 'workdir', to: 'copyall' },
  { id: 'c-n', from: 'copyall', to: 'npm' },
  { id: 'e-c', from: 'edit', to: 'copyall', dashed: true },
];

/* Diagram 2: copy the package files, install, then copy the code */

const gFrom = step('from', 0, 'FROM node:22-slim', 'step 1/5', FROM_INFO);
const gWorkdir = step('workdir', 1, 'WORKDIR /app', 'step 2/5', WORKDIR_INFO);
const gCopyPkg: DiagramNode = {
  ...step('copypkg', 2, 'COPY package.json package-lock.json ./', 'step 3/5: the two package files', 'Copies only `package.json` and `package-lock.json`. Its checksum changes only when the dependencies change.'),
  w: 340,
};
const gNpm = step('npm', 3, 'RUN npm ci --omit=dev', 'step 4/5', NPM_INFO);
const gCopyAll = step('copyall', 4, 'COPY . .', 'step 5/5: the code', 'Copies the rest of the project. It changes on almost every build, and that’s fine: copying a few files takes a fraction of a second.');

const editCodeLow: DiagramNode = { ...editCode, y: stepY(4) };

const editLock: DiagramNode = {
  id: 'lock',
  label: 'package-lock.json',
  sublabel: 'redis package added',
  kind: 'file',
  x: 120,
  y: stepY(2),
  w: 190,
  hidden: true,
  info: 'Later, Maya runs `npm install redis` on her laptop. npm updates `package.json` and `package-lock.json`. This time the dependencies really did change.',
};

const goodEdges: DiagramEdge[] = [
  { id: 'f-w', from: 'from', to: 'workdir' },
  { id: 'w-p', from: 'workdir', to: 'copypkg' },
  { id: 'p-n', from: 'copypkg', to: 'npm' },
  { id: 'n-c', from: 'npm', to: 'copyall' },
  { id: 'e-c', from: 'edit', to: 'copyall', dashed: true },
  { id: 'l-p', from: 'lock', to: 'copypkg', dashed: true, hidden: true },
];

const editDiff = lines('src/notes.js', '@@ export function listNotes(db) @@', '-  const pageSize = 50;', '+  const pageSize = 100;');

const badDockerfile = `FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production

# Copy everything, then install
COPY . .
RUN npm ci --omit=dev

USER node
EXPOSE 3000
CMD ["node", "server.js"]`;

const goodDockerfile = `FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production

# 1. Only the dependency list (changes rarely)
COPY package.json package-lock.json ./
# 2. Install (slow, but now cached most of the time)
RUN npm ci --omit=dev
# 3. The code (changes on almost every build)
COPY . .

USER node
EXPOSE 3000
CMD ["node", "server.js"]`;

const cacheMountDockerfile = `# syntax=docker/dockerfile:1
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
# Keep npm's download cache between builds, outside the image
RUN --mount=type=cache,target=/root/.npm \\
    npm ci --omit=dev

COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 6:40 pm. Maya has changed one number in notes-api, the page size, from 50 to 100. She wants to try it in the image before she leaves, so she rebuilds. And Docker reinstalls every npm package, as if the project were brand new. Not one dependency changed.\n\nnotes-api is small, so she loses a few seconds. On an app with hundreds of packages, the same mistake costs a minute or more on every build, all day. The strange part is that the same lines in a slightly different order would make this rebuild take under a second.\n\nThe difference is the **build cache**. BuildKit remembers the result of every step it runs. Before running a step again, it checks whether an old result is still safe to reuse. Once you know the exact rules it uses, you can order a Dockerfile so the slow steps almost never run.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The tailor’s shelf',
      text: 'Meera orders a kurta from the tailor down the road. He works through his order slip from top to bottom: cut the body to her chest size, attach the sleeves, add the collar, sew on the buttons. He keeps each finished stage on a shelf, with her slip.\n\nA week later she asks for different buttons. He checks the slip, sees that every measurement is the same, takes the kurta off the shelf and redoes only the buttons. Ten minutes. But if her chest size changes, he has to cut a new body, and then the sleeves, collar and buttons all have to be done again, because they were stitched onto the old one. The sleeve measurements didn’t change. The sleeves get redone anyway.',
    },
    {
      kind: 'table',
      caption: 'Each part of the tailor’s routine has a partner in BuildKit.',
      columns: ['At the tailor', 'In BuildKit'],
      rows: [
        ['The order slip, read top to bottom', 'The Dockerfile'],
        ['Finished pieces kept on the shelf', 'The build cache'],
        ['Checking the measurements before reusing a piece', 'Comparing the instruction text and the checksums of copied files'],
        ['A new chest size means redoing everything stitched on after it', 'One cache miss makes every later step run again'],
        ['Buttons go last, because they change most often', 'The code goes last, because it changes most often'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Build cache', meaning: 'The results of earlier build steps, kept by BuildKit so it can reuse them instead of running the steps again.' },
        { term: 'Cache hit', meaning: 'BuildKit finds a valid earlier result for a step and reuses it. The build output marks the step `CACHED`.' },
        { term: 'Cache miss', meaning: 'No valid earlier result exists, so the step runs again. Also called **invalidating** the cache for that step.' },
        { term: 'Checksum', meaning: 'A short value computed from data, here from files. Change the files and the checksum changes, so comparing checksums tells BuildKit whether anything changed.' },
        { term: '.dockerignore', meaning: 'A file in the build context that lists files and folders the build must never receive.' },
        { term: 'Cache mount', meaning: 'A folder that BuildKit keeps between builds and attaches to a `RUN` step, such as npm’s download cache. Its contents never go into the image.' },
      ],
    },
    { kind: 'heading', text: 'The rules BuildKit follows' },
    {
      kind: 'text',
      text: 'BuildKit walks the Dockerfile from top to bottom, like the tailor reading his slip. At each step it asks one question: do I already have a result for exactly this step, built on exactly the same steps before it? What "exactly the same" means depends on the instruction.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**The base image must match.** `FROM node:22-slim` is reused while it resolves to the same image as last time.',
        '**The instruction text must match.** `RUN npm ci --omit=dev` and `RUN npm ci` are different steps, even though they look alike.',
        '**For `COPY` and `ADD`, the files must match.** BuildKit computes a checksum of the files being copied and compares it with the last build. A file’s modification time isn’t part of the checksum, so touching a file without changing it doesn’t cause a miss.',
        '**For `RUN`, only the command text counts.** BuildKit doesn’t look at what the command would download, so it doesn’t notice when a package registry has newer versions.',
        '**A miss cascades.** Docker’s documentation puts it plainly: "Once a layer changes, then all downstream layers need to be rebuilt as well." After the first miss, every later step runs again.',
      ],
    },
    {
      kind: 'text',
      text: 'Why rule 5? Each step’s result sits on top of the step before it. If a lower layer changed, a later command might produce different files, so its old result can’t be trusted any more. BuildKit doesn’t try to guess. It reruns, just as the tailor redoes the sleeves.\n\n**A step is reused only if it, and everything above it, is unchanged.**',
    },
    { kind: 'heading', text: 'A rebuild with the wrong order' },
    {
      kind: 'text',
      text: 'Here’s the Dockerfile many people write first. It copies the whole project, then installs. It works, and the first build is just as fast as a well-ordered one. The trouble starts on the second build.',
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'Copy everything, then install. Correct, but slow to rebuild.',
      code: badDockerfile,
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Rebuilding after a one-line code change: copy everything first',
        width: 800,
        height: 330,
        nodes: [editCode, bFrom, bWorkdir, bCopyAll, bNpm],
        edges: badEdges,
        steps: [
          {
            title: 'Maya changes one line',
            caption: 'Maya raises the page size in `src/notes.js` from 50 to 100 and runs the same `docker build` command again. No dependency changed.',
            focus: ['edit'],
            nodeState: { edit: { tone: 'warn', badge: 'edited' } },
            inspect: [{ label: 'git diff', language: 'text', content: editDiff }],
          },
          {
            title: 'FROM: same base image',
            caption: '`node:22-slim` still points to the same image as in the last build. So far, everything built on it can still come from the cache.',
            focus: ['from'],
            nodeState: { from: { tone: 'ok', badge: 'same digest' } },
            inspect: [{ label: 'Cache check', language: 'text', content: 'FROM node:22-slim\n  last build: sha256:be979e55…\n  now:        sha256:be979e55…\n-> reuse' }],
          },
          {
            title: 'WORKDIR: cache hit',
            caption: 'Same instruction text, built on the same step as before. BuildKit takes the old result off the shelf without running anything.',
            focus: ['workdir'],
            activeEdges: ['f-w'],
            nodeState: { from: { tone: 'ok' }, workdir: { tone: 'ok', badge: 'CACHED' } },
          },
          {
            title: 'COPY . .: the files changed',
            caption: 'BuildKit computes a checksum of every file this step copies. `src/notes.js` is one of them, so the checksum is different. Cache miss: this step runs again.',
            focus: ['edit', 'copyall'],
            activeEdges: ['e-c', 'w-c'],
            nodeState: { workdir: { tone: 'ok', badge: 'CACHED' }, copyall: { tone: 'warn', badge: 'MISS' } },
            packets: [{ path: ['edit', 'copyall'], label: 'new checksum', tone: 'event' }],
            inspect: [{ label: 'Cache check (simplified)', language: 'text', content: 'COPY . .\n  files:      server.js, src/, package.json, …\n  last build: checksum 41d0c7…\n  now:        checksum 9be35a…\n-> miss: copy the files again' }],
          },
          {
            title: 'RUN npm ci: same command, new parent',
            caption: 'The command text hasn’t changed, but the layer under it has. BuildKit can’t know whether the result would come out the same, so it runs `npm ci` again, and npm downloads every package.',
            focus: ['copyall', 'npm'],
            activeEdges: ['c-n'],
            nodeState: { copyall: { tone: 'warn', badge: 'MISS' }, npm: { tone: 'error', badge: 'runs again' } },
            packets: [{ path: ['copyall', 'npm'], label: 'cascade', tone: 'error' }],
            inspect: [{ label: 'Output of the step', language: 'text', content: 'added 18 packages, and audited 19 packages in 2s\n\nfound 0 vulnerabilities' }],
          },
          {
            title: 'The rebuild repeated the slow step',
            caption: 'A one-line change paid for a full reinstall. notes-api has only 18 packages, so here it costs a few seconds. An app with hundreds of packages pays a minute or more on every single build.',
            focus: ['from', 'workdir', 'copyall', 'npm'],
            nodeState: { from: { tone: 'ok' }, workdir: { tone: 'ok', badge: 'CACHED' }, copyall: { tone: 'warn', badge: 'MISS' }, npm: { tone: 'error', badge: 'runs again' } },
            inspect: [{ label: 'Build output (trimmed)', language: 'text', content: '=> [1/4] FROM docker.io/library/node:22-slim@…  0.0s\n=> CACHED [2/4] WORKDIR /app                   0.0s\n=> [3/4] COPY . .                              0.1s\n=> [4/4] RUN npm ci --omit=dev                 3.9s' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The fix: copy the dependency list first' },
    {
      kind: 'text',
      text: 'What does `npm ci` actually need? Only two files: `package.json` and `package-lock.json`. So copy those two first, install, and copy the rest of the code afterwards. That’s the order you saw in [Writing a Dockerfile](lesson:writing-a-dockerfile), and now you know why.',
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'Order steps from least to most frequently changed.',
      code: goodDockerfile,
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same change with dependency files copied first',
        width: 800,
        height: 410,
        nodes: [editCodeLow, editLock, gFrom, gWorkdir, gCopyPkg, gNpm, gCopyAll],
        edges: goodEdges,
        steps: [
          {
            title: 'The same one-line change',
            caption: 'Maya makes the same edit to `src/notes.js` and rebuilds, this time with the reordered Dockerfile.',
            focus: ['edit'],
            nodeState: { edit: { tone: 'warn', badge: 'edited' } },
            inspect: [{ label: 'git diff', language: 'text', content: editDiff }],
          },
          {
            title: 'FROM and WORKDIR: reused',
            caption: 'Nothing about the base image or the working folder changed. Both are reused, exactly as before.',
            focus: ['from', 'workdir'],
            activeEdges: ['f-w'],
            nodeState: { from: { tone: 'ok', badge: 'same digest' }, workdir: { tone: 'ok', badge: 'CACHED' } },
          },
          {
            title: 'COPY the package files: unchanged',
            caption: 'This step copies only `package.json` and `package-lock.json`. Neither file changed, so their checksum matches the last build. Cache hit.',
            focus: ['copypkg'],
            activeEdges: ['w-p'],
            nodeState: { workdir: { tone: 'ok', badge: 'CACHED' }, copypkg: { tone: 'ok', badge: 'CACHED' } },
            inspect: [{ label: 'Cache check (simplified)', language: 'text', content: 'COPY package.json package-lock.json ./\n  last build: checksum 7f12aa…\n  now:        checksum 7f12aa…\n-> reuse' }],
          },
          {
            title: 'RUN npm ci: reused',
            caption: 'Same command, built on the same unchanged layers. BuildKit reuses the `node_modules` layer from the last build. npm doesn’t run at all.',
            focus: ['npm'],
            activeEdges: ['p-n'],
            nodeState: { copypkg: { tone: 'ok', badge: 'CACHED' }, npm: { tone: 'ok', badge: 'CACHED' } },
          },
          {
            title: 'COPY . .: the only miss',
            caption: 'The code changed, so the last step misses and copies the project files again. Like the tailor’s buttons, it’s the last step, so the miss has nothing left to cascade into.',
            focus: ['edit', 'copyall'],
            activeEdges: ['e-c', 'n-c'],
            nodeState: { npm: { tone: 'ok', badge: 'CACHED' }, copyall: { tone: 'warn', badge: 'MISS' } },
            packets: [{ path: ['edit', 'copyall'], label: 'new checksum', tone: 'event' }],
          },
          {
            title: 'A rebuild in well under a second',
            caption: 'Only the cheap step ran. The build output shows the slow step marked `CACHED`.',
            focus: ['from', 'workdir', 'copypkg', 'npm', 'copyall'],
            nodeState: { from: { tone: 'ok' }, workdir: { tone: 'ok', badge: 'CACHED' }, copypkg: { tone: 'ok', badge: 'CACHED' }, npm: { tone: 'ok', badge: 'CACHED' }, copyall: { tone: 'warn', badge: 'MISS' } },
            inspect: [{ label: 'Build output (trimmed)', language: 'text', content: '=> CACHED [2/5] WORKDIR /app                     0.0s\n=> CACHED [3/5] COPY package.json package-lock…  0.0s\n=> CACHED [4/5] RUN npm ci --omit=dev            0.0s\n=> [5/5] COPY . .                                0.1s' }],
          },
          {
            title: 'Later: Maya adds a dependency',
            caption: 'A week later Maya runs `npm install redis` on her laptop, which updates both package files. Now the checksum of step 3 changes, so step 3 misses.',
            show: ['lock', 'l-p'],
            focus: ['lock', 'copypkg'],
            activeEdges: ['l-p'],
            nodeState: { lock: { tone: 'warn', badge: 'edited' }, copypkg: { tone: 'warn', badge: 'MISS' } },
            packets: [{ path: ['lock', 'copypkg'], label: 'new checksum', tone: 'event' }],
            inspect: [{ label: 'git diff --stat', language: 'text', content: ' package-lock.json | 64 ++++++++++++++++++++\n package.json      |  3 +-' }],
          },
          {
            title: 'npm ci runs again, and that is correct',
            caption: 'The miss cascades through `npm ci` and the final `COPY`. That’s exactly what you want: the dependencies really changed, so they must be installed again. The cache saved work only when it was safe.',
            focus: ['copypkg', 'npm', 'copyall'],
            activeEdges: ['p-n', 'n-c'],
            nodeState: { copypkg: { tone: 'warn', badge: 'MISS' }, npm: { tone: 'busy', badge: 'runs again' }, copyall: { tone: 'warn', badge: 'runs again' } },
            packets: [{ path: ['copypkg', 'npm', 'copyall'], label: 'cascade', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Docker’s documentation turns this into a general rule: order the instructions from less frequently changed to more frequently changed. Expensive steps that rarely change, such as installing system packages and dependencies, go near the top. The code goes near the bottom.\n\n**Slow and rarely changed at the top. Cheap and often changed at the bottom.**',
    },
    {
      kind: 'text',
      text: 'Now try it yourself. The lab’s notes-api has one extra step. Its code is written in TypeScript, a typed form of JavaScript, so `RUN npm run build` compiles it into plain JavaScript in `dist/` after the code is copied. Compiling needs the TypeScript compiler, a development dependency, so the lab installs with plain `npm ci`. The lab calls `package.json` and `package-lock.json` the **manifests**, because they list the dependencies. Its timings are illustrative.\n\nReorder the steps, change files, and watch which steps come from the cache.',
    },
    { kind: 'lab', lab: 'docker-build-cache' },
    { kind: 'heading', text: 'Keep the build context clean with .dockerignore' },
    {
      kind: 'text',
      text: 'Look at `COPY . .` once more. It copies everything in the build context, and on Maya’s laptop that includes things the image must never get. A `.dockerignore` file in the root of the context lists them. The client leaves matching files out before it sends anything, so the builder never even sees them.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'notes-api/.dockerignore. The syntax is similar to .gitignore. Lines starting with # are comments.',
      code: `# Installed inside the image by npm ci
node_modules

# Version control, logs and test output
.git
*.log
coverage

# Local secrets must never reach an image
.env`,
    },
    {
      kind: 'list',
      items: [
        '**`node_modules`**: without this line, `COPY . .` would copy Maya’s local `node_modules` over the one `npm ci` just built. Hers may contain packages compiled for macOS, which would break inside a Linux container.',
        '**`.git`**: the project’s full history. It can be large, the app doesn’t need it at run time, and it changes on every commit.',
        '**`.env`**: a local file of passwords and keys. A file copied into a layer stays readable in the image. [Configuration and Secrets](lesson:configuration-and-secrets) covers the safe way to pass secrets.',
        '**Logs and test output**: files that change constantly would cause a cache miss on `COPY . .` even when the code is the same.',
      ],
    },
    {
      kind: 'text',
      text: '**If the image doesn’t need a file, don’t let the build see it.**',
    },
    {
      kind: 'think',
      question: 'Maya’s Dockerfile has the good order, but every build still reruns `COPY . .`, even when she hasn’t touched any code. The cause is a `notes-api.log` file in the project folder. Why does it matter, and what’s the fix?',
      answer: 'The app writes to `notes-api.log` while it runs on her laptop, so the file changes all the time. `COPY . .` copies it, so the step’s checksum changes and the step misses on every build. Here the damage is small, because `COPY . .` is the last step. If anything expensive came after it, that step would rerun too. The fix is to add `*.log` to `.dockerignore`, so the file never enters the build context.',
    },
    { kind: 'heading', text: 'When the step must run anyway: cache mounts' },
    {
      kind: 'text',
      text: 'Good ordering makes `npm ci` rare, but sometimes it has to run, for example after a dependency change. Then npm downloads every package again, including the 18 it already downloaded last time. Why? The step starts again from the layer below it, and npm’s download cache folder, `/root/.npm`, isn’t in that layer.\n\nA **cache mount** keeps that folder between builds. You add it to one `RUN` instruction with `--mount=type=cache`. BuildKit attaches the folder while the command runs and keeps it afterwards, in the builder, never in the image.',
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'The same Dockerfile with a cache mount for npm. /root/.npm is npm’s cache folder for the root user, who runs this step.',
      code: cacheMountDockerfile,
    },
    {
      kind: 'text',
      text: 'Only the `RUN` line changed. When the step runs, npm finds its old downloads in `/root/.npm` and fetches only the packages it doesn’t have yet, such as the new `redis`. When the step finishes, the folder stays behind in the builder, ready for next time.',
    },
    {
      kind: 'table',
      caption: 'Two different caches. They work together.',
      columns: ['', 'Layer cache', 'Cache mount'],
      rows: [
        ['What it stores', 'The finished result of a whole step', 'A folder a tool uses while it runs, such as npm’s downloads'],
        ['When it helps', 'Nothing the step depends on changed, so the step is skipped', 'The step must run anyway, but the tool finds most of what it needs already downloaded'],
        ['In the image?', 'Yes, the layer is part of the image', 'No, never'],
        ['How to use it', 'Automatic; you control it with step order', 'Add `--mount=type=cache,target=<folder>` to a `RUN` line'],
        ['Where it lives', 'In the builder, plus the layers in the image', 'Only in the builder; a fresh CI machine starts with it empty'],
      ],
    },
    {
      kind: 'text',
      text: '**The layer cache skips a step. A cache mount makes a step that must run finish sooner.**',
    },
    { kind: 'heading', text: 'The cache doesn’t know the world changed' },
    {
      kind: 'text',
      text: 'Rule 4 has a downside. A step like `RUN apt-get update && apt-get install -y curl` stays cached for weeks, so security fixes published since then never reach your image. Docker’s documentation says it directly: "Rebuilding the image one week later will still get you the same packages as before." The same goes for the base image: if `node:22-slim` is already on the machine, the build keeps using that copy. It’s the tailor reusing last week’s piece because the slip reads the same, without asking whether the cloth shop got a better batch.\n\nTwo flags fix this. `--pull` checks the registry for a newer base image. `--no-cache` ignores the build cache and runs every step. Release builds often use both, so they pick up the latest patches.',
    },
    {
      kind: 'code',
      language: 'bash',
      code: `# Check for a newer base image, and rerun every step
docker build --pull --no-cache -t notes-api:1.4.2 .

# Clear the build cache to free disk space
docker builder prune`,
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'Build arguments affect the cache too. If an `ARG` value differs from the last build, the Dockerfile reference says the cache miss happens "upon its first usage, not its definition". So declare an `ARG` just before the steps that use it, not at the top. Then changing it won’t invalidate steps that don’t need it.',
    },
  ],
  takeaways: [
    'BuildKit reuses a step only if the step **and every step before it** are unchanged. After the first miss, every later step runs again.',
    'A `COPY` step misses when the **checksum of the copied files** changes. A `RUN` step misses only when its command text or an earlier step changes.',
    'Order a Dockerfile from **least to most frequently changed**: copy `package.json` and `package-lock.json`, run `npm ci`, then copy the code.',
    'A **`.dockerignore`** file keeps `node_modules`, `.git`, logs and secrets out of the build context and out of the image.',
    'A **cache mount** (`RUN --mount=type=cache`) keeps a tool’s download cache between builds, outside the image.',
    'The cache never notices new upstream versions. Use `--pull` and `--no-cache` when you want fresh packages.',
  ],
  explainIt:
    'BuildKit caches the result of each Dockerfile step. It reuses a step only when the instruction is the same and everything before it is the same; for `COPY` it also compares a checksum of the copied files. The first miss invalidates every later step. So I copy `package.json` and `package-lock.json` first, run `npm ci`, and copy the source code last. A code change then only reruns the final `COPY`, while the slow install stays cached. I add a `.dockerignore` for `node_modules`, `.git` and `.env`, and a cache mount for npm’s download cache so reinstalls are fast too.',
  references: [
    {
      title: 'Docker build cache',
      url: 'https://docs.docker.com/build/cache/',
      source: 'Docker Docs',
      note: 'A short introduction to how layers are cached and why one change rebuilds everything after it.',
    },
    {
      title: 'Build cache invalidation',
      url: 'https://docs.docker.com/build/cache/invalidation/',
      source: 'Docker Docs',
      note: 'The exact rules: how COPY checksums work, why RUN is matched by its text, and how to force a rebuild.',
    },
    {
      title: 'Optimize cache usage in builds',
      url: 'https://docs.docker.com/build/cache/optimize/',
      source: 'Docker Docs',
      note: 'Layer ordering, .dockerignore, bind mounts, cache mounts for common package managers, and external caches for CI.',
    },
    {
      title: 'Using the build cache',
      url: 'https://docs.docker.com/get-started/docker-concepts/building-images/using-the-build-cache/',
      source: 'Docker Docs',
      note: 'A beginner walkthrough with a Node.js app and real build output, before and after reordering.',
    },
  ],
});
