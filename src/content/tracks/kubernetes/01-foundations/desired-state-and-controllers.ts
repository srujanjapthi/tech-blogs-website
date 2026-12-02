import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram A: a deleted Pod is replaced ---------- */

const you: DiagramNode = {
  id: 'you',
  label: 'Dev',
  sublabel: 'kubectl',
  kind: 'user',
  x: 80,
  y: 190,
  w: 110,
  info: 'Dev, Acme’s platform engineer, using `kubectl`. In this story Dev deletes a Pod on purpose, just to see what happens.',
};

const api: DiagramNode = {
  id: 'api',
  label: 'kube-apiserver',
  sublabel: 'the only door',
  kind: 'gateway',
  x: 330,
  y: 190,
  w: 160,
  info: 'Every read, write and watch in this story goes through the API server. It stores objects in etcd and streams changes to whoever is watching.',
};

const etcd: DiagramNode = {
  id: 'etcd',
  label: 'etcd',
  sublabel: 'stored objects',
  kind: 'database',
  x: 330,
  y: 70,
  w: 140,
  info: 'Holds the ReplicaSet and every Pod object. Only the API server talks to it.',
};

const rsCtrl: DiagramNode = {
  id: 'rs',
  label: 'ReplicaSet controller',
  sublabel: 'in controller-manager',
  kind: 'service',
  x: 600,
  y: 130,
  w: 210,
  info: 'One of the control loops inside kube-controller-manager. It watches ReplicaSets and Pods. For each ReplicaSet it compares the number of Pods wanted with the number that exist, and creates or deletes Pods to close the gap.',
};

const sched: DiagramNode = {
  id: 'sched',
  label: 'kube-scheduler',
  sublabel: 'another loop',
  kind: 'service',
  x: 600,
  y: 250,
  w: 170,
  info: 'A loop too: it watches for Pods with no node and binds each one to a node. It doesn’t care why the Pod was created.',
};

const worker = (id: string, name: string, x: number): DiagramNode => ({
  id,
  label: name,
  sublabel: 'kubelet',
  kind: 'server',
  x,
  y: 370,
  w: 170,
  info: `A worker node. Its kubelet is a loop as well: it watches for Pods bound to ${name}, makes the containers match, and reports status.`,
});

/* ---------- Diagram B: list, then watch ---------- */

const wCtrl: DiagramNode = {
  id: 'ctrl',
  label: 'ReplicaSet controller',
  sublabel: 'a watching client',
  kind: 'service',
  x: 120,
  y: 150,
  w: 210,
  info: 'Every controller works this way. It loads the current objects once, then keeps a watch open so it hears about every change.',
};

const wCache: DiagramNode = {
  id: 'cache',
  label: 'Local cache',
  sublabel: 'in the controller',
  kind: 'cache',
  x: 120,
  y: 290,
  w: 170,
  info: 'The controller’s in-memory copy of the objects it watches. It reads from this copy when it compares desired and current state, so it doesn’t have to ask the API server every time.',
};

const wApi: DiagramNode = {
  id: 'api',
  label: 'kube-apiserver',
  kind: 'gateway',
  x: 420,
  y: 150,
  w: 170,
  info: 'Answers the list, keeps the watch connection open, and pushes each change down it as a JSON event.',
};

const wEtcd: DiagramNode = {
  id: 'etcd',
  label: 'etcd',
  kind: 'database',
  x: 690,
  y: 150,
  w: 140,
  info: 'Every write gets a new, higher revision number. The API server shows it as each object’s `resourceVersion`.',
};

