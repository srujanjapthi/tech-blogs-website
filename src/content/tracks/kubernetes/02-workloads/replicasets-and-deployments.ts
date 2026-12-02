import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram: Deployment -> ReplicaSet -> Pods ---------- */

const oDev: DiagramNode = {
  id: 'dev',
  label: 'Dev',
  sublabel: 'kubectl apply',
  kind: 'user',
  x: 90,
  y: 190,
  w: 140,
  info: 'Dev, Acme’s platform engineer. They write the Deployment and send it to the API server. They never create the ReplicaSet or the Pods by hand.',
};

const oDeploy: DiagramNode = {
  id: 'deploy',
  label: 'Deployment',
  sublabel: 'notes-api',
  kind: 'file',
  x: 280,
  y: 190,
  w: 150,
  info: 'The object you manage. It holds the Pod template and the replica count. The **Deployment controller** turns it into ReplicaSets.',
};

const oRs: DiagramNode = {
  id: 'rs',
  label: 'ReplicaSet',
  sublabel: 'notes-api-6d8f9c7b45',
  kind: 'file',
  x: 495,
  y: 190,
  w: 180,
  hidden: true,
  info: 'Created by the Deployment controller. Its only job is to keep the right number of Pods that match its selector. The **ReplicaSet controller** does the work.',
};

const oPod = (id: string, name: string, node: string, y: number): DiagramNode => ({
  id,
  label: `Pod ${name}`,
  sublabel: node,
  kind: 'container',
  x: 710,
  y,
  w: 140,
  hidden: true,
  info: `Pod \`notes-api-6d8f9c7b45-${name}\`, created by the ReplicaSet from its Pod template and running on ${node}.`,
});

/* ---------- Diagram: labels and selectors ---------- */

const lRs: DiagramNode = {
  id: 'rs',
  label: 'ReplicaSet',
  sublabel: 'wants 3 Pods',
  kind: 'file',
  x: 130,
  y: 210,
  w: 170,
  info: 'ReplicaSet `notes-api-6d8f9c7b45`. Its selector is `app=notes-api,pod-template-hash=6d8f9c7b45`. It counts only Pods whose labels match.',
};

const lPod = (id: string, name: string, y: number, hidden = false): DiagramNode => ({
  id,
  label: `Pod ${name}`,
  sublabel: 'app=notes-api',
  kind: 'container',
  x: 420,
  y,
  w: 150,
  hidden,
  info: `Pod \`notes-api-6d8f9c7b45-${name}\`. Labels: \`app=notes-api\` and \`pod-template-hash=6d8f9c7b45\`.`,
});

const lManual: DiagramNode = {
  id: 'manual',
  label: 'Pod by hand',
  sublabel: 'app=notes-api',
  kind: 'container',
  x: 130,
  y: 360,
  w: 150,
  hidden: true,
  info: 'A bare Pod that Dev created from a file, with no owner. Its labels are `app=notes-api` and `pod-template-hash=6d8f9c7b45`, exactly what the ReplicaSet’s selector asks for.',
};

const lRedis: DiagramNode = {
  id: 'redis',
  label: 'Pod m9wsb',
  sublabel: 'app=redis',
  kind: 'cache',
  x: 680,
  y: 60,
  w: 150,
  info: 'A Redis Pod in the same namespace. Its label is `app=redis`, so selectors for `app=notes-api` never match it.',
};

/* ---------- Diagram: self-healing after a deleted Pod ---------- */

const sDev: DiagramNode = {
  id: 'dev',
  label: 'Dev',
  sublabel: 'kubectl',
  kind: 'user',
  x: 85,
  y: 70,
  w: 130,
  info: 'Dev deletes a Pod by hand. A crash of the node, an eviction or a mistake would start the same chain of events.',
};

const sApi: DiagramNode = {
  id: 'api',
  label: 'API server',
  sublabel: 'kube-apiserver',
  kind: 'server',
  x: 320,
  y: 70,
  w: 150,
  info: 'Stores every object and tells watchers about each change. Controllers, the scheduler and kubelets all talk only to it.',
};

const sRsc: DiagramNode = {
  id: 'rsc',
  label: 'RS controller',
  sublabel: 'in controller-manager',
  kind: 'service',
  x: 610,
  y: 70,
  w: 200,
  info: 'The ReplicaSet controller, one of the control loops inside `kube-controller-manager`. It watches ReplicaSets and Pods, compares the desired count with the Pods that exist, and creates or deletes Pods to close the gap.',
};

const sSched: DiagramNode = {
  id: 'sched',
  label: 'Scheduler',
  sublabel: 'kube-scheduler',
  kind: 'service',
  x: 610,
  y: 175,
  w: 200,
  info: 'Watches for Pods that have no node yet and binds each one to a node that has room for it.',
};

const sPod = (id: string, name: string, x: number, hidden = false): DiagramNode => ({
  id,
  label: name,
  sublabel: 'Pod',
  kind: 'container',
  x,
  y: 320,
  w: 100,
  hidden,
  info: `Pod \`notes-api-6d8f9c7b45-${name}\`, owned by the ReplicaSet.`,
});

/* ---------- Diagram: a node fails ---------- */

const nNodeCtl: DiagramNode = {
  id: 'ncl',
  label: 'Node controller',
  sublabel: 'in controller-manager',
  kind: 'service',
  x: 110,
  y: 70,
  w: 190,
  info: 'The node lifecycle controller. It watches node heartbeats, marks silent nodes as not ready and taints them. A related loop in the same process evicts their Pods once the toleration runs out.',
};

const nApi: DiagramNode = { ...sApi, x: 400 };

const nRsc: DiagramNode = { ...sRsc, x: 670 };

const nKubelet: DiagramNode = {
  id: 'kubelet2',
  label: 'kubelet',
  sublabel: 'node-2',
  kind: 'service',
  x: 340,
  y: 320,
  w: 110,
  info: 'The kubelet on node-2. Every 10 seconds by default it renews a **Lease** object in the API server. That renewal is the node’s heartbeat.',
};

