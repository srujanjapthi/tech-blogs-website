import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Diagram 1: virtual machines vs containers on one server              */
/* ------------------------------------------------------------------ */

const hw = (id: string, x: number): DiagramNode => ({
  id,
  label: 'Server hardware',
  sublabel: 'CPU, memory, disk',
  kind: 'server',
  x,
  y: 350,
  w: 330,
  info: 'One physical machine: processors, memory, disks and a network card. Both sides of this picture start with the same hardware.',
});

const hypervisor: DiagramNode = {
  id: 'hyp',
  label: 'Hypervisor',
  sublabel: 'e.g. KVM, ESXi',
  kind: 'generic',
  x: 205,
  y: 270,
  w: 330,
  hidden: true,
  info: 'Software that creates and runs virtual machines. It gives each VM a share of the real CPU, memory and disk, and keeps the VMs apart from each other.',
};

const guestOs = (id: string, name: string, x: number): DiagramNode => ({
  id,
  label: `Guest OS ${name}`,
  sublabel: 'its own kernel',
  kind: 'generic',
  x,
  y: 190,
  w: 150,
  hidden: true,
  info: `A complete operating system inside VM ${name}, with its own kernel, system services and package manager. It boots like a real computer and needs its own memory, disk and security updates.`,
});

const vmApp = (id: string, name: string, x: number): DiagramNode => ({
  id,
  label: `App ${name}`,
  sublabel: '+ libraries',
  kind: 'service',
  x,
  y: 110,
  w: 150,
  hidden: true,
  info: `App ${name} and the libraries it needs, installed inside its own VM. It can only start after the guest OS underneath it has booted.`,
});

const hostOs: DiagramNode = {
  id: 'hos',
  label: 'Host OS kernel',
  sublabel: 'shared by all',
  kind: 'generic',
  x: 595,
  y: 270,
  w: 330,
  hidden: true,
  info: 'One ordinary operating system, usually Linux. Its **kernel** controls the CPU, memory, files and network for every program on the machine. Every container on this server shares it.',
};

const ctApp = (id: string, name: string, x: number): DiagramNode => ({
  id,
  label: `App ${name}`,
  sublabel: 'container',
  kind: 'container',
  x,
  y: 190,
  w: 110,
  hidden: true,
  info: `App ${name} running as a container: an ordinary process that the kernel fences off. It brings its own files and libraries, but no kernel and no operating system to boot.`,
});

/* ------------------------------------------------------------------ */
/* Diagram 2: from image to running container                           */
/* ------------------------------------------------------------------ */

const IMAGE = 'registry.example.com/api:1.4';

const buildBox: DiagramNode = {
  id: 'build',
  label: 'Build machine',
  sublabel: 'laptop or CI',
  kind: 'worker',
  x: 100,
  y: 170,
  w: 150,
  info: 'Where the image is built from the Dockerfile. In a real team this is usually an automated build server, covered in [CI/CD pipelines](lesson:ci-cd-and-environments).',
};

const registryBox: DiagramNode = {
  id: 'registry',
  label: 'Registry',
  sublabel: 'registry.example.com',
  kind: 'storage',
  x: 360,
  y: 170,
  w: 180,
  info: 'A server that stores images, layer by layer. Builders push images to it, and servers pull from it. Docker Hub is the best-known public registry; companies often run private ones.',
};

const engineBox: DiagramNode = {
  id: 'engine',
  label: 'Container engine',
  sublabel: 'Docker on 10.0.1.11',
  kind: 'server',
  x: 650,
  y: 90,
  w: 200,
  info: 'The program on the server that pulls images and asks the kernel to create containers. Docker is the best-known engine; others include containerd and Podman.',
};

const api1: DiagramNode = {
  id: 'c1',
  label: 'api-1',
  sublabel: 'port 8080',
  kind: 'container',
  x: 590,
  y: 230,
  w: 120,
  hidden: true,
  info: 'The first container made from the image. Server port 8080 is forwarded to port 3000 inside it, where the app listens.',
};

const api2: DiagramNode = {
  id: 'c2',
  label: 'api-2',
  sublabel: 'port 8081',
  kind: 'container',
  x: 720,
  y: 300,
  w: 120,
  hidden: true,
  info: 'A second container from the same image. It shares the read-only image layers with api-1 and has its own small writable layer.',
};

const lbBox: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  kind: 'loadbalancer',
  x: 360,
  y: 290,
  w: 150,
  hidden: true,
  info: 'The [load balancer](lesson:load-balancers) from earlier. Each container is just another address and port in its backend pool.',
};

/* ------------------------------------------------------------------ */
/* Diagram 3: Kubernetes turns desired state into running pods          */
/* ------------------------------------------------------------------ */

const youBox: DiagramNode = {
  id: 'you',
  label: 'You',
  sublabel: 'kubectl',
  kind: 'user',
  x: 80,
  y: 215,
  w: 110,
  info: 'An engineer, or an automated pipeline, using `kubectl`, the Kubernetes command-line tool. You describe what you want. You never start containers on machines yourself.',
};

const apiServer: DiagramNode = {
  id: 'api',
  label: 'API server',
  sublabel: 'front door',
  kind: 'gateway',
  x: 330,
  y: 215,
  w: 150,
  info: 'Every request to the cluster goes through the API server: from you, from the controllers, from the scheduler and from each node. It checks requests and stores objects in etcd.',
};

const etcdBox: DiagramNode = {
  id: 'etcd',
  label: 'etcd',
  sublabel: 'cluster state',
  kind: 'database',
  x: 330,
  y: 95,
  w: 150,
  info: 'A small, replicated key-value database that holds the whole cluster’s state: every Deployment, pod and node. It stays correct when one of its machines fails, using a method covered in [Consensus](lesson:consensus-and-leader-election).',
};

const controllers: DiagramNode = {
  id: 'ctrl',
  label: 'Controllers',
  sublabel: 'control loops',
  kind: 'service',
  x: 250,
  y: 340,
  w: 140,
  info: 'Many small control loops. Each watches one kind of object, compares desired state with current state, and acts to close the gap. One of them makes sure each Deployment has the right number of pods.',
};

const scheduler: DiagramNode = {
  id: 'sched',
  label: 'Scheduler',
  sublabel: 'picks a node',
  kind: 'service',
  x: 410,
  y: 340,
  w: 140,
  info: 'Watches for pods that have no node yet, and picks a node for each one. It checks which nodes have enough free CPU and memory for the pod’s requests.',
};

const k8sNode = (id: string, name: string, x: number, y: number, w: number): DiagramNode => ({
  id,
  label: name,
  sublabel: 'kubelet',
  kind: 'server',
  x,
  y,
  w,
  info: `A worker machine, usually a cloud VM. Its agent, the **kubelet**, watches the API server for pods assigned to ${name}, starts their containers through the container engine, and reports back their status.`,
});

/* ------------------------------------------------------------------ */
/* Diagram 4: a node fails and its pod is rescheduled                   */
/* ------------------------------------------------------------------ */

const clientsBox: DiagramNode = {
  id: 'clients',
  label: 'Clients',
  kind: 'user',
  x: 80,
  y: 250,
  w: 120,
  info: 'Other services, or a load balancer at the edge of the cluster, sending requests to the API.',
};

const serviceBox: DiagramNode = {
  id: 'svc',
  label: 'api Service',
  sublabel: 'stable IP + name',
  kind: 'loadbalancer',
  x: 300,
  y: 250,
  w: 160,
  info: 'A Kubernetes **Service**: one stable name and virtual IP address for all the `api` pods. It spreads requests across the pods that are ready, and its list updates as pods come and go.',
};

const controlPlane: DiagramNode = {
  id: 'cp',
  label: 'Control plane',
  sublabel: 'API server + controllers',
  kind: 'service',
  x: 300,
  y: 80,
  w: 210,
  info: 'The API server, etcd, the scheduler and the controllers from the previous diagram, drawn as one box. It receives heartbeats from every node.',
};