const replicaSetYaml = `apiVersion: apps/v1
kind: ReplicaSet
metadata:
  name: notes-api
  namespace: notes
  resourceVersion: "48211"     # set by the API server on every write
spec:                          # desired state: written by you
  replicas: 3
  selector:                    # which Pods count as "mine"
    matchLabels:
      app: notes-api
  template:                    # what each new Pod looks like
    metadata:
      labels:
        app: notes-api
    spec:
      containers:
        - name: notes-api
          image: registry.example.com/acme/notes-api:1.4.2
          ports:
            - containerPort: 3000
status:                        # current state: written by Kubernetes
  replicas: 3
  readyReplicas: 3
  availableReplicas: 3`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Before Kubernetes, Acme deployed notes-api with a script. It said "start 3 copies", ran once, started three containers and exited. One Tuesday afternoon a copy crashed. The script had finished hours earlier, so nothing noticed. Two copies carried all the traffic until a customer complained.\n\nThe script did exactly what it was told, but it was told *once*. "Keep three copies running" isn’t a single action. It’s a promise that someone has to keep checking, forever.\n\nKubernetes keeps that promise in a different way. You store a description of what you want **in the cluster itself**. Then small programs called **controllers** compare that description with reality, over and over, and fix any difference they find.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The AC that keeps the room at 24 °C',
      text: 'It’s a hot May night, and you set the AC remote to 24 °C. That number is what you want. The sensor in the AC reads what the room really is, right now. The AC keeps comparing the two: at 27 °C it works harder, and near 24 °C it eases off.\n\nAt 2 am someone opens the balcony door and warm air rushes in. The AC doesn’t need to know why the room got warmer. It only sees 27 where it wants 24, and keeps working until the gap is gone. The Kubernetes documentation explains controllers with the same picture: a thermostat.',
    },
    {
      kind: 'table',
      caption: 'Every part of the AC has a partner in Kubernetes.',
      columns: ['The AC', 'Kubernetes'],
      rows: [
        ['24 °C on the remote', 'The **desired state**, such as `replicas: 3`'],
        ['The room’s real temperature', 'The **current state**, such as how many Pods really exist'],
        ['Checking and adjusting all night', 'A **controller**: observe, compare, act, repeat'],
        ['Someone opens the balcony door', 'A Pod crashes, or someone deletes one'],
      ],
    },
    {
      kind: 'text',
      text: '**A script runs once. A controller never stops checking.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Imperative', meaning: 'Giving step-by-step commands: "create this", "delete that". You describe the actions.' },
        { term: 'Declarative', meaning: 'Describing the result you want: "3 copies of this image should exist". The system works out the actions.' },
        { term: 'Spec', meaning: 'The part of an object that holds its desired state. You write it.' },
        { term: 'Status', meaning: 'The part of an object that holds its current state. Kubernetes components write it.' },
        { term: 'Controller', meaning: 'A control loop that watches objects through the API server and makes changes to move the current state toward the desired state.' },
        { term: 'Reconciliation', meaning: 'One pass of that loop: observe, compare, act. People say a controller "reconciles" an object.' },
      ],
    },
    { kind: 'heading', text: 'Imperative and declarative' },
    {
      kind: 'text',
      text: 'kubectl lets you work in both styles. With **imperative commands** you name an action on the command line: create this, delete that. With **declarative configuration** you keep files that describe objects, and ask Kubernetes to make the cluster match them. You’ll write such files in [kubectl and Your First Pod](lesson:kubectl-and-your-first-pod).',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The same Pod, created two ways.',
      code: `# Imperative: an action and its arguments
$ kubectl run notes-api -n notes \\
    --image=registry.example.com/acme/notes-api:1.4.2
pod/notes-api created

# Declarative: a file that describes the result
$ kubectl apply -f notes-api.yaml
pod/notes-api created`,
    },
    {
      kind: 'text',
      text: 'Both commands leave the same Pod in the cluster. The difference is where the truth lives. After `kubectl run`, it lives only in the live object. After `kubectl apply`, it’s also in a file you can keep in Git and review. With a file, `kubectl diff -f notes-api.yaml` can even show what `apply` would change before you run it.',
    },
    {
      kind: 'table',
      caption: 'Based on the comparison in the Kubernetes documentation (Kubernetes Object Management).',
      columns: ['', 'Imperative commands', 'Declarative configuration'],
      rows: [
        ['Works on', 'Live objects in the cluster', 'Files, often a whole directory'],
        ['Good for', 'Learning, quick one-off tasks', 'Production'],
        ['History and review', 'None beyond what’s live', 'Files live in Git, so changes can be reviewed and reverted'],
        ['Example', '`kubectl run`, `kubectl delete pod`', '`kubectl apply -f configs/`'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'Pick one style per object. The documentation warns that "mixing and matching techniques for the same object results in undefined behavior". A common rule in teams: anything that matters lives in files, and changes only through `kubectl apply` or a pipeline.',
    },
    { kind: 'heading', text: 'Spec and status' },
    {
      kind: 'text',
      text: 'Almost every Kubernetes object has two halves, like the AC’s remote and its sensor. The **spec** is what you want. The **status** is what’s true right now. Components update the status as things happen, and controllers keep pushing reality toward the spec.\n\nHere’s an example: a **ReplicaSet**, an object that says "keep this many identical Pods running". In practice a Deployment creates ReplicaSets for you, and both get a full lesson in [ReplicaSets and Deployments](lesson:replicasets-and-deployments).',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'A ReplicaSet as stored in the cluster, with some fields trimmed.',
      code: replicaSetYaml,
    },
    {
      kind: 'text',
      text: 'Read it from the top. `spec.replicas: 3` is the 24 °C on the remote. **Labels** are key-value tags on objects, and the `selector` says which Pods count as this ReplicaSet’s own: those labelled `app: notes-api`. `template` is the mould for every new Pod it creates. At the bottom, `status` reports what Kubernetes last saw: 3 Pods, all ready and available.\n\nThe documentation calls an object a "record of intent". Once you create it, Kubernetes "will constantly work to ensure that the object exists". Every time an object is written, it also gets a new `resourceVersion`, a version marker you’ll meet again with watches.',
    },
    { kind: 'heading', text: 'The control loop: observe, compare, act' },
    {
      kind: 'text',
      text: 'A controller repeats three steps, just like the AC. It **observes** the current state through the API server. It **compares** it with the spec. It **acts** to close the gap, again through the API server.\n\nNotice what a controller never does: start containers. The documentation says so plainly about one of them: the Job controller "does not run any Pods or containers itself. Instead, the Job controller tells the API server to create or remove Pods."\n\nNow let’s open the balcony door on purpose. Dev deletes one of the three Pods and watches what happens. Three separate loops take part: the ReplicaSet controller, the scheduler and the kubelet.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A Pod is deleted, and the loop replaces it',
        width: 800,
        height: 440,
        nodes: [you, api, etcd, rsCtrl, sched, worker('w1', 'node-1', 170), worker('w2', 'node-2', 400), worker('w3', 'node-3', 630)],
        edges: [
          { id: 'you-api', from: 'you', to: 'api' },
          { id: 'api-etcd', from: 'api', to: 'etcd', both: true },
          { id: 'rs-api', from: 'rs', to: 'api', both: true },
          { id: 'sched-api', from: 'sched', to: 'api', both: true },
          { id: 'api-w1', from: 'api', to: 'w1', both: true },
          { id: 'api-w2', from: 'api', to: 'w2', both: true },
          { id: 'api-w3', from: 'api', to: 'w3', both: true },
        ],
        groups: [{ id: 'cp', label: 'Control plane', x: 225, y: 20, w: 500, h: 280 }],
        steps: [
          {
            title: 'Desired 3, current 3',
            caption: 'The ReplicaSet `notes-api` asks for 3 Pods, and 3 are running, one per node. The controller has a watch open on the API server, and so do the scheduler and every kubelet. There’s nothing to do.',
            focus: ['rs', 'sched', 'api', 'w1', 'w2', 'w3'],
            activeEdges: ['rs-api', 'sched-api', 'api-w1', 'api-w2', 'api-w3'],
            nodeState: {
              rs: { tone: 'ok', badge: 'want 3, have 3' },
              w1: { tone: 'ok', note: 'notes-api-7xk2p' },
              w2: { tone: 'ok', note: 'notes-api-c4w9n' },
              w3: { tone: 'ok', note: 'notes-api-tq8zr' },
            },
            inspect: [
              {
                label: 'Pods (columns trimmed)',
                content: '$ kubectl get pods -n notes -o wide\nNAME              READY   STATUS    NODE\nnotes-api-7xk2p   1/1     Running   node-1\nnotes-api-c4w9n   1/1     Running   node-2\nnotes-api-tq8zr   1/1     Running   node-3',
              },
            ],
          },
          {
            title: 'Dev deletes a Pod',
            caption: 'Dev deletes the Pod on node-2. The API server doesn’t remove it at once. It marks the Pod for deletion with a `deletionTimestamp` and a grace period (30 seconds by default), and saves that in etcd.',
            focus: ['you', 'api', 'etcd'],
            activeEdges: ['you-api', 'api-etcd'],
            nodeState: { w2: { tone: 'warn', badge: 'Terminating', note: 'notes-api-c4w9n' } },
            packets: [
              { path: ['you', 'api'], label: 'DELETE pod' },
              { path: ['api', 'etcd'], label: 'mark deleted', tone: 'data', delay: 1 },
              { path: ['api', 'you'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [
              { label: 'Command', content: '$ kubectl delete pod notes-api-c4w9n -n notes' },
              { label: 'HTTP request', content: 'DELETE /api/v1/namespaces/notes/pods/notes-api-c4w9n HTTP/1.1\nHost: 203.0.113.10:6443' },
              {
                label: 'HTTP response (trimmed)',
                content: 'HTTP/1.1 200 OK\n\n{ "kind": "Pod",\n  "metadata": { "name": "notes-api-c4w9n",\n    "deletionTimestamp": "2026-11-30T10:15:32Z",\n    "deletionGracePeriodSeconds": 30 } }',
              },
            ],
          },
          {
            title: 'Observe: the change reaches the controller',
            caption: 'The API server pushes a `MODIFIED` event down the controller’s watch. The controller updates its local copy of the Pods, and now it sees that one of its Pods is being deleted.',
            focus: ['api', 'rs'],
            activeEdges: ['rs-api'],
            nodeState: { w2: { tone: 'warn', badge: 'Terminating', note: 'notes-api-c4w9n' } },
            packets: [{ path: ['api', 'rs'], label: 'MODIFIED', tone: 'event' }],
            inspect: [
              {
                label: 'Watch event (trimmed)',
                content: '{ "type": "MODIFIED",\n  "object": { "kind": "Pod",\n    "metadata": {\n      "name": "notes-api-c4w9n",\n      "resourceVersion": "48230",\n      "deletionTimestamp": "2026-11-30T10:15:32Z" } } }',
              },
            ],
          },
          {
            title: 'Compare: 3 wanted, 2 active',
            caption: 'The controller counts the Pods that match the selector. A Pod that’s being deleted doesn’t count. Desired is 3, active is 2, so it’s one short: the room is at 27 °C.',
            focus: ['rs'],
            nodeState: { rs: { tone: 'busy', badge: 'want 3, have 2' }, w2: { tone: 'warn', badge: 'Terminating', note: 'notes-api-c4w9n' } },
            inspect: [
              {
                label: 'The comparison',
                language: 'text',
                content: 'desired  spec.replicas                     3\ncurrent  matching Pods, not being deleted  2\n\naction   create 1 Pod from spec.template',
              },
            ],
          },
          {
            title: 'Act: create a replacement Pod',
            caption: 'The controller asks the API server to create a new Pod from the template. It sets only a name prefix, so the API server adds a random suffix. The new Pod has no node yet.',
            focus: ['rs', 'api'],
            activeEdges: ['rs-api'],
            nodeState: { rs: { tone: 'busy', badge: 'creating 1' }, w2: { tone: 'warn', badge: 'Terminating', note: 'notes-api-c4w9n' } },
            packets: [
              { path: ['rs', 'api'], label: 'create Pod' },
              { path: ['api', 'rs'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'HTTP request (trimmed)',
                content: 'POST /api/v1/namespaces/notes/pods HTTP/1.1\n\n{ "metadata": { "generateName": "notes-api-",\n                "labels": { "app": "notes-api" } },\n  "spec": { "containers": [ { "name": "notes-api",\n    "image": "registry.example.com/acme/notes-api:1.4.2"\n  } ] } }',
              },
              { label: 'Response', content: 'HTTP/1.1 201 Created\n\nPod "notes-api-m2v6h" (no node yet)' },
            ],
          },
          {
            title: 'Meanwhile, the kubelet stops the old container',
            caption: 'The kubelet on node-2 sees the deletion through its own watch. It sends the container a stop signal (SIGTERM) and waits for it to exit, up to the grace period. Then it tells the API server, and the old Pod object is removed.',
            focus: ['api', 'w2'],
            activeEdges: ['api-w2'],
            nodeState: { w2: { tone: 'warn', badge: 'stopping', note: 'notes-api-c4w9n' } },
            packets: [
              { path: ['api', 'w2'], label: 'Pod terminating', tone: 'event' },
              { path: ['w2', 'api'], label: 'stopped', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The scheduler places the new Pod',
            caption: 'The scheduler is a separate loop. It sees a Pod with no node, picks one, and writes a binding. Here it chooses node-2. The ReplicaSet controller neither knows nor cares which node it picked.',
            focus: ['sched', 'api'],
            activeEdges: ['sched-api'],
            nodeState: { sched: { tone: 'busy', badge: 'placing' } },
            packets: [
              { path: ['api', 'sched'], label: 'new Pod', tone: 'event' },
              { path: ['sched', 'api'], label: 'bind node-2', delay: 1 },
              { path: ['api', 'sched'], label: '201 Created', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'The kubelet starts it',
            caption: 'node-2’s kubelet sees a Pod bound to its node, starts the container through the runtime, and reports the Pod as Running.',
            focus: ['api', 'w2'],
            activeEdges: ['api-w2'],
            nodeState: { w2: { tone: 'ok', badge: 'Running', note: 'notes-api-m2v6h' } },
            packets: [
              { path: ['api', 'w2'], label: 'Pod m2v6h', tone: 'data' },
              { path: ['w2', 'api'], label: 'Running', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Pods (columns trimmed)',
                content: '$ kubectl get pods -n notes -o wide\nNAME              READY   STATUS    AGE   NODE\nnotes-api-7xk2p   1/1     Running   3d    node-1\nnotes-api-m2v6h   1/1     Running   6s    node-2\nnotes-api-tq8zr   1/1     Running   3d    node-3',
              },
            ],
          },
          {
            title: 'Observe: the new Pod is counted',
            caption: 'The Pod’s new status comes down the controller’s watch as another event. The controller compares again: 3 wanted, 3 active. The gap is closed, so this pass creates nothing.',
            focus: ['api', 'rs'],
            activeEdges: ['rs-api'],
            nodeState: { rs: { tone: 'ok', badge: 'want 3, have 3' }, w2: { tone: 'ok', badge: 'Running', note: 'notes-api-m2v6h' } },
            packets: [{ path: ['api', 'rs'], label: 'MODIFIED', tone: 'event' }],
            inspect: [
              {
                label: 'The comparison',
                language: 'text',
                content: 'desired  spec.replicas                     3\ncurrent  matching Pods, not being deleted  3\n\naction   none',
              },
            ],
          },
          {
            title: 'Back to watching',
            caption: 'The controller records the new counts in the ReplicaSet’s status and waits for the next change. Nobody told it "replace that Pod". It only saw a gap and closed it, like the AC once the room is back at 24 °C.',
            focus: ['rs', 'api'],
            activeEdges: ['rs-api'],
            packets: [
              { path: ['rs', 'api'], label: 'status: 3 ready' },
              { path: ['api', 'rs'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            nodeState: {
              rs: { tone: 'ok', badge: 'want 3, have 3' },
              w1: { tone: 'ok', note: 'notes-api-7xk2p' },
              w2: { tone: 'ok', note: 'notes-api-m2v6h' },
              w3: { tone: 'ok', note: 'notes-api-tq8zr' },
            },
            inspect: [
              {
                label: 'The loop, as pseudocode',
                language: 'text',
                content: 'on any change to a ReplicaSet or its Pods:\n  rs     = the ReplicaSet\n  active = Pods matching rs.selector, not being deleted\n  diff   = count(active) - rs.spec.replicas\n  if diff < 0: create -diff Pods from rs.spec.template\n  if diff > 0: delete diff Pods\n  write counts to rs.status',
              },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Level-triggered: look at the state, not the event' },
    {
      kind: 'text',
      text: 'Look closely at what the controller did with the event. It didn’t think "a Pod was deleted, so create one". It used the event only as a cue to look again, then compared the **whole** current state with the spec. The AC works the same way. It never counts how often the door opened. It just reads the temperature now.\n\nEngineers call this **level-triggered** behavior: react to how things are now. The opposite, **edge-triggered**, reacts to each individual change.\n\nThat matters when things go wrong. If the controller misses an event, or restarts, the next comparison still finds the gap. Kubernetes’ design principles require exactly this: the system "must operate correctly given the desired state and the current/observed state, regardless of how many intermediate state updates may have been missed."\n\n**Don’t count the events. Look at the state.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'An open world',
      text: 'The same principles say to "assume an open world". Anyone may change things at any time, and controllers should cope. Their example is the one you just watched: "we allow users to kill pods under control of a replication controller; it just replaces them."',
    },
    { kind: 'heading', text: 'Watches: how a controller hears about changes' },
    {
      kind: 'text',
      text: 'How does the controller hear about a change in the first place? It could ask the API server "anything new?" every second, but with many controllers asking about thousands of objects, that’s slow and wasteful. Instead it uses a **watch**: a single long-lived HTTP request that the API server keeps open and writes events into as they happen.\n\nEach object’s `resourceVersion` makes this reliable. The documentation describes resource versions as strings that "identify the server’s internal version of an object". Within one resource type, they increase with every change. A watch starts "from" a version, so the client gets every change after it and misses nothing. Clients must pass the value back to the server unchanged.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'List, then watch',
        width: 800,
        height: 360,
        nodes: [wCtrl, wCache, wApi, wEtcd],
        edges: [
          { id: 'c-api', from: 'ctrl', to: 'api', both: true },
          { id: 'api-etcd', from: 'api', to: 'etcd', both: true },
          { id: 'c-cache', from: 'ctrl', to: 'cache' },
        ],
        steps: [
          {
            title: 'First, list everything',
            caption: 'When the controller starts, it asks for all Pods in one request. It needs a complete starting picture before it can compare anything.',
            focus: ['ctrl', 'api'],
            activeEdges: ['c-api'],
            packets: [{ path: ['ctrl', 'api'], label: 'LIST pods' }],
            inspect: [{ label: 'HTTP request', content: 'GET /api/v1/pods HTTP/1.1\nHost: 203.0.113.10:6443\nAccept: application/json' }],
          },
          {
            title: 'The list comes back with a version',
            caption: 'The response holds every Pod, plus one more important value: the `resourceVersion` of the whole list. It marks the exact moment this picture was taken.',
            focus: ['ctrl', 'api'],
            activeEdges: ['c-api'],
            packets: [{ path: ['api', 'ctrl'], label: 'PodList', tone: 'response' }],
            inspect: [
              {
                label: 'HTTP response (trimmed)',
                content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "kind": "PodList",\n  "apiVersion": "v1",\n  "metadata": { "resourceVersion": "48211" },\n  "items": [ ... ] }',
              },
            ],
          },
          {
            title: 'Fill the local cache',
            caption: 'The controller stores the Pods in memory. From now on it reads from this copy when it compares desired and current state.',
            focus: ['ctrl', 'cache'],
            activeEdges: ['c-cache'],
            nodeState: { cache: { tone: 'ok', badge: 'as of 48211' } },
            packets: [{ path: ['ctrl', 'cache'], label: 'store Pods', tone: 'data' }],
          },
          {
            title: 'Then watch from that version',
            caption: 'The controller opens a watch starting at version 48211. The API server answers `200 OK` but doesn’t close the response. It will write one JSON event into it for every change.',
            focus: ['ctrl', 'api'],
            activeEdges: ['c-api'],
            nodeState: { cache: { tone: 'ok', badge: 'as of 48211' } },
            packets: [
              { path: ['ctrl', 'api'], label: 'WATCH from 48211' },
              { path: ['api', 'ctrl'], label: '200, stream open', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'HTTP request', content: 'GET /api/v1/pods?watch=1&resourceVersion=48211 HTTP/1.1\nHost: 203.0.113.10:6443' },
              { label: 'HTTP response (stays open)', content: 'HTTP/1.1 200 OK\nTransfer-Encoding: chunked\nContent-Type: application/json' },
            ],
          },
          {
            title: 'Someone changes a Pod',
            caption: 'Dev deletes a Pod, as in the first diagram. The API server writes the change to etcd, and the Pod’s `resourceVersion` becomes 48230.',
            focus: ['api', 'etcd'],
            activeEdges: ['api-etcd'],
            nodeState: { cache: { tone: 'ok', badge: 'as of 48211' } },
            packets: [{ path: ['api', 'etcd'], label: 'write', tone: 'data' }],
          },
          {
            title: 'The event arrives',
            caption: 'The API server writes a `MODIFIED` event into the open watch. The controller updates its cache and queues the Pod’s ReplicaSet for a fresh comparison.',
            focus: ['api', 'ctrl', 'cache'],
            activeEdges: ['c-api', 'c-cache'],
            nodeState: { cache: { tone: 'ok', badge: 'as of 48230' } },
            packets: [
              { path: ['api', 'ctrl'], label: 'MODIFIED', tone: 'event' },
              { path: ['ctrl', 'cache'], label: 'update', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Event in the stream (trimmed)',
                content: '{ "type": "MODIFIED",\n  "object": { "kind": "Pod", "apiVersion": "v1",\n    "metadata": { "name": "notes-api-c4w9n",\n                  "resourceVersion": "48230" } } }',
              },
            ],
          },
          {
            title: 'The connection drops, and resumes',
            caption: 'A network blip closes the watch. The controller opens a new one from the last version it saw, 48230. It receives every change made since then, such as the replacement Pod being added, so nothing is lost.',
            focus: ['ctrl', 'api', 'cache'],
            activeEdges: ['c-api', 'c-cache'],
            nodeState: { cache: { tone: 'ok', badge: 'as of 48236' } },
            packets: [
              { path: ['ctrl', 'api'], label: 'WATCH from 48230' },
              { path: ['api', 'ctrl'], label: 'ADDED', tone: 'event', delay: 1 },
              { path: ['ctrl', 'cache'], label: 'update', tone: 'data', delay: 2 },
            ],
            inspect: [
              { label: 'HTTP request', content: 'GET /api/v1/pods?watch=1&resourceVersion=48230 HTTP/1.1' },
              { label: 'First event in the stream', content: '{ "type": "ADDED",\n  "object": { "kind": "Pod", "apiVersion": "v1",\n    "metadata": { "name": "notes-api-m2v6h",\n                  "resourceVersion": "48236" } } }' },
            ],
          },
          {
            title: 'Too far behind: 410 Gone',
            caption: 'Weeks later, the controller is cut off for 20 minutes. It tries to resume from 48236, but the API server keeps only recent history: with etcd 3, the last 5 minutes by default. A watch from an older version gets `410 Gone`.',
            focus: ['ctrl', 'api'],
            activeEdges: ['c-api'],
            nodeState: { cache: { tone: 'warn', badge: 'too old' } },
            packets: [
              { path: ['ctrl', 'api'], label: 'WATCH from 48236' },
              { path: ['api', 'ctrl'], label: '410 Gone', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'What the controller does', language: 'text', content: '410 Gone\n-> clear the cache\n-> GET /api/v1/pods          (a fresh list)\n-> watch from the new list resourceVersion' }],
          },
          {
            title: 'List again, then watch again',
            caption: 'The controller throws its cache away and starts over: a fresh list, a new `resourceVersion`, and a new watch from there. Because it compares whole states, not events, starting over is safe.',
            focus: ['ctrl', 'api', 'cache'],
            activeEdges: ['c-api', 'c-cache'],
            nodeState: { cache: { tone: 'ok', badge: 'as of 52107' } },
            packets: [
              { path: ['ctrl', 'api'], label: 'LIST pods' },
              { path: ['api', 'ctrl'], label: 'PodList', tone: 'response', delay: 1 },
              { path: ['ctrl', 'cache'], label: 'replace', tone: 'data', delay: 2 },
            ],
            inspect: [
              { label: 'HTTP response (trimmed)', content: 'HTTP/1.1 200 OK\n\n{ "kind": "PodList",\n  "metadata": { "resourceVersion": "52107" },\n  "items": [ ... ] }' },
              { label: 'Then a new watch', content: 'GET /api/v1/pods?watch=1&resourceVersion=52107 HTTP/1.1' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Client libraries package this list-then-watch pattern, so controller authors don’t have to write it themselves. In the Go client that Kubernetes itself uses, the piece that does it is called a Reflector. The scheduler, the kubelet and kube-proxy work the same way: every component you met in [Cluster Architecture](lesson:cluster-architecture) watches the API server like this.\n\n**List once to see everything. Watch to hear every change after that.**',
    },
    { kind: 'heading', text: 'Many small controllers, chained together' },
    {
      kind: 'text',
      text: 'Kubernetes has dozens of controllers, and each one owns one small job. The documentation explains why: "It’s useful to have simple controllers rather than one, monolithic set of control loops that are interlinked. Controllers can fail, so Kubernetes is designed to allow for that."\n\nThey hand work to each other only through objects stored in the API server. Releasing a new version of notes-api, for example, passes through a chain of loops:',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        'You change the image in a **Deployment**.',
        'The **Deployment controller** creates a new ReplicaSet for the new version, and gradually changes how many Pods each ReplicaSet wants.',
        'The **ReplicaSet controller** creates and deletes Pods to match those numbers.',
        'The **scheduler** binds each new Pod to a node.',
        'The **kubelet** on that node starts the containers and reports status.',
      ],
    },
    {
      kind: 'text',
      text: 'No step calls the next one. Each loop watches for the objects it cares about, so a controller that crashes simply catches up when it restarts.\n\n**Small loops, one job each, passing work along through objects.**',
    },
    {
      kind: 'think',
      question: 'Dev creates a single Pod directly from a file, with no ReplicaSet or Deployment, and then deletes it. Does Kubernetes bring it back?',
      answer: 'No. A controller replaces a Pod only if it owns it. Here no ReplicaSet or Deployment asked for this Pod, so no loop has a desired count to compare against. Deleting the Pod object is itself the new desired state. That’s why real apps run Pods through a Deployment, covered in [ReplicaSets and Deployments](lesson:replicasets-and-deployments).',
    },
    {
      kind: 'think',
      question: 'Dev changes a ReplicaSet from 3 replicas to 5, then back to 3 a second later. Does the controller have to create 5 Pods before going back to 3?',
      answer: 'No. The controller always works toward the latest spec, not through the history of changes. If it compares after the second change, it sees 3 wanted and 3 running, and does nothing. Think of the AC: set it to 20 °C and then back to 24 °C, and it doesn’t cool to 20 first. The Kubernetes API conventions describe this exact case: the system "is not required to ‘touch base’ at 5".',
    },
  ],
  takeaways: [
    '**Declarative**: you store the result you want in the cluster. **Imperative**: you issue commands. Production setups keep declarative files, usually in Git.',
    'Objects have a **spec** (desired state, written by you) and a **status** (current state, written by Kubernetes). They’re stored in etcd through the API server.',
    'A **controller** is a loop, like an AC holding 24 °C: observe, compare, act. It acts only by writing objects through the API server.',
    'Controllers are **level-triggered**: an event is only a cue to compare the whole state, so missed events do no harm.',
    'Controllers learn about changes with **list, then watch**, using `resourceVersion` to resume without missing anything.',
  ],
  explainIt:
    'Kubernetes is declarative: I store the desired state in an object’s spec, and Kubernetes records the current state in its status. Controllers are control loops, like a thermostat. They watch objects through the API server, compare the spec with reality, and act through the API server to close the gap. For example, if I delete a Pod owned by a ReplicaSet, the ReplicaSet controller sees one Pod too few and creates a new one. The scheduler and kubelet, which are loops too, then place and start it. Controllers react to the current state rather than to individual events, so a missed event or a restart does no harm.',
  references: [
    {
      title: 'Controllers',
      url: 'https://kubernetes.io/docs/concepts/architecture/controller/',
      source: 'Kubernetes documentation',
      note: 'The control-loop idea, the thermostat example and how controllers act through the API server. Beginner level.',
    },
    {
      title: 'Objects In Kubernetes',
      url: 'https://kubernetes.io/docs/concepts/overview/working-with-objects/',
      source: 'Kubernetes documentation',
      note: 'Spec and status, required fields, and objects as records of intent.',
    },
    {
      title: 'Kubernetes Object Management',
      url: 'https://kubernetes.io/docs/concepts/overview/working-with-objects/object-management/',
      source: 'Kubernetes documentation',
      note: 'Imperative commands versus declarative configuration, with trade-offs.',
    },
    {
      title: 'Kubernetes API Concepts',
      url: 'https://kubernetes.io/docs/reference/using-api/api-concepts/',
      source: 'Kubernetes documentation',
      note: 'Watches, resource versions and 410 Gone, in detail. Intermediate.',
    },
    {
      title: 'Design Principles',
      url: 'https://github.com/kubernetes/design-proposals-archive/blob/main/architecture/principles.md',
      source: 'Kubernetes project (design archive)',
      note: 'The short list of rules behind controllers, including level-based control. Intermediate.',
    },
  ],
});
