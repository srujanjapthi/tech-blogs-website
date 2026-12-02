import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram A: starting a Pod with an init container and a sidecar ---------- */

const aKubelet: DiagramNode = {
  id: 'kubelet',
  label: 'kubelet',
  sublabel: 'on node-2',
  kind: 'service',
  x: 100,
  y: 110,
  w: 150,
  info: 'The node agent. It watches the API server for Pods bound to its node, prepares their volumes, and asks the container runtime to start their containers in the right order.',
};

const aRuntime: DiagramNode = {
  id: 'runtime',
  label: 'containerd',
  sublabel: 'container runtime',
  kind: 'container',
  x: 100,
  y: 300,
  w: 160,
  info: 'The container runtime. The kubelet talks to it through the CRI, a gRPC API. It pulls images, creates the Pod sandbox and starts each container.',
};

const aInit: DiagramNode = {
  id: 'init',
  label: 'wait-for-postgres',
  sublabel: 'init container',
  kind: 'container',
  x: 410,
  y: 90,
  w: 190,
  info: 'A regular **init container**. It runs once, before the app starts, and must exit with code 0. This one loops until PostgreSQL accepts connections.',
};

const aSidecar: DiagramNode = {
  id: 'sidecar',
  label: 'log-shipper',
  sublabel: 'sidecar (Fluent Bit)',
  kind: 'container',
  x: 410,
  y: 210,
  w: 190,
  info: 'A **sidecar container**: a helper that runs next to the app for the whole life of the Pod. It’s declared under `initContainers` with `restartPolicy: Always`, so it starts before the app and keeps running.',
};

const aApp: DiagramNode = {
  id: 'app',
  label: 'notes-api',
  sublabel: 'app container',
  kind: 'container',
  x: 410,
  y: 330,
  w: 190,
  info: 'The main application container: the Node.js API listening on port 3000. It starts only after every init container has finished and the sidecar has started.',
};

const aSandbox: DiagramNode = {
  id: 'sandbox',
  label: 'Pod sandbox',
  sublabel: 'IP 10.244.2.15',
  kind: 'generic',
  x: 665,
  y: 90,
  w: 170,
  hidden: true,
  info: 'The shared space every container in the Pod joins. It holds the Pod’s network namespace, which is why all the containers get the same IP address and the same set of ports.',
};

const aVolume: DiagramNode = {
  id: 'volume',
  label: 'logs volume',
  sublabel: 'emptyDir',
  kind: 'storage',
  x: 665,
  y: 270,
  w: 170,
  hidden: true,
  info: 'An `emptyDir` volume: an empty directory on the node’s disk, created when the Pod starts and deleted when the Pod is removed. Both containers mount it at `/var/log/notes`.',
};

/* ---------- Diagram B: what the containers share, and what a restart keeps ---------- */

const bClient: DiagramNode = {
  id: 'client',
  label: 'Another Pod',
  sublabel: 'IP 10.244.1.8',
  kind: 'service',
  x: 95,
  y: 90,
  w: 140,
  info: 'Some other Pod in the cluster that calls the notes API. It only needs the Pod’s IP address and the port.',
};

const bKubelet: DiagramNode = {
  id: 'kubelet',
  label: 'kubelet',
  sublabel: 'on node-2',
  kind: 'service',
  x: 95,
  y: 270,
  w: 140,
  info: 'The node agent. It watches each container and applies the Pod’s `restartPolicy` when one exits.',
};

const bApp: DiagramNode = {
  id: 'app',
  label: 'notes-api',
  sublabel: 'app container',
  kind: 'container',
  x: 300,
  y: 100,
  w: 160,
  info: 'Listens on port 3000 and appends one line per request to `/var/log/notes/access.log`.',
};

const bSidecar: DiagramNode = {
  id: 'sidecar',
  label: 'log-shipper',
  sublabel: 'sidecar',
  kind: 'container',
  x: 300,
  y: 260,
  w: 160,
  info: 'Fluent Bit. It follows every `.log` file in the shared directory and sends new lines to the central log store.',
};

