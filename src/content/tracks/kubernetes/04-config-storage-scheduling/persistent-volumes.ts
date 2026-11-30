import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram A: dynamic provisioning with WaitForFirstConsumer ---------- */

const aDev: DiagramNode = {
  id: 'dev',
  label: 'Dev',
  sublabel: 'kubectl',
  kind: 'user',
  x: 90,
  y: 80,
  w: 120,
  info: 'Dev, Acme’s platform engineer. They ask for storage by creating a claim. They never pick or create a disk themselves.',
};

const aApi: DiagramNode = {
  id: 'api',
  label: 'API server',
  sublabel: 'stores PVC and PV',
  kind: 'server',
  x: 330,
  y: 80,
  w: 160,
  info: 'Stores the PersistentVolumeClaim, the PersistentVolume and the Pod. Every other component in this diagram watches it for changes.',
};

const aSched: DiagramNode = {
  id: 'sched',
  label: 'Scheduler',
  sublabel: 'kube-scheduler',
  kind: 'service',
  x: 610,
  y: 80,
  w: 150,
  info: 'Picks a node for each new Pod. With `WaitForFirstConsumer`, it also takes the Pod’s volumes into account and decides where the disk should be created.',
};

const aCsi: DiagramNode = {
  id: 'csi',
  label: 'CSI controller',
  sublabel: 'ebs.csi.aws.com',
  kind: 'worker',
  x: 110,
  y: 250,
  w: 170,
  info: 'The controller part of the storage driver, running as Pods in the cluster. Its helper containers, the **external-provisioner** and **external-attacher**, watch the API and call the driver to create, attach and delete disks.',
};

const aCloud: DiagramNode = {
  id: 'cloud',
  label: 'Cloud API',
  sublabel: 'AWS EBS',
  kind: 'internet',
  x: 110,
  y: 400,
  w: 150,
  info: 'The storage system’s own API. Here it is the AWS API for EBS, Amazon’s network block storage. Each disk lives in one availability zone.',
};

const aDisk: DiagramNode = {
  id: 'disk',
  label: 'EBS volume',
  sublabel: '20 GiB, zone b',
  kind: 'storage',
  x: 370,
  y: 400,
  w: 150,
  hidden: true,
  info: 'A real network disk, created on demand for this claim. It exists outside the cluster and outside any Pod, so it survives both.',
};

const aKubelet: DiagramNode = {
  id: 'kubelet',
  label: 'kubelet',
  sublabel: 'node-1',
  kind: 'service',
  x: 630,
  y: 250,
  w: 150,
  info: 'The node agent on node-1, in zone us-east-2b. It asks the driver’s node plugin, which runs on every node, to format the disk if it is empty and mount it.',
};

const aPod: DiagramNode = {
  id: 'pod',
  label: 'postgres Pod',
  sublabel: 'postgres:17',
  kind: 'container',
  x: 630,
  y: 400,
  w: 160,
  info: 'The Postgres Pod that uses the claim. It sees the disk as an ordinary directory at `/var/lib/postgresql`.',
};

/* ---------- Diagram B: the data outlives the Pod ---------- */

const bPod1: DiagramNode = {
  id: 'pod1',
  label: 'postgres-0',
  sublabel: 'on node-1',
  kind: 'container',
  x: 150,
  y: 100,
  w: 160,
  info: 'The StatefulSet’s Pod, running on node-1 in zone us-east-2b. Its claim is `data-postgres-0`.',
};

const bPod2: DiagramNode = {
  id: 'pod2',
  label: 'postgres-0',
  sublabel: 'on node-2',
  kind: 'container',
  x: 150,
  y: 300,
  w: 160,
  hidden: true,
  info: 'The replacement Pod. A StatefulSet gives it the same name and the same claim, so it gets the same disk.',
};

const bDisk: DiagramNode = {
  id: 'disk',
  label: 'EBS volume',
  sublabel: '20 GiB, zone b',
  kind: 'storage',
  x: 430,
  y: 200,
  w: 150,
  info: 'The disk behind the PersistentVolume. It can attach to one node at a time, and only to nodes in its own zone.',
};

