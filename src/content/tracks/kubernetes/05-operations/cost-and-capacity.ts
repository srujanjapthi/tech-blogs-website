import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Diagram A: consolidation empties an underused node, PDB respected    */
/* ------------------------------------------------------------------ */

const aKarp: DiagramNode = {
  id: 'karp',
  label: 'Karpenter',
  sublabel: 'node autoscaler',
  kind: 'service',
  x: 110,
  y: 330,
  w: 150,
  info: 'The node autoscaler, running as a Pod in the cluster. It watches Pods and nodes, and its consolidation feature looks for nodes it can remove or replace with something cheaper.',
};

const aApi: DiagramNode = {
  id: 'apis',
  label: 'API server',
  sublabel: 'control plane',
  kind: 'server',
  x: 320,
  y: 330,
  w: 150,
  info: 'The Kubernetes API server, standing in for the whole control plane here. It checks each eviction against PodDisruptionBudgets, and the ReplicaSet controller and scheduler behind it create and place replacement Pods.',
};

const aCloud: DiagramNode = {
  id: 'cloud',
  label: 'Cloud API',
  sublabel: 'VM provider',
  kind: 'internet',
  x: 110,
  y: 60,
  w: 140,
  info: 'The cloud provider’s API for virtual machines. Karpenter asks it to launch or terminate VMs. Billing for a VM stops once it’s terminated.',
};

const aNode1: DiagramNode = {
  id: 'n1',
  label: 'node-1',
  sublabel: '4 vCPU, 16 GiB',
  kind: 'server',
  x: 370,
  y: 200,
  w: 140,
  info: 'An on-demand node with room to spare after right-sizing. Example price: ₹14 an hour.',
};

const aNode2: DiagramNode = { ...aNode1, id: 'n2', label: 'node-2', x: 540, info: 'Another on-demand node with room to spare after right-sizing. Example price: ₹14 an hour.' };
const aNode3: DiagramNode = { ...aNode1, id: 'n3', label: 'node-3', x: 710, info: 'A nearly empty node: after right-sizing, only two small notes-api Pods are left on it. Example price: ₹14 an hour, or ₹10,220 a month.' };

/* ------------------------------------------------------------------ */
/* Diagram B: a spot node is reclaimed                                  */
/* ------------------------------------------------------------------ */

const bCloud: DiagramNode = {
  id: 'cloud',
  label: 'Cloud provider',
  sublabel: 'spot capacity',
  kind: 'internet',
  x: 110,
  y: 110,
  w: 160,
  info: 'The cloud that lends Acme its spare capacity cheaply. When it needs the capacity back, it sends a warning and then reclaims the VM. On AWS the warning comes two minutes ahead.',
};

const bKarp: DiagramNode = { ...aKarp, x: 110, y: 300, info: 'Karpenter. On AWS it reads interruption warnings from a queue, then taints and drains the doomed node and launches a replacement at the same time.' };

const bApi: DiagramNode = { ...aApi, x: 540, y: 110 };

const bSpot1: DiagramNode = {
  id: 'spot1',
  label: 'spot-1',
  sublabel: 'spot, ₹5/h',
  kind: 'server',
  x: 370,
  y: 300,
  w: 140,
  info: 'A spot node running `notes-api-a` and `notes-web-a`. It costs about a third of an on-demand node in this example, but the cloud can take it back.',
};

const bOnDemand: DiagramNode = {
  id: 'od1',
  label: 'on-demand-1',
  sublabel: 'on-demand, ₹14/h',
  kind: 'server',
  x: 540,
  y: 300,
  w: 150,
  info: 'An on-demand node running `notes-api-b`, `notes-api-c`, `notes-web-b` and the Postgres Pod. The cloud never reclaims it, which is why the database lives here.',
};

const bSpot2: DiagramNode = {
  id: 'spot2',
  label: 'spot-2',
  sublabel: 'spot, ₹5/h',
  kind: 'server',
  x: 710,
  y: 300,
  w: 140,
  hidden: true,
  info: 'The replacement spot node Karpenter launched as soon as the warning arrived, possibly of a different machine type.',
};

/* ------------------------------------------------------------------ */
/* Panels and code                                                      */
/* ------------------------------------------------------------------ */

const usageSession = `$ kubectl top pods -n notes -l app=notes-api
NAME                        CPU(cores)   MEMORY(bytes)
notes-api-7c9d8f6b5-2xkqp   41m          188Mi
notes-api-7c9d8f6b5-9hm4t   37m          176Mi
notes-api-7c9d8f6b5-tz7lw   44m          191Mi
$ kubectl get pods -n notes -l app=notes-api -o custom-columns=\\
NAME:.metadata.name,\\
CPU_REQ:.spec.containers[*].resources.requests.cpu,\\
MEM_REQ:.spec.containers[*].resources.requests.memory
NAME                        CPU_REQ   MEM_REQ
notes-api-7c9d8f6b5-2xkqp   1         1Gi
notes-api-7c9d8f6b5-9hm4t   1         1Gi
notes-api-7c9d8f6b5-tz7lw   1         1Gi`;

const vpaSession = `$ kubectl describe vpa notes-api -n notes
...
Status:
  Recommendation:
    Container Recommendations:
      Container Name:  notes-api
      Lower Bound:
        Cpu:     100m
        Memory:  180Mi
      Target:
        Cpu:     100m
        Memory:  210Mi
      Uncapped Target:
        Cpu:     52m
        Memory:  210Mi
      Upper Bound:
        Cpu:     390m
        Memory:  480Mi`;

