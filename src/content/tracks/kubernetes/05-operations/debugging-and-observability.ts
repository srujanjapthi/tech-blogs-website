import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Diagram 1: where each kubectl command gets its answer                */
/* ------------------------------------------------------------------ */

const POD = 'notes-api-7c9d8f6b5-tz7lw';

const laptop: DiagramNode = {
  id: 'dev',
  label: 'Dev’s laptop',
  sublabel: 'kubectl',
  kind: 'user',
  x: 85,
  y: 200,
  w: 140,
  info: 'Dev runs every debugging command with `kubectl`. Each command is an HTTPS request to the API server; kubectl never connects to a node directly.',
};

const apiServer: DiagramNode = {
  id: 'api',
  label: 'API server',
  sublabel: 'kube-apiserver',
  kind: 'gateway',
  x: 300,
  y: 200,
  w: 140,
  info: 'The front door for every command. It answers `get`, `describe` and `events` from stored objects. For logs, exec and port-forward it opens a connection to the kubelet on the Pod’s node.',
};

const store: DiagramNode = {
  id: 'etcd',
  label: 'etcd',
  sublabel: 'stored objects',
  kind: 'database',
  x: 300,
  y: 70,
  w: 140,
  info: 'Holds every object, including Pod status written by kubelets and Events written by many components. Events are kept for one hour by default.',
};

const metricsServer: DiagramNode = {
  id: 'metrics',
  label: 'metrics-server',
  sublabel: 'Metrics API',
  kind: 'monitor',
  x: 300,
  y: 340,
  w: 160,
  info: 'An add-on that collects CPU and memory usage from every kubelet and serves it through the Metrics API. `kubectl top` and the HorizontalPodAutoscaler read from it. It keeps only recent values, not history.',
};

const kubelet: DiagramNode = {
  id: 'kubelet',
  label: 'kubelet',
  sublabel: 'on node-2',
  kind: 'server',
  x: 535,
  y: 200,
  w: 120,
  info: 'The node agent. It serves logs, runs exec sessions, forwards ports and starts containers when the API server asks. It also reports resource usage to metrics-server.',
};

const podBox: DiagramNode = {
  id: 'pod',
  label: 'notes-api Pod',
  sublabel: '…-tz7lw',
  kind: 'container',
  x: 710,
  y: 200,
  w: 150,
  info: 'The Pod being investigated. Its container has restarted twice in the last hour.',
};

const logFiles: DiagramNode = {
  id: 'logs',
  label: 'Log files',
  sublabel: '/var/log/pods',
  kind: 'file',
  x: 710,
  y: 340,
  w: 150,
  info: 'The container runtime writes everything the container prints to stdout and stderr into files on the node. The kubelet rotates them (10 MiB per file by default) and keeps the files of one previous, terminated container.',
};

const debugger_: DiagramNode = {
  id: 'debugger',
  label: 'debugger',
  sublabel: 'ephemeral',
  kind: 'container',
  x: 710,
  y: 70,
  w: 150,
  hidden: true,
  info: 'An **ephemeral container** added to the running Pod by `kubectl debug`. It brings its own tools, shares the Pod’s network and, with `--target`, sees the app’s processes. It’s never restarted and can’t be removed until the Pod is deleted.',
};

/* ------------------------------------------------------------------ */
/* Diagram 2: from symptom to cause                                     */
/* ------------------------------------------------------------------ */

const start: DiagramNode = {
  id: 'start',
  label: 'kubectl get pods',
  sublabel: 'read STATUS',
  kind: 'monitor',
  x: 105,
  y: 215,
  w: 170,
  info: 'Always the first command. The STATUS column shows either the Pod’s phase or, more often when something is wrong, the reason a container is waiting.',
};

const symptom = (id: string, label: string, sublabel: string, y: number, info: string): DiagramNode => ({
  id,
  label,
  sublabel,
  kind: 'generic',
  x: 365,
  y,
  w: 176,
  info,
});

const evidence = (id: string, label: string, sublabel: string, y: number, info: string): DiagramNode => ({
  id,
  label,
  sublabel,
  kind: 'file',
  x: 640,
  y,
  w: 190,
  hidden: true,
  info,
});

