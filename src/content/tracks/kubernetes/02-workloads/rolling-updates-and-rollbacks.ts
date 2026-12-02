import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram A: a rolling update, replicas 4, maxSurge 1, maxUnavailable 0 ---------- */

const OLD_RS = 'notes-api-6d8f9c7b45';
const NEW_RS = 'notes-api-5f7d6c8b49';
const BAD_RS = 'notes-api-7b9c5d48f6';

const rDeploy: DiagramNode = {
  id: 'deploy',
  label: 'Deployment',
  sublabel: 'notes-api',
  kind: 'file',
  x: 85,
  y: 200,
  w: 140,
  info: 'The Deployment `notes-api`: 4 replicas, `maxSurge: 1`, `maxUnavailable: 0`. The Deployment controller moves Pods from the old ReplicaSet to the new one within those limits.',
};

const rOldRs: DiagramNode = {
  id: 'oldrs',
  label: 'RS 6d8f9c7b45',
  sublabel: 'revision 1',
  kind: 'file',
  x: 265,
  y: 105,
  w: 160,
  info: `The old ReplicaSet \`${OLD_RS}\`, whose template runs image 1.4.2. The Deployment controller scales it down one Pod at a time. When it reaches 0 it is kept, empty, so you can roll back.`,
};

const rNewRs: DiagramNode = {
  id: 'newrs',
  label: 'RS 5f7d6c8b49',
  sublabel: 'revision 2',
  kind: 'file',
  x: 265,
  y: 300,
  w: 160,
  hidden: true,
  info: `The new ReplicaSet \`${NEW_RS}\`, whose template runs image 1.5.0. It starts at 0 replicas and is scaled up one Pod at a time.`,
};

const POD_X = [416, 522, 628, 734];

const rPod = (id: string, name: string, version: string, i: number, y: number, hidden: boolean): DiagramNode => ({
  id,
  label: name,
  sublabel: version,
  kind: 'container',
  x: POD_X[i]!,
  y,
  w: 94,
  hidden,
  info: `Pod \`${version === '1.4.2' ? OLD_RS : NEW_RS}-${name}\`, running image \`notes-api:${version}\`.`,
});

const oldPods = ['x2kqp', 'h7zvw', 'tq4nd', 'm9wsb'].map((n, i) => rPod(`o${i + 1}`, n, '1.4.2', i, 105, false));
const newPods = ['r6jcl', 'b8zwm', 'p2gfn', 'w4tkq'].map((n, i) => rPod(`n${i + 1}`, n, '1.5.0', i, 300, true));

/** `kubectl get rs` output with the real column layout. Rows: [name, desired, current, ready, age]. */
function getRs(rows: [string, number, number, number, string][]): string {
  const line = (c: string[]) => `${c[0]!.padEnd(23)}${c[1]!.padEnd(10)}${c[2]!.padEnd(10)}${c[3]!.padEnd(8)}${c[4]}`;
  return ['$ kubectl get rs -n notes', line(['NAME', 'DESIRED', 'CURRENT', 'READY', 'AGE']), ...rows.map((r) => line([r[0], String(r[1]), String(r[2]), String(r[3]), r[4]]))].join('\n');
}

const rsPanel = (newCounts: [number, number, number, string] | null, oldCounts: [number, number, number]) => ({
  label: 'ReplicaSets',
  content: getRs([
    ...(newCounts ? [[NEW_RS, ...newCounts] as [string, number, number, number, string]] : []),
    [OLD_RS, ...oldCounts, '12d'],
  ]),
});

const ok = { tone: 'ok' as const, badge: 'ready' };
const starting = { tone: 'busy' as const, badge: 'starting' };
const leaving = { tone: 'warn' as const, badge: 'terminating' };
const avail = { tone: 'ok' as const, badge: '4 available' };

/* ---------- Diagram B: a failed rollout and a rollback ---------- */

const fDev: DiagramNode = {
  id: 'dev',
  label: 'Dev',
  sublabel: 'kubectl',
  kind: 'user',
  x: 85,
  y: 200,
  w: 130,
  info: 'Dev, the platform engineer, ships the next release and later rolls it back.',
};

const fDeploy: DiagramNode = { ...rDeploy, x: 265, info: 'The Deployment `notes-api`: 4 replicas, `maxSurge: 1`, `maxUnavailable: 0`, `progressDeadlineSeconds: 600`.' };

const fGoodRs: DiagramNode = {
  id: 'goodrs',
  label: 'RS 5f7d6c8b49',
  sublabel: 'revision 2: 1.5.0',
  kind: 'file',
  x: 470,
  y: 95,
  w: 170,
  info: `ReplicaSet \`${NEW_RS}\`, the current working version: image 1.5.0, 4 ready Pods.`,
};

