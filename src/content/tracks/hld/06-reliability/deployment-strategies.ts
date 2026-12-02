import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Shared: users and load balancer ---------- */

const users: DiagramNode = {
  id: 'users',
  label: 'Users',
  kind: 'user',
  x: 80,
  y: 190,
  w: 110,
  info: 'Live production traffic: the diners. Every strategy here is about what these users experience while the version changes.',
};

const lb: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  kind: 'loadbalancer',
  x: 270,
  y: 190,
  w: 150,
  info: 'Decides which servers receive traffic. Deployment strategies mostly work by changing what the load balancer sends where.',
};

function server(id: string, label: string, y: number): DiagramNode {
  return {
    id,
    label,
    kind: 'server',
    x: 590,
    y,
    w: 150,
    info: 'One instance of the application. Each instance runs exactly one version at a time.',
  };
}

const s1 = server('s1', 'Server 1', 55);
const s2 = server('s2', 'Server 2', 145);
const s3 = server('s3', 'Server 3', 235);
const s4 = server('s4', 'Server 4', 325);

const fleetEdges = [
  { id: 'u-lb', from: 'users', to: 'lb' },
  { id: 'lb-s1', from: 'lb', to: 's1' },
  { id: 'lb-s2', from: 'lb', to: 's2' },
  { id: 'lb-s3', from: 'lb', to: 's3' },
  { id: 'lb-s4', from: 'lb', to: 's4' },
];

const allV1 = {
  s1: { badge: 'v1' },
  s2: { badge: 'v1' },
  s3: { badge: 'v1' },
  s4: { badge: 'v1' },
};

/* ---------- Blue-green ---------- */

const router: DiagramNode = {
  id: 'router',
  label: 'Router',
  sublabel: 'load balancer',
  kind: 'loadbalancer',
  x: 280,
  y: 190,
  w: 150,
  info: 'Points all production traffic at one environment. Switching is a single configuration change. For example, you change which group of servers the load balancer forwards to, or update a DNS record.',
};

const blue: DiagramNode = {
  id: 'blue',
  label: 'Blue',
  sublabel: 'full environment',
  kind: 'container',
  x: 600,
  y: 95,
  w: 170,
  info: 'A complete production environment: enough servers to carry all traffic.',
};

const green: DiagramNode = {
  id: 'green',
  label: 'Green',
  sublabel: 'full environment',
  kind: 'container',
  x: 600,
  y: 285,
  w: 170,
  info: 'An identical environment. At any moment one color is live and the other is idle or being prepared.',
};

const sharedDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'shared',
  kind: 'database',
  x: 270,
  y: 330,
  w: 140,
  hidden: true,
  info: 'Usually both environments use the same database, so the schema must work with both the old and the new version at once.',
};

/* ---------- Canary ---------- */

const stable: DiagramNode = {
  id: 'stable',
  label: 'Stable fleet',
  sublabel: 'v1',
  kind: 'server',
  x: 590,
  y: 90,
  w: 160,
  info: 'The servers running the current version, carrying most of the traffic.',
};

const canary: DiagramNode = {
  id: 'canary',
  label: 'Canary',
  sublabel: 'v2',
  kind: 'server',
  x: 590,
  y: 220,
  w: 160,
  hidden: true,
  info: 'A small number of servers running the new version. They receive a small, controlled share of real traffic.',
};

const metrics: DiagramNode = {
  id: 'metrics',
  label: 'Canary analysis',
  sublabel: 'compares metrics',
  kind: 'monitor',
  x: 320,
  y: 330,
  w: 180,
  hidden: true,
  info: 'Compares error rate and latency of the canary against the stable fleet over the same period. Then it decides whether to continue, pause or roll back.',
};

/* ---------- Expand and contract ---------- */

const appOld: DiagramNode = {
  id: 'old',
  label: 'Old instances',
  kind: 'server',
  x: 130,
  y: 90,
  w: 160,
  info: 'Instances still running the previous release. During a rolling or canary deploy these run at the same time as the new ones.',
};

