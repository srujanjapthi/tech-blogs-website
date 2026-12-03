import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

const REPO = 'registry.example.com/acme/notes-api';
const SHA = '9c4e7b1d2a8f40c6b3e15d7a90f26c84e1b3d5a7';
const DIGEST = 'sha256:4be1c0d97a3e…';

// ---------------------------------------------------------------------------
// Diagram 1: one push to main
// ---------------------------------------------------------------------------

const github: DiagramNode = {
  id: 'git',
  label: 'GitHub',
  sublabel: 'acme/notes',
  kind: 'git',
  x: 90,
  y: 90,
  w: 140,
  info: 'The repository with the notes-api code, its Dockerfile and the workflow file. A push or a pull request starts a workflow run.',
};

const runner: DiagramNode = {
  id: 'runner',
  label: 'Runner',
  sublabel: 'ubuntu-latest',
  kind: 'worker',
  x: 340,
  y: 90,
  w: 150,
  info: 'A fresh virtual machine that GitHub starts for this job and throws away afterwards. Docker is installed, but nothing from earlier runs is on it.',
};

const builder: DiagramNode = {
  id: 'builder',
  label: 'BuildKit',
  sublabel: 'Buildx builder',
  kind: 'container',
  x: 340,
  y: 260,
  w: 160,
  hidden: true,
  info: 'The builder that `docker/setup-buildx-action` starts as a container on the runner. It runs the Dockerfile, reads and writes the cache, and pushes to the registry.',
};

const ghaCache: DiagramNode = {
  id: 'cache',
  label: 'Actions cache',
  sublabel: 'type=gha',
  kind: 'cache',
  x: 90,
  y: 260,
  w: 150,
  info: 'GitHub’s cache storage for workflow runs. BuildKit keeps build layers here between runs, so a new runner doesn’t start from nothing.',
};

const registry: DiagramNode = {
  id: 'reg',
  label: 'Registry',
  sublabel: 'registry.example.com',
  kind: 'storage',
  x: 630,
  y: 90,
  w: 180,
  info: 'Acme’s private registry. Only runs on `main` push here, and every image is tagged with the commit it was built from.',
};

// ---------------------------------------------------------------------------
// Diagram 2: a pull request that fails its scan
// ---------------------------------------------------------------------------

const github2: DiagramNode = { ...github, y: 150 };
const runner2: DiagramNode = {
  ...runner,
  y: 150,
  info: 'A fresh runner for the pull request’s run. It builds, tests and scans exactly like a run on `main`, but has no reason to log in to the registry.',
};
const registry2: DiagramNode = {
  ...registry,
  y: 150,
  info: 'The registry. Pull request runs never push here, so nothing from an unreviewed branch can be deployed.',
};

// ---------------------------------------------------------------------------
// Diagram 3: promoting one digest
// ---------------------------------------------------------------------------

const deployJobs: DiagramNode = {
  id: 'git',
  label: 'GitHub',
  sublabel: 'deploy jobs',
  kind: 'git',
  x: 100,
  y: 200,
  w: 150,
  info: 'The deploy jobs of the same workflow run. They receive the image digest from the build job and pass it to each environment in turn.',
};

const lead: DiagramNode = {
  id: 'lead',
  label: 'Team lead',
  sublabel: 'approver',
  kind: 'user',
  x: 100,
  y: 345,
  w: 150,
  info: 'A required reviewer on the `production` environment. The production job waits until a reviewer approves it.',
};

const staging: DiagramNode = {
  id: 'staging',
  label: 'Staging server',
  sublabel: 'notes-staging',
  kind: 'server',
  x: 390,
  y: 90,
  w: 170,
  info: 'A copy of the notes app for final checks before production. It runs whatever digest the staging job hands it.',
};

const prod: DiagramNode = {
  id: 'prod',
  label: 'Prod server',
  sublabel: 'notes-prod',
  kind: 'server',
  x: 390,
  y: 310,
  w: 170,
  info: 'The server real users reach. It runs only digests that passed staging and were approved.',
};

const registry3: DiagramNode = {
  ...registry,
  x: 660,
  y: 200,
  info: 'The registry, holding the image built once by the main run. Both servers pull the same digest from here.',
};

// ---------------------------------------------------------------------------
// Code
// ---------------------------------------------------------------------------