const nPod = (id: string, name: string, x: number, hidden = false): DiagramNode => ({
  id,
  label: name,
  sublabel: 'Pod',
  kind: 'container',
  x,
  y: 320,
  w: 100,
  hidden,
  info: `Pod \`notes-api-6d8f9c7b45-${name}\`, owned by the ReplicaSet.`,
});

const getRs3 = '$ kubectl get rs -n notes\nNAME                   DESIRED   CURRENT   READY   AGE\nnotes-api-6d8f9c7b45   3         3         3       2d';

const deploymentYaml = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: notes-api
  namespace: notes
  labels:
    app: notes-api
spec:
  replicas: 3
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
          image: registry.example.com/acme/notes-api:1.4.2
          ports:
            - containerPort: 3000`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Friday night and the notes app is quiet. Dev started three `notes-api` Pods by hand earlier in the week. At 11:40 pm, node-2’s power supply fails, and the Pod on it goes down with the machine. Nothing brings it back. The app carries on with two Pods, and nobody notices until Monday’s morning rush makes every page slow.\n\nThat’s the bare Pod from the last lesson: once it’s gone, it stays gone. Dev wants something better. Three copies of `notes-api` at all times, and a new one whenever one dies, without anyone being paged. You already know the idea from [Desired State and Controllers](lesson:desired-state-and-controllers): write down what you want, and let a control loop keep fixing the difference. Two objects do this for Pods: the **ReplicaSet** and the **Deployment**.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Three counters, always staffed',
      text: 'Picture a busy office canteen with three counters. The manager has one rule: three counters must be staffed. Not "Ravi on counter 1, Meera on counter 2". Just three. If Meera goes home sick, the manager calls in someone else, and nobody waits for her to come back.\n\nHow does the manager count? By the canteen’s green apron. Anyone in the apron behind a counter counts. Someone who takes the apron off doesn’t, even if they’re still standing there.',
    },
    {
      kind: 'table',
      caption: 'The canteen, mapped to Kubernetes.',
      columns: ['In the canteen', 'In Kubernetes'],
      rows: [
        ['The rule: three counters staffed', '`replicas: 3`'],
        ['The green apron', 'A label, such as `app: notes-api`'],
        ['"Count everyone in a green apron"', 'A selector'],
        ['The manager who keeps counting', 'The ReplicaSet and its controller'],
        ['The staff at the counters', 'Pods'],
        ['The training every new hire gets', 'The Pod template'],
        ['The owner who sets the rules and hires the manager', 'The Deployment'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Label', meaning: 'A key/value pair attached to an object, such as `app=notes-api`. You choose the keys and values.' },
        { term: 'Selector', meaning: 'A query over labels, such as "every Pod with `app=notes-api`". It returns all objects whose labels match.' },
        { term: 'ReplicaSet', meaning: 'An object that keeps a set number of identical Pods running. It creates Pods from a **Pod template** when there are too few and deletes some when there are too many.' },
        { term: 'Deployment', meaning: 'The object you normally write. It manages ReplicaSets for you and adds versioned updates and rollbacks.' },
        { term: 'Owner reference', meaning: 'A field in an object’s metadata that names the object that owns it, such as the ReplicaSet that created a Pod.' },
      ],
    },
    { kind: 'heading', text: 'Labels and selectors' },
    {
      kind: 'text',
      text: 'Start with the apron. A **label** is a key/value pair in an object’s `metadata.labels`, such as `app: notes-api` or `tier: backend`. Kubernetes gives labels no meaning of its own. You pick them to describe your objects. One object can carry many labels, and many objects can share one.\n\nA **selector** finds objects by their labels. The simplest kind is equality: `app=notes-api` matches every object with that exact label. Commas combine conditions and mean "and". There are also set-based forms, such as `app in (notes-api, notes-web)`.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Selectors on the command line, with -l (short for --selector).',
      code: `$ kubectl get pods -n notes -l app=notes-api