const fGoodPods: DiagramNode = {
  id: 'goodpods',
  label: '4 Pods',
  sublabel: '1.5.0, all ready',
  kind: 'container',
  x: 690,
  y: 95,
  w: 170,
  info: 'The four Pods of revision 2. They keep serving users for the whole failed rollout.',
};

const fBadRs: DiagramNode = {
  id: 'badrs',
  label: 'RS 7b9c5d48f6',
  sublabel: 'revision 3: 1.5.1',
  kind: 'file',
  x: 470,
  y: 300,
  w: 170,
  hidden: true,
  info: `ReplicaSet \`${BAD_RS}\`, created for image 1.5.1. That tag was never pushed to the registry.`,
};

const fBadPod: DiagramNode = {
  id: 'badpod',
  label: 'Pod k5vxd',
  sublabel: 'image 1.5.1',
  kind: 'container',
  x: 690,
  y: 300,
  w: 170,
  hidden: true,
  info: 'The one surge Pod of revision 3. Its image can’t be pulled, so its container never starts and the Pod never becomes ready.',
};

const fRegistry: DiagramNode = {
  id: 'registry',
  label: 'Registry',
  sublabel: 'registry.example.com',
  kind: 'storage',
  x: 690,
  y: 400,
  w: 180,
  hidden: true,
  info: 'Acme’s image registry. The container runtime on the Pod’s node asks it for the image. It has `1.5.0` but no `1.5.1`, because the build that should have pushed it failed.',
};

const deploymentYaml = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: notes-api
  namespace: notes
  labels:
    app: notes-api