const nodePoolYaml = `apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
  name: general
spec:
  template:
    spec:
      requirements:
        - key: karpenter.sh/capacity-type
          operator: In
          values: ["spot", "on-demand"]
        - key: kubernetes.io/arch
          operator: In
          values: ["amd64"]
      nodeClassRef:             # cloud-specific settings (here, AWS)
        group: karpenter.k8s.aws
        kind: EC2NodeClass
        name: default
  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized
    consolidateAfter: 5m
  limits:
    cpu: "64"                   # never more than 64 vCPUs in this pool`;

const pdbYaml = `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: notes-api
  namespace: notes
spec:
  maxUnavailable: 1
  selector:
    matchLabels:
      app: notes-api`;

const pinDbYaml = `# In the Postgres StatefulSet's Pod template
spec:
  nodeSelector:
    karpenter.sh/capacity-type: on-demand`;

const quotaYaml = `apiVersion: v1
kind: ResourceQuota
metadata:
  name: notes-quota
  namespace: notes
spec:
  hard:
    requests.cpu: "4"
    requests.memory: 8Gi
    limits.memory: 16Gi
    pods: "30"`;

const quotaSession = `$ kubectl describe resourcequota notes-quota -n notes
Name:            notes-quota
Namespace:       notes
Resource         Used    Hard
--------         ----    ----
limits.memory    6Gi     16Gi
pods             11      30
requests.cpu     3500m   4
requests.memory  3Gi     8Gi
$ kubectl apply -f notes-export-worker.yaml
Error from server (Forbidden): error when creating
"notes-export-worker.yaml": pods "notes-export-worker" is
forbidden: exceeded quota: notes-quota, requested:
requests.cpu=1, used: requests.cpu=3500m, limited:
requests.cpu=4`;