const bVolume: DiagramNode = {
  id: 'volume',
  label: 'logs volume',
  sublabel: 'emptyDir',
  kind: 'storage',
  x: 510,
  y: 180,
  w: 150,
  info: 'The shared directory. It belongs to the Pod, not to either container, so it survives a container restart but not the Pod’s deletion.',
};

const bStore: DiagramNode = {
  id: 'store',
  label: 'Log store',
  sublabel: 'central logging',
  kind: 'database',
  x: 710,
  y: 260,
  w: 150,
  info: 'Where logs from every Pod end up, so you can search them after a Pod is gone. Loki and Elasticsearch are common choices.',
};

const podYaml = `apiVersion: v1
kind: Pod
metadata:
  name: notes-api
  namespace: notes
  labels:
    app: notes-api
spec:
  initContainers:
    # 1. Regular init container: runs once, must exit 0
    - name: wait-for-postgres
      image: postgres:17
      command:
        - sh
        - -c
        - until pg_isready -h postgres -p 5432; do sleep 2; done
    # 2. Native sidecar: starts next and keeps running
    - name: log-shipper
      image: fluent/fluent-bit:5.2
      restartPolicy: Always
      args: ["-i", "tail", "-p", "path=/var/log/notes/*.log", "-o", "stdout"]
      volumeMounts:
        - name: logs
          mountPath: /var/log/notes
          readOnly: true
  containers:
    # 3. The app: starts after both of the above
    - name: notes-api
      image: registry.example.com/acme/notes-api:1.4.2
      ports:
        - containerPort: 3000
      env:
        - name: ACCESS_LOG_FILE
          value: /var/log/notes/access.log
      volumeMounts:
        - name: logs
          mountPath: /var/log/notes
  volumes:
    - name: logs
      emptyDir: {}`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Monday morning, and a user in Pune writes in: a note she saved on Friday has vanished. Dev wants to check the access log for her requests. But `notes-api` writes that log to a file inside its own container, and the container restarted twice over the weekend. A restarted container starts again from its image, so the file is gone.\n\nThe usual fix is a small helper program, a **log shipper**. It follows the log file and sends each new line to a central log store, where anyone can search it, long after the container is gone. Simple enough. But think about what the helper needs. It must run on the same machine as the app, read the same file, and start and stop with it. Run the two as unrelated containers, and nothing keeps them together: the scheduler could put them on different nodes.',
    },
    {
      kind: 'text',
      text: 'You’ve already used Kubernetes’ answer without looking closely: the **Pod**. In [kubectl and Your First Pod](lesson:kubectl-and-your-first-pod), Dev’s Pod held one container. A Pod can hold several. Kubernetes always places them on the same node, starts them together and treats them as one unit.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A tiffin carrier',
      text: 'Think of a steel tiffin carrier. Three compartments sit on one frame, held by one clip: dal in one, rice in the next, sabzi on top. Each compartment keeps its own food. But nobody carries the compartments separately. The whole tiffin travels as one piece, with one name tag on the handle, to one desk.',
    },
    {
      kind: 'table',
      caption: 'Each part of the tiffin has a partner in the Pod.',
      columns: ['The tiffin', 'The Pod'],
      rows: [
        ['The whole carrier', 'The Pod'],
        ['One compartment, with its own food', 'One container, with its own image, files and processes'],
        ['Carried as one piece, to one desk', 'All its containers run on the same node'],
        ['One name tag on the handle', 'One IP address for the whole Pod'],
        ['A lost tiffin isn’t found again; a fresh one gets packed', 'A lost Pod isn’t brought back; a controller makes a new one'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Pod', meaning: 'The smallest thing Kubernetes runs: one or more containers that share a network identity and can share storage, always placed together on one node.' },
        { term: 'Init container', meaning: 'A container that runs to completion before the app containers start. Each one must exit with code 0 before the next begins.' },
        { term: 'Sidecar container', meaning: 'A helper container that runs next to the main app for the whole life of the Pod, such as a log shipper or a proxy.' },
        { term: 'Volume', meaning: 'A directory that containers in a Pod can mount. An `emptyDir` volume starts empty and lives exactly as long as the Pod.' },
        { term: 'Pod phase', meaning: 'A one-word summary of where a Pod is in its life: `Pending`, `Running`, `Succeeded`, `Failed` or `Unknown`.' },
      ],
    },
    { kind: 'heading', text: 'What the containers in a Pod share' },
    {
      kind: 'text',
      text: 'Start with the network. With plain Docker, each container gets its own network namespace: its own private view of the network, with its own IP address and its own ports ([Namespaces and cgroups](lesson:docker/namespaces-and-cgroups)).\n\nIn a Pod, all the containers join **one** network namespace. That’s the name tag on the tiffin: one IP address and one set of ports for the whole Pod. The containers reach each other at `localhost`. It also means two containers in one Pod can’t both listen on port 3000, just as two programs on your laptop can’t.',
    },
    {
      kind: 'text',
      text: 'Next, files. Here the tiffin picture runs out, because compartments never share food. Containers in a Pod can share a folder, called a **volume**. The Pod defines it, and each container that wants it mounts it at a path of its choice. In Acme’s Pod, both containers mount a volume called `logs` at `/var/log/notes`. The app writes its log there, and the log shipper reads it from the same place.\n\nEverything else stays in its own compartment. Each container runs its own image, so it has its own root filesystem. Its processes are its own too. And each container can have its own CPU and memory limits ([Resource Requests and Limits](lesson:resource-requests-and-limits)).',
    },
    {
      kind: 'table',
      caption: 'Inside one Pod.',
      columns: ['Resource', 'Shared by all containers?', 'What it means'],
      rows: [
        ['IP address and ports', 'Yes', 'One IP for the Pod. Containers reach each other at `localhost:<port>`.'],
        ['Volumes', 'Yes, if each container mounts them', 'A file one container writes, another can read.'],
        ['Root filesystem', 'No', 'Each container sees the files from its own image.'],
        ['Processes', 'No (by default)', 'A process in one container can’t see processes in another.'],
        ['CPU and memory limits', 'No', 'Set per container.'],
        ['Node', 'Yes', 'All containers of a Pod always run on the same node.'],
      ],
    },
    {
      kind: 'text',
      text: '**Same node, same address, shared folders when you ask for them. Everything else stays in its own compartment.**',
    },
    { kind: 'heading', text: 'A Pod starts up, step by step' },
    {
      kind: 'text',
      text: 'Here’s the manifest for Acme’s Pod. Read it from top to bottom, because that’s roughly the order things start in.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'pod.yaml: one app container, one init container and one sidecar, sharing an emptyDir volume.',
      code: podYaml,
    },
    {
      kind: 'text',
      text: 'Two entries sit under `initContainers`, and one under `containers`. Each has its own job.\n\n`wait-for-postgres` is a regular **init container**. It holds the app back until the database answers. It loops on `pg_isready`, a small tool that ships in the `postgres:17` image, and exits once Postgres accepts connections. The name `postgres` is how the database is reached inside the cluster; [Services](lesson:services) shows how such names work.\n\n`log-shipper` also sits under `initContainers`, but it has `restartPolicy: Always`. That one line turns it into a **sidecar**: it starts before the app and keeps running next to it. It runs Fluent Bit, a common log shipper. Ours just prints the lines it collects; a real one would send them to a log store.\n\n`notes-api` is the app. It starts last and writes its access log into the shared `logs` volume.',
    },
    {
      kind: 'text',
      text: 'The scheduler has already picked `node-2` for this Pod, as you saw in [kubectl and Your First Pod](lesson:kubectl-and-your-first-pod). Now the kubelet on that node takes over.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Starting a Pod with an init container and a sidecar',
        width: 800,
        height: 410,
        nodes: [aKubelet, aRuntime, aInit, aSidecar, aApp, aSandbox, aVolume],
        edges: [
          { id: 'k-r', from: 'kubelet', to: 'runtime' },
          { id: 'r-init', from: 'runtime', to: 'init' },
          { id: 'r-side', from: 'runtime', to: 'sidecar' },
          { id: 'r-app', from: 'runtime', to: 'app' },
          { id: 'side-vol', from: 'sidecar', to: 'volume', dashed: true, hidden: true },
          { id: 'app-vol', from: 'app', to: 'volume', dashed: true, hidden: true },
        ],
        groups: [{ id: 'pod', label: 'Pod notes-api on node-2', x: 205, y: 20, w: 585, h: 375 }],
        steps: [
          {
            title: 'The kubelet sees a Pod for its node',
            caption: 'The kubelet on `node-2` watches the API server for Pods bound to its node. A new one appears: `notes-api`. Nothing runs yet. The kubelet reads the spec to see what it must set up.',
            focus: ['kubelet'],
            nodeState: { kubelet: { tone: 'busy', badge: 'new Pod' } },
            inspect: [
              {
                label: 'Pod spec (trimmed)',
                language: 'yaml',
                content: 'apiVersion: v1\nkind: Pod\nmetadata:\n  name: notes-api\nspec:\n  nodeName: node-2\n  initContainers:\n    - name: wait-for-postgres\n    - name: log-shipper   # restartPolicy: Always\n  containers:\n    - name: notes-api\n  volumes:\n    - name: logs\n      emptyDir: {}',
              },
            ],
          },
          {
            title: 'The kubelet creates the volume',
            caption: 'Volumes come first, so they’re ready before any container needs them. For an `emptyDir` volume, the kubelet simply makes an empty directory on the node’s disk. It belongs to this Pod and will be deleted with it.',
            show: ['volume'],
            focus: ['kubelet', 'volume'],
            nodeState: { volume: { tone: 'ok', badge: 'empty' } },
          },
          {
            title: 'The runtime creates the Pod sandbox',
            caption: 'The kubelet asks containerd, through the CRI, to create a **Pod sandbox**. containerd creates a network namespace and starts a tiny `pause` container whose only job is to hold it. A network plugin gives the sandbox an IP address. Every container will join this sandbox.',
            show: ['sandbox'],
            focus: ['kubelet', 'runtime', 'sandbox'],
            activeEdges: ['k-r'],
            packets: [
              { path: ['kubelet', 'runtime'], label: 'RunPodSandbox' },
              { path: ['runtime', 'kubelet'], label: 'sandbox ready', tone: 'response', delay: 1 },
            ],
            nodeState: { sandbox: { tone: 'ok', badge: '10.244.2.15' } },
            inspect: [
              {
                label: 'What happens (simplified)',
                language: 'text',
                content: 'kubelet -> containerd   (CRI, a gRPC API)\n  RunPodSandbox  name=notes-api  namespace=notes\n\ncontainerd:\n  create a network namespace\n  start the pause container (holds the namespace)\n  network plugin assigns IP 10.244.2.15',
              },
            ],
          },
          {
            title: 'The init container runs first',
            caption: 'Init containers run one at a time, in the order listed. `wait-for-postgres` starts and checks the database every 2 seconds. The database isn’t up yet, so it keeps looping, and the app waits. `kubectl get pod` shows `Init:0/2`: zero of two init containers are done.',
            focus: ['runtime', 'init'],
            activeEdges: ['r-init'],
            packets: [{ path: ['runtime', 'init'], label: 'start' }],
            nodeState: { init: { tone: 'busy', badge: 'looping' } },
            inspect: [
              {
                label: 'Init container logs',
                content: '$ kubectl logs notes-api -c wait-for-postgres -n notes\npostgres:5432 - no response\npostgres:5432 - no response',
              },
              {
                label: 'Pod status',
                content: '$ kubectl get pod notes-api -n notes\nNAME        READY   STATUS     RESTARTS   AGE\nnotes-api   0/2     Init:0/2   0          4s',
              },
            ],
          },
          {
            title: 'The init container exits with code 0',
            caption: 'PostgreSQL starts accepting connections, `pg_isready` succeeds, and the loop ends. The container exits with code 0. Only a successful exit lets the kubelet move on. On a failure, the kubelet would restart this init container and try again.',
            focus: ['init'],
            nodeState: { init: { tone: 'ok', badge: 'exit 0' } },
            inspect: [
              {
                label: 'Init container logs',
                content: '$ kubectl logs notes-api -c wait-for-postgres -n notes\npostgres:5432 - no response\npostgres:5432 - no response\npostgres:5432 - accepting connections',
              },
            ],
          },
          {
            title: 'The sidecar starts and keeps running',
            caption: 'Next in the list is `log-shipper`. Because it has `restartPolicy: Always`, the kubelet doesn’t wait for it to finish. It waits only until the container has **started**, then moves on. The sidecar will run for as long as the Pod does.',
            hide: ['init', 'r-init'],
            focus: ['runtime', 'sidecar'],
            activeEdges: ['r-side'],
            packets: [{ path: ['runtime', 'sidecar'], label: 'start' }],
            nodeState: { sidecar: { tone: 'ok', badge: 'running' } },
          },
          {
            title: 'The app container starts',
            caption: 'Every init container has finished or started, so the kubelet starts the app. `notes-api` begins listening on port 3000 of the sandbox’s IP. The READY column counts the sidecar too, so it shows `2/2`.',
            focus: ['runtime', 'app'],
            activeEdges: ['r-app'],
            packets: [{ path: ['runtime', 'app'], label: 'start' }],
            nodeState: { app: { tone: 'ok', badge: 'running', note: 'listening on :3000' }, sidecar: { tone: 'ok', badge: 'running' } },
            inspect: [
              {
                label: 'Pod status',
                content: '$ kubectl get pod notes-api -n notes\nNAME        READY   STATUS    RESTARTS   AGE\nnotes-api   2/2     Running   0          21s',
              },
            ],
          },
          {
            title: 'Both containers use the same directory',
            caption: 'The app appends a line to `/var/log/notes/access.log`. The sidecar sees the same directory, because both mount the `logs` volume. It reads the new line and ships it. Neither program knows the other exists.',
            show: ['side-vol', 'app-vol'],
            focus: ['app', 'volume', 'sidecar'],
            activeEdges: ['app-vol', 'side-vol'],
            packets: [
              { path: ['app', 'volume'], label: 'append line', tone: 'data' },
              { path: ['volume', 'sidecar'], label: 'read line', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Mounts',
                language: 'text',
                content: 'notes-api    /var/log/notes      read-write\nlog-shipper  /var/log/notes      read-only\nboth point at the Pod’s emptyDir volume "logs"',
              },
              {
                label: 'access.log (new line)',
                language: 'text',
                content: '10.244.1.8 GET /notes 200 12ms',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Sidecars before Kubernetes 1.28',
      text: 'For years, a sidecar was just a second entry under `containers`, and that caused three real headaches. Kubernetes started regular containers in no guaranteed order, so the app could start before its helper was ready. In a Pod meant to finish its work, the never-ending sidecar kept the Pod from ever completing. And at shutdown, the sidecar could stop before the app, so the app’s last log lines might never be shipped.\n\nDeclaring the sidecar as an init container with `restartPolicy: Always` fixes all three. It starts before the app, keeps running, and stops only after the app containers have stopped. The feature arrived as alpha in Kubernetes 1.28, was on by default from 1.29, and has been stable since 1.33.',
    },
    { kind: 'heading', text: 'What survives a crash, and what doesn’t' },
    {
      kind: 'text',
      text: 'The Pod is up. Now let’s put it through a normal request, a crash and a deletion, and see what survives each one.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One IP, one volume, and what a restart keeps',
        width: 800,
        height: 360,
        nodes: [bClient, bKubelet, bApp, bSidecar, bVolume, bStore],
        edges: [
          { id: 'c-app', from: 'client', to: 'app' },
          { id: 'k-app', from: 'kubelet', to: 'app' },
          { id: 'app-vol', from: 'app', to: 'volume' },
          { id: 'vol-side', from: 'volume', to: 'sidecar' },
          { id: 'side-store', from: 'sidecar', to: 'store' },
        ],
        groups: [{ id: 'pod', label: 'Pod notes-api (IP 10.244.2.15)', x: 190, y: 20, w: 420, h: 320 }],
        steps: [
          {
            title: 'A request reaches the Pod’s IP',
            caption: 'Another Pod sends `GET /notes` to `10.244.2.15:3000`. The Pod has one IP, and `notes-api` is the container listening on port 3000, so the request reaches it. If `log-shipper` also tried to listen on 3000, it would fail: the port is already taken.',
            focus: ['client', 'app'],
            activeEdges: ['c-app'],
            packets: [{ path: ['client', 'app'], label: 'GET /notes' }],
            inspect: [
              {
                label: 'The Pod’s network',
                language: 'text',
                content: 'Pod notes-api        IP 10.244.2.15\n\ncontainer      listens on\nnotes-api      0.0.0.0:3000\nlog-shipper    (no port)\n\nfrom another Pod:  10.244.2.15:3000 -> notes-api\ninside the Pod:    localhost:3000   -> notes-api',
              },
            ],
          },
          {
            title: 'The app answers and logs the request',
            caption: '`notes-api` answers `200 OK`. As the response goes out, it appends one line to its access log. The file lives in the shared `logs` volume, not in the container’s own filesystem.',
            focus: ['client', 'app', 'volume'],
            activeEdges: ['c-app', 'app-vol'],
            packets: [
              { path: ['app', 'client'], label: '200 OK', tone: 'response' },
              { path: ['app', 'volume'], label: 'append line', tone: 'data' },
            ],
            inspect: [{ label: '/var/log/notes/access.log', language: 'text', content: '10.244.1.8 GET /notes 200 12ms' }],
          },
          {
            title: 'The sidecar reads the new line',
            caption: 'Fluent Bit follows the file, much like `tail -f`. It notices the new line and reads it from the same directory.',
            focus: ['volume', 'sidecar'],
            activeEdges: ['vol-side'],
            packets: [{ path: ['volume', 'sidecar'], label: 'read line', tone: 'data' }],
          },
          {
            title: 'The sidecar ships it',
            caption: 'The sidecar sends the line to the central log store. The app never had to know where logs go, so you could swap the log store without touching the app’s image.',
            focus: ['sidecar', 'store'],
            activeEdges: ['side-store'],
            packets: [{ path: ['sidecar', 'store'], label: 'ship logs', tone: 'data' }],
            nodeState: { store: { tone: 'ok', badge: '+1 line' } },
          },
          {
            title: 'The app container crashes',
            caption: 'A bug makes `notes-api` exit with code 1. Only that container stopped. The Pod, its IP, the volume and the sidecar are all still there.',
            focus: ['app', 'kubelet'],
            nodeState: { app: { tone: 'error', badge: 'exit 1' }, sidecar: { tone: 'ok', badge: 'running' } },
            inspect: [
              {
                label: 'kubectl describe pod (trimmed)',
                language: 'text',
                content: 'Containers:\n  notes-api:\n    State:          Terminated\n      Reason:       Error\n      Exit Code:    1',
              },
            ],
          },
          {
            title: 'The kubelet restarts only that container',
            caption: 'The Pod’s `restartPolicy` is `Always`, the default, so the kubelet starts the container again on the same node. Same Pod, same IP, same volume. This time the log file still holds every earlier line. RESTARTS goes up by one.',
            focus: ['kubelet', 'app'],
            activeEdges: ['k-app'],
            packets: [{ path: ['kubelet', 'app'], label: 'restart' }],
            nodeState: { app: { tone: 'ok', badge: 'restarts: 1' }, volume: { tone: 'ok', badge: 'file kept' } },
            inspect: [
              {
                label: 'Pod status',
                content: '$ kubectl get pod notes-api -n notes\nNAME        READY   STATUS    RESTARTS     AGE\nnotes-api   2/2     Running   1 (8s ago)   2h',
              },
            ],
          },
          {
            title: 'The Pod is deleted',
            caption: 'Dev runs `kubectl delete pod notes-api -n notes`. The kubelet sends each container a stop signal and gives them up to 30 seconds by default to exit. Then it removes the sandbox and deletes the `emptyDir` volume with everything in it.',
            focus: ['kubelet', 'app', 'sidecar', 'volume'],
            activeEdges: ['k-app'],
            packets: [{ path: ['kubelet', 'app'], label: 'SIGTERM', tone: 'event' }],
            nodeState: {
              app: { tone: 'warn', badge: 'stopping' },
              sidecar: { tone: 'warn', badge: 'stopping' },
              volume: { tone: 'warn', badge: 'deleting' },
            },
            inspect: [{ label: 'Command', content: '$ kubectl delete pod notes-api -n notes' }],
          },
          {
            title: 'Nothing replaces it',
            caption: 'The Pod is gone, and nothing brings it back: a Pod on its own has no owner watching it. Logs that reached the log store are safe. Anything left only in the volume is lost.',
            hide: ['app', 'sidecar', 'volume', 'c-app', 'k-app', 'app-vol', 'vol-side', 'side-store'],
            focus: ['kubelet', 'store'],
            nodeState: { store: { tone: 'ok', badge: 'logs kept' } },
            inspect: [{ label: 'Pods in the namespace', content: '$ kubectl get pods -n notes\nNo resources found in notes namespace.' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Two things stand out. First, **restarting a container isn’t the same as replacing a Pod**. The kubelet restarts a crashed container in place, and the Pod keeps its IP and its volumes. That’s what would have saved Monday’s log file: in a volume, it outlives the container. Second, **a Pod doesn’t heal itself** once it’s deleted, evicted, or lost with its node. Only what was shipped out survives that.',
    },
    { kind: 'heading', text: 'When two containers belong in one Pod' },
    {
      kind: 'text',
      text: 'Most Pods run one container, and the Kubernetes documentation calls that the most common case. Put several containers in one Pod only when they’re tightly coupled: they must share files or `localhost`, and neither makes sense without the other. Like dal and rice in one tiffin, they’re one meal.\n\nNever add containers to a Pod just to get more copies of the app. Copies of an app are separate Pods, managed by a controller. That’s the next lesson.',
    },
    {
      kind: 'table',
      caption: 'Ways to combine containers in one Pod.',
      columns: ['Pattern', 'How you declare it', 'Example'],
      rows: [
        ['Init container', 'Under `initContainers`, no `restartPolicy`', 'Wait for a database, run a setup script, download config before the app starts.'],
        ['Sidecar', 'Under `initContainers` with `restartPolicy: Always`', 'A log shipper, a proxy that handles TLS, a process that keeps files in sync.'],
        ['Several app containers', 'More entries under `containers`', 'Two programs that need each other, with no start order you can rely on.'],
      ],
    },
    {
      kind: 'think',
      question: 'Acme’s app needs PostgreSQL. Why not put `notes-api` and `postgres` in the same Pod? They’d share `localhost`, and the app could connect to `localhost:5432`.',
      answer: 'Because a Pod is a unit of scaling and of failure. Run three copies of the API, and you’d also get three separate databases, each with its own data. Every time an API Pod is replaced, its database would stop and start with it. And both would always be stuck on one node. The app and the database live different lives, so they belong in different Pods. They find each other over the network, by a stable name ([Services](lesson:services)).',
    },
    { kind: 'heading', text: 'Pod phases and container states' },
    {
      kind: 'text',
      text: '`kubectl get pods` shows one word of status per Pod, but there are two layers underneath. Each Pod has a **phase** in its `status`: a short summary of where it is in its life. Each container also has a **state**: `Waiting`, `Running` or `Terminated`. A waiting container shows a reason, such as `ContainerCreating`. A terminated one shows its exit code.',
    },
    {
      kind: 'table',
      caption: 'The five Pod phases.',
      columns: ['Phase', 'Meaning', 'For the notes-api Pod'],
      rows: [
        ['`Pending`', 'Accepted by the cluster, but some container isn’t running yet. Includes waiting to be scheduled and pulling images.', 'Waiting for a node, pulling images, or running init containers.'],
        ['`Running`', 'Bound to a node, all containers created, and at least one is running, starting or restarting.', 'The normal state for a server.'],
        ['`Succeeded`', 'All containers exited with code 0 and won’t be restarted.', 'Expected for one-off tasks, not for an API.'],
        ['`Failed`', 'All containers have stopped, at least one with an error, and none will be restarted.', 'Seen with `restartPolicy: Never` after a crash.'],
        ['`Unknown`', 'The Pod’s state couldn’t be obtained, usually because the node can’t be reached.', 'The node lost its network connection.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'STATUS is not the phase',
      text: 'The STATUS column of `kubectl get pods` often shows more than the phase. `Init:0/2`, `CrashLoopBackOff` and `Terminating` are display values that kubectl builds from container states. A Pod showing `CrashLoopBackOff` is still in the `Running` phase. That status means Kubernetes keeps restarting a crashing container, waiting longer each time ([Probes and Pod Health](lesson:probes-and-pod-health)).',
    },
    {
      kind: 'text',
      text: 'When a container exits, the Pod’s `restartPolicy` decides what happens next. `Always`, the default, restarts it after any exit. `OnFailure` restarts it only after a non-zero exit code. `Never` leaves it stopped. The policy covers app containers and regular init containers. Sidecars ignore it and always restart.',
    },
    { kind: 'heading', text: 'Pods are disposable' },
    {
      kind: 'text',
      text: 'Here’s the part that surprises people. A Pod is scheduled once in its life. It’s bound to one node and never moves. If that node fails, or the Pod is deleted or evicted, that Pod is gone for good. Kubernetes can make a new, near-identical Pod, but it gets a new name or at least a new UID, and often a new node and IP. It’s the lost tiffin again: nobody finds it, a fresh one gets packed.\n\nSo you rarely create Pods yourself, even when you want only one. You describe the Pod in a **template**, and a controller creates and replaces Pods from it. The next lesson, [ReplicaSets and Deployments](lesson:replicasets-and-deployments), adds that controller.\n\n**Containers get restarted. Pods get replaced, and something else has to do the replacing.**',
    },
  ],
  takeaways: [
    'A **Pod** is one or more containers that always travel together: one node, one unit, like the compartments of one tiffin.',
    'Containers in a Pod share one IP address and port space (they reach each other at `localhost`) and can share volumes. Each keeps its own filesystem and processes.',
    '**Init containers** run in order and must exit with code 0 before the app starts. A **sidecar** is an init container with `restartPolicy: Always`: it starts first and runs for the whole life of the Pod.',
    'The kubelet restarts a crashed container inside the same Pod, which keeps its IP and volumes. A deleted or lost Pod is never brought back on its own.',
    'Most Pods run one container. Add more only when they’re tightly coupled, never to get more copies of the app.',
  ],
  explainIt:
    'A Pod is the smallest thing Kubernetes schedules: one or more containers that always land on the same node and share one network namespace, so they share an IP and can talk over localhost. They can also share volumes, which is how a log-shipping sidecar reads files the app writes. Init containers run first, one at a time, and must succeed before the app starts. In current Kubernetes versions, a sidecar is declared as an init container with restartPolicy Always, so it starts before the app and stops after it. Pods are disposable: the kubelet restarts crashed containers, but a deleted Pod or one on a dead node is not recreated unless a controller such as a Deployment owns it.',
  references: [
    {
      title: 'Pods',
      url: 'https://kubernetes.io/docs/concepts/workloads/pods/',
      source: 'Kubernetes documentation',
      note: 'The official overview: shared networking and storage, single- and multi-container Pods, and why Pods are disposable.',
    },
    {
      title: 'Pod Lifecycle',
      url: 'https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/',
      source: 'Kubernetes documentation',
      note: 'Phases, container states, restart policies and back-off, in full detail.',
    },
    {
      title: 'Init Containers',
      url: 'https://kubernetes.io/docs/concepts/workloads/pods/init-containers/',
      source: 'Kubernetes documentation',
      note: 'Ordering rules, failure handling and a worked example with `Init:0/2` output.',
    },
    {
      title: 'Sidecar Containers',
      url: 'https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/',
      source: 'Kubernetes documentation',
      note: 'How native sidecars start, stop and interact with Jobs and probes.',
    },
  ],
});
