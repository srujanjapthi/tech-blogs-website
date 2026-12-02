import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Shared values ---------- */

const POD = 'notes-api-7c9d8b6f4-x2k8p';

/* ---------- Diagram A: the scheduling cycle for one Pod ---------- */

const aApi: DiagramNode = {
  id: 'api',
  label: 'API server',
  sublabel: 'kube-apiserver',
  kind: 'gateway',
  x: 150,
  y: 110,
  w: 170,
  info: 'The **API server**: the front door of the cluster. It stores every object in etcd and tells watchers about changes. The scheduler never talks to nodes directly; it reads and writes through the API server.',
};

const aSched: DiagramNode = {
  id: 'sched',
  label: 'Scheduler',
  sublabel: 'kube-scheduler',
  kind: 'service',
  x: 150,
  y: 300,
  w: 170,
  info: 'The **kube-scheduler**: a control plane component that watches for Pods with no node. For each one it filters out nodes that can’t run it, scores the rest, and records its choice with the API server.',
};

const aNode1: DiagramNode = {
  id: 'n1',
  label: 'node-1',
  sublabel: 'us-east-1a, 200m free',
  kind: 'server',
  x: 620,
  y: 50,
  w: 210,
  info: 'An amd64 worker node in zone `us-east-1a`. Its Pods already request most of its CPU: only 200 millicores (0.2 of a core) are left unrequested.',
};

const aNode2: DiagramNode = {
  id: 'n2',
  label: 'node-2',
  sublabel: 'us-east-1b, 1800m free',
  kind: 'server',
  x: 620,
  y: 125,
  w: 210,
  info: 'An amd64 worker node in zone `us-east-1b` with plenty of unrequested CPU and memory. No notes-api replica runs in this zone yet.',
};

const aNode3: DiagramNode = {
  id: 'n3',
  label: 'node-3',
  sublabel: 'us-east-1c, 900m free',
  kind: 'server',
  x: 620,
  y: 200,
  w: 210,
  info: 'An amd64 worker node in zone `us-east-1c`. It already runs one notes-api replica, so the image is cached here.',
};

const aArm: DiagramNode = {
  id: 'arm',
  label: 'arm-1',
  sublabel: 'arm64 CPU',
  kind: 'server',
  x: 620,
  y: 275,
  w: 210,
  info: 'A worker node with an ARM processor. Its label `kubernetes.io/arch=arm64` tells the scheduler which kind of CPU it has.',
};

const aGpu: DiagramNode = {
  id: 'gpu',
  label: 'gpu-1',
  sublabel: 'tainted: GPU only',
  kind: 'server',
  x: 620,
  y: 350,
  w: 210,
  info: 'An expensive node with a GPU. It carries a **taint**, `nvidia.com/gpu=present:NoSchedule`, so only Pods that explicitly tolerate it may be placed here.',
};

/* ---------- Diagram B: taints and tolerations ---------- */

const bSched: DiagramNode = {
  id: 'sched',
  label: 'Scheduler',
  sublabel: 'kube-scheduler',
  kind: 'service',
  x: 120,
  y: 200,
  w: 160,
  info: 'The scheduler. It treats a taint as a filter: a node with a `NoSchedule` taint is crossed out for every Pod that has no matching toleration.',
};

const bApi: DiagramNode = {
  id: 'api',
  label: 'API server',
  kind: 'gateway',
  x: 370,
  y: 200,
  w: 150,
  info: 'The API server. New Pods reach the scheduler through it, and the scheduler’s decisions (bindings) go back through it to the kubelet on the chosen node.',
};

const bNode2: DiagramNode = {
  id: 'n2',
  label: 'node-2',
  sublabel: 'no taints, no GPU',
  kind: 'server',
  x: 640,
  y: 105,
  w: 210,
  info: 'An ordinary worker node. It has no taints, so any Pod may land here if it fits. It has no GPU.',
};

const bGpu: DiagramNode = {
  id: 'gpu',
  label: 'gpu-1',
  sublabel: 'nvidia.com/gpu: 1',
  kind: 'server',
  x: 640,
  y: 295,
  w: 210,
  info: 'A node with one NVIDIA GPU. A **device plugin** running on it advertises the GPU as an *extended resource* called `nvidia.com/gpu`, which Pods request the same way they request CPU.',
};

/* ---------- Diagram C: spreading replicas across zones ---------- */

const cNode = (id: string, label: string, x: number, y: number, zone: string): DiagramNode => ({
  id,
  label,
  sublabel: zone,
  kind: 'server',
  x,
  y,
  w: 170,
  info: `A worker node in zone \`${zone}\`. Its label \`topology.kubernetes.io/zone=${zone}\` puts it in that zone’s topology domain.`,
});

const c1 = cNode('n1', 'node-1', 140, 130, 'us-east-1a');
const c4 = cNode('n4', 'node-4', 140, 240, 'us-east-1a');
const c2 = cNode('n2', 'node-2', 400, 130, 'us-east-1b');
const c5 = cNode('n5', 'node-5', 400, 240, 'us-east-1b');
const c3 = cNode('n3', 'node-3', 660, 130, 'us-east-1c');
const c6 = cNode('n6', 'node-6', 660, 240, 'us-east-1c');

const SPREAD = `topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: DoNotSchedule
    labelSelector:
      matchLabels:
        app: notes-api`;

/* ---------- Diagram D: a Pod that stays Pending ---------- */

const dSched: DiagramNode = {
  id: 'sched',
  label: 'Scheduler',
  sublabel: 'kube-scheduler',
  kind: 'service',
  x: 120,
  y: 200,
  w: 160,
  info: 'The scheduler. When no node passes the filters, it tries preemption, records why it failed, and parks the Pod until something in the cluster changes.',
};

const dApi: DiagramNode = {
  id: 'api',
  label: 'API server',
  kind: 'gateway',
  x: 380,
  y: 200,
  w: 150,
  info: 'The API server. It stores the Pod’s `PodScheduled` condition and the `FailedScheduling` event, which is what `kubectl describe` shows you.',
};

const dNodes: DiagramNode = {
  id: 'nodes',
  label: '5 existing nodes',
  sublabel: 'node-1 to node-3, arm-1, gpu-1',
  kind: 'server',
  x: 640,
  y: 110,
  w: 250,
  info: 'The five nodes from the first diagram. Since then, more Pods have landed on node-1, node-2 and node-3, so none of them has 250m of CPU left to give.',
};

