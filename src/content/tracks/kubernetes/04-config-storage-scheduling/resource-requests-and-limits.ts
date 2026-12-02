import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram A: the scheduler fits Pods by requests ---------- */

const aPod: DiagramNode = {
  id: 'pod',
  label: 'New Pod',
  sublabel: '250m CPU, 256Mi',
  kind: 'container',
  x: 100,
  y: 200,
  w: 150,
  info: 'A new `notes-api` Pod created by the Deployment. It has no node yet, only its requests: a quarter of a CPU and 256 MiB of memory.',
};

const aSched: DiagramNode = {
  id: 'sched',
  label: 'Scheduler',
  sublabel: 'kube-scheduler',
  kind: 'service',
  x: 340,
  y: 200,
  w: 150,
  info: 'Picks a node for each new Pod. For CPU and memory, it compares the Pod’s requests with what each node has left: its allocatable amount minus the requests of the Pods already there.',
};

const aNode = (id: string, y: number): DiagramNode => ({
  id,
  label: id,
  sublabel: '4 vCPU, 16 GiB',
  kind: 'server',
  x: 630,
  y,
  w: 170,
  info: `${id}: a worker machine with 4 virtual CPUs and 16 GiB of memory. After room is set aside for the operating system, the kubelet and eviction, 3920m CPU and about 14.3 GiB are allocatable to Pods.`,
});

/* ---------- Diagram B: limits enforced on the node ---------- */

const bKubelet: DiagramNode = {
  id: 'kubelet',
  label: 'kubelet',
  sublabel: 'node agent',
  kind: 'service',
  x: 100,
  y: 90,
  info: 'Starts containers through the container runtime and passes along each container’s requests and limits. It also restarts containers that exit, as the Pod’s `restartPolicy` says.',
};

const bRuntime: DiagramNode = {
  id: 'runtime',
  label: 'containerd',
  sublabel: 'container runtime',
  kind: 'worker',
  x: 350,
  y: 90,
  w: 160,
  info: 'The container runtime. It turns the requests and limits into cgroup settings for the container, then starts the process.',
};

const bKernel: DiagramNode = {
  id: 'kernel',
  label: 'Linux kernel',
  sublabel: 'cgroup v2',
  kind: 'generic',
  x: 630,
  y: 90,
  w: 160,
  info: 'Enforces the limits. A **cgroup** (control group) is a kernel feature that limits the CPU and memory a group of processes can use (see [Namespaces and Cgroups](lesson:docker/namespaces-and-cgroups)).',
};

const bCtr: DiagramNode = {
  id: 'ctr',
  label: 'notes-api',
  sublabel: 'container',
  kind: 'container',
  x: 630,
  y: 280,
  w: 170,
  info: 'The `notes-api` container, with requests of 250m CPU and 256Mi memory, and limits of 500m CPU and 512Mi memory.',
};

/* ---------- Diagram C: eviction under memory pressure ---------- */

const cKubelet: DiagramNode = {
  id: 'kubelet',
  label: 'kubelet',
  sublabel: 'eviction manager',
  kind: 'service',
  x: 170,
  y: 200,
  w: 170,
  info: 'The kubelet checks the node’s free memory every 10 seconds by default. When it falls below a threshold, it evicts Pods to protect the node itself.',
};

const cReindex: DiagramNode = {
  id: 'reindex',
  label: 'reindex',
  sublabel: 'BestEffort',
  kind: 'worker',
  x: 570,
  y: 80,
  w: 170,
  info: 'The Pod of the nightly search reindex Job. Nobody set any requests or limits for it, so it’s BestEffort. Right now it uses about 3 GiB.',
};

const cApi: DiagramNode = {
  id: 'api',
  label: 'notes-api',
  sublabel: 'Burstable',
  kind: 'container',
  x: 570,
  y: 200,
  w: 170,
  info: 'A `notes-api` Pod with a 256Mi memory request and a 512Mi limit, so it’s Burstable. It currently uses 400Mi, more than its request.',
};

const cPg: DiagramNode = {
  id: 'pg',
  label: 'postgres-0',
  sublabel: 'Guaranteed',
  kind: 'database',
  x: 570,
  y: 320,
  w: 170,
  info: 'The Postgres Pod, with requests equal to limits (1 CPU, 4Gi) for its only container, so it’s Guaranteed. It uses 3.2 GiB, less than its request.',
};