const workflow = `name: notes-api image

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

env:
  IMAGE: ${REPO}

jobs:
  image:
    runs-on: ubuntu-latest
    outputs:
      digest: \${{ steps.push.outputs.digest }}
    steps:
      - uses: actions/checkout@v7

      # A BuildKit builder in a container, which can export cache
      - uses: docker/setup-buildx-action@v4

      # 1. Unit tests: build the "test" stage of the Dockerfile
      - name: Test
        uses: docker/build-push-action@v7
        with:
          context: .
          target: test
          cache-from: type=gha,scope=test
          cache-to: type=gha,scope=test,mode=max

      # 2. Build the image we ship, into the runner's own Docker
      - name: Build
        uses: docker/build-push-action@v7
        with:
          context: .
          load: true
          tags: \${{ env.IMAGE }}:\${{ github.sha }}
          cache-from: type=gha,scope=app
          cache-to: type=gha,scope=app,mode=max

      # 3. Fail on any high or critical CVE that has a fix
      - name: Scan
        uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          image-ref: \${{ env.IMAGE }}:\${{ github.sha }}
          severity: CRITICAL,HIGH
          ignore-unfixed: true
          exit-code: '1'

      # 4. Only on main: log in, then push the same build
      - name: Log in
        if: github.ref == 'refs/heads/main'
        uses: docker/login-action@v4
        with:
          registry: registry.example.com
          username: \${{ secrets.REGISTRY_USER }}
          password: \${{ secrets.REGISTRY_TOKEN }}

      - name: Push
        id: push
        if: github.ref == 'refs/heads/main'
        uses: docker/build-push-action@v7
        with:
          context: .
          push: true
          tags: \${{ env.IMAGE }}:\${{ github.sha }}
          cache-from: type=gha,scope=app`;

const deployJobsYaml = `  deploy-staging:
    needs: image
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - uses: actions/checkout@v7
      - run: ./deploy.sh staging "$IMAGE@\${{ needs.image.outputs.digest }}"

  deploy-production:
    needs: [image, deploy-staging]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production        # has required reviewers
    steps:
      - uses: actions/checkout@v7
      - run: ./deploy.sh production "$IMAGE@\${{ needs.image.outputs.digest }}"`;

