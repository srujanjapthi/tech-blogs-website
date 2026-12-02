import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram A: one HPA sync, from CPU usage to new Pods ---------- */

const aKub: DiagramNode = {
  id: 'kub',
  label: 'Worker nodes',
  sublabel: 'kubelets + notes-api Pods',
  kind: 'server',
  x: 130,
  y: 300,
  w: 210,
  info: 'The nodes running notes-api. On each node the **kubelet** measures how much CPU and memory every container uses and offers those numbers on its `/metrics/resource` endpoint.',
};

const aMs: DiagramNode = {
  id: 'ms',
  label: 'metrics-server',
  sublabel: 'cluster add-on',
  kind: 'monitor',
  x: 130,
  y: 110,
  w: 170,
  info: '**metrics-server** collects CPU and memory usage from every kubelet, by default every 15 seconds, and serves it as the resource metrics API, `metrics.k8s.io`. It’s an add-on: many clusters need it installed.',
};

const aApi: DiagramNode = {
  id: 'api',
  label: 'API server',
  sublabel: 'kube-apiserver',
  kind: 'gateway',
  x: 400,
  y: 110,
  w: 160,
  info: 'The API server. Requests for `metrics.k8s.io` are passed on to metrics-server through the **aggregation layer**, a feature that lets an add-on serve part of the Kubernetes API. Every controller reads and writes objects here.',
};

const aHpa: DiagramNode = {
  id: 'hpa',
  label: 'HPA controller',
  sublabel: 'kube-controller-manager',
  kind: 'service',
  x: 670,
  y: 110,
  w: 210,
  info: 'The **horizontal Pod autoscaling controller**: the floor manager. It runs inside kube-controller-manager and, by default every 15 seconds, checks every HorizontalPodAutoscaler object and works out how many replicas its target should have.',
};

const aCtrl: DiagramNode = {
  id: 'ctrl',
  label: 'Controllers',
  sublabel: 'Deployment, ReplicaSet',
  kind: 'service',
  x: 670,
  y: 300,
  w: 210,
  info: 'The Deployment controller and the ReplicaSet controller, also in kube-controller-manager. When the replica count changes, the first updates the ReplicaSet and the second creates or deletes Pods.',
};

const aSched: DiagramNode = {
  id: 'sched',
  label: 'Scheduler',
  sublabel: 'kube-scheduler',
  kind: 'service',
  x: 400,
  y: 300,
  w: 160,
  info: 'The scheduler from [Scheduling in depth](lesson:scheduling-in-depth). It filters and scores nodes for each new Pod and binds it to the best one.',
};

/* ---------- Diagram B: Pending Pods trigger a new node ---------- */

const bSched: DiagramNode = {
  id: 'sched',
  label: 'Scheduler',
  sublabel: 'kube-scheduler',
  kind: 'service',
  x: 130,
  y: 100,
  w: 170,
  info: 'The scheduler. It can’t create nodes. When no node fits a Pod, it marks the Pod unschedulable and waits for the cluster to change.',
};

const bApi: DiagramNode = {
  id: 'api',
  label: 'API server',
  kind: 'gateway',
  x: 400,
  y: 200,
  w: 150,
  info: 'The API server. The node autoscaler watches it for unschedulable Pods, and new nodes register here when they boot.',
};

const bAuto: DiagramNode = {
  id: 'auto',
  label: 'Node autoscaler',
  sublabel: 'CA or Karpenter',
  kind: 'worker',
  x: 130,
  y: 300,
  w: 180,
  info: 'A **node autoscaler**: Cluster Autoscaler (CA) or Karpenter. It runs as a Pod in the cluster with permission to call the cloud provider’s API. It adds nodes for Pending Pods and removes nodes that are no longer needed.',
};

const bCloud: DiagramNode = {
  id: 'cloud',
  label: 'Cloud provider',
  sublabel: 'compute API',
  kind: 'internet',
  x: 670,
  y: 310,
  w: 190,
  info: 'The cloud provider’s API for virtual machines (VMs), for example on AWS, Azure or Google Cloud. Creating a VM and booting it usually takes from tens of seconds to a few minutes.',
};

const bNodes: DiagramNode = {
  id: 'nodes',
  label: 'node-1 to node-3',
  sublabel: 'no room left',
  kind: 'server',
  x: 670,
  y: 90,
  w: 190,
  info: 'The existing nodes. The requests of the Pods already on them use up nearly all their allocatable CPU, so a Pod requesting 250m no longer fits.',
};

const bNew: DiagramNode = {
  id: 'new',
  label: 'node-4',
  sublabel: 'new VM',
  kind: 'server',
  x: 670,
  y: 200,
  w: 190,
  hidden: true,
  info: 'A new node created by the node autoscaler. Once it boots, its kubelet registers it with the API server and it becomes a normal schedulable node.',
};