/* ------------------------------------------------------------------ */
/* Diagram 5: serverless cold and warm starts                           */
/* ------------------------------------------------------------------ */

const fnClient: DiagramNode = {
  id: 'client',
  label: 'Client',
  kind: 'browser',
  x: 90,
  y: 180,
  w: 120,
  info: 'A browser or app calling an HTTP endpoint that is backed by a function.',
};

const platformBox: DiagramNode = {
  id: 'platform',
  label: 'Platform',
  sublabel: 'routes each call',
  kind: 'gateway',
  x: 330,
  y: 180,
  w: 160,
  info: 'The serverless platform, such as AWS Lambda. It receives each call, finds or creates an environment to run it in, and creates more when traffic grows.',
};

const envBox = (id: string, n: number, y: number): DiagramNode => ({
  id,
  label: `Environment ${n}`,
  sublabel: 'runtime + your code',
  kind: 'function',
  x: 620,
  y,
  w: 190,
  hidden: true,
  info: 'An isolated place where your function runs: the language runtime plus your code. For a standard AWS Lambda function, each one is a small virtual machine, and it handles one request at a time.',
});

const dockerfile = `# Start from a public base image: Debian files + Node.js 22
FROM node:22-slim

WORKDIR /app

# Copy only the dependency list first, so this layer is
# reused from cache when only your code changes
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy your code last: it changes most often
COPY . .

EXPOSE 3000
CMD ["node", "server.js"]`;

const k8sManifest = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3                  # desired state: 3 identical pods
  selector:
    matchLabels:
      app: api
  template:                    # what each pod looks like
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: registry.example.com/api:1.4
          ports:
            - containerPort: 3000
          resources:
            requests:          # the scheduler uses these
              cpu: 250m        # a quarter of a CPU core
              memory: 256Mi
            limits:
              memory: 512Mi    # enforced with cgroups
---
apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector:
    app: api                   # send traffic to pods with this label
  ports:
    - port: 80
      targetPort: 3000`;

const functionCode = `// Runs once, when a new environment starts (init)
const db = await connectToDatabase(process.env.DB_URL);