const bNode3: DiagramNode = {
  id: 'node3',
  label: 'node-3',
  sublabel: 'zone us-east-2c',
  kind: 'server',
  x: 680,
  y: 100,
  w: 160,
  info: 'A node with plenty of free CPU and memory, but in a different availability zone from the disk.',
};

const bCsi: DiagramNode = {
  id: 'csi',
  label: 'CSI controller',
  sublabel: 'ebs.csi.aws.com',
  kind: 'worker',
  x: 680,
  y: 300,
  w: 170,
  info: 'The storage driver’s controller. It attaches and detaches the disk, and deletes it when the reclaim policy says so.',
};

const PV = 'pvc-3f9c2a71-5d0e-4b8e-9a43-2c1d7e6f8a90';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Acme wants to run Postgres for the notes app in the cluster. Postgres writes its data files to disk. If those files live in the container’s own filesystem, they are lost the moment the container is replaced. The kubelet restarts a crashed container with a clean filesystem. A deleted Pod takes its files with it, and the replacement may run on a different node.\n\nThe Docker course solved this with volumes (see [Volumes and Data](lesson:docker/volumes-and-data)). Kubernetes has the same idea, plus a way to get real disks on demand from your cloud or storage system. This lesson builds that up in small steps.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Volume', meaning: 'A directory that Kubernetes makes available to a Pod’s containers. The Pod spec lists it under `volumes`, and each container mounts it with `volumeMounts`.' },
        { term: 'PersistentVolume (PV)', meaning: 'A piece of real storage, such as a cloud disk, represented as a cluster object. It exists independently of any Pod.' },
        { term: 'PersistentVolumeClaim (PVC)', meaning: 'A request for storage: "20 GiB, writable by one node, of class gp3". Pods refer to the claim, never to the disk directly.' },
        { term: 'StorageClass', meaning: 'A named kind of storage an administrator offers, with the driver and settings used to create disks of that kind.' },
        { term: 'CSI driver', meaning: 'A plugin that follows the Container Storage Interface, a standard API between Kubernetes and storage systems. Each storage vendor ships its own driver.' },
        { term: 'Dynamic provisioning', meaning: 'Creating a new disk automatically when a claim needs one, instead of an administrator creating disks in advance.' },
      ],
    },
    { kind: 'heading', text: 'Volumes: storage that belongs to a Pod' },
    {
      kind: 'text',
      text: 'The simplest volume type is `emptyDir`. It is an empty directory created when the Pod is assigned to a node, and deleted when the Pod is removed from that node. Data in it survives container restarts, which already beats the container’s own filesystem. Use it for scratch space, caches, or files that two containers in the same Pod share.\n\nYou met two other volume types in [ConfigMaps and Secrets](lesson:configmaps-and-secrets): `configMap` and `secret` volumes. None of these outlive the Pod, so none of them are enough for a database.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'A Pod with an emptyDir volume mounted at /cache. Both lines are needed: the volume in the Pod, and the mount in the container.',
      code: `apiVersion: v1
kind: Pod
metadata:
  name: thumbnailer
  namespace: notes
spec:
  containers:
    - name: thumbnailer
      image: registry.example.com/acme/thumbnailer:2.0.1
      volumeMounts:
        - name: cache
          mountPath: /cache
  volumes:
    - name: cache
      emptyDir: {}`,
    },
    {
      kind: 'table',
      caption: 'What survives what.',
      columns: ['Where the data is', 'Container restarts', 'Pod deleted or moved', 'Node lost'],
      rows: [
        ['Container filesystem', 'Lost', 'Lost', 'Lost'],
        ['`emptyDir` volume', 'Kept', 'Lost', 'Lost'],
        ['PersistentVolume on a network disk', 'Kept', 'Kept', 'Kept (attached to another node)'],
      ],
    },
    { kind: 'heading', text: 'Claims and volumes: asking for storage' },
    {
      kind: 'text',
      text: 'Kubernetes splits persistent storage into two objects, so that people who need storage do not have to know how it is built.\n\nA **PersistentVolume** describes a real piece of storage: its size, how it can be mounted, and how to reach it. It belongs to the whole cluster, not to a namespace. A **PersistentVolumeClaim** is a request for storage made in a namespace. A control loop in the control plane finds a PV that satisfies the claim and **binds** the two together. The binding is one to one: a bound PV belongs to that claim until the claim is deleted.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'It works like booking a hotel. You ask for "a double room for three nights". That is the claim. The hotel assigns room 214. That is the volume. You never choose the room yourself, and the hotel can change how rooms are built without changing how you book.',
    },
    {
      kind: 'text',
      text: 'Where do PVs come from? In **static provisioning**, an administrator creates disks and PV objects in advance, and claims bind to whatever matches. In **dynamic provisioning**, a claim names a StorageClass, and the class’s driver creates a new disk just for that claim. Dynamic provisioning is what most clusters use today.',
    },
    { kind: 'heading', text: 'StorageClasses and CSI drivers' },
    {
      kind: 'text',
      text: 'A StorageClass names a kind of storage and says which driver creates it. Drivers follow the **Container Storage Interface** (CSI), a standard set of calls such as `CreateVolume`, `ControllerPublishVolume` (attach to a node) and `NodePublishVolume` (mount into a Pod). Kubernetes used to ship cloud disk drivers in its own code. Those were removed, for example the built-in AWS EBS driver in Kubernetes 1.27, and replaced by CSI drivers you install.\n\nA CSI driver usually runs in two parts. A **controller** Deployment creates, attaches and deletes disks. A **node plugin** runs on every node as a DaemonSet and does the mounting.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'storageclass.yaml: a class for gp3 EBS disks, created through the AWS EBS CSI driver.',
      code: `apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: gp3
provisioner: ebs.csi.aws.com
parameters:
  type: gp3
reclaimPolicy: Delete
volumeBindingMode: WaitForFirstConsumer
allowVolumeExpansion: true`,
    },
    {
      kind: 'list',
      items: [
        '`provisioner` is the CSI driver that creates the disks.',
        '`parameters` are passed to that driver. Their meaning is driver-specific: `type: gp3` is an EBS volume type.',
        '`reclaimPolicy` says what happens to the disk when its claim is deleted. `Delete` is the default.',
        '`volumeBindingMode: WaitForFirstConsumer` delays creating the disk until a Pod uses the claim. The default, `Immediate`, creates it as soon as the claim exists.',
        '`allowVolumeExpansion: true` lets you grow a volume later by raising the claim’s size. Volumes can grow but never shrink.',
      ],
    },
    {
      kind: 'text',
      text: 'An administrator can mark one class as the default with the annotation `storageclass.kubernetes.io/is-default-class: "true"`. Claims that do not name a class then get the default. Managed clusters often come with a default class already installed.',
    },
    {
      kind: 'code',
      language: 'bash',
      code: `$ kubectl get storageclass
NAME            PROVISIONER       RECLAIMPOLICY   VOLUMEBINDINGMODE      ALLOWVOLUMEEXPANSION   AGE
gp3 (default)   ebs.csi.aws.com   Delete          WaitForFirstConsumer   true                   41d`,
    },
    { kind: 'heading', text: 'A claim for Postgres' },
    {
      kind: 'text',
      text: 'Dev writes a claim for 20 GiB of gp3 storage, writable by one node, and a Pod that mounts it. The Pod refers only to the claim’s name.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'postgres-data.yaml: the claim.',
      code: `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: postgres-data
  namespace: notes
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: gp3
  resources:
    requests:
      storage: 20Gi`,
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'postgres-pod.yaml: Postgres 17 with the claim mounted. PGDATA keeps the database files in a subdirectory of the volume, a layout the image’s docs offer as an opt-in for version 17 and use by default from 18. A subdirectory also matters because a new disk has a `lost+found` folder at its root, and Postgres will not initialize a directory that is not empty. [StatefulSets, DaemonSets and Jobs](lesson:statefulsets-daemonsets-and-jobs) used the older layout, a volume at `/var/lib/postgresql/data` with PGDATA in a `pgdata` subdirectory; both work with `postgres:17`.',
      code: `apiVersion: v1
kind: Pod
metadata:
  name: postgres
  namespace: notes
  labels:
    app: postgres
spec:
  containers:
    - name: postgres
      image: postgres:17
      ports:
        - containerPort: 5432
      env:
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: notes-db
              key: PGPASSWORD
        - name: PGDATA
          value: /var/lib/postgresql/17/docker
      volumeMounts:
        - name: data
          mountPath: /var/lib/postgresql
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: postgres-data`,
    },
    {
      kind: 'text',
      text: 'Now follow what happens between `kubectl apply` and a running database. Several controllers each do one small job, coordinated only through objects in the API server.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Dynamic provisioning, waiting for the first consumer',
        width: 800,
        height: 460,
        nodes: [aDev, aApi, aSched, aCsi, aCloud, aDisk, aKubelet, aPod],
        groups: [{ id: 'node1', label: 'node-1 (zone us-east-2b)', x: 480, y: 180, w: 300, h: 270 }],
        edges: [
          { id: 'd-a', from: 'dev', to: 'api' },
          { id: 'a-s', from: 'api', to: 'sched' },
          { id: 'a-c', from: 'api', to: 'csi' },
          { id: 'c-cl', from: 'csi', to: 'cloud' },
          { id: 'cl-d', from: 'cloud', to: 'disk', hidden: true },
          { id: 'a-k', from: 'api', to: 'kubelet' },
          { id: 'd-k', from: 'disk', to: 'kubelet', hidden: true, dashed: true },
          { id: 'k-p', from: 'kubelet', to: 'pod' },
        ],
        steps: [
          {
            title: 'Dev creates the claim',
            caption: 'Dev applies the PersistentVolumeClaim. The API server stores it with status `Pending`: no volume is bound to it yet.',
            focus: ['dev', 'api'],
            activeEdges: ['d-a'],
            nodeState: { api: { badge: 'PVC Pending' } },
            packets: [{ path: ['dev', 'api'], label: 'create PVC' }],
            inspect: [{ label: 'kubectl get pvc (trimmed)', content: '$ kubectl get pvc -n notes\nNAME            STATUS    VOLUME   CAPACITY   STORAGECLASS\npostgres-data   Pending                       gp3' }],
          },
          {
            title: 'Nothing is created yet',
            caption: 'The class uses `WaitForFirstConsumer`, so the volume controller only records an event and waits. An EBS disk lives in one zone, and nobody knows yet which zone the Pod will run in.',
            focus: ['api'],
            nodeState: { api: { tone: 'warn', badge: 'PVC Pending' } },
            inspect: [{ label: 'PVC event (reformatted)', language: 'text', content: 'Type:     Normal\nReason:   WaitForFirstConsumer\nFrom:     persistentvolume-controller\nMessage:  waiting for first consumer to be created\n          before binding' }],
          },
          {
            title: 'Dev creates the Pod',
            caption: 'Now a consumer exists: a Pod whose `volumes` list names the claim `postgres-data`. The Pod is stored without a node.',
            focus: ['dev', 'api'],
            activeEdges: ['d-a'],
            nodeState: { api: { badge: 'Pod Pending' } },
            packets: [{ path: ['dev', 'api'], label: 'create Pod' }],
            inspect: [{ label: 'The Pod’s volume', language: 'yaml', content: 'volumes:\n  - name: data\n    persistentVolumeClaim:\n      claimName: postgres-data' }],
          },
          {
            title: 'The scheduler picks a node',
            caption: 'The scheduler sees the unscheduled Pod. It keeps nodes with enough free CPU and memory where the storage class can provide a disk, and picks node-1 in zone us-east-2b.',
            focus: ['api', 'sched'],
            activeEdges: ['a-s'],
            nodeState: { sched: { tone: 'busy', badge: 'picks node-1' } },
            packets: [{ path: ['api', 'sched'], label: 'unscheduled Pod', tone: 'data' }],
          },
          {
            title: 'The choice is written on the claim',
            caption: 'Before binding the Pod, the scheduler records the chosen node on the claim. It then holds the Pod until a volume is bound, so the disk is created where the Pod will run.',
            focus: ['api', 'sched'],
            activeEdges: ['a-s'],
            packets: [{ path: ['sched', 'api'], label: 'selected: node-1' }],
          },
          {
            title: 'The provisioner sees the claim',
            caption: 'The CSI driver’s external-provisioner watches claims of its classes. It reads the class’s parameters and the zone of node-1.',
            focus: ['api', 'csi'],
            activeEdges: ['a-c'],
            packets: [{ path: ['api', 'csi'], label: 'PVC + node zone', tone: 'data' }],
          },
          {
            title: 'A disk is created in the right zone',
            caption: 'The driver calls `CreateVolume`, and the cloud creates a new 20 GiB gp3 disk in us-east-2b. The volume is named after the claim’s unique ID.',
            show: ['disk', 'cl-d'],
            focus: ['csi', 'cloud', 'disk'],
            activeEdges: ['c-cl', 'cl-d'],
            nodeState: { disk: { tone: 'ok', badge: 'created' } },
            packets: [
              { path: ['csi', 'cloud'], label: 'CreateVolume' },
              { path: ['cloud', 'disk'], label: 'new disk', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'CreateVolume (simplified)', language: 'text', content: `name:      ${PV}\ncapacity:  20 GiB\naccess:    SINGLE_NODE_WRITER  (from ReadWriteOnce)\nparams:    type=gp3\ntopology:  zone us-east-2b` }],
          },
          {
            title: 'A PersistentVolume is created and bound',
            caption: 'The provisioner creates a PV object that points at the new disk. The control plane binds it to the claim, which turns `Bound`.',
            focus: ['csi', 'api'],
            activeEdges: ['a-c'],
            nodeState: { api: { tone: 'ok', badge: 'PVC Bound' } },
            packets: [{ path: ['csi', 'api'], label: 'create PV' }],
            inspect: [{ label: 'kubectl get pvc (trimmed)', content: '$ kubectl get pvc -n notes\nNAME            STATUS   CAPACITY   ACCESS MODES\npostgres-data   Bound    20Gi       RWO' }],
          },
          {
            title: 'The scheduler binds the Pod',
            caption: 'With the volume ready, the scheduler finishes its job and binds the Pod to node-1.',
            focus: ['api', 'sched'],
            activeEdges: ['a-s'],
            nodeState: { api: { tone: 'ok', badge: 'Pod -> node-1' } },
            packets: [{ path: ['sched', 'api'], label: 'bind Pod' }],
          },
          {
            title: 'The disk is attached to node-1',
            caption: 'A controller in the control plane creates a VolumeAttachment object. The driver’s external-attacher sees it and asks the cloud to attach the disk to node-1’s machine.',
            show: ['d-k'],
            focus: ['api', 'csi', 'cloud', 'disk', 'kubelet'],
            activeEdges: ['a-c', 'c-cl', 'd-k'],
            nodeState: { disk: { tone: 'ok', badge: 'attached' } },
            packets: [
              { path: ['api', 'csi'], label: 'VolumeAttachment', tone: 'data' },
              { path: ['csi', 'cloud'], label: 'attach to node-1', delay: 1 },
            ],
          },
          {
            title: 'The kubelet mounts it and starts Postgres',
            caption: 'The kubelet asks the driver’s node plugin to format the disk, because it is empty, and mount it. Then it starts the container. Postgres sees an ordinary 20 GiB directory.',
            focus: ['kubelet', 'pod', 'disk'],
            activeEdges: ['k-p', 'd-k'],
            nodeState: { pod: { tone: 'ok', badge: 'Running' } },
            packets: [{ path: ['kubelet', 'pod'], label: 'mount + start' }],
            inspect: [{ label: 'Inside the container', content: '$ kubectl exec -n notes postgres -- \\\n    df -h --output=source,size,target /var/lib/postgresql\nFilesystem      Size Mounted on\n/dev/nvme1n1     20G /var/lib/postgresql' }],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The claim’s events tell the same story. Columns are trimmed; the provisioner name in the From column is longer in real output.',
      code: `$ kubectl describe pvc postgres-data -n notes
...
Events:
  Type    Reason                 From                         Message
  ----    ------                 ----                         -------
  Normal  WaitForFirstConsumer   persistentvolume-controller  waiting for first consumer to be created before binding
  Normal  ExternalProvisioning   persistentvolume-controller  Waiting for a volume to be created either by the external provisioner 'ebs.csi.aws.com' or manually by the system administrator. If volume creation is delayed, please verify that the provisioner is running and correctly registered.
  Normal  Provisioning           ebs.csi.aws.com_...          External provisioner is provisioning volume for claim "notes/postgres-data"
  Normal  ProvisioningSucceeded  ebs.csi.aws.com_...          Successfully provisioned volume ${PV}`,
    },
    {
      kind: 'think',
      question: 'Suppose the class used `Immediate` instead. The disk is created in zone us-east-2a, and the only nodes with free CPU are in us-east-2b. What happens to the Pod?',
      answer: 'It stays `Pending`. An EBS disk can only attach to machines in its own zone, so the PV can only be used by nodes in us-east-2a. The scheduler must place the Pod there, and none of those nodes has room. With `WaitForFirstConsumer`, the scheduler picks the node first and the disk is created in that node’s zone, so this cannot happen.',
    },
    { kind: 'heading', text: 'Access modes' },
    {
      kind: 'text',
      text: 'A claim also says how the volume will be mounted. Kubernetes uses access modes to match claims with volumes. What a volume really supports depends on the storage behind it. A cloud block disk such as EBS attaches to one machine at a time. A network file system such as NFS can be mounted by many.',
    },
    {
      kind: 'table',
      columns: ['Mode', 'Short', 'Meaning', 'Typical storage'],
      rows: [
        ['ReadWriteOnce', 'RWO', 'Read-write by a single node. Several Pods on that same node can still share it.', 'Cloud block disks (EBS, Persistent Disk, Azure Disk)'],
        ['ReadOnlyMany', 'ROX', 'Read-only by many nodes.', 'NFS, file shares, disks that support it'],
        ['ReadWriteMany', 'RWX', 'Read-write by many nodes.', 'Network file systems: NFS, Amazon EFS, Azure Files'],
        ['ReadWriteOncePod', 'RWOP', 'Read-write by a single Pod in the whole cluster. CSI volumes only.', 'CSI drivers that support it'],
      ],
    },
    {
      kind: 'think',
      question: 'Dev wants all three `notes-api` replicas to save uploaded attachments into one shared PVC. The claim is ReadWriteOnce on EBS. The Pods are spread across three nodes. What goes wrong, and what are better options?',
      answer: 'The first Pod’s node attaches the disk. Pods on the other two nodes cannot attach it, so they get stuck in `ContainerCreating` with a `Multi-Attach error` event. Options: use an RWX file system such as Amazon EFS. Even better for user uploads, store them in object storage such as S3 and keep the Pods stateless (see [Object Storage](lesson:system-design/object-storage)).',
    },
    { kind: 'heading', text: 'One volume per replica: StatefulSets' },
    {
      kind: 'text',
      text: 'A single Pod with a claim works, but nothing recreates a bare Pod if it is deleted. For databases you use a StatefulSet (see [StatefulSets, DaemonSets and Jobs](lesson:statefulsets-daemonsets-and-jobs)). Its `volumeClaimTemplates` field creates one claim per Pod, named after the template and the Pod: `data-postgres-0`. When `postgres-0` is replaced, the new Pod gets the same claim and therefore the same disk.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'postgres-statefulset.yaml: the same database as a StatefulSet. serviceName refers to a headless Service named postgres.',
      code: `apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: notes
spec:
  serviceName: postgres
  replicas: 1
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
            - containerPort: 5432
          env:
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: notes-db
                  key: PGPASSWORD
            - name: PGDATA
              value: /var/lib/postgresql/17/docker
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        storageClassName: gp3
        resources:
          requests:
            storage: 20Gi`,
    },
    {
      kind: 'text',
      text: 'Here is what that buys you when a node goes away for maintenance, and what happens when you finally delete the claim.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The data outlives the Pod',
        width: 800,
        height: 400,
        nodes: [bPod1, bPod2, bDisk, bNode3, bCsi],
        groups: [
          { id: 'n1', label: 'node-1 (zone us-east-2b)', x: 20, y: 30, w: 270, h: 140 },
          { id: 'n2', label: 'node-2 (zone us-east-2b)', x: 20, y: 230, w: 270, h: 150 },
        ],
        edges: [
          { id: 'p1-d', from: 'pod1', to: 'disk' },
          { id: 'p2-d', from: 'pod2', to: 'disk', hidden: true },
          { id: 'c-d', from: 'csi', to: 'disk' },
        ],
        steps: [
          {
            title: 'Postgres writes to its volume',
            caption: 'The app saves a note. Postgres writes it to its data files, which live on the EBS disk attached to node-1.',
            focus: ['pod1', 'disk'],
            activeEdges: ['p1-d'],
            nodeState: { pod1: { tone: 'ok', badge: 'Running' } },
            packets: [{ path: ['pod1', 'disk'], label: 'write', tone: 'data' }],
            inspect: [{ label: 'psql', language: 'sql', content: "INSERT INTO notes (title) VALUES ('Groceries');\n-- INSERT 0 1\nSELECT count(*) FROM notes;\n-- 1284" }],
          },
          {
            title: 'node-1 is drained',
            caption: 'node-1 needs maintenance, so Dev runs `kubectl drain`, which moves Pods off a node. The kubelet stops Postgres cleanly and unmounts the volume.',
            focus: ['pod1'],
            nodeState: { pod1: { tone: 'warn', badge: 'evicted' } },
            inspect: [{ label: 'Draining the node', content: '$ kubectl drain node-1 --ignore-daemonsets\nnode/node-1 cordoned\nevicting pod notes/postgres-0\npod/postgres-0 evicted\nnode/node-1 drained' }],
          },
          {
            title: 'The disk is detached',
            caption: 'The CSI controller detaches the disk from node-1’s machine. The disk and the PV still exist. Only the Pod is gone.',
            hide: ['pod1', 'p1-d'],
            focus: ['csi', 'disk'],
            activeEdges: ['c-d'],
            nodeState: { disk: { badge: 'detached' } },
            packets: [{ path: ['csi', 'disk'], label: 'detach' }],
          },
          {
            title: 'The replacement must run in zone b',
            caption: 'The StatefulSet creates a new `postgres-0` with the same claim. The PV records that the disk is in us-east-2b, so the scheduler skips node-3 in zone c, even though it has more room, and picks node-2.',
            show: ['pod2'],
            focus: ['pod2', 'node3', 'disk'],
            nodeState: { node3: { tone: 'error', badge: 'wrong zone' }, pod2: { badge: 'scheduled' } },
          },
          {
            title: 'The disk is attached to node-2',
            caption: 'The CSI controller attaches the same disk to node-2’s machine, and node-2’s kubelet mounts it into the new Pod.',
            show: ['p2-d'],
            focus: ['csi', 'disk', 'pod2'],
            activeEdges: ['c-d', 'p2-d'],
            nodeState: { disk: { tone: 'ok', badge: 'attached' } },
            packets: [{ path: ['csi', 'disk'], label: 'attach' }],
          },
          {
            title: 'The data is still there',
            caption: 'Postgres starts and finds its existing data files. Every note written before the drain is still there.',
            focus: ['pod2', 'disk'],
            activeEdges: ['p2-d'],
            nodeState: { pod2: { tone: 'ok', badge: 'Running' } },
            packets: [
              { path: ['pod2', 'disk'], label: 'read', tone: 'data' },
              { path: ['disk', 'pod2'], label: 'existing rows', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'psql', language: 'sql', content: 'SELECT count(*) FROM notes;\n-- 1284' }],
          },
          {
            title: 'Months later, the claim is deleted',
            caption: 'Deleting a StatefulSet leaves its claims behind by default, as a safety net. Dev deletes the claim on purpose. Kubernetes waits until no Pod uses it, then removes it, and the PV is released.',
            hide: ['pod2', 'p2-d'],
            focus: ['disk'],
            nodeState: { disk: { tone: 'warn', badge: 'Released' } },
            inspect: [{ label: 'Command', content: 'kubectl delete pvc data-postgres-0 -n notes' }],
          },
          {
            title: 'The reclaim policy decides the disk’s fate',
            caption: 'The policy is `Delete`, so the CSI controller deletes the PV and the cloud disk. The data is gone for good. With `Retain`, the PV would stay `Released` and the disk would wait for an admin to clean up.',
            focus: ['csi', 'disk'],
            activeEdges: ['c-d'],
            nodeState: { disk: { tone: 'error', badge: 'deleted' } },
            packets: [{ path: ['csi', 'disk'], label: 'DeleteVolume', tone: 'error' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Reclaim policies, growth and backups' },
    {
      kind: 'list',
      items: [
        '**Delete** removes the PV and the real disk when the claim is deleted. Dynamically created volumes get the class’s policy, and classes default to `Delete`.',
        '**Retain** keeps the disk. The PV becomes `Released` and cannot be claimed again until an admin cleans it up by hand. Consider it for classes that hold important data.',
        '**Recycle** is deprecated. Use dynamic provisioning instead.',
        '**Growing a volume:** if the class allows expansion, raise `spec.resources.requests.storage` on the claim and the driver resizes the disk and filesystem. Shrinking is not supported.',
        '**A volume is not a backup.** A bug or a bad `DELETE` statement is written to the disk like any other change. Take real database backups, or use volume snapshots if your driver supports them.',
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Should the database run in the cluster at all?',
      text: 'Running Postgres on a PersistentVolume works, but you also own backups, upgrades, failover and tuning. Many teams use a managed database from their cloud provider and keep only stateless services in Kubernetes. The final project, [Deploy a Web App](lesson:project-deploy-a-web-app), weighs both options.',
    },
  ],
  takeaways: [
    'A container’s own files disappear when it is replaced. `emptyDir` survives container restarts but not the Pod. Data that must last needs a PersistentVolume.',
    'A Pod refers to a **PersistentVolumeClaim**. The claim is bound one to one to a **PersistentVolume**, which represents a real disk.',
    'A **StorageClass** names a CSI driver and its settings. With dynamic provisioning, the driver creates a new disk for each claim.',
    '`WaitForFirstConsumer` creates the disk only after the scheduler picks a node, so a zonal disk ends up in the same zone as its Pod.',
    'Access modes describe how a volume can be mounted: RWO for one node, RWX for many. Reclaim policy decides whether deleting the claim deletes the disk.',
  ],
  explainIt:
    'Pods are disposable, so data that must last lives on a PersistentVolume, a real disk represented as a cluster object. A Pod never names a disk. It names a PersistentVolumeClaim, a request like "20 GiB, read-write on one node, class gp3". The StorageClass points at a CSI driver, which creates a disk for the claim on demand. With WaitForFirstConsumer, the scheduler picks the node first, so the disk lands in that node’s zone. When the Pod moves, the disk is detached and attached to the new node, and the reclaim policy decides whether deleting the claim also deletes the disk.',
  references: [
    {
      title: 'Persistent Volumes',
      url: 'https://kubernetes.io/docs/concepts/storage/persistent-volumes/',
      source: 'Kubernetes documentation',
      note: 'The full lifecycle of volumes and claims: binding, access modes, reclaim policies and expansion.',
    },
    {
      title: 'Storage Classes',
      url: 'https://kubernetes.io/docs/concepts/storage/storage-classes/',
      source: 'Kubernetes documentation',
      note: 'StorageClass fields, default classes and volume binding modes, with driver examples.',
    },
    {
      title: 'Volumes',
      url: 'https://kubernetes.io/docs/concepts/storage/volumes/',
      source: 'Kubernetes documentation',
      note: 'How volumes work in a Pod, and the list of ephemeral and persistent volume types.',
    },
    {
      title: 'external-provisioner',
      url: 'https://kubernetes-csi.github.io/docs/external-provisioner.html',
      source: 'Kubernetes CSI Developer Documentation',
      note: 'How the CSI sidecar watches claims and calls CreateVolume. Advanced, for the curious.',
    },
  ],
});