const PODS_LIST = `{
  "kind": "PodMetricsList",
  "apiVersion": "metrics.k8s.io/v1beta1",
  "items": [
    { "metadata": {
        "name": "notes-api-7c9d8b6f4-2xkqp",
        "namespace": "notes" },
      "containers": [ { "name": "notes-api",
        "usage": { "cpu": "229871432n",
                   "memory": "144380Ki" } } ] },
    ...two more items: 240m and 220m CPU
  ]
}`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'At 9 a.m. on a weekday, the notes app gets busy. Priya checks her to-do list on the metro, Ravi pastes meeting notes at his desk, and thousands of others do the same. The three `notes-api` replicas climb to 92% of their CPU requests, and responses slow down. At 2 a.m., the same three replicas sit almost idle.\n\nWith a fixed replica count, Dev has two bad options. Size for the morning peak, and most of that capacity sits idle all night. Size for the average, and the morning rush brings slow responses and errors.\n\nYou already know how to change the replica count with `kubectl scale`, from [ReplicaSets and Deployments](lesson:replicasets-and-deployments). But someone would have to watch the graphs all day and run it. **Autoscaling** hands that job to controllers: they watch a measurement and change the size of the workload, or of the cluster, to match.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'More billing counters when the queue grows',
      text: 'It’s Sunday evening at a big supermarket. Three billing counters are open, and the queues are getting long. The floor manager keeps an eye on them, and when the queues pass about eight people each, she sends staff to open two more counters. She doesn’t react to one extra shopper, though. Opening and closing counters for every small change would be chaos.\n\nWhen the rush ends, she waits a few minutes before closing a counter, in case another wave walks in. And if every counter in the store is already open and the queues are still long, more staff won’t help. The store needs more counters, and installing one takes far longer than opening one.',
    },
    {
      kind: 'table',
      caption: 'The supermarket and the cluster, part by part.',
      columns: ['At the supermarket', 'In Kubernetes'],
      rows: [
        ['An open billing counter', 'A Pod: one replica of notes-api'],
        ['How long the queues are', 'The metric: average CPU use of the Pods'],
        ['"About eight people per queue"', 'The target, such as 60% of the CPU request'],
        ['The floor manager checking the queues', 'The HPA controller, every 15 seconds'],
        ['Ignoring one extra shopper', 'The tolerance: no change within 10% of the target'],
        ['Waiting a few minutes before closing a counter', 'The scale-down stabilization window: 5 minutes'],
        ['The fewest and most counters the store will run', '`minReplicas` and `maxReplicas`'],
        ['Installing a new counter', 'A node autoscaler adding a node: minutes, not seconds'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Horizontal scaling', meaning: 'Changing the number of Pods. **Vertical scaling** changes the CPU and memory each Pod gets.' },
        { term: 'HorizontalPodAutoscaler (HPA)', meaning: 'A Kubernetes object, plus the controller that acts on it, which sets a workload’s replica count from a metric such as CPU use.' },
        { term: 'metrics-server', meaning: 'A cluster add-on that collects CPU and memory usage from every node and serves it through the Kubernetes API. The HPA reads it.' },
        { term: 'Target utilization', meaning: 'The average usage the HPA aims for, as a percentage of the Pods’ **requests**. For example, 60% of a 250m request is 150m.' },
        { term: 'Stabilization window', meaning: 'A period over which the HPA looks back at its recent recommendations before scaling, so it doesn’t flap up and down.' },
        { term: 'Node autoscaler', meaning: 'A component that adds nodes when Pods can’t be scheduled and removes nodes that are no longer needed. Cluster Autoscaler and Karpenter are the two main ones.' },
      ],
    },
    { kind: 'heading', text: 'What can scale, and what scales it' },
    {
      kind: 'table',
      caption: 'Each autoscaler answers a different question.',
      columns: ['Autoscaler', 'What it changes', 'What it watches', 'Comes with Kubernetes?'],
      rows: [
        ['HorizontalPodAutoscaler', 'Number of replicas of a Deployment or StatefulSet', 'CPU, memory, or custom and external metrics', 'Yes, but it needs a metrics source such as metrics-server'],
        ['VerticalPodAutoscaler (VPA)', 'CPU and memory requests of each Pod', 'Past and current usage of the Pods', 'No, an add-on'],
        ['Cluster Autoscaler or Karpenter', 'Number of nodes', 'Pending Pods, and nodes with little work', 'No, an add-on tied to a cloud provider'],
        ['KEDA', 'Number of replicas, even down to zero', 'Events, such as messages waiting in a queue', 'No, an add-on'],
      ],
    },
    {
      kind: 'text',
      text: 'Most of what follows is about the HPA, because it’s built in and by far the most common. Then you’ll see how a node autoscaler adds machines when the new Pods don’t fit, and finally the VPA and KEDA.',
    },
    { kind: 'heading', text: 'Where the numbers come from' },
    {
      kind: 'text',
      text: 'The floor manager can only react to queues she can see. The HPA is the same: it can’t act on numbers it doesn’t have. On each node, the kubelet measures the CPU and memory each container uses. **metrics-server** collects those numbers from every kubelet, by default every 15 seconds. It then serves them through the API server as the **resource metrics API**, `metrics.k8s.io`.\n\n`kubectl top` reads the same API, so it’s a quick way to check that metrics work. If metrics-server is missing, `kubectl top` fails and the HPA can’t compute CPU targets. Its own documentation says it’s meant only for autoscaling. For dashboards and alerts, use a monitoring system instead.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Current usage of the notes-api Pods. `m` means millicores: 230m is 0.23 of a CPU core.',
      code: `$ kubectl top pods -n notes -l app=notes-api
NAME                        CPU(cores)   MEMORY(bytes)
notes-api-7c9d8b6f4-2xkqp   230m         141Mi
notes-api-7c9d8b6f4-q8wzt   240m         148Mi
notes-api-7c9d8b6f4-x2k8p   220m         139Mi`,
    },
    {
      kind: 'text',
      text: 'Each replica requests 250m of CPU, so the first one, at 230m, is running at 92% of its request. That’s the morning rush, in numbers.',
    },
    { kind: 'heading', text: 'The HPA object' },
    {
      kind: 'text',
      text: 'Dev wants notes-api to stay between 3 and 10 replicas, with average CPU at about 60% of what each Pod requests. The HPA object says exactly that. It uses the `autoscaling/v2` API, the current stable version.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'hpa.yaml: an HPA for the notes-api Deployment.',
      code: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: notes-api
  namespace: notes
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: notes-api
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60`,
    },
    {
      kind: 'list',
      items: [
        '`scaleTargetRef` names the workload to scale. It must support scaling, so a Deployment or a StatefulSet works and a DaemonSet doesn’t.',
        '`minReplicas` and `maxReplicas` are hard bounds. The HPA never goes outside them, whatever the metric says.',
        '`metrics` lists what to watch. `type: Utilization` with `averageUtilization: 60` means: keep average CPU use at 60% of the CPU **request**. You can list several metrics; the HPA works out a replica count for each and uses the largest.',
        '`behavior`, left out here, tunes how fast the HPA scales up and down. You’ll see its defaults further down.',
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Utilization needs requests',
      text: 'Utilization is usage divided by request, so every container in the Pod must have a CPU request. If one doesn’t, CPU utilization is undefined and the HPA takes no action for that metric. `kubectl get hpa` then shows `cpu: <unknown>/60%`, and the HPA records a `FailedGetResourceMetric` warning event. Set requests as shown in [Resource requests and limits](lesson:resource-requests-and-limits).',
    },
    {
      kind: 'text',
      text: 'Each notes-api container requests `cpu: 250m`. One more change is needed in the Deployment: remove its `replicas` field, because the HPA now owns the replica count. If the field stays, every `kubectl apply` of the Deployment resets the count to that number, and the HPA has to scale it back. The Kubernetes documentation warns that removing the field resets the count to the default of 1 once, unless you follow its migration steps.\n\nYou can also create the same HPA with one command: `kubectl autoscale deployment notes-api --cpu=60% --min=3 --max=10 -n notes`. A manifest is easier to review and keep in Git.\n\n**An HPA is the floor manager’s rule, written down: at least this many counters, at most that many, and a target for the queues.**',
    },
    { kind: 'heading', text: 'The HPA loop, step by step' },
    {
      kind: 'text',
      text: 'The HPA controller runs a loop, by default every 15 seconds. Each pass reads the metric, compares it with the target, and works out a desired replica count with this formula:\n\n`desiredReplicas = ceil(currentReplicas × currentMetricValue / targetMetricValue)`\n\n`ceil` rounds up to the next whole number. In words: if the Pods are working 1.5 times harder than the target, you want about 1.5 times as many Pods. If the ratio of current value to target is close enough to 1, within a **tolerance** of 0.1 by default, the HPA leaves the count alone. Now follow one pass during the morning rush, when the three replicas use 230m, 240m and 220m of CPU.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One HPA pass: from CPU usage to more Pods',
        width: 800,
        height: 400,
        nodes: [aMs, aApi, aHpa, aKub, aSched, aCtrl],
        edges: [
          { id: 'ms-kub', from: 'ms', to: 'kub', both: true },
          { id: 'ms-api', from: 'ms', to: 'api', both: true },
          { id: 'api-hpa', from: 'api', to: 'hpa', both: true },
          { id: 'api-ctrl', from: 'api', to: 'ctrl', both: true },
          { id: 'api-sched', from: 'api', to: 'sched', both: true },
          { id: 'api-kub', from: 'api', to: 'kub' },
        ],
        steps: [
          {
            title: 'The kubelets measure usage',
            caption: 'Traffic is rising. On each node, the kubelet tracks the CPU and memory used by every container. CPU is counted as total CPU-seconds used since the container started.',
            focus: ['kub'],
            nodeState: { kub: { tone: 'warn', badge: 'CPU rising' } },
            inspect: [{ label: 'notes-api usage right now', language: 'text', content: 'pod                         cpu    request\nnotes-api-7c9d8b6f4-2xkqp   230m   250m\nnotes-api-7c9d8b6f4-q8wzt   240m   250m\nnotes-api-7c9d8b6f4-x2k8p   220m   250m' }],
          },
          {
            title: 'metrics-server collects the numbers',
            caption: 'Every 15 seconds, metrics-server asks each kubelet for its numbers. It turns the CPU-seconds counter into a rate: CPU used per second, in cores.',
            focus: ['ms', 'kub'],
            activeEdges: ['ms-kub'],
            packets: [
              { path: ['ms', 'kub'], label: 'GET metrics', tone: 'request' },
              { path: ['kub', 'ms'], label: 'usage', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'One scrape (simplified)', language: 'text', content: 'GET https://10.0.1.12:10250/metrics/resource\n\ncontainer notes-api in Pod 2xkqp, CPU-seconds:\n  09:00:00   1834.210\n  09:00:15   1837.660\nrate = 3.450 s / 15 s = 0.230 cores = 230m' }],
          },
          {
            title: 'The HPA asks for Pod metrics',
            caption: 'The HPA controller’s 15-second loop comes round. It asks the API server for the metrics of the Pods that match the Deployment’s selector, and the API server passes the request on to metrics-server.',
            focus: ['hpa', 'api', 'ms'],
            activeEdges: ['api-hpa', 'ms-api'],
            packets: [{ path: ['hpa', 'api', 'ms'], label: 'GET pod metrics', tone: 'request' }],
            inspect: [{ label: 'Request (path wrapped)', language: 'text', content: 'GET /apis/metrics.k8s.io/v1beta1/namespaces/notes/pods\n    ?labelSelector=app%3Dnotes-api' }],
          },
          {
            title: 'The metrics come back',
            caption: 'metrics-server answers with the latest usage of each Pod. CPU is given in nanocores (`n`): 229871432n is about 230m.',
            focus: ['hpa', 'api', 'ms'],
            activeEdges: ['api-hpa', 'ms-api'],
            packets: [{ path: ['ms', 'api', 'hpa'], label: 'PodMetricsList', tone: 'response' }],
            inspect: [{ label: 'Response (trimmed)', language: 'json', content: PODS_LIST }],
          },
          {
            title: 'The HPA works out the desired count',
            caption: 'Average utilization is 92% against a target of 60%. The ratio, 1.53, is outside the tolerance band of 0.9 to 1.1, so the HPA works out a new count: 5. That’s within the min and max, and the default scale-up rate allows it.',
            focus: ['hpa'],
            nodeState: { hpa: { tone: 'busy', badge: 'desired: 5' } },
            inspect: [{ label: 'The calculation', language: 'text', content: 'cpu used:       230m + 240m + 220m = 690m\ncpu requested:  3 x 250m           = 750m\nutilization:    690 / 750          = 92%\nratio:          92% / 60%          = 1.53\ntolerance:      1.53 > 1.1 -> scale\ndesired:        ceil(3 x 1.53) = ceil(4.6) = 5\nbounds:         3 <= 5 <= 10       OK' }],
          },
          {
            title: 'The HPA sets the Deployment’s scale',
            caption: 'The HPA writes the new count to the Deployment’s `scale` subresource, a small part of the object that holds only the replica count. It also records a `SuccessfulRescale` event.',
            focus: ['hpa', 'api'],
            activeEdges: ['api-hpa'],
            packets: [
              { path: ['hpa', 'api'], label: 'replicas: 5', tone: 'request' },
              { path: ['api', 'hpa'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Request (path wrapped)', language: 'text', content: 'PUT /apis/apps/v1/namespaces/notes/deployments/\n    notes-api/scale' },
              { label: 'Body', language: 'json', content: '{ "apiVersion": "autoscaling/v1",\n  "kind": "Scale",\n  "metadata": { "name": "notes-api",\n                "namespace": "notes" },\n  "spec": { "replicas": 5 } }' },
            ],
          },
          {
            title: 'The Deployment updates its ReplicaSet',
            caption: 'The Deployment controller sees the new count on its watch and sets its current ReplicaSet to 5 replicas. It’s exactly what happens after `kubectl scale`.',
            focus: ['ctrl', 'api'],
            activeEdges: ['api-ctrl'],
            packets: [
              { path: ['api', 'ctrl'], label: 'scale: 5', tone: 'event' },
              { path: ['ctrl', 'api'], label: 'ReplicaSet: 5', tone: 'request', delay: 1 },
              { path: ['api', 'ctrl'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'kubectl get rs', language: 'bash', content: '$ kubectl get rs -n notes\nNAME                  DESIRED   CURRENT   READY   AGE\nnotes-api-7c9d8b6f4   5         3         3       6d' }],
          },
          {
            title: 'The ReplicaSet creates two Pods',
            caption: 'The ReplicaSet controller sees 3 Pods where 5 are wanted and creates 2 more. They start out Pending, with no node yet.',
            focus: ['ctrl', 'api'],
            activeEdges: ['api-ctrl'],
            packets: [
              { path: ['api', 'ctrl'], label: 'RS wants 5', tone: 'event' },
              { path: ['ctrl', 'api'], label: 'create 2 Pods', tone: 'request', delay: 1 },
              { path: ['api', 'ctrl'], label: '201 Created x2', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'kubectl get pods', language: 'bash', content: '$ kubectl get pods -n notes -l app=notes-api\nNAME                        READY   STATUS    RESTARTS   AGE\nnotes-api-7c9d8b6f4-2xkqp   1/1     Running   0          6d\nnotes-api-7c9d8b6f4-q8wzt   1/1     Running   0          6d\nnotes-api-7c9d8b6f4-x2k8p   1/1     Running   0          6d\nnotes-api-7c9d8b6f4-t5zrb   0/1     Pending   0          1s\nnotes-api-7c9d8b6f4-hw9nl   0/1     Pending   0          1s' }],
          },
          {
            title: 'The scheduler places them',
            caption: 'The scheduler runs a cycle for each new Pod and binds it to a node with room. Here there is room. The next diagram shows what happens when there isn’t.',
            focus: ['sched', 'api'],
            activeEdges: ['api-sched'],
            packets: [
              { path: ['api', 'sched'], label: '2 new Pods', tone: 'event' },
              { path: ['sched', 'api'], label: 'Binding x2', tone: 'request', delay: 1 },
              { path: ['api', 'sched'], label: '201 Created x2', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'Five replicas share the load',
            caption: 'The kubelets start the new containers. Once they pass their readiness probes, the Service sends them traffic, and the same load is spread over five Pods: two more counters are open.',
            focus: ['api', 'kub'],
            activeEdges: ['api-kub'],
            nodeState: { kub: { tone: 'ok', badge: '5 replicas' } },
            packets: [
              { path: ['api', 'kub'], label: 'start 2 Pods', tone: 'data' },
              { path: ['kub', 'api'], label: 'Ready x2', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'kubectl get deployment', language: 'bash', content: '$ kubectl get deployment notes-api -n notes\nNAME        READY   UP-TO-DATE   AVAILABLE   AGE\nnotes-api   5/5     5            5           6d' }],
          },
          {
            title: 'The next pass: inside the tolerance',
            caption: 'Fifteen seconds later the HPA reads the metrics again. Total usage is about the same, but now it’s spread over 5 requests. Utilization is 55% and the ratio is 0.92, inside the tolerance band. Nothing changes: the loop has settled.',
            focus: ['hpa', 'api', 'ms'],
            activeEdges: ['api-hpa', 'ms-api'],
            nodeState: { hpa: { tone: 'ok', badge: 'no change' } },
            packets: [
              { path: ['hpa', 'api', 'ms'], label: 'GET pod metrics', tone: 'request' },
              { path: ['ms', 'api', 'hpa'], label: 'PodMetricsList', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'The calculation', language: 'text', content: 'cpu used:       about 690m in total\ncpu requested:  5 x 250m = 1250m\nutilization:    690 / 1250 = 55%\nratio:          55% / 60%  = 0.92\ntolerance:      0.9 <= 0.92 <= 1.1 -> keep 5' }],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The HPA as kubectl shows it before and after the scale-up, and the event it recorded.',
      code: `$ kubectl get hpa notes-api -n notes
NAME        REFERENCE              TARGETS        MINPODS   MAXPODS   REPLICAS   AGE
notes-api   Deployment/notes-api   cpu: 92%/60%   3         10        3          6d

$ kubectl get hpa notes-api -n notes
NAME        REFERENCE              TARGETS        MINPODS   MAXPODS   REPLICAS   AGE
notes-api   Deployment/notes-api   cpu: 55%/60%   3         10        5          6d

$ kubectl describe hpa notes-api -n notes
...
Events:
  Type    Reason             Age   From                       Message
  ----    ------             ----  ----                       -------
  Normal  SuccessfulRescale  2m    horizontal-pod-autoscaler  New size: 5; reason: cpu resource utilization (percentage of request) above target`,
    },
    {
      kind: 'text',
      text: '`TARGETS` shows current against target utilization: 92% against 60% before, 55% after, while `REPLICAS` goes from 3 to 5. The event spells out the reason.\n\nThat was simplified: the real algorithm also handles Pods that are starting up or have no metrics yet. Pods that aren’t ready yet are set aside, and their CPU isn’t counted while they start. If some metrics are missing, the HPA assumes values that make any change smaller: 100% of the target for missing Pods when scaling down, 0% when scaling up. This stops a Java app that burns CPU while warming up from triggering a scale-up by itself.',
    },
    {
      kind: 'think',
      question: 'notes-api runs 3 replicas at 64% average CPU, with a 60% target. What does the HPA do?',
      answer: 'Nothing. The ratio is 64 / 60 = 1.07, which is inside the default tolerance band of 0.9 to 1.1. Without the band, ceil(3 × 1.07) = ceil(3.2) = 4 would add a Pod for a tiny change, and small dips would then remove it again. The tolerance stops the HPA from reacting to noise, like the manager ignoring one extra shopper. Recent Kubernetes versions also let you set the tolerance per HPA, separately for scaling up and down, in the `behavior` section.',
    },
    {
      kind: 'text',
      text: '**Desired replicas: current replicas times current over target, rounded up, unless you’re within 10% of the target.**',
    },
    { kind: 'heading', text: 'Scaling down slowly: the stabilization window' },
    {
      kind: 'text',
      text: 'By default the HPA scales up at once but scales down cautiously, like the manager who waits before closing a counter. Before scaling down, it looks at every recommendation it worked out in the last **300 seconds** (5 minutes) and uses the highest one. This is the **stabilization window**. A short dip in traffic doesn’t remove Pods that would be needed again a minute later.\n\nThe table follows notes-api after the morning rush. It has 5 replicas, and each recommendation uses the formula above.',
    },
    {
      kind: 'table',
      caption: 'Scale-down with the default 5-minute stabilization window (times approximate).',
      columns: ['Time', 'Utilization', 'Recommendation', 'Highest in last 5 min', 'Replicas'],
      rows: [
        ['10:00', '55%', '5 (inside tolerance)', '5', '5'],
        ['10:10', '30%', 'ceil(5 × 0.5) = 3', '5', '5: held by the window'],
        ['10:13', '50% (short spike)', 'ceil(5 × 0.83) = 5', '5', '5'],
        ['10:16', '30%', '3', '5 (from 10:13)', '5: the spike reset the clock'],
        ['10:19', '30%', '3', '3', '3: scaled down'],
      ],
    },
    {
      kind: 'text',
      text: 'Notice the 10:13 row. One short spike pushed the recommendation back up to 5, and that 5 stayed in the window until it was five minutes old.\n\nThe `behavior` field controls all this. If you leave it out, the HPA uses the defaults below. Scale-down waits out the 300-second window, then may remove up to 100% of the extra Pods every 15 seconds, so it can drop straight to `minReplicas`. Scale-up has no window. Every 15 seconds it may add 4 Pods or double the count, whichever is more.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'The default behavior, as written in the HPA documentation. Set only the fields you want to change.',
      code: `behavior:
  scaleDown:
    stabilizationWindowSeconds: 300
    policies:
      - type: Percent
        value: 100
        periodSeconds: 15
  scaleUp:
    stabilizationWindowSeconds: 0
    policies:
      - type: Percent
        value: 100
        periodSeconds: 15
      - type: Pods
        value: 4
        periodSeconds: 15
    selectPolicy: Max`,
    },
    {
      kind: 'think',
      question: 'Why is scaling up immediate while scaling down waits five minutes? Would the opposite be safer?',
      answer: 'The two mistakes have different costs. Scaling up a little too eagerly costs some extra Pods for a few minutes, which is cheap. Scaling down too eagerly removes capacity right before the next wave of traffic. New Pods then take time to be scheduled, pulled and become ready, and users see slow responses or errors meanwhile. So the defaults react fast to more load and slowly to less. For spiky traffic you might lengthen the scale-down window. For costly workloads with smooth traffic you might shorten it.',
    },
    {
      kind: 'text',
      text: '**Scale up fast, scale down slowly: a few idle counters cost less than a queue out the door.**',
    },
    { kind: 'heading', text: 'When new Pods don’t fit: adding nodes' },
    {
      kind: 'text',
      text: 'The HPA creates Pods, not machines: it can open counters, but it can’t install new ones. If the nodes have no room for the new Pods’ requests, those Pods stay Pending, exactly as in [Scheduling in depth](lesson:scheduling-in-depth). A **node autoscaler** closes that gap. It watches for Pods the scheduler marked as unschedulable, works out whether a new node would fit them, and asks the cloud provider for one. Later, when nodes are underused, it removes them.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Pending Pods make a node autoscaler add a node',
        width: 800,
        height: 380,
        nodes: [bSched, bApi, bAuto, bNodes, bNew, bCloud],
        edges: [
          { id: 'sched-api', from: 'sched', to: 'api', both: true },
          { id: 'auto-api', from: 'auto', to: 'api', both: true },
          { id: 'auto-cloud', from: 'auto', to: 'cloud' },
          { id: 'api-new', from: 'api', to: 'new', both: true, hidden: true },
          { id: 'cloud-new', from: 'cloud', to: 'new', hidden: true },
        ],
        steps: [
          {
            title: 'Two new Pods, no room',
            caption: 'On a busier day, the HPA has raised notes-api to 5. The scheduler runs a cycle for each new Pod, but no node has 250m of CPU left unrequested.',
            focus: ['sched', 'api', 'nodes'],
            activeEdges: ['sched-api'],
            nodeState: { nodes: { tone: 'error', badge: 'Insufficient cpu' } },
            packets: [{ path: ['api', 'sched'], label: '2 new Pods', tone: 'event' }],
          },
          {
            title: 'The Pods are marked unschedulable',
            caption: 'The scheduler sets each Pod’s `PodScheduled` condition to `False` with reason `Unschedulable` and records a `FailedScheduling` event. The Pods wait, Pending.',
            focus: ['sched', 'api'],
            activeEdges: ['sched-api'],
            packets: [{ path: ['sched', 'api'], label: 'Unschedulable', tone: 'error' }],
            inspect: [{ label: 'FailedScheduling (wrapped)', language: 'text', content: '0/3 nodes are available: 3 Insufficient cpu.\npreemption: 0/3 nodes are available:\n3 No preemption victims found for incoming pod.' }],
          },
          {
            title: 'The node autoscaler notices',
            caption: 'The node autoscaler watches Pods through the API server and sees two unschedulable ones. Cluster Autoscaler checks for them every 10 seconds by default. Karpenter also watches for them continuously.',
            focus: ['auto', 'api'],
            activeEdges: ['auto-api'],
            packets: [{ path: ['api', 'auto'], label: '2 Pending Pods', tone: 'event' }],
            inspect: [{ label: 'What it sees', language: 'yaml', content: '# notes-api-7c9d8b6f4-t5zrb and -hw9nl\nstatus:\n  phase: Pending\n  conditions:\n    - type: PodScheduled\n      status: "False"\n      reason: Unschedulable' }],
          },
          {
            title: 'It simulates a new node',
            caption: 'Before buying anything, it checks that the Pods would fit on a node it’s allowed to create. It considers their requests, node selectors, affinity, tolerations and spread rules. Here, one node of the usual size fits both Pods.',
            focus: ['auto'],
            nodeState: { auto: { tone: 'busy', badge: 'simulating' } },
            inspect: [{ label: 'Simulation (simplified)', language: 'text', content: 'candidate node: 4 vCPU, 16 GiB, amd64, us-east-1b\n  allocatable cpu:  3920m\n  DaemonSet Pods:   -200m\n  2 x notes-api:    -500m\n  -> both Pods fit; taints and selectors OK' }],
          },
          {
            title: 'It asks the cloud for a machine',
            caption: 'Cluster Autoscaler raises the size of a preconfigured **node group**, a set of identical VMs. Karpenter instead creates a **NodeClaim** and launches one VM of a type it picks itself.',
            focus: ['auto', 'cloud'],
            activeEdges: ['auto-cloud'],
            packets: [
              { path: ['auto', 'cloud'], label: 'create VM', tone: 'request' },
              { path: ['cloud', 'auto'], label: 'VM launching', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'The request, by autoscaler', language: 'text', content: 'Cluster Autoscaler:\n  node group "general-us-east-1b": size 3 -> 4\n\nKarpenter:\n  NodeClaim general-x7f2q from NodePool "general"\n  -> launch one instance that fits the Pods' }],
          },
          {
            title: 'The new node joins the cluster',
            caption: 'The VM boots and its kubelet registers a Node object with the API server. This usually takes from tens of seconds to a few minutes, depending on the provider. It’s the slowest part of the chain: installing the counter.',
            show: ['new', 'api-new', 'cloud-new'],
            focus: ['cloud', 'new', 'api'],
            activeEdges: ['cloud-new', 'api-new'],
            nodeState: { new: { tone: 'ok', badge: 'Ready' } },
            packets: [
              { path: ['new', 'api'], label: 'register Node', tone: 'request' },
              { path: ['api', 'new'], label: '201 Created', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The scheduler binds the Pending Pods',
            caption: 'The new node is a cluster change that could help, so the parked Pods go back into the scheduling queue. node-4 passes every filter, and the scheduler binds both Pods to it.',
            focus: ['sched', 'api', 'new'],
            activeEdges: ['sched-api'],
            packets: [
              { path: ['api', 'sched'], label: 'Node added', tone: 'event' },
              { path: ['sched', 'api'], label: 'Binding x2', tone: 'request', delay: 1 },
              { path: ['api', 'sched'], label: '201 Created x2', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'The Pods start on node-4',
            caption: 'The kubelet on node-4 pulls the notes-api image and starts both containers. From the HPA’s decision to running Pods took a few minutes, most of it spent booting the VM.',
            focus: ['api', 'new'],
            activeEdges: ['api-new'],
            nodeState: { new: { tone: 'ok', badge: '2 Pods running' } },
            packets: [
              { path: ['api', 'new'], label: 'start 2 Pods', tone: 'data' },
              { path: ['new', 'api'], label: 'Running x2', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Later: the node is removed',
            caption: 'In the evening, the HPA scales notes-api back to 3, and node-4 is now mostly empty. The node autoscaler moves its remaining Pods elsewhere, respecting disruption budgets, and deletes the VM.',
            focus: ['auto', 'cloud', 'new'],
            activeEdges: ['auto-cloud', 'cloud-new'],
            nodeState: { new: { tone: 'warn', badge: 'draining' } },
            packets: [
              { path: ['auto', 'cloud'], label: 'delete VM', tone: 'request' },
              { path: ['cloud', 'auto'], label: 'terminated', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'When a node counts as unneeded', language: 'text', content: 'Cluster Autoscaler (defaults):\n  requests below 50% of allocatable\n  all its Pods can move elsewhere\n  unneeded for 10 minutes -> remove\n\nKarpenter: consolidation, set in the NodePool\n  (empty or underused nodes are removed\n   or replaced by cheaper ones)' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A **PodDisruptionBudget**, mentioned in the last step, is an object that limits how many replicas of an app may be down at the same time. Node autoscalers check it before they evict Pods from a node they want to remove.\n\nNotice what node autoscalers look at: **requests**, not real usage. They add a node when requests don’t fit, and they consider a node empty when the requests on it are low. Real usage reaches them only indirectly, through the HPA creating or removing Pods. That’s why HPA plus a node autoscaler is the common pairing, and why accurate requests matter so much.',
    },
    {
      kind: 'table',
      caption: 'The two node autoscalers sponsored by Kubernetes SIG Autoscaling.',
      columns: ['', 'Cluster Autoscaler', 'Karpenter'],
      rows: [
        ['How you describe nodes', 'Preconfigured node groups of identical machines, for example cloud autoscaling groups', 'A **NodePool**: constraints such as CPU type, zones and spot or on-demand. Karpenter picks a fitting machine type per launch.'],
        ['Scaling up', 'Adds nodes to a node group whose machines fit the Pending Pods', 'Launches individual VMs sized for the Pending Pods'],
        ['Scaling down', 'Removes nodes that stay underused, by default under 50% of allocatable for 10 minutes', 'Consolidation: removes empty or underused nodes, or replaces them with cheaper ones'],
        ['Scope', 'Node autoscaling only', 'Also refreshes nodes after a set lifetime and rolls out new node images'],
        ['Cloud support', 'Many providers, integrated in the project itself', 'Providers build on it as a library; AWS and Azure among them'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Plan for the delay',
      text: 'Adding a node takes minutes, while adding a Pod to an existing node takes seconds. If traffic can double faster than a VM boots, keep some headroom: a slightly lower HPA target, a higher `minReplicas`, or spare node capacity.',
    },
    {
      kind: 'text',
      text: '**The HPA opens counters in seconds. The node autoscaler installs new ones in minutes.**',
    },
    { kind: 'heading', text: 'Vertical Pod Autoscaler: right-sizing requests' },
    {
      kind: 'text',
      text: 'The HPA adds counters and assumes each one is the right size. The **Vertical Pod Autoscaler (VPA)** works on the size instead: it adjusts the requests themselves. It’s an add-on, not part of core Kubernetes, and it also reads metrics-server.\n\nIt has three parts. The **recommender** studies past and current usage and writes target, lower-bound and upper-bound values into the VPA object’s status. The **updater** applies them to running Pods, by evicting a Pod or, where supported, resizing it in place. The **admission controller** sets the recommended requests on new Pods as they’re created.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'A VPA in recommendation-only mode. Read the advice with `kubectl describe vpa notes-api -n notes`.',
      code: `apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: notes-api
  namespace: notes
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: notes-api
  updatePolicy:
    updateMode: "Off"
  resourcePolicy:
    containerPolicies:
      - containerName: notes-api
        minAllowed:
          cpu: 100m
          memory: 128Mi
        maxAllowed:
          cpu: "1"
          memory: 1Gi`,
    },
    {
      kind: 'text',
      text: '`targetRef` points at the notes-api Deployment, and `resourcePolicy` keeps any advice between 100m and 1 CPU, and between 128Mi and 1Gi of memory. `updateMode` decides how far the VPA goes. `Off` only recommends. `Initial` sets requests when Pods are created and never touches running ones. `Recreate` evicts Pods whose requests are far from the recommendation, so they come back with new values. `InPlaceOrRecreate` tries to resize running Pods without a restart and evicts them only when it can’t. The older `Auto` mode is deprecated and behaves like `Recreate`.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Don’t let VPA and HPA fight over CPU',
      text: 'The VPA project says not to use the VPA and the HPA on the same resource metric, CPU or memory. If the HPA scales on CPU utilization and the VPA raises CPU requests, utilization drops and the HPA removes Pods, so each undoes the other. A safe split is HPA on CPU and VPA on memory only, or VPA in `Off` mode as advice for setting requests by hand.',
    },
    { kind: 'heading', text: 'Event-driven scaling with KEDA' },
    {
      kind: 'text',
      text: 'CPU is a poor signal for some workloads. A worker that processes notes exports from a queue may sit at low CPU while thousands of jobs wait. What matters is the queue length. The HPA can scale on such custom and external metrics, but you need an adapter that serves them through the Kubernetes API.\n\n**KEDA** (Kubernetes Event-driven Autoscaling), a CNCF graduated project, packages this. You describe the event source, such as a queue, a stream or a cron schedule, and KEDA drives an HPA for you. It can also scale a workload to zero when there’s nothing to do, and back up when work arrives, like a parcel counter that stays shut until a parcel is waiting.',
    },
  ],
  takeaways: [
    'The HPA changes a workload’s replica count to keep a metric near a target. Every 15 seconds by default it computes `ceil(currentReplicas × current / target)` and skips changes within a 0.1 tolerance.',
    'CPU utilization is usage divided by **request**: containers without CPU requests give the HPA nothing to work with. metrics-server must be installed to supply the numbers.',
    'The HPA scales up at once but scales down only after a 300-second stabilization window, using the highest recommendation in that window. The `behavior` field tunes both.',
    'The HPA creates Pods, not nodes. When new Pods are Pending, a node autoscaler (Cluster Autoscaler or Karpenter) adds a node and later removes underused ones. Both work from requests, not real usage.',
    'The VPA adjusts requests from observed usage. Don’t let it and the HPA act on the same resource. KEDA scales on events such as queue length, down to zero.',
  ],
  explainIt:
    'I would put a HorizontalPodAutoscaler on the Deployment, using the autoscaling/v2 API with min and max replicas and a CPU utilization target, say 60%. metrics-server collects usage from the kubelets. Every 15 seconds, the HPA controller computes desired replicas as ceil of current replicas times current utilization over target. It ignores ratios within 10% of 1. Utilization is measured against requests, so every container needs a CPU request.\n\nScale-up is immediate, and scale-down waits for a five-minute stabilization window so short dips don’t remove Pods. When the new Pods don’t fit, they go Pending, and Cluster Autoscaler or Karpenter adds a node, then removes it once it’s underused. Node autoscalers look at requests, so I keep requests accurate, possibly with VPA in recommendation mode. For queue workers I would scale on queue length with KEDA instead of CPU.',
  references: [
    {
      title: 'Horizontal Pod Autoscaling',
      url: 'https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/',
      source: 'Kubernetes documentation',
      note: 'The algorithm in full, including tolerance, readiness handling, multiple metrics and the behavior field.',
    },
    {
      title: 'HorizontalPodAutoscaler Walkthrough',
      url: 'https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale-walkthrough/',
      source: 'Kubernetes documentation',
      note: 'A hands-on exercise: generate load and watch an HPA scale a Deployment. Beginner-friendly.',
    },
    {
      title: 'Node Autoscaling',
      url: 'https://kubernetes.io/docs/concepts/cluster-administration/node-autoscaling/',
      source: 'Kubernetes documentation',
      note: 'Provisioning and consolidation, and how Cluster Autoscaler and Karpenter differ.',
    },
    {
      title: 'Cluster Autoscaler: Frequently Asked Questions',
      url: 'https://github.com/kubernetes/autoscaler/blob/master/cluster-autoscaler/FAQ.md',
      source: 'Kubernetes autoscaler project',
      note: 'How scale-up and scale-down decisions are made, with every flag and default. Advanced.',
    },
    {
      title: 'Karpenter: Documentation',
      url: 'https://karpenter.sh/docs/',
      source: 'Karpenter project',
      note: 'NodePools, NodeClaims, consolidation and the provider-specific setup.',
    },
  ],
});