const registryCache = `          cache-from: type=registry,ref=${REPO}:buildcache
          cache-to: type=registry,ref=${REPO}:buildcache,mode=max`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Thursday, and notes-api 1.5.0 has been live for two hours when Kabir finds a bug nobody can reproduce. The code on `main` doesn’t have it. After some digging, Maya works it out. She built 1.5.0 on her laptop and pushed it from there. Her working copy held a half-finished change she hadn’t committed. She’d also skipped the tests and the scan, because it was late.\n\nNothing was wrong with Docker. The problem was the process: an image’s contents depended on whose laptop built it, and on how tired they were.\n\nThe fix is to take people out of the build. A machine builds every image from a commit, runs the same checks every time, and only pushes what passed. That machine is a CI pipeline.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A printing press',
      text: 'Think of how a newspaper goes to print. Only the final, approved pages go to the press, never a reporter’s draft. A proof copy is printed and read by a proofreader. A legal check looks for anything that can’t be printed. Every copy carries the edition number. The typeset plates are kept, so tomorrow’s run only resets what changed. And every shop gets copies from the same run; no shop reprints its own.',
    },
    {
      kind: 'table',
      caption: 'The printing press, part by part.',
      columns: ['At the press', 'In the pipeline'],
      rows: [
        ['Only approved pages go to the press', 'Only commits on `main` are pushed'],
        ['The proof copy and the proofreader', 'Building the image and running the tests in it'],
        ['The legal check', 'The vulnerability scan'],
        ['The edition number on every copy', 'The commit SHA as the image tag'],
        ['Plates kept for the next run', 'The build cache, saved between runs'],
        ['Every shop gets the same run', 'Every environment runs the same digest'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Workflow', meaning: 'A YAML file in `.github/workflows/` that tells GitHub Actions when to run and what to do.' },
        { term: 'Job and step', meaning: 'A job is a list of steps that run in order on one machine. A step runs a command or an action.' },
        { term: 'Runner', meaning: 'The machine that runs a job. GitHub’s hosted runners are fresh virtual machines, thrown away after each job.' },
        { term: 'Action', meaning: 'A reusable step someone has published, used with `uses: owner/name@version`.' },
        { term: 'Commit SHA', meaning: 'The 40-character ID Git gives each commit, such as `9c4e7b1d…`. It names one exact version of the code.' },
        { term: 'Promotion', meaning: 'Moving a build that passed one environment on to the next, without building it again.' },
      ],
    },
    { kind: 'heading', text: 'What the pipeline must do' },
    {
      kind: 'text',
      text: 'The general shape of CI/CD, with environments and gates, is in [CI/CD and environments](lesson:system-design/ci-cd-and-environments). Here we build the Docker part for notes-api. It has five things to do, in this order.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Build** the image from the exact commit, with a cache so it stays fast.',
        '**Test** inside the image, so the tests see what production will run.',
        '**Scan** for known vulnerabilities, and stop on serious ones.',
        '**Push** only from `main`, tagged with the commit SHA.',
        '**Promote** the pushed image by its digest, from staging to production.',
      ],
    },
    { kind: 'heading', text: 'The workflow file' },
    {
      kind: 'text',
      text: 'Here’s the whole thing for GitHub Actions. It lives at `.github/workflows/image.yml` in the notes repository. Read it once from top to bottom; the walk-through comes after.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: '.github/workflows/image.yml: build, test, scan and, on main only, push.',
      code: workflow,
    },
    {
      kind: 'list',
      items: [
        '**`on`** runs the workflow for every pull request and every push to `main`. **`permissions`** gives the job’s token read access to the code and nothing more.',
        '**`actions/checkout`** puts the commit on the runner. With `context: .`, the build uses those files, the same files the rest of the job sees.',
        '**`docker/setup-buildx-action`** starts a BuildKit builder in a container. That builder can save its cache to GitHub’s cache storage. The builder built into Docker can do that only when Docker uses the containerd image store, so starting our own builder means the job doesn’t depend on how the runner’s Docker is set up.',
        '**Test** builds the `test` stage from [Multi-stage builds](lesson:multi-stage-builds). Its last instruction is `RUN npm test`, so a failing test fails the build, and the job stops.',
        '**Build** builds the final stage and, with `load: true`, puts the image into the runner’s Docker. It isn’t pushed yet.',
        '**Scan** checks that local image with Trivy. `exit-code: \'1\'` fails the step on any critical or high finding; `ignore-unfixed` skips findings that have no fixed version yet, since you can’t act on those today.',
        '**Log in** and **Push** run only when `github.ref` is `refs/heads/main`. The push step builds again, but every layer comes from the cache of the build that was just tested and scanned, so it only uploads.',
      ],
    },
    {
      kind: 'text',
      text: '**One file in the repository decides how every image is made, and it’s reviewed like any other code.**',
    },
    { kind: 'heading', text: 'One push to main, step by step' },
    {
      kind: 'text',
      text: 'Maya merges a pull request that fixes the export feature. Here’s the run it starts.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One push to main, from commit to registry',
        width: 800,
        height: 340,
        nodes: [github, runner, builder, ghaCache, registry],
        edges: [
          { id: 'g-r', from: 'git', to: 'runner' },
          { id: 'r-b', from: 'runner', to: 'builder', hidden: true },
          { id: 'b-c', from: 'builder', to: 'cache', hidden: true },
          { id: 'b-reg', from: 'builder', to: 'reg', hidden: true },
        ],
        steps: [
          {
            title: 'A merge lands on main',
            caption: 'The merge creates commit `9c4e7b1` on `main`. GitHub matches it to `on: push: branches: [main]`, starts a fresh runner and gives it the `image` job.',
            focus: ['git', 'runner'],
            activeEdges: ['g-r'],
            nodeState: { runner: { tone: 'busy', badge: 'job started' } },
            packets: [{ path: ['git', 'runner'], label: 'push: main', tone: 'event' }],
            inspect: [{ label: 'The run', content: lines('event:   push', 'ref:     refs/heads/main', `sha:     ${SHA}`) }],
          },
          {
            title: 'Check out the exact commit',
            caption: '`actions/checkout` fetches the code at exactly this commit. The runner is empty otherwise: no images, no layers, nothing from yesterday’s runs.',
            focus: ['git', 'runner'],
            activeEdges: ['g-r'],
            nodeState: { runner: { tone: 'busy', badge: 'checkout' } },
            packets: [{ path: ['git', 'runner'], label: 'code @ 9c4e7b1', tone: 'data' }],
          },
          {
            title: 'Start a BuildKit builder',
            caption: '`setup-buildx-action` starts BuildKit in a container on the runner and makes it the default builder for the job.',
            show: ['builder', 'r-b'],
            focus: ['runner', 'builder'],
            activeEdges: ['r-b'],
            nodeState: { builder: { tone: 'ok', badge: 'ready' } },
            packets: [{ path: ['runner', 'builder'], label: 'create builder' }],
            inspect: [{ label: 'Runner log (trimmed)', content: lines('$ docker buildx create --driver docker-container --use', '$ docker buildx inspect --bootstrap', 'Driver:   docker-container', 'Status:   running') }],
          },
          {
            title: 'Fetch the cache',
            caption: 'The Test step asks GitHub’s cache for layers saved by earlier runs in the `test` scope. Yesterday’s `npm ci` layer is there, because `package-lock.json` hasn’t changed.',
            show: ['b-c'],
            focus: ['builder', 'cache'],
            activeEdges: ['b-c'],
            packets: [
              { path: ['builder', 'cache'], label: 'cache-from' },
              { path: ['cache', 'builder'], label: 'cached layers', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Build the test stage: tests pass',
            caption: 'BuildKit reuses the cached dependency layers, copies the new code and runs `npm test` inside the build. All tests pass, so the step succeeds.',
            focus: ['runner', 'builder'],
            activeEdges: ['r-b'],
            nodeState: { builder: { tone: 'ok', badge: 'tests pass' } },
            inspect: [
              {
                label: 'Build output (trimmed)',
                content: lines(
                  '#9 [test 4/6] RUN npm ci',
                  '#9 CACHED',
                  '#11 [test 6/6] RUN npm test',
                  '#11 3.204 # pass 24',
                  '#11 3.204 # fail 0',
                  '#11 DONE 3.6s',
                ),
              },
            ],
          },
          {
            title: 'Save the test cache',
            caption: 'Before the Test step ends, it exports its layers to GitHub’s cache in the `test` scope. `mode=max` saves the layers of every stage it built, so the next run can reuse them all.',
            focus: ['builder', 'cache'],
            activeEdges: ['b-c'],
            packets: [{ path: ['builder', 'cache'], label: 'cache-to test', tone: 'data' }],
            inspect: [{ label: 'Cache scopes', content: lines('scope=test   layers for the test stage   saved', 'scope=app    layers for the final image') }],
          },
          {
            title: 'Build the image and load it',
            caption: 'The Build step reads the `app` scope the same way, rebuilds only what the new code changed, and loads the image into the runner’s Docker, tagged with the full commit SHA. Nothing has left the runner yet.',
            focus: ['runner', 'builder', 'cache'],
            activeEdges: ['b-c', 'r-b'],
            nodeState: { runner: { badge: 'image loaded' } },
            packets: [
              { path: ['builder', 'cache'], label: 'cache-from app' },
              { path: ['cache', 'builder'], label: 'cached layers', tone: 'response', delay: 1 },
              { path: ['builder', 'runner'], label: 'image (load)', tone: 'data', delay: 2 },
            ],
            inspect: [{ label: 'Image on the runner', content: lines(`${REPO}`, `  :${SHA}`) }],
          },
          {
            title: 'Save the app cache',
            caption: 'The Build step exports its layers to the `app` scope, including the earlier `deps` stage, thanks to `mode=max`. Each build has its own scope, so neither overwrites the other.',
            focus: ['builder', 'cache'],
            activeEdges: ['b-c'],
            packets: [{ path: ['builder', 'cache'], label: 'cache-to app', tone: 'data' }],
            inspect: [{ label: 'Cache scopes', content: lines('scope=test   layers for the test stage   saved', 'scope=app    layers for the final image  saved') }],
          },
          {
            title: 'Scan the image: clean',
            caption: 'Trivy lists every package in the loaded image and checks it against vulnerability databases. No critical or high finding with a fix, so the step exits with 0.',
            focus: ['runner'],
            nodeState: { runner: { tone: 'ok', badge: 'scan clean' } },
            inspect: [{ label: 'Trivy (trimmed)', content: 'Total: 0 (HIGH: 0, CRITICAL: 0)' }],
          },
          {
            title: 'On main, so log in and push',
            caption: 'The `if` conditions are true, so the runner logs in and the Push step runs. Every layer is a cache hit, so the build takes seconds. Only layers the registry lacks are uploaded, and it answers with the digest.',
            show: ['b-reg'],
            focus: ['builder', 'reg'],
            activeEdges: ['b-reg'],
            nodeState: { reg: { tone: 'ok', badge: 'stored' } },
            packets: [
              { path: ['builder', 'reg'], label: 'push :9c4e7b1d…', tone: 'data' },
              { path: ['reg', 'builder'], label: 'digest', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Step output', content: lines(`tag:     ${REPO}:9c4e7b1d…`, `digest:  ${DIGEST}`) }],
          },
          {
            title: 'Green on GitHub, digest handed on',
            caption: 'The job finishes and GitHub marks commit `9c4e7b1` green. The digest becomes the job’s output for the deploy jobs. From commit to registry, no person touched the image.',
            focus: ['git', 'runner', 'reg'],
            activeEdges: ['g-r'],
            nodeState: { runner: { tone: 'ok', badge: 'done' }, reg: { tone: 'ok', badge: 'stored' } },
            packets: [{ path: ['runner', 'git'], label: 'success', tone: 'response' }],
            inspect: [{ label: 'Job output', content: `digest: ${DIGEST}` }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Every image in the registry now comes from a commit, passed the same checks, and says which commit it is.**',
    },
    { kind: 'heading', text: 'A cache for a machine that forgets' },
    {
      kind: 'text',
      text: 'On her laptop, Maya’s rebuilds take seconds, thanks to the [build cache](lesson:build-cache-and-layer-order). A hosted runner has no such memory. Each job gets a fresh machine, so without help every run reinstalls every dependency from scratch.\n\nBuildKit can export its cache to somewhere that outlives the runner, and import it on the next run. `cache-to` says where to save; `cache-from` says where to look. Two places are common.',
    },
    {
      kind: 'table',
      caption: 'Where the cache can live. Both are the plates kept for the next print run.',
      columns: ['Backend', 'Where it lives', 'Good to know'],
      rows: [
        ['`type=gha`', 'GitHub Actions’ own cache storage', 'Works only inside GitHub Actions. By default 10 GB per repository; entries not used for 7 days are removed, and the least recently used go first when the repository is full. A run can read caches from its own branch and the default branch, and a pull request also from its base branch.'],
        ['`type=registry`', 'A separate image tag in your registry, such as `notes-api:buildcache`', 'Works with any CI system and has no 7-day limit. Every run needs registry credentials, even to read, unless the cache image is public.'],
      ],
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'The registry backend, as it would appear in a build step’s `with:` block.',
      code: registryCache,
    },
    {
      kind: 'text',
      text: 'Two settings matter. **`mode`** decides how much is saved. The default, `min`, saves only the layers of the final image. `mode=max` also saves the layers of earlier stages, such as the `deps` stage where `npm ci` runs, which is usually what you want for a multi-stage build.\n\n**`scope`** names the cache entry. Builds that share a scope overwrite each other’s cache. That’s why the test build and the app build each have their own; with one shared scope, the app build’s export would replace the test build’s, and the next run’s test stage would miss its cache.',
    },
    {
      kind: 'think',
      question: 'The Push step builds the image a second time. Why is that cheap, and why doesn’t it risk pushing something different from what was scanned?',
      answer: 'It runs on the same builder, a few seconds after the Build step, with the same commit, the same Dockerfile and the same build options. BuildKit finds every step in its cache, so no instruction runs again: it reuses the exact layers the Build step produced and only uploads them. Nothing had a chance to change in between. Docker’s own guide for testing before pushing uses this same pattern. The one thing to avoid is changing build options between the two steps, such as a different `target` or extra build arguments, because then the cache would miss and you’d push a different build.',
    },
    { kind: 'heading', text: 'Tests inside the image' },
    {
      kind: 'text',
      text: 'Why test inside a container instead of running `npm test` straight on the runner? Because the runner isn’t production. It has its own Node.js version and its own system libraries. A test stage in the Dockerfile uses the Node.js image the Dockerfile names and installs from the same lockfile, the same way on every runner. The proofreader reads the proof copy, not a different book.\n\nUnit tests fit in a build stage. Tests that need a real database don’t: a build can’t start other containers. For those, start the app and its dependencies on the runner with `docker compose up -d --wait`, which returns once every service is running, and healthy if it has a healthcheck. Then run the test suite against it. [Docker Compose](lesson:docker-compose) covers healthchecks.\n\n**Test the image you’ll ship, not the machine that builds it.**',
    },
    { kind: 'heading', text: 'Tag with the commit' },
    {
      kind: 'text',
      text: 'Each pushed image is tagged with `github.sha`, the full commit SHA. That makes the image answer the question Kabir couldn’t answer on Thursday: which code is this? Look at the tag, then `git show` that commit.\n\nAvoid `latest` as the thing you deploy. As [Tags and registries](lesson:tags-and-registries) showed, it moves with every push, so two servers can pull “the same” tag and get different code. Human-friendly tags such as `1.5.0` are fine to add for a release. The commit tag is the one the pipeline relies on, and the digest is the one servers run.',
    },
    { kind: 'heading', text: 'Scan, and pin what you run' },
    {
      kind: 'text',
      text: 'The scan step is the legal check from [Container security](lesson:container-security), now automatic. It runs **before** the push, against the loaded image, so a vulnerable image never reaches the registry.\n\nLook closely at how the Trivy action is referenced: by a full commit SHA, with the version in a comment. A version tag is just a Git tag. Unless the release is protected by GitHub’s immutable releases, whoever controls the repository can move the tag to different code. A commit SHA can’t be moved. Every action you use runs inside your job, next to your secrets.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'When the scanner itself was attacked',
      text: 'On March 19, 2026, an attacker using compromised credentials force-pushed 76 of the 77 version tags of `aquasecurity/trivy-action` to malicious commits. For about 12 hours, workflows that referenced those tags ran code that searched the runner for secrets, such as cloud keys, SSH keys and Docker login files, and sent them to the attacker. Aqua Security’s advisory (GHSA-69fq-xp46-6x23) recommends pinning actions to full commit SHAs and rotating any secrets those pipelines could reach. Of the version tags, only `0.35.0`, protected by GitHub’s immutable releases, was untouched.',
    },
    {
      kind: 'text',
      text: 'The Docker actions in the workflow use major version tags (`@v4`, `@v7`), as their own documentation shows. That’s convenient, and it trusts the publisher. Many teams pin every third-party action to a commit SHA and let Dependabot or Renovate open pull requests to move the pins forward.\n\n**Scan before you push, and pin the actions that touch your secrets.**',
    },
    { kind: 'heading', text: 'Push only from main' },
    {
      kind: 'text',
      text: 'Pull requests run the same workflow, but `github.ref` there looks like `refs/pull/57/merge`, so the login and push steps are skipped. A pull request gets the full proof and the legal check, but nothing it builds goes to the press.\n\nThat matters for two reasons. Only reviewed, merged code becomes a deployable image. And the registry password never needs to be available to unreviewed code. GitHub adds its own protection: workflows triggered by pull requests from forks don’t receive the repository’s secrets at all.\n\nHere’s Kabir’s pull request, which upgrades a library to a version with a known flaw.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A pull request that fails its scan',
        width: 800,
        height: 300,
        nodes: [github2, runner2, registry2],
        edges: [{ id: 'g-r', from: 'git', to: 'runner' }],
        steps: [
          {
            title: 'Kabir opens a pull request',
            caption: 'The pull request triggers `on: pull_request`. A fresh runner gets the same `image` job, with `github.ref` set to `refs/pull/57/merge`.',
            focus: ['git', 'runner'],
            activeEdges: ['g-r'],
            nodeState: { runner: { tone: 'busy', badge: 'job started' } },
            packets: [{ path: ['git', 'runner'], label: 'pull_request', tone: 'event' }],
            inspect: [{ label: 'The run', content: lines('event:   pull_request', 'ref:     refs/pull/57/merge') }],
          },
          {
            title: 'Build and tests pass',
            caption: 'The build reads the cache that `main` saved, so it’s fast. The tests pass: the new library version works as the code expects.',
            focus: ['runner'],
            nodeState: { runner: { tone: 'ok', badge: 'tests pass' } },
          },
          {
            title: 'The scan finds a critical CVE',
            caption: 'Trivy finds a critical vulnerability in the upgraded library, and a fixed version exists. The report names the library, the installed version and the fixed one. The step exits with 1.',
            focus: ['runner'],
            nodeState: { runner: { tone: 'error', badge: '1 critical' } },
            inspect: [{ label: 'Trivy (trimmed)', content: lines('Total: 1 (HIGH: 0, CRITICAL: 1)', '', 'Error: Process completed with exit code 1.') }],
          },
          {
            title: 'Nothing reaches the registry',
            caption: 'A failed step stops the job, and the push steps wouldn’t run on a pull request anyway. The registry never sees this image.',
            focus: ['runner', 'reg'],
            nodeState: { runner: { tone: 'error', badge: 'job failed' }, reg: { tone: 'ok', badge: 'untouched' } },
          },
          {
            title: 'The check goes red',
            caption: 'GitHub marks the pull request’s check as failed. With branch protection requiring this check, the merge button stays disabled.',
            focus: ['git', 'runner'],
            activeEdges: ['g-r'],
            nodeState: { git: { tone: 'error', badge: 'check failed' } },
            packets: [{ path: ['runner', 'git'], label: 'failure', tone: 'error' }],
          },
          {
            title: 'Fix, and the check goes green',
            caption: 'Kabir moves to the fixed version and pushes. The new run builds, tests and scans clean. The check turns green, and still nothing is pushed: that happens after the merge, from `main`.',
            focus: ['git', 'runner', 'reg'],
            activeEdges: ['g-r'],
            nodeState: { runner: { tone: 'ok', badge: 'scan clean' }, git: { tone: 'ok', badge: 'check passed' }, reg: { badge: 'untouched' } },
            packets: [
              { path: ['git', 'runner'], label: 'new commit', tone: 'event' },
              { path: ['runner', 'git'], label: 'success', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Pull requests prove a change is safe to ship. Only main ships it.**',
    },
    { kind: 'heading', text: 'Promote by digest' },
    {
      kind: 'text',
      text: 'The push step’s output includes the image’s **digest**, the `sha256:` fingerprint that names these exact bytes. The workflow passes it to later jobs as `needs.image.outputs.digest`. From here on, nothing is built again. Each environment receives the same digest, the way every shop gets copies from the same print run.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'Two more jobs for the same workflow. `deploy.sh` stands for whatever Acme uses to update a server.',
      code: deployJobsYaml,
    },
    {
      kind: 'text',
      text: '`needs` orders the jobs: staging waits for the image, production waits for staging. `environment: production` attaches the job to a GitHub environment whose required reviewers must approve before it starts. Each deploy passes `$IMAGE@sha256:…`, never a tag, so what runs in production is byte for byte what ran in staging.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One digest, staging then production',
        width: 800,
        height: 400,
        nodes: [deployJobs, lead, staging, prod, registry3],
        edges: [
          { id: 'g-s', from: 'git', to: 'staging' },
          { id: 'g-p', from: 'git', to: 'prod' },
          { id: 's-reg', from: 'staging', to: 'reg' },
          { id: 'p-reg', from: 'prod', to: 'reg' },
          { id: 'l-g', from: 'lead', to: 'git' },
        ],
        steps: [
          {
            title: 'The build job hands over a digest',
            caption: 'The `image` job pushed the image and set its output to the digest. Neither deploy job will build anything; they only pass this value on.',
            focus: ['git', 'reg'],
            nodeState: { git: { badge: '4be1c0d9…' }, reg: { tone: 'ok', badge: 'stored' } },
            inspect: [{ label: 'Job output', content: `digest: ${DIGEST}` }],
          },
          {
            title: 'Deploy to staging',
            caption: 'The staging job runs `deploy.sh` with the image reference by digest. The staging server is told exactly which bytes to run.',
            focus: ['git', 'staging'],
            activeEdges: ['g-s'],
            nodeState: { staging: { tone: 'busy', badge: 'deploying' } },
            packets: [{ path: ['git', 'staging'], label: 'deploy @4be1…' }],
            inspect: [{ label: 'Deploy job', content: lines('$ ./deploy.sh staging \\', `    "${REPO}@${DIGEST}"`) }],
          },
          {
            title: 'Staging pulls that digest',
            caption: 'The server pulls by digest from the registry and starts the new container. If someone had moved a tag in the meantime, it wouldn’t matter.',
            focus: ['staging', 'reg'],
            activeEdges: ['s-reg'],
            nodeState: { staging: { tone: 'ok', badge: 'running 4be1…' } },
            packets: [
              { path: ['staging', 'reg'], label: 'pull @4be1…' },
              { path: ['reg', 'staging'], label: 'layers', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Smoke tests pass',
            caption: '`deploy.sh` waits for `/healthz` and tries a couple of key requests, then the staging job succeeds. The production job is next, but its environment has required reviewers, so it waits.',
            focus: ['git', 'staging'],
            activeEdges: ['g-s'],
            nodeState: { staging: { tone: 'ok', badge: 'healthy' }, git: { tone: 'busy', badge: 'awaiting review' } },
            packets: [{ path: ['staging', 'git'], label: 'healthy', tone: 'response' }],
          },
          {
            title: 'The team lead approves',
            caption: 'The lead reviews the run, sees the same digest that passed staging, and approves. The approval is recorded on the run.',
            focus: ['lead', 'git'],
            activeEdges: ['l-g'],
            nodeState: { git: { tone: 'ok', badge: 'approved' } },
            packets: [{ path: ['lead', 'git'], label: 'approve', tone: 'request' }],
          },
          {
            title: 'Deploy the same digest to production',
            caption: 'The production job passes the very same reference. No rebuild, no new tag, no chance for different bytes.',
            focus: ['git', 'prod'],
            activeEdges: ['g-p'],
            nodeState: { prod: { tone: 'busy', badge: 'deploying' } },
            packets: [{ path: ['git', 'prod'], label: 'deploy @4be1…' }],
            inspect: [{ label: 'Deploy job', content: lines('$ ./deploy.sh production \\', `    "${REPO}@${DIGEST}"`) }],
          },
          {
            title: 'Production pulls the same bytes',
            caption: 'The production server pulls the same digest. Layers are content-addressed, so it gets exactly what staging tested.',
            focus: ['prod', 'reg'],
            activeEdges: ['p-reg'],
            nodeState: { prod: { tone: 'ok', badge: 'running 4be1…' } },
            packets: [
              { path: ['prod', 'reg'], label: 'pull @4be1…' },
              { path: ['reg', 'prod'], label: 'layers', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'One build, two environments',
            caption: 'Staging and production run one image, built once from commit `9c4e7b1`. Rolling back means deploying the previous digest the same way.',
            focus: ['staging', 'prod', 'reg'],
            nodeState: { staging: { tone: 'ok', badge: 'running 4be1…' }, prod: { tone: 'ok', badge: 'running 4be1…' } },
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why not keep it simpler: push the image as `notes-api:latest` and have each server pull `latest`?',
      answer: 'Because `latest` names whatever was pushed last, not what was tested. If a new merge lands between the staging deploy and the production approval, production would pull a newer image that staging never saw. Two production servers pulling at different times could even run different code. A digest can’t change, so promotion by digest guarantees production runs the tested bytes. It also makes rollback precise: deploy the previous digest. The commit tag gives people a readable name; the digest is what machines deploy.',
    },
    {
      kind: 'text',
      text: '**Build once, then move that one digest forward. Never rebuild on the way to production.**',
    },
  ],
  takeaways: [
    'Let CI build every image from a commit, run the same checks each time, and push only what passed, so no image depends on whose laptop built it.',
    'Use `docker/setup-buildx-action`, `docker/login-action` and `docker/build-push-action`, and save the build cache outside the runner with `type=gha` or `type=registry`, `mode=max`, and one `scope` per build.',
    'Run tests inside the image, for example as a `test` build stage, and scan the loaded image before anything is pushed.',
    'Push only from `main`, tag images with the commit SHA, and pin third-party actions to commit SHAs.',
    'Promote by digest: pass the pushed digest to every environment instead of rebuilding or relying on a moving tag.',
  ],
  explainIt:
    'Only CI builds our images, never a laptop. On every pull request and every push to main, a GitHub Actions job checks out the commit, starts a BuildKit builder with setup-buildx-action, and builds with build-push-action. It first builds the Dockerfile’s test stage, so the tests run with the Node.js image the Dockerfile names and the same lockfile. Then it builds the final image, loads it, and scans it with Trivy, failing on fixable high or critical CVEs. The build cache is exported to the GitHub Actions cache with mode=max, so fresh runners stay fast. Only on main does the job log in and push, tagged with the commit SHA. The push returns a digest, and the deploy jobs pass that same digest to staging and then, after approval, to production.',
  references: [
    {
      title: 'docker/build-push-action',
      url: 'https://github.com/docker/build-push-action',
      source: 'Docker on GitHub',
      note: 'Every input and output of the build action, with examples for caching, multi-platform builds and pushing.',
    },
    {
      title: 'GitHub Actions cache',
      url: 'https://docs.docker.com/build/cache/backends/gha/',
      source: 'Docker documentation',
      note: 'The `type=gha` cache backend: its parameters, `mode`, `scope` and access rules.',
    },
    {
      title: 'Test before push with GitHub Actions',
      url: 'https://docs.docker.com/build/ci/github-actions/test-before-push/',
      source: 'Docker documentation',
      note: 'Docker’s own pattern for loading an image, testing it, and pushing from cache.',
    },
    {
      title: 'Dependency caching reference',
      url: 'https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching',
      source: 'GitHub Docs',
      note: 'Cache size limits, eviction and which branches a run can read caches from.',
    },
    {
      title: 'Trivy GitHub Actions compromise (GHSA-69fq-xp46-6x23)',
      url: 'https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23',
      source: 'Aqua Security advisory on GitHub',
      note: 'What happened in March 2026, which versions were affected, and why to pin actions by commit SHA.',
    },
  ],
});
