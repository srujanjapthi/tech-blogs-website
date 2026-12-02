import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: from a branch to main ---------- */

const developer: DiagramNode = {
  id: 'developer',
  label: 'Developer',
  sublabel: 'your laptop',
  kind: 'user',
  x: 100,
  y: 150,
  info: 'Priya, writing the change. Her laptop is where code is written, not where it’s built for release or deployed from.',
};

const gitHost: DiagramNode = {
  id: 'git',
  label: 'Git host',
  sublabel: 'repo + PRs',
  kind: 'git',
  x: 400,
  y: 150,
  info: 'The shared home of the code, such as GitHub, GitLab, Bitbucket or a self-hosted server. It stores branches and pull requests, and enforces the rules on `main`. It also notifies other systems when something changes.',
};

const ciServer: DiagramNode = {
  id: 'ci',
  label: 'CI system',
  sublabel: 'runs checks',
  kind: 'worker',
  x: 680,
  y: 75,
  info: 'Continuous integration: builds and tests every change automatically and reports the result back on the pull request.',
};

const reviewer: DiagramNode = {
  id: 'reviewer',
  label: 'Reviewer',
  sublabel: 'a teammate',
  kind: 'user',
  x: 680,
  y: 225,
  info: 'Another engineer who reads the change. Automated checks catch broken code. A reviewer catches unclear, risky or misguided code.',
};

const prEdges: DiagramEdge[] = [
  { id: 'd-g', from: 'developer', to: 'git' },
  { id: 'g-ci', from: 'git', to: 'ci' },
  { id: 'r-g', from: 'reviewer', to: 'git' },
];

/* ---------- Diagram 2: inside one CI run ---------- */

const gitHost2: DiagramNode = { ...gitHost, x: 95, y: 100 };

const orchestrator: DiagramNode = {
  id: 'orch',
  label: 'CI orchestrator',
  sublabel: 'jobs + queue',
  kind: 'service',
  x: 360,
  y: 100,
  w: 164,
  info: 'The brain of the CI system. It receives webhooks, reads the pipeline file from the repository, creates jobs, queues them, and records every result.',
};

const runner: DiagramNode = {
  id: 'runner',
  label: 'Build runner',
  sublabel: 'fresh, isolated',
  kind: 'worker',
  x: 360,
  y: 250,
  w: 150,
  info: 'A worker machine that executes one job at a time. Good setups start every job in a clean container or virtual machine, so one build cannot leave anything behind that changes the next.',
};

const packages: DiagramNode = {
  id: 'pkgs',
  label: 'Package registry',
  sublabel: 'dependencies',
  kind: 'storage',
  x: 650,
  y: 100,
  w: 172,
  info: 'Where third-party libraries come from, such as the npm registry, PyPI or Maven Central, or a company mirror of them.',
};

const imageRegistry2: DiagramNode = {
  id: 'registry',
  label: 'Image registry',
  sublabel: 'artifacts',
  kind: 'storage',
  x: 650,
  y: 250,
  w: 156,
  info: 'Stores built artifacts, here container images, by name, tag and digest. Every environment pulls its images from here.',
};

const ciEdges: DiagramEdge[] = [
  { id: 'g-o', from: 'git', to: 'orch' },
  { id: 'o-r', from: 'orch', to: 'runner' },
  { id: 'g-r', from: 'git', to: 'runner' },
  { id: 'p-r', from: 'pkgs', to: 'runner' },
  { id: 'r-reg', from: 'runner', to: 'registry' },
];

/* ---------- Diagrams 3 and 4: the whole pipeline ---------- */

const dev3: DiagramNode = { ...developer, x: 80, y: 80 };
const git3: DiagramNode = { ...gitHost, x: 80, y: 230 };

const ci3: DiagramNode = {
  id: 'ci',
  label: 'CI pipeline',
  sublabel: 'build + test',
  kind: 'worker',
  x: 255,
  y: 230,
  w: 140,
  info: 'Runs the checks on every change. For commits on `main`, it also builds the artifact once and pushes it to the registry. Its job ends there.',
};

const registry3: DiagramNode = { ...imageRegistry2, x: 255, y: 360 };

const cd3: DiagramNode = {
  id: 'cd',
  label: 'CD system',
  sublabel: 'promotes',
  kind: 'service',
  x: 440,
  y: 230,
  info: 'The deployment side. It knows which artifact runs in which environment. It deploys and promotes artifacts, waits at gates, collects approvals and keeps the audit log. It never builds anything.',
};

const approver: DiagramNode = {
  id: 'approver',
  label: 'Approver',
  sublabel: 'product owner',
  kind: 'user',
  x: 440,
  y: 80,
  info: 'The person or group allowed to say "ship it" for production. In continuous delivery this human decision is the last gate.',
};

const monitor: DiagramNode = {
  id: 'monitor',
  label: 'Monitoring',
  sublabel: 'error rates',
  kind: 'monitor',
  x: 440,
  y: 360,
  info: 'Metrics, logs and alerts from production (see [observability](lesson:observability)). A pipeline is not done when the deploy finishes, only when the new version is seen to be healthy.',
};

const envDev: DiagramNode = {
  id: 'envDev',
  label: 'Dev',
  sublabel: 'auto on merge',
  kind: 'server',
  x: 675,
  y: 80,
  w: 140,
  info: 'The development environment: always running the latest `main`. It answers "does the new code start and work with everything else?"',
};

const envQa: DiagramNode = {
  id: 'envQa',
  label: 'QA',
  sublabel: 'e2e + testers',
  kind: 'server',
  x: 675,
  y: 165,
  w: 140,
  info: 'Quality assurance (also called test). Automated end-to-end tests and human testers check that features behave correctly.',
};

const envStaging: DiagramNode = {
  id: 'envStaging',
  label: 'Staging',
  sublabel: 'pre-prod + UAT',
  kind: 'server',
  x: 675,
  y: 250,
  w: 140,
  info: 'Pre-production: built to match production as closely as possible. Final checks and user acceptance testing (UAT) often happen here.',
};

const envProd: DiagramNode = {
  id: 'envProd',
  label: 'Production',
  sublabel: 'real users',
  kind: 'server',
  x: 675,
  y: 335,
  w: 140,
  info: 'The environment real customers use. Only artifacts that passed every earlier environment and gate get here.',
};

const envGroup = { id: 'envs', label: 'Environments', x: 585, y: 30, w: 190, h: 375 };

