import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

/* ------------------------------------------------------------------ */
/* Shared nodes                                                         */
/* ------------------------------------------------------------------ */

const apiInfo =
  'The **kube-apiserver**. Once a CRD is installed, it serves the new kind exactly like a built-in one: create, get, list, watch, update, delete, all checked by authentication, RBAC and admission.';

const devNode: DiagramNode = {
  id: 'dev',
  label: 'Dev',
  sublabel: 'kubectl',
  kind: 'user',
  x: 80,
  y: 120,
  w: 120,
  info: 'Dev, Acme’s platform engineer, working with `kubectl`. Custom resources need no special tools: the same commands work on them.',
};

/* ------------------------------------------------------------------ */
/* Diagram 1: installing a CRD and creating a custom resource           */
/* ------------------------------------------------------------------ */

const crdApi: DiagramNode = {
  id: 'api',
  label: 'API server',
  sublabel: 'kube-apiserver',
  kind: 'gateway',
  x: 380,
  y: 120,
  w: 160,
  info: apiInfo,
};

const crdEtcd: DiagramNode = {
  id: 'etcd',
  label: 'etcd',
  sublabel: 'stored objects',
  kind: 'database',
  x: 660,
  y: 120,
  w: 150,
  info: 'Where the API server keeps every object, including the CRD itself and every custom resource made from it. A custom resource is stored the same way as a Deployment.',
};

const schemaNode: DiagramNode = {
  id: 'schema',
  label: 'Schema check',
  sublabel: 'from the CRD',
  kind: 'auth',
  x: 380,
  y: 270,
  w: 160,
  info: 'The OpenAPI schema written in the CRD. The API server checks every create and update of a `PostgresCluster` against it, and rejects objects with wrong types, missing required fields or values out of range.',
};

/* ------------------------------------------------------------------ */
/* Diagram 2: the operator creates a cluster, then handles a failover   */
/* ------------------------------------------------------------------ */

const opNode: DiagramNode = {
  id: 'op',
  label: 'pg-operator',
  sublabel: 'controller Pod',
  kind: 'service',
  x: 100,
  y: 110,
  w: 150,
  info: 'The Postgres operator: a controller running in its own Deployment in the `db-system` namespace. It watches `PostgresCluster` objects and the Pods it created, and it carries the runbook for creating replicas, failing over and taking backups.',
};

const opApi: DiagramNode = {
  id: 'api',
  label: 'API server',
  sublabel: 'kube-apiserver',
  kind: 'gateway',
  x: 360,
  y: 110,
  w: 150,
  info: apiInfo,
};

const crNode: DiagramNode = {
  id: 'cr',
  label: 'billing-db',
  sublabel: 'PostgresCluster',
  kind: 'file',
  x: 620,
  y: 110,
  w: 160,
  info: 'The custom resource. Its `spec` says what the billing team wants (3 instances of Postgres 17). Its `status` is where the operator reports what’s true: which Pod is primary, how many are ready, and the conditions.',
};

const pgPod = (n: number, x: number): DiagramNode => ({
  id: `pg${n}`,
  label: `billing-db-${n}`,
  sublabel: 'Postgres Pod',
  kind: 'database',
  x,
  y: 300,
  w: 150,
  hidden: true,
  info: `Postgres instance ${n}, a Pod with its own PersistentVolumeClaim, created by the operator. A label \`role: primary\` or \`role: replica\` says which job it has right now.`,
});

const svcNode: DiagramNode = {
  id: 'svc',
  label: 'billing-db-rw',
  sublabel: 'Service',
  kind: 'loadbalancer',
  x: 100,
  y: 300,
  w: 150,
  hidden: true,
  info: 'A Service that selects only the Pod labeled `role: primary`. Apps connect to `billing-db-rw` for writes, so after a failover they reach the new primary without changing any setting.',
};

/* ------------------------------------------------------------------ */
/* Diagram 3: deleting a custom resource that has a finalizer           */
/* ------------------------------------------------------------------ */

const finApi: DiagramNode = {
  id: 'api',
  label: 'API server',
  sublabel: 'kube-apiserver',
  kind: 'gateway',
  x: 340,
  y: 120,
  w: 160,
  info: apiInfo,
};

const finOp: DiagramNode = {
  ...opNode,
  x: 620,
  y: 120,
  info: 'The same Postgres operator. It added the finalizer when the cluster was created, so it’s the one responsible for removing it.',
};

const bucket: DiagramNode = {
  id: 'bucket',
  label: 'Object storage',
  sublabel: 'backup bucket',
  kind: 'storage',
  x: 620,
  y: 280,
  w: 170,
  info: 'A bucket outside the cluster (for example S3 or Google Cloud Storage) where the operator keeps backups. Backups here survive even if the whole cluster is lost.',
};

const gcNode: DiagramNode = {
  id: 'gc',
  label: 'Garbage collector',
  sublabel: 'in controller-manager',
  kind: 'service',
  x: 340,
  y: 280,
  w: 200,
  info: 'A controller inside kube-controller-manager. When an object is deleted, it deletes the objects whose `ownerReferences` point to it, such as the Pods and claims the operator created.',
};

/* ------------------------------------------------------------------ */
/* Code                                                                 */
/* ------------------------------------------------------------------ */