spec:
  replicas: 4
  revisionHistoryLimit: 10        # the default: old ReplicaSets kept
  progressDeadlineSeconds: 600    # the default: 10 minutes
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1                 # at most 4 + 1 = 5 Pods
      maxUnavailable: 0           # never fewer than 4 available
  selector:
    matchLabels:
      app: notes-api
  template:
    metadata:
      labels:
        app: notes-api
    spec:
      containers:
        - name: notes-api
          image: registry.example.com/acme/notes-api:1.5.0   # was 1.4.2
          ports:
            - containerPort: 3000`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Thursday, 4 pm. Version 1.5.0 of `notes-api` is ready, with the dark mode users keep asking for. The notes app is busy all day, so Dev can’t put up a "back in 10 minutes" page. Nobody should see an error or a dropped connection because of the deploy. And if 1.5.0 turns out to be broken, going back has to be quick.\n\nToday, 4 Pods run version 1.4.2. Swap them all at once, and for a few seconds nothing is serving. Swap them a few at a time, and the app stays up the whole way through. That second idea is a **rolling update**, and it’s what a Kubernetes Deployment does by default. [Deployment Strategies](lesson:system-design/deployment-strategies) in the System Design course compares it with the other strategies.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A new menu, one counter at a time',
      text: 'Back to the canteen with its counters. A new menu is ready, and the owner won’t pull down the shutter for an afternoon to switch. Instead, the manager opens one extra counter at the side with the new menu. Once that counter is ready and serving, one old counter closes. Then the next. Customers are served the whole time, and the old menu cards go in a drawer, just in case.',
    },
    {
      kind: 'table',
      caption: 'The menu change, mapped to a rolling update.',
      columns: ['At the canteen', 'In the Deployment'],
      rows: [
        ['The old menu and the new menu', 'Image 1.4.2 and image 1.5.0: two Pod templates'],
        ['The extra counter at the side', '`maxSurge`: Pods allowed above `replicas`'],
        ['Counters allowed to be closed at once', '`maxUnavailable`'],
        ['An old counter closes only when a new one is serving', 'An old Pod goes only after a new Pod is ready'],
        ['Old menu cards kept in a drawer', 'Old ReplicaSets kept with 0 replicas, for a rollback'],
        ['Pulling down the shutter to change everything', 'The `Recreate` strategy'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Rollout', meaning: 'The process of moving a Deployment’s Pods from one Pod template to another.' },
        { term: 'Revision', meaning: 'A numbered version of a Deployment’s Pod template. Each rollout creates a new revision.' },
        { term: 'maxSurge', meaning: 'How many Pods may exist above the desired count during a rollout. The default is 25%.' },
        { term: 'maxUnavailable', meaning: 'How many Pods below the desired count may be unavailable during a rollout. The default is 25%.' },
        { term: 'Available Pod', meaning: 'A Pod that is ready and has stayed ready for `minReadySeconds`, which is 0 by default.' },
        { term: 'Rollback', meaning: 'Returning the Deployment to the Pod template of an earlier revision.' },
      ],
    },
    { kind: 'heading', text: 'What starts a rollout' },
    {
      kind: 'text',
      text: 'A rollout starts when, and only when, the Deployment’s Pod template (`spec.template`) changes. A new image tag, a new environment variable, a new label inside the template: all of them count. Changing `replicas` doesn’t. Scaling never creates a new revision.\n\nWhy the template? Because a changed template has a new hash, the one you met in [ReplicaSets and Deployments](lesson:replicasets-and-deployments). A new hash means a new ReplicaSet. So a rollout is really the Deployment controller moving Pods from the old ReplicaSet to the new one.',
    },
    {
      kind: 'text',
      text: 'Dev changes the image in `deployment.yaml` and applies it. The same file sets the two limits that control the pace:',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'deployment.yaml for release 1.5.0. The strategy, history limit and deadline are written out here, though the last two are the defaults.',
      code: deploymentYaml,
    },
    {
      kind: 'text',
      text: 'The image line is the change that starts everything: `1.4.2` became `1.5.0`. The `strategy` block sets the pace, and the next section explains its two numbers. `revisionHistoryLimit` and `progressDeadlineSeconds` come back later, when things go wrong.\n\nThere’s also an imperative shortcut. `kubectl set image deployment/notes-api notes-api=registry.example.com/acme/notes-api:1.5.0 -n notes` changes the image on the live object. As with `kubectl scale`, your file no longer matches the cluster afterward, so most teams change the file instead.',
    },
    { kind: 'heading', text: 'maxSurge and maxUnavailable' },
    {
      kind: 'text',
      text: 'Two numbers decide how far a rolling update may go at any moment. **maxSurge** is how many extra Pods may exist above `replicas`: the extra counter at the side. **maxUnavailable** is how many Pods below `replicas` may be unavailable: the counters allowed to be closed. Each can be a count, such as 1, or a percentage of `replicas`.\n\nPercentages round in the direction that protects capacity: maxSurge rounds **up**, and maxUnavailable rounds **down**. Both default to 25%. With 10 replicas, that means up to 13 Pods (10 + 3) and at least 8 available (10 − 2). The two can’t both be 0, or the rollout could never take a step.',
    },
    {
      kind: 'table',
      caption: 'The same Deployment of 4 replicas under different settings.',
      columns: ['Settings', 'Most Pods at once', 'Fewest available', 'Trade-off'],
      rows: [
        ['Defaults (25% and 25%)', '5 (4 + 1)', '3 (4 − 1)', 'Fast: replaces up to 2 Pods at a time, but capacity can dip by a quarter.'],
        ['`maxSurge: 1`, `maxUnavailable: 0`', '5', '4', 'Never below full capacity. Needs room in the cluster for one extra Pod.'],
        ['`maxSurge: 0`, `maxUnavailable: 1`', '4', '3', 'Needs no extra room. Capacity dips by one Pod during the rollout.'],
        ['`type: Recreate`', '4', '0', 'All old Pods stop before any new one starts: downtime. See below.'],
      ],
    },
    {
      kind: 'text',
      text: 'Dev chose `maxSurge: 1` and `maxUnavailable: 0`. The cluster has room for one extra Pod, and the notes app needs all 4 Pods at busy times. Here’s that rollout, one change at a time. Keep an eye on the `kubectl get rs` output as it goes: DESIRED is what the controller asked for, CURRENT is how many Pods exist, and READY is how many are ready.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Rolling update from 1.4.2 to 1.5.0 (replicas 4, maxSurge 1, maxUnavailable 0)',
        width: 800,
        height: 400,
        nodes: [rDeploy, rOldRs, rNewRs, ...oldPods, ...newPods],
        edges: [
          { id: 'd-old', from: 'deploy', to: 'oldrs' },
          { id: 'd-new', from: 'deploy', to: 'newrs', hidden: true },
        ],
        groups: [
          { id: 'g-old', label: 'Old ReplicaSet: image 1.4.2', x: 170, y: 35, w: 620, h: 135 },
          { id: 'g-new', label: 'New ReplicaSet: image 1.5.0', x: 170, y: 230, w: 620, h: 135, hidden: true },
        ],
        steps: [
          {
            title: 'Revision 1 is running',
            caption: 'Four Pods of version 1.4.2, all ready. They belong to the ReplicaSet for revision 1.',
            focus: ['deploy', 'oldrs', 'o1', 'o2', 'o3', 'o4'],
            nodeState: { deploy: avail, o1: ok, o2: ok, o3: ok, o4: ok },
            inspect: [rsPanel(null, [4, 4, 4])],
          },
          {
            title: 'The Pod template changes',
            caption: 'Dev applies the file with image 1.5.0, and the API server stores the new template. The Deployment controller sees that the template hash no longer matches its current ReplicaSet. A rollout begins.',
            focus: ['deploy'],
            nodeState: { deploy: { tone: 'busy', badge: 'new template' } },
            inspect: [
              { label: 'Apply', content: '$ kubectl apply -f deployment.yaml\ndeployment.apps/notes-api configured' },
              { label: 'What changed', language: 'text', content: '- image: registry.example.com/acme/notes-api:1.4.2\n+ image: registry.example.com/acme/notes-api:1.5.0' },
            ],
          },
          {
            title: 'A new ReplicaSet, with 0 replicas',
            caption: 'The controller creates a ReplicaSet for the new template, named with its hash `5f7d6c8b49`. This is revision 2. It starts at 0 replicas: nothing has been replaced yet.',
            show: ['g-new', 'newrs', 'd-new'],
            focus: ['deploy', 'newrs'],
            activeEdges: ['d-new'],
            nodeState: { deploy: avail },
            inspect: [rsPanel([0, 0, 0, '0s'], [4, 4, 4])],
          },
          {
            title: 'Surge: one extra Pod',
            caption: 'maxSurge 1 allows 4 + 1 = 5 Pods, so the controller scales the new ReplicaSet to 1: the extra counter opens. No old Pod can go yet. With maxUnavailable 0, all 4 old Pods must stay until a new one is ready.',
            show: ['n1'],
            focus: ['deploy', 'newrs', 'n1'],
            activeEdges: ['d-new'],
            nodeState: { deploy: avail, n1: starting },
            inspect: [rsPanel([1, 1, 0, '2s'], [4, 4, 4])],
          },
          {
            title: 'The new Pod is ready, so one old Pod can go',
            caption: 'Pod `r6jcl` becomes ready. There are now 5 available Pods, one more than needed. The controller scales the old ReplicaSet down to 3, and Pod `x2kqp` begins a graceful shutdown.',
            focus: ['deploy', 'oldrs', 'n1', 'o1'],
            activeEdges: ['d-old'],
            nodeState: { deploy: avail, n1: ok, o1: leaving },
            inspect: [rsPanel([1, 1, 1, '15s'], [3, 3, 3])],
          },
          {
            title: 'Room for the second new Pod',
            caption: 'With the old ReplicaSet at 3, the total is back under 5. The controller scales the new ReplicaSet to 2.',
            hide: ['o1'],
            show: ['n2'],
            focus: ['deploy', 'newrs', 'n2'],
            activeEdges: ['d-new'],
            nodeState: { deploy: avail, n1: ok, n2: starting },
            inspect: [rsPanel([2, 2, 1, '16s'], [3, 3, 3])],
          },
          {
            title: 'Second new Pod ready, second old Pod goes',
            caption: 'The same cycle repeats. `b8zwm` is ready, so `h7zvw` can shut down. Available Pods never drop below 4.',
            focus: ['deploy', 'oldrs', 'n2', 'o2'],
            activeEdges: ['d-old'],
            nodeState: { deploy: avail, n1: ok, n2: ok, o2: leaving },
            inspect: [rsPanel([2, 2, 2, '30s'], [2, 2, 2])],
          },
          {
            title: 'Third new Pod',
            caption: 'The new ReplicaSet goes to 3. For a while, versions 1.4.2 and 1.5.0 both serve users, so both must work with the same database and the same clients.',
            hide: ['o2'],
            show: ['n3'],
            focus: ['deploy', 'newrs', 'n3'],
            activeEdges: ['d-new'],
            nodeState: { deploy: avail, n1: ok, n2: ok, n3: starting },
            inspect: [rsPanel([3, 3, 2, '31s'], [2, 2, 2])],
          },
          {
            title: 'Third new Pod ready, third old Pod goes',
            caption: '`p2gfn` is ready, so the old ReplicaSet drops to 1 and `tq4nd` shuts down.',
            focus: ['deploy', 'oldrs', 'n3', 'o3'],
            activeEdges: ['d-old'],
            nodeState: { deploy: avail, n1: ok, n2: ok, n3: ok, o3: leaving },
            inspect: [rsPanel([3, 3, 3, '45s'], [1, 1, 1])],
          },
          {
            title: 'The last new Pod',
            caption: 'The new ReplicaSet reaches the full count of 4. All 4 new Pods now exist, but one is still starting.',
            hide: ['o3'],
            show: ['n4'],
            focus: ['deploy', 'newrs', 'n4'],
            activeEdges: ['d-new'],
            nodeState: { deploy: avail, n1: ok, n2: ok, n3: ok, n4: starting },
            inspect: [rsPanel([4, 4, 3, '46s'], [1, 1, 1])],
          },
          {
            title: 'The last old Pod goes',
            caption: '`w4tkq` is ready. The controller scales the old ReplicaSet to 0, and the last 1.4.2 Pod shuts down.',
            focus: ['deploy', 'oldrs', 'n4', 'o4'],
            activeEdges: ['d-old'],
            nodeState: { deploy: avail, n1: ok, n2: ok, n3: ok, n4: ok, o4: leaving },
            inspect: [rsPanel([4, 4, 4, '60s'], [0, 0, 0])],
          },
          {
            title: 'Rollout complete',
            caption: 'All 4 Pods run 1.5.0. The old ReplicaSet isn’t deleted. It stays with 0 replicas and still holds the 1.4.2 template, like the old menu in the drawer. So a rollback is just another rollout in the opposite direction.',
            hide: ['o4'],
            focus: ['deploy', 'oldrs', 'newrs', 'n1', 'n2', 'n3', 'n4'],
            nodeState: { deploy: { tone: 'ok', badge: 'complete' }, oldrs: { badge: '0 replicas' }, n1: ok, n2: ok, n3: ok, n4: ok },
            inspect: [rsPanel([4, 4, 4, '75s'], [0, 0, 0])],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'You don’t have to watch the ReplicaSets by hand. `kubectl rollout status` follows along and exits when the rollout is done, or with an error if it fails. That makes it a natural last step in a CI/CD pipeline.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Watching the rollout. The "old replicas" line appears while the last 1.4.2 Pod is still in the count.',
      code: `$ kubectl rollout status deployment/notes-api -n notes