const dNew: DiagramNode = {
  id: 'new',
  label: 'node-6',
  sublabel: 'new, empty, amd64',
  kind: 'server',
  x: 640,
  y: 300,
  w: 250,
  hidden: true,
  info: 'A new amd64 node. Dev adds it by hand here; in the next lesson, a node autoscaler does this automatically when Pods are Pending.',
};

const PENDING_MSG = `0/5 nodes are available: 1 node(s) didn't match Pod's node affinity/selector, 1 node(s) had untolerated taint(s), 3 Insufficient cpu. preemption: 0/5 nodes are available: 2 Preemption is not helpful for scheduling, 3 No preemption victims found for incoming pod.`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'In [Resource requests and limits](lesson:resource-requests-and-limits), the scheduler had one question for each node: is there room? Dev’s cluster at Acme has grown since then, and room is no longer the whole story.\n\nThe `notes-api` image is built only for amd64 processors, but one of the new nodes, arm-1, has an ARM processor. Another node, gpu-1, has an expensive GPU that Dev wants kept for machine learning jobs, not filled up with ordinary Pods. And the three `notes-api` replicas shouldn’t all sit in one data center, because a single power cut there would take the whole app down.\n\nSo Dev needs to tell the scheduler more than "find room". Let’s open the scheduler up: how it picks a node, step by step, and the rules you use to steer it. At the end, you’ll learn to read the message it leaves when a Pod can’t be placed.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The wedding seating planner',
      text: 'Meera is planning the seating for her sister’s wedding: 300 guests, 30 tables. For each guest, she first crosses out the tables that can’t work: full tables, the family table for anyone who isn’t family, tables far from the ramp for Grandpa’s wheelchair. Then, from the tables left, she picks the best one: near friends, close to the stage. Then she writes the name on the seating chart.\n\nShe also has rules about people, not tables. Keep the two uncles who don’t talk at different tables. Spread the groom’s cousins evenly across the hall. And if the bride’s grandmother arrives late to a full hall, someone gives up a seat. The scheduler has a rule for each of these.',
    },
    {
      kind: 'table',
      caption: 'The wedding hall and the cluster, rule by rule.',
      columns: ['At the wedding', 'In Kubernetes'],
      rows: [
        ['A guest who needs a seat', 'A Pod with no node yet'],
        ['A table and its free chairs', 'A node and its unrequested CPU and memory'],
        ['Cross out, pick the best, write it on the chart', 'Filtering, scoring, binding'],
        ['"Near the ramp", "close to the stage"', 'Node labels, used by `nodeSelector` and node affinity'],
        ['The family table, only for guests with a family pass', 'A taint on a node, and a matching toleration on a Pod'],
        ['Keep the two uncles apart; seat the college friends together', 'Pod anti-affinity and Pod affinity'],
        ['Spread the cousins evenly across the hall', 'Topology spread constraints'],
        ['Grandmother gets a seat, even if someone must move', 'Priority and preemption'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Scheduling', meaning: 'Choosing a node for a Pod. In Kubernetes the **kube-scheduler** does it, one Pod at a time.' },
        { term: 'Feasible node', meaning: 'A node that passes every filter for a given Pod, so the Pod could run there.' },
        { term: 'Node label', meaning: 'A key and value attached to a node, such as `topology.kubernetes.io/zone=us-east-1a`. Placement rules pick nodes by their labels.' },
        { term: 'Affinity and anti-affinity', meaning: 'Rules on a Pod that attract it to, or keep it away from, certain nodes or other Pods. Each rule is either required (hard) or preferred (soft).' },
        { term: 'Taint and toleration', meaning: 'A **taint** on a node repels Pods. A **toleration** on a Pod lets it ignore a matching taint.' },
        { term: 'Preemption', meaning: 'Evicting lower-priority Pods from a node so that a higher-priority Pod that is waiting can fit.' },
      ],
    },
    { kind: 'heading', text: 'The scheduling cycle: filter, score, bind' },
    {
      kind: 'text',
      text: 'The scheduler watches the API server for Pods whose `spec.nodeName` is empty: guests without a seat. Each one goes into a **scheduling queue**, ordered by priority. The scheduler takes one Pod at a time from the front of the queue and runs a **scheduling cycle** for it.\n\nA cycle has two main phases. **Filtering** removes every node that can’t run the Pod. **Scoring** ranks the nodes that are left, the feasible nodes. The node with the highest score wins, and a tie is broken at random. Then the scheduler tells the API server its choice, which is called **binding**.\n\nSmall modules called **plugins** do the checks. Each built-in plugin handles one rule: `NodeResourcesFit` checks requests, `TaintToleration` checks taints, `NodeAffinity` checks node labels, and so on.',
    },
    {
      kind: 'text',
      text: 'Let’s follow one Pod through a cycle. Dev has scaled notes-api from 2 to 3 replicas. The two existing replicas run in zones `us-east-1a` and `us-east-1c`. A **zone** (availability zone) is one or more data centers in a cloud region, with their own power and network. Each notes-api Pod requests 250m of CPU and 256Mi of memory, and it must run on an amd64 node.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The scheduler places one notes-api Pod',
        width: 800,
        height: 420,
        nodes: [aApi, aSched, aNode1, aNode2, aNode3, aArm, aGpu],
        edges: [
          { id: 'api-sched', from: 'api', to: 'sched', both: true },
          { id: 'api-n2', from: 'api', to: 'n2' },
        ],
        steps: [
          {
            title: 'A new Pod with no node',
            caption: 'The ReplicaSet controller has created a third Pod. It has no `nodeName` yet, so the scheduler’s watch on the API server reports it: a guest without a seat.',
            focus: ['api', 'sched'],
            activeEdges: ['api-sched'],
            packets: [{ path: ['api', 'sched'], label: 'unscheduled Pod', tone: 'event' }],
            inspect: [
              {
                label: 'The new Pod (excerpt)',
                language: 'yaml',
                content: `metadata:\n  name: ${POD}\n  labels:\n    app: notes-api\nspec:\n  nodeSelector:\n    kubernetes.io/arch: amd64\n  containers:\n    - name: notes-api\n      resources:\n        requests:\n          cpu: 250m\n          memory: 256Mi\n  # no nodeName yet`,
              },
            ],
          },
          {
            title: 'Into the scheduling queue',
            caption: 'The Pod joins the queue, where Pods with a higher priority go to the front. This Pod has the default priority, 0, and nothing else is waiting, so it’s picked at once.',
            focus: ['sched'],
            nodeState: { sched: { tone: 'busy', badge: 'queue: 1 Pod' } },
            inspect: [{ label: 'Scheduling queue', language: 'text', content: `position  pod                              priority\n1         notes/${POD}  0` }],
          },
          {
            title: 'Filter: gpu-1 is tainted',
            caption: 'Filtering starts. Each node goes through the filter plugins, and the first plugin that says no crosses it out. gpu-1 has a `NoSchedule` taint that this Pod doesn’t tolerate. In reality the scheduler checks all the nodes in parallel.',
            focus: ['sched', 'gpu'],
            nodeState: { gpu: { tone: 'error', badge: 'not tolerated' } },
            inspect: [{ label: 'TaintToleration filter', language: 'text', content: 'node gpu-1 taints:\n  nvidia.com/gpu=present:NoSchedule\npod tolerations for nvidia.com/gpu: none\n\n-> removed: node(s) had untolerated taint(s)' }],
          },
          {
            title: 'Filter: arm-1 has the wrong CPU type',
            caption: 'The Pod’s `nodeSelector` requires the label `kubernetes.io/arch=amd64`. arm-1 is labeled `arm64`, so the `NodeAffinity` plugin crosses it out.',
            focus: ['sched', 'arm'],
            nodeState: {
              gpu: { tone: 'error', badge: 'not tolerated' },
              arm: { tone: 'error', badge: 'wrong labels' },
            },
            inspect: [{ label: 'NodeAffinity filter', language: 'text', content: 'pod requires:  kubernetes.io/arch = amd64\nnode arm-1:    kubernetes.io/arch = arm64\n\n-> removed: node(s) didn\'t match Pod\'s\n   node affinity/selector' }],
          },
          {
            title: 'Filter: node-1 has no room',
            caption: 'The `NodeResourcesFit` plugin adds this Pod’s request to the requests of the Pods already on node-1. The total is more than node-1’s allocatable CPU. Actual usage doesn’t matter here, only requests.',
            focus: ['sched', 'n1'],
            nodeState: {
              gpu: { tone: 'error', badge: 'not tolerated' },
              arm: { tone: 'error', badge: 'wrong labels' },
              n1: { tone: 'error', badge: 'Insufficient cpu' },
            },
            inspect: [{ label: 'NodeResourcesFit filter', language: 'text', content: 'node-1 allocatable cpu:          3920m\nrequested by Pods already there: 3720m\nleft:                             200m\nthis Pod requests:                250m\n\n200m < 250m -> removed: Insufficient cpu' }],
          },
          {
            title: 'Two feasible nodes remain',
            caption: 'node-2 and node-3 passed every filter. If this list were empty, the Pod would stay Pending, a case you’ll see at the end of the lesson.',
            focus: ['sched', 'n2', 'n3'],
            nodeState: {
              gpu: { tone: 'error', badge: 'removed' },
              arm: { tone: 'error', badge: 'removed' },
              n1: { tone: 'error', badge: 'removed' },
              n2: { tone: 'ok', badge: 'feasible' },
              n3: { tone: 'ok', badge: 'feasible' },
            },
            inspect: [{ label: 'Filter results', language: 'text', content: 'node    zone        result\nnode-1  us-east-1a  removed: Insufficient cpu\nnode-2  us-east-1b  feasible\nnode-3  us-east-1c  feasible\narm-1   us-east-1b  removed: node selector\ngpu-1   us-east-1a  removed: untolerated taint' }],
          },
          {
            title: 'Score: rank the feasible nodes',
            caption: 'Each score plugin rates each feasible node from 0 to 100, and the scheduler adds the scores using configured weights. node-2 has more free room, and its zone has no notes-api replica yet. node-3 wins only on having the image cached.',
            focus: ['sched', 'n2', 'n3'],
            nodeState: {
              n2: { tone: 'ok', badge: 'highest score' },
              n3: { tone: 'warn', badge: 'lower score' },
            },
            inspect: [{ label: 'Scores (illustrative)', language: 'text', content: 'plugin (what it prefers)           node-2  node-3\nNodeResourcesFit (more free room)      54      31\nPodTopologySpread (fewer replicas)    100      50\nImageLocality (image cached)            0      40\n\nnode-2 has the highest total -> choose node-2' }],
          },
          {
            title: 'Bind: record the choice',
            caption: 'The scheduler sends a **Binding** to the API server: the name goes on the seating chart. The API server sets the Pod’s `spec.nodeName` to node-2, and the scheduler records a `Scheduled` event.',
            focus: ['sched', 'api'],
            activeEdges: ['api-sched'],
            nodeState: { n2: { tone: 'ok', badge: 'chosen' } },
            packets: [
              { path: ['sched', 'api'], label: 'Binding', tone: 'request' },
              { path: ['api', 'sched'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Binding request (path wrapped)', language: 'text', content: `POST /api/v1/namespaces/notes/pods/\n     ${POD}/binding` },
              { label: 'Request body', language: 'json', content: `{\n  "apiVersion": "v1",\n  "kind": "Binding",\n  "metadata": { "name": "${POD}" },\n  "target": { "apiVersion": "v1",\n              "kind": "Node", "name": "node-2" }\n}` },
            ],
          },
          {
            title: 'The kubelet on node-2 takes over',
            caption: 'The kubelet on node-2 watches for Pods bound to its node. It sees the new Pod, pulls the image, starts the container and reports it Running. The scheduler is already working on the next Pod in the queue.',
            focus: ['api', 'n2'],
            activeEdges: ['api-n2'],
            nodeState: { n2: { tone: 'ok', badge: 'Pod running' } },
            packets: [
              { path: ['api', 'n2'], label: 'Pod for node-2', tone: 'data' },
              { path: ['n2', 'api'], label: 'Running', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'The Pod after binding (excerpt)', language: 'yaml', content: `metadata:\n  name: ${POD}\nspec:\n  nodeName: node-2\nstatus:\n  phase: Pending      # until the container starts\n  conditions:\n    - type: PodScheduled\n      status: "True"` }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Two details explain things you’ll see in real clusters. First, the scheduler works only with **requests**, never with live usage. A node can be busy at 95% CPU and still accept Pods if their requests fit. Second, scheduling cycles run one Pod at a time, but bindings can run in parallel. In clusters with hundreds of nodes, the scheduler also stops filtering once it has found enough feasible nodes, to keep each cycle fast.\n\nYou can skip the scheduler entirely by setting `spec.nodeName` yourself. The Pod then goes straight to that node, ignoring even `NoSchedule` taints. That’s rarely what you want, so let’s stick to rules the scheduler understands.\n\n**Cross out what can’t work, score what’s left, write down the winner.**',
    },
    { kind: 'heading', text: 'Choosing nodes by label: nodeSelector and node affinity' },
    {
      kind: 'text',
      text: 'Every node carries labels, like tags on the tables. Some are set automatically. `kubernetes.io/hostname` usually holds the node’s name and `kubernetes.io/arch` its CPU type. On cloud providers, `topology.kubernetes.io/zone` and `node.kubernetes.io/instance-type` are usually filled in too. You can add your own with `kubectl label`.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Show two labels as columns, then add a label of your own.',
      code: `$ kubectl get nodes -L topology.kubernetes.io/zone,kubernetes.io/arch
NAME     STATUS   ROLES    AGE   VERSION   ZONE         ARCH
arm-1    Ready    <none>   12d   v1.37.2   us-east-1b   arm64
gpu-1    Ready    <none>   12d   v1.37.2   us-east-1a   amd64
node-1   Ready    <none>   40d   v1.37.2   us-east-1a   amd64
node-2   Ready    <none>   40d   v1.37.2   us-east-1b   amd64
node-3   Ready    <none>   40d   v1.37.2   us-east-1c   amd64

$ kubectl label nodes node-2 disktype=ssd
node/node-2 labeled`,
    },
    {
      kind: 'text',
      text: '`-L` adds one column per label you name, so you can see each node’s zone and CPU type at a glance. The last command gives node-2 a label of Dev’s own, `disktype=ssd`.\n\n**nodeSelector** is the simplest rule. It lists labels, and the Pod may only go to a node that has all of them. You saw it in the diagram: `kubernetes.io/arch: amd64`.\n\n**Node affinity** does the same job with more control. Its rules can use operators such as `In`, `NotIn`, `Exists`, `Gt` and `Lt`. It also comes in two strengths. A `requiredDuringSchedulingIgnoredDuringExecution` rule is a filter: no matching node, no placement. A `preferredDuringSchedulingIgnoredDuringExecution` rule is a score: the scheduler favors matching nodes, but places the Pod elsewhere if it must. Each preferred rule has a `weight` from 1 to 100 that is added to a node’s score when it matches.\n\n`IgnoredDuringExecution` means the rule is checked only at scheduling time. If a node’s labels change later, Pods already running there stay.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'Part of a Pod template: must run in one of two zones, and prefers nodes with an SSD.',
      code: `spec:
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
          - matchExpressions:
              - key: topology.kubernetes.io/zone
                operator: In
                values: ["us-east-1a", "us-east-1b"]
      preferredDuringSchedulingIgnoredDuringExecution:
        - weight: 50
          preference:
            matchExpressions:
              - key: disktype
                operator: In
                values: ["ssd"]`,
    },
    {
      kind: 'text',
      text: 'Read it top to bottom. The `required` block is a hard filter: only nodes in us-east-1a or us-east-1b qualify. The `preferred` block adds 50 to the score of any node labeled `disktype=ssd`, so node-2 gets a head start in scoring, but a node without an SSD can still win.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'How multiple rules combine',
      text: 'If a Pod has both `nodeSelector` and node affinity, a node must satisfy both. Inside `nodeSelectorTerms`, the terms are alternatives: a node needs to match only one term. Inside one term, every expression in `matchExpressions` must match.',
    },
    {
      kind: 'text',
      text: '**`required` is a filter. `preferred` is a nudge.**',
    },
    { kind: 'heading', text: 'Taints and tolerations: nodes that push Pods away' },
    {
      kind: 'text',
      text: 'Node affinity lets a Pod choose nodes. A taint works the other way round: it lets a node turn Pods away, like the family table at the wedding. A taint has a key, an optional value and an **effect**. A Pod with a matching toleration, the family pass, may ignore it.\n\nBut a family pass only *allows* a guest at the family table. It doesn’t walk them there. A toleration is the same: it doesn’t pull a Pod onto a tainted node. To keep the GPU node for GPU work, Dev combines the taint with a request for the GPU itself.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Keeping the GPU node for GPU work',
        width: 800,
        height: 380,
        nodes: [bSched, bApi, bNode2, bGpu],
        edges: [
          { id: 'sched-api', from: 'sched', to: 'api', both: true },
          { id: 'api-n2', from: 'api', to: 'n2' },
          { id: 'api-gpu', from: 'api', to: 'gpu' },
        ],
        steps: [
          {
            title: 'Dev taints the GPU node',
            caption: 'Dev adds a taint with the effect `NoSchedule` to gpu-1. From now on, the scheduler won’t place a Pod there unless the Pod tolerates this taint. Pods already running on gpu-1 aren’t affected.',
            focus: ['gpu'],
            nodeState: { gpu: { tone: 'warn', badge: 'NoSchedule' } },
            inspect: [
              { label: 'Command', language: 'bash', content: '$ kubectl taint nodes gpu-1 nvidia.com/gpu=present:NoSchedule\nnode/gpu-1 tainted' },
              { label: 'Node spec afterwards', language: 'yaml', content: 'spec:\n  taints:\n    - key: nvidia.com/gpu\n      value: present\n      effect: NoSchedule' },
            ],
          },
          {
            title: 'A notes-api Pod arrives',
            caption: 'The notes-api Pod has no tolerations: no family pass. The `TaintToleration` filter crosses out gpu-1, so node-2 is the only feasible node.',
            focus: ['sched', 'api', 'gpu', 'n2'],
            activeEdges: ['sched-api'],
            nodeState: {
              gpu: { tone: 'error', badge: 'not tolerated' },
              n2: { tone: 'ok', badge: 'feasible' },
            },
            packets: [{ path: ['api', 'sched'], label: 'notes-api Pod', tone: 'event' }],
          },
          {
            title: 'notes-api lands on node-2',
            caption: 'The scheduler binds the Pod to node-2 through the API server, and node-2’s kubelet starts it. The GPU stays free.',
            focus: ['sched', 'api', 'n2'],
            activeEdges: ['sched-api', 'api-n2'],
            nodeState: { n2: { tone: 'ok', badge: 'notes-api' } },
            packets: [
              { path: ['sched', 'api'], label: 'bind to node-2', tone: 'request' },
              { path: ['api', 'sched'], label: '201 Created', tone: 'response', delay: 1 },
              { path: ['api', 'n2'], label: 'Pod for node-2', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'A training Pod with a toleration',
            caption: 'Next, a machine learning Pod arrives. Its toleration matches the taint, so gpu-1 is allowed. It also asks for one GPU. Extended resources like `nvidia.com/gpu` are set under `limits`, and the request is then taken to be the same.',
            focus: ['sched', 'api'],
            activeEdges: ['sched-api'],
            packets: [{ path: ['api', 'sched'], label: 'training Pod', tone: 'event' }],
            inspect: [{ label: 'Training Pod (excerpt)', language: 'yaml', content: 'spec:\n  tolerations:\n    - key: nvidia.com/gpu\n      operator: Exists\n      effect: NoSchedule\n  containers:\n    - name: train\n      resources:\n        limits:\n          nvidia.com/gpu: 1' }],
          },
          {
            title: 'node-2 has no GPU to give',
            caption: 'The toleration would also let this Pod run on node-2, which has no taint. But node-2 has no `nvidia.com/gpu` resource, so `NodeResourcesFit` crosses it out. Only gpu-1 is feasible.',
            focus: ['sched', 'n2', 'gpu'],
            nodeState: {
              n2: { tone: 'error', badge: 'no GPU' },
              gpu: { tone: 'ok', badge: 'feasible' },
            },
            inspect: [{ label: 'Filter results', language: 'text', content: 'node    taint check          resources\nnode-2  no taints: pass       nvidia.com/gpu 0 < 1: fail\ngpu-1   tolerated: pass       nvidia.com/gpu 1 >= 1: pass' }],
          },
          {
            title: 'The training Pod lands on gpu-1',
            caption: 'Taint and request together give Dev what they wanted. Ordinary Pods stay off the GPU node, and GPU Pods can only run on it.',
            focus: ['sched', 'api', 'gpu'],
            activeEdges: ['sched-api', 'api-gpu'],
            nodeState: { gpu: { tone: 'ok', badge: 'training' } },
            packets: [
              { path: ['sched', 'api'], label: 'bind to gpu-1', tone: 'request' },
              { path: ['api', 'sched'], label: '201 Created', tone: 'response', delay: 1 },
              { path: ['api', 'gpu'], label: 'Pod for gpu-1', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'NoExecute removes running Pods',
            caption: 'Later, Dev needs gpu-1 empty for maintenance and adds a `NoExecute` taint. This effect also applies to running Pods. The training Pod doesn’t tolerate the new taint, so it’s evicted right away.',
            focus: ['gpu'],
            nodeState: { gpu: { tone: 'error', badge: 'Pod evicted' } },
            inspect: [{ label: 'Command', language: 'bash', content: '$ kubectl taint nodes gpu-1 maintenance=planned:NoExecute\nnode/gpu-1 tainted' }],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'The three taint effects.',
      columns: ['Effect', 'New Pods without a toleration', 'Pods already running'],
      rows: [
        ['`NoSchedule`', 'Not scheduled on the node', 'Keep running'],
        ['`PreferNoSchedule`', 'The scheduler tries to avoid the node, but may still use it', 'Keep running'],
        ['`NoExecute`', 'Not scheduled on the node', 'Evicted at once, unless they tolerate it. A toleration with `tolerationSeconds` lets a Pod stay for that many seconds.'],
      ],
    },
    {
      kind: 'text',
      text: 'Kubernetes uses taints itself. When a node stops responding, the control plane adds `node.kubernetes.io/unreachable` with the `NoExecute` effect. Unless a Pod sets its own, it gets an automatic toleration for this taint with `tolerationSeconds: 300`. That’s why Pods on a failed node are evicted and replaced about five minutes after the node is marked unreachable. Control plane nodes are often tainted too, which keeps ordinary workloads off them.\n\n**A taint says "not you". A toleration says "I’m allowed", never "I must".**',
    },
    { kind: 'heading', text: 'Placing Pods relative to other Pods' },
    {
      kind: 'text',
      text: 'Node rules look at node labels. Sometimes the rule you need is about *other Pods*: "near the Redis cache", or "not next to another notes-api replica". These are the two uncles at different tables and the college friends seated together. **Inter-Pod affinity** and **anti-affinity** express them.\n\nEach rule has a `labelSelector`, which picks the other Pods, and a `topologyKey`, which says what "near" means. The topology key is a node label. All nodes with the same value for it form one **topology domain**. With `kubernetes.io/hostname`, each node is its own domain. With `topology.kubernetes.io/zone`, each zone is one domain.\n\nThe rules below ask for at most one notes-api replica per node (required). They also prefer zones where a Redis Pod runs (preferred).',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'Pod anti-affinity (hard) and Pod affinity (soft) in a Pod template.',
      code: `spec:
  affinity:
    podAntiAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        - labelSelector:
            matchLabels:
              app: notes-api
          topologyKey: kubernetes.io/hostname
    podAffinity:
      preferredDuringSchedulingIgnoredDuringExecution:
        - weight: 100
          podAffinityTerm:
            labelSelector:
              matchLabels:
                app: redis
            topologyKey: topology.kubernetes.io/zone`,
    },
    {
      kind: 'text',
      text: 'Required anti-affinity is blunt. With it, a domain can hold only one matching Pod. If Dev scales notes-api to 7 replicas on a 6-node cluster, the seventh Pod stays Pending, because every node already holds one. The Kubernetes documentation also warns that inter-Pod affinity takes a lot of processing, and it doesn’t recommend these rules in clusters larger than several hundred nodes.',
    },
    { kind: 'heading', text: 'Topology spread constraints: even numbers per zone' },
    {
      kind: 'text',
      text: 'Usually you don’t want "exactly one per zone". You want "about the same number in each zone", even as replicas grow, like the cousins spread evenly across the hall. **Topology spread constraints** say exactly that.\n\nA constraint counts the matching Pods in each domain. The **skew** is the difference between a domain’s count and the smallest count of any domain. `maxSkew: 1` means no zone may get more than one Pod ahead of the emptiest zone. With `whenUnsatisfiable: DoNotSchedule`, the rule is a filter. With `ScheduleAnyway`, it only affects scores.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Spreading notes-api replicas across three zones',
        width: 800,
        height: 330,
        nodes: [c1, c4, c2, c5, c3, c6],
        groups: [
          { id: 'za', label: 'Zone us-east-1a', x: 20, y: 40, w: 240, h: 270 },
          { id: 'zb', label: 'Zone us-east-1b', x: 280, y: 40, w: 240, h: 270 },
          { id: 'zc', label: 'Zone us-east-1c', x: 540, y: 40, w: 240, h: 270 },
        ],
        steps: [
          {
            title: 'The rule',
            caption: 'Dev adds a spread constraint to the notes-api Pod template. It counts Pods labeled `app: notes-api` per zone and allows a skew of at most 1. No replicas exist yet.',
            focus: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'],
            inspect: [{ label: 'Pod template (excerpt)', language: 'yaml', content: SPREAD }],
          },
          {
            title: 'Replica 1: any zone will do',
            caption: 'All zones have 0 replicas. Placing one anywhere gives a skew of 1, which is allowed. Scoring picks node-1 in us-east-1a.',
            focus: ['n1'],
            nodeState: { n1: { tone: 'ok', badge: 'replica 1' } },
            inspect: [{ label: 'Counts per zone', language: 'text', content: 'before:  1a: 0   1b: 0   1c: 0\nadd to 1a -> skew 1 - 0 = 1  (allowed)' }],
          },
          {
            title: 'Replica 2: zone 1a is ruled out',
            caption: 'Zone 1a already has 1 replica, and the emptiest zones have 0. Another replica in 1a would make the skew 2, which is more than `maxSkew`. Both 1a nodes are crossed out.',
            focus: ['n1', 'n4'],
            nodeState: {
              n1: { tone: 'error', badge: 'skew would be 2' },
              n4: { tone: 'error', badge: 'skew would be 2' },
            },
            inspect: [{ label: 'Skew check for replica 2', language: 'text', content: 'counts:  1a: 1   1b: 0   1c: 0    minimum: 0\nadd to 1a -> 2 - 0 = 2  > maxSkew 1  removed\nadd to 1b -> 1 - 0 = 1  allowed\nadd to 1c -> 1 - 0 = 1  allowed' }],
          },
          {
            title: 'Replica 2 lands in zone 1b',
            caption: 'Zones 1b and 1c are both allowed. The other scores pick node-5 in us-east-1b.',
            focus: ['n5'],
            nodeState: {
              n1: { tone: 'ok', badge: 'replica 1' },
              n5: { tone: 'ok', badge: 'replica 2' },
            },
          },
          {
            title: 'Replica 3: only zone 1c is allowed',
            caption: 'Now 1a and 1b each have 1 and 1c has 0. Only 1c keeps the skew at 1, so replica 3 goes to node-3. Each zone now holds one replica.',
            focus: ['n3'],
            nodeState: {
              n1: { tone: 'ok', badge: 'replica 1' },
              n5: { tone: 'ok', badge: 'replica 2' },
              n3: { tone: 'ok', badge: 'replica 3' },
            },
            inspect: [{ label: 'Counts per zone', language: 'text', content: 'before:  1a: 1   1b: 1   1c: 0    minimum: 0\nonly 1c gives skew <= 1 -> node-3' }],
          },
          {
            title: 'Replica 4: the zones are tied again',
            caption: 'Dev scales to 4. Every zone has 1, so any zone gives a skew of 1, and the other score plugins decide. They favor the node with the most unrequested room: here node-4 in us-east-1a, which runs no replica yet.',
            focus: ['n4'],
            nodeState: {
              n1: { tone: 'ok', badge: 'replica 1' },
              n5: { tone: 'ok', badge: 'replica 2' },
              n3: { tone: 'ok', badge: 'replica 3' },
              n4: { tone: 'ok', badge: 'replica 4' },
            },
          },
          {
            title: 'Replica 5: zone 1a must wait its turn',
            caption: 'Zone 1a now has 2 and the others have 1. A third replica in 1a would make the skew 2, so replica 5 goes to 1b or 1c. Scoring picks node-6. However many replicas Dev runs, no zone is ever more than one ahead.',
            focus: ['n6'],
            nodeState: {
              n1: { tone: 'ok', badge: 'replica 1' },
              n5: { tone: 'ok', badge: 'replica 2' },
              n3: { tone: 'ok', badge: 'replica 3' },
              n4: { tone: 'ok', badge: 'replica 4' },
              n6: { tone: 'ok', badge: 'replica 5' },
            },
            inspect: [{ label: 'Counts per zone', language: 'text', content: 'before:  1a: 2   1b: 1   1c: 1    minimum: 1\nadd to 1a -> 3 - 1 = 2  removed\nadd to 1b or 1c -> 2 - 1 = 1  allowed' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here’s the full notes-api Deployment with its placement rules: the CPU type, the requests and the zone spread. A Deployment, as you saw in [ReplicaSets and Deployments](lesson:replicasets-and-deployments), copies its Pod template into every replica, so every replica carries the same rules.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'notes-api spread evenly across zones.',
      code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: notes-api
  namespace: notes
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
      nodeSelector:
        kubernetes.io/arch: amd64
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels:
              app: notes-api
      containers:
        - name: notes-api
          image: registry.example.com/acme/notes-api:1.4.2
          ports:
            - containerPort: 3000
          resources:
            requests:
              cpu: 250m
              memory: 256Mi`,
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Spread is checked only when placing',
      text: 'The scheduler applies spread rules when it places a Pod. Nothing moves Pods later. Scaling down can leave the zones uneven, and a separate tool such as the Descheduler is needed to rebalance them. Even without any constraint, the default scheduler spreads replicas of one workload softly across nodes and zones.',
    },
    {
      kind: 'think',
      question: 'Dev could also spread notes-api with required Pod anti-affinity on `topology.kubernetes.io/zone`. Why is the spread constraint the better choice here?',
      answer: 'Required anti-affinity allows only one matching Pod per domain. With three zones, the fourth replica would have nowhere to go and would stay Pending, so the app could never grow past three replicas. The spread constraint with `maxSkew: 1` allows any number of replicas and only insists that the zones stay within one of each other: 2, 2, 1 is fine, 3, 1, 1 is not. Anti-affinity fits rules like "never two of these on one node". Spread constraints fit "keep the numbers even".',
    },
    { kind: 'heading', text: 'Priority and preemption' },
    {
      kind: 'text',
      text: 'When the hall is full, who gets the last seat? **Priority** answers that. A **PriorityClass** is a cluster-wide object that maps a name to a number. A Pod refers to it with `priorityClassName`. Higher numbers go first in the scheduling queue. Pods without a class get priority 0, unless a class is marked `globalDefault`.\n\nWhen a Pod finds no feasible node, the scheduler tries **preemption**: the grandmother rule. It looks for a node where evicting some lower-priority Pods would make room. If it finds one, those Pods are evicted. The waiting Pod’s `status.nominatedNodeName` records the node, and the Pod is placed once the victims have shut down.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'A PriorityClass for the user-facing API. Set `priorityClassName: notes-critical` in the Pod template to use it.',
      code: `apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: notes-critical
value: 100000
globalDefault: false
description: "User-facing notes services. May preempt batch jobs."`,
    },
    {
      kind: 'text',
      text: 'Preemption has costs. Victims get their normal graceful shutdown period, so the waiting Pod isn’t placed instantly. A PodDisruptionBudget, an object that limits how many replicas of an app may be down at once, is respected only on a best-effort basis. And anyone who can create Pods with a high priority can push others out, so administrators often limit who may use high classes. Kubernetes reserves values above 1 billion for its own `system-cluster-critical` and `system-node-critical` classes.\n\n**Priority decides who waits when the hall is full, and who has to give up a seat.**',
    },
    {
      kind: 'table',
      caption: 'Which tool to reach for.',
      columns: ['Tool', 'Set on', 'Hard or soft', 'Typical use'],
      rows: [
        ['`nodeSelector`', 'Pod', 'Hard', 'Must run on amd64 nodes'],
        ['Node affinity', 'Pod', 'Required or preferred', 'Only these zones; prefer SSD nodes'],
        ['Taint and toleration', 'Node, then Pod', '`NoSchedule` hard, `PreferNoSchedule` soft, `NoExecute` also evicts', 'Keep ordinary Pods off GPU or control plane nodes'],
        ['Pod affinity', 'Pod', 'Required or preferred', 'Run near the Redis cache'],
        ['Pod anti-affinity', 'Pod', 'Required or preferred', 'At most one replica per node'],
        ['Topology spread', 'Pod', '`DoNotSchedule` or `ScheduleAnyway`', 'Even replica counts across zones'],
        ['Priority', 'PriorityClass, then Pod', 'Ordering, plus preemption', 'User-facing Pods before batch jobs'],
      ],
    },
    { kind: 'heading', text: 'Why is my Pod Pending?' },
    {
      kind: 'text',
      text: 'Sooner or later a guest finds no seat at all. A Pod that no node can take stays in the `Pending` phase, and the scheduler records why in two places. The Pod gets a condition `PodScheduled` with status `False` and reason `Unschedulable`. And a `FailedScheduling` event is written, which `kubectl describe pod` shows. Here’s what happens when a fourth notes-api Pod arrives and every node is full or unsuitable.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A Pod that can’t be placed, and what wakes it up',
        width: 800,
        height: 380,
        nodes: [dSched, dApi, dNodes, dNew],
        edges: [
          { id: 'sched-api', from: 'sched', to: 'api', both: true },
          { id: 'api-new', from: 'api', to: 'new', both: true, hidden: true },
        ],
        steps: [
          {
            title: 'A new Pod arrives',
            caption: 'Dev scales notes-api to 4. The ReplicaSet controller creates a Pod, and it reaches the scheduler like any other.',
            focus: ['sched', 'api'],
            activeEdges: ['sched-api'],
            packets: [{ path: ['api', 'sched'], label: 'unscheduled Pod', tone: 'event' }],
          },
          {
            title: 'Filtering removes every node',
            caption: 'node-1, node-2 and node-3 lack 250m of free CPU. arm-1 fails the node selector and gpu-1 the taint. No node is feasible.',
            focus: ['sched', 'nodes'],
            nodeState: { nodes: { tone: 'error', badge: '0 feasible' } },
            inspect: [{ label: 'Filter results', language: 'text', content: 'node-1  Insufficient cpu\nnode-2  Insufficient cpu\nnode-3  Insufficient cpu\narm-1   didn\'t match Pod\'s node affinity/selector\ngpu-1   had untolerated taint(s)' }],
          },
          {
            title: 'Preemption is tried and fails',
            caption: 'With no feasible node, the scheduler looks for lower-priority Pods to evict. Every Pod here has priority 0, the same as this one, so there are no victims. On arm-1 and gpu-1, evicting Pods wouldn’t help at all.',
            focus: ['sched'],
            nodeState: { sched: { tone: 'warn', badge: 'no victims' } },
            inspect: [{ label: 'Preemption check', language: 'text', content: 'node-1..3: only Pods with priority >= 0\n           -> No preemption victims found\narm-1, gpu-1: labels and taints do not change\n           -> Preemption is not helpful' }],
          },
          {
            title: 'The scheduler records the failure',
            caption: 'The scheduler sets the Pod’s `PodScheduled` condition to `False` and writes a `FailedScheduling` event. The message counts the nodes per reason.',
            focus: ['sched', 'api'],
            activeEdges: ['sched-api'],
            packets: [{ path: ['sched', 'api'], label: 'FailedScheduling', tone: 'error' }],
            inspect: [{ label: 'Pod status (message wrapped)', language: 'yaml', content: 'status:\n  phase: Pending\n  conditions:\n    - type: PodScheduled\n      status: "False"\n      reason: Unschedulable\n      message: >-\n        0/5 nodes are available: 1 node(s) didn\'t\n        match Pod\'s node affinity/selector, 1 node(s)\n        had untolerated taint(s), 3 Insufficient cpu.\n        preemption: 0/5 nodes are available: ...' }],
          },
          {
            title: 'The Pod waits',
            caption: 'The scheduler parks the Pod in a list of unschedulable Pods instead of retrying in a tight loop. It retries when a cluster change might help, such as a new node or a deleted Pod.',
            focus: ['sched'],
            nodeState: { sched: { tone: 'busy', badge: 'Pod parked' } },
            inspect: [{ label: 'kubectl get pods', language: 'bash', content: '$ kubectl get pods -n notes\nNAME                        READY   STATUS    RESTARTS   AGE\nnotes-api-7c9d8b6f4-2xkqp   1/1     Running   0          3d\nnotes-api-7c9d8b6f4-q8wzt   1/1     Running   0          3d\nnotes-api-7c9d8b6f4-x2k8p   1/1     Running   0          2h\nnotes-api-7c9d8b6f4-m4vfs   0/1     Pending   0          4m' }],
          },
          {
            title: 'A new node joins',
            caption: 'Dev adds node-6. Its kubelet registers the Node with the API server, and the scheduler hears about it. A new node could fix the problem, so the parked Pod moves back into the queue.',
            show: ['new', 'api-new'],
            focus: ['new', 'api', 'sched'],
            activeEdges: ['api-new', 'sched-api'],
            nodeState: { new: { tone: 'ok', badge: 'Ready' } },
            packets: [
              { path: ['new', 'api'], label: 'register Node', tone: 'request' },
              { path: ['api', 'new'], label: '201 Created', tone: 'response', delay: 1 },
              { path: ['api', 'sched'], label: 'Node added', tone: 'event', delay: 1 },
            ],
          },
          {
            title: 'The Pod is placed',
            caption: 'The next cycle finds node-6 feasible: amd64, no taints, plenty of room. The scheduler binds the Pod there and the kubelet starts it.',
            focus: ['sched', 'api', 'new'],
            activeEdges: ['sched-api', 'api-new'],
            nodeState: { new: { tone: 'ok', badge: 'notes-api' } },
            packets: [
              { path: ['sched', 'api'], label: 'bind to node-6', tone: 'request' },
              { path: ['api', 'sched'], label: '201 Created', tone: 'response', delay: 1 },
              { path: ['api', 'new'], label: 'Pod for node-6', tone: 'data', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The same failure as `kubectl describe` shows it (Pod details trimmed). Older Kubernetes versions word a few reasons differently, for example naming the taint.',
      code: `$ kubectl describe pod notes-api-7c9d8b6f4-m4vfs -n notes
Name:             notes-api-7c9d8b6f4-m4vfs
Namespace:        notes
Node:             <none>
Status:           Pending
...
Events:
  Type     Reason            Age   From               Message
  ----     ------            ----  ----               -------
  Warning  FailedScheduling  4m    default-scheduler  ${PENDING_MSG}`,
    },
    {
      kind: 'text',
      text: 'Read the message in two halves. Before `preemption:` is the filter result: how many nodes failed for each reason, and the counts add up to the node total (1 + 1 + 3 = 5). After it comes the preemption attempt. The table below maps the common reasons to a fix.\n\n**The FailedScheduling message is the seating planner’s note: which tables were crossed out, and why.**',
    },
    {
      kind: 'table',
      caption: 'Common FailedScheduling reasons.',
      columns: ['Message contains', 'What it means', 'Typical fix'],
      rows: [
        ['`Insufficient cpu` or `Insufficient memory`', 'The Pod’s requests don’t fit in the unrequested room on those nodes', 'Lower the requests if they’re too high, remove unused workloads, or add nodes (next lesson: autoscaling)'],
        ['`didn\'t match Pod\'s node affinity/selector`', 'No node has the labels the Pod requires', 'Check the label spelling, or label the right nodes'],
        ['`had untolerated taint(s)`', 'The node is tainted and the Pod has no matching toleration', 'Add a toleration if the Pod belongs there; otherwise this is working as intended'],
        ['`didn\'t match pod anti-affinity rules`', 'Required anti-affinity: every domain already holds a matching Pod', 'Add nodes, reduce replicas, or switch to a preferred rule or spread constraint'],
        ['`didn\'t match pod topology spread constraints`', 'Placing the Pod would exceed `maxSkew`', 'Check that every zone has nodes with room, or use `ScheduleAnyway`'],
        ['`pod has unbound immediate PersistentVolumeClaims`', 'A volume the Pod needs isn’t ready yet', 'Check the PersistentVolumeClaim and its StorageClass ([Persistent volumes](lesson:persistent-volumes))'],
      ],
    },
    {
      kind: 'think',
      question: 'node-1 shows only 30% CPU usage in your monitoring, yet the scheduler says `Insufficient cpu` for it. Is the scheduler wrong?',
      answer: 'No. The scheduler compares **requests**, not usage. Through their requests, the Pods on node-1 have reserved almost all of its allocatable CPU, even if they use far less right now. From the scheduler’s point of view, every chair at that table is taken. The fix is to make the requests match real needs, which the Vertical Pod Autoscaler in the next lesson can help with, or to add capacity.',
    },
  ],
  takeaways: [
    'The scheduler runs a cycle for each unscheduled Pod: **filter** out nodes that can’t run it, **score** the feasible ones, then **bind** the Pod to the winner through the API server.',
    'Filtering looks at requests (never live usage), node labels, taints, Pod affinity, spread rules and volumes. If no node passes, the Pod stays `Pending`.',
    '`nodeSelector` and node affinity let a Pod choose nodes by label. Taints let a node refuse Pods; a toleration only permits a Pod, so pair it with a label rule or a resource request.',
    'Pod anti-affinity and topology spread constraints spread replicas across nodes and zones. `maxSkew` keeps zone counts within a set difference.',
    'PriorityClasses order the queue and let important Pods preempt lower-priority ones.',
    'For a Pending Pod, read the `FailedScheduling` event: `0/N nodes are available` followed by a count of nodes per reason, then the result of preemption.',
  ],
  explainIt:
    'The kube-scheduler watches for Pods with no node. For each one it runs a scheduling cycle. Filter plugins remove nodes that can’t run the Pod, because its requests don’t fit, its node selector or affinity doesn’t match, or a taint isn’t tolerated. Score plugins then rank the remaining feasible nodes, for example preferring free room and fewer replicas in the same zone. The scheduler binds the Pod to the best node through the API server, and that node’s kubelet starts it.\n\nTo steer placement I use node labels with nodeSelector or node affinity, taints and tolerations to dedicate nodes, and topology spread constraints to keep replicas even across zones. PriorityClasses decide who gets space when the cluster is full. When a Pod is Pending, the FailedScheduling event says how many nodes failed for each reason, which points straight at the fix.',
  references: [
    {
      title: 'Kubernetes Scheduler',
      url: 'https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/',
      source: 'Kubernetes documentation',
      note: 'A short overview of feasible nodes, filtering, scoring and binding.',
    },
    {
      title: 'Assigning Pods to Nodes',
      url: 'https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/',
      source: 'Kubernetes documentation',
      note: 'nodeSelector, node affinity, inter-Pod affinity and anti-affinity, with full examples.',
    },
    {
      title: 'Taints and Tolerations',
      url: 'https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/',
      source: 'Kubernetes documentation',
      note: 'The three effects, matching rules, and the built-in taints Kubernetes adds to failing nodes.',
    },
    {
      title: 'Pod Topology Spread Constraints',
      url: 'https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/',
      source: 'Kubernetes documentation',
      note: 'maxSkew, minDomains and the other fields in detail, plus known limitations. Intermediate.',
    },
    {
      title: 'Pod Priority and Preemption',
      url: 'https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/',
      source: 'Kubernetes documentation',
      note: 'PriorityClass, how victims are chosen, and the limits of preemption.',
    },
  ],
});