const appNew: DiagramNode = {
  id: 'new',
  label: 'New instances',
  kind: 'server',
  x: 130,
  y: 260,
  w: 160,
  info: 'Instances running the release being rolled out.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'users table',
  kind: 'database',
  x: 600,
  y: 175,
  w: 160,
  info: 'The table being changed. We want to rename the column `name` to `full_name` without breaking anything.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Saturday, 8 pm, the busiest hour of the week for a food delivery app. The team has a new checkout ready to ship. If they stop the servers to swap versions, orders fail while hungry people stare at a spinner. If they move everyone to the new code at once and it has a bug, every customer meets that bug in the same minute.\n\nMost production incidents start with a change: new code, new configuration, a database migration. Yet teams ship changes every day. A **deployment strategy** is how you make each change **safe**: no downtime, problems spotted while they affect few users, and a fast way back.\n\n[CI/CD pipelines and environments](lesson:ci-cd-and-environments) got a tested artifact ready for production. What’s left is the last step, and it’s the one users feel: **how the new version takes over real production traffic**.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A new dish on the menu',
      text: 'A busy restaurant has a new dish. It could close for a day and reopen with new menus. It could swap the menus one table at a time. It could lay out a second dining room with the new menu, move the guests across, and keep the old room ready in case the dish flops. Or it could offer the new dish to a few tables first, watch their faces, and put it on the full menu only if they’re happy.\n\nThose four choices are the four strategies: **recreate**, **rolling**, **blue-green** and **canary**.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Deploy', meaning: 'Putting a new version of the code onto production servers.' },
        { term: 'Release', meaning: 'Making a change visible to users. With feature flags, this can happen separately from the deploy.' },
        { term: 'Rollback', meaning: 'Returning to the previous known-good version after a bad change.' },
        { term: 'Draining', meaning: 'Removing an instance from the load balancer and letting its in-flight requests finish before stopping it.' },
        { term: 'Canary', meaning: 'Sending a small share of real traffic to the new version first, and expanding only if its metrics look healthy.' },
      ],
    },
    { kind: 'heading', text: 'Why deploys are risky' },
    {
      kind: 'list',
      items: [
        '**Tests can’t cover production.** Real traffic, real data and real scale find bugs that staging never did.',
        '**Two versions run at once.** During most deploys, old and new code serve users side by side and share the same database and caches.',
        '**Restarts hurt.** Stopping a process drops in-flight requests and open connections. A fresh process also starts with cold caches: its in-memory caches are empty, so its first requests are slower until they fill up again.',
        '**Rollback isn’t always possible.** You can redeploy old code. But you can’t easily undo a migration that deleted a column, or an SMS already sent to customers.',
      ],
    },
    { kind: 'heading', text: 'Recreate: stop everything, start the new version' },
    {
      kind: 'text',
      text: 'This is the restaurant that closes for a day. Stop all old instances, then start new ones. It’s easy to reason about, because only one version ever runs. The price is **downtime** between stop and start. That’s acceptable for internal tools or batch systems with maintenance windows, but rarely for user-facing services. A maintenance window is an announced time when the service is allowed to be down, such as Sunday 02:00–03:00.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Recreate deployment',
        width: 800,
        height: 380,
        nodes: [users, lb, s1, s2, s3, s4],
        edges: fleetEdges,
        steps: [
          {
            title: 'All servers run v1',
            caption: 'Four servers run version 1 and share the traffic. Watch what users see when all four are replaced at once.',
            focus: ['users', 'lb', 's1', 's2', 's3', 's4'],
            activeEdges: ['u-lb', 'lb-s1', 'lb-s2', 'lb-s3', 'lb-s4'],
            nodeState: allV1,
            packets: [
              { path: ['users', 'lb', 's1'], label: 'request' },
              { path: ['users', 'lb', 's3'], label: 'request', delay: 0.5 },
              { path: ['s1', 'lb', 'users'], label: '200 OK', tone: 'response', delay: 2 },
              { path: ['s3', 'lb', 'users'], label: '200 OK', tone: 'response', delay: 2.5 },
            ],
            loop: true,
          },
          {
            title: 'Stop every v1 server',
            caption: 'All four are stopped at once. From this moment, nothing can serve requests.',
            focus: ['s1', 's2', 's3', 's4'],
            nodeState: {
              s1: { tone: 'error', badge: 'stopped' },
              s2: { tone: 'error', badge: 'stopped' },
              s3: { tone: 'error', badge: 'stopped' },
              s4: { tone: 'error', badge: 'stopped' },
            },
          },
          {
            title: 'Downtime',
            caption: 'Users get errors until the new version is up. For a large app that has to start, warm up and pass health checks, this can take minutes.',
            focus: ['users', 'lb'],
            activeEdges: ['u-lb'],
            nodeState: {
              users: { tone: 'error', note: 'site unavailable' },
              lb: { tone: 'error', badge: 'no healthy hosts' },
              s1: { tone: 'busy', badge: 'starting v2' },
              s2: { tone: 'busy', badge: 'starting v2' },
              s3: { tone: 'busy', badge: 'starting v2' },
              s4: { tone: 'busy', badge: 'starting v2' },
            },
            packets: [
              { path: ['users', 'lb'], label: 'request' },
              { path: ['lb', 'users'], label: '503', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'All servers run v2',
            caption: 'The new version passes its health checks and traffic resumes. Only one version ever ran, but users paid for that simplicity with an outage.',
            focus: ['users', 'lb', 's1', 's2', 's3', 's4'],
            activeEdges: ['u-lb', 'lb-s1', 'lb-s2', 'lb-s3', 'lb-s4'],
            nodeState: {
              s1: { tone: 'ok', badge: 'v2' },
              s2: { tone: 'ok', badge: 'v2' },
              s3: { tone: 'ok', badge: 'v2' },
              s4: { tone: 'ok', badge: 'v2' },
            },
            packets: [
              { path: ['users', 'lb', 's2'], label: 'request' },
              { path: ['users', 'lb', 's4'], label: 'request', delay: 0.5 },
              { path: ['s2', 'lb', 'users'], label: '200 OK', tone: 'response', delay: 2 },
              { path: ['s4', 'lb', 'users'], label: '200 OK', tone: 'response', delay: 2.5 },
            ],
            loop: true,
          },
        ],
      },
    },
    { kind: 'heading', text: 'Rolling update: replace instances a few at a time' },
    {
      kind: 'text',
      text: 'Now the restaurant swaps menus table by table. A **rolling update** replaces instances gradually. Take one out of the load balancer, upgrade it, check it’s healthy, put it back, and move on to the next. The rest of the fleet keeps serving, so there’s no downtime, as long as the remaining instances can carry the load.\n\nRolling updates are the default in many platforms. [Kubernetes](lesson:containers-and-orchestration) is a widely used system for running containers across many machines (met in [Service discovery](lesson:service-discovery-and-communication)). It controls the pace with two settings. The `maxUnavailable` setting is how many instances may be out of service at once. The `maxSurge` setting is how many extra instances may be started above the normal count during the update.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Rolling update, one server at a time',
        width: 800,
        height: 380,
        nodes: [users, lb, s1, s2, s3, s4],
        edges: fleetEdges,
        steps: [
          {
            title: 'All servers run v1',
            caption: 'Four servers share the traffic. Each carries about 25%, and the fleet has enough spare capacity to run on three. Let’s replace them one at a time while users keep ordering.',
            focus: ['users', 'lb', 's1', 's2', 's3', 's4'],
            activeEdges: ['u-lb', 'lb-s1', 'lb-s2', 'lb-s3', 'lb-s4'],
            nodeState: allV1,
            packets: [
              { path: ['users', 'lb', 's1'], label: 'request' },
              { path: ['s1', 'lb', 'users'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            loop: true,
          },
          {
            title: 'Drain server 1',
            caption: 'The load balancer stops sending **new** requests to server 1, so the next request goes to server 2. Requests already in progress on server 1 are allowed to finish, so nobody gets cut off. This is called draining.',
            focus: ['users', 'lb', 's1', 's2'],
            activeEdges: ['u-lb', 'lb-s1', 'lb-s2', 'lb-s3', 'lb-s4'],
            nodeState: { ...allV1, s1: { tone: 'warn', badge: 'draining' } },
            packets: [
              { path: ['s1', 'lb', 'users'], label: 'last reply', tone: 'response' },
              { path: ['users', 'lb', 's2'], label: 'new request', delay: 0.5 },
              { path: ['s2', 'lb', 'users'], label: '200 OK', tone: 'response', delay: 2.5 },
            ],
          },
          {
            title: 'Upgrade server 1',
            caption: 'With no traffic left, server 1 is stopped and restarted with v2. The other three carry all the load in the meantime.',
            focus: ['s1', 's2', 's3', 's4'],
            activeEdges: ['lb-s2', 'lb-s3', 'lb-s4'],
            nodeState: { ...allV1, s1: { tone: 'busy', badge: 'starting v2' }, s2: { badge: 'v1 · 33%' }, s3: { badge: 'v1 · 33%' }, s4: { badge: 'v1 · 33%' } },
          },
          {
            title: 'Health check, then back in rotation',
            caption: 'Server 1 passes its health checks and the load balancer starts sending it traffic again. Now **two versions serve users at the same time**.',
            focus: ['lb', 's1'],
            activeEdges: ['lb-s1', 'lb-s2', 'lb-s3', 'lb-s4'],
            nodeState: { ...allV1, s1: { tone: 'ok', badge: 'v2' } },
            packets: [
              { path: ['lb', 's1'], label: 'GET /healthz' },
              { path: ['s1', 'lb'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Repeat for server 2',
            caption: 'Server 2 is drained, upgraded and health-checked in the same way, then returned to rotation. Half the fleet now runs v2.',
            focus: ['lb', 's2'],
            activeEdges: ['lb-s1', 'lb-s2', 'lb-s3', 'lb-s4'],
            nodeState: { s1: { tone: 'ok', badge: 'v2' }, s2: { tone: 'ok', badge: 'v2' }, s3: { badge: 'v1' }, s4: { badge: 'v1' } },
            packets: [
              { path: ['lb', 's2'], label: 'GET /healthz' },
              { path: ['s2', 'lb'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'A bad instance stops the rollout',
            caption: 'Suppose server 3 never becomes healthy on v2: its health checks fail. A good rollout **pauses** here instead of continuing, and server 3 gets no traffic. Most of the fleet is unaffected.',
            focus: ['lb', 's3'],
            activeEdges: ['lb-s1', 'lb-s2', 'lb-s4'],
            nodeState: { s1: { tone: 'ok', badge: 'v2' }, s2: { tone: 'ok', badge: 'v2' }, s3: { tone: 'error', badge: 'v2 unhealthy' }, s4: { badge: 'v1' } },
            packets: [
              { path: ['lb', 's3'], label: 'GET /healthz' },
              { path: ['s3', 'lb'], label: '500', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Roll back, in reverse',
            caption: 'The team, or automation, rolls back by running the same process in reverse. Server 3 goes back to v1 and rejoins. Servers 2 and 1 are next, drained and returned to v1 one at a time. That isn’t instant.',
            focus: ['lb', 's1', 's2', 's3'],
            activeEdges: ['lb-s1', 'lb-s2', 'lb-s3', 'lb-s4'],
            nodeState: { s1: { tone: 'warn', badge: 'v2 · next' }, s2: { tone: 'busy', badge: 'back to v1' }, s3: { tone: 'ok', badge: 'v1' }, s4: { badge: 'v1' } },
            packets: [
              { path: ['lb', 's3'], label: 'GET /healthz' },
              { path: ['s3', 'lb'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Or, if all is well, finish',
            caption: 'Rewind to server 3. In the normal case it becomes healthy, server 4 follows, and the whole fleet runs v2 with no downtime at any point.',
            focus: ['users', 'lb', 's1', 's2', 's3', 's4'],
            activeEdges: ['u-lb', 'lb-s1', 'lb-s2', 'lb-s3', 'lb-s4'],
            nodeState: { s1: { tone: 'ok', badge: 'v2' }, s2: { tone: 'ok', badge: 'v2' }, s3: { tone: 'ok', badge: 'v2' }, s4: { tone: 'ok', badge: 'v2' } },
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Kubernetes defaults',
      text: 'A Pod is Kubernetes’ unit for one running instance. The Kubernetes documentation for [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) defines `maxUnavailable` as "the maximum number of Pods that can be unavailable during the update process". It defines `maxSurge` as "the maximum number of Pods that can be created over the desired number of Pods". Both default to 25%. For a deployment of 8 instances, at least 6 stay up and at most 10 run at once. So the update replaces about two instances at a time.\n\n**A rolling update buys zero downtime with a slow way back, and for a while, two versions serve users side by side.**',
    },
    { kind: 'heading', text: 'Blue-green: two environments and a switch' },
    {
      kind: 'text',
      text: 'This is the second dining room. In a **blue-green deployment** you run two identical production environments. One of them, say blue, serves all traffic. You deploy the new version to the other one, green, and test it there while nobody is looking. Then you switch the router so all traffic goes to green at once. Blue stays running, untouched, like the old dining room kept laid out, so rolling back is just switching the router back.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Blue-green deployment',
        width: 800,
        height: 380,
        nodes: [users, router, blue, green, sharedDb],
        edges: [
          { id: 'u-r', from: 'users', to: 'router' },
          { id: 'r-b', from: 'router', to: 'blue' },
          { id: 'r-g', from: 'router', to: 'green', dashed: true },
          { id: 'b-db', from: 'blue', to: 'db', dashed: true, hidden: true },
          { id: 'g-db', from: 'green', to: 'db', dashed: true, hidden: true },
        ],
        steps: [
          {
            title: 'Blue is live',
            caption: 'All production traffic goes to the blue environment, running v1. Green is idle, ready to receive the new version.',
            focus: ['users', 'router', 'blue'],
            activeEdges: ['u-r', 'r-b'],
            nodeState: { blue: { tone: 'ok', badge: 'v1 · LIVE' }, green: { badge: 'idle' } },
            packets: [
              { path: ['users', 'router', 'blue'], label: 'requests' },
              { path: ['blue', 'router', 'users'], label: 'responses', tone: 'response', delay: 2 },
            ],
            loop: true,
          },
          {
            title: 'Deploy v2 to green',
            caption: 'The new version is deployed to green while blue keeps serving everyone. Users aren’t affected at all.',
            focus: ['green'],
            activeEdges: ['u-r', 'r-b'],
            nodeState: { blue: { tone: 'ok', badge: 'v1 · LIVE' }, green: { tone: 'busy', badge: 'deploying v2' } },
          },
          {
            title: 'Test green before anyone sees it',
            caption: 'The team runs smoke tests against green through a private address. Green is a real production environment, so these tests are more realistic than staging.',
            focus: ['green'],
            nodeState: { blue: { tone: 'ok', badge: 'v1 · LIVE' }, green: { tone: 'ok', badge: 'v2 · tested' } },
            inspect: [{ label: 'Smoke test run', content: 'target: https://green.internal.example.com\n✓ GET  /healthz            200   12 ms\n✓ POST /login (test user)   200   88 ms\n✓ GET  /orders              200   41 ms\n✓ POST /checkout (sandbox)  201  140 ms' }],
          },
          {
            title: 'Switch the router',
            caption: 'One configuration change points the router at green. All new requests now go to v2. There was never a moment with no healthy servers.',
            focus: ['users', 'router', 'green'],
            activeEdges: ['u-r', 'r-g'],
            nodeState: { green: { tone: 'ok', badge: 'v2 · LIVE' }, blue: { badge: 'v1 · standby' } },
            packets: [
              { path: ['users', 'router', 'green'], label: 'requests' },
              { path: ['green', 'router', 'users'], label: 'responses', tone: 'response', delay: 2 },
            ],
            loop: true,
          },
          {
            title: 'Problem? Switch back',
            caption: 'If errors rise after the switch, flip the router back to blue, which is still running v1 with warm processes. Rollback takes seconds instead of a redeploy.',
            focus: ['router', 'blue', 'green'],
            activeEdges: ['u-r', 'r-b'],
            nodeState: { blue: { tone: 'ok', badge: 'v1 · LIVE' }, green: { tone: 'error', badge: 'v2 · errors' } },
            packets: [
              { path: ['users', 'router', 'blue'], label: 'requests' },
              { path: ['blue', 'router', 'users'], label: 'responses', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'The catch: one shared database',
            caption: 'Both colors usually share one database. While either version might be live, the schema must work for both. And rolling back the code doesn’t roll back data that v2 already wrote.',
            show: ['db', 'b-db', 'g-db'],
            focus: ['blue', 'green', 'db'],
            activeEdges: ['b-db', 'g-db'],
            nodeState: { db: { tone: 'warn', badge: 'suits v1 and v2' } },
            packets: [
              { path: ['blue', 'db'], label: 'v1 queries', tone: 'data' },
              { path: ['green', 'db'], label: 'v2 queries', tone: 'data', delay: 0.5 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Blue-green gives instant switchover and instant rollback. The cost is **double capacity** during the deploy, and an all-at-once switch. If v2 has a bug that only appears under real load, every user meets it at the same moment. Canary releases fix exactly that.\n\n**Blue-green keeps the old menu ready, but every guest tastes the new dish at once.**',
    },
    { kind: 'heading', text: 'Canary: a small share of traffic first' },
    {
      kind: 'text',
      text: 'This is the new dish offered to a few tables first. A **canary release** sends a small percentage of real traffic to the new version, and compares its health with the old version, side by side, over the same period. If the canary looks as good as the stable fleet, traffic goes up step by step. If it looks worse, traffic is pulled back before most users notice. The name comes from canaries once taken into coal mines as an early warning of gas.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Canary release with automated analysis',
        width: 800,
        height: 380,
        nodes: [users, lb, stable, canary, metrics],
        edges: [
          { id: 'u-lb', from: 'users', to: 'lb' },
          { id: 'lb-st', from: 'lb', to: 'stable' },
          { id: 'lb-ca', from: 'lb', to: 'canary', hidden: true },
          { id: 'st-m', from: 'stable', to: 'metrics', dashed: true, hidden: true },
          { id: 'ca-m', from: 'canary', to: 'metrics', dashed: true, hidden: true },
        ],
        steps: [
          {
            title: '100% on the stable version',
            caption: 'All traffic goes to the stable fleet running v1. Next, a few servers with v2 will get a small, measured share.',
            focus: ['users', 'lb', 'stable'],
            activeEdges: ['u-lb', 'lb-st'],
            nodeState: { stable: { tone: 'ok', badge: '100%' } },
            packets: [
              { path: ['users', 'lb', 'stable'], label: 'requests' },
              { path: ['stable', 'lb', 'users'], label: 'responses', tone: 'response', delay: 2 },
            ],
            loop: true,
          },
          {
            title: 'Start a canary at 5%',
            caption: 'A small number of v2 instances are added, and the load balancer sends them 5% of requests. If v2 is broken, about 5% of requests fail for a few minutes, not all of them.',
            show: ['canary', 'lb-ca'],
            focus: ['lb', 'stable', 'canary'],
            activeEdges: ['lb-st', 'lb-ca'],
            nodeState: { stable: { tone: 'ok', badge: '95%' }, canary: { tone: 'busy', badge: '5%' } },
            packets: [
              { path: ['users', 'lb', 'stable'], label: 'requests' },
              { path: ['users', 'lb', 'canary'], label: '1 in 20', delay: 0.5 },
              { path: ['stable', 'lb', 'users'], label: 'responses', tone: 'response', delay: 2 },
              { path: ['canary', 'lb', 'users'], label: 'responses', tone: 'response', delay: 2.5 },
            ],
            loop: true,
          },
          {
            title: 'Compare the canary with the baseline',
            caption: 'An analysis step compares error rate and latency for v2 against v1 over the same window. Comparing like with like filters out changes caused by time of day or traffic mix.',
            show: ['metrics', 'st-m', 'ca-m'],
            focus: ['stable', 'canary', 'metrics'],
            activeEdges: ['st-m', 'ca-m'],
            nodeState: { metrics: { tone: 'ok', badge: 'PASS' }, stable: { badge: '95%' }, canary: { badge: '5%' } },
            packets: [
              { path: ['stable', 'metrics'], label: 'metrics', tone: 'data' },
              { path: ['canary', 'metrics'], label: 'metrics', tone: 'data' },
            ],
            inspect: [{ label: 'Canary analysis (15 min)', content: '              stable v1   canary v2   limit\nerror rate    0.21%       0.19%       +0.1 pts\np99 latency   310 ms      322 ms      +10%\nCPU / req     1.0x        1.04x       +20%\n\nresult: PASS -> promote to 25%' }],
          },
          {
            title: 'Ramp to 25%, then 50%',
            caption: 'Traffic increases in stages, with another analysis at each one. Some problems only appear under more load, or for rarer requests. They get a chance to show up while the blast radius is still limited. The blast radius is how many users a problem can reach.',
            focus: ['lb', 'stable', 'canary'],
            activeEdges: ['lb-st', 'lb-ca'],
            nodeState: { stable: { tone: 'ok', badge: '50%' }, canary: { tone: 'ok', badge: '50%' }, metrics: { tone: 'ok', badge: 'PASS' } },
            packets: [
              { path: ['users', 'lb', 'stable'], label: 'requests' },
              { path: ['users', 'lb', 'canary'], label: 'requests', delay: 0.5 },
              { path: ['stable', 'lb', 'users'], label: 'responses', tone: 'response', delay: 2 },
              { path: ['canary', 'lb', 'users'], label: 'responses', tone: 'response', delay: 2.5 },
            ],
            loop: true,
          },
          {
            title: 'Promote to 100%',
            caption: 'After the last stage passes, v2 takes all traffic and the old instances are removed. The release is complete.',
            focus: ['users', 'lb', 'canary'],
            activeEdges: ['u-lb', 'lb-ca'],
            nodeState: { canary: { tone: 'ok', badge: '100%' }, stable: { badge: '0% · retiring' } },
            packets: [
              { path: ['users', 'lb', 'canary'], label: 'requests' },
              { path: ['canary', 'lb', 'users'], label: 'responses', tone: 'response', delay: 2 },
            ],
            loop: true,
          },
          {
            title: 'Rewind: a bad canary',
            caption: 'Now imagine a different v2. At the 5% stage, some of the requests it gets fail with `500`. Five minutes in, the analysis sees its error rate far above the stable fleet’s.',
            focus: ['users', 'lb', 'stable', 'canary', 'metrics'],
            activeEdges: ['lb-ca', 'st-m', 'ca-m'],
            packets: [
              { path: ['users', 'lb', 'canary'], label: '1 in 20' },
              { path: ['canary', 'lb', 'users'], label: '500', tone: 'error', delay: 2 },
            ],
            nodeState: { stable: { tone: 'ok', badge: '95%' }, canary: { tone: 'error', badge: '5% · errors' }, metrics: { tone: 'error', badge: 'FAIL' } },
            inspect: [{ label: 'Canary analysis (5 min)', content: '              stable v1   canary v2   limit\nerror rate    0.21%       2.40%       +0.1 pts\np99 latency   310 ms      890 ms      +10%\n\nresult: FAIL -> roll back' }],
          },
          {
            title: 'Automated rollback',
            caption: 'Without waiting for a human, the deployment system sets the canary’s traffic to 0% and pages the team. About 5% of requests saw errors for a few minutes, instead of every user.',
            focus: ['lb', 'stable', 'canary'],
            activeEdges: ['u-lb', 'lb-st'],
            nodeState: { stable: { tone: 'ok', badge: '100%' }, canary: { tone: 'error', badge: '0% · rolled back' }, metrics: { tone: 'error', badge: 'FAIL' } },
            packets: [
              { path: ['users', 'lb', 'stable'], label: 'requests' },
              { path: ['stable', 'lb', 'users'], label: 'responses', tone: 'response', delay: 2 },
            ],
            loop: true,
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Let a few tables taste it first. A bad dish then upsets a few tables, not the whole restaurant.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Automated canary analysis at Netflix and Google',
      text: 'In April 2018, Google and Netflix released [Kayenta](https://cloud.google.com/blog/products/gcp/introducing-kayenta-an-open-automated-canary-analysis-tool-from-google-and-netflix), an open-source automated canary analysis service. It grew out of Netflix’s internal canary system. Their announcement describes the same comparison as the diagram. A small share of production traffic, "for example 1%", goes to a canary and to a freshly deployed **baseline** running the current production code. Then their metrics are compared. The canary "should behave as well or better than the baseline." A judge scores the metrics from 0 to 100, and a failing score triggers a rollback.',
    },
    {
      kind: 'table',
      caption: 'The strategies compared.',
      columns: ['Strategy', 'Downtime', 'Rollback', 'Extra capacity', 'Risk exposure'],
      rows: [
        ['Recreate', 'Yes', 'Redeploy old version (slow)', 'None', 'Everyone, after an outage'],
        ['Rolling', 'No', 'Roll back instance by instance', 'Little (one or a few extra instances)', 'Grows as the rollout proceeds'],
        ['Blue-green', 'No', 'Switch back (seconds)', 'Double during the deploy', 'Everyone at the moment of the switch'],
        ['Canary', 'No', 'Set canary traffic to 0% (fast)', 'A few instances', 'A small, controlled share first'],
      ],
    },
    {
      kind: 'think',
      question: 'Your v2 changes the format of a value stored in a shared cache. During a rolling update, v1 and v2 instances both read and write that cache. What could go wrong, and how would you avoid it?',
      answer: 'A v1 instance may read a value written by v2, or the reverse, and fail to parse it. That causes errors that bounce between versions until the rollout finishes. And rolling back wouldn’t remove the v2-format entries. One fix is to make v2 able to read both formats before it writes the new one. Another is to use a new cache key, for example with a version suffix, so the two versions never read each other’s entries. The same "old and new run together" rule applies to databases, which is the next topic.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'How Google defines a canary',
      text: 'Google’s SRE Workbook chapter [Canarying Releases](https://sre.google/workbook/canarying-releases/) defines canarying as "a partial and time-limited deployment of a change in a service and its evaluation." It calls the part that gets the change the canary, and the rest the control. It notes that canarying is "effectively an A/B testing process." Its worked example shows why the share matters. A 5% canary that fails 20% of its requests produces only a 1% error rate overall.',
    },
    { kind: 'heading', text: 'Feature flags: deploy is not release' },
    {
      kind: 'text',
      text: 'Back in the restaurant, the kitchen can learn to cook the new dish days before it’s printed on the menu. Knowing how to cook it and offering it are two separate decisions.\n\nSoftware can split them the same way. A **feature flag**, also called a feature toggle, is a condition in the code that turns a feature on or off. It’s controlled by configuration that can change while the app is running. The **deploy** puts the new code on the servers with the flag off, so users see nothing new. The **release** happens later, when someone turns the flag on. It can go to internal staff first, then 1% of users, then everyone, without deploying again.',
    },
    {
      kind: 'code',
      language: 'ts',
      caption: 'A feature flag check. The flag service decides per user, based on rules that can change without a deploy.',
      code: `if (flags.isEnabled('new-checkout', { userId: user.id, country: user.country })) {
  return renderNewCheckout(cart);
}
return renderOldCheckout(cart);`,
    },
    {
      kind: 'text',
      text: 'Both checkouts ship in the same deploy. On every request, `flags.isEnabled` asks whether `new-checkout` is on for this user, using rules such as a percentage of users or a country. Change the rule, and the next request gets the new answer, with no deploy at all. That one switch opens up several uses:',
    },
    {
      kind: 'list',
      items: [
        '**Gradual rollout**: enable for 1%, 10%, 50% of users, much like a canary but at the level of a single feature.',
        '**Dark launch**: ship code to production and run it without showing users anything. For example, send a copy of real requests to a new backend and discard its results. This tests the new code under real load.',
        '**Kill switch**: a flag that turns off a risky or expensive feature instantly during an incident, faster than any rollback.',
        '**Cost**: every flag is a branch in the code. Old flags that are always on become clutter and hide bugs, so remove them once a release is complete.',
      ],
    },
    {
      kind: 'text',
      text: '**A deploy puts code on the servers. A release puts it in front of users. Flags let you do them on different days.**',
    },
    { kind: 'heading', text: 'Changing the database safely: expand and contract' },
    {
      kind: 'text',
      text: 'Rolling, canary and blue-green deploys all share one thing: for a while, **old and new code run at the same time against the same database**. A migration that breaks the old code, like renaming a column in one step, causes errors on every old instance the moment it runs. Rolling back the code won’t help if the migration already removed what the old code needs.\n\nThe safe pattern is **expand and contract**, also called parallel change. First, expand the schema so both versions work. Then move over gradually. Only contract, which means removing the old parts, once nothing uses them. Let’s rename `users.name` to `full_name` without failing a single request.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Renaming a column with expand and contract',
        width: 800,
        height: 340,
        nodes: [appOld, appNew, db],
        edges: [
          { id: 'o-db', from: 'old', to: 'db' },
          { id: 'n-db', from: 'new', to: 'db' },
        ],
        steps: [
          {
            title: 'Why not just rename?',
            caption: 'If the migration runs `RENAME COLUMN` while a rollout is in progress, every old instance still running `SELECT name …` fails immediately. The safe way takes six small steps.',
            focus: ['old', 'db'],
            activeEdges: ['o-db'],
            nodeState: { old: { tone: 'error', badge: 'reads name' }, db: { tone: 'error', badge: 'name is gone' } },
            packets: [
              { path: ['old', 'db'], label: 'SELECT name' },
              { path: ['db', 'old'], label: 'column not found', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'The tempting migration', content: 'ALTER TABLE users RENAME COLUMN name TO full_name;\n\n-- old code, still running on some instances:\nSELECT id, name FROM users WHERE id = 42;\nERROR:  column "name" does not exist' }],
          },
          {
            title: '1. Expand: add the new column',
            caption: 'Add `full_name` alongside `name`. Allow nulls (empty values), since existing rows have no full name yet. Old code ignores the new column, so nothing breaks. Adding a nullable column is usually quick, but check how your database handles it on large tables.',
            focus: ['db'],
            nodeState: { db: { tone: 'ok', badge: 'name + full_name' }, old: { badge: 'reads name' } },
            inspect: [{ label: 'Migration 1', content: 'ALTER TABLE users ADD COLUMN full_name text;' }],
          },
          {
            title: '2. Deploy code that writes both',
            caption: 'The new release writes every change to both columns but still reads `name`. Old and new instances can run side by side safely.',
            focus: ['old', 'new', 'db'],
            activeEdges: ['o-db', 'n-db'],
            nodeState: { old: { badge: 'writes name' }, new: { tone: 'ok', badge: 'writes both' }, db: { badge: 'name + full_name' } },
            packets: [
              { path: ['old', 'db'], label: 'UPDATE name' },
              { path: ['new', 'db'], label: 'UPDATE both', delay: 0.5 },
            ],
            inspect: [{ label: 'New code’s write', content: 'UPDATE users\nSET name = $1, full_name = $1\nWHERE id = $2;' }],
          },
          {
            title: '3. Backfill existing rows',
            caption: 'Once every instance writes both columns, copy the old values into rows where `full_name` is empty or out of date. An old instance may have updated `name` alone during the rollout. Do it in small batches so the table is never locked for long. While rows are locked, other queries on them must wait.',
            focus: ['db'],
            nodeState: { db: { tone: 'busy', badge: 'backfilling' }, old: { badge: 'none running' }, new: { tone: 'ok', badge: 'writes both' } },
            inspect: [{ label: 'Backfill (repeated in batches)', content: 'UPDATE users\nSET full_name = name\nWHERE id IN (\n  SELECT id FROM users\n  WHERE full_name IS DISTINCT FROM name\n  LIMIT 1000\n);' }],
          },
          {
            title: '4. Read from the new column',
            caption: 'The next release reads `full_name`. It still writes both, so rolling back to the previous release stays safe: `name` is still up to date.',
            focus: ['new', 'db'],
            activeEdges: ['n-db'],
            nodeState: { new: { tone: 'ok', badge: 'reads full_name' }, db: { tone: 'ok', badge: 'both complete' } },
            packets: [
              { path: ['new', 'db'], label: 'SELECT full_name' },
              { path: ['db', 'new'], label: 'Asha Rao', tone: 'data', delay: 1 },
            ],
          },
          {
            title: '5. Stop writing the old column',
            caption: 'After the new reads have run safely for a while, a release stops writing `name`. Nothing reads it any more.',
            focus: ['new', 'db'],
            activeEdges: ['n-db'],
            nodeState: { new: { tone: 'ok', badge: 'full_name only' }, db: { badge: 'name unused' } },
            packets: [{ path: ['new', 'db'], label: 'UPDATE full_name' }],
          },
          {
            title: '6. Contract: drop the old column',
            caption: 'Finally, remove `name`. This is the only irreversible step, so it comes last, often days later, once you’re sure no code or report still uses it.',
            focus: ['db'],
            nodeState: { db: { tone: 'ok', badge: 'full_name only' } },
            inspect: [{ label: 'Migration 2', content: 'ALTER TABLE users DROP COLUMN name;' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Six steps take longer than one `RENAME`. But look at what you get: at every step, both the current and the previous release work against the schema, which is exactly what rolling and canary deploys need.\n\n**Expand and contract turns one risky change into several boring ones, each of which can be reversed.**',
    },
    { kind: 'heading', text: 'Automated rollback on bad metrics' },
    {
      kind: 'text',
      text: 'The canary diagram ended with the deployment system rolling back on its own. That’s worth aiming for in every strategy. A human watching graphs after a deploy is slow and easily distracted, especially at 8 pm on a Saturday.\n\nBefore a rollout starts, decide which metrics define "healthy". These are usually the same SLIs from [Availability and redundancy](lesson:availability-and-redundancy), such as error rate and p99 latency, plus a few business signals like successful checkouts. Also decide the thresholds, and how long to watch. The deployment system then promotes or rolls back based on those numbers. Humans are paged to investigate rather than to react.\n\nAutomatic rollback only works if rolling back is safe. That’s one more reason for expand-and-contract migrations and feature flags: they keep the previous version runnable at every step, like the old menu kept ready.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Putting it together',
      text: 'Many teams combine these techniques. A pipeline promotes a tested build. A canary or rolling update moves it into production with automated analysis. Feature flags control when users actually see new features. And schema changes follow expand and contract.\n\nMany hosting platforms and container orchestrators offer parts of this out of the box. A container orchestrator is a system such as Kubernetes that starts, stops and places containers across machines. Built-in features include rolling updates and weighted traffic splitting for canaries, for example 95% of requests to v1 and 5% to v2. Some also offer instant switching between immutable deployments. Each such deploy is a separate copy that is never modified, so switching back just points traffic at the previous one.',
    },
  ],
  takeaways: [
    'Deploys are risky because tests cannot cover production and **old and new versions run at the same time**.',
    '**Recreate** causes downtime. **Rolling** updates replace instances gradually with no downtime but slow rollback.',
    '**Blue-green** switches all traffic between two identical environments: instant rollback, double capacity, all-at-once exposure.',
    '**Canary** releases send a small share of traffic first, compare metrics with the stable version, then ramp up, or roll back automatically.',
    '**Feature flags** separate deploy from release, enabling gradual rollout, dark launches and kill switches.',
    'Change schemas with **expand and contract** (add, write both, backfill, read new, stop old, drop) so every step works with both versions.',
  ],
  explainIt:
    'Most incidents come from changes, so I want deploys with no downtime, small exposure and fast rollback. Rolling updates replace instances a few at a time behind the load balancer. Blue-green keeps two full environments and flips the router, which makes rollback instant but costs double capacity. Canary sends a few percent of real traffic to the new version and compares its error rate and latency with the stable fleet. It then either ramps up or rolls back automatically.\n\nFeature flags let us deploy code dark and release it to users separately, with a kill switch if it misbehaves. Old and new code run side by side during any of these rollouts, so database changes follow expand and contract. We add the new column, write to both, backfill, switch reads, and only then remove the old column.',
  references: [
    {
      title: 'Blue Green Deployment',
      url: 'https://martinfowler.com/bliki/BlueGreenDeployment.html',
      source: 'Martin Fowler',
      note: 'A short introduction to the blue-green pattern. Beginner.',
    },
    {
      title: 'Parallel Change',
      url: 'https://martinfowler.com/bliki/ParallelChange.html',
      source: 'Martin Fowler’s site (Danilo Sato)',
      note: 'The expand, migrate and contract pattern behind safe schema changes.',
    },
    {
      title: 'Canarying Releases',
      url: 'https://sre.google/workbook/canarying-releases/',
      source: 'Google SRE Workbook',
      note: 'How Google thinks about canary size, duration and evaluation. Intermediate.',
    },
    {
      title: 'Introducing Kayenta: An open automated canary analysis tool from Google and Netflix',
      url: 'https://cloud.google.com/blog/products/gcp/introducing-kayenta-an-open-automated-canary-analysis-tool-from-google-and-netflix',
      source: 'Google Cloud blog',
      note: 'How automated canary analysis compares a canary with a baseline and scores it.',
    },
    {
      title: 'Deployments',
      url: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/',
      source: 'Kubernetes documentation',
      note: 'Rolling updates in Kubernetes, including maxUnavailable and maxSurge.',
    },
  ],
});