Waiting for deployment "notes-api" rollout to finish: 1 out of 4 new replicas have been updated...
Waiting for deployment "notes-api" rollout to finish: 2 out of 4 new replicas have been updated...
Waiting for deployment "notes-api" rollout to finish: 3 out of 4 new replicas have been updated...
Waiting for deployment "notes-api" rollout to finish: 1 old replicas are pending termination...
deployment "notes-api" successfully rolled out`,
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '"Ready" decides everything',
      text: 'An old counter closes only when the new one says it’s serving. So the whole rollout trusts one signal: ready. Without a **readiness probe**, a Pod counts as ready as soon as its containers have started. Your app might still be loading, or failing every request. The rollout would happily replace every working Pod with a broken one. Readiness probes tell Kubernetes when a Pod can really serve traffic ([Probes and Pod Health](lesson:probes-and-pod-health)).',
    },
    {
      kind: 'text',
      text: 'Now run the rollout yourself. Try different values of maxSurge and maxUnavailable in the lab below, and watch the pace and the capacity change. Then mark 1.5.0 as broken, so its Pods never pass their readiness check, and roll back.',
    },
    { kind: 'lab', lab: 'k8s-rolling-update' },
    { kind: 'heading', text: 'The other strategy: Recreate' },
    {
      kind: 'text',
      text: 'A Deployment’s `spec.strategy.type` is either `RollingUpdate`, the default, or `Recreate`. `Recreate` is the canteen pulling down its shutter. The controller stops every old Pod, waits until they’re all gone, and only then creates the new ones. Users see downtime for the whole gap.\n\nThat sounds bad, and for a web API it usually is. But some apps can’t run two versions side by side. One example is an app that holds an exclusive lock on a file or disk. Another is a new version that changes stored data in a way the old version can’t read. For those, a short planned outage beats two versions fighting.',
    },
    { kind: 'heading', text: 'Revisions and rollout history' },
    {
      kind: 'text',
      text: 'Each rollout creates a **revision**, numbered 1, 2, 3 and so on, and the number is stored on its ReplicaSet. That’s why the Deployment keeps old ReplicaSets around with 0 replicas. They’re the menu cards in the drawer: each one is a saved Pod template you can go back to.\n\nBy default the Deployment keeps 10 old ReplicaSets and deletes older ones. `spec.revisionHistoryLimit` changes that number. Set it to 0, and you can never roll back.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The history after the 1.5.0 rollout, and the details of one revision (trimmed).',
      code: `$ kubectl rollout history deployment/notes-api -n notes
