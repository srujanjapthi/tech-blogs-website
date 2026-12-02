import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const IMAGE = 'registry.example.com/acme/notes-api:1.4.2';
const UID = '0b6c2f4e-8d1a-4c39-9e57-3a2f6d8b1c04';

/* ---------- Diagram A: through the API server ---------- */

const aKubectl: DiagramNode = {
  id: 'kubectl',
  label: 'kubectl',
  sublabel: 'Dev’s laptop',
  kind: 'user',
  x: 80,
  y: 120,
  w: 125,
  info: 'The kubectl command-line tool. It reads your kubeconfig and your manifest, turns the YAML into JSON, and sends HTTPS requests to the API server.',
};

const aAuthn: DiagramNode = {
  id: 'authn',
  label: 'Authentication',
  sublabel: 'who are you?',
  kind: 'auth',
  x: 285,
  y: 120,
  w: 165,
  info: 'The first stage inside the API server: checking who’s calling. It works out who sent the request from the client certificate or a token. If no method recognizes the caller, the request fails with `401 Unauthorized`.',
};

const aAuthz: DiagramNode = {
  id: 'authz',
  label: 'Authorization',
  sublabel: 'may you do this?',
  kind: 'auth',
  x: 505,
  y: 120,
  w: 165,
  info: 'Checks whether this user may perform this action on this resource, usually with RBAC rules. If every authorizer says no, the request fails with `403 Forbidden`.',
};

const aMutate: DiagramNode = {
  id: 'mutate',
  label: 'Mutating admission',
  sublabel: 'adjust the object',
  kind: 'generic',
  x: 275,
  y: 270,
  w: 190,
  info: 'Admission controllers that may change the incoming object, for example to add a default service account. They run before validation, so the final object is the one that gets checked.',
};

const aValidate: DiagramNode = {
  id: 'validate',
  label: 'Validation',
  sublabel: 'schema + policies',
  kind: 'generic',
  x: 515,
  y: 270,
  w: 190,
  info: 'The API server checks the object against the Pod schema. Then validating admission controllers check cluster policies. Any of them can reject the request.',
};

const aEtcd: DiagramNode = {
  id: 'etcd',
  label: 'etcd',
  sublabel: 'stores it',
  kind: 'database',
  x: 715,
  y: 270,
  w: 130,
  info: 'The order book, where the accepted Pod object is written. Only the API server talks to etcd.',
};

/* ---------- Diagram B: from stored object to running container ---------- */

const bEtcd: DiagramNode = {
  id: 'etcd',
  label: 'etcd',
  kind: 'database',
  x: 165,
  y: 80,
  w: 130,
  info: 'Holds the Pod object. The API server writes every change in this diagram here.',
};

const bApi: DiagramNode = {
  id: 'api',
  label: 'kube-apiserver',
  kind: 'gateway',
  x: 165,
  y: 210,
  w: 170,
  info: 'Streams each change to whoever is watching, and accepts the binding and the status updates.',
};

const bSched: DiagramNode = {
  id: 'sched',
  label: 'kube-scheduler',
  kind: 'service',
  x: 165,
  y: 340,
  w: 160,
  info: 'Watches for Pods with no node, chooses a node for each, and writes a binding.',
};

const bKubelet: DiagramNode = {
  id: 'kubelet',
  label: 'kubelet',
  sublabel: 'on node-2',
  kind: 'worker',
  x: 460,
  y: 100,
  w: 150,
  info: 'Watches for Pods bound to node-2. It drives the container runtime through CRI and reports the Pod’s status back to the API server.',
};

const bRuntime: DiagramNode = {
  id: 'runtime',
  label: 'containerd',
  sublabel: 'via CRI',
  kind: 'generic',
  x: 460,
  y: 220,
  w: 170,
  info: 'The container runtime. It sets up the Pod’s sandbox and network, pulls the image and starts the container, using runc underneath.',
};

const bCtr: DiagramNode = {
  id: 'ctr',
  label: 'notes-api',
  sublabel: 'container',
  kind: 'container',
  x: 460,
  y: 340,
  w: 170,
  hidden: true,
  info: 'The running container: Node.js serving notes-api on port 3000, inside the Pod’s own network address 10.244.2.7.',
};

const bRegistry: DiagramNode = {
  id: 'registry',
  label: 'Registry',
  sublabel: 'registry.example.com',
  kind: 'storage',
  x: 700,
  y: 220,
  w: 180,
  info: 'The image registry that stores Acme’s images. The host name is made up for this example. The runtime downloads any layers the node doesn’t already have.',
};

/* ---------- Code ---------- */