const evictPanel = `HTTP/1.1 429 Too Many Requests

{ "kind": "Status", "status": "Failure",
  "message": "Cannot evict pod as it would violate
    the pod's disruption budget.",
  "reason": "TooManyRequests", "code": 429 }`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'On the first working day of the month, Lakshmi from finance forwards Acme’s cloud bill to Dev with one line: “Why did the cluster cost ₹81,760 last month? In the summer it was ₹51,100.”\n\nDev opens the dashboards. The notes app isn’t busier than it was in the summer. Average CPU use across the cluster is about 22%. Yet the node autoscaler has grown the cluster from five nodes to eight, and the scheduler says every one of them is nearly full.\n\nFull, and mostly idle. Both are true at once, and the gap between them is where the money goes.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Cabins in a co-working space',
      text: 'Acme’s office team rents space in a co-working building. The building rents only whole cabins of four desks, and charges for each cabin every month, whether anyone sits in it or not. Each team books the desks it thinks it needs. A booked desk can’t go to anyone else, even if it sits empty all day. So when bookings fill every cabin, the office manager rents another one.\n\nTo spend less, there are a few levers. Book fewer desks. Seat people so cabins fill up. Hand back a cabin that’s nearly empty. Take cheap standby cabins that the building can reclaim at short notice. And give each team a desk allowance.',
    },
    {
      kind: 'table',
      caption: 'The co-working space and the cluster, part by part.',
      columns: ['In the co-working space', 'In Kubernetes'],
      rows: [
        ['A cabin of four desks, paid every month', 'A node, paid by the hour or second'],
        ['Booking a desk', 'A request: CPU and memory reserved for a container'],
        ['Booked desks that sit empty', 'Over-requesting: reserved capacity nobody uses'],
        ['Seating people so cabins fill up', 'Bin packing'],
        ['Asking each team how many desks it really uses', 'Right-sizing, with VPA recommendations'],
        ['Handing back a nearly empty cabin', 'Consolidation by the node autoscaler'],
        ['A cheap standby cabin the building can reclaim', 'A spot (preemptible) node'],
        ['Each team’s desk allowance', 'A ResourceQuota per namespace'],
        ['Splitting the rent by bookings', 'Cost allocation per team, with a tool such as OpenCost'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Bin packing', meaning: 'Placing Pods so their requests fill as few nodes as possible, like packing parcels into as few boxes as possible.' },
        { term: 'Right-sizing', meaning: 'Setting each container’s requests close to what it really uses, plus sensible headroom.' },
        { term: 'Consolidation', meaning: 'A node autoscaler moving Pods off an underused node so it can delete the node, or replace it with a cheaper one.' },
        { term: 'Spot node', meaning: 'A VM made from a cloud’s spare capacity, sold at a large discount, that the cloud can take back at short notice. Google Cloud’s older version was called preemptible VMs.' },
        { term: 'PodDisruptionBudget (PDB)', meaning: 'An object that limits how many of an app’s Pods may be taken down at once by voluntary actions such as draining a node.' },
        { term: 'Idle cost', meaning: 'What you pay for node capacity that no Pod has requested.' },
      ],
    },
    { kind: 'heading', text: 'You pay for nodes, not Pods' },
    {
      kind: 'text',
      text: 'Read the bill line by line, and you won’t find a line for Pods. The cloud charges for virtual machines by the hour or second, for disks, for load balancers and for network traffic. Managed Kubernetes services often add a fee per cluster. The VMs are usually the biggest part, and they’re what this lesson is about.\n\nA node costs the same whether it runs three Pods or thirty, busy or idle. So the real question is never “what does one Pod cost?” It’s “how many nodes does everything need?” And that number grows with two gaps:',
    },
    {
      kind: 'list',
      items: [
        '**Requested but unused.** As [Resource Requests and Limits](lesson:resource-requests-and-limits) showed, the scheduler places Pods by their requests, not their real use. A Pod that requests 1 CPU and uses 40m holds 960m that no other Pod can have.',
        '**Allocatable but unrequested.** Room left on nodes that nothing needs, or that is too small for the Pods still waiting. It’s paid for and empty.',
      ],
    },
    {
      kind: 'text',
      text: 'Node autoscalers make the first gap expensive. As [Autoscaling](lesson:autoscaling) explained, they add a node when Pods’ requests don’t fit, and they judge how busy a node is by its requests. Over-requested Pods make the autoscaler rent machines for capacity that then sits idle.\n\nHere’s what Dev finds for notes-api. After a slow week in July, someone raised its requests to 1 CPU and 1Gi “to be safe”, and nobody lowered them again.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Real use from metrics-server, then what each Pod reserved.',
      code: usageSession,
    },
    {
      kind: 'text',
      text: 'Each notes-api Pod uses about 40m of CPU and under 200Mi of memory, and each one reserves 1 CPU and 1Gi. For three Pods, that’s 3 CPUs booked to do the work of an eighth of one. Multiply that across every team’s Deployments, and you get Dev’s cluster: eight nodes full of bookings, running at 22%.\n\n**You rent machines, and requests decide how many you rent.**',
    },
    { kind: 'heading', text: 'Right-sizing with VPA recommendations' },
    {
      kind: 'text',
      text: 'The first lever is booking fewer desks. Guessing new requests is how the problem started, so Dev asks the Vertical Pod Autoscaler instead. In [Autoscaling](lesson:autoscaling), Dev set up a VPA for notes-api in `Off` mode. It changes nothing, but it watches real usage over time and writes down a recommendation.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The VPA’s advice for notes-api after a week of normal traffic.',
      code: vpaSession,
    },
    {
      kind: 'text',
      text: '**Target** is the request the VPA suggests. **Lower Bound** and **Upper Bound** frame the range it considers reasonable: below the lower bound the container is likely to be short of resources, and above the upper bound you’re probably wasting them. **Uncapped Target** is what it would suggest without the `minAllowed` of 100m set in the VPA object. That’s why the CPU target says 100m while the uncapped target says 52m.\n\nDev sets the notes-api requests to 100m CPU and 256Mi memory: the CPU target, and a little above the memory target. The memory limit goes to 512Mi, above the upper bound, so a busy hour doesn’t end in an OOM kill. The change goes through Git like any other, and the Deployment rolls out smaller Pods. For three Pods, the booking drops from 3 CPUs and 3Gi to 300m and 768Mi.',
    },
    {
      kind: 'think',
      question: 'notes-api also has an HPA that targets 60% CPU utilization. At the evening peak each Pod uses about 90m. Before right-sizing, the HPA kept 3 replicas. What does it do now, and is that a problem?',
      answer: 'Utilization is usage divided by request. Before, 90m out of a 1 CPU request was 9%, far below the 60% target, so the HPA never scaled. Now 90m out of 100m is 90%, so it scales out: ceil(3 × 90 / 60) = 5 replicas. That’s not a problem. It’s the HPA finally working. Five Pods at 100m book 500m, against 3 CPUs before, and the replica count now follows real load. Check that `maxReplicas` still leaves room for the busiest day.',
    },
    {
      kind: 'text',
      text: '**Book what you use, plus headroom. Let measurements set the number, not worry.**',
    },
    { kind: 'heading', text: 'Bin packing: filling the nodes you pay for' },
    {
      kind: 'text',
      text: 'Smaller requests leave holes all over the cluster. Eight nodes now hold bookings that would fit in four. The second lever is seating people so cabins fill up: **bin packing**.\n\nThe scheduler doesn’t pack by default. Among the nodes a Pod fits on, it prefers the one with the most free room, which spreads Pods out. That’s good for resilience but leaves every node partly empty. On clusters where you control the scheduler’s configuration, its `MostAllocated` scoring strategy does the opposite and prefers the fullest node that still fits. On most managed clusters, the node autoscaler does the packing instead, by removing nodes, as you’ll see next.',
    },
    {
      kind: 'text',
      text: 'Node size matters too. Every node carries fixed overhead: the room reserved for the system and the kubelet, and one copy of every DaemonSet, such as the logging agent. Bigger nodes spread that overhead over more Pods and leave fewer awkward gaps. But each bigger node is a bigger loss when it fails, and autoscaling moves in bigger, costlier steps. Most teams settle on mid-sized nodes, and Karpenter can choose a machine type per launch.\n\n**A node you pay for should be full of bookings, and the bookings should be honest.**',
    },
    { kind: 'heading', text: 'Node autoscaling and consolidation' },
    {
      kind: 'text',
      text: 'Cluster Autoscaler and Karpenter, from [Autoscaling](lesson:autoscaling), add nodes when Pods are Pending. The same tools also hand back cabins. Cluster Autoscaler removes a node whose requests stay below a threshold, 50% of allocatable by default, for 10 minutes, if its Pods can move elsewhere. Karpenter calls this **consolidation**: it deletes a node whose Pods fit on the others, or replaces it with one cheaper node.\n\nKarpenter needs a provider written for your cloud. AWS and Azure have one, among others, while Cluster Autoscaler supports more clouds. Dev’s cluster runs Karpenter on AWS. Here’s its NodePool, the object that says what kinds of nodes Karpenter may create and when it may remove them.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'nodepool.yaml: spot or on-demand machines, consolidated when empty or underused.',
      code: nodePoolYaml,
    },
    {
      kind: 'text',
      text: '`requirements` lets Karpenter choose spot or on-demand capacity, on amd64 machines. When both are allowed, Karpenter prefers spot, the cheaper kind, which we’ll come to shortly. `nodeClassRef` points to the AWS-specific settings, such as networking and the machine image. `consolidationPolicy: WhenEmptyOrUnderutilized` lets Karpenter remove or replace any node that it can do without. The other value, `WhenEmpty`, removes only nodes with no workload Pods left. `consolidateAfter` waits 5 minutes after Pods last came or went before a node is considered. And `limits` caps the whole pool at 64 vCPUs, a ceiling on the bill.',
    },
    {
      kind: 'text',
      text: 'Moving Pods off a node means stopping them, and nobody wants consolidation to take down two of three notes-api Pods at once. That’s what a **PodDisruptionBudget** prevents. Autoscalers and `kubectl drain` remove Pods through the **Eviction API**, which checks every budget first and refuses an eviction that would break one.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'pdb.yaml: at most one notes-api Pod may be down because of a voluntary disruption.',
      code: pdbYaml,
    },
    {
      kind: 'text',
      text: 'After right-sizing, Karpenter starts handing nodes back. Let’s watch it remove one of them. node-3 holds only two notes-api Pods, and the third runs on node-1.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Consolidation empties an underused node',
        width: 800,
        height: 400,
        nodes: [aKarp, aApi, aCloud, aNode1, aNode2, aNode3],
        edges: [
          { id: 'k-api', from: 'karp', to: 'apis' },
          { id: 'k-cloud', from: 'karp', to: 'cloud' },
          { id: 'cloud-n3', from: 'cloud', to: 'n3', dashed: true },
          { id: 'api-n1', from: 'apis', to: 'n1' },
          { id: 'api-n2', from: 'apis', to: 'n2' },
          { id: 'api-n3', from: 'apis', to: 'n3' },
        ],
        groups: [{ id: 'nodes', label: 'Cluster nodes', x: 290, y: 140, w: 500, h: 110 }],
        steps: [
          {
            title: 'Three nodes, one nearly empty',
            caption: 'Here are three of Acme’s eight nodes after right-sizing. node-1 and node-2 are about half booked. Apart from the DaemonSet Pods every node runs, node-3 holds just two notes-api Pods, booking 200m of its 3920m CPU. The PDB allows one notes-api Pod down at a time.',
            focus: ['n1', 'n2', 'n3'],
            nodeState: {
              n1: { badge: 'CPU booked 52%' },
              n2: { badge: 'CPU booked 48%' },
              n3: { tone: 'warn', badge: 'CPU booked 5%', note: 'notes-api-b, notes-api-c' },
            },
          },
          {
            title: 'Karpenter does the math',
            caption: 'Karpenter watches nodes and Pods through the API server. It simulates removing node-3: both of its Pods would fit on node-1 and node-2. One fewer node saves ₹14 an hour, so node-3 becomes a candidate.',
            focus: ['karp', 'apis', 'n3'],
            activeEdges: ['k-api'],
            nodeState: { karp: { tone: 'busy', badge: 'simulating' }, n3: { tone: 'warn', badge: 'candidate' } },
            packets: [{ path: ['apis', 'karp'], label: 'nodes + Pods', tone: 'data' }],
            inspect: [{ label: 'Simulation', language: 'text', content: 'remove node-3?\n  notes-api-b  100m -> fits on node-1\n  notes-api-c  100m -> fits on node-2\nsaving: ₹14/h x 730 h = ₹10,220 a month\ndecision: consolidate (delete, no replacement)' }],
          },
          {
            title: 'node-3 is closed to new Pods',
            caption: 'Karpenter puts a taint on node-3, so the scheduler stops placing new Pods there. Pods already on it keep running for now.',
            focus: ['karp', 'apis', 'n3'],
            activeEdges: ['k-api', 'api-n3'],
            nodeState: { n3: { tone: 'warn', badge: 'tainted' } },
            packets: [{ path: ['karp', 'apis', 'n3'], label: 'taint node-3' }],
            inspect: [{ label: 'node-3 (trimmed)', language: 'yaml', content: 'spec:\n  taints:\n  - key: karpenter.sh/disrupted\n    effect: NoSchedule' }],
          },
          {
            title: 'Evict notes-api-b: allowed',
            caption: 'Karpenter asks the Eviction API to remove notes-api-b. All 3 notes-api Pods are ready and the budget allows 1 down, so the answer is `200 OK`, and the Pod shuts down gracefully.',
            focus: ['karp', 'apis', 'n3'],
            activeEdges: ['k-api', 'api-n3'],
            nodeState: { apis: { tone: 'ok', badge: 'PDB: 1 allowed' }, n3: { tone: 'warn', badge: 'stopping b' } },
            packets: [
              { path: ['karp', 'apis'], label: 'evict b' },
              { path: ['apis', 'karp'], label: '200 OK', tone: 'response', delay: 1 },
              { path: ['apis', 'n3'], label: 'stop notes-api-b', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'A replacement starts on node-1',
            caption: 'The ReplicaSet controller sees only 2 notes-api Pods and creates notes-api-d. The scheduler places it on node-1. It isn’t ready yet, so only 2 Pods serve traffic.',
            focus: ['apis', 'n1'],
            activeEdges: ['api-n1'],
            nodeState: { n1: { tone: 'busy', badge: 'd starting' } },
            packets: [{ path: ['apis', 'n1'], label: 'run notes-api-d', tone: 'data' }],
          },
          {
            title: 'Evict notes-api-c: refused',
            caption: 'Karpenter immediately asks to evict notes-api-c. That would leave just one ready Pod, two down at once. The budget says no, and the API answers `429 Too Many Requests`. Karpenter will try again.',
            focus: ['karp', 'apis'],
            activeEdges: ['k-api'],
            nodeState: { apis: { tone: 'error', badge: 'PDB: 0 allowed' } },
            packets: [
              { path: ['karp', 'apis'], label: 'evict c' },
              { path: ['apis', 'karp'], label: '429', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Eviction response (trimmed)', content: evictPanel, language: 'text' }],
          },
          {
            title: 'notes-api-d is ready',
            caption: 'notes-api-d passes its readiness probe and joins the Service. Three Pods are ready again, so the budget allows one disruption.',
            focus: ['n1', 'apis'],
            activeEdges: ['api-n1'],
            nodeState: { n1: { tone: 'ok', badge: 'd ready' }, apis: { tone: 'ok', badge: 'PDB: 1 allowed' } },
            packets: [{ path: ['n1', 'apis'], label: 'Ready', tone: 'response' }],
            inspect: [{ label: 'PDB status (trimmed)', content: '$ kubectl get pdb notes-api -n notes -o yaml\n...\nstatus:\n  currentHealthy: 3\n  desiredHealthy: 2\n  disruptionsAllowed: 1\n  expectedPods: 3' }],
          },
          {
            title: 'The retry succeeds',
            caption: 'Karpenter asks again, and this time the eviction is allowed. notes-api-c stops, and its replacement, notes-api-e, starts on node-2.',
            focus: ['karp', 'apis', 'n3', 'n2'],
            activeEdges: ['k-api', 'api-n3', 'api-n2'],
            nodeState: { n3: { badge: 'empty' }, n2: { tone: 'ok', badge: 'e ready' } },
            packets: [
              { path: ['karp', 'apis'], label: 'evict c' },
              { path: ['apis', 'n3'], label: 'stop notes-api-c', tone: 'data', delay: 1 },
              { path: ['apis', 'n2'], label: 'run notes-api-e', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The VM is terminated',
            caption: 'node-3 now runs only DaemonSet Pods, which don’t count. Karpenter asks the cloud to terminate the VM, and billing for it stops.',
            focus: ['karp', 'cloud', 'n3'],
            activeEdges: ['k-cloud', 'cloud-n3'],
            nodeState: { n3: { tone: 'error', badge: 'terminated' } },
            packets: [
              { path: ['karp', 'cloud'], label: 'terminate node-3' },
              { path: ['cloud', 'n3'], label: 'shut down', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Two nodes do the same work',
            caption: 'notes-api still has 3 ready Pods, and at no point did fewer than 2 serve traffic. The cluster is one node smaller: ₹10,220 a month less. Karpenter keeps looking, and over the next hours the cluster settles at four nodes.',
            focus: ['n1', 'n2'],
            hide: ['n3', 'api-n3', 'cloud-n3'],
            nodeState: { n1: { tone: 'ok', badge: 'CPU booked 55%' }, n2: { tone: 'ok', badge: 'CPU booked 50%' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'One warning about budgets. A PDB like `maxUnavailable: 0`, or `minAvailable` equal to the replica count, blocks every eviction forever. The node can never be drained, so it can never be removed or upgraded. A budget should slow disruptions down, not forbid them.\n\n**Consolidation hands back the cabins. The budget makes sure nobody is thrown out at once.**',
    },
    { kind: 'heading', text: 'Spot nodes: cheap, until they’re taken back' },
    {
      kind: 'text',
      text: 'Clouds keep spare machines for sudden demand. They sell that spare capacity as **spot** VMs, often at a steep discount. Google Cloud, for example, advertises discounts of up to 91% off its on-demand price. The catch: when the cloud needs the capacity back, it reclaims the VM. AWS sends a warning two minutes before it does. Google Cloud gives 30 seconds by default.\n\nThat makes spot nodes a great fit for Pods that can stop at any moment and start again elsewhere: stateless web and API replicas, batch Jobs, CI runners. They’re a poor fit for anything that can’t afford a sudden stop, such as the Postgres Pod, or an app with a single replica.',
    },
    {
      kind: 'text',
      text: 'Two settings keep notes-api safe on spot. The PDB from before stops planned work, such as consolidation, from taking down more than one Pod at a time. And Postgres stays off spot completely, using a label that Karpenter puts on every node it creates.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'Keep the database on on-demand nodes only.',
      code: pinDbYaml,
    },
    {
      kind: 'text',
      text: 'Here’s the important part, though: a reclaim isn’t a voluntary disruption. The Kubernetes docs say plainly that PDBs can’t prevent involuntary disruptions, although those still count against the budget. When the two minutes are up, the VM goes, budget or no budget. What really protects notes-api is having replicas on more than one node, so losing one node never takes all of them. Let’s watch a reclaim at 2 a.m., when the HPA has notes-api at its minimum of three replicas.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A spot node is reclaimed',
        width: 800,
        height: 380,
        nodes: [bCloud, bKarp, bApi, bSpot1, bOnDemand, bSpot2],
        edges: [
          { id: 'c-k', from: 'cloud', to: 'karp' },
          { id: 'k-a', from: 'karp', to: 'apis' },
          { id: 'a-s1', from: 'apis', to: 'spot1' },
          { id: 'a-od', from: 'apis', to: 'od1' },
          { id: 'a-s2', from: 'apis', to: 'spot2', hidden: true },
          { id: 'c-s1', from: 'cloud', to: 'spot1', dashed: true },
          { id: 'c-s2', from: 'cloud', to: 'spot2', dashed: true, hidden: true },
        ],
        steps: [
          {
            title: 'Three replicas on two kinds of node',
            caption: 'At 2 a.m. notes-api runs three replicas: notes-api-a on spot-1, and notes-api-b and notes-api-c on on-demand-1. Postgres is pinned to on-demand-1. The prices are examples, not a quote.',
            focus: ['spot1', 'od1'],
            nodeState: {
              spot1: { badge: '₹5/h', note: 'notes-api-a, notes-web-a' },
              od1: { badge: '₹14/h', note: 'notes-api-b, notes-api-c, db' },
            },
          },
          {
            title: 'Two minutes’ warning',
            caption: 'The cloud needs its capacity back and announces that spot-1 will be terminated. On AWS the warning arrives as an event, and Karpenter reads it from a queue.',
            focus: ['cloud', 'karp', 'spot1'],
            activeEdges: ['c-k'],
            nodeState: { spot1: { tone: 'warn', badge: 'gone at 02:12' } },
            packets: [{ path: ['cloud', 'karp'], label: 'reclaim warning', tone: 'event' }],
            inspect: [{ label: 'The event (trimmed)', content: '{ "detail-type": "EC2 Spot Instance Interruption Warning",\n  "source": "aws.ec2",\n  "time": "2026-12-03T02:10:00Z",\n  "detail": {\n    "instance-id": "i-0a1b2c3d4e5f67890",\n    "instance-action": "terminate" } }' }],
          },
          {
            title: 'Karpenter launches a replacement at once',
            caption: 'Karpenter doesn’t wait. It asks the cloud for a new node straight away, possibly a different machine type that still has spare capacity.',
            show: ['spot2', 'c-s2'],
            focus: ['karp', 'cloud', 'spot2'],
            activeEdges: ['c-k', 'c-s2'],
            nodeState: { spot2: { tone: 'busy', badge: 'booting' } },
            packets: [
              { path: ['karp', 'cloud'], label: 'launch node' },
              { path: ['cloud', 'spot2'], label: 'new VM', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'spot-1 is tainted and drained',
            caption: 'At the same time, Karpenter taints spot-1 and evicts its Pods. Each Pod gets its normal graceful shutdown: it leaves the Service’s endpoints, finishes requests in flight and exits.',
            focus: ['karp', 'apis', 'spot1'],
            activeEdges: ['k-a', 'a-s1'],
            nodeState: { spot1: { tone: 'warn', badge: 'draining' } },
            packets: [
              { path: ['karp', 'apis'], label: 'taint + evict' },
              { path: ['apis', 'spot1'], label: 'stop Pods', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Two replicas carry the traffic',
            caption: 'For a minute or so, notes-api-b and notes-api-c on on-demand-1 serve every request. At 2 a.m. two Pods cope easily. If all three replicas had been on spot-1, notes-api would now be down.',
            focus: ['od1'],
            nodeState: { od1: { tone: 'ok', badge: 'serving all' }, spot1: { tone: 'warn', badge: 'empty' } },
          },
          {
            title: 'Replacements land on the new node',
            caption: 'The ReplicaSets created replacement Pods as soon as the old ones were evicted. on-demand-1 had no room, so they waited as Pending. Now spot-2 joins the cluster, and the scheduler places them there. notes-api is back to three ready replicas.',
            show: ['a-s2'],
            focus: ['apis', 'spot2'],
            activeEdges: ['a-s2'],
            nodeState: { spot2: { tone: 'ok', badge: 'ready', note: 'notes-api-d, notes-web-c' } },
            packets: [{ path: ['apis', 'spot2'], label: 'run Pods', tone: 'data' }],
          },
          {
            title: '02:12: the VM is gone',
            caption: 'The cloud terminates spot-1 right on time. Nothing was left on it. Anything that hadn’t moved would simply have died, whatever its PDB said.',
            focus: ['cloud', 'spot1'],
            activeEdges: ['c-s1'],
            nodeState: { spot1: { tone: 'error', badge: 'reclaimed' } },
            packets: [{ path: ['cloud', 'spot1'], label: 'terminate', tone: 'error' }],
          },
          {
            title: 'Same app, cheaper node',
            caption: 'Users saw no errors. Acme pays ₹5 an hour for spot-2 instead of ₹14 for an on-demand node: about ₹6,570 a month saved for this one node, as long as the app can live with the occasional reclaim.',
            hide: ['spot1', 'a-s1', 'c-s1'],
            focus: ['od1', 'spot2'],
            nodeState: { od1: { tone: 'ok', badge: 'notes-api-b, c' }, spot2: { tone: 'ok', badge: 'notes-api-d' } },
            inspect: [{ label: 'The saving (example prices)', language: 'text', content: 'on-demand: ₹14/h x 730 h = ₹10,220 a month\nspot:      ₹5/h  x 730 h = ₹3,650 a month\nsaved per node:            ₹6,570 a month' }],
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**Spread replicas across nodes and zones** with topology spread constraints from [Scheduling in Depth](lesson:scheduling-in-depth), so one reclaim never takes every replica.',
        '**Allow many machine types.** Spot capacity runs out per type and zone. The more types a NodePool accepts, the more likely a replacement is available.',
        '**Shut down quickly.** A Pod that needs five minutes to stop won’t finish within a two-minute warning. Keep shutdown well inside the notice.',
        '**Keep a floor of on-demand capacity** for the database and anything with a single replica.',
      ],
    },
    {
      kind: 'think',
      question: 'Dev moves the nightly reindex Job to spot nodes. Each of its shards takes about 40 minutes and starts again from the beginning if its Pod stops. Last week three runs in a row were cut short by reclaims. What should change?',
      answer: 'The Job needs to survive a stop, or it needs a node that won’t be reclaimed. The better fix is to make it resumable: save progress, say the last note ID indexed, every few minutes, so a restarted Pod continues from there. The Job controller already starts a new Pod after a reclaim. Until the Job can resume, run it on on-demand nodes with a `nodeSelector`, because a 40-minute task that restarts from zero on every reclaim can cost more than it saves.',
    },
    {
      kind: 'text',
      text: '**Spot nodes are a discount for being ready to leave at any moment. Only take it for Pods that are.**',
    },
    { kind: 'heading', text: 'Quotas: a budget per namespace' },
    {
      kind: 'text',
      text: 'Right-sizing fixes today’s bookings. Nothing stops next month’s Deployment from asking for 4 CPUs per Pod again. The desk allowance is a **ResourceQuota**: an object in a namespace that caps the total its Pods may request. You met it briefly in [Resource Requests and Limits](lesson:resource-requests-and-limits). Dev gives the notes team a quota sized to what they really need, plus room to grow.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'quota.yaml: the most the notes namespace may book in total.',
      code: quotaYaml,
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'How much of the quota is used, and what happens when a new Pod would go over it.',
      code: quotaSession,
    },
    {
      kind: 'text',
      text: 'The notes namespace has booked 3500m of its 4 CPUs. A new export worker asks for 1 CPU more, which would make 4500m, so the API server rejects it with `403 Forbidden` and a message naming the quota, the request, the current use and the cap. Pods that already run aren’t affected: a quota only checks new requests.\n\nOne side effect surprises people. Once a quota tracks a value, every new Pod must set it. This quota tracks `requests.cpu`, `requests.memory` and `limits.memory`, so a container that leaves out any of them is rejected. A **LimitRange** in the same namespace can fill in defaults for them.\n\n**A quota turns “please be careful” into a number the API server enforces.**',
    },
    { kind: 'heading', text: 'A worked example: Acme’s bill' },
    {
      kind: 'text',
      text: 'Let’s put the levers together for Lakshmi. All prices are examples, not a quote from any cloud: an on-demand node with 4 vCPUs and 16 GiB at ₹14 an hour, a spot node of the same size at ₹5 an hour, and 730 hours in a month (365 × 24 ÷ 12). Each node has about 3.9 vCPUs allocatable.',
    },
    {
      kind: 'table',
      columns: ['Step', 'What changes', 'Arithmetic', 'Monthly cost'],
      rows: [
        ['Before', '8 on-demand nodes; requests 29 vCPU of 31.2 allocatable, real use about 7', '8 × ₹14 × 730', '₹81,760'],
        ['Right-size', 'Requests drop to 12 vCPU, from VPA advice', 'No saving until nodes are removed', '₹81,760'],
        ['Consolidate', 'Plan nodes at 80% booked: 12 ÷ (3.9 × 0.8) = 3.85, so 4 nodes', '4 × ₹14 × 730', '₹40,880'],
        ['Use spot', '2 of the 4 nodes become spot, for stateless Pods', '(2 × ₹14 + 2 × ₹5) × 730', '₹27,740'],
      ],
    },
    {
      kind: 'text',
      text: 'From ₹81,760 to ₹27,740: ₹54,020 a month less, about 66%. Notice which step did the most. Right-sizing saved nothing on its own, but it made consolidation possible, and that halved the bill. Spot took off another third of what was left.\n\nThe 80% plan is deliberate. Packing nodes to 100% of allocatable leaves no room for a spike, a rollout’s extra Pods or a lost node. The quota, the PDBs and the idle line on the cost report keep it from drifting back.\n\n**Measure, right-size, pack, then discount. In that order.**',
    },
    { kind: 'heading', text: 'Who spent what: cost per team' },
    {
      kind: 'text',
      text: 'Lakshmi’s next question is fair: which team is spending the money? The bill can’t say, because it lists VMs, and every VM runs Pods from several teams. You need to split each node’s price among the Pods on it.\n\nThat starts with labels. If every workload lives in a team’s namespace and carries labels such as `team: notes` and `app: notes-api`, costs can be grouped by namespace, team or app. Without labels, nobody can be charged for anything.',
    },
    {
      kind: 'text',
      text: '**OpenCost**, a CNCF incubating project, does the split. It reads node prices from the cloud’s pricing data and resource use from Prometheus, and works out cost per container. Its rule is fair: a container is charged for the larger of what it requested and what it used. Booking a desk you never use still costs you, and so does sitting at more desks than you booked. Whatever capacity no Pod requested becomes **idle cost**, shown on its own line, so waste is visible instead of hidden inside someone’s total.',
    },
    {
      kind: 'table',
      caption: 'A simplified monthly split for the four on-demand nodes, before the spot step. To keep the arithmetic short, we price CPU only: a ₹14-an-hour node with 4 vCPUs gives ₹3.50 per vCPU-hour. Real tools price memory too.',
      columns: ['Namespace', 'Average CPU charged', 'Arithmetic', 'Monthly cost'],
      rows: [
        ['`notes`', '3.5 vCPU', '3.5 × ₹3.50 × 730 h', '₹8,942.50'],
        ['`billing`', '6.5 vCPU', '6.5 × ₹3.50 × 730 h', '₹16,607.50'],
        ['`kube-system` and agents', '2 vCPU', '2 × ₹3.50 × 730 h', '₹5,110'],
        ['Idle (unrequested)', '4 vCPU', '4 × ₹3.50 × 730 h', '₹10,220'],
        ['Total', '16 vCPU', '4 nodes × ₹14 × 730 h', '₹40,880'],
      ],
    },
    {
      kind: 'text',
      text: 'Read the idle row first. ₹10,220 a month pays for capacity nobody booked. Here that’s mostly the headroom we planned, plus the slice each node reserves for the system, and that’s healthy. If the idle line keeps growing, consolidation isn’t keeping up, or the node types are a poor fit. Showing each team its own line, even without charging anyone, changes behavior fast.',
    },
    {
      kind: 'think',
      question: 'Right after the change, Rohan suggests going further: 3 nodes instead of 4, booked at 100%. The arithmetic says 12 ÷ 3.9 = 3.08, so 3 nodes are almost enough. What goes wrong?',
      answer: 'Several things. 3 nodes give only 11.7 vCPUs allocatable, less than the 12 vCPUs requested, so some Pods stay Pending until the autoscaler adds a node anyway. A rolling update needs room for extra Pods during the rollout, so with every node full it can’t proceed until another node arrives. And when one node fails or a spot node is reclaimed, its Pods need somewhere to go. Headroom is part of the cost of staying up, not waste.',
    },
  ],
  takeaways: [
    'You pay for **nodes**, not Pods. The number of nodes follows **requests**, because the scheduler and node autoscalers count bookings, not real use.',
    '**Right-size** requests from measurements, for example VPA recommendations in `Off` mode, then let **consolidation** remove the nodes that are no longer needed.',
    'Consolidation and drains use the Eviction API, which respects **PodDisruptionBudgets**: an eviction that would break a budget gets `429` and is retried later.',
    '**Spot nodes** cost far less but can be reclaimed at short notice. Use them for stateless, replicated Pods, spread across nodes, and keep databases on on-demand nodes. PDBs can’t stop a reclaim.',
    'A **ResourceQuota** caps what a namespace may request. **Labels** plus a tool such as OpenCost split the bill by team, charge the larger of request and usage, and show idle cost on its own line.',
  ],
  explainIt:
    'In Kubernetes the bill comes from nodes, and how many nodes you need is decided by requests, because the scheduler and the node autoscaler count reservations, not real use. So the first step is to measure usage and right-size requests, for example from VPA recommendations, keeping some headroom. Then the node autoscaler can consolidate: Karpenter or Cluster Autoscaler drains underused nodes through the Eviction API, which respects PodDisruptionBudgets, and deletes them. For stateless, replicated workloads I would add spot nodes, which are much cheaper but can be reclaimed with a short warning, so replicas must be spread across nodes and stateful Pods stay on on-demand capacity.\n\nTo keep it from creeping back, each namespace gets a ResourceQuota, and every workload carries team labels so a tool like OpenCost can split the cost per team, charging the larger of request and usage and showing idle capacity separately. I would plan nodes at around 80% booked, never 100%, so spikes, rollouts and a node failure still fit.',
  references: [
    {
      title: 'Resource Quotas',
      url: 'https://kubernetes.io/docs/concepts/policy/resource-quotas/',
      source: 'Kubernetes documentation',
      note: 'Every quota type, how quotas interact with requests and limits, and the 403 you get when one is exceeded.',
    },
    {
      title: 'Disruptions',
      url: 'https://kubernetes.io/docs/concepts/workloads/pods/disruptions/',
      source: 'Kubernetes documentation',
      note: 'Voluntary and involuntary disruptions, and how PodDisruptionBudgets protect apps during drains.',
    },
    {
      title: 'Resource Bin Packing',
      url: 'https://kubernetes.io/docs/concepts/scheduling-eviction/resource-bin-packing/',
      source: 'Kubernetes documentation',
      note: 'The scheduler scoring strategies that pack Pods onto fewer nodes. For people who run their own scheduler configuration.',
    },
    {
      title: 'Disruption',
      url: 'https://karpenter.sh/docs/concepts/disruption/',
      source: 'Karpenter documentation',
      note: 'Consolidation policies, disruption budgets and how Karpenter handles spot interruptions.',
    },
    {
      title: 'OpenCost Specification',
      url: 'https://opencost.io/docs/specification',
      source: 'OpenCost',
      note: 'How costs are split between workloads, why it uses the larger of request and usage, and how idle cost is defined.',
    },
    {
      title: 'Spot Instance interruption notices',
      url: 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-instance-termination-notices.html',
      source: 'AWS documentation',
      note: 'The two-minute warning, how it’s delivered and an example of the event. Short and practical.',
    },
  ],
});