const flowEdges: DiagramEdge[] = [
  { id: 'd-g', from: 'developer', to: 'git' },
  { id: 'g-ci', from: 'git', to: 'ci' },
  { id: 'ci-reg', from: 'ci', to: 'registry' },
  { id: 'ci-cd', from: 'ci', to: 'cd' },
  { id: 'cd-dev', from: 'cd', to: 'envDev' },
  { id: 'cd-qa', from: 'cd', to: 'envQa' },
  { id: 'cd-stg', from: 'cd', to: 'envStaging' },
  { id: 'cd-prod', from: 'cd', to: 'envProd' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Friday evening, and Priya has a small change ready: coupon codes at checkout. Her team deploys the old way. She builds the app on her laptop, copies the files to the server and restarts it. Ten minutes later, checkout is failing for everyone. Her laptop had a slightly different version of a library than the server, so code that worked on her machine broke in production. That’s the classic **"works on my machine"**.\n\nNow the questions start. Which code is running right now? Who put it there? How do we get back to yesterday’s version? Nobody can say for sure.\n\nTeams fix this with a **pipeline**: an automated path that every change must follow, from a branch, through review and tests, through several **environments**, to production. An environment is a separate running copy of the system, kept for one job such as testing. Let’s follow Priya’s coupon change along that path, one step at a time, and then see how the whole system fits together.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A factory line and a test kitchen',
      text: 'Think of a restaurant chain launching a new paneer gravy. The gravy comes off a **factory line** in the chain’s central kitchen. Every batch passes the same checks before it leaves, then gets sealed and numbered. A batch that fails a check is thrown out. Nobody quietly cooks it again and sends it anyway.\n\nA sealed batch doesn’t go straight to customers, either. It’s tried first in a **test kitchen**, far from paying customers, and then the staff taste it. Only then do the restaurants get it, and they get that same numbered batch, not a fresh one cooked for the occasion.',
    },
    {
      kind: 'table',
      caption: 'Every part of the kitchen has a partner in the pipeline.',
      columns: ['In the restaurant chain', 'In CI/CD'],
      rows: [
        ['A change to the recipe', 'A commit'],
        ['The same checks for every batch on the line', 'CI: lint, tests and scans on every change'],
        ['A sealed batch with a batch number', 'The artifact: an image with a tag and a digest'],
        ['Test kitchen, staff tasting, the restaurants', 'Dev and QA, staging and UAT, production'],
        ['The head chef’s sign-off', 'The approval gate before production'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Pipeline', meaning: 'The automated sequence every change goes through: checks, build, tests, then deployment to each environment in turn.' },
        { term: 'Continuous integration (CI)', meaning: 'Merging small changes into the main branch often, with every change built and tested automatically.' },
        { term: 'Continuous delivery / deployment (CD)', meaning: 'Automating the release side. Delivery keeps every change ready to ship and a person approves production; deployment ships to production automatically.' },
        { term: 'Artifact', meaning: 'The packaged, versioned output of a build, for example a container image (the app bundled with everything it needs to run, explained below). Once built, it never changes.' },
        { term: 'Environment', meaning: 'A complete, separate running copy of the system (servers, configuration, data) used for one purpose, such as testing or serving real users.' },
        { term: 'Promotion', meaning: 'Moving the same artifact from one environment to the next after it passes that environment’s checks.' },
      ],
    },

    { kind: 'heading', text: 'From a branch to main' },
    {
      kind: 'text',
      text: 'First, a few words about **Git**, the version control tool almost every team uses. Git records the history of the code as a series of **commits**. A commit is a saved snapshot of every file. Each one has an ID that is a hash of its contents, such as `3f9a1c2…`, usually shown shortened.\n\nA **branch** is a named line of commits. The `main` branch is the shared branch the whole team builds on. You make your own branch to work without disturbing it. Then you **merge** it back, which adds your commits to `main`. A **diff** is the list of lines a change adds and removes.\n\nCode reaches the shared `main` branch through a **pull request**: a request to merge your branch that others can review and that machines can test. Let’s walk Priya’s change through one, including the moment a failing test blocks it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A change on its way to main',
        width: 800,
        height: 300,
        nodes: [developer, gitHost, ciServer, reviewer],
        edges: prEdges,
        steps: [
          {
            title: 'Start a feature branch',
            caption: 'Priya doesn’t work directly on `main`. She creates a **feature branch**, a separate line of work, and commits her change to it. The `main` branch stays untouched until the change has been reviewed and tested. Let’s follow it all the way to the merge.',
            focus: ['developer'],
            nodeState: { developer: { badge: '1 commit' } },
            inspect: [
              {
                label: 'Terminal',
                content:
                  '$ git switch -c feature/apply-coupon\n$ git add src/cart/coupon.ts src/cart/coupon.test.ts\n$ git commit -m "Apply coupon codes at checkout"\n[feature/apply-coupon 9e1b7d4] Apply coupon codes at checkout\n 2 files changed, 64 insertions(+)\n create mode 100644 src/cart/coupon.ts\n create mode 100644 src/cart/coupon.test.ts',
              },
            ],
          },
          {
            title: 'Push the branch',
            caption: 'She pushes the branch to the shared Git host. Now the code exists somewhere other than her laptop, and other people and systems can see it.',
            focus: ['developer', 'git'],
            activeEdges: ['d-g'],
            packets: [{ path: ['developer', 'git'], label: 'git push' }],
            inspect: [{ label: 'Terminal', content: '$ git push -u origin feature/apply-coupon' }],
          },
          {
            title: 'Open a pull request',
            caption: 'Her **pull request** (GitLab calls it a merge request) asks to merge the branch into `main`. It shows the diff, a description, and the status of every required check and review.',
            focus: ['developer', 'git'],
            activeEdges: ['d-g'],
            packets: [{ path: ['developer', 'git'], label: 'open PR #482' }],
            nodeState: { git: { badge: 'PR #482' } },
            inspect: [
              {
                label: 'Pull request',
                content: 'PR #482  Apply coupon codes at checkout\nfeature/apply-coupon → main\nAuthor: priya\nFiles changed: 2   +64 −0\nChecks: pending\nReviews: 0 of 1 required',
              },
            ],
          },
          {
            title: 'The Git host notifies CI',
            caption: 'The Git host sends a **webhook** to the CI system. A webhook is an HTTP request a system makes when something happens. This one says pull request 482 was opened. CI starts a run for the code in that pull request.',
            focus: ['git', 'ci'],
            activeEdges: ['g-ci'],
            packets: [{ path: ['git', 'ci'], label: 'webhook', tone: 'event' }],
            nodeState: { ci: { tone: 'busy', badge: 'running' } },
            inspect: [
              {
                label: 'Webhook (simplified)',
                content: 'POST /hooks/git HTTP/1.1\nContent-Type: application/json\n\n{ "event": "pull_request.opened",\n  "pr": 482,\n  "head_sha": "9e1b7d4…",\n  "base": "main" }',
              },
            ],
          },
          {
            title: 'A unit test fails',
            caption: 'CI installs dependencies, the third-party libraries the code uses. It runs the linter, a tool that flags style problems and common mistakes, and then the tests. One **unit test** fails. A unit test is a small automated check of one piece of code. CI reports a failed **status check** on the pull request. The repository requires checks to pass, so merging is blocked.',
            focus: ['git', 'ci'],
            activeEdges: ['g-ci'],
            packets: [{ path: ['ci', 'git'], label: '1 test failed', tone: 'error' }],
            nodeState: { ci: { tone: 'error', badge: '1 failed' }, git: { tone: 'error', badge: 'checks ✗', note: 'merge blocked' } },
            inspect: [
              {
                label: 'Test output',
                content: 'FAIL  src/cart/coupon.test.ts\n  ✕ rejects an expired coupon (4 ms)\n    Expected: "COUPON_EXPIRED"\n    Received: "OK"\n\nTests: 1 failed, 57 passed, 58 total',
              },
              { label: 'Checks on PR #482', content: '✓ lint          passed\n✕ unit-tests    failed\n○ integration   skipped\nMerging is blocked: required checks failed' },
            ],
          },
          {
            title: 'Push a fix',
            caption: 'Priya fixes the bug on the same branch and pushes again. The pull request updates with the new commit `c27f0a8`, which starts a fresh CI run. The bug never got near `main`.',
            focus: ['developer', 'git'],
            activeEdges: ['d-g'],
            packets: [{ path: ['developer', 'git'], label: 'git push' }],
            nodeState: { git: { badge: 'PR #482' } },
            inspect: [{ label: 'Terminal', content: '$ git commit -am "Reject expired coupons"\n[feature/apply-coupon c27f0a8] Reject expired coupons\n$ git push' }],
          },
          {
            title: 'Every check passes',
            caption: 'The new commit sends another webhook, and CI runs again on the new code. This time lint, unit tests and integration tests all pass, and each shows a green tick on the pull request.',
            focus: ['git', 'ci'],
            activeEdges: ['g-ci'],
            packets: [
              { path: ['git', 'ci'], label: 'webhook', tone: 'event' },
              { path: ['ci', 'git'], label: 'all checks passed', tone: 'response', delay: 1.5 },
            ],
            nodeState: { ci: { tone: 'ok', badge: 'passed' }, git: { tone: 'ok', badge: 'checks ✓' } },
            inspect: [{ label: 'Checks on PR #482', content: '✓ lint                passed in 41s\n✓ unit-tests          passed in 1m 52s\n✓ integration-tests   passed in 3m 10s' }],
          },
          {
            title: 'A teammate reviews',
            caption: 'Automated checks can’t judge whether a change makes sense. Kabir, a teammate, reads the diff, may leave comments, and approves. Most teams require at least one approval before merging.',
            focus: ['reviewer', 'git'],
            activeEdges: ['r-g'],
            packets: [{ path: ['reviewer', 'git'], label: 'approve', tone: 'response' }],
            nodeState: { git: { tone: 'ok', badge: 'approved' } },
            inspect: [{ label: 'Review', content: 'Review by kabir: Approved\n"Looks good. Nice test for expired coupons."' }],
          },
          {
            title: 'Merge into main',
            caption: 'With green checks and an approval, Priya merges the branch. The `main` branch now points to commit `3f9a1c2`. **Branch protection rules** on `main` enforced both requirements, so neither can be skipped by accident. They also block force pushes, which would let someone overwrite the history of `main`. This merge is what starts the delivery pipeline.',
            focus: ['developer', 'git'],
            activeEdges: ['d-g'],
            packets: [{ path: ['developer', 'git'], label: 'merge PR #482' }],
            nodeState: { git: { tone: 'ok', badge: 'main @ 3f9a1c2', note: 'merged into main' } },
            inspect: [
              {
                label: 'Branch protection: main',
                content: '✓ Require a pull request before merging\n✓ Require 1 approving review\n✓ Require status checks to pass\n✓ Block force pushes',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Priya’s branch lived for an afternoon. How long branches live is a team choice, and both styles are in wide use. In **trunk-based development**, branches are small and short-lived, lasting hours or a day or two. They merge into `main` often. Unfinished features can still be merged, hidden behind **feature flags**. A feature flag is a switch that turns code on or off without a deploy, covered in [Deployment strategies](lesson:deployment-strategies). In **long-lived branch models** such as GitFlow, work collects on separate branches, such as `develop` and `release/*`, and is merged in larger batches.\n\nTrunk-based development fits continuous delivery well. Each change is small, so merge conflicts are rare. A merge conflict happens when two changes edit the same lines and Git cannot combine them on its own. Branch models like GitFlow suit teams that ship numbered versions on a schedule, such as installed or mobile software. These teams also need to support several versions at once.',
    },

    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Branch protection on GitHub',
      text: 'The rules in the last step map directly onto a real product. GitHub’s documentation, [About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches), describes settings that "require that all pull requests receive a specific number of approving reviews". It also describes settings that make "all required status checks must pass before collaborators can merge changes into the protected branch." And it states: "By default, GitHub blocks force pushes on all protected branches."',
    },
    { kind: 'heading', text: 'Continuous integration' },
    {
      kind: 'text',
      text: '**Continuous integration** means everyone merges small changes into `main` often, and every change is checked automatically. The CI system runs on every pull request and on every merge to `main`. It’s the factory line: the same checks, every time. Its goal is **fast feedback**: tell the author within minutes if something broke, while the change is still fresh in their mind.\n\nWhat to run is written in a pipeline file that lives in the repository, next to the code, so changes to the pipeline are reviewed like any other change.\n\nThe pipeline below ends by building a **[container image](lesson:containers-and-orchestration)**, so let’s pin that down first. A **container** is a running program packaged with everything it needs: its code, the language runtime, system libraries and settings. A **container image** is the sealed package a container starts from. Because the image carries its own dependencies, it runs the same way on a laptop, a test server or production. That’s the cure for Priya’s Friday evening: the library version travels inside the image.\n\nIt’s like a shipping container: whatever is inside, every port and ship handles it the same way. **Docker** is the most widely used tool for building images (`docker build`). A **virtual machine** is the heavier relative. It’s a whole simulated computer with its own operating system, more isolated from its neighbors but slower to start.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'An illustrative pipeline file. Real CI products (GitHub Actions, GitLab CI/CD, Jenkins, CircleCI and others) each have their own syntax, but the shape is the same: triggers, jobs, and the steps inside each job.',
      code: `# .ci/pipeline.yml (illustrative, not a real product's syntax)
on:
  pull_request: {}             # every update to a pull request
  push:
    branches: [main]           # every merge to main

jobs:
  check:
    steps:
      - checkout
      - run: npm ci             # install exact versions from the lockfile
      - run: npm run lint
      - run: npm test           # unit tests

  integration:
    needs: check
    services: [postgres:16]    # throwaway database for this job
    steps:
      - checkout
      - run: npm ci
      - run: npm run test:integration

  publish:
    needs: integration
    if: branch == "main"        # only merged code becomes an artifact
    steps:
      - checkout
      - run: docker build -t registry.example.com/shop/app:$COMMIT_SHA .
      - run: scan-image registry.example.com/shop/app:$COMMIT_SHA
      - run: docker push registry.example.com/shop/app:$COMMIT_SHA`,
    },
    {
      kind: 'text',
      text: 'Read it from the top. `on` says when the pipeline runs: on every pull request update and on every merge to `main`. Then come three jobs. `check` lints and runs the unit tests. `integration` waits for `check` (that’s `needs: check`) and runs tests against a throwaway Postgres database. `publish` runs only on `main`: it builds the image, scans it and pushes it, tagged with the commit SHA.\n\nSo a pull request gets the first two jobs, and only merged code becomes an artifact. Here’s what happens inside the CI system when Priya’s merge lands on `main`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Inside one CI run on main',
        width: 800,
        height: 340,
        nodes: [gitHost2, orchestrator, runner, packages, imageRegistry2],
        edges: ciEdges,
        steps: [
          {
            title: 'The merge triggers a run',
            caption: 'The Git host sends a webhook to the **CI orchestrator**, the part of the CI system that decides what to run. It reads the pipeline file at commit `3f9a1c2` to find out which jobs to create.',
            focus: ['git', 'orch'],
            activeEdges: ['g-o'],
            packets: [{ path: ['git', 'orch'], label: 'push to main', tone: 'event' }],
            inspect: [{ label: 'Webhook (simplified)', content: '{ "event": "push",\n  "ref": "refs/heads/main",\n  "after": "3f9a1c2…" }' }],
          },
          {
            title: 'The job waits in a queue',
            caption: 'The orchestrator creates run #1187 and puts its first job in a **queue**. Many people push at once and there are only so many machines, so jobs wait for a free runner.',
            focus: ['orch'],
            nodeState: { orch: { tone: 'busy', badge: 'queued' } },
            inspect: [{ label: 'Run #1187', content: 'commit:  3f9a1c2 on main\njobs:    check → integration → publish\nstatus:  queued, 3 jobs ahead' }],
          },
          {
            title: 'A runner picks up the job',
            caption: 'A free **runner** takes the job. Good setups start each job in a fresh, isolated environment, such as a new container or virtual machine. Then nothing left over from another build can change the result.',
            focus: ['orch', 'runner'],
            activeEdges: ['o-r'],
            packets: [{ path: ['orch', 'runner'], label: 'job #1187', tone: 'data' }],
            nodeState: { runner: { tone: 'busy', badge: 'started' } },
          },
          {
            title: 'Check out the exact commit',
            caption: 'The runner fetches the code at exactly `3f9a1c2`, not "whatever is on main now". If someone merges again a minute later, this run still tests the commit it was started for.',
            focus: ['git', 'runner'],
            activeEdges: ['g-r'],
            packets: [{ path: ['git', 'runner'], label: 'code @ 3f9a1c2', tone: 'data' }],
            nodeState: { runner: { tone: 'busy', badge: 'checkout' } },
            inspect: [{ label: 'Runner log', content: 'Checking out 3f9a1c2 (main)\nHEAD is now at 3f9a1c2 Apply coupon codes at checkout (#482)' }],
          },
          {
            title: 'Install dependencies',
            caption: 'The runner installs the exact library versions recorded in the **lockfile**. Here the lockfile is `package-lock.json`, from npm, the package manager for JavaScript. Installing from the lockfile, not "the latest version", is what makes builds repeatable.',
            focus: ['pkgs', 'runner'],
            activeEdges: ['p-r'],
            packets: [{ path: ['pkgs', 'runner'], label: 'dependencies', tone: 'data' }],
            nodeState: { runner: { tone: 'busy', badge: 'npm ci' } },
            inspect: [{ label: 'Runner log', content: '$ npm ci\n# installs exactly what package-lock.json lists,\n# and fails if it does not match package.json' }],
          },
          {
            title: 'Lint and unit tests',
            caption: 'The linter checks style and common mistakes. **Unit tests** check small pieces of code on their own, in seconds. If either fails, the run stops here.',
            focus: ['runner'],
            nodeState: { runner: { tone: 'ok', badge: 'unit ✓' } },
            inspect: [{ label: 'Runner log (simplified)', content: '> lint    no problems found\n> unit    214 passed, 0 failed (48 s)' }],
          },
          {
            title: 'Integration tests',
            caption: '**Integration tests** check that pieces work together, for example the code against a real database. The database runs as a throwaway container for this job only and is deleted afterwards.',
            focus: ['runner'],
            nodeState: { runner: { tone: 'ok', badge: 'integration ✓' } },
            inspect: [{ label: 'Runner log (simplified)', content: 'starting service postgres:16 (temporary)\n> integration   37 passed, 0 failed (2 min 5 s)\nstopping service postgres:16' }],
          },
          {
            title: 'Build the artifact',
            caption: 'The runner builds a **container image**: the app plus everything it needs to run, packaged together. This image is the artifact. It is built **once**, here, and never again for this commit.',
            focus: ['runner'],
            nodeState: { runner: { tone: 'busy', badge: 'building' } },
            inspect: [{ label: 'Runner log', content: '$ docker build \\\n    -t registry.example.com/shop/app:3f9a1c2 .\nimage built: 142 MB' }],
          },
          {
            title: 'Scan for known vulnerabilities',
            caption: 'A scanner compares the image’s operating system packages and libraries against databases of publicly known vulnerabilities. These are security flaws that have been reported and given an ID. This team’s policy fails the run on any critical or high finding. There are none.',
            focus: ['runner'],
            nodeState: { runner: { tone: 'ok', badge: 'scan ✓' } },
            inspect: [{ label: 'Scan result', content: 'image: app:3f9a1c2\ncritical: 0   high: 0   medium: 2   low: 5\npolicy: fail on critical or high → PASS' }],
          },
          {
            title: 'Push the image to the registry',
            caption: 'The image goes to the registry under two names. The **tag** is for humans: `3f9a1c2`, the commit it was built from. The **digest** is a cryptographic hash of the image’s exact content, so it always means these exact bytes. It is the one-way fingerprint from [Authentication and authorization](lesson:authentication-and-authorization). A tag can be moved to another image unless the registry forbids it. A digest can’t.',
            focus: ['runner', 'registry'],
            activeEdges: ['r-reg'],
            packets: [{ path: ['runner', 'registry'], label: 'app:3f9a1c2', tone: 'data' }],
            nodeState: { registry: { tone: 'ok', badge: 'stored' } },
            inspect: [{ label: 'Registry', content: 'registry.example.com/shop/app\n  tag:     3f9a1c2\n  digest:  sha256:9b2c4e71d0a3… (shortened)\n  built:   run #1187' }],
          },
          {
            title: 'Report the result',
            caption: 'The runner reports success. The orchestrator marks commit `3f9a1c2` green on the Git host and tells the deployment side that a new artifact is ready. CI’s work is done.',
            focus: ['git', 'runner', 'orch'],
            activeEdges: ['o-r', 'g-o'],
            packets: [
              { path: ['runner', 'orch'], label: 'run passed', tone: 'response' },
              { path: ['orch', 'git'], label: 'status: success', tone: 'response', delay: 1 },
            ],
            nodeState: { orch: { tone: 'ok', badge: 'run #1187 ✓' }, runner: { tone: 'ok', badge: 'done' } },
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Keep feedback fast',
      text: 'If checks take an hour, people batch changes together and stop waiting for results, and CI loses its point. Common fixes: run independent jobs in parallel, and cache dependencies between runs. You can also move the slowest suites to after the merge. An example is full end-to-end tests, which drive the whole app the way a user would. Pipelines also differ in order. Some build the image first and run the tests inside it. The principles stay the same.',
    },

    { kind: 'heading', text: 'Build once, deploy many' },
    {
      kind: 'text',
      text: 'Notice where building stopped: at the artifact, the sealed and numbered batch. From here on, the **same image**, identified by its digest, is deployed to Dev, then QA, then staging, then production. Nothing is recompiled or reinstalled along the way. The only thing that differs between environments is **configuration**: which database to use, which payment mode, how many instances.\n\nThis is what makes testing mean something. If QA tested image `sha256:9b2c…` and production runs `sha256:9b2c…`, production runs exactly the code QA tested.\n\n**Build it once, then move that one build forward. Never rebuild on the way to production.**',
    },
    {
      kind: 'think',
      question: 'Why not simply rebuild from the same commit before deploying to production? It’s the same code.',
      answer:
        'The same commit does not guarantee the same build. A dependency that isn’t pinned to an exact version may have released a new one since. A base image tag such as `node:22` may now point to a newer image. The build machine may have different tool versions. Any of these can introduce a change that no environment tested. Promoting one artifact removes that whole class of surprise, and it’s faster too, because nothing is built twice.',
    },

    { kind: 'heading', text: 'Environments and what each one is for' },
    {
      kind: 'text',
      text: 'An **environment** is a full running copy of the system. Like the test kitchen and the staff tasting, each one answers a different question, and they go from fast and cheap to realistic and careful. Names and order vary between companies, but a common setup looks like this. QA stands for quality assurance, and UAT for user acceptance testing.',
    },
    {
      kind: 'table',
      caption: 'A common setup. Smaller teams merge some of these; larger ones sometimes add more.',
      columns: ['Environment', 'Purpose', 'Who uses it', 'How it gets new versions', 'Data'],
      rows: [
        ['Development (dev)', 'See the latest `main` running with everything else, as early as possible', 'Developers', 'Automatically, on every merge to `main`', 'Fake or seed data, reset often'],
        ['QA / test', 'Check features behave correctly: automated end-to-end tests, regression tests (old features still work) and manual testing', 'QA engineers, testers, automated test suites', 'Automatically after Dev checks pass, or when QA asks for a build', 'Test data designed to cover edge cases'],
        ['Staging (pre-production)', 'A final rehearsal in a setup as close to production as possible: same infrastructure shape, same kind of configuration', 'QA, release managers, often UAT participants', 'Automatically after QA passes, or when a release candidate (a build picked as a possible release) is chosen', 'Synthetic or anonymized data shaped like production'],
        ['UAT (if separate)', 'Business users confirm the change does what they asked for', 'Product owners, business stakeholders, sometimes the client', 'When a release candidate is ready for sign-off', 'Realistic but anonymized data'],
        ['Production', 'Serve real users', 'Customers', 'After a manual approval (continuous delivery) or automatically (continuous deployment)', 'Real customer data, with tightly restricted access'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'There is no single standard',
      text: 'A common order is dev → QA → staging → production, with UAT done on staging. Some companies run a separate UAT environment, often when an external client must sign off. Small teams frequently have only staging and production. Many teams also spin up a temporary **preview environment** for each pull request and delete it when the pull request closes. What stays the same everywhere: changes move in one direction, through increasingly realistic environments, and the same artifact is promoted at each step.',
    },
    {
      kind: 'think',
      question: 'Staging should be as close to production as possible. So why not give it a copy of the production database?',
      answer:
        'Because production data is real people’s personal data, and staging is not protected like production. More people can access it, logging is often more verbose, and it may be connected to test versions of other services. A copy there multiplies the ways that data can leak. Privacy laws such as the GDPR, the European Union’s data protection law, also limit using personal data beyond the purpose it was collected for. There are practical risks too: staging could send real emails or texts to real customers. So teams use synthetic data. Or they use production data that has been masked or anonymized under strict controls, with names, emails, addresses and payment details removed or replaced.',
    },

    { kind: 'heading', text: 'Continuous delivery or continuous deployment' },
    {
      kind: 'text',
      text: 'Once the artifact has passed staging, one question remains: who decides it goes to production? A person, or the pipeline itself? That’s exactly where the two meanings of "CD" part ways.',
    },
    {
      kind: 'table',
      columns: ['Practice', 'What is automated', 'How a change reaches production'],
      rows: [
        ['Continuous integration', 'Merging small changes to `main` often, each one built and tested automatically', 'Not part of CI: it ends with a tested artifact'],
        ['Continuous delivery', 'Everything up to production. Every change that passes is releasable at any moment', 'A person approves the production deploy, usually with one click'],
        ['Continuous deployment', 'Everything, including the production deploy', 'Automatically, as soon as every check passes'],
      ],
    },
    {
      kind: 'text',
      text: 'Both are shortened to CD, so say the full name when it matters. Continuous deployment needs strong automated tests and good monitoring, because no person looks at a change before users do. Continuous delivery keeps a human decision at the end, like the head chef’s sign-off. That suits teams with compliance rules, launches that must be timed with marketing or support, or thinner test coverage.\n\n**Delivery: always ready to ship, and a person says go. Deployment: the pipeline says go.**',
    },

    { kind: 'heading', text: 'Promotion and gates' },
    {
      kind: 'text',
      text: 'Moving an artifact to the next environment is **promotion**. Each promotion is guarded by a **gate**: a condition that must be true before the artifact may move on. Gates come in a few kinds.',
    },
    {
      kind: 'list',
      items: [
        '**Automated gates**: tests, vulnerability scans, smoke tests and health checks after a deploy. Smoke tests are a few quick checks that the app starts and its key pages respond. If any gate fails, the artifact stops where it is.',
        '**Manual approvals**: a named person or group must approve before production, and sometimes before staging. This might be a product owner, QA lead or release manager.',
        '**Audit trail**: the pipeline records which artifact went to which environment, who approved it and when. Auditors in regulated industries often ask for exactly this record.',
        '**Separation of duties**: some organizations don’t allow the author of a change to approve its production release.',
        '**Change windows and freezes**: some organizations allow production deploys only at set times, or pause them entirely around critical periods such as a big sale.',
      ],
    },

    { kind: 'heading', text: 'The whole system, one commit at a time' },
    {
      kind: 'text',
      text: 'Step back and a CI/CD platform turns out to have a handful of parts, each with a clear job:',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Source host (Git)**: stores code and pull requests, enforces branch protection, and sends webhooks when something changes.',
        '**CI orchestrator**: receives webhooks, reads the pipeline file, creates jobs and records results.',
        '**Job queue**: holds jobs until a runner is free, so a burst of pushes waits instead of overloading anything. It is the same idea as a [message queue](lesson:message-queues).',
        '**Build runners**: isolated workers that execute jobs. They are often scaled up and down with demand, which peaks during working hours.',
        '**Artifact registry**: stores immutable, versioned artifacts such as container images.',
        '**CD orchestrator**: knows which artifact runs where, performs promotions, waits at gates, collects approvals and keeps the audit log.',
        '**Environments**: each with its own servers or cluster, configuration, secrets and credentials.',
        '**Monitoring**: metrics, logs and alerts from each environment feed back into the process (see [observability](lesson:observability)).',
      ],
    },
    {
      kind: 'text',
      text: 'Now let’s follow Priya’s commit, `3f9a1c2`, from the merge all the way to production. Watch how environments appear only as the artifact earns its way into them, and how the artifact name never changes.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One commit, from pull request to production',
        width: 800,
        height: 420,
        nodes: [
          dev3,
          git3,
          ci3,
          registry3,
          cd3,
          { ...approver, hidden: true },
          { ...monitor, hidden: true },
          { ...envDev, hidden: true },
          { ...envQa, hidden: true },
          { ...envStaging, hidden: true },
          { ...envProd, hidden: true },
        ],
        edges: [
          ...flowEdges.map((e) => (e.to.startsWith('env') ? { ...e, hidden: true } : e)),
          { id: 'a-cd', from: 'approver', to: 'cd', hidden: true },
          { id: 'p-m', from: 'envProd', to: 'monitor', hidden: true },
        ],
        groups: [{ ...envGroup, hidden: true }],
        steps: [
          {
            title: 'The change lands on main',
            caption: 'Priya’s coupon change is merged, and `main` now points to `3f9a1c2`. From here until the approval gate, nobody has to do anything by hand. Watch the same artifact earn its way into each environment.',
            focus: ['developer', 'git'],
            activeEdges: ['d-g'],
            packets: [{ path: ['developer', 'git'], label: 'merge PR #482' }],
            nodeState: { git: { tone: 'ok', badge: 'main @ 3f9a1c2' } },
          },
          {
            title: 'CI builds and tests',
            caption: 'The Git host’s webhook starts CI run #1187: lint, unit tests, integration tests, image build and vulnerability scan, exactly as in the previous diagram.',
            focus: ['git', 'ci'],
            activeEdges: ['g-ci'],
            packets: [{ path: ['git', 'ci'], label: 'webhook', tone: 'event' }],
            nodeState: { ci: { tone: 'busy', badge: 'run #1187' } },
            inspect: [{ label: 'Run #1187', content: 'commit    3f9a1c2 on main\n✓ lint, unit tests      ✓ integration tests\n✓ image build           ✓ vulnerability scan\nduration  8 min 40 s' }],
          },
          {
            title: 'The artifact is stored',
            caption: 'CI pushes the image to the registry. This is the only build of this commit that will ever exist.',
            focus: ['ci', 'registry'],
            activeEdges: ['ci-reg'],
            packets: [{ path: ['ci', 'registry'], label: 'app:3f9a1c2', tone: 'data' }],
            nodeState: { ci: { tone: 'ok', badge: 'run #1187 ✓' }, registry: { tone: 'ok', badge: 'app:3f9a1c2' } },
            inspect: [{ label: 'Artifact', content: 'image:   registry.example.com/shop/app\ntag:     3f9a1c2\ndigest:  sha256:9b2c4e71d0a3… (shortened)' }],
          },
          {
            title: 'CI hands over to CD',
            caption: 'CI tells the **CD system** that a new artifact passed. The CD system is the deployment side, sometimes a separate tool. From now on nothing is built. The CD system only moves this artifact from one environment to the next.',
            focus: ['ci', 'cd'],
            activeEdges: ['ci-cd'],
            packets: [{ path: ['ci', 'cd'], label: 'new artifact', tone: 'event' }],
            nodeState: { registry: { badge: 'app:3f9a1c2' } },
          },
          {
            title: 'Deploy to Dev',
            caption: 'The CD system deploys to **Dev** automatically. It tells Dev to run the image by its digest, and Dev pulls the image from the registry. That line is not drawn. Dev’s own configuration, such as its database address, is applied at deploy time.',
            show: ['envs', 'envDev', 'cd-dev'],
            focus: ['cd', 'envDev'],
            activeEdges: ['cd-dev'],
            packets: [{ path: ['cd', 'envDev'], label: 'deploy 3f9a1c2' }],
            nodeState: { envDev: { tone: 'busy', badge: 'deploying' } },
            inspect: [{ label: 'Deploy log', content: 'deploy  env=dev  image=app@sha256:9b2c4e71d0a3…\nconfig  DATABASE_HOST=db.dev.internal  LOG_LEVEL=debug\nstatus  2 of 2 instances healthy' }],
          },
          {
            title: 'Smoke tests pass, promote to QA',
            caption: 'Dev reports that its smoke tests passed, so the CD system promotes the **same** artifact to QA. It has the same digest. Only QA’s configuration is different.',
            show: ['envQa', 'cd-qa'],
            focus: ['cd', 'envDev', 'envQa'],
            activeEdges: ['cd-dev', 'cd-qa'],
            packets: [
              { path: ['envDev', 'cd'], label: 'smoke ✓', tone: 'response' },
              { path: ['cd', 'envQa'], label: 'deploy 3f9a1c2', delay: 1 },
            ],
            nodeState: { envDev: { tone: 'ok', badge: 'smoke ✓' }, envQa: { tone: 'busy', badge: 'deploying' } },
          },
          {
            title: 'End-to-end tests in QA',
            caption: 'Automated **end-to-end tests** drive the whole app the way a user would: log in, add to cart, apply a coupon, pay. Testers also explore the new feature by hand.',
            focus: ['envQa'],
            nodeState: { envDev: { tone: 'ok', badge: 'smoke ✓' }, envQa: { tone: 'ok', badge: 'e2e 312/312 ✓' } },
            inspect: [{ label: 'E2E results', content: '✓ checkout › apply a valid coupon\n✓ checkout › reject an expired coupon\n✓ checkout › coupon on a discounted item\n…\n312 passed, 0 failed (14 min)' }],
          },
          {
            title: 'Promote to staging',
            caption: 'QA reports a pass, so the artifact moves to **staging**, the environment built to look most like production. Compare the configuration: the image is identical, only the settings change.',
            show: ['envStaging', 'cd-stg'],
            focus: ['cd', 'envQa', 'envStaging'],
            activeEdges: ['cd-qa', 'cd-stg'],
            packets: [
              { path: ['envQa', 'cd'], label: 'e2e ✓', tone: 'response' },
              { path: ['cd', 'envStaging'], label: 'deploy 3f9a1c2', delay: 1 },
            ],
            nodeState: { envQa: { tone: 'ok', badge: 'e2e 312/312 ✓' }, envStaging: { tone: 'busy', badge: 'deploying' } },
            inspect: [{ label: 'QA vs staging', content: '  image          app@sha256:9b2c4e71d0a3…  (same)\n- DATABASE_HOST  db.qa.internal\n+ DATABASE_HOST  db.staging.internal\n- INSTANCES      1\n+ INSTANCES      4' }],
          },
          {
            title: 'UAT signs off',
            caption: 'In **user acceptance testing**, the people who asked for the feature try it on staging and confirm it does what they need. A test can pass while the feature is still wrong for the business. UAT catches that.',
            focus: ['envStaging', 'cd'],
            activeEdges: ['cd-stg'],
            nodeState: { envStaging: { tone: 'ok', badge: 'UAT ✓' } },
            packets: [{ path: ['envStaging', 'cd'], label: 'UAT signed off', tone: 'response' }],
            inspect: [{ label: 'UAT sign-off', content: 'release 3f9a1c2 (coupon codes)\n✓ apply a valid coupon      signed off: support lead\n✓ expired coupon rejected   signed off: support lead\n✓ coupon on a sale price    signed off: finance' }],
          },
          {
            title: 'The release waits at the gate',
            caption: 'This team uses continuous delivery, so the release stops at a manual **approval gate**. The CD system asks the approver, attaching the evidence: CI run, test results and UAT sign-off.',
            show: ['approver', 'a-cd'],
            focus: ['cd', 'approver'],
            activeEdges: ['a-cd'],
            packets: [{ path: ['cd', 'approver'], label: 'approve deploy?', tone: 'event' }],
            nodeState: { cd: { tone: 'warn', badge: 'needs approval' }, envStaging: { tone: 'ok', badge: 'UAT ✓' } },
          },
          {
            title: 'The approver approves',
            caption: 'Lakshmi, the product owner, reviews the evidence and approves. The CD system records who approved which artifact, and when. That record is the audit trail.',
            focus: ['approver', 'cd'],
            activeEdges: ['a-cd'],
            packets: [{ path: ['approver', 'cd'], label: 'approved', tone: 'response' }],
            nodeState: { cd: { tone: 'ok', badge: 'approved' } },
            inspect: [{ label: 'Approval record', content: 'deploy   app:3f9a1c2 → production\nby       lakshmi (product owner)\nat       2026-03-14 10:42 UTC\nevidence run #1187, e2e 312/312, UAT signed off' }],
          },
          {
            title: 'Deploy to production',
            caption: 'The CD system deploys the same digest to production, with production’s configuration and secrets. How the switch happens without downtime is the topic of the next lesson. The options include rolling, blue-green and canary.',
            show: ['envProd', 'cd-prod'],
            focus: ['cd', 'envProd'],
            activeEdges: ['cd-prod'],
            packets: [{ path: ['cd', 'envProd'], label: 'deploy 3f9a1c2' }],
            nodeState: { envProd: { tone: 'busy', badge: 'deploying' } },
            inspect: [{ label: 'Deploy log', content: 'deploy  env=prod  image=app@sha256:9b2c4e71d0a3…\nconfig  DATABASE_HOST=db.prod.internal  LOG_LEVEL=info\nsecret  DB_PASSWORD from secrets manager (prod/app/db)\nstatus  12 of 12 instances healthy' }],
          },
          {
            title: 'Watch it in production',
            caption: 'The job isn’t finished when the deploy is. Monitoring compares error rates and latency with the previous version. If they jump, the team is alerted, and some setups roll back automatically. Priya’s coupons are live, and everyone can say exactly which build is serving them.',
            show: ['monitor', 'p-m'],
            focus: ['envProd', 'monitor'],
            activeEdges: ['p-m'],
            packets: [{ path: ['envProd', 'monitor'], tone: 'data' }],
            loop: true,
            nodeState: { envProd: { tone: 'ok', badge: 'live', note: 'app:3f9a1c2' }, monitor: { tone: 'ok', badge: 'errors 0.2%' } },
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Push or pull deploys',
      text: 'In a **push** model, as drawn above, the CD system connects to each environment and tells it what to run. In a **pull** model, often called GitOps, the desired version for each environment is written in a Git repository. An agent, a small program running inside each environment, notices the change and applies it. Promotion then becomes a small commit that changes a version. That gives every deploy a reviewable history.\n\nThe GitOps Working Group, hosted under the Cloud Native Computing Foundation, publishes this as four [OpenGitOps principles](https://opengitops.dev/). One is "Software agents automatically pull the desired state declarations from the source". Another is "Software agents continuously observe actual system state and attempt to apply the desired state."',
    },

    { kind: 'heading', text: 'When a bug gets past CI' },
    {
      kind: 'text',
      text: 'A week later, a teammate changes how discounts are calculated. The change passes review and every unit test. But CI can only catch what its tests check, and this change hides a bug no unit test covers. Watch where it’s caught, and what happens next.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A bug caught in QA',
        width: 800,
        height: 420,
        nodes: [dev3, git3, ci3, registry3, cd3, envDev, envQa, envStaging, envProd],
        edges: flowEdges.map((e) => (e.id === 'cd-stg' || e.id === 'cd-prod' ? { ...e, dashed: true } : e)),
        groups: [envGroup],
        steps: [
          {
            title: 'A new change is merged',
            caption: 'Commit `7c41e09` changes how discounts are calculated. It passes review, and its unit tests pass. Every environment is still running `3f9a1c2`.',
            focus: ['developer', 'git'],
            activeEdges: ['d-g'],
            packets: [{ path: ['developer', 'git'], label: 'merge PR #489' }],
            nodeState: {
              git: { tone: 'ok', badge: 'main @ 7c41e09' },
              envDev: { badge: 'app:3f9a1c2' },
              envQa: { badge: 'app:3f9a1c2' },
              envStaging: { badge: 'app:3f9a1c2' },
              envProd: { badge: 'app:3f9a1c2' },
            },
          },
          {
            title: 'CI is green',
            caption: 'The webhook starts CI, which builds and tests the change and pushes `app:7c41e09`. Green does not mean bug-free: it means the tests that exist passed.',
            focus: ['git', 'ci', 'registry'],
            activeEdges: ['g-ci', 'ci-reg'],
            packets: [
              { path: ['git', 'ci'], label: 'webhook', tone: 'event' },
              { path: ['ci', 'registry'], label: 'app:7c41e09', tone: 'data', delay: 1.5 },
            ],
            nodeState: { ci: { tone: 'ok', badge: 'run #1203 ✓' }, registry: { tone: 'ok', badge: 'app:7c41e09' } },
          },
          {
            title: 'Deployed to Dev',
            caption: 'CI tells the CD system about the new artifact, and the CD system deploys it to Dev. The smoke tests pass: the app starts and its main pages respond.',
            focus: ['ci', 'cd', 'envDev'],
            activeEdges: ['ci-cd', 'cd-dev'],
            packets: [
              { path: ['ci', 'cd'], label: 'new artifact', tone: 'event' },
              { path: ['cd', 'envDev'], label: 'deploy 7c41e09', delay: 1 },
            ],
            nodeState: { envDev: { tone: 'ok', badge: 'app:7c41e09 ✓' } },
          },
          {
            title: 'Promoted to QA',
            caption: 'The same artifact is promoted to QA, and the end-to-end suite starts.',
            focus: ['cd', 'envQa'],
            activeEdges: ['cd-qa'],
            packets: [{ path: ['cd', 'envQa'], label: 'deploy 7c41e09' }],
            nodeState: { envDev: { tone: 'ok', badge: 'app:7c41e09 ✓' }, envQa: { tone: 'busy', badge: 'app:7c41e09' } },
          },
          {
            title: 'An end-to-end test fails',
            caption: 'One end-to-end test buys a discounted item with a coupon and checks the total. It expects ₹1,800 and gets ₹1,620: the 10% coupon was applied a second time, taking another ₹180 off. No unit test covered that combination. The end-to-end test does.',
            focus: ['envQa'],
            nodeState: { envQa: { tone: 'error', badge: 'e2e ✗' } },
            inspect: [{ label: 'E2E results', content: '✕ checkout › coupon on a discounted item\n    expected total: 1800.00\n    received total: 1620.00\n\n311 passed, 1 failed' }],
          },
          {
            title: 'Promotion stops',
            caption: 'QA reports the failure. The CD system marks `app:7c41e09` as failed and will not promote it, so the dashed paths to staging and production stay unused. They still run `3f9a1c2`: no user ever saw the bug.',
            focus: ['envQa', 'cd', 'envStaging', 'envProd'],
            activeEdges: ['cd-qa'],
            packets: [{ path: ['envQa', 'cd'], label: 'e2e failed', tone: 'error' }],
            nodeState: {
              envQa: { tone: 'error', badge: 'e2e ✗' },
              cd: { tone: 'error', badge: 'blocked' },
              envStaging: { tone: 'ok', badge: 'app:3f9a1c2' },
              envProd: { tone: 'ok', badge: 'app:3f9a1c2' },
            },
            inspect: [{ label: 'Artifact app:7c41e09', content: 'dev       ✓ deployed, smoke tests passed\nqa        ✕ e2e failed (1 of 312)\nstaging   not promoted\nprod      not promoted' }],
          },
          {
            title: 'The fix is a new change',
            caption: 'Nobody patches the QA servers by hand or edits the old artifact. The developer fixes the code and opens a new pull request, which goes through review and CI like any other change.',
            focus: ['developer', 'git'],
            activeEdges: ['d-g'],
            packets: [{ path: ['developer', 'git'], label: 'fix PR #491' }],
            nodeState: { git: { badge: 'PR #491' }, envProd: { tone: 'ok', badge: 'app:3f9a1c2' } },
          },
          {
            title: 'CI builds a new artifact',
            caption: 'Once the fix is merged, CI produces a **new** artifact, `app:b52d8f1`, with its own tag and digest. The old `app:7c41e09` stays in the registry, recorded as failed.',
            focus: ['git', 'ci', 'registry'],
            activeEdges: ['g-ci', 'ci-reg'],
            packets: [
              { path: ['git', 'ci'], label: 'webhook', tone: 'event' },
              { path: ['ci', 'registry'], label: 'app:b52d8f1', tone: 'data', delay: 1.5 },
            ],
            nodeState: { ci: { tone: 'ok', badge: 'run #1211 ✓' }, registry: { tone: 'ok', badge: 'app:b52d8f1' }, envProd: { tone: 'ok', badge: 'app:3f9a1c2' } },
          },
          {
            title: 'The fix starts again at Dev',
            caption: 'The CD system deploys `app:b52d8f1` to Dev, and it climbs the same ladder as every other artifact. The broken `app:7c41e09` is never promoted, and production keeps running the last good build until the fix earns its place.',
            focus: ['ci', 'cd', 'envDev', 'envProd'],
            activeEdges: ['ci-cd', 'cd-dev'],
            packets: [
              { path: ['ci', 'cd'], label: 'new artifact', tone: 'event' },
              { path: ['cd', 'envDev'], label: 'deploy b52d8f1', delay: 1 },
            ],
            nodeState: { envDev: { tone: 'busy', badge: 'app:b52d8f1' }, envQa: { tone: 'error', badge: 'app:7c41e09 ✗' }, envProd: { tone: 'ok', badge: 'app:3f9a1c2' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice what made this safe. An automated gate caught the bug before staging. The fix went through the same path as every other change. And at every moment, you could say exactly which artifact ran in which environment.\n\n**A failed batch is thrown out, never patched. The fix is a new batch that starts at the beginning of the line.**',
    },

    { kind: 'heading', text: 'Configuration and secrets per environment' },
    {
      kind: 'text',
      text: 'If the artifact is identical everywhere, how does staging know to use the staging database? Everything that differs must come from outside the artifact. That’s **configuration**, supplied at deploy or start-up time. It usually comes as environment variables or as config files kept per environment. Environment variables are named settings handed to a program when it starts, such as `DATABASE_HOST=db.prod.internal`.',
    },
    {
      kind: 'table',
      caption: 'One artifact, two environments. Only the right-hand values change.',
      columns: ['Setting', 'Staging', 'Production'],
      rows: [
        ['Image', '`app@sha256:9b2c4e71…`', '`app@sha256:9b2c4e71…` (identical)'],
        ['`DATABASE_HOST`', '`db.staging.internal`', '`db.prod.internal`'],
        ['`PAYMENT_MODE`', '`sandbox` (test cards only)', '`live`'],
        ['`LOG_LEVEL`', '`debug`', '`info`'],
        ['Instances', '4', '12'],
        ['Database password', 'From the secrets manager, path `staging/app/db`', 'From the secrets manager, path `prod/app/db`'],
        ['Cloud account', '`shop-staging`', '`shop-prod`'],
      ],
    },
    {
      kind: 'text',
      text: 'Passwords, API keys and certificates are **secrets**. They live in a **secrets manager**, such as HashiCorp Vault, AWS Secrets Manager, Google Secret Manager or Azure Key Vault. A secrets manager stores them encrypted, controls who can read each one, and logs every access. The deploy step or the app fetches them at deploy or run time.\n\nGo one step further and give each environment, or at least production, its own cloud account with its own credentials. Then a script meant for staging simply can’t delete production data, even if someone runs it by mistake. Staging credentials have no access to it.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never commit secrets',
      text: 'Never put secrets in the repository, not even a private one. Everyone with access, every clone and the full history can read them. If a secret is committed by mistake, deleting the file isn’t enough, because it’s still in the history. Treat it as leaked and rotate it: issue a new one and revoke the old.',
    },

    { kind: 'heading', text: 'Infrastructure as code' },
    {
      kind: 'text',
      text: 'Staging only tells you something about production if the two are built the same way. **Infrastructure as code** (IaC) means describing servers, networks, databases and permissions in files kept in Git, then letting a tool create or update the real resources to match. Terraform, AWS CloudFormation and Pulumi are common examples.',
    },
    {
      kind: 'code',
      language: 'hcl',
      caption: 'Illustrative Terraform. Both environments use the same module, so they have the same shape; only the inputs differ. Each directory keeps its own state (Terraform’s record of which real resources it created), so applying staging does not change production.',
      code: `# environments/staging/main.tf
module "app" {
  source         = "../../modules/app"
  environment    = "staging"
  instance_count = 4
  db_size        = "small"
}

# environments/production/main.tf
module "app" {
  source         = "../../modules/app"
  environment    = "production"
  instance_count = 12
  db_size        = "large"
}`,
    },
    {
      kind: 'text',
      text: 'Read the two files side by side. Staging asks for 4 instances and a small database, production for 12 and a large one. Everything else comes from the same module, so the two environments are built the same way.\n\nInfrastructure changes then go through pull requests and a pipeline, just like application code. But say someone changes a resource by hand in the cloud console, the provider’s web dashboard. Now the real environment no longer matches the code. That mismatch is called **drift**, and it’s how "but it worked in staging" happens. Tools can detect it: `terraform plan` shows the differences. Many teams run such checks on a schedule.',
    },

    { kind: 'heading', text: 'Rolling back' },
    {
      kind: 'text',
      text: 'Remember Priya’s Friday evening, when nobody knew how to get yesterday’s version back? With a pipeline, every artifact stays in the registry, so rolling back means **redeploying the previous known-good artifact**. Nothing is rebuilt, so it’s quick. And you know exactly what you’re going back to: the version that was running fine an hour ago. Sometimes teams fix forward instead, shipping a quick fix through the pipeline. But when users are affected, rolling back is often the fastest way to stop the damage.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Database changes make rollback harder',
      text: 'A database migration is a script that changes the schema. If the new release ran one, the previous version may not work with the new schema. For example, if the migration renamed a column, the old code still looks for the old name and fails. That’s why teams make migrations backward compatible, so the previous release can still run. The usual technique, expand and contract, is covered in [Deployment strategies](lesson:deployment-strategies).',
    },

    { kind: 'heading', text: 'Try it: run a pipeline' },
    {
      kind: 'text',
      text: 'Now it’s your turn to run the line. Press **Push a commit** and watch it move through nine stages: PR checks, Build, Tests and Artifact on the CI side, then Dev, QA, Staging, the Approval gate and Production. Turn on **Break a unit test** to see a merge blocked. Turn on **Include a hidden bug**, then choose how often QA and staging catch it. Approve or reject releases at the gate, switch the release mode to continuous deployment, and press **Roll back** when production’s error rate jumps.\n\nKeep an eye on the artifact names. The same `app:` tag appears in every environment it reaches, and nothing is ever rebuilt on the way.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'DORA metrics',
      text: 'The numbers under the lab are simple versions of ones real teams track. DORA (DevOps Research and Assessment) is a research program run by Google Cloud. It popularized measures such as **deployment frequency** and **change lead time**, the time from commit to running in production. Others are **change fail rate** and **failed deployment recovery time**. Change fail rate is the share of deployments that need immediate intervention, often a rollback or a hotfix. Its [metrics guide](https://dora.dev/guides/dora-metrics/), as published in 2026, groups them into throughput and instability. The lab shows lead time from push to live, the number of production deploys, and a change failure rate. Small, frequent, well-tested changes tend to improve them together.',
    },
    { kind: 'lab', lab: 'ci-cd-pipeline' },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'We treated "deploy to production" as one step. In practice, how you replace the running version matters a great deal. You can do it all at once, a few servers at a time, or for 1% of users first. That’s the next lesson, [Deployment strategies](lesson:deployment-strategies). With many [microservices](lesson:monoliths-and-microservices), each service usually has its own pipeline and is deployed independently. That makes all of this matter even more.',
    },
  ],
  takeaways: [
    'Changes reach `main` through pull requests guarded by **automated checks** and **code review**. A failing check blocks the merge.',
    '**CI** builds and tests every change and produces one immutable, versioned **artifact** (for example an image tagged with the commit SHA and identified by its digest).',
    '**Build once, deploy many**: the same artifact is promoted through dev, QA, staging and production. Only configuration and secrets differ per environment.',
    '**Continuous delivery** keeps every change releasable, and a person approves production. **Continuous deployment** ships every change that passes all checks automatically.',
    'Gates (tests, approvals, audit records) stop bad artifacts from being promoted. A fix is always a new change and a new artifact.',
    'Rolling back means redeploying the previous good artifact. Database migrations must stay backward compatible for that to work.',
  ],
  explainIt:
    'Every change goes on a branch and through a pull request. There, CI runs lint, unit and integration tests, and a reviewer approves. Failing checks block the merge. When it merges, CI builds one immutable artifact, a container image tagged with the commit SHA, and pushes it to a registry. The CD system then promotes that exact artifact through dev, QA and staging. Only configuration and secrets change per environment, and each promotion is guarded by a gate such as end-to-end tests or UAT sign-off.\n\nIn continuous delivery, a person approves the production deploy, and that approval is recorded. In continuous deployment, it ships automatically once every check passes. If production goes wrong, we redeploy the previous good artifact. That is why we keep database migrations backward compatible.',
  references: [
    {
      title: 'Continuous Integration',
      url: 'https://martinfowler.com/articles/continuousIntegration.html',
      source: 'Martin Fowler',
      note: 'The long-standing guide to CI practices, updated in 2024. Beginner to intermediate.',
    },
    {
      title: 'DORA’s software delivery performance metrics',
      url: 'https://dora.dev/guides/dora-metrics/',
      source: 'DORA (Google Cloud)',
      note: 'Definitions of the delivery metrics teams use to measure their pipelines.',
    },
    {
      title: 'About protected branches',
      url: 'https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches',
      source: 'GitHub Docs',
      note: 'The real settings behind required reviews and status checks.',
    },
    {
      title: 'OpenGitOps',
      url: 'https://opengitops.dev/',
      source: 'CNCF GitOps Working Group',
      note: 'The four principles of pull-based, Git-driven deployment.',
    },
  ],
});
