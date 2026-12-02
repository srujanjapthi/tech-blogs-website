import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram A: notes-api run by hand on three machines ---------- */

const IMAGE_OLD = 'registry.example.com/acme/notes-api:1.4.1';

const hDev: DiagramNode = {
  id: 'dev',
  label: 'Dev',
  sublabel: 'SSH from a laptop',
  kind: 'user',
  x: 330,
  y: 80,
  w: 160,
  info: 'Dev, Acme’s platform engineer. With no orchestrator, Dev logs in to each machine over SSH (a remote terminal) and types `docker` commands there by hand.',
};

const hVm = (id: string, name: string, ip: string, y: number, hidden: boolean): DiagramNode => ({
  id,
  label: name,
  sublabel: ip,
  kind: 'server',
  x: 640,
  y,
  w: 170,
  hidden,
  info: `A Linux virtual machine at ${ip} with Docker installed. It runs whatever containers Dev starts on it. Nothing else knows or cares what’s there.`,
});

const hUsers: DiagramNode = {
  id: 'users',
  label: 'Users',
  sublabel: 'browsers',
  kind: 'browser',
  x: 90,
  y: 330,
  w: 120,
  hidden: true,
  info: 'People using the notes app in their browsers. Their requests reach the load balancer first.',
};

const hLb: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  sublabel: 'nginx',
  kind: 'loadbalancer',
  x: 330,
  y: 330,
  w: 160,
  hidden: true,
  info: 'An nginx server that spreads requests across a fixed list of addresses. Dev typed that list by hand, and has to edit it every time a container moves.',
};

/* ---------- Diagram B: the same jobs, handed to Kubernetes ---------- */

const kDev: DiagramNode = {
  id: 'dev',
  label: 'Dev',
  sublabel: 'kubectl',
  kind: 'user',
  x: 90,
  y: 80,
  w: 140,
  info: 'Dev now writes down what should run and sends it to the cluster with `kubectl`, the Kubernetes command-line tool. No more logging in to machines.',
};

const kCp: DiagramNode = {
  id: 'cp',
  label: 'Control plane',
  sublabel: 'stores desired state',
  kind: 'service',
  x: 340,
  y: 80,
  w: 180,
  info: 'The head office of the cluster. It stores what you asked for and makes the decisions: where each copy runs, and when to replace one. The next lesson opens this box.',
};

const kUsers: DiagramNode = {
  id: 'users',
  label: 'Users',
  sublabel: 'browsers',
  kind: 'browser',
  x: 90,
  y: 330,
  w: 120,
  info: 'The same users as before. They never notice which machine serves them.',
};

const kSvc: DiagramNode = {
  id: 'svc',
  label: 'Stable address',
  sublabel: 'one name for all copies',
  kind: 'loadbalancer',
  x: 340,
  y: 330,
  w: 195,
  info: 'One name and address for every copy of notes-api. Kubernetes keeps the list of copies behind it up to date on its own. This object is called a **Service**, covered in [Services](lesson:services).',
};

const kNode = (id: string, name: string, y: number): DiagramNode => ({
  id,
  label: name,
  sublabel: 'worker machine',
  kind: 'server',
  x: 640,
  y,
  w: 170,
  info: `A machine in the cluster, called a **node**: one branch kitchen. Kubernetes decides which copies run on ${name}. A small agent on the node starts them and reports back.`,
});