NAME                         READY   STATUS    RESTARTS   AGE
notes-api-6d8f9c7b45-h7zvw   1/1     Running   0          2d
notes-api-6d8f9c7b45-tq4nd   1/1     Running   0          2d
notes-api-6d8f9c7b45-x2kqp   1/1     Running   0          2d
$ kubectl get pods -n notes -l 'app in (notes-api, redis)'
NAME                         READY   STATUS    RESTARTS   AGE
notes-api-6d8f9c7b45-h7zvw   1/1     Running   0          2d
notes-api-6d8f9c7b45-tq4nd   1/1     Running   0          2d
notes-api-6d8f9c7b45-x2kqp   1/1     Running   0          2d
redis-5c7f8d9b6-m9wsb        1/1     Running   0          9d`,
    },
    {
      kind: 'text',
      text: 'The first command finds the three `notes-api` Pods. The second accepts either label, so the Redis Pod shows up too. Notice that you never typed a Pod name.\n\nControllers use exactly the same trick. A ReplicaSet doesn’t keep a list of Pod names. Each time it checks, it asks "which Pods match my selector?" and counts them, like the manager counting aprons. Here’s what that means when one Pod’s label changes.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A ReplicaSet counts the Pods its selector matches',
        width: 800,
        height: 420,
        nodes: [lRs, lPod('p1', 'x2kqp', 60), lPod('p2', 'h7zvw', 160), lPod('p3', 'tq4nd', 260), lPod('p4', 'r6jcl', 360, true), lRedis, lManual],
        edges: [
          { id: 'rs-p1', from: 'rs', to: 'p1', dashed: true },
          { id: 'rs-p2', from: 'rs', to: 'p2', dashed: true },
          { id: 'rs-p3', from: 'rs', to: 'p3', dashed: true },
          { id: 'rs-p4', from: 'rs', to: 'p4', dashed: true, hidden: true },
          { id: 'rs-manual', from: 'rs', to: 'manual', dashed: true, hidden: true },
        ],
        steps: [
          {
            title: 'Every Pod carries labels',
            caption: 'Four Pods run in the `notes` namespace. Three are `notes-api` Pods with the label `app=notes-api`. One is a Redis Pod with `app=redis`. Labels are just data in each Pod’s metadata.',
            focus: ['p1', 'p2', 'p3', 'redis'],
            inspect: [
              {
                label: 'Pods with their app label',
                content: '$ kubectl get pods -n notes -L app\nNAME                         READY   STATUS    APP\nnotes-api-6d8f9c7b45-h7zvw   1/1     Running   notes-api\nnotes-api-6d8f9c7b45-tq4nd   1/1     Running   notes-api\nnotes-api-6d8f9c7b45-x2kqp   1/1     Running   notes-api\nredis-5c7f8d9b6-m9wsb        1/1     Running   redis\n\n(RESTARTS and AGE columns trimmed)',
              },
            ],
          },
          {
            title: 'The ReplicaSet’s selector matches three Pods',
            caption: 'The ReplicaSet’s selector asks for `app=notes-api` and a second label, `pod-template-hash=6d8f9c7b45`. You’ll see where that one comes from shortly. Three Pods match. The Redis Pod doesn’t.',
            focus: ['rs', 'p1', 'p2', 'p3'],
            activeEdges: ['rs-p1', 'rs-p2', 'rs-p3'],
            inspect: [
              {
                label: 'ReplicaSet selector',
                language: 'yaml',
                content: 'selector:\n  matchLabels:\n    app: notes-api\n    pod-template-hash: 6d8f9c7b45',
              },
            ],
          },
          {
            title: 'Desired equals actual, so nothing happens',
            caption: 'The ReplicaSet wants 3 replicas, and its selector matches 3 Pods. The difference is zero, so the controller does nothing.',
            focus: ['rs'],
            activeEdges: ['rs-p1', 'rs-p2', 'rs-p3'],
            nodeState: { rs: { tone: 'ok', badge: '3 of 3' } },
          },
          {
            title: 'Dev changes one Pod’s label',
            caption: 'Pod `h7zvw` is misbehaving, and Dev wants to look at it without it serving users. So Dev overwrites its `app` label. The Pod keeps running, but it has taken off the apron: it no longer matches the selector.',
            hide: ['rs-p2'],
            focus: ['p2'],
            activeEdges: ['rs-p1', 'rs-p3'],
            nodeState: { p2: { tone: 'warn', badge: 'app=debug' } },
            inspect: [
              {
                label: 'Relabel the Pod',
                content: '$ kubectl label pod notes-api-6d8f9c7b45-h7zvw \\\n    app=debug --overwrite -n notes\npod/notes-api-6d8f9c7b45-h7zvw labeled',
              },
            ],
          },
          {
            title: 'The ReplicaSet creates a replacement',
            caption: 'Now the selector matches only 2 Pods, but 3 are wanted. The controller creates a new Pod from its template. It also removes itself as the owner of `h7zvw`, because that Pod no longer matches.',
            show: ['p4', 'rs-p4'],
            focus: ['rs', 'p4'],
            activeEdges: ['rs-p1', 'rs-p3', 'rs-p4'],
            nodeState: { rs: { tone: 'busy', badge: '2 of 3' }, p4: { tone: 'busy', badge: 'new' }, p2: { tone: 'warn', badge: 'app=debug' } },
          },
          {
            title: 'The isolated Pod is yours to clean up',
            caption: 'The ReplicaSet is back to 3 of 3. The relabeled Pod still runs, with no owner. Traffic from a Service that selects `app=notes-api` no longer reaches it ([Services](lesson:services)), so it’s safe to debug. When you’re done, delete it yourself. No controller will.',
            focus: ['rs', 'p2', 'p4'],
            activeEdges: ['rs-p1', 'rs-p3', 'rs-p4'],
            nodeState: { rs: { tone: 'ok', badge: '3 of 3' }, p4: { tone: 'ok', badge: 'running' }, p2: { tone: 'warn', badge: 'no owner' } },
            inspect: [{ label: 'Clean up afterward', content: '$ kubectl delete pod notes-api-6d8f9c7b45-h7zvw -n notes' }],
          },
          {
            title: 'A stranger in a green apron',
            caption: 'Selectors cut both ways. Dev creates a bare Pod from a file with the same two labels. It has no owner and it matches the selector, so the ReplicaSet **adopts** it and makes itself the owner. Now it counts 4 Pods where 3 are wanted.',
            show: ['manual', 'rs-manual'],
            focus: ['rs', 'manual'],
            activeEdges: ['rs-p1', 'rs-p3', 'rs-p4', 'rs-manual'],
            nodeState: { rs: { tone: 'warn', badge: '4 of 3' }, manual: { tone: 'busy', badge: 'Pending' }, p2: { tone: 'warn', badge: 'app=debug' } },
            inspect: [
              {
                label: 'The hand-made Pod (excerpt)',
                language: 'yaml',
                content: 'apiVersion: v1\nkind: Pod\nmetadata:\n  name: notes-api-manual\n  labels:\n    app: notes-api\n    pod-template-hash: 6d8f9c7b45',
              },
            ],
          },
          {
            title: 'One too many: a Pod is deleted',
            caption: 'The controller deletes one Pod to get back to 3. Pending Pods go first, and the Pod Dev just made is still Pending, so it’s the one removed. Keep the labels of hand-made Pods distinct from any selector.',
            hide: ['rs-manual'],
            focus: ['rs', 'manual'],
            activeEdges: ['rs-p1', 'rs-p3', 'rs-p4'],
            nodeState: { rs: { tone: 'ok', badge: '3 of 3' }, manual: { tone: 'error', badge: 'deleted' }, p2: { tone: 'warn', badge: 'app=debug' } },
            inspect: [
              {
                label: 'ReplicaSet events (reformatted)',
                language: 'text',
                content: 'Reason:   SuccessfulDelete\nFrom:     replicaset-controller\nMessage:  Deleted pod: notes-api-manual',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'Selectors cut both ways. A ReplicaSet also takes over, or **adopts**, any Pod that matches its selector and has no controlling owner: a stranger in a green apron gets counted too. Create a bare Pod by hand with `app: notes-api` and the same hash label, and the ReplicaSet adopts it. Now it has one Pod too many, so it deletes one. Keep the labels of hand-made Pods distinct from those your controllers select.',
    },
    { kind: 'heading', text: 'ReplicaSets keep N Pods running' },
    {
      kind: 'text',
      text: 'A ReplicaSet has three fields that matter. `replicas` is how many Pods you want. `selector` says which Pods count. `template` is a complete Pod description, the training every new hire gets, used whenever a new Pod is needed. The template’s labels must match the selector, or the ReplicaSet could never count the Pods it creates.\n\nThe ReplicaSet controller runs the observe, compare, act loop you already know. Fewer matching Pods than `replicas`? It creates Pods from the template. More? It deletes some. Pods that are already shutting down don’t count.\n\n**The manager never asks who is at the counter. Only how many.**',
    },
    { kind: 'heading', text: 'Deployments manage ReplicaSets' },
    {
      kind: 'text',
      text: 'In practice you almost never write a ReplicaSet. You write a **Deployment**, and it creates the ReplicaSet for you, the way a canteen owner sets the rules and hires a manager to enforce them. The Kubernetes documentation recommends this for nearly every case. The Deployment adds what a ReplicaSet lacks: a safe way to change the Pod template, and to go back to an earlier version. The next lesson is all about that.\n\nThe manifest looks almost like a ReplicaSet.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'deployment.yaml: three replicas of notes-api.',
      code: deploymentYaml,
    },
    {
      kind: 'text',
      text: 'Read the `spec` as three answers. `replicas: 3` says how many. `selector` says which Pods count: every Pod labelled `app: notes-api`. `template` says what each new Pod looks like, and it carries that same label so the selector can find it. One rule to remember: in `apps/v1` you must set `spec.selector` yourself, and you can’t change it after the Deployment is created.\n\nThree objects now stand between Dev and the running containers: a Deployment, a ReplicaSet and the Pods. Two different controllers do the work. Here’s what happens after `kubectl apply -f deployment.yaml`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From one Deployment to three Pods',
        width: 800,
        height: 370,
        nodes: [oDev, oDeploy, oRs, oPod('p1', 'x2kqp', 'node-1', 80), oPod('p2', 'h7zvw', 'node-2', 190), oPod('p3', 'tq4nd', 'node-3', 300)],
        edges: [
          { id: 'dev-dep', from: 'dev', to: 'deploy' },
          { id: 'dep-rs', from: 'deploy', to: 'rs', hidden: true },
          { id: 'rs-p1', from: 'rs', to: 'p1', hidden: true },
          { id: 'rs-p2', from: 'rs', to: 'p2', hidden: true },
          { id: 'rs-p3', from: 'rs', to: 'p3', hidden: true },
        ],
        steps: [
          {
            title: 'Dev applies the Deployment',
            caption: 'kubectl sends the manifest to the API server, which checks it and stores it in etcd. The **Deployment controller**, a loop inside `kube-controller-manager`, gets a watch event for the new object.',
            focus: ['dev', 'deploy'],
            activeEdges: ['dev-dep'],
            packets: [
              { path: ['dev', 'deploy'], label: 'apply' },
              { path: ['deploy', 'dev'], label: 'created', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Terminal', content: '$ kubectl apply -f deployment.yaml\ndeployment.apps/notes-api created' },
              {
                label: 'Deployment (trimmed)',
                content: 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: notes-api\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: notes-api\n  template:\n    metadata:\n      labels:\n        app: notes-api\n    spec: ...',
              },
            ],
          },
          {
            title: 'The Deployment controller creates a ReplicaSet',
            caption: 'It computes a hash of the Pod template, here `6d8f9c7b45`. The ReplicaSet is named after the Deployment plus that hash, and the hash is added as the `pod-template-hash` label. That keeps the ReplicaSets of one Deployment from ever counting each other’s Pods.',
            show: ['rs', 'dep-rs'],
            focus: ['deploy', 'rs'],
            activeEdges: ['dep-rs'],
            packets: [{ path: ['deploy', 'rs'], label: 'create RS', tone: 'data' }],
            inspect: [
              {
                label: 'ReplicaSet (trimmed)',
                language: 'yaml',
                content: 'kind: ReplicaSet\nmetadata:\n  name: notes-api-6d8f9c7b45\n  ownerReferences:\n    - kind: Deployment\n      name: notes-api\n      controller: true\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: notes-api\n      pod-template-hash: 6d8f9c7b45\n  template: ...',
              },
            ],
          },
          {
            title: 'The ReplicaSet controller creates three Pods',
            caption: 'A different loop, the **ReplicaSet controller**, sees a ReplicaSet that wants 3 Pods and has 0. It creates 3 Pods from the template. Each name is the ReplicaSet name plus 5 random characters.',
            show: ['p1', 'p2', 'p3', 'rs-p1', 'rs-p2', 'rs-p3'],
            focus: ['rs', 'p1', 'p2', 'p3'],
            activeEdges: ['rs-p1', 'rs-p2', 'rs-p3'],
            packets: [
              { path: ['rs', 'p1'], label: 'create Pod', tone: 'data' },
              { path: ['rs', 'p2'], label: 'create Pod', tone: 'data' },
              { path: ['rs', 'p3'], label: 'create Pod', tone: 'data' },
            ],
            nodeState: { p1: { tone: 'busy', badge: 'Pending' }, p2: { tone: 'busy', badge: 'Pending' }, p3: { tone: 'busy', badge: 'Pending' } },
            inspect: [
              {
                label: 'One of the Pods (trimmed)',
                language: 'yaml',
                content: 'kind: Pod\nmetadata:\n  name: notes-api-6d8f9c7b45-x2kqp\n  labels:\n    app: notes-api\n    pod-template-hash: 6d8f9c7b45\n  ownerReferences:\n    - apiVersion: apps/v1\n      kind: ReplicaSet\n      name: notes-api-6d8f9c7b45\n      controller: true',
              },
            ],
          },
          {
            title: 'The Pods are scheduled and started',
            caption: 'From here it’s the flow you already know. The scheduler binds each Pod to a node, and each node’s kubelet starts the container. The Deployment reports 3 of 3 ready.',
            focus: ['deploy', 'rs', 'p1', 'p2', 'p3'],
            nodeState: { p1: { tone: 'ok', badge: 'Running' }, p2: { tone: 'ok', badge: 'Running' }, p3: { tone: 'ok', badge: 'Running' }, deploy: { tone: 'ok', badge: '3/3 ready' } },
            inspect: [
              { label: 'ReplicaSets', content: getRs3.replace('2d', '40s') },
              {
                label: 'Pods',
                content: '$ kubectl get pods -n notes\nNAME                         READY   STATUS    RESTARTS   AGE\nnotes-api-6d8f9c7b45-h7zvw   1/1     Running   0          40s\nnotes-api-6d8f9c7b45-tq4nd   1/1     Running   0          40s\nnotes-api-6d8f9c7b45-x2kqp   1/1     Running   0          40s',
              },
            ],
          },
          {
            title: 'Owner links point upward',
            caption: 'Each Pod names its ReplicaSet in `metadata.ownerReferences`, and the ReplicaSet names the Deployment. Delete the Deployment, and the **garbage collector** follows these links and deletes the ReplicaSet and its Pods too.',
            focus: ['deploy', 'rs', 'p1', 'p2', 'p3'],
            activeEdges: ['dep-rs', 'rs-p1', 'rs-p2', 'rs-p3'],
            inspect: [
              {
                label: 'The ownership chain',
                language: 'text',
                content: 'Pod notes-api-6d8f9c7b45-x2kqp\n  owner -> ReplicaSet notes-api-6d8f9c7b45\nReplicaSet notes-api-6d8f9c7b45\n  owner -> Deployment notes-api\nDeployment notes-api\n  no owner: you manage it',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Manage the Deployment, never its ReplicaSets. The documentation says it plainly: "Do not manage ReplicaSets owned by a Deployment." Edit one by hand, and the Deployment controller may undo your change on its next pass. Talk to the owner, not the manager.',
    },
    { kind: 'heading', text: 'Self-healing, step by step' },
    {
      kind: 'text',
      text: 'Back to Friday night. When a Pod disappears and a controller replaces it with no human involved, we call it **self-healing**. It isn’t a special feature. It’s the ReplicaSet controller’s ordinary loop reacting to a change. Here it is handling a Pod that Dev deletes on purpose.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A Pod is deleted and the ReplicaSet replaces it',
        width: 800,
        height: 400,
        nodes: [sDev, sApi, sRsc, sSched, sPod('p1', 'x2kqp', 75), sPod('p4', 'r6jcl', 190, true), sPod('p2', 'h7zvw', 400), sPod('p3', 'tq4nd', 660)],
        edges: [
          { id: 'dev-api', from: 'dev', to: 'api' },
          { id: 'api-rsc', from: 'api', to: 'rsc', both: true },
          { id: 'api-sched', from: 'api', to: 'sched', both: true },
          { id: 'api-p4', from: 'api', to: 'p4', dashed: true, hidden: true },
        ],
        groups: [
          { id: 'n1', label: 'node-1', x: 15, y: 245, w: 250, h: 140 },
          { id: 'n2', label: 'node-2', x: 275, y: 245, w: 250, h: 140 },
          { id: 'n3', label: 'node-3', x: 535, y: 245, w: 250, h: 140 },
        ],
        steps: [
          {
            title: 'Three Pods, as declared',
            caption: 'The ReplicaSet wants 3 Pods and has 3, one on each node. The controller is idle, but its watch on Pods stays open.',
            focus: ['rsc', 'p1', 'p2', 'p3'],
            nodeState: { rsc: { tone: 'ok', badge: '3 of 3' } },
            inspect: [{ label: 'ReplicaSets', content: getRs3 }],
          },
          {
            title: 'Dev deletes a Pod',
            caption: 'Dev deletes `h7zvw` to see what happens. A failed node or an eviction would start the same chain. The request goes to the API server, like every change.',
            focus: ['dev', 'api'],
            activeEdges: ['dev-api'],
            packets: [{ path: ['dev', 'api'], label: 'DELETE Pod' }],
            inspect: [{ label: 'Command', content: '$ kubectl delete pod notes-api-6d8f9c7b45-h7zvw \\\n    -n notes' }],
          },
          {
            title: 'The Pod is marked for deletion',
            caption: 'The API server doesn’t erase the Pod at once. It sets `deletionTimestamp`, answers Dev, and the Pod shows as `Terminating`. The kubelet on node-2 starts stopping its container gracefully.',
            focus: ['dev', 'api', 'p2'],
            activeEdges: ['dev-api'],
            nodeState: { p2: { tone: 'warn', badge: 'Terminating' } },
            packets: [{ path: ['api', 'dev'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'A watch event reaches the controller',
            caption: 'The change is sent to everyone watching Pods. The ReplicaSet controller receives it and sees, from the owner reference, that the Pod is one of its own.',
            focus: ['api', 'rsc'],
            activeEdges: ['api-rsc'],
            packets: [{ path: ['api', 'rsc'], label: 'watch: MODIFIED', tone: 'event' }],
            nodeState: { p2: { tone: 'warn', badge: 'Terminating' } },
            inspect: [
              {
                label: 'Watch event (trimmed)',
                content: '{ "type": "MODIFIED",\n  "object": {\n    "kind": "Pod",\n    "metadata": {\n      "name": "notes-api-6d8f9c7b45-h7zvw",\n      "deletionTimestamp": "2026-11-30T10:15:02Z",\n      "ownerReferences": [ {\n        "kind": "ReplicaSet",\n        "name": "notes-api-6d8f9c7b45" } ] } } }',
              },
            ],
          },
          {
            title: 'Compare desired with actual',
            caption: 'The controller counts matching Pods again. A Pod that is shutting down no longer counts, so it finds 2 where 3 are wanted. It doesn’t wait for `h7zvw` to finish stopping.',
            focus: ['rsc'],
            nodeState: { rsc: { tone: 'busy', badge: 'diff: 1 missing' }, p2: { tone: 'warn', badge: 'Terminating' } },
            inspect: [
              {
                label: 'The comparison',
                language: 'text',
                content: 'ReplicaSet notes-api-6d8f9c7b45\n  spec.replicas      3\n  matching Pods      3\n  shutting down      1   (h7zvw)\n  active Pods        2\n\n  3 - 2 = 1  ->  create 1 Pod',
              },
            ],
          },
          {
            title: 'Create a Pod from the template',
            caption: 'The controller sends a new Pod to the API server. It copies the template, sets the owner reference, and asks for a generated name.',
            focus: ['rsc', 'api'],
            activeEdges: ['api-rsc'],
            packets: [
              { path: ['rsc', 'api'], label: 'POST Pod' },
              { path: ['api', 'rsc'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            nodeState: { p2: { tone: 'warn', badge: 'Terminating' } },
            inspect: [
              {
                label: 'Create request (trimmed)',
                content: 'POST /api/v1/namespaces/notes/pods\n\n{ "metadata": {\n    "generateName": "notes-api-6d8f9c7b45-",\n    "labels": { "app": "notes-api",\n      "pod-template-hash": "6d8f9c7b45" },\n    "ownerReferences": [ { "kind": "ReplicaSet",\n      "name": "notes-api-6d8f9c7b45",\n      "controller": true } ] },\n  "spec": { ...copied from the template... } }',
                language: 'text',
              },
            ],
          },
          {
            title: 'The scheduler picks a node',
            caption: 'The new Pod `r6jcl` has no node yet. The scheduler hears about it on its own watch and binds it to node-1, which has room. The Pod stays `Pending` until it runs.',
            show: ['p4'],
            focus: ['sched', 'api', 'p4'],
            activeEdges: ['api-sched'],
            packets: [
              { path: ['api', 'sched'], label: 'new Pod', tone: 'event' },
              { path: ['sched', 'api'], label: 'bind: node-1', delay: 1 },
              { path: ['api', 'sched'], label: '201 Created', tone: 'response', delay: 2 },
            ],
            nodeState: { p4: { tone: 'busy', badge: 'Pending' }, p2: { tone: 'warn', badge: 'Terminating' } },
          },
          {
            title: 'The kubelet starts it',
            caption: 'The kubelet on node-1 sees a Pod bound to its node, starts the container and reports it Running. Meanwhile `h7zvw` has finished stopping and is gone.',
            show: ['api-p4'],
            hide: ['p2'],
            focus: ['api', 'p4'],
            activeEdges: ['api-p4'],
            packets: [
              { path: ['api', 'p4'], label: 'start Pod' },
              { path: ['p4', 'api'], label: 'Running', tone: 'response', delay: 1 },
            ],
            nodeState: { p4: { tone: 'ok', badge: 'Running' }, rsc: { tone: 'busy', badge: '3 Pods, 2 ready' } },
            inspect: [
              {
                label: 'ReplicaSet events (reformatted)',
                language: 'text',
                content: 'Reason:   SuccessfulCreate\nFrom:     replicaset-controller\nMessage:  Created pod: notes-api-6d8f9c7b45-r6jcl',
              },
            ],
          },
          {
            title: 'The controller sees 3 of 3 again',
            caption: 'The new Pod’s Running status reaches the ReplicaSet controller on its watch. It counts again: 3 Pods, all ready, so there’s nothing to do. Nobody was paged. Self-healing is just this loop, running all the time.',
            focus: ['api', 'rsc', 'p1', 'p4', 'p3'],
            activeEdges: ['api-rsc'],
            packets: [{ path: ['api', 'rsc'], label: 'watch: Running', tone: 'event' }],
            nodeState: { rsc: { tone: 'ok', badge: '3 of 3' }, p1: { tone: 'ok' }, p4: { tone: 'ok', badge: 'Running' }, p3: { tone: 'ok' } },
            inspect: [{ label: 'ReplicaSets', content: getRs3 }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'When a whole node fails' },
    {
      kind: 'text',
      text: 'A deleted Pod triggers a watch event right away. A node that loses power, like node-2 on Friday night, can’t tell anyone anything. So Kubernetes listens for **heartbeats**. The kubelet on each node renews a small **Lease** object in the API server, every 10 seconds by default. When the renewals stop, the control plane notices, and then it deliberately waits. A short network blip shouldn’t trigger a wave of replacements.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'node-2 fails',
        width: 800,
        height: 400,
        nodes: [nNodeCtl, nApi, nRsc, nKubelet, nPod('p1', 'x2kqp', 140), nPod('p2', 'h7zvw', 465), nPod('p3', 'tq4nd', 600), nPod('p4', 'r6jcl', 720, true)],
        edges: [
          { id: 'k-api', from: 'kubelet2', to: 'api' },
          { id: 'ncl-api', from: 'ncl', to: 'api', both: true },
          { id: 'api-rsc', from: 'api', to: 'rsc', both: true },
          { id: 'api-p4', from: 'api', to: 'p4', dashed: true, hidden: true },
        ],
        groups: [
          { id: 'n1', label: 'node-1', x: 15, y: 245, w: 250, h: 140 },
          { id: 'n2', label: 'node-2', x: 275, y: 245, w: 250, h: 140 },
          { id: 'n3', label: 'node-3', x: 535, y: 245, w: 250, h: 140 },
        ],
        steps: [
          {
            title: 'Normal: node-2 sends heartbeats',
            caption: 'Three Pods run, one on each node. Every 10 seconds, the kubelet on node-2 renews its Lease. The node controller reads those renewals and keeps the node marked `Ready`.',
            focus: ['kubelet2', 'api', 'ncl', 'p1', 'p2', 'p3'],
            activeEdges: ['k-api'],
            loop: true,
            packets: [{ path: ['kubelet2', 'api'], label: 'renew Lease', tone: 'event' }],
            nodeState: { kubelet2: { tone: 'ok', badge: 'Ready' }, p1: { tone: 'ok' }, p2: { tone: 'ok' }, p3: { tone: 'ok' } },
          },
          {
            title: 'node-2 goes silent',
            caption: 'node-2 loses power. Its Pod stops serving at once. But nothing has told the API server yet, so `kubectl get pods` still shows the Pod as `Running`.',
            focus: ['kubelet2', 'p2'],
            nodeState: { kubelet2: { tone: 'error', badge: 'no power' }, p2: { tone: 'error', badge: 'down' } },
            inspect: [
              {
                label: 'What the API still says',
                content: '$ kubectl get pods -n notes\nNAME                         READY   STATUS    RESTARTS   AGE\nnotes-api-6d8f9c7b45-h7zvw   1/1     Running   0          2d\nnotes-api-6d8f9c7b45-tq4nd   1/1     Running   0          2d\nnotes-api-6d8f9c7b45-x2kqp   1/1     Running   0          2d',
              },
            ],
          },
          {
            title: 'After 50 seconds: NotReady',
            caption: 'With no heartbeat for the node-monitor grace period, 50 seconds by default, the node controller marks node-2 `NotReady`. It also adds two **taints**, marks that say "something is wrong with this node". The `NoSchedule` one keeps new Pods off node-2.',
            focus: ['ncl', 'api'],
            activeEdges: ['ncl-api'],
            packets: [
              { path: ['ncl', 'api'], label: 'taint node-2' },
              { path: ['api', 'ncl'], label: 'OK', tone: 'response', delay: 1 },
            ],
            nodeState: { kubelet2: { tone: 'error', badge: 'NotReady' } },
            inspect: [
              {
                label: 'Nodes (columns trimmed)',
                content: '$ kubectl get nodes\nNAME     STATUS     ROLES    AGE\nnode-1   Ready      <none>   40d\nnode-2   NotReady   <none>   40d\nnode-3   Ready      <none>   40d',
              },
              {
                label: 'kubectl describe node node-2',
                language: 'text',
                content: 'Taints:  node.kubernetes.io/unreachable:NoExecute\n         node.kubernetes.io/unreachable:NoSchedule\nConditions:\n  Type    Status   Reason\n  Ready   Unknown  NodeStatusUnknown',
              },
            ],
          },
          {
            title: 'The Pod waits 5 minutes',
            caption: 'Every Pod gets a default **toleration** for the `NoExecute` taint, valid for 300 seconds. Until it runs out, the Pod stays bound to node-2 and still counts as a replica. The ReplicaSet sees 3 Pods and does nothing, while the app runs one Pod short.',
            focus: ['p2', 'rsc'],
            nodeState: { p2: { tone: 'warn', badge: 'not ready' }, kubelet2: { tone: 'error', badge: 'NotReady' }, rsc: { badge: '3 of 3' } },
            inspect: [
              {
                label: 'Added to every Pod by default',
                language: 'yaml',
                content: 'tolerations:\n  - key: node.kubernetes.io/unreachable\n    operator: Exists\n    effect: NoExecute\n    tolerationSeconds: 300',
              },
            ],
          },
          {
            title: 'After 300 seconds: the Pod is evicted',
            caption: 'The toleration runs out, so the control plane deletes the Pod through the API server. The kubelet on node-2 can’t hear about it, so the Pod object stays `Terminating` until the node returns or is removed.',
            focus: ['ncl', 'api', 'p2'],
            activeEdges: ['ncl-api'],
            packets: [
              { path: ['ncl', 'api'], label: 'evict Pod' },
              { path: ['api', 'ncl'], label: 'OK', tone: 'response', delay: 1 },
            ],
            nodeState: { p2: { tone: 'warn', badge: 'Terminating' }, kubelet2: { tone: 'error', badge: 'NotReady' } },
          },
          {
            title: 'The ReplicaSet controller reacts',
            caption: 'Now the same loop as before takes over. The watch event arrives, a Pod that is shutting down no longer counts, and the controller finds 2 where 3 are wanted.',
            focus: ['api', 'rsc'],
            activeEdges: ['api-rsc'],
            packets: [{ path: ['api', 'rsc'], label: 'watch event', tone: 'event' }],
            nodeState: { rsc: { tone: 'busy', badge: 'diff: 1 missing' }, p2: { tone: 'warn', badge: 'Terminating' } },
          },
          {
            title: 'A replacement is created',
            caption: 'The controller creates a Pod from the template. The scheduler, not drawn here, binds it to node-3, skipping node-2 because of the taint.',
            show: ['p4'],
            focus: ['rsc', 'api', 'p4'],
            activeEdges: ['api-rsc'],
            packets: [
              { path: ['rsc', 'api'], label: 'POST Pod' },
              { path: ['api', 'rsc'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            nodeState: { p4: { tone: 'busy', badge: 'Pending' }, p2: { tone: 'warn', badge: 'Terminating' } },
          },
          {
            title: 'Back to three running Pods',
            caption: 'The kubelet on node-3 starts the new Pod. About 6 minutes after the power cut, the app is back to full capacity: 50 seconds to notice, then 300 seconds of toleration, then a normal Pod start.',
            show: ['api-p4'],
            focus: ['api', 'p4', 'rsc', 'p1', 'p3'],
            activeEdges: ['api-p4'],
            packets: [
              { path: ['api', 'p4'], label: 'start Pod' },
              { path: ['p4', 'api'], label: 'Running', tone: 'response', delay: 1 },
            ],
            nodeState: { p4: { tone: 'ok', badge: 'Running' }, rsc: { tone: 'ok', badge: '3 of 3' }, p1: { tone: 'ok' }, p3: { tone: 'ok' }, p2: { tone: 'warn', badge: 'Terminating' } },
          },
          {
            title: 'node-2 comes back',
            caption: 'When node-2 has power again, its kubelet renews its Lease, and the node controller marks it Ready and removes the taints. The kubelet sees its old Pod was deleted, confirms the container is gone, and the `Terminating` Pod object finally disappears.',
            hide: ['p2'],
            focus: ['kubelet2', 'api', 'ncl'],
            activeEdges: ['k-api', 'ncl-api'],
            packets: [
              { path: ['kubelet2', 'api'], label: 'renew Lease', tone: 'event' },
              { path: ['kubelet2', 'api'], label: 'h7zvw stopped', tone: 'response', delay: 1 },
            ],
            nodeState: { kubelet2: { tone: 'ok', badge: 'Ready' }, rsc: { tone: 'ok', badge: '3 of 3' } },
            inspect: [
              {
                label: 'Pods (columns trimmed)',
                content: '$ kubectl get pods -n notes -o wide\nNAME                         STATUS    NODE\nnotes-api-6d8f9c7b45-r6jcl   Running   node-3\nnotes-api-6d8f9c7b45-tq4nd   Running   node-3\nnotes-api-6d8f9c7b45-x2kqp   Running   node-1',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Two consequences worth knowing',
      text: 'First, a node failure costs minutes of reduced capacity, not seconds. That’s one reason to run more than one replica, spread across nodes. You can shorten the wait with your own `tolerationSeconds`, at the risk of replacing Pods during brief network problems.\n\nSecond, a ReplicaSet guarantees **at least** N Pods, not **at most** N. If node-2 was only cut off from the network, its old Pod may still be running while the replacement starts. For a stateless API that’s harmless. Workloads that must never run twice need a different controller ([StatefulSets, DaemonSets and Jobs](lesson:statefulsets-daemonsets-and-jobs)).',
    },
    {
      kind: 'text',
      text: 'Now break the cluster yourself. In the lab below, delete Pods, fail a node, drain a node (evict its Pods on purpose, as before maintenance) and remove it, add a node, and change the replica count. Then watch the controllers respond.',
    },
    { kind: 'lab', lab: 'k8s-self-healing' },
    { kind: 'heading', text: 'Scaling' },
    {
      kind: 'text',
      text: 'To change the number of replicas, change `spec.replicas` on the Deployment. The Deployment controller passes the new number to its ReplicaSet, and the ReplicaSet controller creates or deletes Pods. Scaling doesn’t touch the Pod template, so no new ReplicaSet appears. The quick way is `kubectl scale`:',
    },
    {
      kind: 'code',
      language: 'bash',
      code: `$ kubectl scale deployment/notes-api --replicas=4 -n notes