deployment.apps/notes-api
REVISION  CHANGE-CAUSE
1         <none>
2         <none>

$ kubectl rollout history deployment/notes-api -n notes --revision=2
deployment.apps/notes-api with revision #2
Pod Template:
  Labels:       app=notes-api
                pod-template-hash=5f7d6c8b49
  Containers:
   notes-api:
    Image:      registry.example.com/acme/notes-api:1.5.0
    Port:       3000/TCP`,
    },
    {
      kind: 'text',
      text: 'Two revisions so far, one per rollout. `--revision=2` shows that revision’s Pod template, including the `pod-template-hash` that names its ReplicaSet. The empty CHANGE-CAUSE column is worth fixing.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Fill in CHANGE-CAUSE',
      text: 'The CHANGE-CAUSE column is copied from the Deployment’s `kubernetes.io/change-cause` annotation. Set it with each release, either in the manifest’s `metadata.annotations` or with `kubectl annotate deployment/notes-api -n notes kubernetes.io/change-cause="Release 1.5.0"`. The old `--record` flag that filled it in is deprecated.',
    },
    { kind: 'heading', text: 'When a rollout fails' },
    {
      kind: 'text',
      text: 'A few days later, Dev ships 1.5.1. But the CI build failed before it pushed the image, so the tag `1.5.1` doesn’t exist in the registry. The kubelet will try to download, or **pull**, an image that isn’t there. Here’s what Kubernetes does about it, and what it doesn’t.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A rollout stalls on a missing image, and Dev rolls back',
        width: 800,
        height: 450,
        nodes: [fDev, fDeploy, fGoodRs, fGoodPods, fBadRs, fBadPod, fRegistry],
        edges: [
          { id: 'dev-dep', from: 'dev', to: 'deploy' },
          { id: 'dep-good', from: 'deploy', to: 'goodrs' },
          { id: 'good-pods', from: 'goodrs', to: 'goodpods' },
          { id: 'dep-bad', from: 'deploy', to: 'badrs', hidden: true },
          { id: 'bad-pod', from: 'badrs', to: 'badpod', hidden: true },
          { id: 'pod-reg', from: 'badpod', to: 'registry', hidden: true },
        ],
        steps: [
          {
            title: 'Dev ships 1.5.1',
            caption: 'Dev updates the image to 1.5.1. The Pod template changed, so a new rollout begins, exactly as before.',
            focus: ['dev', 'deploy'],
            activeEdges: ['dev-dep'],
            packets: [
              { path: ['dev', 'deploy'], label: 'image 1.5.1' },
              { path: ['deploy', 'dev'], label: 'image updated', tone: 'response', delay: 1 },
            ],
            nodeState: { goodpods: { tone: 'ok', badge: '4 ready' } },
            inspect: [
              {
                label: 'Command',
                content: '$ kubectl set image deployment/notes-api \\\n    notes-api=registry.example.com/acme/notes-api:1.5.1 \\\n    -n notes\ndeployment.apps/notes-api image updated',
              },
            ],
          },
          {
            title: 'Revision 3 starts with one surge Pod',
            caption: 'The controller creates ReplicaSet `7b9c5d48f6`, revision 3, and scales it to 1. The scheduler places the new Pod on a node. The 4 Pods of revision 2 keep running.',
            show: ['badrs', 'badpod', 'dep-bad', 'bad-pod'],
            focus: ['deploy', 'badrs', 'badpod'],
            activeEdges: ['dep-bad', 'bad-pod'],
            nodeState: { badpod: { tone: 'busy', badge: 'Pending' }, goodpods: { tone: 'ok', badge: '4 ready' } },
            inspect: [
              {
                label: 'ReplicaSets',
                content: getRs([
                  [NEW_RS, 4, 4, 4, '3d'],
                  [OLD_RS, 0, 0, 0, '15d'],
                  [BAD_RS, 1, 1, 0, '3s'],
                ]),
              },
            ],
          },
          {
            title: 'The image pull fails',
            caption: 'The kubelet on that node asks the container runtime to pull `notes-api:1.5.1`. The registry has no such tag and answers "not found". The container can’t be created. Its state is `Waiting` with reason `ErrImagePull`.',
            show: ['registry', 'pod-reg'],
            focus: ['badpod', 'registry'],
            activeEdges: ['pod-reg'],
            packets: [
              { path: ['badpod', 'registry'], label: 'pull 1.5.1' },
              { path: ['registry', 'badpod'], label: 'not found', tone: 'error', delay: 1 },
            ],
            nodeState: { badpod: { tone: 'error', badge: 'ErrImagePull' }, goodpods: { tone: 'ok', badge: '4 ready' } },
            inspect: [
              {
                label: 'Pod events (trimmed, wrapped)',
                language: 'text',
                content: 'Reason   Message\nPulling  Pulling image "registry.example.com/acme/\n         notes-api:1.5.1"\nFailed   Failed to pull image "registry.example.com/\n         acme/notes-api:1.5.1": ... not found\nFailed   Error: ErrImagePull',
              },
            ],
          },
          {
            title: 'The kubelet backs off: ImagePullBackOff',
            caption: 'The kubelet keeps retrying, but waits longer after each failure so it doesn’t hammer the registry. While it waits, the reason shows as `ImagePullBackOff`. This Pod will never become ready.',
            focus: ['badpod'],
            nodeState: { badpod: { tone: 'error', badge: 'ImagePullBackOff' }, goodpods: { tone: 'ok', badge: '4 ready' } },
            inspect: [
              {
                label: 'Pods (AGE column trimmed)',
                content: '$ kubectl get pods -n notes\nNAME                         READY   STATUS             RESTARTS\nnotes-api-5f7d6c8b49-b8zwm   1/1     Running            0\nnotes-api-5f7d6c8b49-p2gfn   1/1     Running            0\nnotes-api-5f7d6c8b49-r6jcl   1/1     Running            0\nnotes-api-5f7d6c8b49-w4tkq   1/1     Running            0\nnotes-api-7b9c5d48f6-k5vxd   0/1     ImagePullBackOff   0',
              },
            ],
          },
          {
            title: 'The rollout stalls, and users are fine',
            caption: 'With maxUnavailable 0, no old Pod may go until a new one is ready, and none ever will be. So the controller simply waits. All 4 Pods of version 1.5.0 keep serving. `kubectl rollout status` stays on "1 out of 4 new replicas have been updated...".',
            focus: ['deploy', 'goodrs', 'goodpods', 'badrs'],
            activeEdges: ['dep-good', 'good-pods'],
            nodeState: { deploy: { tone: 'warn', badge: 'stalled' }, goodpods: { tone: 'ok', badge: '4 ready' }, badpod: { tone: 'error', badge: 'ImagePullBackOff' } },
          },
          {
            title: 'Ten minutes later: ProgressDeadlineExceeded',
            caption: 'After `progressDeadlineSeconds` (600 by default) without progress, the controller sets the `Progressing` condition to `False`, and `kubectl rollout status` exits with an error. That’s all. Kubernetes does **not** roll back on its own. It reports the problem and keeps retrying.',
            focus: ['deploy'],
            nodeState: { deploy: { tone: 'error', badge: 'deadline passed' }, goodpods: { tone: 'ok', badge: '4 ready' }, badpod: { tone: 'error', badge: 'ImagePullBackOff' } },
            inspect: [
              {
                label: 'describe deployment (trimmed)',
                language: 'text',
                content: 'Conditions:\n  Type           Status  Reason\n  ----           ------  ------\n  Available      True    MinimumReplicasAvailable\n  Progressing    False   ProgressDeadlineExceeded',
              },
              { label: 'Rollout status', content: 'error: deployment "notes-api" exceeded its progress deadline' },
            ],
          },
          {
            title: 'Dev rolls back',
            caption: 'Dev runs `kubectl rollout undo`. With no `--to-revision` flag, it goes back to the previous revision, 2. The command copies that revision’s Pod template into the Deployment.',
            focus: ['dev', 'deploy'],
            activeEdges: ['dev-dep'],
            packets: [
              { path: ['dev', 'deploy'], label: 'rollout undo' },
              { path: ['deploy', 'dev'], label: 'rolled back', tone: 'response', delay: 1 },
            ],
            nodeState: { goodpods: { tone: 'ok', badge: '4 ready' }, badpod: { tone: 'error', badge: 'ImagePullBackOff' } },
            inspect: [{ label: 'Command', content: '$ kubectl rollout undo deployment/notes-api -n notes\ndeployment.apps/notes-api rolled back' }],
          },
          {
            title: 'The 1.5.0 template is current again',
            caption: 'The Deployment’s template matches ReplicaSet `5f7d6c8b49` again, so that ReplicaSet becomes the current one and gets a new revision number, 4. It already has 4 ready Pods, so nothing needs to start. The broken ReplicaSet is scaled to 0 and its Pod is deleted.',
            hide: ['badpod', 'bad-pod', 'pod-reg', 'registry'],
            focus: ['deploy', 'goodrs', 'goodpods', 'badrs'],
            activeEdges: ['dep-good', 'good-pods'],
            nodeState: { deploy: { tone: 'ok', badge: 'complete' }, goodrs: { tone: 'ok', badge: 'now revision 4' }, goodpods: { tone: 'ok', badge: '4 ready' }, badrs: { badge: '0 replicas' } },
            inspect: [
              {
                label: 'ReplicaSets',
                content: getRs([
                  [NEW_RS, 4, 4, 4, '3d'],
                  [OLD_RS, 0, 0, 0, '15d'],
                  [BAD_RS, 0, 0, 0, '12m'],
                ]),
              },
            ],
          },
          {
            title: 'The history after the rollback',
            caption: 'Revision 2 is gone from the list because it became revision 4. A rollback is recorded as a new rollout, so the newest revision is always the one running. Revision 3, the broken one, stays in the history.',
            focus: ['deploy', 'goodrs', 'badrs'],
            nodeState: { goodrs: { tone: 'ok', badge: 'now revision 4' } },
            inspect: [
              {
                label: 'Rollout history',
                content: '$ kubectl rollout history deployment/notes-api -n notes\ndeployment.apps/notes-api\nREVISION  CHANGE-CAUSE\n1         <none>\n3         <none>\n4         <none>',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice what saved the day. With `maxUnavailable: 0`, the broken version never got to replace a single working Pod. **A rolling update can only go as fast as new Pods prove they’re ready, and a version that never gets ready never takes over.**',
    },
    {
      kind: 'think',
      question: 'Suppose Dev had kept the default settings, 25% for both limits, during the failed 1.5.1 rollout. With 4 replicas, what would users have experienced?',
      answer: 'For 4 replicas, 25% gives maxSurge 1 (rounded up) and maxUnavailable 1 (rounded down). At the start, the controller may remove one old Pod at once, because one Pod is allowed to be unavailable. It scales the old ReplicaSet to 3 and the new one to 2, for 5 Pods in total. Neither new Pod can pull its image. So the app runs on 3 Pods instead of 4 until someone rolls back: 25% less capacity, perhaps for a long time. With `maxUnavailable: 0`, the failure cost nothing but one stuck Pod.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A rollback only rolls back the Pod template',
      text: '`kubectl rollout undo` restores the image, environment variables and everything else inside `spec.template`. Nothing outside it changes back. If a release ran a database migration, it stays applied. Changes to a separate config object stay changed. Data written by the new version stays written. So keep each release compatible with the one before it, for example with expand-and-contract database changes ([Deployment Strategies](lesson:system-design/deployment-strategies)).',
    },
    { kind: 'heading', text: 'More rollout commands' },
    {
      kind: 'text',
      text: 'Sometimes you want two changes in one go, say a new image and a new log level, without two rollouts. **Pause** the Deployment first. While it’s paused, changes are saved but nothing rolls out, and the progress deadline isn’t checked. **Resume** it, and a single rollout applies everything. One catch: you can’t roll back a paused Deployment until you resume it.',
    },
    {
      kind: 'code',
      language: 'bash',
      code: `$ kubectl rollout pause deployment/notes-api -n notes
