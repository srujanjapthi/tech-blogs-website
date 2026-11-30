import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram A: configuration reaches a Pod, then changes ---------- */

const aDev: DiagramNode = {
  id: 'dev',
  label: 'Dev',
  sublabel: 'kubectl',
  kind: 'user',
  x: 110,
  y: 80,
  info: 'Dev, Acme’s platform engineer. They write the ConfigMap as a YAML file and send it to the cluster with `kubectl apply`.',
};

const aApi: DiagramNode = {
  id: 'api',
  label: 'API server',
  sublabel: 'kube-apiserver',
  kind: 'server',
  x: 400,
  y: 80,
  w: 150,
  info: 'The front door of the cluster. It checks every request, stores objects in etcd, and tells watchers, such as each kubelet, when an object they care about changes.',
};

const aEtcd: DiagramNode = {
  id: 'etcd',
  label: 'etcd',
  sublabel: 'cluster store',
  kind: 'database',
  x: 680,
  y: 80,
  info: 'The key-value store that holds every Kubernetes object. A ConfigMap is stored here like any other object.',
};

const aKubelet: DiagramNode = {
  id: 'kubelet',
  label: 'kubelet',
  sublabel: 'node agent',
  kind: 'service',
  x: 400,
  y: 280,
  w: 150,
  info: 'The agent on each node. Before it starts a container, it fetches the ConfigMaps and Secrets the Pod refers to, writes mounted files and sets environment variables.',
};

const aPod: DiagramNode = {
  id: 'pod',
  label: 'notes-api Pod',
  sublabel: 'env + /etc/notes',
  kind: 'container',
  x: 650,
  y: 280,
  w: 170,
  info: 'One `notes-api` Pod. Its process reads `LOG_LEVEL`, `PGHOST` and `PGPASSWORD` from environment variables, and feature flags from the file `/etc/notes/features.json`.',
};

/* ---------- Diagram B: what a Secret protects ---------- */

const bDev: DiagramNode = {
  id: 'dev',
  label: 'Dev',
  sublabel: 'kubectl',
  kind: 'user',
  x: 110,
  y: 90,
  info: 'Dev, with permission to create and read Secrets in the `notes` namespace. Anyone else with the same permission can do everything Dev does here.',
};

const bApi: DiagramNode = {
  id: 'api',
  label: 'API server',
  sublabel: 'kube-apiserver',
  kind: 'server',
  x: 400,
  y: 90,
  w: 150,
  info: 'Checks who is asking and whether they are allowed (RBAC). If encryption at rest is configured, it encrypts Secrets before writing them to etcd and decrypts them when reading.',
};

const bEtcd: DiagramNode = {
  id: 'etcd',
  label: 'etcd',
  sublabel: 'cluster store',
  kind: 'database',
  x: 680,
  y: 90,
  info: 'Stores the bytes the API server gives it. It does not know or care whether those bytes are encrypted.',
};

const bBackup: DiagramNode = {
  id: 'backup',
  label: 'Backup copy',
  sublabel: 'etcd snapshot',
  kind: 'storage',
  x: 680,
  y: 280,
  w: 150,
  hidden: true,
  info: 'A snapshot of etcd’s data, or the disk it lives on. Backups get copied to other places, which is exactly why what is inside them matters.',
};

const bKms: DiagramNode = {
  id: 'kms',
  label: 'KMS',
  sublabel: 'key service',
  kind: 'auth',
  x: 400,
  y: 280,
  w: 150,
  hidden: true,
  info: 'A key management service, such as a cloud provider’s KMS. It holds the key that protects the data keys and never hands it out. The API server reaches it through a KMS plugin on a local socket.',
};

const bKubelet: DiagramNode = {
  id: 'kubelet',
  label: 'kubelet',
  sublabel: 'node-1',
  kind: 'service',
  x: 110,
  y: 280,
  hidden: true,
  info: 'The kubelet on a node that runs a `notes-api` Pod. Only nodes with a Pod that needs the Secret receive a copy of it.',
};