// Runs on every request
export const handler = async (event) => {
  const id = event.queryStringParameters.id;
  const price = await db.getPrice(id);
  return { statusCode: 200, body: JSON.stringify(price) };
};`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Friday evening, and Arjun is shipping a new version of the shop’s API to its three servers, behind a [load balancer](lesson:load-balancers). It passed every test on his laptop. On server 3 it crashes at once: that server has an older Node.js, installed by hand two years ago. Monday brings a sale, and the team wants a fourth server ready by 10 am. Setting one up takes most of an hour. And on normal days all three servers sit mostly idle, while the cloud bill arrives anyway.\n\nThree problems hide in that evening. Getting **exactly the same app** onto every machine. **Wasted machines**, because most apps use only a small part of one. And **slow setup**, because a new machine takes a long time to prepare and boot. **Containers** fix the packaging. An **orchestrator** such as Kubernetes runs containers across many machines and keeps them running. And **serverless** functions hand even the machines to a platform.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Boxes, ships and the port office',
      text: 'Before shipping containers, every cargo had its own shape: sacks of rice, crates of machine parts, barrels of oil. Loading a ship meant hours of fitting odd pieces together. Then came one standard steel box. You pack it once at the factory and seal it, and every crane, ship and truck handles it the same way, whatever is inside.\n\nA busy port adds one more piece: the planning office. It decides which box goes on which ship, based on the space left on each. If a ship breaks down, the office moves its boxes to another ship and keeps to the schedule. Nobody phones the crane drivers one by one.',
    },
    {
      kind: 'table',
      caption: 'Each part of the port has a partner in computing.',
      columns: ['At the port', 'In computing'],
      rows: [
        ['A standard box, packed and sealed once', 'An **image**: the app with everything it needs'],
        ['That box, loaded on a ship', 'A running **container**'],
        ['A ship', 'A server, called a **node** in a cluster'],
        ['The ship’s engine and crew, shared by every box on board', 'The host’s **kernel**, shared by every container'],
        ['The seal on each box, and its weight limit', 'Namespaces and cgroups, coming up shortly'],
        ['A ship split into sealed holds, each with its own crew', 'A server split into **virtual machines**, each with its own OS'],
        ['The planning office that places boxes and re-books them when a ship fails', 'An **orchestrator** such as Kubernetes'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Process', meaning: 'A running program. The operating system gives it memory and CPU time and tracks it by a number, the process ID (PID).' },
        { term: 'Virtual machine (VM)', meaning: 'A whole computer imitated in software, with its own operating system, running on a real machine.' },
        { term: 'Container', meaning: 'A process that the kernel fences off. It sees its own files, network and process list, and it has limits on CPU and memory.' },
        { term: 'Image', meaning: 'A read-only package of everything an app needs: code, language runtime, libraries and settings. A container is a running copy of an image.' },
        { term: 'Registry', meaning: 'A server that stores images, so any machine can download (**pull**) them.' },
        { term: 'Orchestrator', meaning: 'Software that runs containers across many machines and keeps them running. Kubernetes is the best-known example.' },
      ],
    },
    { kind: 'heading', text: 'The starting point: a process' },
    {
      kind: 'text',
      text: 'A server runs an **operating system** (OS), such as Linux. The core of the OS is the **kernel**. It’s the program that controls the hardware. It decides which process gets the CPU, how much memory each one has, and who may open which file.\n\nWhen you start your app, the kernel creates a **process** for it. Without extra fences, every process on the machine shares one view of the world: the same files, the same installed libraries, the same network ports, and each other.\n\nThat sharing causes trouble. App A needs Node.js 18 and app B needs Node.js 22. Both want port 8080. A bug in one fills the disk or eats all the memory, and the other suffers. So the classic answer was one app per machine, which brings back the idle servers on Arjun’s cloud bill.',
    },
    { kind: 'heading', text: 'Virtual machines and containers' },
    {
      kind: 'text',
      text: 'A **virtual machine** splits one physical server into several imitation computers, like a ship split into sealed holds. Software called a **hypervisor** gives each VM a slice of the real CPU, memory and disk. Each VM runs a complete operating system with its own kernel, so every hold has its own crew, and apps in different VMs are well separated. Most cloud instances, such as an EC2 instance on AWS, are virtual machines.\n\nA **container** takes a lighter route. It’s still an ordinary process on the host, sharing the host’s one kernel. The kernel simply gives it a fenced-off view of the machine. Here are both, side by side on the same hardware.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two ways to share one server',
        width: 800,
        height: 400,
        nodes: [hw('hw1', 205), hypervisor, guestOs('gos1', 'A', 115), guestOs('gos2', 'B', 295), vmApp('app1', 'A', 115), vmApp('app2', 'B', 295), hw('hw2', 595), hostOs, ctApp('c1', 'A', 475), ctApp('c2', 'B', 595), ctApp('c3', 'C', 715)],
        groups: [
          { id: 'vmside', label: 'Virtual machines', x: 20, y: 30, w: 370, h: 362 },
          { id: 'ctside', label: 'Containers', x: 410, y: 30, w: 370, h: 362 },
        ],
        steps: [
          {
            title: 'The same physical server, twice',
            caption: 'Both sides start with identical hardware. On the left we’ll split it into virtual machines. On the right we’ll run containers. Count the layers each one needs.',
            focus: ['hw1', 'hw2'],
          },
          {
            title: 'A hypervisor carves up the machine',
            caption: 'A **hypervisor** creates virtual machines and gives each one a share of the hardware. A **vCPU** is a virtual CPU core. KVM, VMware ESXi and Microsoft Hyper-V are common hypervisors.',
            show: ['hyp'],
            focus: ['hyp', 'hw1'],
            inspect: [
              {
                label: 'Hypervisor allocations',
                content: 'host: 16 CPU cores, 64 GiB memory\n\nvm-a   4 vCPU    8 GiB   disk 40 GiB\nvm-b   4 vCPU    8 GiB   disk 40 GiB\nfree   8 vCPU   48 GiB',
              },
            ],
          },
          {
            title: 'VM A boots its own operating system',
            caption: 'Each VM runs a complete guest OS, with its own kernel, just like a real computer. It boots like one too, which often takes tens of seconds or more. Only then can App A start.',
            show: ['gos1', 'app1'],
            focus: ['gos1', 'app1'],
            nodeState: { gos1: { tone: 'busy', badge: 'booting' } },
            inspect: [
              {
                label: 'Inside VM A',
                content: 'kernel     Linux (its own copy)\nsystem     init, logging, SSH, package manager\nruntime    Node.js 18\napp        App A\n\nThe OS alone uses hundreds of MiB of memory\nbefore App A does any work.',
              },
            ],
          },
          {
            title: 'VM B needs a second full OS',
            caption: 'App B gets its own VM, so the machine now runs two complete operating systems. Isolation is strong: a crash inside VM A can’t touch VM B. The cost is a whole OS per app, and each one needs memory, disk and security updates.',
            show: ['gos2', 'app2'],
            focus: ['gos1', 'gos2', 'app1', 'app2'],
            nodeState: { gos1: { badge: 'full OS' }, gos2: { badge: 'full OS' } },
          },
          {
            title: 'Containers share one host kernel',
            caption: 'On the right, the server runs one ordinary operating system, usually Linux. Every container on this machine will share its single kernel, the way every box shares one ship’s crew. There’s no hypervisor and no guest OS.',
            show: ['hos'],
            focus: ['hos', 'hw2'],
          },
          {
            title: 'A container is a fenced-off process',
            caption: 'Container A is App A’s process inside two kinds of fences. **Namespaces** give it a private view: its own process list, files, network address and hostname. **Cgroups** (control groups) limit how much CPU and memory it may use. They’re the seal and the weight limit on the box.',
            show: ['c1'],
            focus: ['c1', 'hos'],
            nodeState: { c1: { tone: 'ok', badge: 'process' } },
            inspect: [
              {
                label: 'Process list: two views',
                content: 'Inside container A:\n  PID  CMD\n    1  node server.js\n\nOn the host, the same process:\n  PID  CMD\n48211  node server.js',
              },
            ],
          },
          {
            title: 'More containers, no extra OS',
            caption: 'Containers B and C start the same way. None of them boots an OS, so each is up in about the time its program takes to start, often under a second. Each adds only the memory its own program uses.',
            show: ['c2', 'c3'],
            focus: ['c1', 'c2', 'c3', 'hos'],
            nodeState: { c1: { tone: 'ok' }, c2: { tone: 'ok' }, c3: { tone: 'ok' } },
            inspect: [
              {
                label: 'Cgroup limits for container B',
                content: 'cgroup v2 files the kernel enforces:\n\nmemory.max   536870912       (512 MiB)\ncpu.max      100000 100000   (1 CPU)',
              },
            ],
          },
          {
            title: 'Side by side',
            caption: 'Same hardware, different trade-offs. VMs give each app a whole OS and stronger isolation. Containers are lighter and start faster, but they all depend on one shared kernel. Many real systems use both: containers running inside cloud VMs.',
            focus: ['gos1', 'gos2', 'app1', 'app2', 'c1', 'c2', 'c3', 'hyp', 'hos'],
            nodeState: { gos1: { badge: 'full OS' }, gos2: { badge: 'full OS' }, c1: { tone: 'ok' }, c2: { tone: 'ok' }, c3: { tone: 'ok' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Namespaces and cgroups are features of the Linux kernel. That’s why Docker Desktop on a Mac or Windows laptop runs Linux containers inside a small Linux VM. Windows has its own kind of containers too, but most server containers are Linux ones. The Docker course opens up both fences in [Namespaces and cgroups](lesson:docker/namespaces-and-cgroups).\n\n**A VM brings its own kernel. A container borrows the host’s.**',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A shared kernel is a shared risk',
      text: 'Every container on a machine talks to the same kernel. A bug in that kernel, or a container started with too many privileges, can let a process break out and reach the host. That’s acceptable when you trust all the code you run. For code you don’t trust, such as customer code, use a VM or a **microVM**: a very small VM that boots fast. That idea returns in [AI agents and tool execution](lesson:ai-agents-and-tool-execution).',
    },
    { kind: 'heading', text: 'Images, layers and registries' },
    {
      kind: 'text',
      text: 'A container needs files to run: your code, the language runtime and its libraries. They come from an **image**, the sealed box: a read-only package you build once and run anywhere. It holds the files of a small Linux distribution but **no kernel**, since the container uses the host’s.\n\nWith Docker, the most widely used tool, you describe an image in a text file called a **Dockerfile**. Each instruction that changes files, such as `COPY` or `RUN`, adds a **layer**. A layer is a set of file changes: files added, changed or deleted. Once built, a layer never changes.',
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'A short Dockerfile for a Node.js API. In a Dockerfile, comments must sit on their own lines.',
      code: dockerfile,
    },
    {
      kind: 'text',
      text: 'Read it from the top. `FROM` starts from a public base image with Node.js 22 already inside. `WORKDIR` makes `/app` the folder for everything after it. Then come the dependency list, the installed dependencies and your code, in that order. `EXPOSE` notes that the app listens on port 3000, and `CMD` is the default command a container runs when it starts. Here’s what matters once you run many copies.',
    },
    {
      kind: 'list',
      items: [
        '**Layers are shared.** `node:22-slim` is a public base image: the files of Debian, a Linux distribution, plus Node.js. Two images built on it store those base layers once. A server that already has them downloads only the layers that differ.',
        '**Layers are cached.** Rebuild after changing only your code, and every layer before `COPY . .` is reused. That’s why the dependency list is copied before the code.',
        '**A registry stores images.** You **push** an image to a registry, and servers **pull** it. Docker Hub, Amazon ECR and GitHub Container Registry are common examples.',
        '**Tags and digests name images.** A tag like `api:1.4` is a readable label, but it can be moved to a different image later. A **digest** like `sha256:3b7e…` is a hash of the image’s contents, so it always means exactly one build.',
        '**Images follow an open standard**, the OCI image format. An image built with Docker also runs under other engines, such as containerd, which Kubernetes commonly uses.',
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From image to running container',
        width: 800,
        height: 360,
        nodes: [buildBox, registryBox, engineBox, api1, api2, lbBox],
        edges: [
          { id: 'b-r', from: 'build', to: 'registry' },
          { id: 'r-e', from: 'registry', to: 'engine' },
          { id: 'e-c1', from: 'engine', to: 'c1', hidden: true },
          { id: 'e-c2', from: 'engine', to: 'c2', hidden: true },
          { id: 'lb-c1', from: 'lb', to: 'c1', hidden: true },
          { id: 'lb-c2', from: 'lb', to: 'c2', hidden: true },
        ],
        groups: [{ id: 'server', label: 'Server 10.0.1.11', x: 510, y: 30, w: 280, h: 310 }],
        steps: [
          {
            title: 'Build the image',
            caption: 'The build machine runs the Dockerfile and produces an image tagged `1.4`. Each instruction that changed files became one read-only layer.',
            focus: ['build'],
            nodeState: { build: { tone: 'busy', badge: 'building' } },
            inspect: [
              { label: 'Command', content: `$ docker build -t ${IMAGE} .` },
              {
                label: 'Layers in the image',
                content: 'base  node:22-slim layers (Debian files + Node.js)\n+     WORKDIR /app\n+     COPY package.json package-lock.json\n+     RUN npm ci --omit=dev    (dependencies)\n+     COPY . .                 (your code)',
              },
            ],
          },
          {
            title: 'Push it to the registry',
            caption: 'The build machine uploads the image. Layers the registry already has, like the shared base, are skipped. The registry records the tag and a **digest**: a SHA-256 hash that identifies this exact image.',
            focus: ['build', 'registry'],
            activeEdges: ['b-r'],
            packets: [{ path: ['build', 'registry'], label: 'push 1.4', tone: 'data' }],
            inspect: [
              {
                label: 'docker push output',
                content: `$ docker push ${IMAGE}\nThe push refers to repository [registry.example.com/api]\nc41e8a2f9b07: Pushed\n7d2f90a1c3e8: Pushed\n1b9e6c0d4a52: Pushed\n5f3a8e2c7d19: Layer already exists\n1.4: digest: sha256:3b7e1f…9c2a size: 1786`,
              },
            ],
          },
          {
            title: 'The server is asked to run it',
            caption: 'On the server, `docker run` asks the engine for a container from this image. The engine looks on its local disk first. This server has never run the image, so it has to download it.',
            focus: ['engine'],
            nodeState: { engine: { tone: 'warn', badge: 'not on disk' } },
            inspect: [
              {
                label: 'Command and first output',
                content: `$ docker run -d --name api-1 -p 8080:3000 \\\n    --memory 512m --cpus 1 \\\n    ${IMAGE}\nUnable to find image '${IMAGE}' locally`,
              },
              {
                label: 'What the flags mean',
                content: '-d               run in the background\n-p 8080:3000     server port 8080 -> container port 3000\n--memory 512m    cgroup memory limit\n--cpus 1         cgroup CPU limit',
              },
            ],
          },
          {
            title: 'Pull the layers',
            caption: 'The engine downloads each layer it is missing and checks it against its hash. On a second server that already had the Node.js base layers, only the small app layers would travel.',
            focus: ['registry', 'engine'],
            activeEdges: ['r-e'],
            packets: [{ path: ['registry', 'engine'], label: 'layers', tone: 'data' }],
            inspect: [
              {
                label: 'Pull output',
                content: `1.4: Pulling from api\n5f3a8e2c7d19: Pull complete\n1b9e6c0d4a52: Pull complete\n7d2f90a1c3e8: Pull complete\nc41e8a2f9b07: Pull complete\nDigest: sha256:3b7e1f…9c2a\nStatus: Downloaded newer image for ${IMAGE}`,
              },
            ],
          },
          {
            title: 'Create the container',
            caption: 'The engine stacks the read-only layers and adds one thin **writable layer** on top for any files the app writes. It asks the kernel for new namespaces and a cgroup with the limits. Nothing is running yet.',
            show: ['c1', 'e-c1'],
            focus: ['engine', 'c1'],
            activeEdges: ['e-c1'],
            nodeState: { c1: { tone: 'warn', badge: 'created' } },
            inspect: [
              {
                label: 'What "create" sets up',
                content: 'files       image layers (read-only)\n            + 1 empty writable layer\nnamespaces  pid, net, mnt, uts, ipc (all private)\ncgroup      memory 512 MiB, 1 CPU\nnetwork     private IP 172.17.0.2\n            server :8080 -> container :3000\ncommand     node server.js   (from CMD)',
              },
            ],
          },
          {
            title: 'Start it',
            caption: 'The engine starts the command from the image, `node server.js`, as a process inside those fences. No OS boots. The container is up in about the time Node.js takes to start.',
            focus: ['engine', 'c1'],
            activeEdges: ['e-c1'],
            nodeState: { c1: { tone: 'ok', badge: 'running' } },
            inspect: [
              {
                label: 'docker ps',
                content: '$ docker ps --format "{{.Names}}  {{.Status}}  {{.Ports}}"\napi-1  Up 2 seconds  0.0.0.0:8080->3000/tcp',
              },
            ],
          },
          {
            title: 'Traffic reaches the container',
            caption: 'Add `10.0.1.11:8080` to the load balancer’s pool. Requests to that port are forwarded into the container, where the app listens on port 3000. The app can’t tell it’s in a container.',
            show: ['lb', 'lb-c1'],
            focus: ['lb', 'c1'],
            activeEdges: ['lb-c1'],
            nodeState: { c1: { tone: 'busy', badge: 'serving' } },
            packets: [
              { path: ['lb', 'c1'], label: 'GET /products' },
              { path: ['c1', 'lb'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Request path',
                content: 'load balancer -> 10.0.1.11:8080    (the server)\nserver :8080  -> 172.17.0.2:3000   (the container)\n\nGET /products HTTP/1.1\nHost: shop.example.com',
              },
            ],
          },
          {
            title: 'A second copy starts without a download',
            caption: 'Running another copy needs no pull: the layers are already on disk, and both containers share them read-only. The new one gets only its own writable layer, and it’s up in about a second.',
            show: ['c2', 'e-c2'],
            focus: ['engine', 'c1', 'c2'],
            activeEdges: ['e-c2'],
            nodeState: { c1: { tone: 'ok', badge: 'running' }, c2: { tone: 'ok', badge: 'running' } },
            inspect: [
              {
                label: 'Commands',
                content: `$ docker run -d --name api-2 -p 8081:3000 \\\n    --memory 512m --cpus 1 ${IMAGE}\n$ docker ps --format "{{.Names}}  {{.Status}}"\napi-2  Up 1 second\napi-1  Up 3 minutes`,
              },
            ],
          },
          {
            title: 'Both copies take traffic',
            caption: 'Add `10.0.1.11:8081` to the load balancer’s pool as well, and requests now alternate between the two containers. Same image, same server, twice the copies, and no new machine had to boot. That’s scaling out in seconds.',
            show: ['lb-c2'],
            focus: ['lb', 'c1', 'c2'],
            activeEdges: ['lb-c1', 'lb-c2'],
            loop: true,
            nodeState: { c1: { tone: 'busy', badge: 'serving' }, c2: { tone: 'busy', badge: 'serving' } },
            packets: [
              { path: ['lb', 'c1'], label: 'GET /products' },
              { path: ['lb', 'c2'], label: 'GET /products', delay: 0.5 },
              { path: ['c1', 'lb'], label: '200 OK', tone: 'response', delay: 1 },
              { path: ['c2', 'lb'], label: '200 OK', tone: 'response', delay: 1.5 },
            ],
            inspect: [{ label: 'Load balancer pool', content: 'pool "api"\n  10.0.1.11:8080   api-1\n  10.0.1.11:8081   api-2' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Why containers suit horizontal scaling' },
    {
      kind: 'list',
      items: [
        '**Identical copies.** Every server runs the same image, byte for byte, so "works on my machine" becomes "works on every machine". The image you tested is the image you ship. Arjun’s server 3 would have run the same Node.js as his laptop.',
        '**Fast start.** A new copy starts in seconds, not minutes, so you can scale out quickly when the Monday sale begins.',
        '**Better use of machines.** Several containers share one server, each with its own CPU and memory limits, instead of one app per VM.',
        '**Disposable by design.** The writable layer is deleted with the container. So anything worth keeping must live outside it, in a database or in [object storage](lesson:object-storage), a service built for storing files. That’s the [stateless service](lesson:stateless-services-and-sessions) idea again.',
      ],
    },
    {
      kind: 'text',
      text: '**Pack the box once, and every machine runs exactly what you tested.** The [Docker course](lesson:docker/the-problem-containers-solve) builds, runs and ships images like this one, step by step.',
    },
    {
      kind: 'think',
      question: 'A bug is hurting users, so you open a shell inside one running container and fix a line of code there. Users on that copy are happy. What goes wrong next?',
      answer: 'The fix lives only in that container’s writable layer. The other copies still run the old code, so some users still hit the bug. When this container is replaced, for example in the next deploy or after a crash, the fix disappears. The right fix is to change the code, build a new image and roll it out to every copy.',
    },
    { kind: 'heading', text: 'Orchestration: containers across many machines' },
    {
      kind: 'text',
      text: 'One server with two containers is easy to manage by hand. Fifty servers running three hundred containers isn’t. Someone has to answer the questions below all day long, and the answers keep changing as machines fail and traffic moves. At the port, that’s the planning office. In computing, it’s an **orchestrator**: software that answers these questions automatically.',
    },
    {
      kind: 'list',
      items: [
        '**Placement (scheduling).** Which machine has room for this container’s CPU and memory?',
        '**Self-healing.** Restart a container that crashes. Replace containers that were on a machine that died.',
        '**Scaling.** Run more copies when load rises and fewer when it falls. Some setups also add and remove machines.',
        '**Rolling updates.** Replace old versions with new ones a few at a time, so users see no downtime. [Deployment strategies](lesson:deployment-strategies) covers this in depth.',
        '**Service discovery.** Containers come and go with new addresses. Others need one stable name to reach them, as described in [Service discovery](lesson:service-discovery-and-communication).',
        '**Configuration and secrets.** Give each container its settings and passwords without baking them into the image.',
      ],
    },
    { kind: 'heading', text: 'Kubernetes: desired state and control loops' },
    {
      kind: 'text',
      text: '**Kubernetes** (often written K8s) is the best-known orchestrator. Its central idea is **desired state**. You don’t tell it "start a container on machine 7". You write down what you want, such as "three copies of image `api:1.4`", the way the port office works from a booking list. Kubernetes then works continuously to make reality match.\n\nThe parts that do this work are **control loops**. A control loop repeats three steps forever. It looks at the current state, compares it with the desired state, and acts to close the gap. The Kubernetes documentation compares this to a thermostat. You set the temperature you want, and the thermostat turns the heating on or off until the room matches.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Cluster', meaning: 'A set of machines that Kubernetes manages together.' },
        { term: 'Node', meaning: 'One machine in the cluster, usually a VM, that runs your containers.' },
        { term: 'Control plane', meaning: 'The components that store desired state and make decisions: the API server, the etcd database, the scheduler and the controllers.' },
        { term: 'Pod', meaning: 'The smallest unit Kubernetes runs. It’s one or more containers that share a network address and always run together on one node.' },
        { term: 'Deployment', meaning: 'Desired state for a stateless app: which image to run and how many identical pods (**replicas**) to keep.' },
        { term: 'Service', meaning: 'A stable name and virtual IP address in front of a changing set of pods. It spreads traffic across the pods that are ready.' },
      ],
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'A Deployment and a Service. Kubernetes objects are usually written in YAML, a text format for structured data that uses indentation instead of brackets. You apply them with `kubectl apply -f api.yaml`.',
      code: k8sManifest,
    },
    {
      kind: 'text',
      text: 'Two objects share one file, split by `---`. The Deployment asks for `replicas: 3` and describes each pod in `template`: the image, the port, and the CPU and memory it asks for. The label `app: api` ties everything together. The Deployment finds its pods by that label, and so does the Service, which sends its port 80 to port 3000 in each pod.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From desired state to running pods',
        width: 800,
        height: 420,
        nodes: [youBox, apiServer, etcdBox, controllers, scheduler, k8sNode('n1', 'node-1', 660, 100, 170), k8sNode('n2', 'node-2', 660, 215, 170), k8sNode('n3', 'node-3', 660, 330, 170)],
        edges: [
          { id: 'you-api', from: 'you', to: 'api' },
          { id: 'api-etcd', from: 'api', to: 'etcd', both: true },
          { id: 'ctrl-api', from: 'ctrl', to: 'api', both: true },
          { id: 'sched-api', from: 'sched', to: 'api', both: true },
          { id: 'api-n1', from: 'api', to: 'n1', both: true },
          { id: 'api-n2', from: 'api', to: 'n2', both: true },
          { id: 'api-n3', from: 'api', to: 'n3', both: true },
        ],
        groups: [
          { id: 'cpg', label: 'Control plane', x: 165, y: 30, w: 340, h: 375 },
          { id: 'workers', label: 'Worker nodes', x: 560, y: 30, w: 200, h: 375 },
        ],
        steps: [
          {
            title: 'You declare what you want',
            caption: 'You send the Deployment and Service to the **API server**. You’ve said what should exist, not how or where to run it.',
            focus: ['you', 'api'],
            activeEdges: ['you-api'],
            packets: [{ path: ['you', 'api'], label: 'apply api.yaml' }],
            inspect: [{ label: 'Command', content: '$ kubectl apply -f api.yaml\ndeployment.apps/api created\nservice/api created' }],
          },
          {
            title: 'The desired state is stored',
            caption: 'The API server checks the objects and saves them in **etcd**, the cluster’s database. Desired: 3 replicas. Current: 0. Nothing else has happened yet.',
            focus: ['api', 'etcd'],
            activeEdges: ['api-etcd'],
            packets: [{ path: ['api', 'etcd'], label: 'store', tone: 'data' }],
            inspect: [
              {
                label: 'Deployment "api" (simplified)',
                content: 'spec.replicas:         3      <- desired\nimage:                 registry.example.com/api:1.4\nstatus.readyReplicas:  0      <- current',
              },
            ],
          },
          {
            title: 'A controller sees the gap',
            caption: 'A controller watching Deployments notices 0 pods where 3 are wanted. It creates 3 pod objects through the API server. They have no node yet. Simplified: a ReplicaSet object sits in between and owns the pods.',
            focus: ['ctrl', 'api'],
            activeEdges: ['ctrl-api'],
            nodeState: { ctrl: { tone: 'busy', badge: 'want 3, have 0' } },
            packets: [{ path: ['ctrl', 'api'], label: 'create 3 pods' }],
            inspect: [
              {
                label: 'Pods (columns trimmed)',
                content: 'NAME                  STATUS    NODE\napi-6d8f9c7b4-2xkqp   Pending   <none>\napi-6d8f9c7b4-9hm4t   Pending   <none>\napi-6d8f9c7b4-tz7lw   Pending   <none>',
              },
            ],
          },
          {
            title: 'The scheduler picks nodes',
            caption: 'The **scheduler** watches for pods without a node. It keeps only nodes with enough free CPU and memory for each pod’s requests. It prefers spreading copies of one app across nodes, so one failure can’t take them all.',
            focus: ['sched', 'api'],
            activeEdges: ['sched-api'],
            nodeState: { sched: { tone: 'busy', badge: 'placing' } },
            packets: [{ path: ['sched', 'api'], label: 'bind to nodes' }],
            inspect: [
              {
                label: 'Scheduling decision',
                content: 'each pod requests: cpu 250m, memory 256Mi\nnode-1  free: cpu 1.5  mem 3.1Gi   fits\nnode-2  free: cpu 1.2  mem 2.4Gi   fits\nnode-3  free: cpu 2.0  mem 5.0Gi   fits\n\nspread across nodes:\n  2xkqp -> node-1\n  9hm4t -> node-2\n  tz7lw -> node-3',
              },
            ],
          },
          {
            title: 'Each kubelet starts its pod',
            caption: 'The **kubelet** on each node watches the API server for pods assigned to it. Each one pulls the image if needed, creates the container and starts it, just like `docker run` earlier.',
            focus: ['api', 'n1', 'n2', 'n3'],
            activeEdges: ['api-n1', 'api-n2', 'api-n3'],
            nodeState: {
              n1: { tone: 'busy', badge: 'starting', note: 'pod …-2xkqp' },
              n2: { tone: 'busy', badge: 'starting', note: 'pod …-9hm4t' },
              n3: { tone: 'busy', badge: 'starting', note: 'pod …-tz7lw' },
            },
            packets: [
              { path: ['api', 'n1'], label: 'pod 2xkqp', tone: 'data' },
              { path: ['api', 'n2'], label: 'pod 9hm4t', tone: 'data', delay: 0.3 },
              { path: ['api', 'n3'], label: 'pod tz7lw', tone: 'data', delay: 0.6 },
            ],
            inspect: [
              {
                label: 'Pod events on node-1 (shortened)',
                content: 'Scheduled  Assigned default/api-…-2xkqp to node-1\nPulling    Pulling image "registry.example.com/api:1.4"\nPulled     Successfully pulled image\nCreated    Created container api\nStarted    Started container api',
              },
            ],
          },
          {
            title: 'Current state matches desired state',
            caption: 'The kubelets report that the pods are running and ready. Desired and current now match, so the controllers have nothing to do. They keep watching, ready to act the moment something changes.',
            focus: ['api', 'n1', 'n2', 'n3'],
            activeEdges: ['api-n1', 'api-n2', 'api-n3'],
            nodeState: {
              n1: { tone: 'ok', badge: 'running', note: 'pod …-2xkqp' },
              n2: { tone: 'ok', badge: 'running', note: 'pod …-9hm4t' },
              n3: { tone: 'ok', badge: 'running', note: 'pod …-tz7lw' },
            },
            packets: [
              { path: ['n1', 'api'], label: 'ready', tone: 'response' },
              { path: ['n2', 'api'], label: 'ready', tone: 'response', delay: 0.3 },
              { path: ['n3', 'api'], label: 'ready', tone: 'response', delay: 0.6 },
            ],
            inspect: [{ label: 'kubectl get deployment api', content: 'NAME   READY   UP-TO-DATE   AVAILABLE   AGE\napi    3/3     3            3           40s' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice that the components never call each other directly. Each one watches the API server and reacts to what it sees. **You say what should be true, and the loops keep making it true.**\n\nThe same loops handle everyday failures. If your app crashes, the kubelet restarts the container on the same node. You can also give it **health probes**, checks such as `GET /healthz`, much like a load balancer’s health check. If a **liveness probe** keeps failing, the kubelet restarts the container. If a **readiness probe** fails, the pod keeps running but gets no traffic until it passes again.\n\nA whole machine failing is the harder case. That’s the ship breaking down, and the office has to re-book its boxes.',
    },
    { kind: 'heading', text: 'When a node dies' },
    {
      kind: 'diagram',
      diagram: {
        title: 'A node fails and its pod is replaced',
        width: 800,
        height: 420,
        nodes: [clientsBox, serviceBox, controlPlane, k8sNode('n1', 'node-1', 640, 110, 180), k8sNode('n2', 'node-2', 640, 230, 180), k8sNode('n3', 'node-3', 640, 350, 180)],
        edges: [
          { id: 'c-s', from: 'clients', to: 'svc' },
          { id: 's-n1', from: 'svc', to: 'n1' },
          { id: 's-n2', from: 'svc', to: 'n2' },
          { id: 's-n3', from: 'svc', to: 'n3' },
          { id: 'cp-n1', from: 'cp', to: 'n1', dashed: true },
          { id: 'cp-n2', from: 'cp', to: 'n2', dashed: true },
          { id: 'cp-n3', from: 'cp', to: 'n3', dashed: true },
        ],
        steps: [
          {
            title: 'Three pods, one per node',
            caption: 'The Deployment wants 3 replicas, and one runs on each node. The `api` Service spreads requests across all three.',
            focus: ['clients', 'svc', 'n1', 'n2', 'n3'],
            activeEdges: ['c-s', 's-n1', 's-n2', 's-n3'],
            loop: true,
            nodeState: {
              n1: { tone: 'ok', note: 'pod …-2xkqp' },
              n2: { tone: 'ok', note: 'pod …-9hm4t' },
              n3: { tone: 'ok', note: 'pod …-tz7lw' },
            },
            packets: [
              { path: ['clients', 'svc', 'n1'], label: 'request' },
              { path: ['clients', 'svc', 'n2'], label: 'request', delay: 0.4 },
              { path: ['clients', 'svc', 'n3'], label: 'request', delay: 0.8 },
            ],
            inspect: [
              {
                label: 'kubectl get pods -o wide',
                content: '(columns trimmed)\nNAME                  STATUS    NODE\napi-6d8f9c7b4-2xkqp   Running   node-1\napi-6d8f9c7b4-9hm4t   Running   node-2\napi-6d8f9c7b4-tz7lw   Running   node-3',
              },
            ],
          },
          {
            title: 'Nodes send heartbeats',
            caption: 'Each node’s kubelet regularly tells the control plane "I’m alive". It’s the same heartbeat idea as the load balancer pair in an earlier lesson.',
            focus: ['cp', 'n1', 'n2', 'n3'],
            activeEdges: ['cp-n1', 'cp-n2', 'cp-n3'],
            loop: true,
            nodeState: {
              n1: { tone: 'ok', note: 'pod …-2xkqp' },
              n2: { tone: 'ok', note: 'pod …-9hm4t' },
              n3: { tone: 'ok', note: 'pod …-tz7lw' },
            },
            packets: [
              { path: ['n1', 'cp'], label: 'heartbeat', tone: 'event' },
              { path: ['n2', 'cp'], label: 'heartbeat', tone: 'event', delay: 0.4 },
              { path: ['n3', 'cp'], label: 'heartbeat', tone: 'event', delay: 0.8 },
            ],
          },
          {
            title: 'node-2 loses power',
            caption: 'node-2 dies, and its pod dies with it. Nobody tells the control plane. Requests the Service still sends to that pod fail until Kubernetes notices.',
            focus: ['clients', 'svc', 'n2'],
            activeEdges: ['c-s', 's-n2'],
            nodeState: {
              n1: { tone: 'ok', note: 'pod …-2xkqp' },
              n2: { tone: 'error', badge: 'down', note: 'pod …-9hm4t is gone' },
              n3: { tone: 'ok', note: 'pod …-tz7lw' },
              clients: { tone: 'error', note: 'some requests fail' },
            },
            packets: [{ path: ['clients', 'svc', 'n2'], label: 'request', tone: 'error' }],
          },
          {
            title: 'The control plane marks node-2 unreachable',
            caption: 'Heartbeats from node-2 stop. After a grace period, 50 seconds by default in current versions, the control plane marks the node’s status as unknown. It also adds a **taint**: a mark on the node that means "pods should not be here".',
            focus: ['cp', 'n2'],
            activeEdges: ['cp-n2'],
            nodeState: { n2: { tone: 'error', badge: 'NotReady' }, cp: { tone: 'warn', badge: 'no heartbeat' } },
            inspect: [
              {
                label: 'kubectl get nodes',
                content: 'NAME     STATUS     ROLES    AGE\nnode-1   Ready      <none>   41d\nnode-2   NotReady   <none>   41d\nnode-3   Ready      <none>   41d\n\nnode-2 taint:\n  node.kubernetes.io/unreachable:NoExecute',
              },
            ],
          },
          {
            title: 'The Service stops using the lost pod',
            caption: 'Kubernetes also marks the pod on node-2 as not ready, so the Service drops it from its list. Requests now go only to the two healthy pods. They carry all the load, which is why you keep spare capacity, called headroom.',
            hide: ['s-n2'],
            focus: ['clients', 'svc', 'n1', 'n3'],
            activeEdges: ['c-s', 's-n1', 's-n3'],
            loop: true,
            nodeState: {
              n1: { tone: 'busy', badge: '50% of load', note: 'pod …-2xkqp' },
              n2: { tone: 'error', badge: 'NotReady' },
              n3: { tone: 'busy', badge: '50% of load', note: 'pod …-tz7lw' },
            },
            packets: [
              { path: ['clients', 'svc', 'n1'], label: 'request' },
              { path: ['clients', 'svc', 'n3'], label: 'request', delay: 0.5 },
            ],
          },
          {
            title: 'Kubernetes waits before replacing',
            caption: 'By default, Kubernetes waits 5 minutes before evicting pods from an unreachable node. The node might only have lost its network briefly. Every pod gets this waiting time, called a **toleration**, automatically unless you set your own.',
            focus: ['cp', 'n2'],
            nodeState: { n2: { tone: 'error', badge: 'NotReady' }, cp: { tone: 'warn', badge: 'waiting 300 s' } },
            inspect: [
              {
                label: 'Toleration added to every pod',
                content: 'tolerations:\n- key: node.kubernetes.io/unreachable\n  operator: Exists\n  effect: NoExecute\n  tolerationSeconds: 300',
              },
            ],
          },
          {
            title: 'The old pod is evicted and a new one created',
            caption: 'Time’s up. The control plane marks the pod on node-2 for deletion. Its controller now counts 2 pods against a desired 3, so it creates a replacement pod with no node yet. It’s the same control loop as before.',
            focus: ['cp'],
            nodeState: { n2: { tone: 'error', badge: 'NotReady' }, cp: { tone: 'busy', badge: 'want 3, have 2' } },
            inspect: [
              {
                label: 'Pods (columns trimmed)',
                content: 'NAME                  STATUS        NODE\napi-6d8f9c7b4-2xkqp   Running       node-1\napi-6d8f9c7b4-9hm4t   Terminating   node-2\napi-6d8f9c7b4-tz7lw   Running       node-3\napi-6d8f9c7b4-q5wnr   Pending       <none>',
              },
            ],
          },
          {
            title: 'The new pod is placed on a healthy node',
            caption: 'The scheduler picks node-3, which has the most free room. node-3’s kubelet pulls the image if needed and starts the container.',
            focus: ['cp', 'n3'],
            activeEdges: ['cp-n3'],
            nodeState: {
              n2: { tone: 'error', badge: 'NotReady' },
              n3: { tone: 'busy', badge: 'starting', note: 'pods …-tz7lw, …-q5wnr' },
            },
            packets: [{ path: ['cp', 'n3'], label: 'pod q5wnr', tone: 'data' }],
          },
          {
            title: 'Back to three replicas',
            caption: 'The new pod passes its readiness check and the Service adds it. Desired and current match again, and no human had to act. When node-2 is repaired or replaced, it rejoins as empty capacity.',
            focus: ['clients', 'svc', 'n1', 'n3'],
            activeEdges: ['c-s', 's-n1', 's-n3'],
            loop: true,
            nodeState: {
              n1: { tone: 'ok', note: 'pod …-2xkqp' },
              n2: { tone: 'error', badge: 'NotReady' },
              n3: { tone: 'ok', badge: '2 pods', note: 'pods …-tz7lw, …-q5wnr' },
            },
            packets: [
              { path: ['clients', 'svc', 'n1'], label: 'request' },
              { path: ['clients', 'svc', 'n3'], label: 'request', delay: 0.4 },
              { path: ['clients', 'svc', 'n3'], label: 'request', delay: 0.8 },
            ],
            inspect: [{ label: 'kubectl get deployment api', content: 'NAME   READY   UP-TO-DATE   AVAILABLE   AGE\napi    3/3     3            3           41d' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Add it up: about 50 seconds to notice, 5 minutes of waiting, then a normal pod start. So by default, a dead node costs about 6 minutes of reduced capacity before the app is whole again. The Kubernetes course follows this same failure in more detail in [ReplicaSets and Deployments](lesson:kubernetes/replicasets-and-deployments).',
    },
    {
      kind: 'think',
      question: 'Why does Kubernetes wait 5 minutes before replacing pods on an unreachable node, instead of replacing them at once?',
      answer: 'An unreachable node isn’t always a dead node. It may have lost its network for a few seconds, or be under heavy load. Replacing pods instantly would cause churn on every short network blip. Worse, the old pods might still be running, so two copies could briefly do the same work. The cost of waiting is reduced capacity for a few minutes. You cover that by running enough replicas, spread across nodes, and you can shorten the wait per app if needed.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Kubernetes grew out of Google’s Borg',
      text: 'Google described its internal cluster manager in a 2015 paper, [Large-scale cluster management at Google with Borg](https://research.google/pubs/large-scale-cluster-management-at-google-with-borg/). Its abstract says Borg "runs hundreds of thousands of jobs, from many thousands of different applications". It runs them across clusters "each with up to tens of thousands of machines".\n\nIn a [2015 post](https://kubernetes.io/blog/2015/04/borg-predecessor-to-kubernetes/), the Kubernetes team wrote that "Kubernetes traces its lineage directly from Borg". They added that many of its developers "were formerly developers on the Borg project". The post traces pods, Services and labels back to ideas in Borg. According to the [Kubernetes documentation](https://kubernetes.io/docs/concepts/overview/), "Google open sourced the Kubernetes project in 2014."',
    },
    {
      kind: 'text',
      text: 'Kubernetes is powerful, but it has many moving parts. Most teams use a **managed** version from a cloud provider, such as Amazon EKS, Google GKE or Azure AKS. The provider runs the control plane, and the team supplies the worker nodes or lets the provider run those too. Smaller teams often skip Kubernetes entirely and use a simpler platform that runs containers for them. To go deeper, the [Kubernetes course](lesson:kubernetes/why-kubernetes) takes every part of this section apart, one lesson at a time.',
    },
    { kind: 'heading', text: 'Serverless: the platform runs your code on demand' },
    {
      kind: 'text',
      text: 'With **serverless functions**, sometimes called functions as a service, you go one step further. You upload only your code. The platform runs it when a request or event arrives, adds copies automatically as traffic grows, and removes them when traffic stops. You pay for the requests and the compute time used, not for idle machines. AWS Lambda is the best-known example. There are still servers, but you never see or manage them. In port terms, you stop booking ships and simply hand a parcel to a courier.\n\nThe catch is the **cold start**. When no ready copy of your function exists, the platform has to create one first. It downloads your code, starts the language runtime and runs your setup code. Only then can it handle the request.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Cold start, warm start and scaling',
        width: 800,
        height: 340,
        nodes: [fnClient, platformBox, envBox('env1', 1, 100), envBox('env2', 2, 260)],
        edges: [
          { id: 'c-p', from: 'client', to: 'platform' },
          { id: 'p-e1', from: 'platform', to: 'env1', hidden: true },
          { id: 'p-e2', from: 'platform', to: 'env2', hidden: true },
        ],
        steps: [
          {
            title: 'The first request arrives',
            caption: 'Nobody has called this function for a while, so no environment is ready to run it.',
            focus: ['client', 'platform'],
            activeEdges: ['c-p'],
            nodeState: { platform: { badge: '0 environments' } },
            packets: [{ path: ['client', 'platform'], label: 'GET /price?id=42' }],
          },
          {
            title: 'Cold start: create an environment',
            caption: 'The platform creates a fresh environment, downloads the code and starts the Node.js runtime. The client waits the whole time.',
            show: ['env1', 'p-e1'],
            focus: ['platform', 'env1'],
            activeEdges: ['p-e1'],
            nodeState: { env1: { tone: 'warn', badge: 'cold start' }, client: { note: 'waiting…' } },
          },
          {
            title: 'Run the setup code once',
            caption: 'Code outside the handler runs now, once per environment. Opening the database connection here means later requests can reuse it.',
            focus: ['env1'],
            nodeState: { env1: { tone: 'busy', badge: 'init' }, client: { note: 'waiting…' } },
            inspect: [{ label: 'Function code', content: functionCode }],
          },
          {
            title: 'Run the handler and respond',
            caption: 'The handler runs and the response goes back to the client. The log shows an extra **Init Duration**: the time this cold start added.',
            focus: ['client', 'platform', 'env1'],
            activeEdges: ['p-e1', 'c-p'],
            nodeState: { env1: { tone: 'busy', badge: 'handling' } },
            packets: [
              { path: ['platform', 'env1'], label: 'event' },
              { path: ['env1', 'platform', 'client'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Log lines (wrapped)',
                content: 'REPORT RequestId: 8f3c2a…\n  Duration: 18.52 ms\n  Memory Size: 512 MB   Max Memory Used: 74 MB\n  Init Duration: 312.40 ms',
              },
            ],
          },
          {
            title: 'The environment is kept for a while',
            caption: 'After responding, the environment is frozen but kept for some time, in case another request comes. Nothing runs while it’s frozen.',
            focus: ['env1'],
            nodeState: { env1: { badge: 'frozen' } },
          },
          {
            title: 'A warm start is fast',
            caption: 'The next request reuses the same environment. No download, no runtime start, no setup code: only the handler runs. The log has no Init Duration this time.',
            focus: ['client', 'platform', 'env1'],
            activeEdges: ['c-p', 'p-e1'],
            nodeState: { env1: { tone: 'ok', badge: 'warm' } },
            packets: [
              { path: ['client', 'platform', 'env1'], label: 'GET /price?id=7' },
              { path: ['env1', 'platform', 'client'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Log lines (wrapped)', content: 'REPORT RequestId: 1d7e90…\n  Duration: 9.87 ms\n  Memory Size: 512 MB   Max Memory Used: 75 MB' }],
          },
          {
            title: 'Two requests at once: scale out',
            caption: 'Two requests arrive together. By default on AWS Lambda, an environment handles one request at a time. So the platform creates a second environment for the second request, and that one gets a cold start.',
            show: ['env2', 'p-e2'],
            focus: ['client', 'platform', 'env1', 'env2'],
            activeEdges: ['c-p', 'p-e1', 'p-e2'],
            nodeState: { env1: { tone: 'busy', badge: 'warm' }, env2: { tone: 'warn', badge: 'cold start' } },
            packets: [
              { path: ['client', 'platform', 'env1'], label: 'request 1' },
              { path: ['client', 'platform', 'env2'], label: 'request 2', delay: 0.3 },
            ],
          },
          {
            title: 'Both are answered, one later',
            caption: 'Request 1 ran on the warm environment and comes back in milliseconds. Request 2 had to wait for environment 2’s cold start, so it comes back noticeably later. There are now two warm environments ready for the next burst.',
            focus: ['client', 'platform', 'env1', 'env2'],
            activeEdges: ['c-p', 'p-e1', 'p-e2'],
            nodeState: { env1: { tone: 'ok', badge: 'warm' }, env2: { tone: 'ok', badge: 'warm' } },
            packets: [
              { path: ['env1', 'platform', 'client'], label: '200 OK', tone: 'response' },
              { path: ['env2', 'platform', 'client'], label: '200 OK', tone: 'response', delay: 1.5 },
            ],
            inspect: [
              {
                label: 'Log lines (simplified)',
                content: 'request 1   Duration: 10.12 ms\nrequest 2   Duration: 17.80 ms\n            Init Duration: 305.66 ms',
              },
            ],
          },
          {
            title: 'Idle: scale to zero',
            caption: 'When traffic stops, the platform eventually shuts the environments down. You pay nothing while idle, and the first request after a quiet spell gets a cold start again.',
            hide: ['env1', 'env2', 'p-e1', 'p-e2'],
            focus: ['platform'],
            nodeState: { platform: { badge: '0 environments' } },
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'How AWS Lambda isolates functions, and how often cold starts happen',
      text: 'AWS described its microVM technology in a 2020 paper, [Firecracker: Lightweight Virtualization for Serverless Applications](https://www.usenix.org/conference/nsdi20/presentation/agache). It says Firecracker runs in Lambda and Fargate, "where it supports millions of production workloads, and trillions of requests per month". The [Firecracker project site](https://firecracker-microvm.github.io/) lists boot times under 125 ms and less than 5 MiB of memory overhead per VM. So each function gets VM-level isolation at close to container speed.\n\nAWS’s [Lambda documentation](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html) states: "Cold starts typically occur in under 1% of invocations." It also says the duration of a cold start varies "from under 100 ms to over 1 second".',
    },
    { kind: 'heading', text: 'VM, container or serverless?' },
    {
      kind: 'table',
      caption: 'Startup times are rough orders of magnitude. Real numbers depend on the image, the runtime and the platform.',
      columns: ['', 'Virtual machine', 'Container', 'Serverless function'],
      rows: [
        ['You package', 'A full OS plus your app', 'An image: app, runtime and libraries, no kernel', 'Your code and its dependencies'],
        ['Isolation', 'Strong: separate kernels, backed by hardware', 'Weaker: separate views of one shared kernel', 'Chosen by the platform; AWS Lambda uses microVMs'],
        ['Startup', 'Tens of seconds to minutes', 'About as long as your program takes to start, often under a second', 'Warm: milliseconds. Cold: under 100 ms to over 1 s on Lambda'],
        ['Machine use', 'Each VM carries a whole OS', 'Many per machine; each uses only its app’s memory', 'Not your concern'],
        ['You manage', 'OS updates, runtime, app, scaling', 'The image and app; an orchestrator handles placement and restarts', 'The code and its settings'],
        ['Scaling', 'Add VMs, in minutes', 'Add containers in seconds, if machines have room', 'Automatic per request, down to zero'],
        ['You pay for', 'Each VM while it runs', 'The machines the containers run on', 'Requests and compute time used'],
        ['Main downsides', 'Slow to start, more waste', 'Shared kernel; orchestration is complex', 'Cold starts, a time limit per call, no local state between calls'],
        ['Good fit', 'Full OS control, strong isolation, older apps', 'Most web services and background workers', 'Spiky or rare workloads, event handlers, small APIs'],
      ],
    },
  ],
  takeaways: [
    'A **VM** imitates a whole computer with its own OS and kernel. A **container** is an isolated process that shares the host’s kernel, so it’s lighter and starts much faster.',
    'Containers are isolated with Linux **namespaces**, which give a private view of files, network and processes, and **cgroups**, which limit CPU and memory.',
    'An **image** is a read-only stack of layers built from a Dockerfile, stored in a **registry** and pulled to run. The same image runs the same way everywhere.',
    'An **orchestrator** such as Kubernetes places containers on machines, restarts them, scales them, rolls out updates and gives them stable names.',
    'Kubernetes stores **desired state**, and **control loops** keep making the current state match it. That’s how a failed node’s pods get replaced without a human.',
    '**Serverless** functions hand even the machines to a platform: automatic scaling down to zero, at the cost of **cold starts** and less control.',
  ],
  explainIt:
    'We package each service as a container image: the app plus its runtime and libraries, but no kernel. A container is just an isolated process, fenced off with namespaces and limited with cgroups, so it starts in seconds and many fit on one machine. VMs give stronger isolation because each has its own kernel, but they are heavier and slower to boot. To run containers across many machines we use an orchestrator like Kubernetes. We declare desired state, say three replicas of api version 1.4, and control loops keep reality matching it. If a node dies, its pods are rescheduled onto healthy nodes, and a Service gives clients one stable address. For spiky, low-traffic work, serverless functions avoid managing machines, at the cost of cold starts.',
  references: [
    {
      title: 'What is a container?',
      url: 'https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/',
      source: 'Docker documentation',
      note: 'A beginner-friendly explanation of containers and how they differ from VMs, from the tool most people start with.',
    },
    {
      title: 'Controllers',
      url: 'https://kubernetes.io/docs/concepts/architecture/controller/',
      source: 'Kubernetes documentation',
      note: 'The control-loop idea behind Kubernetes, with the thermostat example and desired versus current state.',
    },
    {
      title: 'Large-scale cluster management at Google with Borg',
      url: 'https://research.google/pubs/large-scale-cluster-management-at-google-with-borg/',
      source: 'Google Research (EuroSys 2015)',
      note: 'The paper describing the system Kubernetes grew out of. Advanced.',
    },
    {
      title: 'Firecracker: Lightweight Virtualization for Serverless Applications',
      url: 'https://www.usenix.org/conference/nsdi20/presentation/agache',
      source: 'USENIX NSDI 2020 (Amazon Web Services)',
      note: 'How AWS gets VM-level isolation with container-like speed for Lambda. Advanced.',
    },
    {
      title: 'Understanding the Lambda execution environment lifecycle',
      url: 'https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html',
      source: 'AWS Lambda documentation',
      note: 'The init, invoke and shutdown phases, and what causes cold starts.',
    },
  ],
});