const kubeconfig = `apiVersion: v1
kind: Config
clusters:
  - name: acme-dev
    cluster:
      server: https://203.0.113.10:6443
      certificate-authority-data: LS0tLS1CRUdJTi...   # the cluster's CA certificate
users:
  - name: dev
    user:
      client-certificate-data: LS0tLS1CRUdJTi...      # proves "I am dev"
      client-key-data: LS0tLS1CRUdJTi...
contexts:
  - name: acme-dev
    context:
      cluster: acme-dev
      user: dev
      namespace: notes
current-context: acme-dev`;

const podYaml = `apiVersion: v1                # API group and version (Pods are in the core group, "v1")
kind: Pod                     # what kind of object this is
metadata:                     # identity: name, namespace, labels
  name: notes-api
  namespace: notes
  labels:
    app: notes-api
spec:                         # desired state
  containers:
    - name: notes-api
      image: ${IMAGE}
      ports:
        - containerPort: 3000`;

const runIt = `$ kubectl create namespace notes
namespace/notes created

$ kubectl apply -f pod.yaml
pod/notes-api created

$ kubectl get pods -n notes
NAME        READY   STATUS              RESTARTS   AGE
notes-api   0/1     ContainerCreating   0          2s

$ kubectl get pods -n notes -o wide
NAME        READY   STATUS    RESTARTS   AGE   IP           NODE     NOMINATED NODE   READINESS GATES
notes-api   1/1     Running   0          45s   10.244.2.7   node-2   <none>           <none>

$ kubectl logs notes-api -n notes
notes-api listening on 0.0.0.0:3000`;

