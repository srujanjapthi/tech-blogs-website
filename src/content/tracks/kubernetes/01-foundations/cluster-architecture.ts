import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Components (shared by both diagrams) ---------- */

const kubectl: DiagramNode = {
  id: 'kubectl',
  label: 'kubectl',
  sublabel: 'Dev',
  kind: 'user',
  x: 75,
  y: 230,
  w: 110,
  info: 'Dev using `kubectl`, the Kubernetes command-line tool. It turns each command into an HTTPS request to the API server. Dashboards, CI pipelines and scripts talk to the API server the same way.',
};

const api: DiagramNode = {
  id: 'api',
  label: 'kube-apiserver',
  sublabel: 'REST API, port 6443',
  kind: 'gateway',
  x: 325,
  y: 230,
  w: 170,
  info: 'The manager at the front desk. It serves the Kubernetes API over HTTPS, and every request from people, tools and other components lands here. It checks who’s asking and whether they may, validates the object, stores it in etcd and tells the watchers. It’s the only component that talks to etcd.',
};

const etcd: DiagramNode = {
  id: 'etcd',
  label: 'etcd',
  sublabel: 'cluster data',
  kind: 'database',
  x: 325,
  y: 80,
  w: 150,
  info: 'The order book: a consistent, replicated key-value store that holds every object in the cluster, from nodes and Pods to Deployments and Secrets. Only the API server reads and writes it. It stays correct when a member fails by using the Raft consensus algorithm.',
};

const sched: DiagramNode = {
  id: 'sched',
  label: 'kube-scheduler',
  sublabel: 'picks a node',
  kind: 'service',
  x: 225,
  y: 380,
  w: 155,
  info: 'The planner. It watches for Pods that have no node yet. For each one it filters out nodes that can’t run it, scores the rest, and writes its choice back to the API server as a **binding**. It never starts containers itself.',
};

const ctrl: DiagramNode = {
  id: 'ctrl',
  label: 'Controllers',
  sublabel: 'controller-manager',
  kind: 'service',
  x: 425,
  y: 380,
  w: 165,
  info: 'The **kube-controller-manager**: one program that runs many control loops, such as the node, Job, ReplicaSet and EndpointSlice controllers. Each one watches some objects through the API server and changes others to match what was asked for.',
};

const ccm: DiagramNode = {
  id: 'ccm',
  label: 'Cloud controllers',
  sublabel: 'optional',
  kind: 'service',
  x: 325,
  y: 470,
  w: 180,
  info: 'The **cloud-controller-manager**: control loops that talk to a cloud provider’s API, for example to create a cloud load balancer, or to check whether a silent node’s VM still exists. Clusters on your own hardware or laptop don’t have one.',
};

const proxy: DiagramNode = {
  id: 'proxy',
  label: 'kube-proxy',
  sublabel: 'Service rules',
  kind: 'service',
  x: 657,
  y: 90,
  w: 150,
  info: 'Runs on every node. It watches Services and their endpoints through the API server, and writes packet-forwarding rules into the node’s kernel so traffic for a Service reaches a Pod. It’s optional: some network plugins do this job themselves.',
};

const kubelet: DiagramNode = {
  id: 'kubelet',
  label: 'kubelet',
  sublabel: 'node agent',
  kind: 'worker',
  x: 657,
  y: 210,
  w: 150,
  info: 'The branch kitchen’s manager, one on every node. It registers the node, sends heartbeats, watches the API server for Pods assigned to its node, asks the container runtime to run them, and reports their status. It ignores containers that Kubernetes didn’t create.',
};

const runtime: DiagramNode = {
  id: 'runtime',
  label: 'containerd',
  sublabel: 'container runtime',
  kind: 'generic',
  x: 657,
  y: 330,
  w: 170,
  info: 'The **container runtime**: it pulls images and runs containers. The kubelet talks to it through the **Container Runtime Interface (CRI)**, a gRPC API on a local socket. containerd and CRI-O are the common choices.',
};

const ctr: DiagramNode = {
  id: 'ctr',
  label: 'notes-api',
  sublabel: 'container',
  kind: 'container',
  x: 657,
  y: 450,
  w: 170,
  info: 'Acme’s API running as a container inside a Pod. To the Linux kernel it’s an isolated process, the same kind of thing `docker run` creates.',
};

const hide = (n: DiagramNode): DiagramNode => ({ ...n, hidden: true });

