import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

/* ------------------------------------------------------------------ */
/* Diagram 1: the request path                                          */
/* ------------------------------------------------------------------ */

const pathNodes: DiagramNode[] = [
  {
    id: 'dns',
    label: 'DNS',
    sublabel: 'resolver',
    kind: 'dns',
    x: 80,
    y: 70,
    w: 120,
    info: 'Turns `notes.example.com` into an IP address. The DNS record points at the public IP of the cloud load balancer in front of the gateway ([IP addresses and DNS](lesson:system-design/ip-addresses-and-dns)).',
  },
  {
    id: 'browser',
    label: 'Browser',
    sublabel: 'a notes user',
    kind: 'browser',
    x: 80,
    y: 200,
    w: 130,
    info: 'Someone using the notes web app. Every request goes to `https://notes.example.com`, and the browser only ever talks to the public load balancer.',
  },
  {
    id: 'lb',
    label: 'Cloud LB',
    sublabel: '203.0.113.30',
    kind: 'loadbalancer',
    x: 255,
    y: 200,
    w: 130,
    info: 'A cloud load balancer with a public IP, created for the gateway’s Service of type LoadBalancer. In this setup it forwards TCP connections to the gateway proxy Pods without decrypting them.',
  },
  {
    id: 'gw',
    label: 'Gateway',
    sublabel: 'TLS ends here',
    kind: 'gateway',
    x: 450,
    y: 200,
    w: 140,
    info: 'The proxy Pods of the gateway controller, configured by the `public` Gateway in the `infra` namespace (owned by the platform team) and the `notes-api` HTTPRoute (owned by the app team). They terminate TLS, match the host and path, and pick a backend ([Ingress and Gateway API](lesson:ingress-and-gateway-api)).',
  },
  {
    id: 'svc',
    label: 'Service',
    sublabel: 'notes-api:80',
    kind: 'service',
    x: 650,
    y: 200,
    w: 140,
    info: 'The `notes-api` Service. Its selector `app: notes-api` decides which Pods are backends, and its EndpointSlices list only the Pods that are Ready ([Services](lesson:services)).',
  },
  {
    id: 'pods',
    label: 'notes-api',
    sublabel: '3 to 10 Pods',
    kind: 'container',
    x: 650,
    y: 320,
    w: 160,
    info: 'The Node.js API, run by the `notes-api` Deployment. The HPA keeps between 3 and 10 of them, spread across nodes. They are stateless: all data lives in Postgres.',
  },
  {
    id: 'db',
    label: 'Postgres',
    sublabel: 'managed service',
    kind: 'database',
    x: 255,
    y: 320,
    w: 160,
    info: 'A managed PostgreSQL 17 database from the cloud provider, reachable only on a private network. The provider handles replication, backups and minor-version patches. The Pods find it through `DATABASE_URL`.',
  },
];

const pathEdges: DiagramEdge[] = [
  { id: 'b-dns', from: 'browser', to: 'dns' },
  { id: 'b-lb', from: 'browser', to: 'lb' },
  { id: 'lb-gw', from: 'lb', to: 'gw' },
  { id: 'gw-svc', from: 'gw', to: 'svc' },
  { id: 'svc-pods', from: 'svc', to: 'pods' },
  { id: 'pods-db', from: 'pods', to: 'db' },
];

/* ------------------------------------------------------------------ */
/* Diagram 2: autoscaling, then draining a node                         */
/* ------------------------------------------------------------------ */

const pod = (id: string, label: string, x: number, y: number, info: string, hidden = false): DiagramNode => ({
  id,
  label,
  kind: 'container',
  x,
  y,
  w: 130,
  hidden,
  info,
});

const drainNodes: DiagramNode[] = [
  {
    id: 'hpa',
    label: 'HPA',
    sublabel: 'target CPU 70%',
    kind: 'monitor',
    x: 110,
    y: 70,
    w: 180,
    info: 'The `notes-api` HorizontalPodAutoscaler. Every 15 seconds by default it reads average CPU use from metrics-server, compares it with 70% of the CPU request, and sets the Deployment’s replica count between 3 and 10 ([autoscaling](lesson:autoscaling)).',
  },
  {
    id: 'deploy',
    label: 'Deployment',
    sublabel: 'notes-api',
    kind: 'service',
    x: 110,
    y: 170,
    w: 180,
    info: 'The `notes-api` Deployment and its ReplicaSet. Whenever a Pod disappears, for any reason, the ReplicaSet creates a replacement to get back to the desired count.',
  },
  {
    id: 'evict',
    label: 'Eviction API',
    sublabel: 'checks the PDB',
    kind: 'auth',
    x: 110,
    y: 270,
    w: 180,
    info: 'The eviction endpoint of the API server. Before it deletes a Pod for a voluntary disruption, it checks the PodDisruptionBudget. It answers `200 OK` if the budget allows it, or `429 Too Many Requests` if not.',
  },
  {
    id: 'dev',
    label: 'Dev',
    sublabel: 'kubectl drain node-1',
    kind: 'user',
    x: 110,
    y: 370,
    w: 180,
    info: 'Dev, the platform engineer, needs to upgrade node-1. `kubectl drain` marks the node unschedulable, then asks the Eviction API to remove each Pod on it, retrying any refusals.',
  },
  pod('a', 'Pod A', 315, 110, 'A `notes-api` Pod on node-1. It will be evicted when the node is drained.'),
  pod('d', 'Pod D', 315, 200, 'The fourth Pod, added by the HPA when load rose. The scheduler placed it on node-1.', true),
  pod('b', 'Pod B', 500, 110, 'A `notes-api` Pod on node-2. It keeps serving throughout the drain.'),
  pod('a2', 'Pod E', 500, 200, 'The replacement the ReplicaSet creates after Pod A is evicted. node-1 is cordoned, so the scheduler places it on node-2.', true),
  pod('c', 'Pod C', 685, 110, 'A `notes-api` Pod on node-3. It keeps serving throughout the drain.'),
  pod('d2', 'Pod F', 685, 200, 'The replacement for Pod D, scheduled on node-3.', true),
];

const drainEdges: DiagramEdge[] = [
  { id: 'hpa-deploy', from: 'hpa', to: 'deploy' },
  { id: 'dev-evict', from: 'dev', to: 'evict' },
];

const nodeGroups = [
  { id: 'node1', label: 'node-1', x: 230, y: 40, w: 170, h: 220 },
  { id: 'node2', label: 'node-2', x: 415, y: 40, w: 170, h: 220 },
  { id: 'node3', label: 'node-3', x: 600, y: 40, w: 170, h: 220 },
];

/* ------------------------------------------------------------------ */
/* Diagram 3: a bad release and a Git revert                            */
/* ------------------------------------------------------------------ */