const describeIt = `$ kubectl describe pod notes-api -n notes
Name:             notes-api
Namespace:        notes
Priority:         0
Service Account:  default
Node:             node-2/192.168.1.12
Start Time:       Mon, 30 Nov 2026 10:02:14 +0000
Labels:           app=notes-api
Status:           Running
IP:               10.244.2.7
Containers:
  notes-api:
    Image:          ${IMAGE}
    Port:           3000/TCP
    State:          Running
      Started:      Mon, 30 Nov 2026 10:02:19 +0000
    Ready:          True
    Restart Count:  0
...
Events:
  Type    Reason     Age   From               Message
  ----    ------     ----  ----               -------
  Normal  Scheduled  41s   default-scheduler  Successfully assigned notes/notes-api to node-2
  Normal  Pulling    40s   kubelet            Pulling image "${IMAGE}"
  Normal  Pulled     37s   kubelet            Successfully pulled image "${IMAGE}" in 3.218s (3.218s including waiting). Image size: 58723410 bytes.
  Normal  Created    37s   kubelet            Container created
  Normal  Started    37s   kubelet            Container started`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'You type one line, `kubectl apply -f pod.yaml`, and press Enter. Half a second later the terminal prints `pod/notes-api created`. A few seconds after that, a container is running on a machine you’ve never logged in to. What happened in between?\n\nLet’s find out. Dev, Acme’s platform engineer, is going to point `kubectl` at a cluster, write a first manifest and create a Pod from it. Then we’ll follow that one command through every component until the container runs.\n\nTwo quick reminders first. A **container** is an isolated process started from an image ([Your First Container](lesson:docker/your-first-container) shows Docker doing it). A **Pod** is the smallest thing Kubernetes runs: one or more containers that run together on one node. [Pods](lesson:pods) covers them in depth.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'kubectl', meaning: 'The Kubernetes command-line tool. Every kubectl command becomes one or more HTTPS requests to the API server.' },
        { term: 'kubeconfig', meaning: 'A file that tells kubectl which clusters exist, how to log in to each, and which one to use. By default it’s `~/.kube/config`.' },
        { term: 'Context', meaning: 'A named entry in the kubeconfig that combines a cluster, a user and a default namespace.' },
        { term: 'Namespace', meaning: 'A named group of objects inside a cluster, like a folder. Acme’s app lives in `notes`. [Namespaces and RBAC](lesson:namespaces-and-rbac) covers them fully.' },
        { term: 'Manifest', meaning: 'A file, usually YAML, that describes one or more Kubernetes objects. You send it to the cluster with `kubectl apply`.' },
      ],
    },
    { kind: 'heading', text: 'A cluster to practice on' },
    {
      kind: 'text',
      text: 'First you need a cluster to talk to. On a laptop, **kind** runs a whole cluster inside Docker containers, one container per node. **minikube** is another popular choice. At work you’d use a shared cluster, often a managed one such as EKS, GKE or AKS.\n\nThe examples below use Acme’s development cluster. It was built with the kubeadm tool and has one control plane machine, `cp-1`, and three workers, as in [Cluster Architecture](lesson:cluster-architecture). Every command works the same on kind.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Creating a local cluster with kind.',
      code: `# Create a local cluster (needs Docker running)
kind create cluster

# Check that kubectl can reach it
kubectl cluster-info --context kind-kind`,
    },
    {
      kind: 'text',
      text: 'The first command starts the cluster and adds a context named `kind-kind` to your kubeconfig. The second asks that cluster where its control plane is, which proves kubectl can reach it. So what’s a context? Let’s open the file.',
    },
    { kind: 'heading', text: 'kubeconfig and contexts' },
    {
      kind: 'text',
      text: 'kubectl reads `~/.kube/config` by default. You can point it at other files with the `KUBECONFIG` environment variable or the `--kubeconfig` flag. The file has three lists. **clusters** says where each API server is. **users** holds the credentials to present. **contexts** pairs a user with a cluster, plus a default namespace. Finally, `current-context` picks the one kubectl uses.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'Dev’s kubeconfig for the Acme cluster (certificate data shortened). Treat this file like a password: anyone who has it can act as Dev.',
      code: kubeconfig,
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'List contexts, switch between clusters, and change the default namespace of the current context.',
      code: `$ kubectl config get-contexts
CURRENT   NAME        CLUSTER     AUTHINFO    NAMESPACE
*         acme-dev    acme-dev    dev         notes
          kind-kind   kind-kind   kind-kind

$ kubectl config use-context kind-kind
Switched to context "kind-kind".

$ kubectl config use-context acme-dev
Switched to context "acme-dev".

$ kubectl config set-context --current --namespace=notes
Context "acme-dev" modified.`,
    },
    {
      kind: 'text',
      text: 'The `*` marks the current context: right now, every command goes to `acme-dev` as user `dev`. `use-context` moves that star, first to the kind cluster and then back. The last command changes only the default namespace stored in the current context, so you can leave out `-n notes` afterwards.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'Running a command against the wrong cluster is a classic mistake: deleting something in production when you meant the test cluster. Check `kubectl config current-context` before anything destructive, and give contexts clear names.',
    },
    { kind: 'heading', text: 'A first look' },
    {
      kind: 'text',
      text: 'kubectl commands follow one pattern: `kubectl [command] [TYPE] [NAME] [flags]`. For example, `kubectl get pods notes-api -n notes` runs `get` on the Pod named `notes-api` in namespace `notes`. The flag `-n` is short for `--namespace`.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The four nodes of Acme’s development cluster.',
      code: `$ kubectl get nodes
NAME     STATUS   ROLES           AGE   VERSION
cp-1     Ready    control-plane   41d   v1.37.2
node-1   Ready    <none>          41d   v1.37.2
node-2   Ready    <none>          41d   v1.37.2
node-3   Ready    <none>          41d   v1.37.2`,
    },
    {
      kind: 'text',
      text: 'All four machines are `Ready`, and each one’s kubelet runs version 1.37.2. `<none>` under ROLES looks odd, but it’s normal: worker nodes simply have no role label.',
    },
    { kind: 'heading', text: 'Your first manifest' },
    {
      kind: 'text',
      text: 'Every manifest has the same four top-level fields. `apiVersion` names the API group and version the object belongs to. `kind` says what type of object it is. `metadata` identifies it: a name, a namespace and optional **labels**, which are key-value tags. `spec` is the desired state, which you met in [Desired State and Controllers](lesson:desired-state-and-controllers).\n\nYAML is a text format for structured data that uses indentation instead of brackets. Indent with spaces, never tabs. A `-` starts an item in a list, so `containers` is a list with one entry.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'pod.yaml: one Pod running the notes-api image. Kubernetes ignores the comments after #.',
      code: podYaml,
    },
    {
      kind: 'text',
      text: 'One thing trips up almost everyone: `apiVersion` isn’t your app’s version. It’s the version of the Kubernetes API that defines Pods. Pods belong to the core API group, written simply as `v1`. Deployments, which you’ll meet later, are `apps/v1`.\n\n`containerPort` documents the port the app listens on. As with `EXPOSE` in a Dockerfile, the app listens on port 3000 whether or not you list it.',
    },
    { kind: 'heading', text: 'Create it and look at it' },
    {
      kind: 'text',
      text: 'The namespace has to exist before you can create anything in it, so that comes first. Then apply the file and watch the Pod come up.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The full workflow, from an empty namespace to a running Pod.',
      code: runIt,
    },
    {
      kind: 'text',
      text: 'Right after `apply`, the Pod shows `ContainerCreating` and `0/1` ready, because the image is still downloading. By the time the Pod is 45 seconds old, it’s `Running`. `-o wide` adds two useful columns: the Pod’s own IP address and the node it landed on, node-2. The last line is notes-api’s own output: `kubectl logs` shows whatever the container writes to standard output.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: '`kubectl describe` shows the full picture, trimmed here.',
      code: describeIt,
    },
    {
      kind: 'text',
      text: 'The Events section at the bottom is the Pod’s diary. Read it from top to bottom: the **scheduler** assigned the Pod to node-2, then node-2’s **kubelet** pulled the image, created the container and started it. Those are the components from [Cluster Architecture](lesson:cluster-architecture), each leaving a note as it did its job. The next two diagrams show what happened in between, one hop at a time.',
    },
    { kind: 'heading', text: 'What happens after kubectl apply: through the API server' },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Placing an order at the head office',
      text: 'Think back to the restaurant chain’s head office from [Cluster Architecture](lesson:cluster-architecture). When a company books a catering order, the front desk doesn’t just write it down. It runs the order through a few checks first. Only then does it write the order in the order book and hand the caller a receipt.\n\nThe receipt doesn’t mean the food is ready. Nobody has started cooking yet. It only means the order is in the book, where the planner and the branch kitchens will find it.',
    },
    {
      kind: 'table',
      caption: 'Each step at the front desk is a stage inside the API server.',
      columns: ['At the front desk', 'In the API server'],
      rows: [
        ['Checking who’s calling', '**Authentication**'],
        ['Checking they may order on this account', '**Authorization**'],
        ['Filling in blanks, such as "spoons included"', '**Mutating admission**, plus defaults'],
        ['Checking the form is complete and allowed', '**Validation** and validating admission'],
        ['Writing it in the order book', 'Storing the Pod in **etcd**'],
        ['A receipt with an order number', '`201 Created`, with the Pod `Pending`'],
      ],
    },
    {
      kind: 'text',
      text: 'Every write passes these stages in this order. The diagram draws them as separate boxes, but they all run inside the one kube-apiserver process.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'kubectl apply -f pod.yaml, through the API server',
        width: 800,
        height: 380,
        nodes: [aKubectl, aAuthn, aAuthz, aMutate, aValidate, aEtcd],
        edges: [
          { id: 'k-authn', from: 'kubectl', to: 'authn' },
          { id: 'authn-authz', from: 'authn', to: 'authz' },
          { id: 'authz-mutate', from: 'authz', to: 'mutate' },
          { id: 'mutate-validate', from: 'mutate', to: 'validate' },
          { id: 'validate-etcd', from: 'validate', to: 'etcd', both: true },
        ],
        groups: [{ id: 'apiserver', label: 'kube-apiserver (stages inside one process)', x: 160, y: 40, w: 460, h: 320 }],
        steps: [
          {
            title: 'kubectl prepares the request',
            caption: 'kubectl reads the current context from your kubeconfig: the server address, the cluster’s CA certificate and Dev’s client certificate. Then it reads pod.yaml and converts the YAML to JSON.',
            focus: ['kubectl'],
            nodeState: { kubectl: { tone: 'busy', badge: 'preparing' } },
            inspect: [
              {
                label: 'What kubectl has read',
                language: 'text',
                content: 'context:    acme-dev        (~/.kube/config)\nserver:     https://203.0.113.10:6443\nuser:       dev             (client certificate)\nobject:     Pod notes-api in namespace notes\nencoding:   YAML file -> JSON request body',
              },
            ],
          },
          {
            title: 'Does the Pod exist already?',
            caption: '`kubectl apply` first asks for the object. A `404 Not Found` means it’s new, so kubectl will create it. If it existed, kubectl would send only the differences, as a patch.',
            focus: ['kubectl', 'authn'],
            activeEdges: ['k-authn'],
            packets: [
              { path: ['kubectl', 'authn'], label: 'GET pod' },
              { path: ['authn', 'kubectl'], label: '404', tone: 'error', delay: 1 },
            ],
            inspect: [
              {
                label: 'Request and response',
                content: 'GET /api/v1/namespaces/notes/pods/notes-api HTTP/1.1\nHost: 203.0.113.10:6443\n\nHTTP/1.1 404 Not Found',
              },
            ],
          },
          {
            title: 'kubectl sends the create request',
            caption: 'A `POST` to the Pods collection of namespace `notes`, over TLS. The query parameters name kubectl as the field manager, and ask the server to reject unknown fields.',
            focus: ['kubectl', 'authn'],
            activeEdges: ['k-authn'],
            packets: [{ path: ['kubectl', 'authn'], label: 'POST pods' }],
            inspect: [
              {
                label: 'HTTP request (trimmed)',
                content: 'POST /api/v1/namespaces/notes/pods\n     ?fieldManager=kubectl-client-side-apply\n     &fieldValidation=Strict HTTP/1.1\nHost: 203.0.113.10:6443\nContent-Type: application/json\n\n{ "apiVersion": "v1", "kind": "Pod",\n  "metadata": { "name": "notes-api",\n                "namespace": "notes", ... },\n  "spec": { "containers": [ ... ] } }',
              },
            ],
          },
          {
            title: 'Authentication: who is this?',
            caption: 'Dev presented a client certificate during the TLS handshake. The API server trusts it because the cluster’s CA signed it. The certificate’s common name (CN) becomes the user name, and each organization (O) becomes a group.',
            focus: ['authn'],
            nodeState: { authn: { tone: 'ok', badge: 'user: dev' } },
            inspect: [
              {
                label: 'Result',
                language: 'text',
                content: 'client certificate\n  subject: CN=dev, O=acme-platform\n\n-> user:   dev\n-> groups: acme-platform, system:authenticated\n\nno valid credentials -> 401 Unauthorized',
              },
            ],
          },
          {
            title: 'Authorization: may dev do this?',
            caption: 'The request becomes a question: may user `dev` **create** **pods** in namespace `notes`? Role-based access control (RBAC) rules answer it. You can ask the same question yourself with `kubectl auth can-i`.',
            focus: ['authn', 'authz'],
            activeEdges: ['authn-authz'],
            nodeState: { authz: { tone: 'ok', badge: 'allowed' } },
            packets: [{ path: ['authn', 'authz'], label: 'user: dev' }],
            inspect: [
              { label: 'The same check, from a terminal', content: '$ kubectl auth can-i create pods -n notes\nyes' },
              { label: 'If the answer were no', language: 'text', content: '403 Forbidden' },
            ],
          },
          {
            title: 'Mutating admission: adjust the object',
            caption: 'Admission controllers may change the object before it’s stored. The ServiceAccount admission plugin sets the Pod’s service account to `default`. DefaultTolerationSeconds adds two 5-minute tolerations. Fields you left out also get defaults, such as `restartPolicy: Always`.',
            focus: ['authz', 'mutate'],
            activeEdges: ['authz-mutate'],
            nodeState: { mutate: { tone: 'busy', badge: 'fields added' } },
            packets: [{ path: ['authz', 'mutate'], label: 'Pod' }],
            inspect: [
              {
                label: 'Fields added (trimmed)',
                language: 'yaml',
                content: 'spec:\n  restartPolicy: Always          # default\n  serviceAccountName: default    # ServiceAccount\n  tolerations:                   # DefaultTolerationSeconds\n  - key: node.kubernetes.io/not-ready\n    operator: Exists\n    effect: NoExecute\n    tolerationSeconds: 300\n  - key: node.kubernetes.io/unreachable\n    operator: Exists\n    effect: NoExecute\n    tolerationSeconds: 300',
              },
            ],
          },
          {
            title: 'Validation: is the object allowed?',
            caption: 'The API server checks the final object against the Pod schema. Then validating admission controllers check policies. NamespaceLifecycle, for example, rejects objects in a namespace that doesn’t exist. Any failure stops the request here.',
            focus: ['mutate', 'validate'],
            activeEdges: ['mutate-validate'],
            nodeState: { validate: { tone: 'ok', badge: 'accepted' } },
            packets: [{ path: ['mutate', 'validate'], label: 'Pod' }],
            inspect: [
              {
                label: 'Checks (simplified)',
                language: 'text',
                content: 'schema    required fields, correct types,\n          no unknown fields (Strict)\npolicies  NamespaceLifecycle: namespace "notes" exists\n          PodSecurity: allowed in this namespace\nresult    accepted',
              },
            ],
          },
          {
            title: 'The Pod is written to etcd',
            caption: 'The API server gives the Pod a unique ID and stores it in etcd. The write gets a new revision number, which becomes the Pod’s `resourceVersion`. Now the watchers will hear about it.',
            focus: ['validate', 'etcd'],
            activeEdges: ['validate-etcd'],
            nodeState: { etcd: { tone: 'ok', badge: 'stored' } },
            packets: [
              { path: ['validate', 'etcd'], label: 'write', tone: 'data' },
              { path: ['etcd', 'validate'], label: 'ok', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'In etcd',
                language: 'text',
                content: `key:       /registry/pods/notes/notes-api\nvalue:     the Pod object, encoded as protobuf\nuid:       ${UID}\nrevision:  48311  (the Pod's resourceVersion)`,
              },
            ],
          },
          {
            title: '201 Created',
            caption: 'The API server returns the stored object: the receipt. Its phase is `Pending`, which means it exists, but no node has been chosen and nothing is running yet. kubectl prints one line and exits.',
            focus: ['kubectl', 'authn'],
            activeEdges: ['k-authn'],
            nodeState: { kubectl: { tone: 'ok', badge: 'created' } },
            packets: [{ path: ['authn', 'kubectl'], label: '201 Created', tone: 'response' }],
            inspect: [
              {
                label: 'HTTP response (trimmed)',
                content: `HTTP/1.1 201 Created\nContent-Type: application/json\n\n{ "kind": "Pod", "apiVersion": "v1",\n  "metadata": { "name": "notes-api",\n    "uid": "${UID}",\n    "resourceVersion": "48311" },\n  "status": { "phase": "Pending" } }`,
              },
              { label: 'Terminal', content: '$ kubectl apply -f pod.yaml\npod/notes-api created' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'kubectl’s part is over, but nothing is running yet. The request only changed the desired state. Everything that follows is done by components that watch the API server, as in [Desired State and Controllers](lesson:desired-state-and-controllers).\n\n**`pod/notes-api created` is a receipt, not a running app.**',
    },
    { kind: 'heading', text: 'What happens next: from stored object to running container' },
    {
      kind: 'diagram',
      diagram: {
        title: 'From a Pending Pod to a running container',
        width: 800,
        height: 420,
        nodes: [bEtcd, bApi, bSched, bKubelet, bRuntime, bCtr, bRegistry],
        edges: [
          { id: 'api-etcd', from: 'api', to: 'etcd', both: true },
          { id: 'sched-api', from: 'sched', to: 'api', both: true },
          { id: 'api-kubelet', from: 'api', to: 'kubelet', both: true },
          { id: 'kubelet-rt', from: 'kubelet', to: 'runtime' },
          { id: 'rt-ctr', from: 'runtime', to: 'ctr', hidden: true },
          { id: 'rt-reg', from: 'runtime', to: 'registry', both: true },
        ],
        groups: [
          { id: 'cpg', label: 'Control plane', x: 20, y: 30, w: 290, h: 370 },
          { id: 'wg', label: 'Worker node: node-2', x: 330, y: 30, w: 260, h: 370 },
        ],
        steps: [
          {
            title: 'The scheduler hears about a new Pod',
            caption: 'The scheduler’s watch delivers an `ADDED` event for notes-api. The Pod has no `spec.nodeName`, so it joins the scheduler’s queue.',
            focus: ['api', 'sched'],
            activeEdges: ['sched-api'],
            packets: [{ path: ['api', 'sched'], label: 'ADDED notes-api', tone: 'event' }],
            inspect: [
              {
                label: 'Watch event (trimmed)',
                content: '{ "type": "ADDED",\n  "object": { "kind": "Pod",\n    "metadata": { "name": "notes-api",\n                  "namespace": "notes" },\n    "spec": { "containers": [ ... ] },\n    "status": { "phase": "Pending" } } }',
              },
            ],
          },
          {
            title: 'Filter, then score',
            caption: 'Filtering drops the nodes that can’t run the Pod. cp-1 carries a **taint**, a mark that keeps ordinary Pods off control plane machines. The scheduler then scores the remaining workers and picks the best one.',
            focus: ['sched'],
            nodeState: { sched: { tone: 'busy', badge: 'choosing' } },
            inspect: [
              {
                label: 'Scheduling decision (simplified)',
                language: 'text',
                content: 'filter: can the node run this Pod at all?\n  cp-1    no   (control-plane taint)\n  node-1  yes\n  node-2  yes\n  node-3  yes\n\nscore: which feasible node is best?\n  node-2 scores highest -> chosen',
              },
            ],
          },
          {
            title: 'The binding is written',
            caption: 'The scheduler posts a Binding to the API server. The API server sets the Pod’s `spec.nodeName` to node-2 and stores the change in etcd. This is the "Scheduled" event you saw in `describe`.',
            focus: ['sched', 'api', 'etcd'],
            activeEdges: ['sched-api', 'api-etcd'],
            packets: [
              { path: ['sched', 'api'], label: 'binding' },
              { path: ['api', 'etcd'], label: 'nodeName', tone: 'data', delay: 1 },
              { path: ['api', 'sched'], label: '201 Created', tone: 'response', delay: 2 },
            ],
            inspect: [
              {
                label: 'HTTP request',
                content: 'POST /api/v1/namespaces/notes/pods/notes-api/binding\n\n{ "apiVersion": "v1", "kind": "Binding",\n  "metadata": { "name": "notes-api" },\n  "target": { "kind": "Node", "name": "node-2" } }',
              },
              { label: 'Event recorded', language: 'text', content: 'Scheduled  default-scheduler\nSuccessfully assigned notes/notes-api to node-2' },
            ],
          },
          {
            title: 'node-2’s kubelet gets the Pod',
            caption: 'The kubelet on node-2 watches for Pods whose `spec.nodeName` is node-2. The change arrives on that watch within moments. No component told the kubelet directly.',
            focus: ['api', 'kubelet'],
            activeEdges: ['api-kubelet'],
            nodeState: { kubelet: { tone: 'busy', badge: 'new Pod' } },
            packets: [{ path: ['api', 'kubelet'], label: 'Pod notes-api', tone: 'data' }],
          },
          {
            title: 'Create the Pod sandbox',
            caption: 'The kubelet calls `RunPodSandbox` over CRI. containerd creates the Pod’s shared environment, including its network namespace. It runs the network (CNI) plugin, which gives the Pod its own IP address.',
            focus: ['kubelet', 'runtime'],
            activeEdges: ['kubelet-rt'],
            nodeState: { runtime: { tone: 'busy', badge: 'sandbox' } },
            packets: [
              { path: ['kubelet', 'runtime'], label: 'RunPodSandbox' },
              { path: ['runtime', 'kubelet'], label: 'sandbox ready', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'CRI call (simplified)',
                language: 'text',
                content: 'runtime.v1.RuntimeService/RunPodSandbox\n  pod:      notes/notes-api\n  network:  CNI plugin assigns 10.244.2.7\n  result:   sandbox ready',
              },
            ],
          },
          {
            title: 'Pull the image',
            caption: 'The image isn’t on node-2 yet, so the kubelet calls `PullImage`. containerd downloads the image’s layers from the registry and checks each one against its hash.',
            focus: ['kubelet', 'runtime', 'registry'],
            activeEdges: ['kubelet-rt', 'rt-reg'],
            nodeState: { runtime: { tone: 'busy', badge: 'pulling' } },
            packets: [
              { path: ['kubelet', 'runtime'], label: 'PullImage' },
              { path: ['runtime', 'registry'], label: 'GET manifest', delay: 1 },
              { path: ['registry', 'runtime'], label: 'layers', tone: 'response', delay: 2 },
              { path: ['runtime', 'kubelet'], label: 'image pulled', tone: 'response', delay: 3 },
            ],
            inspect: [
              {
                label: 'Events (wrapped)',
                language: 'text',
                content: `Pulling  kubelet  Pulling image\n  "${IMAGE}"\nPulled   kubelet  Successfully pulled image\n  "${IMAGE}"\n  in 3.218s (3.218s including waiting).\n  Image size: 58723410 bytes.`,
              },
            ],
          },
          {
            title: 'Create and start the container',
            caption: 'The kubelet calls `CreateContainer`, then `StartContainer`. containerd uses runc to start `node dist/server.js` as an isolated process inside the sandbox, and the app begins listening on port 3000.',
            show: ['ctr', 'rt-ctr'],
            focus: ['kubelet', 'runtime', 'ctr'],
            activeEdges: ['kubelet-rt', 'rt-ctr'],
            nodeState: { ctr: { tone: 'ok', badge: 'running', note: '10.244.2.7:3000' } },
            packets: [
              { path: ['kubelet', 'runtime'], label: 'Create + Start' },
              { path: ['runtime', 'ctr'], label: 'start', delay: 1 },
              { path: ['runtime', 'kubelet'], label: 'started', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Events', language: 'text', content: 'Created  kubelet  Container created\nStarted  kubelet  Container started' }],
          },
          {
            title: 'Status flows back',
            caption: 'The kubelet reports the new status to the API server, which stores it in etcd. The Pod’s phase is now `Running`, with its IP and the container’s state.',
            focus: ['kubelet', 'api', 'etcd'],
            activeEdges: ['api-kubelet', 'api-etcd'],
            nodeState: { ctr: { tone: 'ok', badge: 'running', note: '10.244.2.7:3000' } },
            packets: [
              { path: ['kubelet', 'api'], label: 'PATCH status', tone: 'response' },
              { path: ['api', 'etcd'], label: 'status', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'HTTP request (trimmed)',
                content: 'PATCH /api/v1/namespaces/notes/pods/notes-api/status\n\n{ "status": {\n    "phase": "Running",\n    "podIP": "10.244.2.7",\n    "containerStatuses": [ {\n      "name": "notes-api",\n      "ready": true,\n      "restartCount": 0,\n      "state": { "running": {\n        "startedAt": "2026-11-30T10:02:19Z" } } } ] } }',
              },
            ],
          },
          {
            title: 'Dev sees it running',
            caption: 'When Dev runs `kubectl get pods`, the API server answers from the status the kubelet just reported. One `apply`, five components, each doing one job.',
            focus: ['api', 'kubelet', 'ctr'],
            nodeState: { ctr: { tone: 'ok', badge: 'running', note: '10.244.2.7:3000' } },
            inspect: [
              {
                label: 'kubectl get pods -o wide',
                content: '(columns trimmed)\nNAME        READY   STATUS    IP           NODE\nnotes-api   1/1     Running   10.244.2.7   node-2',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'See the requests yourself',
      text: 'Add `-v=6` to any kubectl command to print the requests it sends. `-v=7` adds the request headers, and `-v=8` the request bodies. Try `kubectl apply -f pod.yaml -v=6` and you’ll see the `GET` and the `POST` from the first diagram.',
    },
    {
      kind: 'table',
      caption: 'Everyday commands and the API requests behind them. Every one goes to the API server.',
      columns: ['Command', 'What it does', 'Request to the API server'],
      rows: [
        ['`kubectl get pods -n notes`', 'List Pods in a namespace', '`GET /api/v1/namespaces/notes/pods`'],
        ['`kubectl apply -f pod.yaml`', 'Create, or update to match the file', '`GET` the object, then `POST` (new) or `PATCH` (changed)'],
        ['`kubectl describe pod notes-api`', 'Details plus recent Events', '`GET` the Pod, then a list of its Events'],
        ['`kubectl logs notes-api`', 'The container’s output', '`GET …/pods/notes-api/log`. The API server fetches it from the kubelet.'],
        ['`kubectl delete pod notes-api`', 'Delete the Pod', '`DELETE /api/v1/namespaces/notes/pods/notes-api`'],
      ],
    },
    { kind: 'heading', text: 'Clean up' },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Delete everything defined in the file. kubectl waits until the Pod is gone.',
      code: `$ kubectl delete -f pod.yaml
pod "notes-api" deleted from notes namespace`,
    },
    {
      kind: 'think',
      question: 'Dev types the tag `1.4.20` instead of `1.4.2` and applies the file. Which stage rejects it?',
      answer: 'None of the API server stages. To the API server, the image is just a string, so authentication, authorization, admission and validation all pass, and the Pod is stored and scheduled. The problem shows up on the node: the kubelet’s pull fails because that tag doesn’t exist. The Pod stays `Pending`, its status shows `ErrImagePull` and then `ImagePullBackOff`, and `kubectl describe` shows a "Failed to pull image" event. [Debugging and Observability](lesson:debugging-and-observability) covers this case.',
    },
    {
      kind: 'think',
      question: 'Dev forgot to run `kubectl create namespace notes` before applying pod.yaml. Where does the request stop, and has anything been stored?',
      answer: 'It stops in admission, inside the API server. The NamespaceLifecycle admission controller rejects requests for a namespace that doesn’t exist, and kubectl prints an error saying the namespace wasn’t found. Admission runs before the write, so nothing reaches etcd, and no other component ever hears about the Pod. No receipt, no order in the book.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Pods on their own aren’t self-healing',
      text: 'If node-2 died, this Pod wouldn’t be recreated elsewhere. A Pod is bound to one node for its whole life, and no controller owns this one. Real apps create Pods through a Deployment, which you’ll meet in [ReplicaSets and Deployments](lesson:replicasets-and-deployments).',
    },
  ],
  takeaways: [
    'kubectl reads the **kubeconfig** (`~/.kube/config`): clusters, users and **contexts**. The current context decides which cluster you’re talking to.',
    'A manifest has four top-level fields: `apiVersion`, `kind`, `metadata` and `spec`.',
    'In the API server, every write passes **authentication** (401 if unknown), **authorization** (403 if not allowed), **admission** and **validation** before it’s stored in **etcd**.',
    '`kubectl apply` only records desired state: `201 Created` is a receipt. The **scheduler** binds the Pod to a node, and that node’s **kubelet** creates the sandbox, pulls the image and starts the container through **CRI**.',
    '`kubectl describe` Events tell the whole story: Scheduled, Pulling, Pulled, Created, Started.',
  ],
  explainIt:
    'When I run kubectl apply on a Pod manifest, kubectl uses my kubeconfig context to send a POST to the API server. The API server authenticates me, checks RBAC, runs mutating admission, validates the object and runs validating admission. Then it stores the Pod in etcd and returns 201 with the Pod in Pending. That’s a receipt: nothing runs yet. The scheduler sees a Pod without a node, filters and scores nodes, and writes a binding. The kubelet on that node sees the Pod on its watch. Through CRI it asks containerd to create the sandbox, pull the image and start the container, then reports Running back to the API server.',
  references: [
    {
      title: 'Command line tool (kubectl)',
      url: 'https://kubernetes.io/docs/reference/kubectl/',
      source: 'Kubernetes documentation',
      note: 'kubectl syntax, output formats and the kubeconfig lookup order.',
    },
    {
      title: 'Organizing Cluster Access Using kubeconfig Files',
      url: 'https://kubernetes.io/docs/concepts/configuration/organize-cluster-access-kubeconfig/',
      source: 'Kubernetes documentation',
      note: 'Clusters, users, contexts and the KUBECONFIG variable.',
    },
    {
      title: 'Controlling Access to the Kubernetes API',
      url: 'https://kubernetes.io/docs/concepts/security/controlling-access/',
      source: 'Kubernetes documentation',
      note: 'The authentication, authorization and admission stages every request passes through.',
    },
    {
      title: 'Admission Control in Kubernetes',
      url: 'https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/',
      source: 'Kubernetes documentation',
      note: 'What each built-in admission controller does, and which are on by default. Intermediate.',
    },
    {
      title: 'kind',
      url: 'https://kind.sigs.k8s.io/',
      source: 'Kubernetes SIGs',
      note: 'Run a local Kubernetes cluster in Docker containers for practice.',
    },
  ],
});