deployment.apps/notes-api paused
$ kubectl set image deployment/notes-api -n notes \\
    notes-api=registry.example.com/acme/notes-api:1.5.2
deployment.apps/notes-api image updated
$ kubectl set env deployment/notes-api -n notes LOG_LEVEL=info
deployment.apps/notes-api env updated
$ kubectl rollout resume deployment/notes-api -n notes
deployment.apps/notes-api resumed`,
    },
    {
      kind: 'text',
      text: 'Two changes went in while the Deployment was paused, and no Pod moved. `resume` started one rollout carrying both.',
    },
    {
      kind: 'table',
      caption: 'The kubectl rollout subcommands for Deployments.',
      columns: ['Command', 'What it does'],
      rows: [
        ['`kubectl rollout status deployment/notes-api`', 'Follows the current rollout and exits when it finishes, or with an error if it fails.'],
        ['`kubectl rollout history deployment/notes-api`', 'Lists revisions. Add `--revision=N` to see one revision’s Pod template.'],
        ['`kubectl rollout undo deployment/notes-api`', 'Goes back to the previous revision. Add `--to-revision=N` to pick one.'],
        ['`kubectl rollout pause` / `resume`', 'Holds template changes, then applies them as one rollout.'],
        ['`kubectl rollout restart deployment/notes-api`', 'Replaces every Pod with a rolling update without changing the image, by stamping a timestamp annotation on the template.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'Kubernetes tells you a rollout is stuck, then leaves the decision to you or your tools. The documentation notes that higher-level tools can watch the `ProgressDeadlineExceeded` condition and roll back automatically. Delivery tools that do this, and that send a small share of traffic to a new version first, come later in [GitOps and Continuous Delivery](lesson:gitops-and-delivery).',
    },
  ],
  takeaways: [
    'A rollout starts only when the Pod template changes. The Deployment creates a new ReplicaSet and moves Pods to it. Scaling never creates a revision.',
    '**maxSurge** (rounded up) limits extra Pods and **maxUnavailable** (rounded down) limits missing ones. Both default to 25%. `maxSurge: 1` with `maxUnavailable: 0` never drops below full capacity.',
    'An old Pod goes only when a new one is ready, so readiness must mean "can really serve traffic".',
    'Old ReplicaSets are kept (10 by default) as revisions, like old menus in a drawer. `kubectl rollout undo` restores an earlier Pod template as a new revision.',
    'A stuck rollout reports `ProgressDeadlineExceeded` after 600 seconds by default. Kubernetes doesn’t roll back by itself.',
  ],
  explainIt:
    'When I change a Deployment’s Pod template, for example the image tag, the Deployment controller creates a new ReplicaSet and shifts Pods to it a few at a time. The maxSurge setting says how many extra Pods may exist, and maxUnavailable says how many may be missing. Both default to 25%. For an API that must keep full capacity I use maxSurge 1 and maxUnavailable 0, so each old Pod goes only after a new one is ready.\n\nOld ReplicaSets stay around with zero replicas as revisions, so kubectl rollout undo can return to the previous template quickly. If a rollout gets stuck, say on a missing image, Kubernetes marks it ProgressDeadlineExceeded after 10 minutes but does not roll back on its own, so a person or a delivery tool has to.',
  references: [
    {
      title: 'Deployments',
      url: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/',
      source: 'Kubernetes documentation',
      note: 'The authoritative description of rolling updates, rollbacks, proportional scaling and every strategy field.',
    },
    {
      title: 'kubectl rollout',
      url: 'https://kubernetes.io/docs/reference/kubectl/generated/kubectl_rollout/',
      source: 'Kubernetes documentation',
      note: 'Reference for the rollout subcommands: status, history, undo, pause, resume and restart.',
    },
    {
      title: 'Performing a Rolling Update',
      url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/update/update-intro/',
      source: 'Kubernetes tutorials',
      note: 'A short hands-on tutorial: update an image, watch the rollout and undo it.',
    },
  ],
});