const releaseNodes: DiagramNode[] = [
  {
    id: 'config',
    label: 'Config repo',
    sublabel: 'notes-config',
    kind: 'git',
    x: 110,
    y: 80,
    w: 150,
    info: 'The Git repository with the manifests from this lesson. Its `main` branch is the desired state of production ([GitOps](lesson:gitops-and-delivery)).',
  },
  {
    id: 'dev',
    label: 'Dev',
    sublabel: 'platform engineer',
    kind: 'user',
    x: 110,
    y: 250,
    w: 160,
    info: 'Dev, on call for the notes app. In a GitOps cluster they fix production by changing Git, not by running `kubectl` against live objects.',
  },
  {
    id: 'argo',
    label: 'Argo CD',
    sublabel: 'auto-sync on',
    kind: 'service',
    x: 340,
    y: 80,
    w: 150,
    info: 'Argo CD, with automated sync, prune and self-heal turned on for the `notes-api` Application. It applies whatever `main` says.',
  },
  {
    id: 'deploy',
    label: 'Deployment',
    sublabel: 'notes-api',
    kind: 'service',
    x: 340,
    y: 250,
    w: 150,
    info: 'The `notes-api` Deployment, with `maxSurge: 1` and `maxUnavailable: 0`. A new Pod template creates a new ReplicaSet, and old Pods are only removed after new ones are Ready.',
  },
  {
    id: 'rsOld',
    label: 'ReplicaSet 1.4.2',
    sublabel: '3 Pods',
    kind: 'container',
    x: 630,
    y: 150,
    w: 180,
    info: 'The ReplicaSet for the current version, 1.4.2. Its Pods are Ready, so they are the only endpoints of the Service.',
  },
  {
    id: 'rsNew',
    label: 'ReplicaSet 1.5.0',
    sublabel: 'new version',
    kind: 'container',
    x: 630,
    y: 310,
    w: 180,
    hidden: true,
    info: 'The ReplicaSet the Deployment creates for the new Pod template with image 1.5.0.',
  },
];