const POD = 'notes-api-7d9c5b6f4-x2kqp';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 2:05 a.m., and Ravi is finishing a report before a morning deadline. He saves a note in the Acme app, and the spinner turns for eight seconds. On the server side, Acme’s nightly search reindex Job has just started on node-2, next to two `notes-api` Pods. It grabs memory as fast as it can. Soon the node is nearly out of memory, and Pods start getting thrown off it.\n\nTwo things went wrong. The scheduler had no idea how much CPU or memory these Pods need, so it couldn’t place them sensibly. And nothing stopped one Pod from taking what the others needed. **Requests** fix the first problem. **Limits** fix the second.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A table for four, and two extra chairs',
      text: 'You book a table for four at a busy restaurant on a Saturday night. The restaurant keeps four seats for you, and once every seat is promised it stops taking bookings, even if half the guests haven’t arrived yet. On the night, six of you turn up. If chairs are free, the manager lets you squeeze in two more. But never a seventh: six is the most that table ever gets.\n\nA **request** is the booking: what Kubernetes keeps aside for a container. A **limit** is the most chairs you’ll ever get: a hard cap enforced on the node.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Request', meaning: 'The amount of CPU or memory a container asks to have reserved. The scheduler only places a Pod on a node with that much room left.' },
        { term: 'Limit', meaning: 'The most CPU or memory a container may use. The Linux kernel enforces it on the node.' },
        { term: 'Millicore', meaning: 'One thousandth of a CPU, written `m`. `250m` is a quarter of a CPU, and `1000m` equals `1`.' },
        { term: 'Allocatable', meaning: 'The part of a node’s CPU and memory that Pods may use: its capacity minus what is set aside for the system and for eviction.' },
        { term: 'QoS class', meaning: 'Quality of Service class. Kubernetes labels each Pod Guaranteed, Burstable or BestEffort based on its requests and limits. It mostly matters when a node runs out of memory.' },
      ],
    },
    { kind: 'heading', text: 'Requests and limits in a manifest' },
    {
      kind: 'text',
      text: 'Requests and limits are set per container, under `resources`. Here’s the container section of the `notes-api` Deployment.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'Part of the notes-api Pod template: a quarter CPU and 256 MiB reserved, at most half a CPU and 512 MiB.',
      code: `containers:
  - name: notes-api
    image: registry.example.com/acme/notes-api:1.4.2
    resources:
      requests:
        cpu: 250m
        memory: 256Mi
      limits:
        cpu: 500m
        memory: 512Mi`,
    },
    {
      kind: 'text',
      text: 'Read it as a booking: keep a quarter of a CPU and 256 MiB for this container, and never let it use more than half a CPU and 512 MiB. The gap between the two numbers is the extra chairs: room to grow into when the node has some to spare. A few rules about the units:',
    },
    {
      kind: 'list',
      items: [
        '**CPU** is measured in CPU units. One unit is one physical core or one virtual core, depending on the machine. `0.5` and `500m` mean the same. The smallest step is `1m`.',
        '**Memory** is measured in bytes. `Mi` and `Gi` are powers of two (1 Mi = 1,048,576 bytes). `M` and `G` are powers of ten. Watch the case: `400m` of memory means 0.4 bytes, not 400 mebibytes.',
        'If you set a limit but no request, Kubernetes uses the limit as the request too.',
        'A Pod’s total request is roughly the sum of its containers’ requests. Init containers are counted differently, because they run before the others.',
      ],
    },
    {
      kind: 'table',
      caption: 'The restaurant and the cluster, part by part.',
      columns: ['At the restaurant', 'In Kubernetes'],
      rows: [
        ['Booking a table for four', 'A request: CPU and memory kept aside for a container'],
        ['No more bookings once every seat is promised', 'The scheduler skips a node once requests fill its allocatable room'],
        ['A booked table that sits half empty still counts', 'The scheduler counts requests, not real usage'],
        ['Two extra chairs, if they’re free', 'Using more than the request, up to the limit'],
        ['Never a seventh chair', 'The limit, enforced by the Linux kernel'],
        ['On a packed night, groups past their booking are asked to leave first', 'Eviction: Pods using more than their request go first'],
      ],
    },
    {
      kind: 'text',
      text: '**The request is what you’re promised. The limit is the most you’ll ever get.**',
    },
    { kind: 'heading', text: 'Requests decide where a Pod fits' },
    {
      kind: 'text',
      text: 'A node can’t give all of its memory to Pods. The operating system, the kubelet and the container runtime need some too, and the kubelet keeps a small buffer for eviction. What’s left is the node’s **allocatable** amount. `kubectl describe node` shows both numbers, plus how much of it the Pods there have already requested.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'node-1, trimmed. Requests add up to 96% of allocatable CPU. Limits can add up to more than 100%.',
      code: `$ kubectl describe node node-1
...
Capacity:
  cpu:                4
  memory:             16073980Ki
  pods:               110
Allocatable:
  cpu:                3920m
  memory:             15022204Ki
  pods:               110
...
Allocated resources:
  (Total limits may be over 100 percent, i.e., overcommitted.)
  Resource           Requests      Limits
  --------           --------      ------
  cpu                3800m (96%)   5200m (132%)
  memory             9216Mi (62%)  12Gi (83%)`,
    },
    {
      kind: 'text',
      text: 'Read the last block like the restaurant’s booking register. The Pods on node-1 have requested 3800m of its 3920m allocatable CPU, so 96% of it is promised. Their limits add up to 5200m, or 132%. That’s allowed, because limits are only ceilings: not every group grabs its extra chairs at the same moment.\n\nThe scheduler never places Pods whose requests add up to more than a node’s allocatable amount. It looks only at requests, not at what Pods are using right now. Here’s how it places one new Pod.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The scheduler fits Pods by their requests',
        width: 800,
        height: 400,
        nodes: [aPod, aSched, aNode('node-1', 70), aNode('node-2', 200), aNode('node-3', 330)],
        edges: [
          { id: 'p-s', from: 'pod', to: 'sched' },
          { id: 's-n1', from: 'sched', to: 'node-1' },
          { id: 's-n2', from: 'sched', to: 'node-2' },
          { id: 's-n3', from: 'sched', to: 'node-3' },
        ],
        steps: [
          {
            title: 'A new Pod needs a node',
            caption: 'The Deployment creates a new `notes-api` Pod. It has no node yet, so the scheduler picks it up.',
            focus: ['pod', 'sched'],
            activeEdges: ['p-s'],
            packets: [{ path: ['pod', 'sched'], label: 'Pending Pod', tone: 'event' }],
            inspect: [{ label: 'The Pod’s requests', language: 'yaml', content: 'resources:\n  requests:\n    cpu: 250m\n    memory: 256Mi' }],
          },
          {
            title: 'Each node reports what Pods may use',
            caption: 'All three nodes are the same size. Each one’s allocatable amount, 3920m CPU and about 14.3 GiB, is what the scheduler works with.',
            focus: ['sched', 'node-1', 'node-2', 'node-3'],
            activeEdges: ['s-n1', 's-n2', 's-n3'],
            inspect: [{ label: 'kubectl describe node (trimmed)', content: 'Allocatable:\n  cpu:                3920m\n  memory:             15022204Ki\n  pods:               110' }],
          },
          {
            title: 'node-1 is full on paper',
            caption: 'Pods on node-1 already request 3800m CPU, leaving 120m. The new Pod needs 250m, so node-1 is filtered out. Its CPU is mostly idle right now, but that doesn’t matter: the table is booked, even if nobody is sitting at it.',
            focus: ['sched', 'node-1'],
            activeEdges: ['s-n1'],
            nodeState: { 'node-1': { tone: 'error', badge: '120m free', note: 'real CPU use: 15%' } },
          },
          {
            title: 'node-2 and node-3 fit',
            caption: 'Both have more than 250m CPU and 256Mi memory left. They pass the filter and move on to scoring.',
            focus: ['sched', 'node-2', 'node-3'],
            activeEdges: ['s-n2', 's-n3'],
            nodeState: { 'node-1': { tone: 'error', badge: '120m free' }, 'node-2': { tone: 'ok', badge: '1170m free' }, 'node-3': { tone: 'ok', badge: '2420m free' } },
            inspect: [{ label: 'What is left on each node', language: 'text', content: 'node     free CPU   free memory   fits 250m / 256Mi?\nnode-1   120m       5.3Gi         no (CPU)\nnode-2   1170m      1.2Gi         yes\nnode-3   2420m      8.3Gi         yes' }],
          },
          {
            title: 'The scheduler picks node-3',
            caption: 'By default, the resource score favors the node with the most room left, which is node-3. Other scores count too (see [Scheduling in Depth](lesson:scheduling-in-depth)). The scheduler binds the Pod to node-3.',
            focus: ['sched', 'node-3'],
            activeEdges: ['s-n3'],
            nodeState: { 'node-3': { tone: 'ok', badge: 'chosen' } },
            packets: [{ path: ['sched', 'node-3'], label: 'bind', tone: 'response' }],
          },
          {
            title: 'A Pod that fits nowhere',
            caption: 'Now a Pod requesting 3 CPUs arrives. No node has 3 CPUs unrequested, so it stays `Pending` and the scheduler records an event. It waits there until room appears, for example when a new node joins.',
            focus: ['pod', 'sched', 'node-1', 'node-2', 'node-3'],
            activeEdges: ['p-s'],
            nodeState: {
              pod: { tone: 'warn', badge: 'Pending', note: 'requests cpu: 3' },
              'node-1': { tone: 'error', badge: 'too small' },
              'node-2': { tone: 'error', badge: 'too small' },
              'node-3': { tone: 'error', badge: 'too small' },
            },
            packets: [{ path: ['pod', 'sched'], label: 'Pending Pod', tone: 'event' }],
            inspect: [{ label: 'Pod event (wrapped)', language: 'text', content: 'Warning  FailedScheduling  default-scheduler\n0/3 nodes are available: 3 Insufficient cpu.\npreemption: 0/3 nodes are available: 3 No preemption\nvictims found for incoming pod.' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'A Pod with no requests counts as zero when the scheduler checks whether it fits. The scheduler will happily pack many such Pods onto one node, and they then fight over its real CPU and memory. That’s exactly what the reindex Job did. Set requests on every container you run in production.',
    },
    {
      kind: 'text',
      text: '**The scheduler counts bookings, not the people actually at the table.**',
    },
    { kind: 'heading', text: 'Limits are enforced by the kernel' },
    {
      kind: 'text',
      text: 'Requests are about planning. Limits are about what happens on the node, second by second. The kubelet hands both numbers to the container runtime, which writes them into the container’s cgroup. From then on the Linux kernel does the policing, and it treats CPU and memory very differently.\n\nCPU time can be paused and handed back a moment later, so a container over its CPU limit is **throttled**: paused until the next time slice. Memory can’t be taken back without losing data, so a container over its memory limit is **OOM-killed**. OOM stands for out of memory.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'What happens when a container hits its limits',
        width: 800,
        height: 380,
        nodes: [bKubelet, bRuntime, bKernel, bCtr],
        groups: [{ id: 'node', label: 'node-2', x: 20, y: 30, w: 760, h: 330 }],
        edges: [
          { id: 'k-r', from: 'kubelet', to: 'runtime' },
          { id: 'r-kn', from: 'runtime', to: 'kernel' },
          { id: 'kn-c', from: 'kernel', to: 'ctr' },
          { id: 'r-c', from: 'runtime', to: 'ctr' },
        ],
        steps: [
          {
            title: 'The kubelet passes the numbers along',
            caption: 'To start the container, the kubelet sends the container runtime its requests and limits through the CRI, the interface between the kubelet and runtimes.',
            focus: ['kubelet', 'runtime'],
            activeEdges: ['k-r'],
            packets: [{ path: ['kubelet', 'runtime'], label: 'create container' }],
            inspect: [{ label: 'From the Pod spec', language: 'yaml', content: 'requests:  { cpu: 250m, memory: 256Mi }\nlimits:    { cpu: 500m, memory: 512Mi }' }],
          },
          {
            title: 'The runtime writes the cgroup settings',
            caption: 'The memory limit becomes `memory.max` in bytes. The CPU limit becomes `cpu.max`: 50,000 microseconds of CPU time in every 100,000, which is half a CPU. The CPU request becomes a relative weight, `cpu.weight`.',
            focus: ['runtime', 'kernel'],
            activeEdges: ['r-kn'],
            packets: [{ path: ['runtime', 'kernel'], label: 'cgroup config', tone: 'data' }],
            inspect: [{ label: 'The container’s cgroup files', language: 'text', content: 'memory.max   536870912      (512 MiB)\ncpu.max      50000 100000   (500m: 50 ms per 100 ms)\ncpu.weight   (set from the 250m request)' }],
          },
          {
            title: 'The container starts inside its cgroup',
            caption: 'containerd starts the notes-api process inside that cgroup and tells the kubelet it’s running. From now on, the kernel counts every slice of CPU time and every byte of memory the process uses.',
            focus: ['kubelet', 'runtime', 'ctr'],
            activeEdges: ['r-c', 'k-r'],
            nodeState: { ctr: { tone: 'ok', badge: 'running' } },
            packets: [
              { path: ['runtime', 'ctr'], label: 'start process' },
              { path: ['runtime', 'kubelet'], label: 'started', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Under load, CPU is throttled',
            caption: 'A traffic spike makes the API want 1.2 CPUs. The kernel lets it run for 50 ms of each 100 ms period, then pauses it until the next period. Nothing is killed, but requests wait longer, so response times rise.',
            focus: ['kernel', 'ctr'],
            activeEdges: ['kn-c'],
            nodeState: { ctr: { tone: 'warn', badge: 'throttled', note: 'slower, not killed' } },
            packets: [{ path: ['kernel', 'ctr'], label: 'pause', tone: 'event' }],
            inspect: [{ label: 'cpu.stat after 10 minutes', language: 'text', content: 'nr_periods      6000\nnr_throttled    4213\nthrottled_usec  187402113    (about 187 s paused)' }],
          },
          {
            title: 'Memory climbs toward the limit',
            caption: 'A new export feature has a memory leak. Memory use creeps up toward 512Mi. Unlike CPU, this isn’t something the kernel can pause its way out of.',
            focus: ['ctr'],
            nodeState: { ctr: { tone: 'warn', badge: '498Mi / 512Mi' } },
            inspect: [{ label: 'kubectl top', content: `$ kubectl top pod ${POD} -n notes\nNAME                        CPU(cores)   MEMORY(bytes)\n${POD}   480m         498Mi` }],
          },
          {
            title: 'The kernel OOM-kills the process',
            caption: 'The process asks for more memory than `memory.max` allows. The kernel first tries to reclaim memory, such as file cache. When it can’t, its OOM killer kills the process with SIGKILL. There’s no warning and no graceful shutdown.',
            focus: ['kernel', 'ctr'],
            activeEdges: ['kn-c'],
            nodeState: { ctr: { tone: 'error', badge: 'OOMKilled' } },
            packets: [{ path: ['kernel', 'ctr'], label: 'SIGKILL', tone: 'error' }],
            inspect: [{ label: 'memory.events (trimmed)', language: 'text', content: 'max        1873\noom        1\noom_kill   1' }],
          },
          {
            title: 'The runtime reports the exit',
            caption: 'The runtime sees the process die with exit code 137. That’s 128 plus signal 9, SIGKILL (see [Container Lifecycle](lesson:docker/container-lifecycle)). It reports the reason `OOMKilled` to the kubelet.',
            focus: ['ctr', 'runtime', 'kubelet'],
            activeEdges: ['r-c', 'k-r'],
            packets: [{ path: ['ctr', 'runtime', 'kubelet'], label: 'exit 137', tone: 'error' }],
          },
          {
            title: 'The kubelet restarts the container',
            caption: 'The Pod’s `restartPolicy` is `Always`, so the kubelet starts a fresh container in the same Pod, on the same node. The Pod isn’t rescheduled. `describe` shows what happened last time.',
            focus: ['kubelet', 'runtime', 'ctr'],
            activeEdges: ['k-r', 'r-c'],
            nodeState: { ctr: { tone: 'ok', badge: 'restarted' } },
            packets: [{ path: ['kubelet', 'runtime', 'ctr'], label: 'start again' }],
            inspect: [{ label: 'kubectl describe pod (trimmed)', content: '    State:          Running\n      Started:      Mon, 30 Nov 2026 14:07:12 +0000\n    Last State:     Terminated\n      Reason:       OOMKilled\n      Exit Code:    137\n      Started:      Mon, 30 Nov 2026 13:41:55 +0000\n      Finished:     Mon, 30 Nov 2026 14:07:10 +0000\n    Ready:          True\n    Restart Count:  1' }],
          },
          {
            title: 'If it keeps happening: CrashLoopBackOff',
            caption: 'The leak is still there, so the container is killed again and again. The kubelet waits longer between restarts each time, and the Pod shows `CrashLoopBackOff` (see [Probes and Pod Health](lesson:probes-and-pod-health)). The fix is in the code or the limit, not in Kubernetes.',
            focus: ['ctr'],
            nodeState: { ctr: { tone: 'error', badge: 'CrashLoopBackOff' } },
            inspect: [{ label: 'kubectl get pods (trimmed)', content: `$ kubectl get pods -n notes\nNAME                        STATUS             RESTARTS\n${POD}   CrashLoopBackOff   4 (32s ago)` }],
          },
        ],
      },
    },
    {
      kind: 'table',
      columns: ['', 'CPU', 'Memory'],
      rows: [
        ['Request used for', 'Scheduling, and a share of CPU when the node is busy', 'Scheduling, and choosing Pods to evict'],
        ['Over the limit', 'Throttled: paused until the next period', 'OOM-killed (exit code 137), then restarted'],
        ['Visible as', 'Higher latency; `nr_throttled` grows in `cpu.stat`', '`OOMKilled` in `kubectl describe pod`, restart count goes up'],
        ['Can it be given back later?', 'Yes, every 100 ms', 'No, only by freeing or killing'],
      ],
    },
    {
      kind: 'think',
      question: 'A team sees `notes-api` response times jump during traffic peaks, but no restarts and no errors. CPU graphs show the Pods sitting at exactly 500m. What’s happening?',
      answer: 'The containers are hitting their 500m CPU limit and being throttled. Usage flat at the limit is the giveaway. The kernel pauses them for part of every 100 ms period, so requests queue up. Throttling never kills or restarts anything, which is why there are no restarts. Options: raise or remove the CPU limit, add replicas, or make the code use less CPU.',
    },
    {
      kind: 'text',
      text: 'So should every container have a CPU limit? Teams disagree. A CPU limit applies even when the node has idle CPU, so it can slow a container down for no good reason. Without one, a busy container can use spare CPU, and requests still share CPU fairly when the node is busy. Many teams set CPU requests on every container and CPU limits only where they need a hard cap. Memory is different. A container without a memory limit can push the whole node out of memory, so set one.\n\n**Over the CPU limit, you wait. Over the memory limit, you’re gone.**',
    },
    { kind: 'heading', text: 'Quality of Service classes' },
    {
      kind: 'text',
      text: 'From the requests and limits of all its containers, Kubernetes gives each Pod a QoS class. You don’t set it directly. It’s decided when the Pod is created and never changes during the Pod’s life.',
    },
    {
      kind: 'table',
      columns: ['Class', 'Rule', 'Example in the notes app'],
      rows: [
        ['Guaranteed', 'Every container has CPU and memory requests and limits, and each limit equals its request.', '`postgres-0`: cpu 1 / 1, memory 4Gi / 4Gi'],
        ['Burstable', 'Not Guaranteed, but at least one container has a CPU or memory request or limit.', '`notes-api`: requests 250m / 256Mi, limits 500m / 512Mi'],
        ['BestEffort', 'No container has any CPU or memory request or limit.', 'The `reindex` Job, with no `resources` at all'],
      ],
    },
    {
      kind: 'code',
      language: 'bash',
      code: `$ kubectl get pod postgres-0 -n notes -o jsonpath='{.status.qosClass}'
Guaranteed`,
    },
    {
      kind: 'text',
      text: 'In restaurant terms: Guaranteed booked exactly the chairs it will use, Burstable booked some and may squeeze in more, and BestEffort walked in without a booking.',
    },
    { kind: 'heading', text: 'When a node runs out of memory' },
    {
      kind: 'text',
      text: 'Limits protect Pods from each other. But limits can add up to more than the node has, because Burstable and BestEffort Pods may use more than they requested. It’s the packed Saturday night: too many groups pulled up extra chairs at once. When the node itself runs low on memory, the kubelet steps in and **evicts** Pods: it stops them and marks them `Failed` to free memory. Back to the night of the reindex Job.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Node memory pressure: who is evicted first',
        width: 800,
        height: 400,
        nodes: [cKubelet, cReindex, cApi, cPg],
        groups: [{ id: 'node', label: 'node-2', x: 20, y: 20, w: 760, h: 360 }],
        edges: [
          { id: 'k-r', from: 'kubelet', to: 'reindex' },
          { id: 'k-a', from: 'kubelet', to: 'api' },
          { id: 'k-p', from: 'kubelet', to: 'pg' },
        ],
        steps: [
          {
            title: 'Three Pods, three QoS classes',
            caption: 'node-2 runs one Pod of each class. The reindex Job has no requests at all. `notes-api` uses more than its request. Postgres uses less than its request.',
            focus: ['reindex', 'api', 'pg'],
            nodeState: { reindex: { badge: 'uses 3.0Gi' }, api: { badge: 'uses 400Mi' }, pg: { badge: 'uses 3.2Gi' } },
            inspect: [{ label: 'QoS of each Pod', content: '$ kubectl get pods -n notes \\\n    -o custom-columns=NAME:.metadata.name,QOS:.status.qosClass\nNAME                        QOS\nnotes-api-7d9c5b6f4-x2kqp   Burstable\npostgres-0                  Guaranteed\nreindex-29933400-8mfzt      BestEffort' }],
          },
          {
            title: 'Free memory drops below the threshold',
            caption: 'The reindex Job keeps growing. The kubelet sees the node’s available memory fall below 100Mi, its default hard eviction threshold on Linux. It sets the node condition `MemoryPressure` to `True`.',
            focus: ['kubelet', 'reindex'],
            activeEdges: ['k-r'],
            nodeState: { kubelet: { tone: 'warn', badge: '60Mi available' }, reindex: { tone: 'warn', badge: 'uses 3.1Gi' } },
            inspect: [{ label: 'kubectl describe node (trimmed)', content: 'Conditions:\n  Type             Status  Reason\n  ----             ------  ------\n  MemoryPressure   True    KubeletHasInsufficientMemory' }],
          },
          {
            title: 'The kubelet ranks the Pods',
            caption: 'Pods using more memory than they requested go first, ordered by priority and then by how far over their request they are. Pods within their requests go last. QoS class is a good guide to the result, but this ranking is what the kubelet really uses.',
            focus: ['kubelet', 'reindex', 'api', 'pg'],
            activeEdges: ['k-r', 'k-a', 'k-p'],
            nodeState: { kubelet: { tone: 'warn', badge: 'ranking' }, reindex: { badge: '1st' }, api: { badge: '2nd' }, pg: { badge: 'last' } },
            inspect: [{ label: 'Ranking (same priority)', language: 'text', content: 'Pod          request   usage    over request by\nreindex      0         3.1Gi    3.1Gi\nnotes-api    256Mi     400Mi    144Mi\npostgres-0   4Gi       3.2Gi    (under request)' }],
          },
          {
            title: 'The BestEffort Pod is evicted',
            caption: 'The kubelet kills the reindex Pod at once. For a hard threshold there’s no grace period, and PodDisruptionBudgets aren’t respected. The Pod’s phase becomes `Failed` with reason `Evicted`.',
            focus: ['kubelet', 'reindex'],
            activeEdges: ['k-r'],
            nodeState: { reindex: { tone: 'error', badge: 'Evicted' } },
            packets: [{ path: ['kubelet', 'reindex'], label: 'evict', tone: 'error' }],
            inspect: [{ label: 'kubectl describe pod (wrapped)', language: 'text', content: 'Status:   Failed\nReason:   Evicted\nMessage:  The node was low on resource: memory.\n          Threshold quantity: 100Mi, available: 61208Ki.\n          Container reindex was using 3250584Ki, request\n          is 0, has larger consumption of memory.' }],
          },
          {
            title: 'Memory recovers, the rest keep running',
            caption: 'Available memory is back above the threshold, so the kubelet stops evicting. Had it still been low, `notes-api` would have gone next, and Postgres last. The Job’s controller can create a replacement Pod, which may run on another node.',
            focus: ['kubelet', 'api', 'pg'],
            nodeState: { kubelet: { tone: 'ok', badge: '3.1Gi available' }, reindex: { tone: 'error', badge: 'Evicted' }, api: { tone: 'ok', badge: 'running' }, pg: { tone: 'ok', badge: 'running' } },
          },
          {
            title: 'If the kubelet is too slow: the kernel decides',
            caption: 'Memory can run out between two kubelet checks. Then the kernel’s OOM killer picks a victim itself. The kubelet sets each container’s `oom_score_adj` by QoS class to steer that choice toward BestEffort containers.',
            focus: ['reindex', 'api', 'pg'],
            nodeState: { reindex: { badge: 'adj 1000' }, api: { badge: 'adj 2 to 999' }, pg: { badge: 'adj -997' } },
            inspect: [{ label: 'oom_score_adj by QoS class', language: 'text', content: 'Guaranteed   -997   (least likely to be killed)\nBurstable    2 to 999, lower for bigger requests\nBestEffort   1000   (most likely to be killed)' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**On a packed night, groups past their booking leave first. Groups within it leave last.**',
    },
    {
      kind: 'think',
      question: 'Postgres is the one Pod Acme can’t afford to lose. With what you now know, how should Dev set its resources, and what does that protect against?',
      answer: 'Give its container CPU and memory requests equal to its limits, sized to what Postgres really needs, so the Pod is Guaranteed. Its usage then always stays within its request, so node-pressure eviction picks it last, and the kernel’s OOM killer is least likely to choose it. It doesn’t protect Postgres from its own limit: if it grows past its memory limit, it’s still OOM-killed. A higher Pod priority is another lever (see [Scheduling in Depth](lesson:scheduling-in-depth)).',
    },
    { kind: 'heading', text: 'Choosing good values' },
    {
      kind: 'list',
      items: [
        '**Measure first.** `kubectl top pods` shows current CPU and memory use, if the metrics-server add-on is installed (see [Debugging and Observability](lesson:debugging-and-observability)). Look at usage over days, including peaks.',
        '**Requests near typical use.** Too low and nodes get overpacked. Too high and you pay for reserved room nobody uses.',
        '**Memory limit with headroom.** Above normal peak usage, so a busy hour doesn’t trigger OOM kills. Setting it equal to the request is the most predictable choice.',
        '**Namespace guardrails.** A **LimitRange** fills in default requests and limits for containers that set none. A **ResourceQuota** caps the total a namespace may request.',
        '**Let tools help.** The Vertical Pod Autoscaler can recommend or set requests from real usage (see [Autoscaling](lesson:autoscaling)). In-place resize, stable since Kubernetes 1.35, also lets you change a running container’s CPU and memory without recreating the Pod.',
      ],
    },
  ],
  takeaways: [
    '**Requests** are bookings: the scheduler places a Pod only on a node whose allocatable CPU and memory, minus existing requests, can hold it. Real usage isn’t considered.',
    '**Limits** are enforced by the Linux kernel through cgroups. Over the CPU limit, a container is throttled. Over the memory limit, it’s OOM-killed with exit code 137 and restarted.',
    'CPU is written in millicores (`250m`) and memory in bytes with suffixes (`256Mi`). Mind the case: `m` on memory means millibytes.',
    'Requests and limits give each Pod a QoS class: Guaranteed, Burstable or BestEffort.',
    'Under node memory pressure, the kubelet evicts Pods using more than their requests first. Guaranteed Pods within their requests go last.',
  ],
  explainIt:
    'Each container declares requests and limits for CPU and memory. The scheduler treats requests as reservations, and only places a Pod on a node with enough allocatable capacity left. The kernel enforces limits through cgroups: a container over its CPU limit is throttled and gets slower, while one over its memory limit is OOM-killed with exit code 137 and restarted. From those numbers each Pod gets a QoS class. When a node runs low on memory, the kubelet evicts Pods that use more than they requested first, so critical Pods like the database get requests equal to limits.',
  references: [
    {
      title: 'Resource Management for Pods and Containers',
      url: 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/',
      source: 'Kubernetes documentation',
      note: 'The official guide to requests, limits, units, scheduling and enforcement, with troubleshooting examples.',
    },
    {
      title: 'Pod Quality of Service Classes',
      url: 'https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/',
      source: 'Kubernetes documentation',
      note: 'The exact rules for Guaranteed, Burstable and BestEffort.',
    },
    {
      title: 'Node-pressure Eviction',
      url: 'https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/',
      source: 'Kubernetes documentation',
      note: 'Eviction signals, default thresholds, how the kubelet ranks Pods, and the OOM score settings.',
    },
    {
      title: 'Reserve Compute Resources for System Daemons',
      url: 'https://kubernetes.io/docs/tasks/administer-cluster/reserve-compute-resources/',
      source: 'Kubernetes documentation',
      note: 'How a node’s allocatable amount is calculated from its capacity. For cluster operators.',
    },
  ],
});