deployment.apps/notes-api scaled
$ kubectl get deployment notes-api -n notes
NAME        READY   UP-TO-DATE   AVAILABLE   AGE
notes-api   4/4     4            4           2d
$ kubectl get rs -n notes
NAME                   DESIRED   CURRENT   READY   AGE
notes-api-6d8f9c7b45   4         4         4       2d`,
    },
    {
      kind: 'text',
      text: 'One command, and the Deployment and its ReplicaSet both say 4. Same ReplicaSet, same hash, just one more Pod.\n\nThere’s a catch, though. `kubectl scale` is an imperative command: it changes the live object, not your file. Your `deployment.yaml` still says `replicas: 3`, so the next `kubectl apply` of that file sets it back to 3. For lasting changes, edit the file and apply it, so the file stays the source of truth. If an autoscaler manages the replica count, leave `replicas` out of the file entirely ([Autoscaling](lesson:autoscaling)).',
    },
    {
      kind: 'think',
      question: 'Dev runs `kubectl scale replicaset notes-api-6d8f9c7b45 --replicas=5`, scaling the ReplicaSet directly instead of the Deployment. What happens?',
      answer: 'The ReplicaSet controller starts creating 2 more Pods. But the ReplicaSet is owned by the Deployment, and the Deployment still says 3. On its next pass, the Deployment controller sees that its ReplicaSet doesn’t match and sets it back to 3. The ReplicaSet controller then deletes the 2 extra Pods. Each owner keeps correcting what it owns, so a change made one level too low is simply undone. It’s telling the manager to staff five counters when the owner’s rule says three. Scale the Deployment.',
    },
    {
      kind: 'table',
      caption: 'Three objects, three jobs.',
      columns: ['Object', 'Its job', 'Who creates it', 'You write it?'],
      rows: [
        ['Pod', 'Runs one or more containers on one node', 'The ReplicaSet controller', 'Rarely: only for experiments and debugging'],
        ['ReplicaSet', 'Keeps N Pods that match its selector', 'The Deployment controller', 'Almost never'],
        ['Deployment', 'Manages ReplicaSets: scaling, updates, rollbacks', 'You', 'Yes: this is the object you manage'],
      ],
    },
  ],
  takeaways: [
    '**Labels** are key/value pairs on objects. **Selectors** are queries over labels. Controllers use selectors to find the Pods they count, never Pod names.',
    'A **ReplicaSet** keeps the number of matching Pods equal to `replicas`, creating Pods from its template or deleting extras. It cares how many, not which ones.',
    'A **Deployment** creates and owns ReplicaSets, which own Pods. Owner references record this chain, and deleting the Deployment deletes everything below it.',
    'Self-healing is just the ReplicaSet controller’s loop: a watch event, a count, and a new Pod. After a node failure it waits about 50 seconds plus 5 minutes by default before replacing Pods.',
    'Scale by changing `replicas` on the Deployment. Prefer editing the file over `kubectl scale`, so your manifest stays true.',
  ],
  explainIt:
    'I never create Pods directly. I write a Deployment with a Pod template, a selector and a replica count. The Deployment controller creates a ReplicaSet, named with a hash of the template, and the ReplicaSet controller creates Pods from the template until the number of Pods matching its selector equals the replica count. Each Pod records its ReplicaSet in ownerReferences, and the ReplicaSet records the Deployment. When a Pod is deleted, a watch event tells the ReplicaSet controller, which counts again and creates a replacement. When a node dies, Kubernetes first waits for missed heartbeats and the default 5-minute toleration, then evicts the Pods, and the same loop replaces them.',
  references: [
    {
      title: 'ReplicaSet',
      url: 'https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/',
      source: 'Kubernetes documentation',
      note: 'How a ReplicaSet selects, adopts and replaces Pods, including isolating a Pod by relabeling it.',
    },
    {
      title: 'Deployments',
      url: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/',
      source: 'Kubernetes documentation',
      note: 'The full reference for Deployments: the pod-template-hash label, scaling and every spec field.',
    },
    {
      title: 'Labels and Selectors',
      url: 'https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/',
      source: 'Kubernetes documentation',
      note: 'Label syntax rules and both kinds of selectors, with kubectl examples.',
    },
    {
      title: 'Owners and Dependents',
      url: 'https://kubernetes.io/docs/concepts/overview/working-with-objects/owners-dependents/',
      source: 'Kubernetes documentation',
      note: 'How ownerReferences link objects and drive cascading deletion.',
    },
    {
      title: 'Taints and Tolerations',
      url: 'https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/',
      source: 'Kubernetes documentation',
      note: 'The taint-based eviction behind node failures, including the default 300-second tolerations.',
    },
  ],
});