const podsTable = `NAME                        READY   STATUS
notes-api-6f8b7c9d4-hk2lm   0/1     Pending
notes-api-5c7d9b8f6-q8wzt   0/1     ImagePullBackOff
notes-api-7c9d8f6b5-tz7lw   0/1     CrashLoopBackOff
notes-api-7c9d8f6b5-2xkqp   1/1     Running`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Monday, 10:46 am. Ravi from support messages Dev: "A few users say saving a note failed a few minutes ago. It works now." Nothing is down. One of the three `notes-api` Pods had a bad moment, and nobody saw it happen.\n\nThe tempting move is to guess. Restart everything? Roll back the release? Blame the network? Guessing wastes time, and it can destroy the evidence: delete a Pod and its logs go with it.\n\nYou rarely need to guess. Kubernetes already records most of what you need: the state of every Pod and container, a stream of events from the scheduler and kubelets, each container’s output, and resource usage. Debugging is mostly knowing which command reads which record, and asking in the right order.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A good doctor asks the same questions first',
      text: 'A good doctor doesn’t guess from across the room. She asks the same questions every time, in the same order: where does it hurt, since when, what happened just before? She checks your temperature and listens with a stethoscope. Only then does she order a test. The order is the skill.',
    },
    {
      kind: 'table',
      caption: 'The doctor’s questions, and the command that asks each one.',
      columns: ['At the doctor', 'In the cluster'],
      rows: [
        ['"Where does it hurt?"', '`kubectl get pods`: the STATUS column'],
        ['"What happened just before?"', '`kubectl describe` and its events'],
        ['"Tell me in your own words"', '`kubectl logs`, and `--previous` for the last episode'],
        ['A closer look with a stethoscope', '`exec`, `port-forward` and `debug`'],
        ['Temperature and blood pressure', '`kubectl top`'],
        ['Your file of old reports', 'Logs, metrics and traces stored outside the cluster'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Event', meaning: 'A short record of something that happened to an object, such as "Scheduled", "Pulled" or "FailedScheduling". Components like the scheduler and the kubelet write them.' },
        { term: 'Container state', meaning: 'Each container is Waiting, Running or Terminated. Waiting and Terminated come with a reason, such as `ImagePullBackOff` or `OOMKilled`.' },
        { term: 'Ephemeral container', meaning: 'A temporary container added to a running Pod for troubleshooting. It’s never restarted and has no ports or probes.' },
        { term: 'Port forwarding', meaning: 'A tunnel from a port on your laptop to a port on a Pod, through the API server and the kubelet.' },
        { term: 'Observability', meaning: 'Being able to understand a system from what it outputs: logs, metrics and traces.' },
      ],
    },
    { kind: 'heading', text: 'Where does it hurt? The first three commands' },
    {
      kind: 'text',
      text: '`kubectl get pods` gives the overview. Read the STATUS column carefully. It’s a display field, not the Pod phase. When a container is stuck, it shows the container’s reason instead, such as `CrashLoopBackOff`. RESTARTS counts container restarts, and `-o wide` adds the node and Pod IP.\n\n`kubectl describe pod <name>` gives the detail: each container’s state, last state, exit code and restart count, then the Pod’s recent **events** at the bottom. Most problems explain themselves in those last ten lines.\n\n`kubectl events --for pod/<name>` lists the same events on their own, and `--watch` keeps the list open as new ones arrive.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'One of the three notes-api Pods has restarted twice. describe shows how the last container ended. (Output trimmed.)',
      code: `$ kubectl get pods -n notes
NAME                        READY   STATUS    RESTARTS      AGE
notes-api-7c9d8f6b5-2xkqp   1/1     Running   0             41m
notes-api-7c9d8f6b5-9hm4t   1/1     Running   0             41m
notes-api-7c9d8f6b5-tz7lw   1/1     Running   2 (5m ago)    41m

$ kubectl describe pod ${POD} -n notes
Name:         ${POD}
Namespace:    notes
Node:         node-2/10.0.1.12
Status:       Running
Containers:
  notes-api:
    Image:          registry.example.com/acme/notes-api:1.4.2
    State:          Running
      Started:      Mon, 30 Nov 2026 10:41:07 +0000
    Last State:     Terminated
      Reason:       Error
      Exit Code:    1
    Ready:          True
    Restart Count:  2
Events:
  Type     Reason   Age                From     Message
  ----     ------   ----               ----     -------
  Normal   Pulled   5m (x3 over 41m)   kubelet  Container image "registry.example.com/acme/notes-api:1.4.2" already present on machine and can be accessed by the pod
  Normal   Started  5m (x3 over 41m)   kubelet  Container started`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The third Pod is Running and Ready now, but RESTARTS says 2, the last one 5 minutes ago: that’s Ravi’s bad moment. `describe` adds two clues. The previous container ended with `Exit Code: 1`, so the app exited with an error. (A memory kill would show `OOMKilled` and exit code 137.) And the events only say the container started three times. They don’t say why it stopped. For that, Dev needs the app’s own words.',
    },
    { kind: 'heading', text: 'Where each command gets its answer' },
    {
      kind: 'text',
      text: 'Not every command reads the same place. Some answers are stored objects in etcd. Logs, shells and port forwards come live from the node where the Pod runs. Usage numbers come from an add-on. Knowing the path explains the failures too: why logs disappear with a deleted Pod, or why `kubectl top` says "Metrics API not available". Let’s follow Dev through the rest of the investigation.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Where kubectl gets each answer',
        width: 800,
        height: 420,
        nodes: [laptop, apiServer, store, metricsServer, kubelet, podBox, logFiles, debugger_],
        edges: [
          { id: 'd-a', from: 'dev', to: 'api' },
          { id: 'a-e', from: 'api', to: 'etcd' },
          { id: 'a-k', from: 'api', to: 'kubelet' },
          { id: 'a-m', from: 'api', to: 'metrics' },
          { id: 'm-k', from: 'metrics', to: 'kubelet', dashed: true },
          { id: 'k-p', from: 'kubelet', to: 'pod' },
          { id: 'k-l', from: 'kubelet', to: 'logs' },
          { id: 'k-dbg', from: 'kubelet', to: 'debugger', hidden: true },
        ],
        groups: [{ id: 'node2', label: 'node-2', x: 455, y: 30, w: 340, h: 375 }],
        steps: [
          {
            title: 'get and describe read stored objects',
            caption: 'Both commands read the Pod object. The kubelet keeps the Pod’s status up to date in the API, so the restart count and last state are already stored. No node is contacted.',
            focus: ['dev', 'api', 'etcd'],
            activeEdges: ['d-a', 'a-e'],
            packets: [
              { path: ['dev', 'api', 'etcd'], label: 'GET pod' },
              { path: ['etcd', 'api', 'dev'], label: 'Pod + status', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Stored container status', content: 'status:\n  containerStatuses:\n  - name: notes-api\n    restartCount: 2\n    lastState:\n      terminated:\n        exitCode: 1\n        reason: Error\n    state:\n      running:\n        startedAt: "2026-11-30T10:41:07Z"', language: 'yaml' }],
          },
          {
            title: 'Events are objects too',
            caption: '`describe` also lists the Events about this Pod. They’re separate objects, written by the scheduler, the kubelet and controllers, and deleted after one hour by default.',
            focus: ['dev', 'api', 'etcd'],
            activeEdges: ['d-a', 'a-e'],
            packets: [
              { path: ['dev', 'api', 'etcd'], label: 'GET events' },
              { path: ['etcd', 'api', 'dev'], label: 'events', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: `kubectl events --for pod/…`, content: `$ kubectl events --for pod/${POD}\nLAST SEEN   TYPE     REASON    OBJECT        MESSAGE\n5m          Normal   Pulled    Pod/…-tz7lw   Container image …\n5m          Normal   Created   Pod/…-tz7lw   Container created\n5m          Normal   Started   Pod/…-tz7lw   Container started`, language: 'text' }],
          },
          {
            title: 'logs: the API server calls the kubelet',
            caption: 'Logs aren’t stored in etcd. The API server connects to the kubelet on node-2, the node named in the Pod’s `spec.nodeName`, and asks it for the container’s output.',
            focus: ['dev', 'api', 'kubelet'],
            activeEdges: ['d-a', 'a-k'],
            packets: [{ path: ['dev', 'api', 'kubelet'], label: 'GET …/log' }],
            inspect: [{ label: 'Request', content: `$ kubectl logs ${POD}\n\nGET /api/v1/namespaces/notes/pods/\n    ${POD}/log HTTP/1.1` }],
          },
          {
            title: 'The kubelet reads the log file',
            caption: 'The container runtime has been writing stdout and stderr to a file on the node. The kubelet reads it and streams it back. This is the new container, so its log starts at the restart, and everything in it looks fine.',
            focus: ['kubelet', 'logs', 'api', 'dev'],
            activeEdges: ['k-l', 'a-k', 'd-a'],
            packets: [{ path: ['logs', 'kubelet', 'api', 'dev'], label: 'log lines', tone: 'response' }],
            inspect: [{ label: 'kubectl logs', content: '{"level":"info","msg":"listening on :3000","version":"1.4.2"}\n{"level":"info","msg":"GET /notes 200","ms":14}\n{"level":"info","msg":"POST /notes 201","ms":31}' }],
          },
          {
            title: '--previous: the container that crashed',
            caption: 'The kubelet keeps the log of one terminated container per container, and `--previous` asks for it. Here is the answer: a Redis connection dropped and the app exited. Once the Pod is deleted or evicted, both logs are gone.',
            focus: ['dev', 'api', 'kubelet', 'logs'],
            activeEdges: ['d-a', 'a-k', 'k-l'],
            nodeState: { logs: { tone: 'warn', badge: 'previous' } },
            packets: [
              { path: ['dev', 'api', 'kubelet'], label: 'previous=true' },
              { path: ['logs', 'kubelet', 'api', 'dev'], label: 'log lines', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'kubectl logs --previous', content: `$ kubectl logs ${POD} --previous\n{"level":"info","msg":"listening on :3000"}\n{"level":"error","msg":"unhandled error",\n "err":"Redis connection lost: ECONNRESET"}` }],
          },
          {
            title: 'exec runs a command inside the container',
            caption: 'Is the app pointed at the right Redis? The kubelet asks the container runtime to start a new process inside the running container, with the same filesystem and network. Input and output stream through the API server.',
            focus: ['dev', 'api', 'kubelet', 'pod'],
            activeEdges: ['d-a', 'a-k', 'k-p'],
            packets: [
              { path: ['dev', 'api', 'kubelet', 'pod'], label: 'exec printenv' },
              { path: ['pod', 'kubelet', 'api', 'dev'], label: 'output', tone: 'response', delay: 3 },
            ],
            inspect: [{ label: 'kubectl exec', content: `$ kubectl exec ${POD} -- printenv REDIS_URL\nredis://notes-redis:6379` }],
          },
          {
            title: 'port-forward opens a tunnel',
            caption: 'Dev wants to talk to this one Pod, without the Service in the way. `port-forward` listens on the laptop and tunnels each connection through the API server and kubelet to port 3000 in the Pod.',
            focus: ['dev', 'api', 'kubelet', 'pod'],
            activeEdges: ['d-a', 'a-k', 'k-p'],
            nodeState: { pod: { tone: 'ok', badge: ':3000' } },
            packets: [
              { path: ['dev', 'api', 'kubelet', 'pod'], label: 'GET /healthz' },
              { path: ['pod', 'kubelet', 'api', 'dev'], label: '200 OK', tone: 'response', delay: 3 },
            ],
            inspect: [{ label: 'Two terminals', content: `$ kubectl port-forward pod/${POD} 8080:3000\nForwarding from 127.0.0.1:8080 -> 3000\nForwarding from [::1]:8080 -> 3000\nHandling connection for 8080\n\n$ curl -s localhost:8080/healthz\n{"status":"ok"}` }],
          },
          {
            title: 'debug adds an ephemeral container',
            caption: 'The notes-api image has almost no tools for looking around. `kubectl debug` adds an ephemeral busybox container to the running Pod, through its `ephemeralcontainers` subresource. With `--target`, it sees the app’s processes.',
            show: ['debugger', 'k-dbg'],
            focus: ['dev', 'api', 'kubelet', 'debugger', 'pod'],
            activeEdges: ['d-a', 'a-k', 'k-dbg'],
            nodeState: { debugger: { tone: 'ok', badge: 'running' } },
            packets: [
              { path: ['dev', 'api', 'kubelet', 'debugger'], label: 'add container' },
              { path: ['debugger', 'kubelet', 'api', 'dev'], label: 'shell: ps', tone: 'response', delay: 3 },
            ],
            inspect: [{ label: 'kubectl debug (trimmed)', content: `$ kubectl debug -it ${POD} \\\n    --image=busybox:1.37 --target=notes-api \\\n    --profile=restricted --custom=nonroot.yaml\nTargeting container "notes-api". If you don't see\nprocesses from this container it may be because the\ncontainer runtime doesn't support this feature.\nDefaulting debug container name to debugger-k8m2x.\n/ $ ps\nPID   USER     TIME  COMMAND\n    1 1000      0:03 node dist/server.js\n   27 1000      0:00 sh` }],
          },
          {
            title: 'top asks metrics-server',
            caption: 'Last, the temperature check. metrics-server regularly collects CPU and memory usage from every kubelet, and `kubectl top` reads its latest numbers through the API server. Without the add-on installed, the command fails. Every answer came from one of three places: stored objects, the node, or an add-on.',
            focus: ['dev', 'api', 'metrics', 'kubelet'],
            activeEdges: ['d-a', 'a-m', 'm-k'],
            packets: [
              { path: ['kubelet', 'metrics'], label: 'usage', tone: 'data' },
              { path: ['dev', 'api', 'metrics'], label: 'GET metrics', delay: 1 },
              { path: ['metrics', 'api', 'dev'], label: 'PodMetrics', tone: 'response', delay: 3 },
            ],
            inspect: [{ label: 'kubectl top', content: '$ kubectl top pods -n notes\nNAME                        CPU(cores)   MEMORY(bytes)\nnotes-api-7c9d8f6b5-2xkqp   14m          92Mi\nnotes-api-7c9d8f6b5-9hm4t   12m          90Mi\nnotes-api-7c9d8f6b5-tz7lw   15m          88Mi' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Dev’s diagnosis: the app has the right Redis address and is healthy now, but it crashed when a Redis connection dropped. The fix belongs in the code, which should reconnect instead of exiting. Kubernetes did its part: the kubelet restarted the container, and the Service kept sending traffic to the two healthy Pods meanwhile.\n\n**Stored objects tell you what Kubernetes saw. The node tells you what the app said.**',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'nonroot.yaml, the custom profile used above. The notes namespace enforces the restricted Pod Security level, so the debug container must too. `--profile=restricted` sets `runAsNonRoot`, and busybox runs as root unless told otherwise.',
      code: `securityContext:
  runAsUser: 1000`,
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Debugging needs permissions too',
      text: 'Adding an ephemeral container is an update on the `pods/ephemeralcontainers` subresource. It isn’t part of the built-in `edit` and `admin` roles, so someone has to grant it, as in [Namespaces and RBAC](lesson:namespaces-and-rbac). When a Pod has crashed and can’t be attached to, `kubectl debug <pod> --copy-to=<new-name>` creates a copy of the Pod instead, where you can change the command or image.',
    },
    { kind: 'heading', text: 'From symptom to cause' },
    {
      kind: 'text',
      text: 'Ravi’s problem was a gentle one: the Pod had already recovered. Most incidents are louder, and they come in four shapes. The STATUS column tells you which one you’re in, and each shape has one command that usually explains it. The four rows below come from four separate incidents.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A debugging flow for Pods that are not working',
        width: 800,
        height: 430,
        nodes: [
          start,
          symptom('pending', 'Pending', 'not on a node', 60, '**Pending**: the Pod object exists, but the scheduler hasn’t placed it on a node, or the node hasn’t started it yet.'),
          symptom('pull', 'ImagePullBackOff', 'cannot pull', 160, 'The kubelet can’t pull the image. `ErrImagePull` is the first failure; `ImagePullBackOff` means it’s waiting before the next try, up to 5 minutes between attempts.'),
          symptom('crash', 'CrashLoopBackOff', 'keeps exiting', 260, 'The container starts and exits again and again. The kubelet waits longer before each restart: 10 s, 20 s, 40 s and so on, up to 5 minutes.'),
          symptom('unreach', 'Running', 'but unreachable', 360, 'The Pod looks healthy, but requests through its Service fail. The problem is usually between the Service and the Pods.'),
          evidence('ev-sched', 'FailedScheduling', 'in the events', 60, 'The scheduler writes a `FailedScheduling` event that counts the nodes and says why each group of them didn’t fit.'),
          evidence('ev-pull', 'Pull error', 'in the events', 160, 'The kubelet’s `Failed` events contain the registry’s answer: not found, or unauthorized.'),
          evidence('ev-logs', 'logs --previous', 'the last crash', 260, 'The output of the container that just died, kept by the kubelet until the next one ends.'),
          evidence('ev-ep', 'No endpoints', 'selector mismatch', 360, 'The Service’s EndpointSlice lists no Pod addresses, because the Service’s selector matches no Pod labels.'),
        ],
        edges: [
          { id: 's-p', from: 'start', to: 'pending' },
          { id: 's-i', from: 'start', to: 'pull' },
          { id: 's-c', from: 'start', to: 'crash' },
          { id: 's-u', from: 'start', to: 'unreach' },
          { id: 'p-e', from: 'pending', to: 'ev-sched', hidden: true },
          { id: 'i-e', from: 'pull', to: 'ev-pull', hidden: true },
          { id: 'c-e', from: 'crash', to: 'ev-logs', hidden: true },
          { id: 'u-e', from: 'unreach', to: 'ev-ep', hidden: true },
        ],
        steps: [
          {
            title: 'Start with STATUS',
            caption: 'Run `kubectl get pods` and read STATUS and READY: where does it hurt? They point to one of four branches. Each row here is one Pod from a different incident.',
            focus: ['start'],
            inspect: [{ label: 'get pods (columns trimmed)', content: podsTable, language: 'text' }],
          },
          {
            title: 'Pending: not placed yet',
            caption: 'A Pending Pod with no node was never scheduled. Nothing ran, so there are no logs to read. The scheduler’s reasons are in the events.',
            focus: ['start', 'pending'],
            activeEdges: ['s-p'],
            nodeState: { pending: { tone: 'warn', badge: 'NODE <none>' } },
            inspect: [{ label: 'get pod -o wide (trimmed)', content: 'NAME                        STATUS    NODE\nnotes-api-6f8b7c9d4-hk2lm   Pending   <none>', language: 'text' }],
          },
          {
            title: 'The scheduler explains',
            caption: 'None of the 3 nodes has 4 free CPUs, and evicting lower-priority Pods wouldn’t help. Someone typed `cpu: 4` instead of `cpu: 400m`. Other common reasons: a nodeSelector or taint no node matches, or a volume claim that isn’t bound.',
            show: ['ev-sched', 'p-e'],
            focus: ['pending', 'ev-sched'],
            activeEdges: ['p-e'],
            nodeState: { 'ev-sched': { tone: 'error', badge: 'Insufficient cpu' } },
            inspect: [{ label: 'describe (trimmed, wrapped)', content: '$ kubectl describe pod notes-api-6f8b7c9d4-hk2lm\nNode:         <none>\nStatus:       Pending\n    Requests:\n      cpu:     4\n      memory:  256Mi\nEvents:\n  Warning  FailedScheduling  default-scheduler\n    0/3 nodes are available: 3 Insufficient cpu.\n    preemption: 0/3 nodes are available: 3 No\n    preemption victims found for incoming pod.', language: 'text' }],
          },
          {
            title: 'ImagePullBackOff: the image never arrived',
            caption: 'The Pod is on a node, but the kubelet can’t pull its image. The container waits, and the kubelet retries with growing delays.',
            focus: ['start', 'pull'],
            activeEdges: ['s-i'],
            nodeState: { pull: { tone: 'warn', badge: 'Waiting' } },
            inspect: [{ label: 'describe (trimmed)', content: 'Containers:\n  notes-api:\n    Image:          registry.example.com/acme/notes-api:1.4.3\n    State:          Waiting\n      Reason:       ImagePullBackOff', language: 'text' }],
          },
          {
            title: 'The registry’s answer is in the events',
            caption: '"not found" means the name or tag is wrong: there is no `1.4.3`, the release is `1.4.2`. If the message mentions 401 or 403 instead, the node lacks registry credentials, usually a missing `imagePullSecrets`.',
            show: ['ev-pull', 'i-e'],
            focus: ['pull', 'ev-pull'],
            activeEdges: ['i-e'],
            nodeState: { 'ev-pull': { tone: 'error', badge: 'not found' } },
            inspect: [{ label: 'Events (trimmed, wrapped)', content: 'Reason   Message\nPulling  Pulling image "registry.example.com/acme/\n         notes-api:1.4.3"\nFailed   Failed to pull image "registry.example.com/\n         acme/notes-api:1.4.3": rpc error: code =\n         NotFound desc = …: not found\nFailed   Error: ErrImagePull\nBackOff  Back-off pulling image "registry.example.com/\n         acme/notes-api:1.4.3"\nFailed   Error: ImagePullBackOff', language: 'text' }],
          },
          {
            title: 'CrashLoopBackOff: it starts, then dies',
            caption: 'The image pulled and the container started, then exited with code 1. The kubelet restarted it four times and is now waiting before the fifth try. Exit code 137 with reason `OOMKilled` would point to the memory limit instead.',
            focus: ['start', 'crash'],
            activeEdges: ['s-c'],
            nodeState: { crash: { tone: 'warn', badge: '4 restarts' } },
            inspect: [{ label: 'describe (trimmed)', content: '    State:          Waiting\n      Reason:       CrashLoopBackOff\n    Last State:     Terminated\n      Reason:       Error\n      Exit Code:    1\n    Restart Count:  4\nEvents:\n  Warning  BackOff  kubelet  Back-off restarting failed\n           container notes-api in pod …', language: 'text' }],
          },
          {
            title: 'The crashed container’s output',
            caption: 'Plain `kubectl logs` may show nothing, because the current container is waiting to start. `--previous` shows the one that died. Version 1.5.0 needs a new variable, `NOTES_EXPORT_BUCKET`, and the Deployment doesn’t set it.',
            show: ['ev-logs', 'c-e'],
            focus: ['crash', 'ev-logs'],
            activeEdges: ['c-e'],
            nodeState: { 'ev-logs': { tone: 'error', badge: 'config error' } },
            inspect: [{ label: 'kubectl logs --previous', content: '$ kubectl logs notes-api-7c9d8f6b5-tz7lw --previous\n{"level":"info","msg":"notes-api 1.5.0 starting"}\n{"level":"error","msg":"config: NOTES_EXPORT_BUCKET is not set"}' }],
          },
          {
            title: 'Running, but unreachable',
            caption: 'The Pods are Running and ready, yet requests to the `notes-api` Service fail. First check whether the Service found any Pods. Its EndpointSlice is empty.',
            focus: ['start', 'unreach'],
            activeEdges: ['s-u'],
            nodeState: { unreach: { tone: 'warn', badge: '0 endpoints' } },
            inspect: [{ label: 'EndpointSlices for the Service', content: '$ kubectl get endpointslices \\\n    -l kubernetes.io/service-name=notes-api\nNAME              ADDRESSTYPE   PORTS     ENDPOINTS   AGE\nnotes-api-8xk2p   IPv4          <unset>   <unset>     6m' }],
          },
          {
            title: 'Selector and labels disagree',
            caption: 'The Service selects `app: notes-api`, but the Pods are labeled `app: notes`. Fix one side and endpoints appear. A port-forward straight to a Pod proves the app itself works. If READY were 0/1, the readiness probe would be the suspect.',
            show: ['ev-ep', 'u-e'],
            focus: ['unreach', 'ev-ep'],
            activeEdges: ['u-e'],
            nodeState: { 'ev-ep': { tone: 'error', badge: 'mismatch' } },
            inspect: [
              { label: 'Selector vs labels (trimmed)', content: "$ kubectl get service notes-api -o jsonpath='{.spec.selector}'\n{\"app\":\"notes-api\"}\n$ kubectl get pods --show-labels\nNAME                        READY   LABELS\nnotes-api-7c9d8f6b5-2xkqp   1/1     app=notes,pod-template-…" },
              { label: 'Bypass the Service', content: '$ kubectl port-forward pod/notes-api-7c9d8f6b5-2xkqp \\\n    8080:3000\nForwarding from 127.0.0.1:8080 -> 3000\n$ curl -s localhost:8080/healthz\n{"status":"ok"}' },
            ],
          },
          {
            title: 'The same order every time',
            caption: 'STATUS picks the branch. Events explain anything that happened before the container ran. Logs explain what happened after. Endpoints and port-forward split a network problem in two.',
            focus: ['start', 'pending', 'pull', 'crash', 'unreach', 'ev-sched', 'ev-pull', 'ev-logs', 'ev-ep'],
            activeEdges: ['s-p', 's-i', 's-c', 's-u', 'p-e', 'i-e', 'c-e', 'u-e'],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'What the common states mean and where to look first.',
      columns: ['What you see', 'What it means', 'Look at', 'Usual causes'],
      rows: [
        ['`Pending`, no node', 'Not scheduled', '`describe`: `FailedScheduling` event', 'Requests too large, no node matches a selector or taint, volume claim not bound'],
        ['`ErrImagePull`, `ImagePullBackOff`', 'Image can’t be pulled', '`describe`: `Failed` events', 'Wrong name or tag, missing registry credentials'],
        ['`CreateContainerConfigError`', 'Config the container needs is missing', '`describe`: events', 'A referenced Secret, ConfigMap or key doesn’t exist'],
        ['`CrashLoopBackOff`', 'Container keeps exiting; restarts are delayed', '`logs --previous`, Last State in `describe`', 'App error, bad config, failing liveness probe'],
        ['`OOMKilled`, exit code 137', 'Killed for going over its memory limit', 'Last State in `describe`, `kubectl top`', 'Limit too low, memory leak'],
        ['`Running`, READY `0/1`', 'Readiness probe failing; no traffic', '`describe`: `Unhealthy` events', 'App not ready, wrong probe path or port'],
        ['`Running`, Service fails', 'Service has no or wrong endpoints', '`get endpointslices`, selector vs labels', 'Label mismatch, wrong `targetPort`'],
      ],
    },
    {
      kind: 'think',
      question: 'A Pod is in CrashLoopBackOff. Dev runs `kubectl logs` on it and sees nothing at all. Is the app crashing silently?',
      answer: 'Probably not. In CrashLoopBackOff the current container is usually waiting for its next start, or has just started and printed nothing yet. The output of the container that crashed belongs to the previous instance, so `kubectl logs <pod> --previous` shows it. The kubelet keeps exactly one terminated container’s log, so read it before the next crash replaces it.',
    },
    {
      kind: 'text',
      text: '**Events explain everything before the container runs. Logs explain everything after.**',
    },
    { kind: 'heading', text: 'Logs, quickly' },
    {
      kind: 'text',
      text: 'You’ll spend more time in logs than anywhere else, so a few flags are worth knowing by heart.',
    },
    {
      kind: 'code',
      language: 'bash',
      code: `# Follow the logs live
kubectl logs -f notes-api-7c9d8f6b5-tz7lw
# Only the last 15 minutes, or the last 100 lines
kubectl logs --since=15m notes-api-7c9d8f6b5-tz7lw
kubectl logs --tail=100 notes-api-7c9d8f6b5-tz7lw
# One Pod of a Deployment, picked by kubectl
kubectl logs deployment/notes-api
# Every Pod with a label (10 lines each unless you set --tail)
kubectl logs -l app=notes-api
# A specific container in a multi-container Pod
kubectl logs notes-api-7c9d8f6b5-tz7lw -c notes-api`,
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'kubectl only sees recent history',
      text: 'Events are deleted after one hour by default. Container logs live on the node, are rotated by size, and disappear when the Pod is deleted or evicted. If something broke at 3 a.m., kubectl will often have nothing left to show. For that you need the tools below.',
    },
    { kind: 'heading', text: 'Beyond kubectl: logs, metrics and traces' },
    {
      kind: 'text',
      text: 'kubectl shows the patient as they are right now. To answer "what happened last night?" or "is it slower than last week?", you need the file of old reports. Teams send data out of the cluster into systems built to store and search it. These are the three signals from [Observability](lesson:system-design/observability).',
    },
    {
      kind: 'list',
      items: [
        '**Logs.** A logging agent runs on every node as a DaemonSet, reads the container log files and ships them to a central store. Apps help by writing structured, one-line JSON to stdout.',
        '**Metrics.** Kubernetes components expose metrics in the Prometheus text format at `/metrics`. **Prometheus** scrapes these and your apps’ metrics, stores them as time series and evaluates alert rules. **Grafana** draws dashboards from them.',
        '**Traces.** A trace follows one request across services, with the time spent in each. **OpenTelemetry** is the vendor-neutral standard and SDK for producing traces, as well as metrics and logs.',
      ],
    },
    { kind: 'heading', text: 'The same questions, every time' },
    {
      kind: 'text',
      text: 'Here’s the whole routine in order. Like the doctor’s questions, it works best when you don’t skip ahead.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '`kubectl get pods`: read STATUS, READY and RESTARTS.',
        '`kubectl describe pod`: read the container states and the events.',
        '`kubectl logs`, then `kubectl logs --previous` if it restarted.',
        'For traffic problems: `kubectl get endpointslices`, then `kubectl port-forward` to one Pod.',
        'For a closer look: `kubectl exec`, or `kubectl debug` when the image has no tools.',
        'For resources: `kubectl top`, then your metrics dashboards for history.',
      ],
    },
  ],
  takeaways: [
    'Start with `kubectl get pods` and read STATUS: it usually names a container reason, such as `ImagePullBackOff` or `CrashLoopBackOff`, rather than the Pod phase.',
    '`kubectl describe` shows container states, exit codes and the Pod’s events. Events explain everything before the container runs: scheduling, image pulls, missing config.',
    'Logs come live from the kubelet on the Pod’s node. `--previous` shows the last crashed container; logs vanish when the Pod is deleted.',
    'For "Running but unreachable", check the Service’s EndpointSlices and its selector, then port-forward to one Pod to separate app problems from network problems.',
    '`kubectl debug` adds an ephemeral container with tools to a running Pod; `kubectl top` needs metrics-server. For history, ship logs, metrics and traces out of the cluster.',
  ],
  explainIt:
    'When a Pod misbehaves I start with kubectl get pods and read the STATUS column. Pending means not scheduled, so I describe the Pod and read the FailedScheduling event. ImagePullBackOff means the kubelet couldn’t pull the image, and the events show whether the tag is wrong or credentials are missing. CrashLoopBackOff means the container keeps exiting, so I read kubectl logs with --previous to see the crashed instance. If Pods run but the Service fails, I check its EndpointSlices and selector, then port-forward to a Pod to prove the app works. Events and logs are short-lived, so for history we ship logs, Prometheus metrics and OpenTelemetry traces to central systems.',
  references: [
    {
      title: 'Debug Pods',
      url: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/',
      source: 'Kubernetes documentation',
      note: 'The official triage guide for Pending, Waiting and crashing Pods, and Services with missing endpoints.',
    },
    {
      title: 'Debug Running Pods',
      url: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/',
      source: 'Kubernetes documentation',
      note: 'describe, logs, exec, ephemeral containers, debugging copies of Pods and debug profiles, with real output.',
    },
    {
      title: 'Debug Services',
      url: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/',
      source: 'Kubernetes documentation',
      note: 'A step-by-step check of DNS, EndpointSlices, Pods and kube-proxy when a Service does not work.',
    },
    {
      title: 'Ephemeral Containers',
      url: 'https://kubernetes.io/docs/concepts/workloads/pods/ephemeral-containers/',
      source: 'Kubernetes documentation',
      note: 'What ephemeral containers are, their limits, and why they suit distroless images.',
    },
    {
      title: 'Logging Architecture',
      url: 'https://kubernetes.io/docs/concepts/cluster-administration/logging/',
      source: 'Kubernetes documentation',
      note: 'Where container logs live, how the kubelet rotates them, and patterns for cluster-level logging.',
    },
  ],
});