const crdYaml = `apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: postgresclusters.db.acme.example.com   # <plural>.<group>
spec:
  group: db.acme.example.com
  scope: Namespaced
  names:
    kind: PostgresCluster
    plural: postgresclusters
    singular: postgrescluster
    shortNames: ["pgc"]
  versions:
    - name: v1
      served: true        # the API server answers for this version
      storage: true       # objects are saved in etcd as this version
      subresources:
        status: {}        # status gets its own endpoint
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              required: ["instances", "version", "storageSize"]
              properties:
                instances:
                  type: integer
                  minimum: 1
                  maximum: 5
                version:
                  type: string
                  enum: ["16", "17"]
                storageSize:
                  type: string     # for example "20Gi"
                backupSchedule:
                  type: string     # cron format, for example "0 2 * * *"
            status:
              type: object
              x-kubernetes-preserve-unknown-fields: true`;

const crYaml = `apiVersion: db.acme.example.com/v1
kind: PostgresCluster
metadata:
  name: billing-db
  namespace: billing
spec:
  instances: 3
  version: "17"
  storageSize: 20Gi
  backupSchedule: "0 2 * * *"     # every night at 2 am`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 3:12 am when Arjun’s phone rings. The billing team runs its own Postgres in the cluster, as a StatefulSet with three Pods: one primary that takes writes, two replicas that copy it. The node under the primary has died. Kubernetes has noticed, but it won’t start the Pod anywhere else. A StatefulSet waits until it’s sure the old Pod has stopped, and the Pod’s disk is still attached to the dead node.\n\nArjun opens the team’s runbook, "Postgres failover", and starts at step 1. Check which replica is most up to date. Promote it. Point the others at it. Change the Service so the app writes to the new primary. Forty minutes later, invoices are being saved again.\n\nNone of those steps needed Arjun’s judgment at 3 am. They needed knowledge: what a primary is, how to pick a replica, which order to do things in. Kubernetes knows none of it. It knows Pods and disks, not databases. What if the runbook could run itself?',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A new form at the society office',
      text: 'The society office has printed forms for the usual requests: a parking slot, a gate pass, a plumber visit. Say the society starts letting residents book the community hall. The office prints a new form, with boxes for date, hours and number of guests, and the clerk checks each one is filled in properly.\n\nA form alone does nothing, though. The society hires a hall manager who reads each booking, arranges chairs and cleaning, and writes what happened in the remarks column. And a booking file isn’t closed until the manager confirms the hall was handed back clean.',
    },
    {
      kind: 'table',
      caption: 'The hall booking, mapped to Kubernetes.',
      columns: ['At the society office', 'In Kubernetes'],
      rows: [
        ['Printing a new kind of form', 'Installing a CustomResourceDefinition (CRD)'],
        ['The boxes on the form, and the clerk who checks them', 'The CRD’s schema, checked by the API server'],
        ['One filled-in booking', 'A custom resource, such as `PostgresCluster billing-db`'],
        ['The hall manager who acts on bookings', 'A controller, or an operator when it encodes expert knowledge'],
        ['The remarks column', 'The resource’s `status` and its conditions'],
        ['"Don’t close this file until the hall is handed back"', 'A finalizer'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'CustomResourceDefinition (CRD)', meaning: 'An object that adds a new kind to the Kubernetes API, with a name, a group and a schema for its fields.' },
        { term: 'Custom resource', meaning: 'One object of a kind added by a CRD, stored and served by the API server like any built-in object.' },
        { term: 'Reconcile', meaning: 'One pass of a controller’s loop for one object: read it, compare with reality, act, report status.' },
        { term: 'Operator', meaning: 'A controller plus custom resources that together automate the work a human operator would do for one piece of software.' },
        { term: 'Finalizer', meaning: 'A name in an object’s `metadata.finalizers` list. While it’s there, the object can’t be fully deleted.' },
        { term: 'Condition', meaning: 'A standard entry in `status`, such as `Ready: True`, with a reason, a message and the time it last changed.' },
      ],
    },
    { kind: 'heading', text: 'A new kind of object: the CRD' },
    {
      kind: 'text',
      text: 'You’ve already used custom resources without building any. The Gateway API’s `HTTPRoute` in [Ingress and Gateway API](lesson:ingress-and-gateway-api) and Argo CD’s `Application` in [GitOps and Continuous Delivery](lesson:gitops-and-delivery) are both kinds added by CRDs. Neither is built into Kubernetes.\n\nArjun wants a kind that describes a whole Postgres cluster in one object: how many instances, which version, how much disk, when to back up. Here’s the CRD that adds it. (Real Postgres operators define richer kinds; we keep this one small so every line counts.)',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'postgresclusters-crd.yaml: a new kind, PostgresCluster, in the API group db.acme.example.com.',
      code: crdYaml,
    },
    {
      kind: 'text',
      text: 'Take it from the top. The **group** and **names** decide the URL: objects live at `/apis/db.acme.example.com/v1/namespaces/<ns>/postgresclusters`, and `kubectl get pgc` works as a short name. Using a domain you own for the group keeps your kinds from clashing with anyone else’s.\n\n**Versions** let a kind change over time. Each version can be served or not, and exactly one is the version stored in etcd.\n\nThe **schema** is the clerk. `instances` must be a whole number from 1 to 5, `version` must be "16" or "17", and three fields are required. The API server enforces all of this itself, before anything is stored. The `status` subresource gets explained in a moment.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'billing-db.yaml: one PostgresCluster for the billing team.',
      code: crYaml,
    },
    {
      kind: 'text',
      text: 'It reads like any built-in object: `apiVersion` is the group and version, `kind` is the new kind, and `spec` holds the fields the schema allows. Let’s install the CRD and create this object, including one typo on the way.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Teaching the API server a new kind',
        width: 800,
        height: 340,
        nodes: [devNode, crdApi, crdEtcd, schemaNode],
        edges: [
          { id: 'd-api', from: 'dev', to: 'api' },
          { id: 'api-etcd', from: 'api', to: 'etcd' },
          { id: 'api-schema', from: 'api', to: 'schema', both: true },
        ],
        steps: [
          {
            title: 'Before the CRD, the kind doesn’t exist',
            caption: 'Dev asks for PostgresClusters. The API server has never heard of them, so kubectl can’t even build the request.',
            focus: ['dev', 'api'],
            activeEdges: ['d-api'],
            nodeState: { dev: { tone: 'error', badge: 'unknown kind' } },
            packets: [
              { path: ['dev', 'api'], label: 'which kinds?' },
              { path: ['api', 'dev'], label: 'no pgc', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Terminal', content: lines('$ kubectl get pgc -n billing', 'error: the server doesn\'t have a resource type "pgc"') }],
          },
          {
            title: 'Dev installs the CRD',
            caption: 'A CRD is itself an ordinary object, cluster-scoped, so it needs cluster-level RBAC to create. The API server stores it in etcd like anything else.',
            focus: ['dev', 'api', 'etcd'],
            activeEdges: ['d-api', 'api-etcd'],
            packets: [
              { path: ['dev', 'api'], label: 'create CRD' },
              { path: ['api', 'etcd'], label: 'store CRD', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Terminal', content: lines('$ kubectl apply -f postgresclusters-crd.yaml', 'customresourcedefinition.apiextensions.k8s.io/', '  postgresclusters.db.acme.example.com created') }],
          },
          {
            title: 'A new endpoint appears',
            caption: 'Within seconds, the API server starts serving `/apis/db.acme.example.com/v1/.../postgresclusters`. No restart, no code change: the new kind shows up in API discovery next to Pods and Deployments.',
            focus: ['dev', 'api'],
            activeEdges: ['d-api'],
            nodeState: { api: { tone: 'ok', badge: 'serves pgc' } },
            packets: [{ path: ['api', 'dev'], label: 'created', tone: 'response' }],
            inspect: [{ label: 'Terminal (columns trimmed)', content: lines('$ kubectl api-resources --api-group=db.acme.example.com', 'NAME              SHORTNAMES   APIVERSION', 'postgresclusters  pgc          db.acme.example.com/v1') }],
          },
          {
            title: 'A typo: 7 instances',
            caption: 'Arjun sends Dev the first `billing-db.yaml`, and it has a typo: `instances: 7`. Dev applies it, and the API server checks it against the CRD’s schema before storing anything.',
            focus: ['dev', 'api', 'schema'],
            activeEdges: ['d-api', 'api-schema'],
            packets: [
              { path: ['dev', 'api'], label: 'create billing-db' },
              { path: ['api', 'schema'], label: 'instances: 7', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The schema says no',
            caption: 'The schema allows at most 5. The API server answers `422 Unprocessable Entity` and names the field. Nothing reaches etcd, so no controller will ever see the bad object.',
            focus: ['dev', 'api', 'schema'],
            activeEdges: ['api-schema', 'd-api'],
            nodeState: { schema: { tone: 'error', badge: 'max 5' }, dev: { tone: 'error', badge: '422' } },
            packets: [
              { path: ['schema', 'api'], label: 'invalid', tone: 'error' },
              { path: ['api', 'dev'], label: '422', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Terminal (wrapped)', content: lines('$ kubectl apply -f billing-db.yaml', 'The PostgresCluster "billing-db" is invalid:', 'spec.instances: Invalid value: 7: spec.instances', 'in body should be less than or equal to 5'), language: 'text' }],
          },
          {
            title: 'Fixed to 3, and stored',
            caption: 'With `instances: 3` the object passes the schema. The API server stores it and answers `201 Created`.',
            focus: ['dev', 'api', 'schema', 'etcd'],
            activeEdges: ['d-api', 'api-schema', 'api-etcd'],
            nodeState: { schema: { tone: 'ok', badge: 'valid' }, etcd: { tone: 'ok', badge: 'stored' } },
            packets: [
              { path: ['dev', 'api', 'schema'], label: 'instances: 3' },
              { path: ['api', 'etcd'], label: 'store', tone: 'data', delay: 2 },
              { path: ['api', 'dev'], label: '201 Created', tone: 'response', delay: 3 },
            ],
            inspect: [{ label: 'Terminal', content: lines('$ kubectl apply -f billing-db.yaml', 'postgrescluster.db.acme.example.com/billing-db created') }],
          },
          {
            title: 'Stored, and nothing else happens',
            caption: 'The object is there, but no Pods, no disks, no database. A custom resource is only data: a filled-in form with no hall manager to read it. That’s the controller’s job.',
            focus: ['dev', 'api', 'etcd'],
            activeEdges: ['d-api'],
            nodeState: { etcd: { tone: 'ok', badge: 'stored' }, api: { tone: 'warn', badge: 'no controller' } },
            packets: [
              { path: ['dev', 'api'], label: 'get pods' },
              { path: ['api', 'dev'], label: 'none', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Terminal', content: lines('$ kubectl get pgc -n billing', 'NAME         AGE', 'billing-db   12s', '$ kubectl get pods -n billing -l cluster=billing-db', 'No resources found in billing namespace.'), language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A CRD teaches the API server a new noun. It doesn’t teach anything how to act on it.**',
    },
    { kind: 'heading', text: 'A controller you write: the reconcile loop' },
    {
      kind: 'text',
      text: 'To make `billing-db` mean something, Arjun needs a controller: the same kind of loop you met in [Desired State and Controllers](lesson:desired-state-and-controllers), only now he writes it. It runs as an ordinary Deployment in the cluster, with a ServiceAccount whose RBAC rules let it watch PostgresClusters and manage Pods, claims and Services.\n\nThe heart of it is one function, usually called `Reconcile`. The framework calls it with the name of one object whenever anything about that object might have changed. The function never asks "what event happened?". It looks at the whole picture and makes one step of progress.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'The shape of a reconcile function, as pseudocode. Real ones are usually written in Go with a framework.',
      code: `reconcile(namespace, name):
  pgc = get PostgresCluster(namespace, name)
  if not found: return                       # deleted, nothing to do

  # observe: what exists right now?
  pods = list Pods with label cluster=name

  # compare and act: one step toward the spec
  if count(pods) < pgc.spec.instances:
      create the next Pod and its claim, owned by pgc
  if no Pod has role=primary:
      promote the most up-to-date replica
  point Service <name>-rw at the primary

  # report: what's true now
  write pgc.status (primary, readyInstances, conditions)
  return requeue if not finished yet`,
    },
    {
      kind: 'text',
      text: 'Four habits make a reconcile function safe. It’s **level-triggered**: it compares the whole state, so a missed event or a restart does no harm. It’s **idempotent**: running it twice in a row does nothing the second time, because everything is already in place. It changes the cluster **only through the API server**, by writing objects, never by reaching around it. And every object it creates carries an **owner reference** pointing back to `billing-db`, so Kubernetes knows who made what.\n\nYou rarely start from nothing. **kubebuilder** and the **Operator SDK** generate a Go project with the watches, caching and retries wired up, so you write only `Reconcile`. **Kopf** does the same for Python, and the **Java Operator SDK** for Java.\n\n**A reconcile function doesn’t ask what happened. It asks what’s true, and takes one step toward what’s wanted.**',
    },
    { kind: 'heading', text: 'Status and conditions: the remarks column' },
    {
      kind: 'text',
      text: 'The spec is the booking form. The **status** is the remarks column, and only the controller writes it. The `status: {}` line under `subresources` in the CRD splits the two apart. Writes to the object ignore any changes to `status`, and writes to the separate `/status` endpoint ignore everything else. So Arjun’s `kubectl apply` can never overwrite what the operator reported, and RBAC can give the operator the right to update status without the right to change the spec.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'billing-db’s status after the operator finished creating it.',
      code: `status:
  currentPrimary: billing-db-1
  readyInstances: 3
  observedGeneration: 1
  conditions:
    - type: Ready
      status: "True"
      reason: AllInstancesReady
      message: 3 of 3 instances are ready
      lastTransitionTime: "2026-12-02T09:41:07Z"
      observedGeneration: 1`,
    },
    {
      kind: 'text',
      text: 'A **condition** is a small standard record, so every tool can read it. `type` names what’s being reported. `status` is `"True"`, `"False"` or `"Unknown"`. `reason` is one CamelCase word for programs, and `message` is a sentence for people. `lastTransitionTime` says when the status last flipped.\n\n`observedGeneration` answers a question that catches people out. Every change to an object’s spec raises its `metadata.generation` by one. When the operator finishes reconciling, it copies the generation it worked from into status. If the two numbers differ, the status describes an older spec, and "Ready" may not mean what you think.\n\nBecause conditions follow one shape, generic tools work on any kind: `kubectl wait --for=condition=Ready pgc/billing-db -n billing` waits for this one, with no special support.',
    },
    {
      kind: 'think',
      question: 'Arjun changes `instances` from 3 to 4. A second later, `kubectl get pgc billing-db -o yaml` still shows `Ready: True` with `message: 3 of 3 instances are ready`. Is the cluster ready with 4?',
      answer: 'Not necessarily. The spec change raised `metadata.generation` to 2, but the condition still says `observedGeneration: 1`. The operator hasn’t finished reconciling the new spec, so this status describes the old one. Wait until `observedGeneration` is 2 and the condition says 4 of 4. That’s why well-written controllers set `observedGeneration`, and why `kubectl wait` alone can return too early if they don’t.',
    },
    { kind: 'heading', text: 'Operators: the runbook that runs itself' },
    {
      kind: 'text',
      text: 'A controller that creates Pods from a count is useful. A controller that knows what a Postgres primary is, how to pick the best replica and when to take a backup is something more. That’s an **operator**. The Kubernetes docs describe the operator pattern as one that "aims to capture the key aim of a human operator who is managing a service or set of services."\n\nIn other words, an operator is Arjun’s runbook turned into code, running all the time, watching the same objects he would. The jobs the docs list for operators include deploying an app on demand, taking and restoring backups, handling upgrades along with related changes such as database schemas, and choosing a leader for apps that can’t elect one themselves.\n\nLet’s watch Arjun’s operator create `billing-db`, and then handle the 3 am failure without him.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The operator builds a Postgres cluster, then fails over',
        width: 800,
        height: 380,
        nodes: [opNode, opApi, crNode, svcNode, pgPod(1, 300), pgPod(2, 480), pgPod(3, 660)],
        edges: [
          { id: 'op-api', from: 'op', to: 'api', both: true },
          { id: 'api-cr', from: 'api', to: 'cr', both: true },
          { id: 'api-svc', from: 'api', to: 'svc', hidden: true },
          { id: 'api-pg1', from: 'api', to: 'pg1', hidden: true },
          { id: 'api-pg2', from: 'api', to: 'pg2', hidden: true },
          { id: 'api-pg3', from: 'api', to: 'pg3', hidden: true },
        ],
        steps: [
          {
            title: 'The operator is watching',
            caption: 'The operator runs as a Deployment in `db-system`. When it starts, it lists all PostgresClusters and the Pods it owns, then keeps a watch open on each kind.',
            focus: ['op', 'api'],
            activeEdges: ['op-api'],
            nodeState: { op: { tone: 'ok', badge: 'watching' } },
            packets: [
              { path: ['op', 'api'], label: 'watch pgc, Pods' },
              { path: ['api', 'op'], label: 'stream open', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'billing-db arrives',
            caption: 'The object Arjun created comes down the watch as an `ADDED` event. The framework calls `Reconcile` for `billing/billing-db`.',
            focus: ['api', 'op', 'cr'],
            activeEdges: ['op-api', 'api-cr'],
            packets: [{ path: ['cr', 'api', 'op'], label: 'ADDED billing-db', tone: 'event' }],
          },
          {
            title: 'Compare: 3 wanted, 0 exist',
            caption: 'The spec asks for 3 instances of Postgres 17. The operator finds no Pods labeled `cluster=billing-db`. It starts with the first one, the primary.',
            focus: ['op'],
            nodeState: { op: { tone: 'busy', badge: 'want 3, have 0' } },
            inspect: [{ label: 'The comparison', language: 'text', content: lines('desired  spec.instances            3', 'current  Pods with cluster=billing-db 0', 'primary  none', '', 'action   create billing-db-1 as primary') }],
          },
          {
            title: 'The primary is created',
            caption: 'The operator creates a claim and a Pod, `billing-db-1`, labeled `role: primary`, with an owner reference to `billing-db`. The scheduler and kubelet start it as usual, and Postgres starts a new, empty database.',
            show: ['pg1', 'api-pg1'],
            focus: ['op', 'api', 'pg1'],
            activeEdges: ['op-api', 'api-pg1'],
            nodeState: { op: { tone: 'busy', badge: 'want 3, have 1' }, pg1: { tone: 'ok', badge: 'primary' } },
            packets: [
              { path: ['op', 'api'], label: 'create Pod 1' },
              { path: ['api', 'pg1'], label: 'start', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Pod metadata (trimmed)', content: lines('metadata:', '  name: billing-db-1', '  labels: { cluster: billing-db, role: primary }', '  ownerReferences:', '  - apiVersion: db.acme.example.com/v1', '    kind: PostgresCluster', '    name: billing-db', '    controller: true'), language: 'yaml' }],
          },
          {
            title: 'Two replicas follow it',
            caption: 'Next pass: 1 of 3. The operator creates `billing-db-2` and `billing-db-3` as replicas. Each copies the primary’s data, then keeps streaming its changes.',
            show: ['pg2', 'pg3', 'api-pg2', 'api-pg3'],
            focus: ['op', 'api', 'pg2', 'pg3'],
            activeEdges: ['op-api', 'api-pg2', 'api-pg3'],
            nodeState: { op: { tone: 'busy', badge: 'want 3, have 3' }, pg1: { tone: 'ok', badge: 'primary' }, pg2: { badge: 'replica' }, pg3: { badge: 'replica' } },
            packets: [
              { path: ['op', 'api'], label: 'create Pods 2, 3' },
              { path: ['api', 'pg2'], label: 'start', tone: 'data', delay: 1 },
              { path: ['api', 'pg3'], label: 'start', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'A Service for writes',
            caption: 'The operator creates `billing-db-rw`, a Service whose selector is `role: primary`. The billing app connects to that name and never needs to know which Pod is primary.',
            show: ['svc', 'api-svc'],
            focus: ['op', 'api', 'svc'],
            activeEdges: ['op-api', 'api-svc'],
            nodeState: { svc: { tone: 'ok', badge: 'to billing-db-1' }, pg1: { tone: 'ok', badge: 'primary' }, pg2: { badge: 'replica' }, pg3: { badge: 'replica' } },
            packets: [
              { path: ['op', 'api'], label: 'create Service' },
              { path: ['api', 'svc'], label: 'role=primary', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Status: Ready',
            caption: 'All three Pods are ready, so the operator writes the remarks column through the `/status` endpoint: who’s primary, how many are ready, and `Ready: True`.',
            focus: ['op', 'api', 'cr'],
            activeEdges: ['op-api', 'api-cr'],
            nodeState: { cr: { tone: 'ok', badge: 'Ready' }, op: { tone: 'ok', badge: 'in sync' }, pg1: { tone: 'ok', badge: 'primary' }, pg2: { badge: 'replica' }, pg3: { badge: 'replica' } },
            packets: [{ path: ['op', 'api', 'cr'], label: 'update status', tone: 'data' }],
            inspect: [{ label: 'Waiting for it', content: lines('$ kubectl wait --for=condition=Ready \\', '    pgc/billing-db -n billing', 'postgrescluster.db.acme.example.com/billing-db', '  condition met') }],
          },
          {
            title: '3:12 am: the primary’s node dies',
            caption: 'The node under `billing-db-1` stops responding. Its Pod becomes not ready, and the change comes down the operator’s watch. Writes to `billing-db-rw` start failing.',
            focus: ['pg1', 'api', 'op', 'svc'],
            activeEdges: ['api-pg1', 'op-api'],
            nodeState: { pg1: { tone: 'error', badge: 'node down' }, svc: { tone: 'error', badge: 'no primary' }, pg2: { badge: 'replica' }, pg3: { badge: 'replica' } },
            packets: [{ path: ['api', 'op'], label: 'Pod 1 not ready', tone: 'event' }],
          },
          {
            title: 'Compare: no healthy primary',
            caption: 'This is the runbook’s step 1, done in code. The operator checks how far each replica has replayed the primary’s change log, and picks the one that’s furthest along, so the fewest changes are lost.',
            focus: ['op', 'pg2', 'pg3'],
            nodeState: { op: { tone: 'busy', badge: 'failing over' }, pg1: { tone: 'error', badge: 'node down' }, pg2: { tone: 'ok', badge: 'most recent' }, pg3: { badge: 'replica' } },
            inspect: [{ label: 'Replay position (LSN)', language: 'text', content: lines('billing-db-2   0/5A3C1F8   <- furthest along', 'billing-db-3   0/5A3B000', '', 'action   promote billing-db-2') }],
          },
          {
            title: 'billing-db-2 is promoted',
            caption: 'The operator tells Postgres in `billing-db-2` to promote itself. Then it moves the labels through the API server: `billing-db-2` becomes `role: primary`, and the lost Pod loses that label, so the Service won’t send it writes if its node comes back.',
            focus: ['op', 'api', 'pg2', 'pg1'],
            activeEdges: ['op-api', 'api-pg2'],
            nodeState: { pg1: { tone: 'error', badge: 'fenced' }, pg2: { tone: 'ok', badge: 'primary' }, pg3: { badge: 'replica' } },
            packets: [
              { path: ['op', 'api'], label: 'relabel Pods' },
              { path: ['api', 'pg2'], label: 'role: primary', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Writes flow again',
            caption: 'The Service’s selector still says `role: primary`, and that now matches `billing-db-2`, so the app’s connections land there. The operator points `billing-db-3` at the new primary to copy from.',
            focus: ['svc', 'pg2', 'pg3', 'api'],
            activeEdges: ['api-svc', 'api-pg3'],
            nodeState: { svc: { tone: 'ok', badge: 'to billing-db-2' }, pg2: { tone: 'ok', badge: 'primary' }, pg3: { badge: 'follows 2' }, pg1: { tone: 'error', badge: 'fenced' } },
            packets: [
              { path: ['api', 'svc'], label: 'endpoint: Pod 2', tone: 'data' },
              { path: ['api', 'pg3'], label: 'follow Pod 2', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The remarks column tells the story',
            caption: 'The operator records the new primary and a `Ready: False` condition until the third instance is rebuilt. Arjun reads it over breakfast. Nobody was paged, and the runbook ran exactly the same way it would at 3 pm.',
            focus: ['op', 'api', 'cr'],
            activeEdges: ['op-api', 'api-cr'],
            nodeState: { cr: { tone: 'warn', badge: '2 of 3 ready' }, pg2: { tone: 'ok', badge: 'primary' }, pg3: { badge: 'follows 2' }, pg1: { tone: 'error', badge: 'fenced' } },
            packets: [{ path: ['op', 'api', 'cr'], label: 'update status', tone: 'data' }],
            inspect: [{ label: 'status (trimmed)', content: lines('status:', '  currentPrimary: billing-db-2', '  readyInstances: 2', '  conditions:', '  - type: Ready', '    status: "False"', '    reason: InstanceRebuilding', '    message: 2 of 3 instances are ready'), language: 'yaml' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice that the operator never ran Postgres itself. It created Pods, claims and a Service and moved labels, all through the same API every other controller uses. The one thing it did outside Kubernetes was ask Postgres to promote. What it added was knowledge.\n\n**An operator is the expert’s runbook, written as a controller, running at 3 am without waking the expert.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Operators you might install rather than write',
      text: '**CloudNativePG** runs Postgres from a `Cluster` resource, with replicas, failover and backups to object storage. **cert-manager** adds `Certificate` and `Issuer` resources and renews certificates before they expire. The **Prometheus Operator** adds kinds such as `ServiceMonitor`, so teams describe what to scrape instead of editing one shared config file. The **External Secrets Operator** from [ConfigMaps and Secrets](lesson:configmaps-and-secrets) works the same way.',
    },
    { kind: 'heading', text: 'Finalizers: cleanup before deletion' },
    {
      kind: 'text',
      text: 'One question is left: what happens when someone deletes `billing-db`? Owner references take care of the Pods, claims and Service: once the owner is gone, the garbage collector deletes them. But the operator may need to do something first, such as taking one last backup, or removing things that live outside the cluster, where owner references can’t reach.\n\nThat’s what a **finalizer** is for. When the operator first sees `billing-db`, it adds `db.acme.example.com/final-backup` to `metadata.finalizers`. From then on, a delete request only marks the object: the API server sets `metadata.deletionTimestamp` and keeps it. Only when every finalizer has been removed from the list is the object actually deleted.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Deleting a PostgresCluster that has a finalizer',
        width: 800,
        height: 340,
        nodes: [devNode, finApi, finOp, bucket, gcNode],
        edges: [
          { id: 'd-api', from: 'dev', to: 'api' },
          { id: 'api-op', from: 'api', to: 'op', both: true },
          { id: 'op-bucket', from: 'op', to: 'bucket', both: true },
          { id: 'api-gc', from: 'api', to: 'gc', both: true },
        ],
        steps: [
          {
            title: 'A finalizer is on the object',
            caption: 'The billing team is moving to a managed database, and Dev is asked to delete `billing-db`. Its metadata carries the operator’s finalizer, so deletion will wait for the operator.',
            focus: ['api'],
            nodeState: { api: { badge: '1 finalizer' } },
            inspect: [{ label: 'billing-db metadata (trimmed)', content: lines('metadata:', '  name: billing-db', '  namespace: billing', '  generation: 1', '  finalizers:', '  - db.acme.example.com/final-backup'), language: 'yaml' }],
          },
          {
            title: 'Dev deletes it, and it stays',
            caption: 'The API server sees a finalizer, so it only sets `deletionTimestamp` and accepts the request. The object still exists and shows as being deleted. Once marked, finalizers can only be removed, not added.',
            focus: ['dev', 'api'],
            activeEdges: ['d-api'],
            nodeState: { api: { tone: 'warn', badge: 'Terminating' } },
            packets: [
              { path: ['dev', 'api'], label: 'DELETE billing-db' },
              { path: ['api', 'dev'], label: 'marked', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Metadata now (trimmed)', content: lines('metadata:', '  name: billing-db', '  deletionTimestamp: "2026-12-02T11:20:45Z"', '  finalizers:', '  - db.acme.example.com/final-backup'), language: 'yaml' }],
          },
          {
            title: 'The operator sees the mark',
            caption: 'Setting `deletionTimestamp` is an update, so it comes down the operator’s watch as `MODIFIED`. `Reconcile` sees the timestamp and switches to its cleanup path.',
            focus: ['api', 'op'],
            activeEdges: ['api-op'],
            nodeState: { api: { tone: 'warn', badge: 'Terminating' }, op: { tone: 'busy', badge: 'cleaning up' } },
            packets: [{ path: ['api', 'op'], label: 'MODIFIED', tone: 'event' }],
          },
          {
            title: 'One last backup',
            caption: 'The operator asks the current primary for a full backup and sends it to the bucket outside the cluster. The Pods are still running, because nothing has been deleted yet.',
            focus: ['op', 'bucket'],
            activeEdges: ['op-bucket'],
            nodeState: { api: { tone: 'warn', badge: 'Terminating' }, op: { tone: 'busy', badge: 'backing up' } },
            packets: [{ path: ['op', 'bucket'], label: 'final backup', tone: 'data' }],
          },
          {
            title: 'The backup is safe',
            caption: 'The bucket confirms the upload. The operator’s job for this finalizer is done.',
            focus: ['op', 'bucket'],
            activeEdges: ['op-bucket'],
            nodeState: { api: { tone: 'warn', badge: 'Terminating' }, bucket: { tone: 'ok', badge: 'backup saved' } },
            packets: [{ path: ['bucket', 'op'], label: 'stored', tone: 'response' }],
            inspect: [{ label: 'In the bucket', content: lines('billing-db/final-20261202T112051Z/base.tar.gz', 'billing-db/final-20261202T112051Z/wal/'), language: 'text' }],
          },
          {
            title: 'The operator removes its finalizer',
            caption: 'Each controller removes only its own finalizer. The operator patches the object so the list is empty, and the API server answers `200 OK`.',
            focus: ['op', 'api'],
            activeEdges: ['api-op'],
            nodeState: { op: { tone: 'ok', badge: 'done' }, api: { badge: '0 finalizers' } },
            packets: [
              { path: ['op', 'api'], label: 'remove finalizer' },
              { path: ['api', 'op'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Deleted, and its children follow',
            caption: 'With no finalizers left, the API server deletes `billing-db`. The garbage collector finds the Pods, claims and Service whose owner reference points to it, and deletes them too. The data lives on in the bucket.',
            focus: ['api', 'gc'],
            activeEdges: ['api-gc'],
            nodeState: { api: { tone: 'ok', badge: 'deleted' }, gc: { tone: 'busy', badge: 'removing 7' }, bucket: { tone: 'ok', badge: 'backup saved' } },
            packets: [
              { path: ['api', 'gc'], label: 'owner gone', tone: 'event' },
              { path: ['gc', 'api'], label: 'delete children', delay: 1 },
            ],
            inspect: [{ label: 'Owned objects removed', language: 'text', content: lines('pod/billing-db-1, pod/billing-db-2, pod/billing-db-3', 'pvc/billing-db-1, pvc/billing-db-2, pvc/billing-db-3', 'service/billing-db-rw') }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A finalizer is a promise: "don’t delete this until I’ve cleaned up". Someone has to be around to keep it.**',
    },
    {
      kind: 'think',
      question: 'Months later, someone uninstalls the operator first, and then deletes a PostgresCluster. It has been stuck in `Terminating` for a day. What happened, and what can you do?',
      answer: 'The finalizer is still in the list, and the only program that would ever remove it is gone, so the object waits forever. Reinstalling the operator is the clean fix: it sees the timestamp, runs its cleanup and removes the finalizer. The forced fix is `kubectl patch pgc billing-db -n billing --type=merge -p \'{"metadata":{"finalizers":null}}\'`, which deletes the object but skips the cleanup, so do that step by hand first. The same rule explains a common mistake: delete custom resources before you remove their operator or CRD.',
    },
    { kind: 'heading', text: 'When not to build an operator' },
    {
      kind: 'text',
      text: 'Operators are powerful, and that makes them tempting. But an operator is a program that holds wide permissions in your cluster and runs at 3 am without supervision. Every bug in it is a bug in production. Before writing one, check the cheaper options.',
    },
    {
      kind: 'table',
      columns: ['If you need…', 'Reach for', 'Not'],
      rows: [
        ['The same manifests for several environments', 'Helm or Kustomize ([Helm and Kustomize](lesson:helm-and-kustomize))', 'An operator that templates YAML'],
        ['A task that runs on a schedule', 'A CronJob', 'A controller that sleeps and wakes up'],
        ['A database, a queue or certificates', 'A mature operator from the project itself, or a managed service', 'Your own, unless running that software is your business'],
        ['Rules about what may be created', 'Admission policies ([Pod Security](lesson:pod-security))', 'A controller that deletes bad objects afterwards'],
        ['Day-2 work that needs judgment, for software you own', 'An operator', 'A runbook someone runs by hand at 3 am'],
      ],
    },
    {
      kind: 'text',
      text: 'An operator earns its keep when three things are true: the software has real operational knowledge (failover, backups, upgrades in the right order), that work happens often or at bad hours, and someone will own the operator as seriously as the software it runs. If only the first is true, a good runbook may be enough.\n\nThere’s a cost even when you install someone else’s. CRDs are cluster-wide, so two tools can’t both own the same kind, and upgrading a CRD’s schema affects every team that uses it.\n\n**Write an operator for knowledge you’d otherwise page a person for. For everything else, use the boring tool.**',
    },
    {
      kind: 'think',
      question: 'A teammate proposes a `NotesApp` custom resource and an operator that creates a Deployment, a Service and an HTTPRoute from it, "so developers write five lines instead of eighty". Good idea?',
      answer: 'Probably not yet. Nothing here needs ongoing judgment: the work happens once, at apply time, and it’s pure templating. A Helm chart or a Kustomize base gives the same short input with no program to run, secure and upgrade. An operator would make sense if the app needed live operational decisions, such as running a data migration before each upgrade and rolling back if it failed. Start with templates, and add a controller only when a runbook starts to appear.',
    },
  ],
  takeaways: [
    'A **CustomResourceDefinition** adds a new kind to the Kubernetes API, with a group, names, versions and a schema that the API server enforces on every write.',
    'A **custom resource** on its own is only data. A **controller** gives it meaning by watching it and reconciling: observe, compare, act, then report status.',
    'Good reconcile functions are level-triggered and idempotent, act only through the API server, and set owner references on what they create.',
    '**Status** belongs to the controller. Conditions (`type`, `status`, `reason`, `message`) and `observedGeneration` tell you whether it has caught up with the spec.',
    'An **operator** encodes a human operator’s knowledge, such as Postgres failover and backups. **Finalizers** let it clean up before an object is deleted.',
    'Build an operator only for software with real day-2 knowledge that someone will own; use Helm, Kustomize, CronJobs or an existing operator otherwise.',
  ],
  explainIt:
    'A CustomResourceDefinition teaches the API server a new kind, such as PostgresCluster, with a schema it enforces. The new objects get the same storage, RBAC and kubectl support as built-ins, but on their own they’re only data. A controller watches them and reconciles each one: it compares the spec with what exists, takes one step toward it, and writes status with standard conditions. An operator is a controller that encodes what an expert would do for a piece of software, such as promoting the most up-to-date Postgres replica when the primary fails. A finalizer lets it take a last backup before the object is deleted. I only build one when the software needs ongoing operational judgment; otherwise templates or an existing operator are safer.',
  references: [
    {
      title: 'Operator pattern',
      url: 'https://kubernetes.io/docs/concepts/extend-kubernetes/operator/',
      source: 'Kubernetes documentation',
      note: 'What operators are for, examples of what they automate, and a list of frameworks for writing one. Short.',
    },
    {
      title: 'Extend the Kubernetes API with CustomResourceDefinitions',
      url: 'https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/',
      source: 'Kubernetes documentation',
      note: 'The full CRD reference: schemas, validation, versions, the status subresource and finalizers. Intermediate to advanced.',
    },
  ],
});