const desiredState = `app:        notes-api
image:      ${IMAGE_OLD}
copies:     3
each needs: 0.25 CPU, 256 MiB memory
listens on: port 3000`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 3 am on a Saturday when Dev’s phone buzzes. Dev is Acme’s platform engineer, and the alert says the API on one of the three servers behind Acme’s notes app has crashed. Dev opens a laptop, logs in to each server in turn, finds the dead process and starts it again by hand. Back to bed at 4:15.\n\nA year ago, nights like this didn’t happen. Dev had packed `notes-api` into a **container image**: a read-only package of the app plus everything it needs to run. A **container** is a running copy of an image, an isolated process on the machine. One `docker run` on one server, and that was it. ([Images and Containers](lesson:docker/images-and-containers) in the Docker course covers both.)\n\nThen the app grew. Now there are three copies of the API on three machines, plus a database and a cache. Every crash, every new version and every dead machine needs a person to log in. Let’s replay Dev’s month and see exactly where doing it by hand breaks.',
    },
    { kind: 'heading', text: 'Running containers by hand' },
    {
      kind: 'text',
      text: '`docker run` is great at one job: running a container on the machine where you type it. It knows nothing about your other machines. Here’s what happens when Dev runs `notes-api` on three machines with plain Docker.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'notes-api on three machines, run by hand',
        width: 800,
        height: 400,
        nodes: [hDev, hVm('vm1', 'vm-1', '10.0.1.11', 80, false), hVm('vm2', 'vm-2', '10.0.1.12', 205, true), hVm('vm3', 'vm-3', '10.0.1.13', 330, true), hUsers, hLb],
        edges: [
          { id: 'dev-vm1', from: 'dev', to: 'vm1', dashed: true },
          { id: 'dev-vm2', from: 'dev', to: 'vm2', dashed: true, hidden: true },
          { id: 'dev-vm3', from: 'dev', to: 'vm3', dashed: true, hidden: true },
          { id: 'dev-lb', from: 'dev', to: 'lb', dashed: true, hidden: true },
          { id: 'u-lb', from: 'users', to: 'lb', hidden: true },
          { id: 'lb-vm1', from: 'lb', to: 'vm1', hidden: true },
          { id: 'lb-vm2', from: 'lb', to: 'vm2', hidden: true },
          { id: 'lb-vm3', from: 'lb', to: 'vm3', hidden: true },
        ],
        steps: [
          {
            title: 'One machine, one container',
            caption: 'Dev logs in to vm-1 and starts the API with `docker run`. Docker pulls the image, starts the container and prints its ID. For one machine, that’s all you need.',
            focus: ['dev', 'vm1'],
            activeEdges: ['dev-vm1'],
            nodeState: { vm1: { tone: 'ok', badge: '1.4.1 running' } },
            packets: [{ path: ['dev', 'vm1'], label: 'docker run' }],
            inspect: [
              {
                label: 'On vm-1',
                content: `$ docker run -d --name notes-api -p 3000:3000 \\\n    ${IMAGE_OLD}\n7c1f0e9b2a4d8c6e5f3a1b0d9e8c7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e`,
              },
            ],
          },
          {
            title: 'Traffic grows: two more machines',
            caption: 'One copy can’t keep up any more, so Dev adds vm-2 and vm-3 and types the same command on each. Nothing records what runs where, so Dev keeps a list in a text file.',
            show: ['vm2', 'vm3', 'dev-vm2', 'dev-vm3'],
            focus: ['dev', 'vm2', 'vm3'],
            activeEdges: ['dev-vm2', 'dev-vm3'],
            nodeState: { vm1: { tone: 'ok', badge: '1.4.1 running' }, vm2: { tone: 'ok', badge: '1.4.1 running' }, vm3: { tone: 'ok', badge: '1.4.1 running' } },
            packets: [
              { path: ['dev', 'vm2'], label: 'docker run' },
              { path: ['dev', 'vm3'], label: 'docker run', delay: 0.4 },
            ],
            inspect: [
              {
                label: 'Dev’s own notes (a text file)',
                language: 'text',
                content: 'notes-api 1.4.1, port 3000\n  vm-1  10.0.1.11\n  vm-2  10.0.1.12\n  vm-3  10.0.1.13',
              },
            ],
          },
          {
            title: 'A load balancer with a fixed list',
            caption: 'Users reach the copies through an nginx load balancer. Its list of addresses is typed into a config file. Whenever a container moves, someone has to edit this file and reload nginx.',
            show: ['users', 'lb', 'u-lb', 'lb-vm1', 'lb-vm2', 'lb-vm3'],
            focus: ['users', 'lb', 'vm1', 'vm2', 'vm3'],
            activeEdges: ['u-lb', 'lb-vm1', 'lb-vm2', 'lb-vm3'],
            loop: true,
            packets: [
              { path: ['users', 'lb', 'vm1'], label: 'GET /notes' },
              { path: ['users', 'lb', 'vm2'], label: 'GET /notes', delay: 0.4 },
              { path: ['users', 'lb', 'vm3'], label: 'GET /notes', delay: 0.8 },
              { path: ['vm1', 'lb', 'users'], label: '200 OK', tone: 'response', delay: 2 },
              { path: ['vm2', 'lb', 'users'], label: '200 OK', tone: 'response', delay: 2.4 },
              { path: ['vm3', 'lb', 'users'], label: '200 OK', tone: 'response', delay: 2.8 },
            ],
            inspect: [
              {
                label: '/etc/nginx/conf.d/notes.conf',
                language: 'nginx',
                content: 'upstream notes_api {\n    server 10.0.1.11:3000;\n    server 10.0.1.12:3000;\n    server 10.0.1.13:3000;\n}',
              },
            ],
          },
          {
            title: '03:00: the process on vm-2 crashes',
            caption: 'A bug makes `notes-api` exit with an error. The container stops, and plain `docker run` doesn’t restart it. nginx’s connections to vm-2 are refused, so it retries those requests on the other two copies. vm-2 stays dead until someone notices.',
            focus: ['users', 'lb', 'vm1', 'vm2'],
            activeEdges: ['u-lb', 'lb-vm2', 'lb-vm1'],
            nodeState: { vm2: { tone: 'error', badge: 'exited (1)' }, lb: { tone: 'warn', badge: 'retrying' } },
            packets: [
              { path: ['users', 'lb', 'vm2'], label: 'refused', tone: 'error' },
              { path: ['lb', 'vm1'], label: 'retry', delay: 2 },
              { path: ['vm1', 'lb', 'users'], label: '200 OK', tone: 'response', delay: 3 },
            ],
            inspect: [
              {
                label: 'On vm-2',
                content: '$ docker ps -a --format "{{.Names}}  {{.Status}}"\nnotes-api  Exited (1) 4 minutes ago',
              },
            ],
          },
          {
            title: 'A restart policy helps, on that machine only',
            caption: 'Dev starts the container again with `--restart unless-stopped`. Now Docker restarts it whenever it exits, as long as vm-2 and its Docker daemon are up. Crashes are handled, but only on this one machine.',
            focus: ['dev', 'vm2'],
            activeEdges: ['dev-vm2'],
            nodeState: { vm2: { tone: 'ok', badge: 'restarted' } },
            packets: [{ path: ['dev', 'vm2'], label: 'docker run' }],
            inspect: [
              {
                label: 'On vm-2',
                content: `$ docker rm notes-api\n$ docker run -d --name notes-api -p 3000:3000 \\\n    --restart unless-stopped \\\n    ${IMAGE_OLD}`,
              },
            ],
          },
          {
            title: 'vm-3 loses power',
            caption: 'The whole machine dies, and its container with it. A restart policy can’t help: it lived on vm-3 too. Nothing moves the container anywhere else, so two copies now carry all the traffic.',
            focus: ['lb', 'vm1', 'vm2', 'vm3'],
            activeEdges: ['lb-vm1', 'lb-vm2', 'lb-vm3'],
            nodeState: { vm1: { tone: 'busy', badge: 'overloaded' }, vm2: { tone: 'busy', badge: 'overloaded' }, vm3: { tone: 'error', badge: 'down' } },
            packets: [
              { path: ['lb', 'vm1'], label: 'request' },
              { path: ['lb', 'vm2'], label: 'request', delay: 0.3 },
              { path: ['lb', 'vm3'], label: 'no answer', tone: 'error', delay: 0.6 },
              { path: ['vm1', 'lb'], label: 'slow 200 OK', tone: 'response', delay: 1.5 },
              { path: ['vm2', 'lb'], label: 'slow 200 OK', tone: 'response', delay: 1.8 },
            ],
          },
          {
            title: 'Dev places a new copy by hand',
            caption: 'Dev’s phone buzzes again. Dev checks which machine has free memory, starts a second container on vm-1 on another port, then edits the nginx list and reloads it. A person made each of those decisions, half asleep.',
            show: ['dev-lb'],
            focus: ['dev', 'vm1', 'lb'],
            activeEdges: ['dev-vm1', 'dev-lb'],
            nodeState: { vm1: { tone: 'ok', badge: '2 copies' }, vm3: { tone: 'error', badge: 'down' } },
            packets: [
              { path: ['dev', 'vm1'], label: 'docker run' },
              { path: ['dev', 'lb'], label: 'edit + reload', delay: 1 },
            ],
            inspect: [
              { label: 'On vm-1', content: `$ docker run -d --name notes-api-2 -p 3001:3000 \\\n    --restart unless-stopped \\\n    ${IMAGE_OLD}` },
              {
                label: 'New upstream list',
                language: 'nginx',
                content: 'upstream notes_api {\n    server 10.0.1.11:3000;\n    server 10.0.1.11:3001;\n    server 10.0.1.12:3000;\n}',
              },
            ],
          },
          {
            title: 'Releasing 1.4.2 means doing it all again',
            caption: 'For each copy, Dev takes it out of the nginx list, then pulls, stops, removes and runs the new version, then puts it back. If 1.4.2 turns out to be broken, rolling back is the same work in reverse.',
            focus: ['dev', 'vm1', 'vm2'],
            activeEdges: ['dev-vm1', 'dev-vm2'],
            nodeState: { vm1: { tone: 'busy', badge: 'updating' }, vm2: { tone: 'ok', badge: '1.4.1 running' }, vm3: { tone: 'error', badge: 'down' } },
            packets: [{ path: ['dev', 'vm1'], label: 'update' }],
            inspect: [
              {
                label: 'For each copy, on each machine',
                content: '$ docker pull registry.example.com/acme/notes-api:1.4.2\n$ docker stop notes-api\n$ docker rm notes-api\n$ docker run -d --name notes-api -p 3000:3000 \\\n    --restart unless-stopped \\\n    registry.example.com/acme/notes-api:1.4.2',
              },
            ],
          },
          {
            title: 'Every manual job has a name',
            caption: 'Look back at what Dev did by hand: picked machines, restarted a crash, replaced a dead machine’s work, kept the address list current and rolled out a new version. An orchestrator does each of these jobs for you.',
            focus: ['dev', 'lb', 'vm1', 'vm2', 'vm3'],
            nodeState: { vm3: { tone: 'error', badge: 'down' } },
            inspect: [
              {
                label: 'The jobs, named',
                language: 'text',
                content: 'choosing a machine        -> placement (scheduling)\nrestarting a crash        -> self-healing\nreplacing a dead machine  -> self-healing\nadding copies             -> scaling\nupdating copy by copy     -> rolling updates\nediting the nginx list    -> service discovery',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Dev’s containers now use `--restart unless-stopped`. Isn’t that already self-healing?',
      answer: 'Only partly. The restart policy lives inside the Docker daemon on one machine. It restarts a crashed container on that same machine, and only while that machine and its daemon are up. It can’t move work off a dead machine, look for free memory elsewhere, or fix the load balancer’s list. Those decisions need a view of every machine at once, and that’s exactly what an orchestrator has.',
    },
    {
      kind: 'text',
      text: '**`docker run` looks after one machine. Nobody looks after all of them, except Dev at 3 am.**',
    },
    { kind: 'heading', text: 'A head office for your machines' },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A restaurant chain and its branch kitchens',
      text: 'Think of a restaurant chain with thirty branches. If the owner had to drive to every kitchen to light the stoves and count the cooks, the chain would stop growing at three branches. So big chains run a head office.\n\nThe head office doesn’t cook. It keeps standing orders, such as "every branch has two cooks on each shift". It decides which branch takes each catering order. When a branch loses power, it sends that branch’s orders somewhere else. The branch kitchens do the cooking and report back. And customers call one phone number, whichever branch ends up serving them.',
    },
    {
      kind: 'text',
      text: 'Software that plays the head office for containers is called an **orchestrator**. You tell it what to run. It decides where, and it keeps things running when parts fail. Kubernetes is the most widely used one. Others include Docker Swarm, HashiCorp Nomad and Amazon ECS. Here’s how the chain maps onto Kubernetes.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Orchestrator', meaning: 'Software that runs containers across many machines and keeps them running, without a person starting each one.' },
        { term: 'Node', meaning: 'One machine in the cluster, usually a virtual machine. Your containers run on nodes. A branch kitchen.' },
        { term: 'Cluster', meaning: 'A group of nodes that Kubernetes manages as one pool of computing power. The whole chain.' },
        { term: 'Control plane', meaning: 'The part of Kubernetes that stores what you asked for and makes the decisions. The head office. The next lesson covers its parts.' },
        { term: 'Desired state', meaning: 'A written description of what should be running, such as "3 copies of notes-api 1.4.2". The standing order. Kubernetes works to make reality match it.' },
      ],
    },
    {
      kind: 'text',
      text: 'Dev no longer types commands on machines. Instead, Dev sends the control plane a description of what should run. Here’s the same month again, with Kubernetes doing the jobs.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same jobs, handed to Kubernetes',
        width: 800,
        height: 400,
        nodes: [kDev, kCp, kUsers, kSvc, kNode('n1', 'node-1', 80), kNode('n2', 'node-2', 205), kNode('n3', 'node-3', 330)],
        edges: [
          { id: 'dev-cp', from: 'dev', to: 'cp' },
          { id: 'cp-n1', from: 'cp', to: 'n1', dashed: true },
          { id: 'cp-n2', from: 'cp', to: 'n2', dashed: true },
          { id: 'cp-n3', from: 'cp', to: 'n3', dashed: true },
          { id: 'u-svc', from: 'users', to: 'svc' },
          { id: 'svc-n1', from: 'svc', to: 'n1' },
          { id: 'svc-n2', from: 'svc', to: 'n2' },
          { id: 'svc-n3', from: 'svc', to: 'n3' },
        ],
        groups: [{ id: 'cluster', label: 'Cluster', x: 235, y: 30, w: 545, h: 350 }],
        steps: [
          {
            title: 'Dev writes down what should run',
            caption: 'Dev sends a **desired state** to the control plane: which image, how many copies, and how much CPU and memory each copy needs. Notice what’s missing: which machine. [kubectl and Your First Pod](lesson:kubectl-and-your-first-pod) shows the real file format.',
            focus: ['dev', 'cp'],
            activeEdges: ['dev-cp'],
            packets: [
              { path: ['dev', 'cp'], label: 'desired state' },
              { path: ['cp', 'dev'], label: 'stored', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Desired state, in plain words', language: 'text', content: desiredState }],
          },
          {
            title: 'Placement: the control plane picks nodes',
            caption: 'The control plane knows how much room each node has. It picks nodes with enough free CPU and memory, and it prefers to spread the copies out, so one dead machine can’t take them all.',
            focus: ['cp', 'n1', 'n2', 'n3'],
            activeEdges: ['cp-n1', 'cp-n2', 'cp-n3'],
            nodeState: { n1: { tone: 'ok', badge: '1 copy' }, n2: { tone: 'ok', badge: '1 copy' }, n3: { tone: 'ok', badge: '1 copy' } },
            packets: [
              { path: ['cp', 'n1'], label: 'run copy', tone: 'data' },
              { path: ['cp', 'n2'], label: 'run copy', tone: 'data', delay: 0.3 },
              { path: ['cp', 'n3'], label: 'run copy', tone: 'data', delay: 0.6 },
            ],
            inspect: [
              {
                label: 'Placement decision (simplified)',
                language: 'text',
                content: 'each copy needs: 0.25 CPU, 256 MiB\n\nnode-1  free: 1.5 CPU  3.1 GiB  -> copy 1\nnode-2  free: 1.2 CPU  2.4 GiB  -> copy 2\nnode-3  free: 2.0 CPU  5.0 GiB  -> copy 3',
              },
            ],
          },
          {
            title: 'One stable address for all copies',
            caption: 'Users send requests to one stable name, like the chain’s single phone number. Kubernetes keeps the list of copies behind it up to date on its own, so nobody edits a config file when a copy moves.',
            focus: ['users', 'svc', 'n1', 'n2', 'n3'],
            activeEdges: ['u-svc', 'svc-n1', 'svc-n2', 'svc-n3'],
            loop: true,
            packets: [
              { path: ['users', 'svc', 'n1'], label: 'GET /notes' },
              { path: ['users', 'svc', 'n2'], label: 'GET /notes', delay: 0.4 },
              { path: ['users', 'svc', 'n3'], label: 'GET /notes', delay: 0.8 },
              { path: ['n1', 'svc', 'users'], label: '200 OK', tone: 'response', delay: 2 },
              { path: ['n2', 'svc', 'users'], label: '200 OK', tone: 'response', delay: 2.4 },
              { path: ['n3', 'svc', 'users'], label: '200 OK', tone: 'response', delay: 2.8 },
            ],
          },
          {
            title: '03:00: the copy on node-2 crashes',
            caption: 'The same bug strikes at 03:00, and the process on node-2 exits with an error, just as it did on vm-2. This time nobody has to notice.',
            focus: ['n2'],
            nodeState: { n2: { tone: 'error', badge: 'exited (1)' } },
          },
          {
            title: 'A crash is restarted within seconds',
            caption: 'An agent on node-2 sees the process exit and starts it again. Nobody’s phone buzzes. The restart count is the only sign it happened.',
            focus: ['n2'],
            nodeState: { n2: { tone: 'warn', badge: 'restarted' } },
            inspect: [
              {
                label: 'kubectl get pods (next morning)',
                content: 'NAME                         READY   STATUS    RESTARTS     AGE\nnotes-api-6c9f8d7b5d-7xk2p   1/1     Running   0            2d\nnotes-api-6c9f8d7b5d-c4w9n   1/1     Running   1 (5h ago)   2d\nnotes-api-6c9f8d7b5d-tq8zr   1/1     Running   0            2d',
              },
            ],
          },
          {
            title: 'node-3 dies: traffic stops going there',
            caption: 'Every node keeps telling the control plane "I’m alive". node-3 goes silent, so the control plane marks it unreachable, and the stable address stops sending requests to its copy.',
            hide: ['svc-n3'],
            focus: ['cp', 'n1', 'n2', 'n3', 'svc'],
            activeEdges: ['cp-n1', 'cp-n2', 'cp-n3'],
            nodeState: { n3: { tone: 'error', badge: 'NotReady' }, cp: { tone: 'warn', badge: 'no heartbeat' } },
            packets: [
              { path: ['n1', 'cp'], label: 'I’m alive', tone: 'event' },
              { path: ['n2', 'cp'], label: 'I’m alive', tone: 'event', delay: 0.3 },
            ],
          },
          {
            title: 'Self-healing: a replacement copy',
            caption: 'The control plane waits a short while in case node-3 comes back. Then it counts 2 copies where 3 are wanted, and starts a replacement on node-1, which has room. [Desired State and Controllers](lesson:desired-state-and-controllers) shows the loop behind this.',
            focus: ['cp', 'n1'],
            activeEdges: ['cp-n1'],
            nodeState: { n1: { tone: 'ok', badge: '2 copies' }, n3: { tone: 'error', badge: 'NotReady' }, cp: { tone: 'busy', badge: 'want 3, have 2' } },
            packets: [{ path: ['cp', 'n1'], label: 'run copy', tone: 'data' }],
          },
          {
            title: 'A new version: change one line',
            caption: 'To release 1.4.2, Dev changes the image in the desired state and sends it again. That one line is the whole deploy.',
            focus: ['dev', 'cp'],
            activeEdges: ['dev-cp'],
            nodeState: { n1: { tone: 'ok', badge: '2 copies' }, n3: { tone: 'error', badge: 'NotReady' } },
            packets: [
              { path: ['dev', 'cp'], label: 'image: 1.4.2' },
              { path: ['cp', 'dev'], label: 'stored', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'The only change Dev makes',
                language: 'text',
                content: '- image: registry.example.com/acme/notes-api:1.4.1\n+ image: registry.example.com/acme/notes-api:1.4.2',
              },
            ],
          },
          {
            title: 'Copies are replaced a few at a time',
            caption: 'Kubernetes starts a 1.4.2 copy, waits until it’s ready, and only then stops a 1.4.1 copy. Then the next one. Users are served the whole time. That’s a **rolling update**.',
            focus: ['cp', 'n1', 'n2'],
            activeEdges: ['cp-n1', 'cp-n2'],
            nodeState: { n1: { tone: 'busy', badge: 'updating' }, n2: { tone: 'ok', badge: '1.4.2' }, n3: { tone: 'error', badge: 'NotReady' } },
            packets: [
              { path: ['cp', 'n2'], label: 'run 1.4.2', tone: 'data' },
              { path: ['cp', 'n1'], label: 'run 1.4.2', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Reality matches the description again',
            caption: 'Three copies of 1.4.2 run on healthy nodes, and Dev never logged in to a machine. When node-3 is repaired, it rejoins the cluster as spare room.',
            focus: ['users', 'svc', 'n1', 'n2'],
            activeEdges: ['u-svc', 'svc-n1', 'svc-n2'],
            loop: true,
            nodeState: { n1: { tone: 'ok', badge: '2 x 1.4.2' }, n2: { tone: 'ok', badge: '1 x 1.4.2' }, n3: { tone: 'error', badge: 'NotReady' } },
            packets: [
              { path: ['users', 'svc', 'n1'], label: 'GET /notes' },
              { path: ['users', 'svc', 'n2'], label: 'GET /notes', delay: 0.5 },
              { path: ['n1', 'svc', 'users'], label: '200 OK', tone: 'response', delay: 2 },
              { path: ['n2', 'svc', 'users'], label: '200 OK', tone: 'response', delay: 2.5 },
            ],
            inspect: [
              {
                label: 'kubectl get deployment notes-api',
                content: 'NAME        READY   UP-TO-DATE   AVAILABLE   AGE\nnotes-api   3/3     3            3           2d',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'The jobs from the first diagram, by hand and with Kubernetes. Each one gets its own lesson later in this course.',
      columns: ['Job', 'By hand with Docker', 'With Kubernetes'],
      rows: [
        ['**Placement**', 'Check each machine for free memory, then pick one', 'Kubernetes picks a node with enough room for each copy'],
        ['**Restarts**', '`--restart` restarts a container on its own machine only', 'The node’s agent restarts crashed containers, and health checks can restart stuck ones'],
        ['**Replacing failed machines**', 'Notice, log in elsewhere, start new containers', 'Copies from a dead node are recreated on healthy nodes'],
        ['**Scaling**', 'Run more `docker run` commands and update the list', 'Change one number, or let an autoscaler change it'],
        ['**Rollouts and rollbacks**', 'Machine by machine, by hand', 'A rolling update with a recorded history you can undo'],
        ['**Service discovery**', 'Edit the load balancer’s address list', 'A stable name and address that follows the copies'],
        ['**Configuration and secrets**', 'Copy files and environment variables to each machine', 'Stored in the cluster and given to each copy at start'],
      ],
    },
    { kind: 'heading', text: 'Describe the result, not the steps' },
    {
      kind: 'text',
      text: 'Put the two diagrams side by side. In the first, Dev gave **instructions**: run this here, stop that there. In the second, Dev wrote down the **result** and let Kubernetes work out the steps. Then Kubernetes kept comparing that description with what was really running, and fixed every difference it found, all day long.\n\nThat idea, a desired state plus loops that keep checking it, is the heart of Kubernetes. [Desired State and Controllers](lesson:desired-state-and-controllers) explains it properly. First, [Cluster Architecture](lesson:cluster-architecture) opens up the head office and the branch kitchens.\n\n**Say what you want, not how to get there. Kubernetes works out the how, and keeps checking.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'In the project’s own words',
      text: 'The [Kubernetes overview](https://kubernetes.io/docs/concepts/overview/) says Kubernetes "is not a mere orchestration system. In fact, it eliminates the need for orchestration." By "orchestration" it means running a fixed workflow: do A, then B, then C. Kubernetes instead runs independent control processes that keep moving the current state toward the desired state.',
    },
    { kind: 'heading', text: 'Where Kubernetes came from' },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'From Google’s Borg to the CNCF',
      text: 'The name comes from Greek and means helmsman or pilot. "K8s" counts the eight letters between the K and the s. The [Kubernetes documentation](https://kubernetes.io/docs/concepts/overview/) states that "Google open sourced the Kubernetes project in 2014".\n\nIn a [2015 post](https://kubernetes.io/blog/2015/04/borg-predecessor-to-kubernetes/), the Kubernetes team wrote that it "traces its lineage directly from Borg", Google’s internal cluster manager. Many of its developers had worked on Borg. Kubernetes was accepted by the Cloud Native Computing Foundation (CNCF), a vendor-neutral home for open source projects, on March 10, 2016. It reached the CNCF’s top "Graduated" level on March 6, 2018 ([CNCF project page](https://www.cncf.io/projects/kubernetes/)).',
    },
    {
      kind: 'text',
      text: 'A new minor version of Kubernetes comes out about three times a year, and the project maintains the three most recent ones. As of late 2026 the newest release is **1.37**, and the examples in this course use it.',
    },
    { kind: 'heading', text: 'Running a cluster: managed or your own' },
    {
      kind: 'text',
      text: 'Running the control plane yourself means keeping its machines patched, backed up and always available. Most teams pay a cloud provider to do that instead. **Amazon EKS**, **Google Kubernetes Engine (GKE)** and **Azure Kubernetes Service (AKS)** are managed services: the provider runs the control plane, and you supply the worker nodes or let the provider run those too.\n\nFor learning, a small cluster on your laptop is enough. Tools such as **kind** and **minikube** set one up, and [kubectl and Your First Pod](lesson:kubectl-and-your-first-pod) uses one.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Kubernetes has a real cost',
      text: 'Kubernetes brings many moving parts, its own vocabulary and upgrades that never stop. A single small app with steady traffic often runs fine on one machine with Docker Compose, or on a simpler managed platform that runs containers for you. Kubernetes pays off when you run many services on many machines and need the jobs in the table above done reliably.',
    },
    {
      kind: 'think',
      question: 'Kubernetes now restarts crashed copies automatically. Does that mean the crash bug in notes-api no longer matters?',
      answer: 'No. Self-healing hides the symptom and buys you time, but the bug is still there. Every crash drops the requests that copy was handling, and a copy that keeps crashing waits longer and longer between restarts. Treat the restart count in `kubectl get pods` as a signal to go and fix the code.',
    },
  ],
  takeaways: [
    '`docker run` manages containers on **one** machine. It doesn’t place, move or replace containers across many machines.',
    'An **orchestrator** is a head office for your machines: it handles placement, restarts, replacing failed machines, scaling, rolling updates, service discovery and configuration.',
    'A Kubernetes **cluster** is a set of **nodes** run by a **control plane**.',
    'You give Kubernetes a **desired state**, not a list of steps. It keeps working to make reality match.',
    'Kubernetes grew out of Google’s Borg, was open sourced in 2014 and is a CNCF Graduated project. Most teams use a managed service such as EKS, GKE or AKS.',
  ],
  explainIt:
    'Running containers by hand works on one machine. With several machines, someone has to choose where each container runs, restart crashes, move work off dead machines, roll out new versions and keep the load balancer’s list current. An orchestrator such as Kubernetes does those jobs for you, a bit like a restaurant chain’s head office running its branch kitchens. You describe the desired state, for example three copies of notes-api 1.4.2, and the control plane keeps making the cluster match it. That’s how a crashed copy gets restarted and a dead node’s work gets moved without anyone being woken up.',
  references: [
    {
      title: 'Overview',
      url: 'https://kubernetes.io/docs/concepts/overview/',
      source: 'Kubernetes documentation',
      note: 'What Kubernetes provides and what it deliberately leaves out, from the project itself. Beginner level.',
    },
    {
      title: 'Borg: The Predecessor to Kubernetes',
      url: 'https://kubernetes.io/blog/2015/04/borg-predecessor-to-kubernetes/',
      source: 'Kubernetes blog (2015)',
      note: 'How ideas from Google’s Borg, such as Pods, Services and labels, shaped Kubernetes.',
    },
    {
      title: 'Large-scale cluster management at Google with Borg',
      url: 'https://research.google/pubs/large-scale-cluster-management-at-google-with-borg/',
      source: 'Google Research (EuroSys 2015)',
      note: 'The paper describing the system Kubernetes grew out of. Advanced.',
    },
    {
      title: 'Kubernetes',
      url: 'https://www.cncf.io/projects/kubernetes/',
      source: 'Cloud Native Computing Foundation',
      note: 'The project’s CNCF page, with its acceptance and graduation dates.',
    },
  ],
});