const allEdges = [
  { id: 'k-api', from: 'kubectl', to: 'api' },
  { id: 'api-etcd', from: 'api', to: 'etcd', both: true },
  { id: 'sched-api', from: 'sched', to: 'api', both: true },
  { id: 'ctrl-api', from: 'ctrl', to: 'api', both: true },
  { id: 'ccm-api', from: 'ccm', to: 'api', both: true },
  { id: 'kubelet-api', from: 'kubelet', to: 'api', both: true },
  { id: 'proxy-api', from: 'proxy', to: 'api', both: true },
  { id: 'kubelet-rt', from: 'kubelet', to: 'runtime' },
  { id: 'rt-ctr', from: 'runtime', to: 'ctr' },
];

const getNodes = `$ kubectl get nodes
NAME     STATUS   ROLES           AGE   VERSION
cp-1     Ready    control-plane   41d   v1.37.2
node-1   Ready    <none>          41d   v1.37.2
node-2   Ready    <none>          41d   v1.37.2
node-3   Ready    <none>          41d   v1.37.2`;

const systemPods = `$ kubectl get pods -n kube-system
NAME                           READY   STATUS    RESTARTS   AGE
coredns-7db6d8ff4d-5kq2x       1/1     Running   0          41d
coredns-7db6d8ff4d-v8c7n       1/1     Running   0          41d
etcd-cp-1                      1/1     Running   0          41d
kube-apiserver-cp-1            1/1     Running   0          41d
kube-controller-manager-cp-1   1/1     Running   0          41d
kube-proxy-4xw9z               1/1     Running   0          41d
kube-proxy-9gk2m               1/1     Running   0          41d
kube-proxy-h7t5q               1/1     Running   0          41d
kube-proxy-s2r8d               1/1     Running   0          41d
kube-scheduler-cp-1            1/1     Running   0          41d`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'One evening Dev types `kubectl get pods` and gets "connection refused". Yet the notes app is still serving users, and nobody has complained. So what exactly is broken, and what still works?\n\nIn [Why Kubernetes](lesson:why-kubernetes), the control plane was a single box that "decided things", like a head office nobody had been inside. That’s fine until an evening like this one. To make sense of it, you need to know which program does which job, and who talks to whom. So let’s open the box, and the nodes too.\n\nOne rule explains most of what you’ll see: **every component talks to the API server, and only the API server talks to the database**. The scheduler, the controllers and the agents on each node never call each other. They watch the API server for changes and write their results back to it.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The head office and its order book',
      text: 'Picture the head office of a big restaurant chain. At the front desk sits a manager who keeps the **order book**. Every request goes through that desk: a new catering order, a branch saying "we’re open", a planner deciding which branch cooks what. Only the manager writes in the book, and anyone allowed can ask to see the pages that concern them.\n\nNobody phones anyone. The planner checks the book for orders with no branch yet and writes one in. Supervisors check that each branch has what the standing orders promise. In each branch kitchen, the kitchen manager watches the book for orders marked for that branch, gets the stoves going, and writes back "cooking", then "ready".',
    },
    {
      kind: 'table',
      caption: 'Every person in the restaurant chain has a partner in the cluster.',
      columns: ['At the restaurant chain', 'In the cluster'],
      rows: [
        ['The manager at the front desk', '**kube-apiserver**'],
        ['The order book', '**etcd**'],
        ['The planner who picks a branch for each order', '**kube-scheduler**'],
        ['Supervisors who keep checking the standing orders', '**Controllers** in kube-controller-manager'],
        ['A branch kitchen', 'A **worker node**'],
        ['The branch’s kitchen manager', 'The **kubelet**'],
        ['The stoves that do the actual cooking', 'The **container runtime**'],
      ],
    },
    {
      kind: 'text',
      text: '**Nobody phones anyone. Everyone reads and writes the book through the front desk.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Control plane', meaning: 'The components that store the cluster’s state and make decisions: the API server, etcd, the scheduler and the controller managers.' },
        { term: 'Worker node', meaning: 'A machine that runs your containers. Each one runs a kubelet, a container runtime and usually kube-proxy.' },
        { term: 'Object', meaning: 'A record stored in the cluster, such as a Pod, a node or a Deployment. Components create, read and change objects through the API server.' },
        { term: 'Pod', meaning: 'The smallest thing Kubernetes runs: one or more containers that always run together on one node. It gets its own lesson in [Pods](lesson:pods).' },
        { term: 'Namespace', meaning: 'A named group of objects inside a cluster, a bit like a folder. Acme’s app lives in the `notes` namespace. [Namespaces and RBAC](lesson:namespaces-and-rbac) covers them fully.' },
        { term: 'Watch', meaning: 'A long-lived request to the API server that streams every change to a set of objects as it happens. Components use watches instead of asking again and again.' },
      ],
    },
    { kind: 'heading', text: 'The cluster, one component at a time' },
    {
      kind: 'text',
      text: 'Let’s build a cluster from nothing. Each step adds one component and shows the first thing it says to the API server.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building a cluster, component by component',
        width: 800,
        height: 520,
        nodes: [kubectl, api, hide(etcd), hide(sched), hide(ctrl), hide(ccm), hide(proxy), hide(kubelet), hide(runtime), hide(ctr)],
        edges: allEdges.map((e) => (e.id === 'k-api' ? e : { ...e, hidden: true })),
        groups: [
          { id: 'cpg', label: 'Control plane', x: 145, y: 20, w: 365, h: 490 },
          { id: 'wg', label: 'Worker node: node-2', x: 525, y: 20, w: 265, h: 490, hidden: true },
        ],
        steps: [
          {
            title: 'kube-apiserver: the front door',
            caption: 'The API server serves the Kubernetes API: HTTPS requests to URLs that name objects, such as the Pods in namespace `notes`. Every request, from a person or a program, arrives here first. It checks who’s asking and whether they’re allowed.',
            focus: ['kubectl', 'api'],
            activeEdges: ['k-api'],
            packets: [{ path: ['kubectl', 'api'], label: 'GET pods' }],
            inspect: [
              {
                label: 'HTTP request (simplified)',
                content: 'GET /api/v1/namespaces/notes/pods HTTP/1.1\nHost: 203.0.113.10:6443\nAuthorization: Bearer eyJhbGciOiJSUzI1NiIs…\nAccept: application/json',
              },
            ],
          },
          {
            title: 'etcd: where every object lives',
            caption: 'The API server keeps every object in **etcd**, a consistent key-value store. This is the order book. The API server is the only component that connects to it, so everyone else sees the data through the API server. Here it reads the Pods and answers Dev’s `GET`.',
            show: ['etcd', 'api-etcd'],
            focus: ['kubectl', 'api', 'etcd'],
            activeEdges: ['api-etcd', 'k-api'],
            packets: [
              { path: ['api', 'etcd'], label: 'read', tone: 'data' },
              { path: ['etcd', 'api'], label: 'objects', tone: 'data', delay: 1 },
              { path: ['api', 'kubectl'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [
              {
                label: 'Some keys in etcd',
                language: 'text',
                content: '/registry/namespaces/notes\n/registry/pods/notes/notes-api\n/registry/deployments/notes/notes-api\n/registry/secrets/notes/notes-db\n\nValues are stored in a binary format (protobuf)\nby default, not as YAML.',
              },
            ],
          },
          {
            title: 'kube-scheduler: a node for each new Pod',
            caption: 'The scheduler watches Pods through the API server. When a Pod has no node yet, it drops the nodes that can’t run it and scores the rest. Then it writes its choice, a **binding**, back through the API server. Like the planner, it only writes a name. It starts nothing.',
            show: ['sched', 'sched-api'],
            focus: ['sched', 'api'],
            activeEdges: ['sched-api'],
            packets: [
              { path: ['api', 'sched'], label: 'new Pod', tone: 'event' },
              { path: ['sched', 'api'], label: 'binding', delay: 1 },
              { path: ['api', 'sched'], label: '201 Created', tone: 'response', delay: 2 },
            ],
            inspect: [
              {
                label: 'The binding it sends',
                content: 'POST /api/v1/namespaces/notes/pods/notes-api/binding\n\n{ "apiVersion": "v1", "kind": "Binding",\n  "metadata": { "name": "notes-api" },\n  "target": { "kind": "Node", "name": "node-2" } }',
              },
            ],
          },
          {
            title: 'kube-controller-manager: many control loops',
            caption: 'This one program runs many **controllers**. Each one watches some objects, then creates or changes others so the cluster matches what was asked for. Like the supervisors, they read and write only through the API server.',
            show: ['ctrl', 'ctrl-api'],
            focus: ['ctrl', 'api'],
            activeEdges: ['ctrl-api'],
            packets: [
              { path: ['api', 'ctrl'], label: 'changes', tone: 'event' },
              { path: ['ctrl', 'api'], label: 'create / update', delay: 1 },
              { path: ['api', 'ctrl'], label: 'OK', tone: 'response', delay: 2 },
            ],
            inspect: [
              {
                label: 'A few built-in controllers',
                language: 'text',
                content: 'node controller            notices nodes that go down\nreplicaset controller      keeps N copies of a Pod\ndeployment controller      manages ReplicaSets\njob controller             runs Pods to completion\nendpointslice controller   links Services to Pods\nserviceaccount controller  default account per namespace',
              },
            ],
          },
          {
            title: 'cloud-controller-manager: talks to the cloud',
            caption: 'On a cloud provider, a separate program runs the controllers that need the cloud’s own API. It watches the API server like everyone else, then calls the provider. On your own hardware or laptop, it doesn’t exist.',
            show: ['ccm', 'ccm-api'],
            focus: ['ccm', 'api'],
            activeEdges: ['ccm-api'],
            packets: [{ path: ['api', 'ccm'], label: 'changes', tone: 'event' }],
            inspect: [
              {
                label: 'Its controllers',
                language: 'text',
                content: 'node controller     is a silent node’s VM deleted?\nroute controller    sets up routes in the cloud network\nservice controller  creates cloud load balancers',
              },
            ],
          },
          {
            title: 'A worker node joins',
            caption: 'A new machine starts its **kubelet**, and the kubelet registers a Node object through the API server. From then on it renews a heartbeat record, called a Lease, every 10 seconds by default. That’s how the control plane knows the node is alive.',
            show: ['wg', 'kubelet', 'kubelet-api'],
            focus: ['kubelet', 'api'],
            activeEdges: ['kubelet-api'],
            nodeState: { kubelet: { tone: 'ok', badge: 'Ready' } },
            packets: [{ path: ['kubelet', 'api'], label: 'heartbeat', tone: 'event' }],
            inspect: [{ label: 'The new node appears', content: getNodes }],
          },
          {
            title: 'The kubelet watches for its Pods',
            caption: 'The kubelet opens a watch for Pods whose `spec.nodeName` is its own node. When the scheduler binds a Pod to node-2, the API server pushes that Pod down this open connection within moments.',
            focus: ['api', 'kubelet'],
            activeEdges: ['kubelet-api'],
            packets: [{ path: ['api', 'kubelet'], label: 'Pod notes-api', tone: 'data' }],
            inspect: [
              {
                label: 'The kubelet’s watch (simplified)',
                content: 'GET /api/v1/pods?watch=true\n    &fieldSelector=spec.nodeName%3Dnode-2 HTTP/1.1\nHost: 203.0.113.10:6443',
              },
            ],
          },
          {
            title: 'The container runtime, through CRI',
            caption: 'The kubelet doesn’t run containers itself. It calls the **container runtime**, here containerd, through the **Container Runtime Interface (CRI)**. CRI is a gRPC API: typed function calls sent over a local Unix socket.',
            show: ['runtime', 'kubelet-rt'],
            focus: ['kubelet', 'runtime'],
            activeEdges: ['kubelet-rt'],
            packets: [{ path: ['kubelet', 'runtime'], label: 'CRI calls' }],
            inspect: [
              {
                label: 'CRI calls to start a Pod',
                language: 'text',
                content: 'socket: unix:///run/containerd/containerd.sock\n\nruntime.v1.RuntimeService/RunPodSandbox\nruntime.v1.ImageService/PullImage\nruntime.v1.RuntimeService/CreateContainer\nruntime.v1.RuntimeService/StartContainer',
              },
            ],
          },
          {
            title: 'The container starts',
            caption: 'containerd pulls the image and starts the container through a low-level runtime such as runc. It tells the kubelet the container is running.',
            show: ['ctr', 'rt-ctr'],
            focus: ['kubelet', 'runtime', 'ctr'],
            activeEdges: ['rt-ctr', 'kubelet-rt'],
            nodeState: { ctr: { tone: 'ok', badge: 'running' } },
            packets: [
              { path: ['runtime', 'ctr'], label: 'start' },
              { path: ['runtime', 'kubelet'], label: 'running', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Status flows back',
            caption: 'The kubelet reports the Pod’s new status to the API server, which stores it in etcd. Now `kubectl get pods` shows the Pod as Running.',
            focus: ['kubelet', 'api', 'etcd'],
            activeEdges: ['kubelet-api', 'api-etcd'],
            nodeState: { ctr: { tone: 'ok', badge: 'running' } },
            packets: [
              { path: ['kubelet', 'api'], label: 'PATCH status' },
              { path: ['api', 'etcd'], label: 'store', tone: 'data', delay: 1 },
              { path: ['api', 'kubelet'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [
              {
                label: 'Status report (simplified)',
                content: 'PATCH /api/v1/namespaces/notes/pods/notes-api/status\n\n{ "status": { "phase": "Running",\n              "podIP": "10.244.2.7" } }',
              },
            ],
          },
          {
            title: 'kube-proxy: Service rules on every node',
            caption: '**kube-proxy** watches Services and the Pods behind them. It writes packet-forwarding rules into the node’s kernel, such as iptables or nftables rules, so traffic sent to a Service address reaches a Pod.',
            show: ['proxy', 'proxy-api'],
            focus: ['proxy', 'api'],
            activeEdges: ['proxy-api'],
            packets: [{ path: ['api', 'proxy'], label: 'Service changes', tone: 'event' }],
          },
          {
            title: 'Every arrow points at the API server',
            caption: 'The finished picture is a hub with spokes. No control plane component calls another. Each one reads and writes objects through the API server. The kubelet talks to its local runtime through CRI, and only the API server touches etcd.',
            focus: ['kubectl', 'api', 'etcd', 'sched', 'ctrl', 'ccm', 'proxy', 'kubelet', 'runtime', 'ctr'],
            activeEdges: ['k-api', 'api-etcd', 'sched-api', 'ctrl-api', 'ccm-api', 'kubelet-api', 'proxy-api'],
            inspect: [
              {
                label: 'Who talks to whom',
                language: 'text',
                content: 'kubectl, scheduler, controllers,\nkubelet, kube-proxy  -> kube-apiserver (HTTPS)\nkube-apiserver       -> etcd (only this one)\nkube-apiserver       -> kubelet (logs, exec)\nkubelet              -> container runtime (CRI)',
              },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The control plane' },
    {
      kind: 'text',
      text: '**kube-apiserver** is the front desk. It serves a REST API over HTTPS, on port 6443 by default. Every request passes three checks before anything is stored: **authentication** (who are you?), **authorization** (may you do this?) and **admission** (should this change be accepted, or adjusted first?). Then the object is validated and written to etcd. [kubectl and Your First Pod](lesson:kubectl-and-your-first-pod) follows one request through every stage.\n\nThe API server also serves **watches**, and it keeps an in-memory watch cache so most reads never reach etcd. Apart from that cache, it holds no state of its own. So you can run several copies behind a load balancer: the documentation says it’s "designed to scale horizontally".',
    },
    {
      kind: 'text',
      text: 'Now the order book. **etcd** stores every object in the cluster. It’s a separate open source project: a strongly consistent, distributed key-value store. Production clusters run three or five etcd members, which agree on every write using the **Raft** consensus algorithm. A write succeeds only once a majority of the members has it.\n\nThat rule explains the odd numbers. Three members need two to agree, so one can fail. A fourth member doesn’t help: four need three to agree, so you can still lose only one.\n\nThe Kubernetes documentation says that access to etcd "is equivalent to root permission in the cluster", so ideally only the API server has it. Lose etcd and you lose the cluster’s state, so back it up regularly.',
    },
    {
      kind: 'table',
      caption: 'etcd needs a majority of members to accept writes. Figures from the etcd FAQ.',
      columns: ['etcd members', 'Majority needed', 'Members that can fail'],
      rows: [
        ['1', '1', '0'],
        ['3', '2', '1'],
        ['4', '3', '1'],
        ['5', '3', '2'],
      ],
    },
    {
      kind: 'text',
      text: '**kube-scheduler** is the planner. It assigns each new Pod to a node in two passes. First it **filters**: a node without enough free CPU and memory for the Pod’s requests, for example, is dropped. Then it **scores** the nodes that remain and picks the highest. The documentation calls the final write **binding**. [Scheduling in Depth](lesson:scheduling-in-depth) covers the rules.\n\n**kube-controller-manager** runs the built-in controllers. Each controller is logically a separate process, but the documentation explains that "they are all compiled into a single binary and run in a single process" to keep things simple. [Desired State and Controllers](lesson:desired-state-and-controllers) shows how a controller works.\n\n**cloud-controller-manager** is optional. It runs only the controllers that need a cloud provider’s API, such as the one that creates cloud load balancers.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where the control plane runs',
      text: 'The documentation notes that control plane components "can be run on any machine in the cluster". Setup tools usually put them on dedicated machines that run no user containers. Production clusters spread them over three or more machines.\n\nThe kubeadm setup tool runs them as **static Pods**: the kubelet on each control plane machine starts them from files on its own disk. With a managed service such as EKS, GKE or AKS, the provider runs the control plane, and you never see those machines.',
    },
    { kind: 'heading', text: 'On every worker node' },
    {
      kind: 'text',
      text: 'The **kubelet** is the branch kitchen’s manager. It registers the node, renews its heartbeat Lease, and watches the API server for Pods assigned to the node. For each Pod, it makes sure the containers described are running and healthy, restarts them when they crash, and reports their status. The documentation adds that the kubelet "doesn’t manage containers which were not created by Kubernetes".\n\nTraffic also flows the other way, on port 10250. The API server opens a connection to the kubelet when you fetch a container’s logs, open a shell inside it or forward a port to it.',
    },
    {
      kind: 'text',
      text: 'The **container runtime** is the stove: it pulls images and runs containers. The kubelet talks to it only through the **Container Runtime Interface (CRI)**. CRI is a gRPC protocol, so any runtime that implements it works without changing Kubernetes. containerd and CRI-O are the most common. Since Kubernetes 1.26, the kubelet requires the `v1` version of CRI.\n\nUnder the runtime sits a low-level OCI runtime, usually runc, which asks the Linux kernel to create the isolated process. That’s the same stack Docker uses, as described in [Docker Architecture](lesson:docker/docker-architecture).',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Kubernetes doesn’t need Docker',
      text: 'Kubernetes releases before 1.24 had built-in code, called dockershim, to drive Docker Engine directly. It was removed in 1.24, and clusters now use a CRI runtime such as containerd. Images built with Docker still run unchanged, because they follow the same open OCI image format.',
    },
    {
      kind: 'text',
      text: '**kube-proxy** makes Services work. A Service is a stable address in front of a changing set of Pods, covered in [Services](lesson:services). kube-proxy watches Services and their endpoints, and keeps the node’s packet-forwarding rules up to date. It’s marked optional, because some network plugins replace it with their own implementation.',
    },
    { kind: 'heading', text: 'Add-ons' },
    {
      kind: 'text',
      text: 'A few cluster features are installed as ordinary Kubernetes workloads, usually in the `kube-system` namespace.\n\n**Cluster DNS**, almost always **CoreDNS**, gives every Service a DNS name. The documentation says "all Kubernetes clusters should have cluster DNS". A **network plugin** implements the Container Network Interface (CNI) specification. It gives each Pod an IP address and lets Pods reach each other across nodes. Calico, Cilium and Flannel are well-known examples. [The Kubernetes Networking Model](lesson:kubernetes-networking-model) covers this.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'On a cluster built with kubeadm, you can see most components as Pods. The network plugin’s Pods are left out here.',
      code: systemPods,
    },
    {
      kind: 'text',
      text: 'Read the names and you’ll find the whole cast. The control plane static Pods carry their machine’s name, `cp-1`: etcd, the API server, the controller manager and the scheduler. kube-proxy appears four times, once per node. CoreDNS runs two copies, so cluster DNS survives losing one. The kubelet isn’t in the list at all: it runs directly on each machine, because it’s the thing that starts Pods.',
    },
    {
      kind: 'table',
      caption: 'Every component at a glance.',
      columns: ['Component', 'Runs on', 'Talks to', 'Job'],
      rows: [
        ['kube-apiserver', 'Control plane', 'etcd; serves everyone else', 'Serves the API, checks requests, stores objects, streams changes'],
        ['etcd', 'Control plane (or its own machines)', 'Other etcd members; only the API server connects', 'Stores all cluster data, consistently'],
        ['kube-scheduler', 'Control plane', 'API server', 'Assigns each new Pod to a node'],
        ['kube-controller-manager', 'Control plane', 'API server', 'Runs the built-in control loops'],
        ['cloud-controller-manager', 'Control plane (optional)', 'API server, cloud provider API', 'Nodes, routes and load balancers in the cloud'],
        ['kubelet', 'Every node', 'API server, container runtime', 'Runs the node’s Pods and reports their status'],
        ['Container runtime', 'Every node', 'kubelet (via CRI), image registries', 'Pulls images, runs containers'],
        ['kube-proxy', 'Every node (optional)', 'API server', 'Programs Service forwarding rules'],
        ['CoreDNS, CNI plugin', 'Add-ons, as Pods', 'API server', 'Cluster DNS names; Pod networking'],
      ],
    },
    { kind: 'heading', text: 'When the API server goes down' },
    {
      kind: 'text',
      text: 'Back to Dev’s evening. Hub and spokes has one clear consequence: if the front desk closes, nobody can read or write the book. So what keeps working, and what stops?',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The API server stops: what still works',
        width: 800,
        height: 520,
        nodes: [kubectl, api, etcd, sched, ctrl, kubelet, runtime, ctr],
        edges: allEdges.filter((e) => e.id !== 'ccm-api' && e.id !== 'proxy-api'),
        groups: [
          { id: 'cpg', label: 'Control plane (one machine)', x: 145, y: 20, w: 365, h: 490 },
          { id: 'wg', label: 'Worker node: node-2', x: 525, y: 20, w: 265, h: 490 },
        ],
        steps: [
          {
            title: 'A healthy cluster',
            caption: 'notes-api runs on node-2. The kubelet renews its heartbeat, and the scheduler and controllers hold open watches on the API server.',
            focus: ['api', 'etcd', 'sched', 'ctrl', 'kubelet', 'runtime', 'ctr'],
            activeEdges: ['api-etcd', 'sched-api', 'ctrl-api', 'kubelet-api'],
            loop: true,
            nodeState: { ctr: { tone: 'ok', badge: 'running' } },
            packets: [{ path: ['kubelet', 'api'], label: 'heartbeat', tone: 'event' }],
          },
          {
            title: 'The API server process crashes',
            caption: 'The kube-apiserver process on the control plane machine stops. etcd still holds every object, but nothing else can reach it, because only the API server talks to etcd. The book is safe, and the desk is closed.',
            focus: ['api', 'etcd'],
            nodeState: { api: { tone: 'error', badge: 'down' }, ctr: { tone: 'ok', badge: 'running' } },
          },
          {
            title: 'kubectl stops working',
            caption: 'Dev’s commands fail at once. kubectl has nothing else to talk to.',
            focus: ['kubectl', 'api'],
            activeEdges: ['k-api'],
            nodeState: { api: { tone: 'error', badge: 'down' }, ctr: { tone: 'ok', badge: 'running' } },
            packets: [{ path: ['kubectl', 'api'], label: 'GET pods', tone: 'error' }],
            inspect: [
              {
                label: 'Terminal (line wrapped)',
                content: '$ kubectl get pods -n notes\nThe connection to the server 203.0.113.10:6443 was refused\n- did you specify the right host or port?',
              },
            ],
          },
          {
            title: 'The scheduler and controllers go blind',
            caption: 'Both are still running, but their watches have dropped, so they keep retrying. Until the API server returns, they can’t see new objects or write any decisions.',
            focus: ['sched', 'ctrl', 'api'],
            activeEdges: ['sched-api', 'ctrl-api'],
            nodeState: {
              api: { tone: 'error', badge: 'down' },
              sched: { tone: 'warn', badge: 'retrying' },
              ctrl: { tone: 'warn', badge: 'retrying' },
              ctr: { tone: 'ok', badge: 'running' },
            },
          },
          {
            title: 'Running containers keep serving',
            caption: 'The container on node-2 is a process managed by containerd. It doesn’t need the API server to keep running, so users of notes-api notice nothing.',
            focus: ['runtime', 'ctr'],
            activeEdges: ['rt-ctr'],
            nodeState: { api: { tone: 'error', badge: 'down' }, ctr: { tone: 'ok', badge: 'serving' } },
          },
          {
            title: 'A crash is still restarted locally',
            caption: 'notes-api crashes. The kubelet still knows this node’s Pods from before, so it restarts the container through CRI on its own. Every component keeps doing what it was last told.',
            focus: ['kubelet', 'runtime', 'ctr'],
            activeEdges: ['kubelet-rt', 'rt-ctr'],
            nodeState: { api: { tone: 'error', badge: 'down' }, ctr: { tone: 'warn', badge: 'restarted' } },
            packets: [{ path: ['kubelet', 'runtime', 'ctr'], label: 'restart' }],
          },
          {
            title: 'Nothing new can happen',
            caption: 'The kubelet can’t report status or renew its heartbeat. No new Pods can be created or scheduled. If a node died now, nothing would replace its Pods until the API server returned.',
            focus: ['kubelet', 'api'],
            activeEdges: ['kubelet-api'],
            nodeState: { api: { tone: 'error', badge: 'down' }, kubelet: { tone: 'warn', badge: 'can’t report' }, ctr: { tone: 'ok', badge: 'running' } },
            packets: [{ path: ['kubelet', 'api'], label: 'heartbeat', tone: 'error' }],
          },
          {
            title: 'The API server returns, and everyone reconnects',
            caption: 'The process restarts and reads etcd again. The scheduler and controllers list the current objects, then open new watches from that point. Nothing they missed is lost.',
            focus: ['api', 'etcd', 'sched', 'ctrl'],
            activeEdges: ['api-etcd', 'sched-api', 'ctrl-api'],
            nodeState: { api: { tone: 'ok', badge: 'back' }, ctr: { tone: 'ok', badge: 'running' } },
            packets: [
              { path: ['sched', 'api'], label: 'list + watch' },
              { path: ['ctrl', 'api'], label: 'list + watch', delay: 0.3 },
              { path: ['api', 'sched'], label: 'current objects', tone: 'response', delay: 1 },
              { path: ['api', 'ctrl'], label: 'current objects', tone: 'response', delay: 1.3 },
            ],
          },
          {
            title: 'The kubelet catches up',
            caption: 'The kubelet renews its heartbeat Lease again and reports what happened while the desk was closed: the container restarted once. The API server stores the new status in etcd.',
            focus: ['kubelet', 'api', 'etcd'],
            activeEdges: ['kubelet-api', 'api-etcd'],
            nodeState: { api: { tone: 'ok', badge: 'back' }, kubelet: { tone: 'ok', badge: 'Ready' }, ctr: { tone: 'ok', badge: 'running' } },
            packets: [
              { path: ['kubelet', 'api'], label: 'status: 1 restart' },
              { path: ['api', 'etcd'], label: 'store', tone: 'data', delay: 1 },
              { path: ['api', 'kubelet'], label: '200 OK', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'kubectl works again',
            caption: 'Dev’s command gets an answer. The Pod served users the whole evening, and its restart count is the only trace of the crash. When the front desk closes, the kitchens keep cooking. Only new orders wait.',
            focus: ['kubectl', 'api', 'etcd'],
            activeEdges: ['k-api', 'api-etcd'],
            nodeState: { api: { tone: 'ok', badge: 'back' }, ctr: { tone: 'ok', badge: 'running' } },
            packets: [
              { path: ['kubectl', 'api'], label: 'GET pods' },
              { path: ['api', 'kubectl'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Terminal',
                content: '$ kubectl get pods -n notes\nNAME        READY   STATUS    RESTARTS     AGE\nnotes-api   1/1     Running   1 (6m ago)   3d',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'That explains Dev’s evening: kubectl was refused, yet users noticed nothing. It’s also why production clusters run three or more API servers behind a load balancer, and three or five etcd members. The scheduler and the controller manager run in several copies too, but only one of each is active at a time. The others wait on standby and take over through a leader election, which also uses a Lease object.\n\n**When the front desk closes, the kitchens keep cooking what they already have. Nothing new comes in.**',
    },
    {
      kind: 'think',
      question: 'Why let only the API server talk to etcd? Letting the scheduler read etcd directly would save a hop.',
      answer: 'Because the API server is where the rules live. It authenticates every caller, checks permissions, runs admission and validation, and converts objects between API versions. A component reading etcd directly would skip all of that, and etcd access amounts to root on the cluster. One front door also means one place that streams changes to every watcher from its cache, instead of every component loading etcd. Kubernetes’ own design principles say "Only the apiserver should communicate with etcd/store".',
    },
    {
      kind: 'think',
      question: 'A worker node loses its network connection to the control plane for two minutes. What happens to the Pods already running on it?',
      answer: 'They keep running. The kubelet and the container runtime are on the node itself, so the containers stay up and crashed ones still get restarted. What stops is reporting. The node’s heartbeat Lease isn’t renewed, so after a grace period (50 seconds by default) the control plane marks the node’s status as unknown. Whether its Pods get replaced elsewhere depends on how long the outage lasts, which [Desired State and Controllers](lesson:desired-state-and-controllers) and later lessons explain.',
    },
  ],
  takeaways: [
    'A cluster has a **control plane** (kube-apiserver, etcd, kube-scheduler, kube-controller-manager, optional cloud-controller-manager) and **worker nodes** (kubelet, container runtime, usually kube-proxy).',
    'Every component talks to the **API server**, and only the API server talks to **etcd**. Like staff working from one order book, components watch for changes instead of calling each other.',
    'etcd stores all cluster state and uses **Raft**, so it needs a majority of its members. Run an odd number and back it up.',
    'The scheduler only writes a **binding**. The **kubelet** on that node starts the containers by calling the container runtime through **CRI**.',
    'If the API server is down, running containers keep running, but nothing new can be scheduled, replaced or changed.',
  ],
  explainIt:
    'A Kubernetes cluster has a control plane and worker nodes. The API server is the hub: kubectl, the scheduler, the controllers and every kubelet read and write objects through it, and it’s the only component that talks to etcd. etcd stores the cluster state and uses Raft to stay consistent. The scheduler watches for Pods without a node and writes a binding. Controllers in the controller manager watch objects and create others to match what was asked. On each node, the kubelet watches for Pods bound to it and starts their containers through a CRI runtime such as containerd. kube-proxy programs the rules that make Services work.',
  references: [
    {
      title: 'Cluster Architecture',
      url: 'https://kubernetes.io/docs/concepts/architecture/',
      source: 'Kubernetes documentation',
      note: 'The official description of each control plane and node component, plus the ways a control plane can be deployed.',
    },
    {
      title: 'Kubernetes Components',
      url: 'https://kubernetes.io/docs/concepts/overview/components/',
      source: 'Kubernetes documentation',
      note: 'A one-page summary of every component and the common add-ons.',
    },
    {
      title: 'Container Runtime Interface (CRI)',
      url: 'https://kubernetes.io/docs/concepts/containers/cri/',
      source: 'Kubernetes documentation',
      note: 'How the kubelet talks to container runtimes over gRPC.',
    },
    {
      title: 'FAQ',
      url: 'https://etcd.io/docs/v3.6/faq/',
      source: 'etcd documentation',
      note: 'Why etcd clusters use an odd number of members, and how many failures each size tolerates.',
    },
    {
      title: 'Design Principles',
      url: 'https://github.com/kubernetes/design-proposals-archive/blob/main/architecture/principles.md',
      source: 'Kubernetes project (design archive)',
      note: 'The short list of rules behind the architecture, including "Watch is preferred over polling". Intermediate.',
    },
  ],
});