const POD = 'notes-api-7d9c5b6f4-x2kqp';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'The `notes-api` image is the same in every environment. The settings are not. In staging it talks to one database and logs everything. In production it talks to another database, logs less, and needs a real password.\n\nYou could bake those values into the image, but then every settings change means a new build. Worse, a password inside an image is readable by anyone who can pull it. Kubernetes keeps settings in their own objects instead, so one image can run anywhere. (The Docker course covers the same idea for single containers in [Configuration and Secrets](lesson:docker/configuration-and-secrets).)',
    },
    {
      kind: 'terms',
      items: [
        { term: 'ConfigMap', meaning: 'A Kubernetes object that holds non-secret settings as key-value pairs. Values are plain text, up to 1 MiB in total.' },
        { term: 'Secret', meaning: 'A Kubernetes object for sensitive values such as passwords, tokens and keys. It works like a ConfigMap, with some extra protection that this lesson spells out.' },
        { term: 'Environment variable', meaning: 'A named value the operating system hands to a process when it starts, such as `LOG_LEVEL=info`. The process reads it once, at startup.' },
        { term: 'Mounted file', meaning: 'A ConfigMap or Secret key that the kubelet writes as a file inside the container, using a volume. A volume is a directory that Kubernetes attaches to a container.' },
        { term: 'Base64', meaning: 'A way to write any bytes using only letters, digits, `+`, `/` and `=`. It is an encoding, not encryption: anyone can reverse it.' },
        { term: 'Encryption at rest', meaning: 'Encrypting data before it is written to disk, so a copy of the disk or a backup is unreadable without the key.' },
      ],
    },
    { kind: 'heading', text: 'A ConfigMap for notes-api' },
    {
      kind: 'text',
      text: 'The API needs three settings: how much to log, which database host to use, and a small file of feature flags. A ConfigMap holds all three. Short values become single keys. A whole file can be one key too, with the file’s text as its value.\n\nThe `data` field holds text. There is also a `binaryData` field for base64-encoded binary content, which you will rarely need.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'notes-api-config.yaml: two plain settings and one file. PGHOST is the name of the database’s Service (see [Services](lesson:services)).',
      code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: notes-api-config
  namespace: notes
data:
  LOG_LEVEL: "info"
  PGHOST: "postgres"
  features.json: |
    { "sharing": true, "export": false }`,
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Apply it, then list it. You can also build the same object from the command line and a local file.',
      code: `$ kubectl apply -f notes-api-config.yaml
configmap/notes-api-config created
$ kubectl get configmap notes-api-config -n notes
NAME               DATA   AGE
notes-api-config   3      12s

# The same object, built imperatively:
$ kubectl create configmap notes-api-config -n notes \\
    --from-literal=LOG_LEVEL=info \\
    --from-literal=PGHOST=postgres \\
    --from-file=features.json`,
    },
    { kind: 'heading', text: 'A Secret for the database password' },
    {
      kind: 'text',
      text: 'The password goes in a Secret. Its shape is almost the same. In the `data` field every value must be base64-encoded. The `stringData` field accepts plain text and the API server encodes it for you. The default type, `Opaque`, means "arbitrary data". Other built-in types, such as `kubernetes.io/tls` for a certificate and key, require specific keys.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Create the Secret from a literal value. `describe` shows only sizes, never values.',
      code: `$ kubectl create secret generic notes-db -n notes \\
    --from-literal=PGPASSWORD='n0tes-db-Pa55'
secret/notes-db created
$ kubectl get secret notes-db -n notes
NAME       TYPE     DATA   AGE
notes-db   Opaque   1      8s
$ kubectl describe secret notes-db -n notes
Name:         notes-db
Namespace:    notes
Labels:       <none>
Annotations:  <none>

Type:  Opaque

Data
====
PGPASSWORD:  13 bytes`,
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'The same Secret as a manifest. Fine to apply, but do not commit a file like this to Git: the password is right there.',
      code: `apiVersion: v1
kind: Secret
metadata:
  name: notes-db
  namespace: notes
type: Opaque
stringData:
  PGPASSWORD: "n0tes-db-Pa55"`,
    },
    { kind: 'heading', text: 'Two ways into a container' },
    {
      kind: 'text',
      text: 'A Pod can use a ConfigMap or Secret in two main ways. It can turn keys into **environment variables**. Or it can mount keys as **files** through a volume. The Deployment below does both. `LOG_LEVEL`, `PGHOST` and `PGPASSWORD` become environment variables. `features.json` becomes the file `/etc/notes/features.json`.\n\nThe `items` list picks which keys become files. Without it, every key in the ConfigMap would become a file named after the key. To turn every key into an environment variable at once, use `envFrom` instead of listing them one by one.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'deployment.yaml: the notes-api Deployment reading its settings from the ConfigMap and the Secret.',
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
      containers:
        - name: notes-api
          image: registry.example.com/acme/notes-api:1.4.2
          ports:
            - containerPort: 3000
          env:
            - name: LOG_LEVEL
              valueFrom:
                configMapKeyRef:
                  name: notes-api-config
                  key: LOG_LEVEL
            - name: PGHOST
              valueFrom:
                configMapKeyRef:
                  name: notes-api-config
                  key: PGHOST
            - name: PGPASSWORD
              valueFrom:
                secretKeyRef:
                  name: notes-db
                  key: PGPASSWORD
          volumeMounts:
            - name: features
              mountPath: /etc/notes
              readOnly: true
      volumes:
        - name: features
          configMap:
            name: notes-api-config
            items:
              - key: features.json
                path: features.json`,
    },
    {
      kind: 'text',
      text: 'The two ways behave very differently when the ConfigMap changes later. Step through the whole life of one setting, from `kubectl apply` to an edit.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Configuration reaches a Pod, then changes',
        width: 800,
        height: 380,
        nodes: [aDev, aApi, aEtcd, aKubelet, aPod],
        groups: [{ id: 'node1', label: 'node-1', x: 250, y: 180, w: 530, h: 180 }],
        edges: [
          { id: 'd-a', from: 'dev', to: 'api' },
          { id: 'a-e', from: 'api', to: 'etcd' },
          { id: 'a-k', from: 'api', to: 'kubelet' },
          { id: 'k-p', from: 'kubelet', to: 'pod' },
        ],
        steps: [
          {
            title: 'Dev applies the ConfigMap',
            caption: 'Dev sends the ConfigMap to the API server. The API server checks that Dev is allowed to create it and that the object is valid.',
            focus: ['dev', 'api'],
            activeEdges: ['d-a'],
            packets: [{ path: ['dev', 'api'], label: 'apply ConfigMap' }],
            inspect: [{ label: 'notes-api-config', content: 'apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: notes-api-config\n  namespace: notes\ndata:\n  LOG_LEVEL: "info"\n  PGHOST: "postgres"\n  features.json: |\n    { "sharing": true, "export": false }' }],
          },
          {
            title: 'The API server stores it',
            caption: 'The ConfigMap is written to etcd like any other object. Nothing runs yet. A ConfigMap is only data until a Pod refers to it.',
            focus: ['api', 'etcd'],
            activeEdges: ['a-e'],
            nodeState: { etcd: { tone: 'ok', badge: 'stored' } },
            packets: [{ path: ['api', 'etcd'], label: 'write', tone: 'data' }],
          },
          {
            title: 'The kubelet fetches what the Pod needs',
            caption: 'A `notes-api` Pod has been scheduled to node-1. The kubelet reads the Pod’s spec, sees that it refers to `notes-api-config` and `notes-db`, and fetches both. It also starts watching them for changes.',
            focus: ['api', 'kubelet'],
            activeEdges: ['a-k'],
            packets: [{ path: ['api', 'kubelet'], label: 'ConfigMap + Secret', tone: 'data' }],
            inspect: [{ label: 'What the Pod spec refers to', language: 'yaml', content: 'env:\n  - name: LOG_LEVEL\n    valueFrom:\n      configMapKeyRef: {name: notes-api-config, key: LOG_LEVEL}\n  - name: PGPASSWORD\n    valueFrom:\n      secretKeyRef: {name: notes-db, key: PGPASSWORD}\nvolumes:\n  - name: features\n    configMap: {name: notes-api-config}' }],
          },
          {
            title: 'Files are written into the volume',
            caption: 'Before starting the container, the kubelet writes `features.json` into the Pod’s volume and mounts it read-only at `/etc/notes`.',
            focus: ['kubelet', 'pod'],
            activeEdges: ['k-p'],
            packets: [{ path: ['kubelet', 'pod'], label: 'features.json', tone: 'data' }],
            inspect: [{ label: 'Reading the mounted file', content: `$ kubectl exec -n notes ${POD} -- \\\n    cat /etc/notes/features.json\n{ "sharing": true, "export": false }` }],
          },
          {
            title: 'The container starts with environment variables',
            caption: 'The kubelet starts the container with `LOG_LEVEL`, `PGHOST` and `PGPASSWORD` set. The process reads them when it starts, the same as on any Linux machine.',
            focus: ['kubelet', 'pod'],
            activeEdges: ['k-p'],
            nodeState: { pod: { tone: 'ok', badge: 'running' } },
            packets: [{ path: ['kubelet', 'pod'], label: 'start + env vars' }],
            inspect: [{ label: 'Environment inside the container', content: `$ kubectl exec -n notes ${POD} -- \\\n    printenv LOG_LEVEL PGHOST\ninfo\npostgres` }],
          },
          {
            title: 'Dev edits the ConfigMap',
            caption: 'Weeks later, Dev wants more logs and the new export feature. They change two values in the same ConfigMap and apply it again.',
            focus: ['dev', 'api'],
            activeEdges: ['d-a'],
            nodeState: { pod: { tone: 'ok', badge: 'running' } },
            packets: [{ path: ['dev', 'api'], label: 'apply (edited)' }],
            inspect: [
              { label: 'The edited data', language: 'yaml', content: 'data:\n  LOG_LEVEL: "debug"          # was "info"\n  PGHOST: "postgres"\n  features.json: |\n    { "sharing": true, "export": true }' },
              { label: 'kubectl output', content: '$ kubectl apply -f notes-api-config.yaml\nconfigmap/notes-api-config configured' },
            ],
          },
          {
            title: 'The kubelet learns about the change',
            caption: 'The kubelet’s watch reports the new version. It refreshes mounted files on its next periodic sync, so the delay can be up to the sync period (1 minute by default) plus a short cache delay.',
            focus: ['api', 'kubelet'],
            activeEdges: ['a-k'],
            nodeState: { kubelet: { tone: 'busy', badge: 'next sync' } },
            packets: [{ path: ['api', 'kubelet'], label: 'changed', tone: 'event' }],
          },
          {
            title: 'The mounted file is updated',
            caption: 'The kubelet writes the new files into a fresh hidden directory, then switches a symlink called `..data` to point at it. The swap is atomic, so the app never sees a half-written file.',
            focus: ['kubelet', 'pod'],
            activeEdges: ['k-p'],
            nodeState: { pod: { tone: 'ok', badge: 'file updated' } },
            packets: [{ path: ['kubelet', 'pod'], label: 'new files', tone: 'data' }],
            inspect: [
              { label: 'Inside /etc/notes (simplified)', language: 'text', content: '..2026_12_21_10_04_37.2716309/\n..data -> ..2026_12_21_10_04_37.2716309\nfeatures.json -> ..data/features.json' },
              { label: 'Reading the file again', content: '$ kubectl exec -n notes ' + POD + ' -- \\\n    cat /etc/notes/features.json\n{ "sharing": true, "export": true }' },
            ],
          },
          {
            title: 'The environment variable is not',
            caption: 'Environment variables are fixed when a process starts. Kubernetes never changes them inside a running container, so `LOG_LEVEL` is still `info`. The new file only helps if the app reads it again too.',
            focus: ['pod'],
            nodeState: { pod: { tone: 'warn', badge: 'env still old' } },
            inspect: [{ label: 'Environment, unchanged', content: `$ kubectl exec -n notes ${POD} -- \\\n    printenv LOG_LEVEL\ninfo` }],
          },
          {
            title: 'A restart picks up the new values',
            caption: 'Dev asks for a rolling restart. The Deployment replaces its Pods one by one (see [Rolling Updates and Rollbacks](lesson:rolling-updates-and-rollbacks)), and each new container starts with `LOG_LEVEL=debug`.',
            focus: ['dev', 'api'],
            activeEdges: ['d-a'],
            packets: [{ path: ['dev', 'api'], label: 'rollout restart' }],
            inspect: [{ label: 'Restarting the Deployment', content: '$ kubectl rollout restart deployment/notes-api -n notes\ndeployment.apps/notes-api restarted' }],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Environment variables and mounted files compared.',
      columns: ['', 'Environment variables', 'Mounted files'],
      rows: [
        ['Set when', 'The container starts', 'Before the container starts, then refreshed'],
        ['After an edit', 'Never updated: restart the Pod', 'Updated eventually, after the kubelet’s next sync'],
        ['Good for', 'Short values the app reads once', 'Whole config files, certificates, values the app can reload'],
        ['Visible to', 'The process and its children, and anyone who can run `kubectl exec ... printenv`', 'Anything that can read the file inside the container'],
        ['Catch', 'Some libraries print the environment in crash reports', 'A `subPath` mount of a single file never receives updates'],
      ],
    },
    {
      kind: 'think',
      question: 'The feature flags are now in a mounted file, which updates on its own. Dev flips `"export": true`, waits two minutes, and nothing changes in the app. What is the most likely reason?',
      answer: 'The file probably did change. Most apps read their config file once at startup and keep the values in memory. Kubernetes updates the file, but it does not signal or restart the process. The app must watch the file and reload it, or Dev must restart the Pods. A second possibility: if the file was mounted with `subPath`, it never updates at all.',
    },
    { kind: 'heading', text: 'Changing configuration safely' },
    {
      kind: 'text',
      text: 'Editing a ConfigMap in place has two problems. Pods pick up the change at different moments, and there is no rollout to watch or roll back. Many teams avoid in-place edits for this reason.\n\nA common pattern is to give each version a new name, such as `notes-api-config-v2`, and point the Deployment at it. Changing the Pod template triggers a normal rolling update, and an undo brings back the old name. Kustomize can do this naming for you by adding a hash of the contents to the name (see [Helm and Kustomize](lesson:helm-and-kustomize)).\n\nYou can also mark a ConfigMap or Secret with `immutable: true`, which has been stable since Kubernetes 1.21. Its data can then never change. You can only delete it and create a new one. In return, nobody can change it by accident, and kubelets stop watching it, which reduces load on the API server in large clusters.',
    },
    { kind: 'heading', text: 'What a Secret does and does not protect' },
    {
      kind: 'text',
      text: 'The name "Secret" suggests more protection than you get by default. In the `data` field, values are base64-encoded. That only makes binary data safe to put in text. Anyone can decode it in one command. By default, the API server also stores Secrets in etcd **without encryption**.\n\nWhat Kubernetes does add is control over who sees a Secret and where it goes. Step through what happens to the notes database password.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Where the password is readable, and by whom',
        width: 800,
        height: 380,
        nodes: [bDev, bApi, bEtcd, bBackup, bKms, bKubelet],
        edges: [
          { id: 'd-a', from: 'dev', to: 'api' },
          { id: 'a-e', from: 'api', to: 'etcd' },
          { id: 'e-b', from: 'etcd', to: 'backup', hidden: true },
          { id: 'a-kms', from: 'api', to: 'kms', hidden: true },
          { id: 'a-k', from: 'api', to: 'kubelet', hidden: true },
        ],
        steps: [
          {
            title: 'Dev creates the Secret',
            caption: 'Dev sends the password to the API server over TLS. The API server checks that Dev may create Secrets in the `notes` namespace.',
            focus: ['dev', 'api'],
            activeEdges: ['d-a'],
            packets: [{ path: ['dev', 'api'], label: 'create secret' }],
            inspect: [{ label: 'Command', content: "$ kubectl create secret generic notes-db -n notes \\\n    --from-literal=PGPASSWORD='n0tes-db-Pa55'\nsecret/notes-db created" }],
          },
          {
            title: 'It is stored as it is',
            caption: 'With no encryption configured, the API server writes the Secret to etcd as plain bytes. The format is binary, but the password itself sits there unchanged.',
            focus: ['api', 'etcd'],
            activeEdges: ['a-e'],
            nodeState: { etcd: { tone: 'warn', badge: 'plain text' } },
            packets: [{ path: ['api', 'etcd'], label: 'write', tone: 'data' }],
            inspect: [{ label: 'Stored in etcd (simplified)', language: 'text', content: 'key:   /registry/secrets/notes/notes-db\nvalue: k8s..v1..Secret..notes-db..notes..\n       PGPASSWORD..n0tes-db-Pa55..Opaque\n\n(dots stand for binary bytes)' }],
          },
          {
            title: 'A backup carries it too',
            caption: 'Backups of etcd, or the disk it runs on, get copied to other machines and storage. Whoever gets one can read every Secret in it, without ever talking to the API server.',
            show: ['backup', 'e-b'],
            focus: ['etcd', 'backup'],
            activeEdges: ['e-b'],
            nodeState: { backup: { tone: 'error', badge: 'readable' } },
            packets: [{ path: ['etcd', 'backup'], label: 'snapshot', tone: 'data' }],
          },
          {
            title: 'Reading it through the API',
            caption: 'Anyone allowed to `get` the Secret receives it from the API server. The value comes back base64-encoded.',
            focus: ['dev', 'api'],
            activeEdges: ['d-a'],
            packets: [
              { path: ['dev', 'api'], label: 'get secret' },
              { path: ['api', 'dev'], label: 'base64 data', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'kubectl output (trimmed)', language: 'bash', content: '$ kubectl get secret notes-db -n notes -o yaml\napiVersion: v1\ndata:\n  PGPASSWORD: bjB0ZXMtZGItUGE1NQ==\nkind: Secret\nmetadata:\n  name: notes-db\n  namespace: notes\ntype: Opaque' }],
          },
          {
            title: 'Base64 is not encryption',
            caption: 'One pipe through `base64 -d` gives back the password. There is no key involved, so base64 hides nothing from anyone.',
            focus: ['dev'],
            nodeState: { dev: { tone: 'warn', badge: 'plain text' } },
            inspect: [{ label: 'Decoding', content: "$ kubectl get secret notes-db -n notes \\\n    -o jsonpath='{.data.PGPASSWORD}' | base64 -d\nn0tes-db-Pa55" }],
          },
          {
            title: 'The admin turns on encryption at rest',
            caption: 'A cluster admin gives the API server an encryption config through the `--encryption-provider-config` flag. Here the `kms` provider protects the data keys with a key that stays inside an external key service.',
            show: ['kms', 'a-kms'],
            focus: ['api', 'kms'],
            activeEdges: ['a-kms'],
            inspect: [
              { label: 'enc.yaml (control plane)', language: 'yaml', content: 'apiVersion: apiserver.config.k8s.io/v1\nkind: EncryptionConfiguration\nresources:\n  - resources:\n      - secrets\n    providers:\n      - kms:\n          apiVersion: v2\n          name: cloud-kms\n          endpoint: unix:///var/run/kms/kms.sock\n      - identity: {}   # can still read old plain data' },
            ],
          },
          {
            title: 'New writes are encrypted',
            caption: 'The API server now encrypts each Secret before it reaches etcd. The stored value starts with a prefix naming the provider, followed by ciphertext. Secrets written earlier stay plain until they are written again.',
            focus: ['api', 'etcd'],
            activeEdges: ['a-e'],
            nodeState: { etcd: { tone: 'ok', badge: 'encrypted' } },
            packets: [{ path: ['api', 'etcd'], label: 'ciphertext', tone: 'data' }],
            inspect: [{ label: 'Stored in etcd (simplified)', language: 'text', content: 'key:   /registry/secrets/notes/notes-db\nvalue: k8s:enc:kms:v2:cloud-kms:<ciphertext>' }],
          },
          {
            title: 'A stolen backup is now useless',
            caption: 'A new snapshot holds only ciphertext. To read it, an attacker would also need the key inside the KMS, which never leaves it.',
            focus: ['etcd', 'backup'],
            activeEdges: ['e-b'],
            nodeState: { backup: { tone: 'ok', badge: 'ciphertext' } },
            packets: [{ path: ['etcd', 'backup'], label: 'snapshot', tone: 'data' }],
          },
          {
            title: 'The API still returns the real value',
            caption: 'The API server decrypts on every read, so Dev gets the same base64 value as before. Encryption at rest protects disks and backups. It does nothing against someone with permission to read the Secret.',
            focus: ['dev', 'api'],
            activeEdges: ['d-a'],
            nodeState: { dev: { tone: 'warn', badge: 'still readable' } },
            packets: [
              { path: ['dev', 'api'], label: 'get secret' },
              { path: ['api', 'dev'], label: 'base64 data', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Only nodes that need it get a copy',
            caption: 'The API server sends a Secret only to a node that runs a Pod using it. For mounted Secrets, the kubelet keeps the copy in tmpfs, a filesystem in memory, and deletes it when the Pod goes away.',
            show: ['kubelet', 'a-k'],
            focus: ['api', 'kubelet'],
            activeEdges: ['a-k'],
            nodeState: { kubelet: { tone: 'ok', badge: 'tmpfs copy' } },
            packets: [{ path: ['api', 'kubelet'], label: 'notes-db', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'After turning encryption on, existing Secrets must be rewritten to get encrypted. The Kubernetes docs do it by reading every Secret and replacing it with itself, as below. Once all of them are encrypted, the admin can remove the `identity` fallback.\n\nOn a managed service such as EKS, GKE or AKS, the provider runs the API server and etcd for you. Check what your provider encrypts by default, and whether you can use your own KMS key.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Rewrite every Secret so the new encryption applies. Run as an administrator who can read and write all Secrets.',
      code: 'kubectl get secrets --all-namespaces -o json | kubectl replace -f -',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Who can read a Secret',
      text: 'Access to Secrets is controlled with RBAC, the permission system covered in [Namespaces and RBAC](lesson:namespaces-and-rbac). Two rules surprise people. First, `list` or `watch` permission on Secrets returns their full contents, not just their names. Second, anyone who can create a Pod in a namespace can mount any Secret in that namespace and print it. That includes indirect access, such as permission to create a Deployment.',
    },
    { kind: 'heading', text: 'Protecting Secrets in practice' },
    {
      kind: 'list',
      items: [
        '**Encrypt at rest.** Prefer the `kms` provider (version 2), which keeps the main key outside the cluster. Local-key providers such as `secretbox` protect against a stolen etcd backup but not against someone who takes over a control plane host, because the key sits in a file there.',
        '**Grant the least access.** Give `get` on specific Secrets only to what needs it. Keep `list` and `watch` on Secrets for a few system components. Use separate namespaces to separate teams.',
        '**Limit it to the container that needs it.** In a Pod with several containers, mount or reference the Secret only in the one that uses it.',
        '**Keep it out of Git.** A Secret manifest with real values is a password in plain text. Tools such as Sealed Secrets encrypt it so only a controller in the cluster can decrypt it, which makes the encrypted file safe to commit.',
        '**Or keep the real value outside the cluster.** The External Secrets Operator copies values from a secret manager such as AWS Secrets Manager or HashiCorp Vault into Kubernetes Secrets. The Secrets Store CSI Driver mounts them as files directly from the external store.',
        '**Protect it after reading.** The app must not log the password or include it in error messages.',
      ],
    },
    {
      kind: 'think',
      question: 'A teammate says: "Our Secrets are safe because we turned on encryption at rest." What would you ask next?',
      answer: 'Who can read them through the API? Encryption at rest only protects etcd’s disk and backups. Anyone with `get`, `list` or `watch` on Secrets in the namespace, or permission to create Pods or Deployments there, still gets the plain value. So the next questions are about RBAC: which users and ServiceAccounts have those permissions, and do they really need them? Also ask whether Secrets created before encryption was turned on were rewritten.',
    },
  ],
  takeaways: [
    'ConfigMaps hold non-secret settings and Secrets hold sensitive ones. Both keep configuration out of the image, so one image runs in every environment.',
    'A Pod can read them as **environment variables**, fixed at container start, or as **mounted files**, which the kubelet refreshes eventually after an edit.',
    'Changing a ConfigMap never restarts Pods. Use a rollout, ideally by pointing the Deployment at a newly named ConfigMap, so the change can be watched and undone.',
    'Secret values are only base64-encoded, and by default they are stored unencrypted in etcd. Encryption at rest protects disks and backups.',
    'Anyone with `get`, `list` or `watch` on Secrets, or who can create Pods in the namespace, can read them. RBAC is the real line of defense.',
  ],
  explainIt:
    'We keep settings in ConfigMaps and passwords in Secrets, so the same image runs in staging and production. Pods get them as environment variables, which are fixed at startup, or as mounted files, which the kubelet updates eventually. To change config, we roll out a new ConfigMap version rather than edit in place. A Secret is only base64-encoded and stored unencrypted in etcd by default, so we turn on encryption at rest with a KMS provider. Then we lock down who can read Secrets or create Pods with RBAC, because the API returns the real value to anyone allowed to ask.',
  references: [
    {
      title: 'ConfigMaps',
      url: 'https://kubernetes.io/docs/concepts/configuration/configmap/',
      source: 'Kubernetes documentation',
      note: 'The official reference: ways to use a ConfigMap, update behavior and immutable ConfigMaps.',
    },
    {
      title: 'Secrets',
      url: 'https://kubernetes.io/docs/concepts/configuration/secret/',
      source: 'Kubernetes documentation',
      note: 'Secret types, data versus stringData, how kubelets handle Secrets, and the security caveats.',
    },
    {
      title: 'Encrypting Confidential Data at Rest',
      url: 'https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/',
      source: 'Kubernetes documentation',
      note: 'Step-by-step setup of encryption at rest, with a comparison of the providers and how to verify it.',
    },
    {
      title: 'Good practices for Kubernetes Secrets',
      url: 'https://kubernetes.io/docs/concepts/security/secrets-good-practices/',
      source: 'Kubernetes documentation',
      note: 'A short checklist for cluster admins and app developers.',
    },
  ],
});
