import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- StatefulSet diagram ---------- */

const stsCtrl: DiagramNode = {
  id: 'ctrl',
  label: 'StatefulSet',
  sublabel: 'controller',
  kind: 'service',
  x: 110,
  y: 190,
  w: 170,
  info: 'The StatefulSet controller, part of kube-controller-manager. Like the ReplicaSet controller, it compares desired and actual Pods. Unlike it, it gives each Pod a fixed name and its own storage, and works through them in order.',
};

const stsPod = (n: number, y: number): DiagramNode => ({
  id: `p${n}`,
  label: `postgres-${n}`,
  sublabel: 'Pod',
  kind: 'container',
  x: 400,
  y,
  w: 150,
  hidden: true,
  info: `Pod number ${n} of the StatefulSet. Its name is always \`postgres-${n}\`, and its DNS name is always \`postgres-${n}.postgres.notes.svc.cluster.local\`, even after it is replaced or moved to another node.`,
});

const stsClaim = (n: number, y: number): DiagramNode => ({
  id: `v${n}`,
  label: `data-postgres-${n}`,
  sublabel: 'PVC, 10Gi',
  kind: 'storage',
  x: 670,
  y,
  w: 190,
  hidden: true,
  info: `The PersistentVolumeClaim for postgres-${n}, made from the \`data\` claim template. It belongs to this one Pod, and it is kept when the Pod is deleted, so a replacement postgres-${n} finds the same data.`,
});

/* ---------- DaemonSet diagram ---------- */

const dsCtrl: DiagramNode = {
  id: 'ctrl',
  label: 'DaemonSet',
  sublabel: 'controller',
  kind: 'service',
  x: 110,
  y: 196,
  w: 160,
  info: 'The DaemonSet controller, part of kube-controller-manager. It watches the list of nodes and makes sure each eligible node runs exactly one copy of the Pod.',
};

const agent = (n: number, y: number, hidden = false): DiagramNode => ({
  id: `a${n}`,
  label: 'log-agent',
  sublabel: 'DaemonSet Pod',
  kind: 'monitor',
  x: 400,
  y,
  w: 150,
  hidden,
  info: `The log agent on node-${n}. It reads log files from this node’s \`/var/log\` directory and would forward them to a central log store. It only ever sees its own node.`,
});

const appPod = (n: number, y: number): DiagramNode => ({
  id: `n${n}`,
  label: 'notes-api',
  sublabel: 'Deployment Pod',
  kind: 'container',
  x: 650,
  y,
  w: 150,
  info: `A notes-api replica that the scheduler placed on node-${n}. Its container writes logs to standard output, which the node stores as files under \`/var/log\`.`,
});

/* ---------- CronJob and Job diagram ---------- */

const cron: DiagramNode = {
  id: 'cron',
  label: 'CronJob',
  sublabel: 'notes-reindex',
  kind: 'clock',
  x: 95,
  y: 210,
  w: 150,
  info: 'The CronJob `notes-reindex`. On its schedule, 03:00 UTC every day, the CronJob controller creates a new Job from its `jobTemplate`. It does nothing else.',
};

const job: DiagramNode = {
  id: 'job',
  label: 'Job',
  sublabel: 'notes-reindex-29933460',
  kind: 'worker',
  x: 330,
  y: 210,
  w: 200,
  hidden: true,
  info: 'Tonight’s Job. Its name is the CronJob name plus the scheduled time in minutes since 1970. The Job controller creates Pods for it until 4 of them have succeeded, at most 2 at a time.',
};

const jobPod = (n: number, y: number): DiagramNode => ({
  id: `j${n}`,
  label: `index ${n}`,
  sublabel: 'Pod',
  kind: 'container',
  x: 620,
  y,
  w: 170,
  hidden: true,
  info: `The Pod for completion index ${n}. It finds its index in the \`JOB_COMPLETION_INDEX\` environment variable and rebuilds search shard ${n} of 4. Exit code 0 means this index is done.`,
});

const postgresYaml = `apiVersion: v1
kind: Service
metadata:
  name: postgres
  namespace: notes
spec:
  clusterIP: None          # headless: a DNS name for each Pod
  selector:
    app: postgres
  ports:
  - name: postgres
    port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: notes
spec:
  serviceName: postgres    # the headless Service above
  replicas: 3
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
      - name: postgres
        image: postgres:17
        ports:
        - name: postgres
          containerPort: 5432
        env:
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: notes-db
              key: PGPASSWORD
        # Data in a subfolder: a new disk may contain lost+found
        - name: PGDATA
          value: /var/lib/postgresql/17/docker
        volumeMounts:
        - name: data
          mountPath: /var/lib/postgresql
        readinessProbe:
          exec:
            command: ["pg_isready", "-U", "postgres"]
          periodSeconds: 5
  volumeClaimTemplates:            # one claim per Pod
  - metadata:
      name: data
    spec:
      accessModes: ["ReadWriteOnce"]
      resources:
        requests:
          storage: 10Gi`;

const daemonSetYaml = `apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: log-agent
  namespace: logging
spec:
  selector:
    matchLabels:
      app: log-agent
  template:
    metadata:
      labels:
        app: log-agent
    spec:
      containers:
      - name: fluent-bit
        image: fluent/fluent-bit:5.2.1
        volumeMounts:
        - name: varlog
          mountPath: /var/log
          readOnly: true
      volumes:
      - name: varlog
        hostPath:              # a directory on the node itself
          path: /var/log`;

const jobYaml = `apiVersion: batch/v1
kind: Job
metadata:
  name: notes-migrate-1-4-2
  namespace: notes
spec:
  backoffLimit: 3                  # give up after 3 retries
  activeDeadlineSeconds: 600       # and after 10 minutes in total
  ttlSecondsAfterFinished: 86400   # delete the Job a day after it ends
  template:
    spec:
      restartPolicy: Never         # a failed Pod is replaced, not restarted
      containers:
      - name: migrate
        image: registry.example.com/acme/notes-api:1.4.2
        command: ["node", "scripts/migrate.js"]`;