const releaseEdges: DiagramEdge[] = [
  { id: 'dev-config', from: 'dev', to: 'config' },
  { id: 'config-argo', from: 'config', to: 'argo' },
  { id: 'argo-deploy', from: 'argo', to: 'deploy' },
  { id: 'deploy-old', from: 'deploy', to: 'rsOld' },
  { id: 'deploy-new', from: 'deploy', to: 'rsNew', hidden: true },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: '9:00 am. Dev has one card on the team board: *Run notes in production on Kubernetes by this evening.* The app is ready. The [Docker course project](lesson:docker/project-containerize-a-web-app) built and pushed `registry.example.com/acme/notes-api:1.4.2`. By tonight, `https://notes.example.com` should be serving real users.\n\nGetting a container to run takes five minutes. Getting it to keep running through a busy afternoon, a node upgrade and a bad release, without users noticing, takes a day of careful decisions. Here’s that day, hour by hour.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Deployment', meaning: 'The object that keeps a number of identical Pods running and replaces them gradually when the image changes.' },
        { term: 'Service', meaning: 'One stable name and address in front of a changing set of Pods.' },
        { term: 'Ingress', meaning: 'Rules that route outside HTTP traffic by host name and path to Services, usually with TLS.' },
        { term: 'ExternalSecret', meaning: 'An object from the External Secrets Operator that copies a password from a secret manager into a Kubernetes Secret.' },
        { term: 'HorizontalPodAutoscaler', meaning: 'Adds or removes Pods to keep a measure, such as CPU use, near a target.' },
        { term: 'PodDisruptionBudget', meaning: 'A rule for voluntary disruptions, such as draining a node: how many Pods must stay available at once.' },
      ],
    },
    { kind: 'heading', text: '9:00 am: what “done” means' },
    {
      kind: 'text',
      text: 'Dev starts by writing down what has to be true by evening. Each line will turn into a setting somewhere in the manifests.',
    },
    {
      kind: 'table',
      caption: 'What “done” means for this deployment. Redis caching, multiple regions and the CI pipeline itself are out of scope.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', 'Serve the notes API (`GET /notes`, `POST /notes`, `GET /healthz`, `GET /readyz`) at `https://notes.example.com`.'],
        ['Availability', 'Losing one Pod or one node must not cause an outage. Deploys and node maintenance cause no downtime.'],
        ['Scale', 'At least 3 Pods at all times, growing automatically to 10 under load.'],
        ['Security', 'TLS for all public traffic. Containers run as non-root with the **restricted** Pod Security Standard. No secrets in Git or in the image.'],
        ['Data', 'Notes are stored durably in PostgreSQL 17, with backups, and survive the loss of the whole cluster.'],
        ['Operations', 'Every change goes through Git ([GitOps](lesson:gitops-and-delivery)). A bad release can be rolled back in minutes.'],
      ],
    },
    {
      kind: 'text',
      text: 'Dev doesn’t start from an empty cluster. The platform team has already installed the shared pieces that many apps use, so Dev’s job is to write the manifests for the app itself and plug into these:',
    },
    {
      kind: 'list',
      items: [
        'A cluster with at least three worker nodes, plus metrics-server so the HPA has CPU numbers.',
        'A Gateway API controller and the shared Gateway `public` in the `infra` namespace, of GatewayClass `external`, from [Ingress and the Gateway API](lesson:ingress-and-gateway-api). Its TLS certificate for `notes.example.com` is kept up to date by cert-manager.',
        'External Secrets Operator with a `ClusterSecretStore` called `cloud-secrets` that reads from the cloud provider’s secret manager.',
        'Argo CD, watching the `notes-config` repository.',
        'A managed PostgreSQL 17 instance on a private network, with its connection string stored in the secret manager.',
      ],
    },
    {
      kind: 'think',
      question: 'Kubernetes restarts crashed containers on its own. Which of the requirements above does it **not** meet unless you configure something?',
      answer:
        'Almost all of them. Without an HPA nothing scales. Without spreading, all Pods may land on one node, so a node failure becomes an outage. Without a PodDisruptionBudget, draining a node can evict every replica at once. Without probes, traffic reaches Pods that aren’t ready. Without a securityContext, the container may run as root. Kubernetes gives you the mechanisms; the manifests decide whether the requirements are met.',
    },
    { kind: 'heading', text: '9:30 am: sketch the path of one request' },
    {
      kind: 'text',
      text: 'Before writing any YAML, Dev sketches the path one request will take once everything is live, from the browser to the database and back. Each box will be configured by one object, so the sketch doubles as the to-do list for the rest of the morning.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'GET https://notes.example.com/notes',
        width: 800,
        height: 410,
        nodes: pathNodes,
        edges: pathEdges,
        groups: [{ id: 'cluster', label: 'Kubernetes cluster', x: 360, y: 130, w: 430, h: 250 }],
        steps: [
          {
            title: 'The browser looks up the name',
            caption: 'The browser asks DNS for `notes.example.com` and gets the public IP of the cloud load balancer. Nothing inside the cluster is involved yet.',
            focus: ['browser', 'dns'],
            packets: [
              { path: ['browser', 'dns'], label: 'notes.example.com?' },
              { path: ['dns', 'browser'], label: '203.0.113.30', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'DNS lookup', content: lines('$ dig +short notes.example.com', '203.0.113.30') }],
          },
          {
            title: 'The browser connects to the load balancer',
            caption: 'The browser opens a TCP connection to `203.0.113.30:443` and starts a TLS handshake. Its first message names the site it wants, so the server can pick the right certificate.',
            focus: ['browser', 'lb'],
            packets: [{ path: ['browser', 'lb'], label: 'TLS ClientHello' }],
            inspect: [{ label: 'TLS ClientHello (excerpt)', language: 'text', content: lines('server_name (SNI): notes.example.com', 'ALPN: h2, http/1.1') }],
          },
          {
            title: 'The load balancer forwards to a gateway Pod',
            caption: 'Here the load balancer works at the TCP level: it picks one of the gateway proxy Pods and forwards the encrypted connection unchanged. (Some cloud Gateway implementations terminate TLS in the load balancer itself instead.)',
            focus: ['lb', 'gw'],
            packets: [{ path: ['lb', 'gw'], label: 'TCP 443' }],
          },
          {
            title: 'The gateway terminates TLS and matches the route',
            caption: 'The gateway completes the handshake using the certificate from its Secret. The browser sends its request, encrypted, and the gateway decrypts it. The host `notes.example.com` and path `/notes` match the `notes-api` HTTPRoute, whose backend is the Service `notes-api` on port 80.',
            focus: ['browser', 'lb', 'gw'],
            nodeState: { gw: { tone: 'busy', badge: 'route matched' } },
            packets: [
              { path: ['gw', 'lb', 'browser'], label: 'ServerHello+cert', tone: 'response' },
              { path: ['browser', 'lb', 'gw'], label: 'GET (encrypted)', delay: 2 },
            ],
            inspect: [
              { label: 'Decrypted request', content: lines('GET /notes HTTP/2', 'Host: notes.example.com', 'Authorization: Bearer eyJhbGciOi…', 'Accept: application/json') },
              { label: 'Routing decision', language: 'text', content: lines('gateway   infra/public, listener https', 'route     notes/notes-api, rule PathPrefix /', 'backend   Service notes-api, port 80') },
            ],
          },
          {
            title: 'The request goes to a Ready Pod',
            caption: 'The gateway reads the Service’s EndpointSlices, which list only Ready Pods, and forwards the request to one of them on port 3000. Many implementations send it straight to the Pod IP rather than through the ClusterIP. Either way, a Pod that fails its readiness probe gets no traffic.',
            focus: ['gw', 'svc', 'pods'],
            packets: [{ path: ['gw', 'svc', 'pods'], label: 'GET /notes' }],
            inspect: [
              {
                label: 'EndpointSlice (trimmed)',
                content: lines(
                  '$ kubectl -n notes get endpointslices',
                  'NAME              PORTS   ENDPOINTS',
                  'notes-api-x7k2p   3000    10.244.1.12,10.244.2.17,10.244.3.9',
                ),
              },
            ],
          },
          {
            title: 'The Pod queries Postgres',
            caption: 'The handler runs and queries the managed database over the private network, using TLS. The connection string came from the `notes-db` Secret as the `DATABASE_URL` environment variable.',
            focus: ['pods', 'db'],
            packets: [{ path: ['pods', 'db'], label: 'SELECT … notes' }],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'SELECT id, title, updated_at',
                  'FROM notes',
                  'WHERE owner_id = $1',
                  'ORDER BY updated_at DESC',
                  'LIMIT 50;',
                ),
              },
            ],
          },
          {
            title: 'Postgres returns the rows',
            caption: 'The database answers with the user’s most recent notes. The Pod keeps nothing afterwards, which is why any Pod can serve any request and the HPA can add or remove Pods freely.',
            focus: ['pods', 'db'],
            packets: [{ path: ['db', 'pods'], label: '12 rows', tone: 'response' }],
            nodeState: { db: { tone: 'ok', badge: '12 rows' } },
          },
          {
            title: 'The response travels back',
            caption: 'The Pod returns `200 OK` with JSON. The gateway encrypts it on the existing TLS connection, and it travels back through the load balancer to the browser.',
            focus: ['pods', 'gw', 'lb', 'browser'],
            packets: [{ path: ['pods', 'gw', 'lb', 'browser'], label: '200 OK + JSON', tone: 'response' }],
            nodeState: { browser: { tone: 'ok', badge: '200 OK' } },
            inspect: [{ label: 'HTTP response', content: lines('HTTP/2 200', 'content-type: application/json', '', '[{ "id": 812, "title": "Release checklist",', '   "updated_at": "2026-11-30T08:12:44Z" }, …]') }],
          },
          {
            title: 'Who configured what',
            caption: 'Every hop maps to an object. The platform team owns DNS, the load balancer and the Gateway. The app team owns the HTTPRoute, Service, Deployment, config and Secret reference. That’s Dev’s list for the rest of the morning.',
            inspect: [
              {
                label: 'Hop → object',
                language: 'text',
                content: lines(
                  'DNS record    notes.example.com → load balancer',
                  'Gateway       port 443, TLS certificate   (platform)',
                  'HTTPRoute     host + path → Service       (app)',
                  'Service       selects Ready Pods          (app)',
                  'Deployment    Pods, probes, resources     (app)',
                  'Secret        DATABASE_URL for Postgres   (app)',
                ),
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Every hop is one object someone owns. If you can name the object, you know where to look when that hop breaks.**',
    },
    { kind: 'heading', text: '10:30 am: the manifests' },
    {
      kind: 'text',
      text: 'The app’s manifests live in the config repo, in the base and overlay layout from [Helm and Kustomize](lesson:helm-and-kustomize). The base holds what every environment shares. The production overlay adds what belongs to production only: the namespace, the secret reference, the public route and the image tag. Argo CD will apply the overlay with the Application from [GitOps and continuous delivery](lesson:gitops-and-delivery), whose `path` is `apps/notes-api/overlays/production`. Only production exists so far.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'The notes-api folder in the notes-config repository.',
      code: `apps/notes-api/
├── base/
│   ├── kustomization.yaml
│   ├── configmap.yaml
│   ├── deployment.yaml
│   ├── service.yaml
│   ├── hpa.yaml
│   └── pdb.yaml
└── overlays/
    └── production/
        ├── kustomization.yaml
        ├── namespace.yaml
        ├── externalsecret.yaml
        └── httproute.yaml`,
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'base/kustomization.yaml: the files every environment shares. They name no namespace; the overlay sets it.',
      code: `apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - configmap.yaml
  - deployment.yaml
  - service.yaml
  - hpa.yaml
  - pdb.yaml`,
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'overlays/production/kustomization.yaml: the base, the production-only files, the namespace for every object, and the image tag that CI bumps for each release.',
      code: `apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: notes
resources:
  - ../../base
  - namespace.yaml
  - externalsecret.yaml
  - httproute.yaml
images:
  - name: registry.example.com/acme/notes-api
    newTag: 1.4.2`,
    },
    {
      kind: 'text',
      text: '**Namespace.** The `notes` namespace carries the Pod Security labels from [Namespaces and RBAC](lesson:namespaces-and-rbac). Pod Security Admission rejects any Pod that breaks the **restricted** standard, and warns the person or tool that applies a Deployment whose Pods would break it. A mistake in the Deployment fails loudly instead of quietly.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'overlays/production/namespace.yaml',
      code: `apiVersion: v1
kind: Namespace
metadata:
  name: notes
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/enforce-version: latest
    pod-security.kubernetes.io/warn: restricted
    pod-security.kubernetes.io/audit: restricted`,
    },
    {
      kind: 'text',
      text: '**Configuration and secrets.** Plain settings go in a ConfigMap. The database connection string is a secret, so it must not appear in Git. Instead, an `ExternalSecret` names the entry in the cloud secret manager, and External Secrets Operator creates a normal Secret called `notes-db` from it ([ConfigMaps and Secrets](lesson:configmaps-and-secrets)).',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'base/configmap.yaml and overlays/production/externalsecret.yaml',
      code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: notes-api-config
data:
  LOG_LEVEL: info
  DB_POOL_SIZE: "10"
---
apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata:
  name: notes-db
  namespace: notes
spec:
  refreshInterval: 1h
  secretStoreRef:
    kind: ClusterSecretStore
    name: cloud-secrets
  target:
    name: notes-db              # the Secret the operator creates
  data:
    - secretKey: DATABASE_URL
      remoteRef:
        key: prod/notes/database-url`,
    },
    {
      kind: 'text',
      text: 'Look closely at the ExternalSecret: it contains no secret at all. It says where to find one (`prod/notes/database-url`), how often to fetch it again (every hour), and what to call the Secret it creates. Git holds only the pointer.\n\n**Deployment.** Most of the requirements land in this one file.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'base/deployment.yaml',
      code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: notes-api
  labels:
    app: notes-api
spec:
  # No replicas field: the HPA owns the replica count.
  revisionHistoryLimit: 5
  selector:
    matchLabels:
      app: notes-api
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    metadata:
      labels:
        app: notes-api
    spec:
      automountServiceAccountToken: false
      terminationGracePeriodSeconds: 30
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        runAsGroup: 1000
        seccompProfile:
          type: RuntimeDefault
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels:
              app: notes-api
      containers:
        - name: notes-api
          image: registry.example.com/acme/notes-api:1.4.2
          ports:
            - name: http
              containerPort: 3000
          envFrom:
            - configMapRef:
                name: notes-api-config
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: notes-db
                  key: DATABASE_URL
          resources:
            requests:
              cpu: 250m
              memory: 256Mi
            limits:
              memory: 256Mi
          startupProbe:
            httpGet:
              path: /healthz
              port: http
            periodSeconds: 2
            failureThreshold: 30
          readinessProbe:
            httpGet:
              path: /readyz
              port: http
            periodSeconds: 5
            failureThreshold: 2
          livenessProbe:
            httpGet:
              path: /healthz
              port: http
            periodSeconds: 10
            failureThreshold: 3
          lifecycle:
            preStop:
              sleep:
                seconds: 5
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          volumeMounts:
            - name: tmp
              mountPath: /tmp
      volumes:
        - name: tmp
          emptyDir: {}`,
    },
    {
      kind: 'text',
      text: 'That’s a lot of YAML, so let’s take it one decision at a time, starting with the ones about safety.',
    },
    {
      kind: 'list',
      items: [
        '**No `replicas`.** The HPA sets the count. If Git also set it, every sync would reset the HPA’s choice. On the very first apply, the Deployment starts with the default of 1 Pod, and the HPA raises it to 3 on its next check.',
        '**`maxSurge: 1`, `maxUnavailable: 0`.** A rollout adds one new Pod at a time and removes an old Pod only after the new one is Ready, so capacity never drops during a deploy ([rolling updates](lesson:rolling-updates-and-rollbacks)).',
        '**Topology spread.** `maxSkew: 1` across `kubernetes.io/hostname` asks the scheduler to keep the Pod count per node within one of each other, so one node failure costs about a third of the Pods, not all of them. `ScheduleAnyway` makes it a preference, so Pods still start if the nodes are uneven ([scheduling](lesson:scheduling-in-depth)).',
        '**Security context.** These fields are exactly what the restricted standard requires: non-root, no privilege escalation, every Linux capability dropped, and the runtime’s default seccomp profile. User 1000 is the `node` user in the official Node.js images. The root filesystem is read-only, so the app gets a small writable `emptyDir` at `/tmp`.',
        '**No service account token.** The API never calls the Kubernetes API, so it doesn’t need a token mounted. If an attacker gets into the container, there’s no token to steal.',
      ],
    },
    {
      kind: 'text',
      text: 'The rest of the file is about health and capacity.',
    },
    {
      kind: 'list',
      items: [
        '**Resources.** The requests reserve a quarter of a CPU and 256 MiB on the node, and the HPA measures CPU as a percentage of the request ([requests and limits](lesson:resource-requests-and-limits)). The memory limit equals the request, so a memory leak gets this container OOMKilled instead of starving its neighbors. There’s no CPU limit: the request already guarantees its share, and a limit would only add throttling at peak.',
        '**Three probes.** The startup probe gives the app up to 60 seconds to boot (30 tries, 2 seconds apart). After that, readiness takes a Pod out of the Service within about 10 seconds of failing, and liveness restarts it only after 30 seconds of failures ([probes](lesson:probes-and-pod-health)). Startup and liveness call `/healthz`, which only checks that the process can answer, so a database outage never restarts Pods. Readiness calls `/readyz`, which also checks the Postgres connection pool, so a Pod that has lost its database stops getting traffic.',
        '**`preStop` sleep.** When a Pod is deleted, removing it from the EndpointSlices and stopping the container happen in parallel. Sleeping 5 seconds before the container gets `SIGTERM` gives the gateway time to stop sending it new requests. The `sleep` action is on by default since Kubernetes 1.30 and stable since 1.34.',
      ],
    },
    {
      kind: 'text',
      text: '**Service and route.** The Service gives the Pods one stable name. The HTTPRoute attaches to the `https` listener of the shared Gateway and sends all paths on `notes.example.com` to it. Attaching across namespaces is a handshake: the route names the Gateway in `parentRefs`, and the Gateway’s `allowedRoutes` selects the `notes` namespace by its `kubernetes.io/metadata.name` label, which Kubernetes sets on every namespace.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'base/service.yaml and overlays/production/httproute.yaml',
      code: `apiVersion: v1
kind: Service
metadata:
  name: notes-api
spec:
  selector:
    app: notes-api
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: notes-api
  namespace: notes
spec:
  parentRefs:
    - name: public
      namespace: infra
      sectionName: https
  hostnames:
    - notes.example.com
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /
      backendRefs:
        - name: notes-api
          port: 80`,
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'For context only: the Gateway the platform team owns, the same one as in Ingress and the Gateway API. TLS terminates here, using a certificate Secret in the infra namespace.',
      code: `apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: public
  namespace: infra
spec:
  gatewayClassName: external   # the class your gateway controller provides
  listeners:
    - name: https
      protocol: HTTPS
      port: 443
      hostname: notes.example.com
      tls:
        mode: Terminate
        certificateRefs:
          - kind: Secret
            name: notes-example-com-tls
      allowedRoutes:
        namespaces:
          from: Selector
          selector:
            matchLabels:
              kubernetes.io/metadata.name: notes`,
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'If your cluster uses an Ingress controller instead of Gateway API, an Ingress with a `tls` section and a host rule for `notes.example.com` does the same job ([Ingress and Gateway API](lesson:ingress-and-gateway-api)). Check that your controller is still maintained before choosing it: the widely used ingress-nginx project stopped receiving releases and security fixes after March 2026.',
    },
    {
      kind: 'text',
      text: '**Autoscaling and disruption budget.** The HPA keeps between 3 and 10 Pods and aims for 70% average CPU. A **PodDisruptionBudget** (PDB) is a promise about *voluntary* disruptions, such as draining a node for an upgrade. It says how many of the selected Pods may be down at the same time. `maxUnavailable: 1` works at any replica count, which matters because the HPA keeps changing it.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'base/hpa.yaml and base/pdb.yaml',
      code: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: notes-api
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
          averageUtilization: 70
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: notes-api
spec:
  maxUnavailable: 1
  unhealthyPodEvictionPolicy: AlwaysAllow
  selector:
    matchLabels:
      app: notes-api`,
    },
    {
      kind: 'text',
      text: 'A PDB never stops a crash or a node failure; those are involuntary. It doesn’t slow down your own rolling updates either: the Deployment’s `maxUnavailable` controls those. It only applies to evictions, the API that `kubectl drain` and cluster autoscalers use. `unhealthyPodEvictionPolicy: AlwaysAllow` lets a drain evict Pods that are running but not Ready. Without it, a Pod stuck in CrashLoopBackOff can block a node upgrade, which is why the Kubernetes docs recommend this setting.',
    },
    { kind: 'heading', text: 'Over lunch: why not run Postgres in the cluster?' },
    {
      kind: 'text',
      text: 'Over lunch, Arjun from the billing team asks the obvious question: if Kubernetes runs everything else, why not the database too?\n\nIt can. Kubernetes can run Postgres as a [StatefulSet](lesson:statefulsets-daemonsets-and-jobs) with a [PersistentVolume](lesson:persistent-volumes) per replica. But a StatefulSet only gives you stable names and disks. Replication, failover, backups, point-in-time recovery and major-version upgrades are still yours to build and to test. Database operators such as CloudNativePG automate much of this, at the price of another complex system to learn and run.',
    },
    {
      kind: 'table',
      caption: 'Two ways to run the notes database.',
      columns: ['', 'Managed Postgres (recommended here)', 'Postgres in the cluster'],
      rows: [
        ['Backups and restore', 'Built in, including point-in-time recovery', 'You configure, store and regularly test them'],
        ['Failover', 'Provider promotes a standby', 'An operator or your own tooling'],
        ['Survives losing the cluster', 'Yes, it lives outside it', 'Only if volumes and backups are elsewhere'],
        ['Cost', 'Higher price per GB and per CPU', 'Cheaper machines, more engineering time'],
        ['Control', 'Limited extensions and settings', 'Full control of version, extensions and tuning'],
        ['Portability', 'Tied to one provider’s service', 'Same setup on any cluster'],
      ],
    },
    {
      kind: 'text',
      text: 'For a small team, the managed service is the better default. The notes data is the one thing Acme can’t rebuild, and the provider has done the hard work of keeping it safe. The Pods stay stateless, so the cluster becomes replaceable. If the whole cluster were lost, Dev could create a new one, point Argo CD at the same repo, and be serving again without touching the data.\n\n**Keep the one thing you can’t rebuild outside the thing you can.**',
    },
    { kind: 'heading', text: '1:30 pm: the first deploy' },
    {
      kind: 'text',
      text: 'At 1:30 pm, Dev merges the folder into the config repo, and Argo CD syncs it. A few commands confirm that every piece is in place, one hop of the request path at a time.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Checking the first deploy. Output trimmed to the relevant columns.',
      code: `$ kubectl get applications -n argocd notes-api
NAME        SYNC STATUS   HEALTH STATUS
notes-api   Synced        Healthy

$ kubectl -n notes get pods -o wide
NAME                         READY   STATUS    RESTARTS   AGE   IP            NODE
notes-api-6c9f8d7b54-4kq7x   1/1     Running   0          2m    10.244.1.12   node-1
notes-api-6c9f8d7b54-9hzt2   1/1     Running   0          2m    10.244.2.17   node-2
notes-api-6c9f8d7b54-tm5wd   1/1     Running   0          2m    10.244.3.9    node-3

$ kubectl -n notes get hpa,pdb
NAME                                            REFERENCE              TARGETS        MINPODS   MAXPODS   REPLICAS   AGE
horizontalpodautoscaler.autoscaling/notes-api   Deployment/notes-api   cpu: 12%/70%   3         10        3          2m

NAME                                   MIN AVAILABLE   MAX UNAVAILABLE   ALLOWED DISRUPTIONS   AGE
poddisruptionbudget.policy/notes-api   N/A             1                 1                     2m

$ curl -i https://notes.example.com/healthz
HTTP/2 200
content-type: application/json

{"status":"ok"}`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Argo CD reports Synced and Healthy. There’s one Pod per node, so the spread works. The HPA already has CPU numbers, and the PDB allows one disruption. The public URL answers over HTTPS. Notes is live, and the afternoon is about to test it.',
    },
    { kind: 'heading', text: '3:00 pm: a traffic spike, then a node upgrade' },
    {
      kind: 'text',
      text: 'The afternoon brings two everyday events that test the HPA and the PDB together. Around 3 pm, traffic rises. At 4:30, node-1 is due for an OS upgrade. To **drain** a node, `kubectl drain` first **cordons** it, which marks it unschedulable so no new Pods land there. Then it asks the API to **evict** each Pod on it. An eviction is a polite, budget-checked delete.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Scaling out, then draining node-1',
        width: 800,
        height: 430,
        nodes: drainNodes,
        edges: drainEdges,
        groups: nodeGroups,
        steps: [
          {
            title: 'Three Pods, one per node',
            caption: 'The topology spread constraint put one Pod on each node. Average CPU is 45% of the request, below the 70% target, so the HPA leaves the count at 3.',
            focus: ['hpa', 'a', 'b', 'c'],
            nodeState: { hpa: { badge: 'cpu 45%/70%' } },
            inspect: [{ label: 'kubectl get hpa (trimmed)', content: lines('$ kubectl -n notes get hpa', 'NAME        TARGETS        MINPODS   MAXPODS   REPLICAS', 'notes-api   cpu: 45%/70%   3         10        3') }],
          },
          {
            title: 'Load rises',
            caption: 'Around 3 pm, traffic pushes average CPU to 91%. The HPA works out how many replicas it needs to bring the average back to the target.',
            focus: ['hpa', 'a', 'b', 'c'],
            nodeState: { hpa: { tone: 'warn', badge: 'cpu 91%/70%' }, a: { tone: 'busy' }, b: { tone: 'busy' }, c: { tone: 'busy' } },
            inspect: [{ label: 'HPA calculation', language: 'text', content: lines('desired = ceil(current × currentMetric / target)', '        = ceil(3 × 91 / 70)', '        = ceil(3.9)', '        = 4') }],
          },
          {
            title: 'The HPA sets 4 replicas',
            caption: 'The HPA updates the replica count on the Deployment’s scale subresource. Scaling up has no stabilization window by default, so this happens at once.',
            focus: ['hpa', 'deploy'],
            packets: [
              { path: ['hpa', 'deploy'], label: 'replicas: 4' },
              { path: ['deploy', 'hpa'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Pod D starts on node-1',
            caption: 'The ReplicaSet creates Pod D. With one Pod on each node, any node keeps the skew within 1, and the scheduler picks node-1. Pod D joins the Service once its readiness probe passes.',
            show: ['d'],
            focus: ['deploy', 'd'],
            packets: [{ path: ['deploy', 'd'], label: 'create Pod D', tone: 'data' }],
            nodeState: { d: { tone: 'ok', badge: 'Ready' } },
          },
          {
            title: 'Dev cordons and drains node-1',
            caption: 'At 4:30 pm, node-1 is due for its OS upgrade. `kubectl drain` cordons node-1 so nothing new is scheduled there. Then it sends an eviction request for each Pod on it, A and D, at the same time. We’ll follow them one at a time.',
            focus: ['dev', 'a', 'd'],
            nodeState: { dev: { tone: 'busy', badge: 'draining' } },
            inspect: [{ label: 'Terminal', content: lines('$ kubectl drain node-1 --ignore-daemonsets', 'node/node-1 cordoned') }],
          },
          {
            title: 'Evicting Pod A is allowed',
            caption: 'All 4 Pods are healthy and the budget allows 1 unavailable, so the Eviction API answers `200 OK` for Pod A. Pod A runs its `preStop` sleep, then gets `SIGTERM` and shuts down gracefully.',
            focus: ['dev', 'evict', 'a'],
            packets: [
              { path: ['dev', 'evict'], label: 'evict Pod A' },
              { path: ['evict', 'a'], label: 'delete', tone: 'data', delay: 1 },
              { path: ['evict', 'dev'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            nodeState: { evict: { tone: 'ok', badge: '200 OK' }, a: { tone: 'warn', badge: 'terminating' } },
            inspect: [{ label: 'PDB before the eviction', content: lines('$ kubectl -n notes get pdb', 'NAME        MAX UNAVAILABLE   ALLOWED DISRUPTIONS', 'notes-api   1                 1') }],
          },
          {
            title: 'The ReplicaSet creates Pod E',
            caption: 'The Deployment still wants 4 Pods and has 3, so its ReplicaSet creates Pod E. node-1 is cordoned, so it lands on node-2. It needs a few seconds to start and pass its readiness probe.',
            show: ['a2'],
            hide: ['a'],
            focus: ['deploy', 'a2'],
            packets: [{ path: ['deploy', 'a2'], label: 'create Pod E', tone: 'data' }],
            nodeState: { a2: { tone: 'busy', badge: 'starting' } },
          },
          {
            title: 'Evicting Pod D is refused',
            caption: 'Pod A is gone and Pod E isn’t Ready yet, so only 3 of 4 Pods are healthy and the budget is used up. The request for Pod D gets `429 Too Many Requests`. `kubectl drain` prints the error and retries every 5 seconds.',
            focus: ['dev', 'evict', 'd', 'a2'],
            packets: [
              { path: ['dev', 'evict'], label: 'evict Pod D' },
              { path: ['evict', 'dev'], label: '429', tone: 'error', delay: 1 },
            ],
            nodeState: { evict: { tone: 'error', badge: '429' }, a2: { tone: 'busy', badge: 'starting' } },
            inspect: [
              {
                label: 'kubectl drain output',
                content: lines(
                  'evicting pod notes/notes-api-6c9f8d7b54-r8vxm',
                  'error when evicting pods/"notes-api-6c9f8d7b54-r8vxm"',
                  '-n "notes" (will retry after 5s): Cannot evict pod as',
                  'it would violate the pod\'s disruption budget.',
                ),
              },
            ],
          },
          {
            title: 'Pod E becomes Ready',
            caption: 'Pod E passes its readiness probe and joins the Service. Four healthy Pods again, so the budget allows one disruption.',
            focus: ['a2'],
            nodeState: { a2: { tone: 'ok', badge: 'Ready' } },
            inspect: [{ label: 'PDB', content: lines('$ kubectl -n notes get pdb', 'NAME        MAX UNAVAILABLE   ALLOWED DISRUPTIONS', 'notes-api   1                 1') }],
          },
          {
            title: 'The retry succeeds',
            caption: 'On its next retry, `kubectl drain` asks again and the Eviction API answers `200 OK`. Pod D shuts down gracefully.',
            focus: ['dev', 'evict', 'd'],
            packets: [
              { path: ['dev', 'evict'], label: 'evict Pod D' },
              { path: ['evict', 'd'], label: 'delete', tone: 'data', delay: 1 },
              { path: ['evict', 'dev'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            nodeState: { evict: { tone: 'ok', badge: '200 OK' }, d: { tone: 'warn', badge: 'terminating' } },
          },
          {
            title: 'Pod F replaces D and the node is empty',
            caption: 'The ReplicaSet creates Pod F on node-3. node-1 has no `notes-api` Pods left, and the drain finishes. At no point were fewer than 3 Pods serving traffic. Dev can now upgrade the node and uncordon it.',
            show: ['d2'],
            hide: ['d'],
            focus: ['deploy', 'b', 'c', 'a2', 'd2'],
            packets: [{ path: ['deploy', 'd2'], label: 'create Pod F', tone: 'data' }],
            nodeState: { d2: { tone: 'ok', badge: 'Ready' }, dev: { tone: 'ok', badge: 'drained' } },
            inspect: [{ label: 'kubectl drain output', content: lines('pod/notes-api-6c9f8d7b54-4kq7x evicted', 'pod/notes-api-6c9f8d7b54-r8vxm evicted', 'node/node-1 drained') }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The HPA decides how many Pods there should be. The PDB decides how fast they may leave.**',
    },
    {
      kind: 'think',
      question: 'A different team runs a single-replica service with a PDB of `maxUnavailable: 0`. What happens when Dev drains the node it runs on?',
      answer:
        'The drain never finishes. Every eviction of that Pod is refused with `429`, because the budget allows zero voluntary disruptions, and `kubectl drain` keeps retrying until you stop it or its `--timeout` runs out. The Kubernetes docs describe this as permitted behavior: you have asked for no voluntary evictions. The fix is a conversation, not a flag. Either the service runs at least two replicas so one can move, or its owners agree to a maintenance window and remove the PDB while the node is drained.',
    },
    { kind: 'heading', text: '6:00 pm: a bad release, and a rollback' },
    {
      kind: 'text',
      text: 'Releases go through Git: CI bumps `newTag` in the production overlay’s `kustomization.yaml` with a pull request, and merging it deploys. Schema changes need one extra step. Run the migration as a Job before the new Pods start, and keep it backward compatible, because the old Pods keep running against the new schema until the rollout finishes. Argo CD can run such a Job as a `PreSync` hook, before it applies the other manifests.\n\nBy 6 pm the afternoon rush is over, and the HPA is back to 3 Pods. The team merges the pull request for 1.5.0. It needs a new environment variable, and nobody has added it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Release 1.5.0 fails and is reverted',
        width: 800,
        height: 400,
        nodes: releaseNodes,
        edges: releaseEdges,
        groups: [{ id: 'cluster', label: 'Kubernetes cluster', x: 245, y: 30, w: 545, h: 350 }],
        steps: [
          {
            title: 'The tag bump is merged',
            caption: 'The pull request that changes `newTag` from `1.4.2` to `1.5.0` is reviewed and merged. Production is about to change.',
            focus: ['config'],
            nodeState: { config: { tone: 'ok', badge: 'merged' }, rsOld: { tone: 'ok', badge: '3/3 Ready' } },
            inspect: [{ label: 'Merged diff', language: 'text', content: lines(' images:', '   - name: registry.example.com/acme/notes-api', '-    newTag: 1.4.2', '+    newTag: 1.5.0') }],
          },
          {
            title: 'Argo CD syncs the new image',
            caption: 'Argo CD fetches the commit, sees that the Deployment’s image differs, and applies it.',
            focus: ['config', 'argo', 'deploy'],
            packets: [
              { path: ['config', 'argo'], label: 'commit c72d0e4', tone: 'data' },
              { path: ['argo', 'deploy'], label: 'image 1.5.0', delay: 1 },
              { path: ['deploy', 'argo'], label: 'applied', tone: 'response', delay: 2 },
            ],
            nodeState: { rsOld: { tone: 'ok', badge: '3/3 Ready' } },
          },
          {
            title: 'A new ReplicaSet gets one Pod',
            caption: 'The new Pod template creates a new ReplicaSet. With `maxSurge: 1` and `maxUnavailable: 0`, the Deployment adds a single new Pod and keeps all 3 old ones.',
            show: ['rsNew', 'deploy-new'],
            focus: ['deploy', 'rsNew', 'rsOld'],
            packets: [{ path: ['deploy', 'rsNew'], label: 'replicas: 1', tone: 'data' }],
            nodeState: { rsNew: { tone: 'busy', badge: '0/1 Ready' }, rsOld: { tone: 'ok', badge: '3/3 Ready' } },
          },
          {
            title: 'The new Pod crashes',
            caption: 'Version 1.5.0 exits at startup because a required variable is missing. The kubelet restarts it with growing delays: **CrashLoopBackOff**. The logs of the previous attempt say why.',
            focus: ['rsNew'],
            nodeState: { rsNew: { tone: 'error', badge: 'CrashLoopBackOff' }, rsOld: { tone: 'ok', badge: '3/3 Ready' } },
            inspect: [
              { label: 'kubectl get pods (trimmed)', content: lines('$ kubectl -n notes get pods', 'NAME                         READY   STATUS             RESTARTS', 'notes-api-7d4b9c6f88-zp2lk   0/1     CrashLoopBackOff   4', 'notes-api-6c9f8d7b54-9hzt2   1/1     Running            0') },
              { label: 'Logs of the crashed attempt', content: lines('$ kubectl -n notes logs notes-api-7d4b9c6f88-zp2lk --previous', '{"level":"info","msg":"notes-api 1.5.0 starting"}', '{"level":"error",', ' "msg":"config: NOTES_EXPORT_BUCKET is not set"}') },
            ],
          },
          {
            title: 'Users are not affected',
            caption: 'The broken Pod never became Ready, so it never joined the Service, and no old Pod was removed. All traffic still goes to the 3 Pods on 1.4.2. The rollout simply waits.',
            focus: ['rsOld', 'rsNew'],
            nodeState: { rsNew: { tone: 'error', badge: 'CrashLoopBackOff' }, rsOld: { tone: 'ok', badge: '3/3 Ready', note: 'serving all traffic' } },
            inspect: [{ label: 'kubectl rollout status', content: lines('$ kubectl -n notes rollout status deployment/notes-api', 'Waiting for deployment "notes-api" rollout to finish:', '1 out of 3 new replicas have been updated...') }],
          },
          {
            title: 'The rollout is marked as failed',
            caption: 'After `progressDeadlineSeconds` (600 seconds by default) without progress, the Deployment reports `ProgressDeadlineExceeded`. Argo CD shows the app as **Degraded**, which is what alerts Dev.',
            focus: ['argo', 'deploy'],
            nodeState: { argo: { tone: 'error', badge: 'Degraded' }, deploy: { tone: 'error', badge: 'deadline hit' }, rsOld: { tone: 'ok', badge: '3/3 Ready' } },
            inspect: [
              { label: 'kubectl rollout status', content: lines('error: deployment "notes-api" exceeded its progress', 'deadline') },
              { label: 'kubectl get applications', content: lines('NAME        SYNC STATUS   HEALTH STATUS', 'notes-api   Synced        Degraded') },
            ],
          },
          {
            title: 'Dev reverts the commit',
            caption: 'Running `kubectl rollout undo` wouldn’t stick: self-heal would re-apply 1.5.0 from Git. So Dev reverts the tag bump in Git, through a quick pull request.',
            focus: ['dev', 'config'],
            packets: [{ path: ['dev', 'config'], label: 'git revert' }],
            nodeState: { argo: { tone: 'error', badge: 'Degraded' } },
            inspect: [{ label: 'Terminal', content: lines('$ git revert --no-edit c72d0e4', '[revert-1.5.0 5be81a0] Revert "notes-api: deploy 1.5.0 (#214)"', ' 1 file changed, 1 insertion(+), 1 deletion(-)') }],
          },
          {
            title: 'Argo CD syncs 1.4.2 again',
            caption: 'After the revert is merged, Argo CD applies the Deployment with image `1.4.2`. The Pod template now matches the old ReplicaSet exactly.',
            focus: ['config', 'argo', 'deploy'],
            packets: [
              { path: ['config', 'argo'], label: 'commit 5be81a0', tone: 'data' },
              { path: ['argo', 'deploy'], label: 'image 1.4.2', delay: 1 },
              { path: ['deploy', 'argo'], label: 'applied', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'Back to the old ReplicaSet',
            caption: 'The Deployment makes the 1.4.2 ReplicaSet current again and scales the 1.5.0 one to zero. Nothing new has to start, because the old Pods never left. Argo CD reports **Synced** and **Healthy**.',
            focus: ['argo', 'deploy', 'rsOld', 'rsNew'],
            packets: [
              { path: ['deploy', 'rsOld'], label: 'current again', tone: 'data' },
              { path: ['deploy', 'rsNew'], label: 'replicas: 0', tone: 'data' },
            ],
            nodeState: { argo: { tone: 'ok', badge: 'Healthy' }, rsOld: { tone: 'ok', badge: '3/3 Ready' }, rsNew: { badge: '0 Pods' } },
            inspect: [{ label: 'kubectl get rs', content: lines('$ kubectl -n notes get rs', 'NAME                   DESIRED   CURRENT   READY   AGE', 'notes-api-6c9f8d7b54   3         3         3       4h44m', 'notes-api-7d4b9c6f88   0         0         0       14m') }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The safety came from three settings working together: readiness gating which Pods get traffic, `maxUnavailable: 0` keeping the old Pods until new ones are Ready, and the progress deadline turning a silent stall into a visible failure. The fix for 1.5.0 itself is a new commit that adds the missing variable to the ConfigMap, followed by a new release tomorrow.\n\n**A release that never becomes Ready never takes traffic.**',
    },
    { kind: 'heading', text: 'Before logging off: the debugging checklist' },
    {
      kind: 'text',
      text: 'Before logging off, Dev writes the day up for the team wiki. First, a checklist for whoever is on call tonight. When something is wrong, work along the request path from the outside in, or from Git to the Pod. Each step rules out one layer ([debugging and observability](lesson:debugging-and-observability)).',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Is the app synced?** `kubectl get applications -n argocd notes-api`. A failed sync often means invalid YAML or an admission rejection, for example a Pod that breaks the restricted standard.',
        '**Do the Pods exist and run?** `kubectl -n notes get pods`. *Pending*: run `describe` and read the events (not enough CPU or memory, no node matches). *ImagePullBackOff*: wrong tag or missing registry credentials.',
        '**Do they start?** *CreateContainerConfigError* usually means the `notes-db` Secret or one of its keys is missing; check `kubectl -n notes get externalsecret`. *CrashLoopBackOff*: read `kubectl logs --previous`. *OOMKilled*: the memory limit is too low.',
        '**Are they Ready?** Running but `0/1` means the readiness probe fails. `describe pod` shows the probe errors in its events.',
        '**Does the Service have endpoints?** `kubectl -n notes get endpointslices`. No endpoints means no Ready Pods, or a selector that doesn’t match the Pod labels.',
        '**Is the route attached?** `kubectl -n notes describe httproute notes-api`. Check that the `Accepted` and `ResolvedRefs` conditions are `True`. If not, check that the Gateway’s `allowedRoutes` admits the `notes` namespace and that the backend Service name is right.',
        '**Does the app answer inside the cluster?** `kubectl -n notes port-forward svc/notes-api 8080:80`, then `curl localhost:8080/healthz`. If this works but the public URL doesn’t, the problem is in the gateway, TLS or DNS.',
        '**Can the Pods reach Postgres?** Connection timeouts in the logs point to the network path (firewall rules, network policies) or to a wrong `DATABASE_URL`.',
      ],
    },
    { kind: 'heading', text: 'kubectl cheat sheet' },
    {
      kind: 'table',
      caption: 'The commands from today, all scoped to the notes namespace. In a GitOps cluster, use the changing commands (scale, undo, drain) knowing that Argo CD may revert app objects.',
      columns: ['Task', 'Command'],
      rows: [
        ['See everything for the app', '`kubectl -n notes get deploy,rs,pods,svc,hpa,pdb`'],
        ['Find out why a Pod is unhappy', '`kubectl -n notes describe pod <pod>`'],
        ['Recent events, newest last', '`kubectl -n notes get events --sort-by=.lastTimestamp`'],
        ['Logs, including the last crash', '`kubectl -n notes logs <pod> --previous`'],
        ['Follow logs of all app Pods', '`kubectl -n notes logs -l app=notes-api -f`'],
        ['Watch a rollout', '`kubectl -n notes rollout status deployment/notes-api`'],
        ['Rollout history', '`kubectl -n notes rollout history deployment/notes-api`'],
        ['CPU and memory per Pod', '`kubectl -n notes top pods`'],
        ['Why the HPA chose its count', '`kubectl -n notes describe hpa notes-api`'],
        ['Test the Service from your laptop', '`kubectl -n notes port-forward svc/notes-api 8080:80`'],
        ['Check route status', '`kubectl -n notes describe httproute notes-api`'],
        ['Drain a node for maintenance', '`kubectl drain <node> --ignore-daemonsets`'],
        ['Return the node to service', '`kubectl uncordon <node>`'],
      ],
    },
    { kind: 'heading', text: 'What to add next' },
    {
      kind: 'list',
      items: [
        '**Network policies.** Default-deny for the `notes` namespace, then allow traffic in from the gateway namespace and out to Postgres and DNS ([network policies](lesson:network-policies)).',
        '**Alerts.** Alert on what users feel: the error rate and latency at the gateway. Add alerts for an app that stays Degraded and for an HPA stuck at `maxReplicas`.',
        '**A staging overlay.** An `overlays/staging` folder that reuses the base with its own namespace, host, smaller limits and database, so every release runs there first. Tonight’s missing variable would have been caught there.',
        '**Canary releases.** Once the alerts are trustworthy, let Argo Rollouts or Flagger promote releases based on those metrics.',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Database', 'Managed Postgres', 'StatefulSet or an operator in the cluster', 'Backups, failover and upgrades are handled for you, and the cluster stays replaceable. Costs more and ties you to one provider.'],
        ['Routing', 'HTTPRoute on a shared Gateway', 'Ingress', 'Clear split between the platform team (Gateway, TLS) and the app team (routes). Needs a Gateway API controller.'],
        ['Rollout', '`maxSurge: 1`, `maxUnavailable: 0`', 'Defaults (25% each)', 'Never drops capacity during a deploy. Rollouts are slower and need room for one extra Pod.'],
        ['Scaling signal', 'CPU utilization', 'Requests per second or latency', 'Built in and simple. CPU is only a proxy for load; custom metrics need an adapter or KEDA.'],
        ['CPU limit', 'None, request only', 'Limit equal to request', 'No throttling at peak. A runaway Pod can use spare CPU on the node, which only the request protects against.'],
        ['Disruption budget', '`maxUnavailable: 1`', '`minAvailable: 2`', 'Correct at any replica count. Drains take longer at high replica counts, since Pods leave one at a time.'],
        ['Delivery', 'GitOps with self-heal', 'CI runs `kubectl`', 'Audit trail, drift correction, no cluster credentials in CI. Emergency fixes must also go through Git.'],
      ],
    },
  ],
  takeaways: [
    'Follow the request path: DNS → load balancer → Gateway (TLS) → HTTPRoute → Service → Ready Pods → managed Postgres. Each hop is one object you configure.',
    'The Deployment carries most requirements: probes, requests and limits, a restricted securityContext, topology spread, and `maxUnavailable: 0` for safe rollouts.',
    'Leave `replicas` out of Git when an HPA owns it, and add a PodDisruptionBudget so node drains move Pods one at a time.',
    'Keep secrets out of Git with a pointer such as an ExternalSecret, and keep state in a managed database so the cluster stays replaceable.',
    'A bad release stalls safely behind readiness checks; in a GitOps cluster you roll back by reverting the commit.',
  ],
  explainIt:
    'Users reach notes.example.com through a cloud load balancer and a shared Gateway that terminates TLS; an HTTPRoute sends the traffic to the notes-api Service, which only lists Ready Pods. The Deployment runs non-root containers with startup, readiness and liveness probes, CPU and memory requests, and spreads Pods across nodes, while an HPA scales between 3 and 10 Pods and a PodDisruptionBudget keeps node drains to one Pod at a time. Configuration comes from a ConfigMap, the database URL from a Secret created by External Secrets Operator, and the data lives in managed Postgres so the cluster itself is disposable. Everything is applied by Argo CD from Git, so releases are tag bumps, failed releases stall behind readiness checks, and rollbacks are reverts.',
  references: [
    {
      title: 'Specifying a Disruption Budget for your Application',
      url: 'https://kubernetes.io/docs/tasks/run-application/configure-pdb/',
      source: 'Kubernetes documentation',
      note: 'How PDBs count healthy Pods, how to choose a budget, and the unhealthy Pod eviction policy. Intermediate.',
    },
    {
      title: 'Horizontal Pod Autoscaling',
      url: 'https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/',
      source: 'Kubernetes documentation',
      note: 'The scaling algorithm, default behavior, and why to remove `spec.replicas` from manifests.',
    },
    {
      title: 'Pod Security Standards',
      url: 'https://kubernetes.io/docs/concepts/security/pod-security-standards/',
      source: 'Kubernetes documentation',
      note: 'The exact fields the restricted profile checks, which the Deployment in this project satisfies.',
    },
    {
      title: 'TLS Configuration',
      url: 'https://gateway-api.sigs.k8s.io/guides/tls/',
      source: 'Gateway API (Kubernetes SIG Network)',
      note: 'How Gateway listeners terminate TLS and reference certificates, including across namespaces.',
    },
    {
      title: 'Sync Phases and Waves',
      url: 'https://argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/',
      source: 'Argo CD documentation',
      note: 'PreSync hooks and sync waves, including running a database migration Job before a release.',
    },
  ],
});