const cronJobYaml = `apiVersion: batch/v1
kind: CronJob
metadata:
  name: notes-reindex
  namespace: notes
spec:
  schedule: "0 3 * * *"            # 03:00 every day
  timeZone: "Etc/UTC"
  concurrencyPolicy: Forbid        # skip a run if the last one is still going
  startingDeadlineSeconds: 600     # a run may start up to 10 minutes late
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 1
  jobTemplate:
    spec:
      completionMode: Indexed      # Pods get index 0, 1, 2, 3
      completions: 4
      parallelism: 2
      backoffLimit: 4
      template:
        spec:
          restartPolicy: Never
          containers:
          - name: reindex
            image: registry.example.com/acme/notes-api:1.4.2
            command: ["node", "scripts/reindex.js"]`;

const JOB = 'notes-reindex-29933460';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Before notes-api 1.4.2 can serve traffic, Acme has to add a column to the `notes` table. Dev has a migration script and a Deployment habit, so the first try is a Deployment with one replica. The script runs, prints `done` and exits with code 0. Then the kubelet starts it again. And again. A Deployment’s Pods must use `restartPolicy: Always`, so a program that finished counts as one that needs restarting. RESTARTS climbs, and soon the Pod shows `CrashLoopBackOff`, for a script that worked.\n\nA Deployment assumes every Pod is an interchangeable copy that should run forever. Pods get random names like `notes-api-7c9d6b8f5-x2k4p`, land wherever there’s room, and come back with a new name and IP after every replacement. That suits a stateless web service like notes-api. Three other kinds of work don’t fit:',
    },
    {
      kind: 'list',
      items: [
        '**A database** such as Acme’s Postgres. Each copy has its own data on its own disk, and other programs need to reach a specific copy by name.',
        '**A node agent**, such as a log collector. It must run exactly once on every node, including nodes that join later.',
        '**A task that finishes**, such as that migration or a nightly cleanup. It should run until it succeeds and then stop, not be restarted forever.',
      ],
    },
    {
      kind: 'text',
      text: 'Kubernetes has a workload type for each: the **StatefulSet**, the **DaemonSet** and the **Job**, plus the **CronJob**, which runs Jobs on a schedule. All of them are controllers, like the ones in [Desired State and Controllers](lesson:desired-state-and-controllers): each watches its objects and creates or deletes Pods to match a spec. What changes is the rule each one follows.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The people who keep a housing society running',
      text: 'Think of an apartment society. Delivery riders come and go: any rider can bring any order, and nobody minds which one shows up. The flats are different. Flat 1 always has the same number, the same address and its own storeroom. When one tenant moves out, the next moves into flat 1 and finds flat 1’s storeroom just as it was.\n\nEvery tower has its own guard at the gate, and a newly built tower gets a guard too. The plumber comes to fix a leak and leaves once it’s fixed. And the garbage van comes at 7 every morning, whether anyone calls it or not.',
    },
    {
      kind: 'table',
      caption: 'Five kinds of workers, five workload types.',
      columns: ['In the society', 'In Kubernetes', 'Its rule'],
      rows: [
        ['Delivery riders: any one will do', 'Deployment', 'Interchangeable copies that run forever'],
        ['Numbered flats, each with an address and a storeroom', 'StatefulSet', 'A fixed identity and its own storage, in order'],
        ['A guard at every tower gate, new towers included', 'DaemonSet', 'One Pod on every node'],
        ['The plumber who leaves when the leak is fixed', 'Job', 'Run until done'],
        ['The garbage van at 7 every morning', 'CronJob', 'A new Job on a schedule'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'StatefulSet', meaning: 'Runs Pods that each keep a stable identity: a fixed name, a fixed DNS name and their own storage. It creates and updates them in order.' },
        { term: 'Ordinal', meaning: 'The number in a StatefulSet Pod’s name: 0, 1, 2 in `postgres-0`, `postgres-1`, `postgres-2`.' },
        { term: 'DaemonSet', meaning: 'Runs one copy of a Pod on every node, or on every node that matches a rule.' },
        { term: 'Job', meaning: 'Runs Pods until a set number of them finish successfully, retrying failures up to a limit.' },
        { term: 'CronJob', meaning: 'Creates a new Job on a repeating schedule, written in cron format.' },
      ],
    },
    { kind: 'heading', text: 'StatefulSet: Pods with a stable identity' },
    {
      kind: 'text',
      text: 'Acme wants Postgres inside the cluster. Two needs rule out a Deployment. First, storage: each database copy needs its own disk that survives Pod restarts and replacements. Second, identity: if Postgres runs as a primary with replicas, the replicas must connect to *the primary*, by a name that never changes.\n\nA StatefulSet gives each Pod a sticky identity, like a flat number. In the documentation’s words: "The identity sticks to the Pod, regardless of which node it’s (re)scheduled on." The identity has three parts.',
    },
    {
      kind: 'list',
      items: [
        '**A stable name.** Pods are named `<statefulset name>-<ordinal>`: `postgres-0`, `postgres-1`, `postgres-2`. A replacement for `postgres-1` is again called `postgres-1`.',
        '**A stable DNS name.** A StatefulSet is paired with a **headless Service**. That’s a Service with `clusterIP: None`: instead of one shared address, it gives each Pod its own DNS name, such as `postgres-0.postgres.notes.svc.cluster.local`. Services and DNS are covered fully in [Services](lesson:services).',
        '**Its own storage.** Each Pod gets its own **PersistentVolumeClaim** (PVC). A PVC is a request for storage, such as "10 GiB of disk". The cluster finds or creates a disk to match, and the claim lives on separately from any Pod. Storage gets a full lesson in [Persistent Volumes and Storage Classes](lesson:persistent-volumes).',
      ],
    },
    {
      kind: 'text',
      text: 'Here’s the manifest: a headless Service and a StatefulSet.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'postgres.yaml: a headless Service and a StatefulSet with one claim per Pod.',
      code: postgresYaml,
    },
    {
      kind: 'text',
      text: 'Three parts are new. `clusterIP: None` makes the Service headless, so each Pod gets its own DNS name. `serviceName: postgres` ties the StatefulSet to that Service. And `volumeClaimTemplates` is the plan for the storerooms. For each Pod, the controller makes a claim named `<template name>-<pod name>`, so the template `data` produces `data-postgres-0`, `data-postgres-1` and `data-postgres-2`. No storage class is named, so the cluster’s default storage class provides the disks.\n\nThe Postgres password comes from a **Secret**, a Kubernetes object for sensitive values, covered in [ConfigMaps and Secrets](lesson:configmaps-and-secrets). Create it before you apply the file, with `kubectl create secret generic notes-db -n notes --from-literal=PGPASSWORD=<choose one>`.',
    },
    {
      kind: 'text',
      text: 'By default a StatefulSet works strictly in order, the way flats are handed over one at a time. It creates `postgres-0` first and waits until that Pod is Running and Ready, meaning its readiness probe passes, as in [Probes and Pod Health](lesson:probes-and-pod-health). Only then does it create `postgres-1`, and so on. Scaling down goes the other way: the highest ordinal goes first.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A StatefulSet creates postgres-0, 1 and 2 in order',
        width: 800,
        height: 370,
        nodes: [stsCtrl, stsPod(0, 80), stsPod(1, 190), stsPod(2, 300), stsClaim(0, 80), stsClaim(1, 190), stsClaim(2, 300)],
        edges: [
          { id: 'c-p0', from: 'ctrl', to: 'p0', hidden: true },
          { id: 'c-p1', from: 'ctrl', to: 'p1', hidden: true },
          { id: 'c-p2', from: 'ctrl', to: 'p2', hidden: true },
          { id: 'p0-v0', from: 'p0', to: 'v0', label: 'mounts', hidden: true },
          { id: 'p1-v1', from: 'p1', to: 'v1', label: 'mounts', hidden: true },
          { id: 'p2-v2', from: 'p2', to: 'v2', label: 'mounts', hidden: true },
        ],
        steps: [
          {
            title: 'Dev applies the manifest',
            caption: 'The API server stores the headless Service and the StatefulSet. The StatefulSet controller sees a spec asking for 3 replicas and finds 0 Pods.',
            focus: ['ctrl'],
            nodeState: { ctrl: { tone: 'busy', badge: 'want 3, have 0' } },
            inspect: [{ label: 'Terminal', content: '$ kubectl apply -f postgres.yaml\nservice/postgres created\nstatefulset.apps/postgres created' }],
          },
          {
            title: 'postgres-0 and its claim',
            caption: 'The controller creates the claim `data-postgres-0` and the Pod `postgres-0`, whose `data` volume points at that claim. The cluster provisions a 10 GiB disk for the claim, and the Pod starts.',
            show: ['p0', 'v0', 'c-p0', 'p0-v0'],
            focus: ['ctrl', 'p0', 'v0'],
            activeEdges: ['c-p0', 'p0-v0'],
            nodeState: { p0: { tone: 'busy', badge: 'starting' } },
            packets: [{ path: ['ctrl', 'p0'], label: 'create', tone: 'data' }],
          },
          {
            title: 'Wait for postgres-0 to be Ready',
            caption: 'Postgres sets up its data folder and starts. The `pg_isready` readiness probe passes, so the Pod becomes Ready. Until now, the controller has done nothing else.',
            focus: ['p0'],
            nodeState: { p0: { tone: 'ok', badge: 'Ready' } },
            inspect: [{ label: 'kubectl get pods -n notes', content: '$ kubectl get pods -n notes -l app=postgres\nNAME         READY   STATUS    RESTARTS   AGE\npostgres-0   1/1     Running   0          31s' }],
          },
          {
            title: 'Then postgres-1',
            caption: 'With its predecessor Ready, the controller creates `data-postgres-1` and `postgres-1`. The Pod gets its own new, empty disk. It doesn’t share postgres-0’s.',
            show: ['p1', 'v1', 'c-p1', 'p1-v1'],
            focus: ['ctrl', 'p1', 'v1'],
            activeEdges: ['c-p1', 'p1-v1'],
            nodeState: { p0: { tone: 'ok', badge: 'Ready' }, p1: { tone: 'busy', badge: 'starting' } },
            packets: [{ path: ['ctrl', 'p1'], label: 'create', tone: 'data' }],
          },
          {
            title: 'postgres-1 is Ready',
            caption: 'postgres-1 passes its readiness probe. Only now may the controller move on to the next ordinal.',
            focus: ['p1'],
            nodeState: { p0: { tone: 'ok', badge: 'Ready' }, p1: { tone: 'ok', badge: 'Ready' } },
          },
          {
            title: 'Then postgres-2',
            caption: 'The controller creates `data-postgres-2` and `postgres-2`, the last of the three replicas.',
            show: ['p2', 'v2', 'c-p2', 'p2-v2'],
            focus: ['ctrl', 'p2', 'v2'],
            activeEdges: ['c-p2', 'p2-v2'],
            nodeState: { p0: { tone: 'ok', badge: 'Ready' }, p1: { tone: 'ok', badge: 'Ready' }, p2: { tone: 'busy', badge: 'starting' } },
            packets: [{ path: ['ctrl', 'p2'], label: 'create', tone: 'data' }],
          },
          {
            title: 'All three are Ready',
            caption: 'Desired state reached: 3 Pods, each with its own claim. Every claim is `Bound`, which means it’s attached to a real disk.',
            focus: ['p0', 'p1', 'p2', 'v0', 'v1', 'v2'],
            nodeState: { p0: { tone: 'ok', badge: 'Ready' }, p1: { tone: 'ok', badge: 'Ready' }, p2: { tone: 'ok', badge: 'Ready' } },
            inspect: [
              { label: 'kubectl get statefulset', content: '$ kubectl get statefulset -n notes\nNAME       READY   AGE\npostgres   3/3     2m' },
              { label: 'kubectl get pvc (trimmed)', content: '$ kubectl get pvc -n notes\nNAME              STATUS   CAPACITY   ACCESS MODES\ndata-postgres-0   Bound    10Gi       RWO\ndata-postgres-1   Bound    10Gi       RWO\ndata-postgres-2   Bound    10Gi       RWO' },
            ],
          },
          {
            title: 'postgres-1 is deleted',
            caption: 'Dev deletes postgres-1, as a node drain or an eviction might. The Pod goes away, but its claim stays. A StatefulSet never deletes claims when a Pod is replaced.',
            focus: ['p1', 'v1'],
            nodeState: { p1: { tone: 'error', badge: 'deleted' }, v1: { tone: 'ok', badge: 'kept' } },
            inspect: [{ label: 'Command', language: 'bash', content: 'kubectl delete pod postgres-1 -n notes' }],
          },
          {
            title: 'Same name, same disk',
            caption: 'The controller creates a new Pod named `postgres-1`, mounting the same claim `data-postgres-1`. Its Pod IP may differ, and it may land on another node, but its name, DNS name and data are unchanged. New tenant, same flat, same storeroom.',
            focus: ['ctrl', 'p1', 'v1'],
            activeEdges: ['c-p1', 'p1-v1'],
            nodeState: { p1: { tone: 'ok', badge: 'back' } },
            packets: [{ path: ['ctrl', 'p1'], label: 'recreate', tone: 'data' }],
            inspect: [{ label: 'Stable identity of postgres-1', language: 'text', content: 'Pod name:  postgres-1                    (same)\nDNS name:  postgres-1.postgres.notes.svc.cluster.local\nClaim:     data-postgres-1               (same data)\nPod IP:    10.244.2.15                   (new)' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A StatefulSet does not make Postgres replicate',
      text: 'Kubernetes gave Acme three Postgres servers with stable names and separate disks. It didn’t make them a cluster. Each Pod is an independent, empty database. Streaming changes from a primary to replicas, failover and backups are the database’s job. You configure them yourself, or use a Kubernetes operator built for that database. Many teams use a managed database from their cloud provider instead. The project at the end of the course discusses that choice in [Project: Deploy a Web App](lesson:project-deploy-a-web-app).',
    },
    {
      kind: 'text',
      text: 'A few more StatefulSet rules matter in practice:',
    },
    {
      kind: 'list',
      items: [
        '**Updates go in reverse order.** With the default `RollingUpdate` strategy, changing the Pod template replaces Pods one at a time from the highest ordinal down: postgres-2, then postgres-1, then postgres-0. Each new Pod must be Running and Ready before the next one is replaced.',
        '**Partitions stage an update.** Setting `updateStrategy.rollingUpdate.partition: 2` updates only Pods with an ordinal of 2 or more. That lets you try a new version on one Pod first. The `OnDelete` strategy instead waits for you to delete each Pod by hand.',
        '**Claims outlive the StatefulSet.** Scaling down or deleting the StatefulSet keeps the claims and their data by default. The `persistentVolumeClaimRetentionPolicy` field, stable since Kubernetes 1.32, can delete them instead.',
        '**Strict order is optional.** `podManagementPolicy: Parallel` creates and deletes all Pods at once. Pods keep their stable names and claims but lose the ordering.',
      ],
    },
    {
      kind: 'think',
      question: 'The node running postgres-1 loses its network connection. Its Pod shows as `Terminating` or `Unknown`. Why doesn’t the StatefulSet start a new postgres-1 on a healthy node right away?',
      answer: 'Because the old postgres-1 might still be running. The control plane can’t reach the node, so it can’t tell a dead Pod from a cut-off one. A StatefulSet promises that at most one Pod with a given identity runs at a time: two tenants in flat 1 is a disaster. Two Postgres servers writing to what they both think is postgres-1’s data could corrupt it. So the old Pod object keeps its name until the node comes back, the Node object is deleted, or someone force-deletes the Pod. A Deployment has no such rule, because its Pods share no identity.',
    },
    {
      kind: 'text',
      text: '**Deployment Pods are delivery riders. StatefulSet Pods are flats: same number, same address, same storeroom.**',
    },
    { kind: 'heading', text: 'DaemonSet: one Pod on every node' },
    {
      kind: 'text',
      text: 'Some software belongs to the machine, not to an app. A log collector reads the log files on its node. A monitoring agent measures that node’s CPU and disk. Network plugins often run a component on every node to set up Pod networking there. For these, the question isn’t "how many replicas?" but "one on each node".\n\nThat’s the guard at every gate, and a **DaemonSet** does exactly that. When a node joins the cluster, the DaemonSet controller adds a Pod to it. When a node is removed, that Pod is cleaned up with it.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'log-agent.yaml: a Fluent Bit log agent on every node. Create the namespace first with `kubectl create namespace logging`. A real agent also mounts a config file that says which files to read and where to send them.',
      code: daemonSetYaml,
    },
    {
      kind: 'text',
      text: 'Look for what’s missing: there’s no `replicas` field. The number of Pods equals the number of eligible nodes. The `hostPath` volume mounts a directory from the node itself into the container, here `/var/log`, read-only. That’s how the agent sees the node’s files. A `hostPath` volume exposes the host, so keep it for node agents like this one.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A DaemonSet keeps one log agent per node',
        width: 800,
        height: 380,
        groups: [
          { id: 'g1', label: 'node-1', x: 230, y: 16, w: 550, h: 104 },
          { id: 'g2', label: 'node-2', x: 230, y: 136, w: 550, h: 104 },
          { id: 'g3', label: 'node-3 (new)', x: 230, y: 256, w: 550, h: 104, hidden: true },
        ],
        nodes: [dsCtrl, { ...agent(1, 76), hidden: true }, { ...agent(2, 196), hidden: true }, agent(3, 316, true), appPod(1, 76), appPod(2, 196)],
        edges: [
          { id: 'c-a1', from: 'ctrl', to: 'a1', hidden: true },
          { id: 'c-a2', from: 'ctrl', to: 'a2', hidden: true },
          { id: 'c-a3', from: 'ctrl', to: 'a3', hidden: true },
          { id: 'n1-a1', from: 'n1', to: 'a1', hidden: true },
          { id: 'n2-a2', from: 'n2', to: 'a2', hidden: true },
        ],
        steps: [
          {
            title: 'Two nodes, no agents yet',
            caption: 'The cluster has two worker nodes, each running a notes-api Pod. Dev applies the log-agent DaemonSet. The controller lists the nodes and finds that neither runs the agent.',
            focus: ['ctrl'],
            nodeState: { ctrl: { tone: 'busy', badge: '2 nodes, 0 Pods' } },
            inspect: [{ label: 'Terminal', content: '$ kubectl apply -f log-agent.yaml\ndaemonset.apps/log-agent created' }],
          },
          {
            title: 'One Pod for each node',
            caption: 'The controller creates two Pods, one aimed at each node. It does this by adding a node affinity rule with the node’s name to each Pod. The scheduler then binds each Pod to its node.',
            show: ['a1', 'a2', 'c-a1', 'c-a2'],
            focus: ['ctrl', 'a1', 'a2'],
            activeEdges: ['c-a1', 'c-a2'],
            nodeState: { a1: { tone: 'busy', badge: 'starting' }, a2: { tone: 'busy', badge: 'starting' } },
            packets: [
              { path: ['ctrl', 'a1'], label: 'for node-1', tone: 'data' },
              { path: ['ctrl', 'a2'], label: 'for node-2', tone: 'data' },
            ],
            inspect: [{ label: 'Added to the node-1 Pod', language: 'yaml', content: 'affinity:\n  nodeAffinity:\n    requiredDuringSchedulingIgnoredDuringExecution:\n      nodeSelectorTerms:\n      - matchFields:\n        - key: metadata.name\n          operator: In\n          values: ["node-1"]' }],
          },
          {
            title: 'Each agent reads its own node',
            caption: 'Each kubelet starts its agent. The agent reads the log files under `/var/log` on its own node, which include the output of the notes-api Pod next to it.',
            show: ['n1-a1', 'n2-a2'],
            focus: ['a1', 'a2', 'n1', 'n2'],
            activeEdges: ['n1-a1', 'n2-a2'],
            loop: true,
            nodeState: { a1: { tone: 'ok', badge: 'running' }, a2: { tone: 'ok', badge: 'running' } },
            packets: [
              { path: ['n1', 'a1'], label: 'log lines', tone: 'data' },
              { path: ['n2', 'a2'], label: 'log lines', tone: 'data' },
            ],
          },
          {
            title: 'A new node joins',
            caption: 'Traffic grows, and a third node joins the cluster. Nothing runs on it yet. Dev doesn’t touch the DaemonSet at all.',
            show: ['g3'],
            focus: ['ctrl'],
            nodeState: { ctrl: { tone: 'busy', badge: '3 nodes, 2 Pods' } },
            inspect: [{ label: 'kubectl get nodes (trimmed)', content: '$ kubectl get nodes\nNAME     STATUS   ROLES    AGE\nnode-1   Ready    <none>   41d\nnode-2   Ready    <none>   41d\nnode-3   Ready    <none>   20s' }],
          },
          {
            title: 'The controller adds a Pod there',
            caption: 'The DaemonSet controller watches nodes, so it sees node-3 and creates a log-agent Pod for it. The new tower gets its guard, and nobody had to ask.',
            show: ['a3', 'c-a3'],
            focus: ['ctrl', 'a3'],
            activeEdges: ['c-a3'],
            nodeState: { a3: { tone: 'busy', badge: 'starting' } },
            packets: [{ path: ['ctrl', 'a3'], label: 'for node-3', tone: 'data' }],
          },
          {
            title: 'One agent per node',
            caption: 'DESIRED is the number of eligible nodes, not a replica count. All three agents are running and ready.',
            focus: ['a1', 'a2', 'a3'],
            nodeState: { a1: { tone: 'ok', badge: 'running' }, a2: { tone: 'ok', badge: 'running' }, a3: { tone: 'ok', badge: 'running' } },
            inspect: [{ label: 'kubectl get daemonset (trimmed)', content: '$ kubectl get daemonset -n logging\nNAME        DESIRED   CURRENT   READY   UP-TO-DATE   AVAILABLE\nlog-agent   3         3         3       3            3' }],
          },
          {
            title: 'A node leaves',
            caption: 'Later, node-3 is removed from the cluster. Its log-agent Pod is garbage collected along with it, and DESIRED drops back to 2.',
            hide: ['g3', 'a3', 'c-a3'],
            focus: ['ctrl', 'a1', 'a2'],
            nodeState: { ctrl: { tone: 'ok', badge: '2 nodes, 2 Pods' } },
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**Some nodes only.** A `nodeSelector` in the Pod template limits the DaemonSet to matching nodes, for example only nodes with GPUs. Node selection is covered in [Scheduling in Depth](lesson:scheduling-in-depth).',
        '**It runs even on troubled nodes.** The controller adds tolerations to DaemonSet Pods automatically. A toleration lets a Pod run on a node that has been marked to repel Pods, for example one that isn’t ready yet. That matters for network plugins, which must run before a node can become ready.',
        '**Updates roll node by node.** The default `RollingUpdate` strategy replaces one Pod at a time (`maxUnavailable: 1`). `OnDelete` updates a node’s Pod only when you delete it.',
      ],
    },
    { kind: 'heading', text: 'Job: run until done' },
    {
      kind: 'text',
      text: 'Back to the migration that kept restarting. It needs a plumber, not a resident. A **Job** creates Pods and tracks how many of them **succeed**, meaning they exit with code 0. When enough have succeeded, the Job is complete and creates no more Pods. A Job’s Pod template must use `restartPolicy: Never` or `OnFailure`, the two policies from the [previous lesson](lesson:probes-and-pod-health) that let a container stay finished.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'migrate-job.yaml: run the database migration once.',
      code: jobYaml,
    },
    {
      kind: 'text',
      text: '`restartPolicy: Never` is what ends the restart loop. The other three fields are guard rails: give up after 3 retries, give up after 10 minutes whatever happens, and clean up the finished Job a day later.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Run it, watch it finish, and read its output.',
      code: `$ kubectl apply -f migrate-job.yaml
job.batch/notes-migrate-1-4-2 created
$ kubectl get jobs -n notes
NAME                  STATUS     COMPLETIONS   DURATION   AGE
notes-migrate-1-4-2   Complete   1/1           14s        40s
$ kubectl logs job/notes-migrate-1-4-2 -n notes
applying migration 0007_add_notes_pinned
done`,
    },
    {
      kind: 'text',
      text: '**What just happened.** COMPLETIONS reads `1/1`: one Pod exited with code 0, so the Job is `Complete` and nothing restarts. `kubectl logs job/...` reads the output of the Job’s Pod, so you don’t need its random name.',
    },
    {
      kind: 'table',
      caption: 'The Job fields you’ll use most.',
      columns: ['Field', 'Meaning', 'Default'],
      rows: [
        ['`completions`', 'How many Pods must succeed for the Job to be complete', '1, when `parallelism` is not set either'],
        ['`parallelism`', 'How many Pods may run at the same time', '1'],
        ['`backoffLimit`', 'How many retries before the whole Job is marked failed', '6'],
        ['`activeDeadlineSeconds`', 'A time limit for the whole Job, however many retries remain', 'none'],
        ['`ttlSecondsAfterFinished`', 'Delete the finished Job, and its Pods, after this many seconds', 'none (kept)'],
        ['`completionMode`', '`Indexed` gives each Pod a number from 0 to completions − 1', '`NonIndexed`'],
      ],
    },
    {
      kind: 'text',
      text: 'Failures work differently with the two restart policies. With `Never`, a failed Pod stays failed and the Job controller creates a new Pod to replace it. Each new attempt waits longer: 10 seconds, 20, 40 and so on, capped at 10 minutes. With `OnFailure`, the kubelet restarts the container inside the same Pod instead. Either way, once the retries reach `backoffLimit`, the Job is marked `Failed`.\n\nOne warning from the documentation: the same program may sometimes run twice, even with `parallelism: 1`. For example, a node may fail after the work is done but before its success is recorded. So a Job’s work should be **idempotent**: running it twice must give the same result as running it once.',
    },
    { kind: 'heading', text: 'CronJob: Jobs on a schedule' },
    {
      kind: 'text',
      text: 'Every night, Acme rebuilds the search index for notes. That’s the garbage van of this story: the same job at the same time, without anyone asking. A **CronJob** handles it. In the documentation’s words, one CronJob object "is like one line of a *crontab* (cron table) file on a Unix system". At each scheduled time, it creates a Job from its `jobTemplate`, and the Job creates the Pods, as above.\n\nThe `schedule` field uses the five-field cron format: minute, hour, day of the month, month, and day of the week.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Cron schedule fields, with examples.',
      code: `┌───────────── minute (0-59)
│ ┌─────────── hour (0-23)
│ │ ┌───────── day of the month (1-31)
│ │ │ ┌─────── month (1-12)
│ │ │ │ ┌───── day of the week (0-6, Sunday = 0)
│ │ │ │ │
0 3 * * *      03:00 every day
*/15 * * * *   every 15 minutes
0 3 * * 1      03:00 every Monday
@hourly        same as 0 * * * *`,
    },
    {
      kind: 'text',
      text: 'Here’s the nightly reindex.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'reindex-cronjob.yaml: rebuild the search index at 03:00 UTC, in 4 indexed shards, 2 at a time.',
      code: cronJobYaml,
    },
    {
      kind: 'text',
      text: 'Read it in two halves. The top half is about *when*: `0 3 * * *` means 03:00 every day, and `timeZone` pins that to UTC. Without it, the schedule follows the time zone of the kube-controller-manager. `concurrencyPolicy` and `startingDeadlineSeconds` handle late and overlapping runs, which come up just below.\n\nThe `jobTemplate` half is about *what*. The reindex splits the work into 4 shards. With `completionMode: Indexed`, each Pod gets a number from 0 to 3 in the environment variable `JOB_COMPLETION_INDEX`, and rebuilds that shard. `parallelism: 2` lets two shards run at once, so the database isn’t overloaded.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One night’s run: CronJob, Job and indexed Pods',
        width: 800,
        height: 420,
        nodes: [cron, job, jobPod(0, 60), jobPod(1, 160), jobPod(2, 260), jobPod(3, 360)],
        edges: [
          { id: 'c-j', from: 'cron', to: 'job', hidden: true },
          { id: 'j-0', from: 'job', to: 'j0', hidden: true },
          { id: 'j-1', from: 'job', to: 'j1', hidden: true },
          { id: 'j-2', from: 'job', to: 'j2', hidden: true },
          { id: 'j-3', from: 'job', to: 'j3', hidden: true },
        ],
        steps: [
          {
            title: '03:00 UTC: the CronJob creates a Job',
            caption: 'The schedule matches, so the CronJob controller creates a Job from the template. The Job’s name ends with the scheduled time in minutes since 1970, so every run has a unique name.',
            show: ['job', 'c-j'],
            focus: ['cron', 'job'],
            activeEdges: ['c-j'],
            packets: [{ path: ['cron', 'job'], label: 'create Job', tone: 'event' }],
            inspect: [{ label: 'The new Job (excerpt)', language: 'yaml', content: `apiVersion: batch/v1\nkind: Job\nmetadata:\n  name: ${JOB}\n  annotations:\n    batch.kubernetes.io/cronjob-scheduled-timestamp:\n      "2026-11-30T03:00:00Z"\nspec:\n  completionMode: Indexed\n  completions: 4\n  parallelism: 2` }],
          },
          {
            title: 'Two Pods start',
            caption: 'The Job controller may run 2 Pods at a time, so it creates the Pods for index 0 and index 1 together.',
            show: ['j0', 'j1', 'j-0', 'j-1'],
            focus: ['job', 'j0', 'j1'],
            activeEdges: ['j-0', 'j-1'],
            nodeState: { j0: { tone: 'busy', badge: 'running' }, j1: { tone: 'busy', badge: 'running' } },
            packets: [
              { path: ['job', 'j0'], label: 'index 0', tone: 'data' },
              { path: ['job', 'j1'], label: 'index 1', tone: 'data' },
            ],
            inspect: [{ label: 'Pods and their index', language: 'text', content: `${JOB}-0-x7k2p   JOB_COMPLETION_INDEX=0\n${JOB}-1-q9z4m   JOB_COMPLETION_INDEX=1` }],
          },
          {
            title: 'Index 0 succeeds',
            caption: 'The Pod for shard 0 finishes and exits with code 0. One of four completions is done.',
            focus: ['job', 'j0'],
            activeEdges: ['j-0'],
            nodeState: { j0: { tone: 'ok', badge: 'exit 0' }, j1: { tone: 'busy', badge: 'running' } },
            packets: [{ path: ['j0', 'job'], label: 'succeeded', tone: 'response' }],
            inspect: [{ label: 'kubectl get jobs (trimmed)', content: `$ kubectl get jobs -n notes\nNAME                     STATUS    COMPLETIONS   DURATION\n${JOB}   Running   1/4           52s` }],
          },
          {
            title: 'Index 2 starts',
            caption: 'Only one Pod is running now, and the limit is 2, so the controller starts the Pod for index 2.',
            show: ['j2', 'j-2'],
            focus: ['job', 'j2'],
            activeEdges: ['j-2'],
            nodeState: { j0: { tone: 'ok', badge: 'exit 0' }, j1: { tone: 'busy', badge: 'running' }, j2: { tone: 'busy', badge: 'running' } },
            packets: [{ path: ['job', 'j2'], label: 'index 2', tone: 'data' }],
          },
          {
            title: 'Index 1 fails',
            caption: 'The Pod for shard 1 loses its database connection and exits with code 1. With `restartPolicy: Never`, it stays failed. That uses 1 of the 4 retries that `backoffLimit` allows.',
            focus: ['job', 'j1'],
            activeEdges: ['j-1'],
            nodeState: { j0: { tone: 'ok', badge: 'exit 0' }, j1: { tone: 'error', badge: 'exit 1' }, j2: { tone: 'busy', badge: 'running' } },
            packets: [{ path: ['j1', 'job'], label: 'failed', tone: 'error' }],
          },
          {
            title: 'Index 1 is retried',
            caption: 'After a back-off of about 10 seconds, the Job controller creates a new Pod for the same index 1. In Indexed mode, every index must succeed once.',
            focus: ['job', 'j1'],
            activeEdges: ['j-1'],
            nodeState: { j0: { tone: 'ok', badge: 'exit 0' }, j1: { tone: 'busy', badge: 'retry 1' }, j2: { tone: 'busy', badge: 'running' } },
            packets: [{ path: ['job', 'j1'], label: 'index 1 again', tone: 'data' }],
          },
          {
            title: 'Index 2 succeeds',
            caption: 'Shard 2 finishes with exit code 0. Two of four completions are done.',
            focus: ['job', 'j2'],
            activeEdges: ['j-2'],
            nodeState: { j0: { tone: 'ok', badge: 'exit 0' }, j1: { tone: 'busy', badge: 'retry 1' }, j2: { tone: 'ok', badge: 'exit 0' } },
            packets: [{ path: ['j2', 'job'], label: 'succeeded', tone: 'response' }],
          },
          {
            title: 'Index 3 starts',
            caption: 'A slot is free again, so the controller starts the last index.',
            show: ['j3', 'j-3'],
            focus: ['job', 'j3'],
            activeEdges: ['j-3'],
            nodeState: { j0: { tone: 'ok', badge: 'exit 0' }, j1: { tone: 'busy', badge: 'retry 1' }, j2: { tone: 'ok', badge: 'exit 0' }, j3: { tone: 'busy', badge: 'running' } },
            packets: [{ path: ['job', 'j3'], label: 'index 3', tone: 'data' }],
          },
          {
            title: 'The retry of index 1 succeeds',
            caption: 'The second attempt at shard 1 works. Three of four completions are done.',
            focus: ['job', 'j1'],
            activeEdges: ['j-1'],
            nodeState: { j0: { tone: 'ok', badge: 'exit 0' }, j1: { tone: 'ok', badge: 'exit 0' }, j2: { tone: 'ok', badge: 'exit 0' }, j3: { tone: 'busy', badge: 'running' } },
            packets: [{ path: ['j1', 'job'], label: 'succeeded', tone: 'response' }],
          },
          {
            title: 'Index 3 succeeds: the Job is complete',
            caption: 'Every index has one successful Pod, so the Job is complete. Its Pods stay, finished, so you can read their logs. The CronJob keeps the last 3 successful Jobs and deletes older ones.',
            focus: ['job', 'j3'],
            activeEdges: ['j-3'],
            nodeState: { job: { tone: 'ok', badge: 'Complete' }, j0: { tone: 'ok', badge: 'exit 0' }, j1: { tone: 'ok', badge: 'exit 0' }, j2: { tone: 'ok', badge: 'exit 0' }, j3: { tone: 'ok', badge: 'exit 0' } },
            packets: [{ path: ['j3', 'job'], label: 'succeeded', tone: 'response' }],
            inspect: [{ label: 'kubectl get jobs (trimmed)', content: `$ kubectl get jobs -n notes\nNAME                     STATUS     COMPLETIONS   DURATION\n${JOB}   Complete   4/4           3m12s` }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'What if a run is still going when the next one is due? The `concurrencyPolicy` field decides. `Allow`, the default, starts the new Job anyway, so runs can overlap. `Forbid` skips the new run. `Replace` stops the running Job and starts the new one.\n\nTwo more things guard against surprises. `startingDeadlineSeconds` says how late a run may start, for example after the controller was down. A run that misses it is skipped. And the documentation notes that a CronJob creates a Job "approximately once" per scheduled time: rarely two, rarely none. That’s one more reason to make scheduled work idempotent.',
    },
    {
      kind: 'think',
      question: 'Acme’s hourly export Job usually takes 20 minutes. One night the database is slow, and it takes 90 minutes. What happens with the default `concurrencyPolicy`, and what would you choose?',
      answer: 'With `Allow`, the next hour’s Job starts while the first is still running, and possibly a third one after that. All of them compete for the same slow database, which makes each one slower still, so runs can pile up. `Forbid` is usually right for this kind of work: if the previous run hasn’t finished, the new one is skipped, and the export catches up at the next run. `Replace` suits work where only the newest run matters.',
    },
    { kind: 'heading', text: 'Choosing a workload type' },
    {
      kind: 'table',
      columns: ['Workload', 'Use it for', 'Pod names', 'Storage', 'Ends?'],
      rows: [
        ['Deployment', 'Stateless services such as notes-api', 'Random (`notes-api-7c9d6b8f5-x2k4p`)', 'Shared or none', 'No, runs forever'],
        ['StatefulSet', 'Databases and other software where each copy has its own data', 'Fixed (`postgres-0`, `postgres-1`)', 'One claim per Pod, kept on replacement', 'No, runs forever'],
        ['DaemonSet', 'Node agents: logs, monitoring, networking', 'Random, one per node', 'Usually the node’s own files', 'No, runs forever'],
        ['Job', 'One-off tasks: migrations, batch processing', 'Random (with the index for Indexed Jobs)', 'Usually none', 'Yes, after enough successes'],
        ['CronJob', 'Repeating tasks: cleanups, reports, backups', 'From the Jobs it creates', 'Usually none', 'Each run ends; the schedule repeats'],
      ],
    },
    {
      kind: 'text',
      text: '**Ask what the work needs: any copy, a fixed identity, one per node, or a finish line. The answer picks the workload.**',
    },
  ],
  takeaways: [
    'A **StatefulSet** gives each Pod a stable name (`postgres-0`), a stable DNS name through a headless Service, and its own PersistentVolumeClaim from `volumeClaimTemplates`. It creates Pods in order, each one waiting for the previous to be Ready.',
    'A replaced StatefulSet Pod keeps its name and its claim, and claims survive scale-down by default. Kubernetes doesn’t replicate the database for you: that’s the database’s job, or a managed service’s.',
    'A **DaemonSet** runs one Pod on every eligible node and adds one automatically when a node joins. It suits log collectors, monitoring agents and network plugins.',
    'A **Job** runs Pods until `completions` have succeeded, `parallelism` at a time, retrying up to `backoffLimit` (default 6). Its Pods use `restartPolicy: Never` or `OnFailure`, so finished work stays finished.',
    'A **CronJob** creates a Job on a cron schedule. Set `timeZone`, choose a `concurrencyPolicy` (`Allow`, `Forbid` or `Replace`), and make the work idempotent, because a run can occasionally happen twice.',
  ],
  explainIt:
    'Deployments are for interchangeable, long-running Pods. When that does not fit, Kubernetes has other controllers. A StatefulSet gives each Pod a fixed identity: an ordinal name like postgres-0, a DNS name through a headless Service, and its own PersistentVolumeClaim that survives replacement. It starts and updates Pods in order, but it does not set up database replication; that is the database’s job, which is why many teams prefer a managed database. A DaemonSet runs exactly one Pod per node, including new nodes, which suits log and monitoring agents. A Job runs Pods to completion with a retry limit, and a CronJob creates Jobs on a cron schedule. For scheduled work I set a time zone, pick Forbid when runs must not overlap, and keep the task idempotent.',
  references: [
    {
      title: 'StatefulSets',
      url: 'https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/',
      source: 'Kubernetes documentation',
      note: 'Pod identity, ordering guarantees, update strategies, partitions and claim retention.',
    },
    {
      title: 'StatefulSet Basics',
      url: 'https://kubernetes.io/docs/tutorials/stateful-application/basic-stateful-set/',
      source: 'Kubernetes documentation',
      note: 'A hands-on tutorial: watch ordered creation, stable DNS names and per-Pod claims on a test cluster.',
    },
    {
      title: 'DaemonSet',
      url: 'https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/',
      source: 'Kubernetes documentation',
      note: 'How DaemonSet Pods are placed on nodes, the tolerations they get, and alternatives such as static Pods.',
    },
    {
      title: 'Jobs',
      url: 'https://kubernetes.io/docs/concepts/workloads/controllers/job/',
      source: 'Kubernetes documentation',
      note: 'Completions, parallelism, indexed Jobs, the back-off failure policy and automatic cleanup. Long but complete.',
    },
    {
      title: 'CronJob',
      url: 'https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/',
      source: 'Kubernetes documentation',
      note: 'Schedule syntax, time zones, concurrency policy, starting deadlines and the known limitations.',
    },
  ],
});
