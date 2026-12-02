import { defineLesson } from '@/content/types';
import type { DiagramGroup, DiagramNode } from '@/engine/diagram/types';

const IMAGE = 'registry.example.com/acme/notes-api:1.4.2';
const CID_SHORT = '17dc31b9a55d';

/* ---------- Diagram 1: namespaces, one at a time ---------- */

const hostProcs: DiagramNode = {
  id: 'hprocs',
  label: 'Host processes',
  sublabel: 'systemd, sshd, dockerd',
  kind: 'server',
  x: 125,
  y: 110,
  w: 190,
  info: 'Every other process on the server: the init system (systemd, PID 1 on the host), the SSH server, dockerd, other containers. Without a PID namespace, the app could list and signal all of them.',
};

const hostFs: DiagramNode = {
  id: 'hfs',
  label: 'Host filesystem',
  sublabel: '/home, /etc, /var',
  kind: 'storage',
  x: 125,
  y: 230,
  w: 190,
  info: 'The server’s own files: users’ home directories, system configuration, Docker’s data. A mount namespace keeps them out of the container’s view.',
};

const hostNet: DiagramNode = {
  id: 'hnet',
  label: 'Host network',
  sublabel: 'eth0 10.0.1.11',
  kind: 'internet',
  x: 125,
  y: 350,
  w: 190,
  info: 'The server’s real network interface and its ports. A network namespace gives the container a separate set, so both can use port 3000 without a clash.',
};

const nsProc: DiagramNode = {
  id: 'proc',
  label: 'node server.js',
  sublabel: 'notes-api',
  kind: 'container',
  x: 560,
  y: 285,
  w: 170,
  info: 'The notes API process. It is an ordinary Linux process with PID 48211 on the host. Each ring around it is one namespace: one part of the system it sees privately.',
};

/* Nested rings: ring k sits 14 units further out at the sides and 24 at the top. */
const ring = (id: string, label: string, k: number): DiagramGroup => ({
  id,
  label,
  x: 455 - 14 * (k - 1),
  y: 227 - 24 * (k - 1),
  w: 210 + 28 * (k - 1),
  h: 106 + 34 * (k - 1),
  hidden: true,
});

/* ---------- Diagram 2: hitting the memory limit ---------- */

const oProc: DiagramNode = {
  id: 'proc',
  label: 'node server.js',
  sublabel: 'notes-api, PID 1',
  kind: 'container',
  x: 130,
  y: 110,
  w: 170,
  info: 'The notes API, started with `--memory 512m`. Every page of memory it uses is charged to its cgroup.',
};

const oCgroup: DiagramNode = {
  id: 'cg',
  label: 'cgroup',
  sublabel: 'memory.max 512 MiB',
  kind: 'monitor',
  x: 400,
  y: 110,
  w: 170,
  info: 'The container’s cgroup. The kernel adds up the memory used by every process in it and compares the total, `memory.current`, with the limit in `memory.max`.',
};

const oKernel: DiagramNode = {
  id: 'kernel',
  label: 'Kernel',
  sublabel: 'OOM killer',
  kind: 'generic',
  x: 670,
  y: 110,
  w: 170,
  info: 'The Linux kernel’s **out-of-memory (OOM) killer**. When a cgroup reaches its memory limit and nothing more can be freed, it picks a process in that cgroup and kills it with SIGKILL.',
};

const oShim: DiagramNode = {
  id: 'shim',
  label: 'containerd-shim',
  sublabel: 'parent process',
  kind: 'worker',
  x: 130,
  y: 280,
  w: 180,
  info: 'The container’s shim, from [Docker architecture](lesson:docker-architecture). As the parent of PID 1, it collects the exit status when the process dies.',
};

const oContainerd: DiagramNode = {
  id: 'ctrd',
  label: 'containerd',
  kind: 'service',
  x: 400,
  y: 280,
  w: 150,
  info: 'Receives the exit from the shim and publishes it as an event that dockerd is listening for.',
};

const oDockerd: DiagramNode = {
  id: 'dockerd',
  label: 'dockerd',
  kind: 'server',
  x: 670,
  y: 280,
  w: 150,
  info: 'Records the container’s new state: exited, with exit code 137 and `OOMKilled: true`. This is what `docker ps` and `docker inspect` show.',
};

const proofSession = `$ docker run -d --name notes-api -p 8080:3000 \\
    ${IMAGE}
17dc31b9a55d77eef50af98d08857e61ddf6be4a7fd679265cb082770abf6352

# The container's main process has an ordinary PID on the host
$ docker inspect -f '{{.State.Pid}}' notes-api
48211
$ ps -o pid,ppid,user,cmd -p 48211
    PID    PPID USER     CMD
  48211   48190 root     node server.js

# Host PID 1 (systemd) and the app live in different PID namespaces
$ sudo readlink /proc/1/ns/pid /proc/48211/ns/pid
pid:[4026531836]
pid:[4026532305]`;

const tryItSession = `$ docker run --rm alpine ps
PID   USER     TIME  COMMAND
    1 root      0:00 ps

$ docker run --rm --hostname notes-dev alpine hostname
notes-dev

$ docker run --rm alpine cat /proc/self/cgroup
0::/`;

const limitsSession = `$ docker run -d --name notes-api -p 8080:3000 \\
    --memory 512m --cpus 1.5 --pids-limit 200 \\
    ${IMAGE}

# Inside the container, its own cgroup appears at /sys/fs/cgroup
$ docker exec notes-api cat /sys/fs/cgroup/memory.max \\
    /sys/fs/cgroup/cpu.max /sys/fs/cgroup/pids.max
536870912
150000 100000
200

$ docker stats --no-stream notes-api
CONTAINER ID   NAME        CPU %     MEM USAGE / LIMIT   MEM %     NET I/O          BLOCK I/O   PIDS
17dc31b9a55d   notes-api   0.42%     61.3MiB / 512MiB    11.97%    3.21kB / 1.8kB   0B / 0B     11`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Maya runs `ps` inside a tiny `alpine` container. The list has one line: `ps` itself, as PID 1. Then she runs `ps` on the server. More than 300 processes scroll past, and among them is her notes API, `node server.js`, as PID 48211. Inside its own container, that same process is PID 1.\n\nSo which view is the truth? Both. And a harder question follows. Three other containers share this server. What stops a memory leak in the notes API from eating all the RAM and dragging them down with it?\n\nIn [Docker architecture](lesson:docker-architecture), runc set up the namespaces and the cgroup, then left. Here’s the surprise: the Linux kernel has no "container" object at all. It has processes, plus two features that change how a process experiences the machine. **Namespaces** decide what a process can see. **Cgroups** decide how much it can use. Let’s take each one apart.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A hostel room',
      text: 'Every guest in a hostel gets a room with its own door, window and name card. From inside, a guest sees only their room and their view, though the building shares one roof, one water tank and one set of wiring. That’s a namespace: a private view of a shared building.\n\nHot water is shared too, so the warden gives each room a fair share per hour. Use it up and the tap runs cold until the next hour. That’s a cgroup: a fair share of a shared resource.',
    },
    {
      kind: 'table',
      caption: 'The hostel, part by part.',
      columns: ['In the hostel', 'On a Linux host'],
      rows: [
        ['The building, its water tank and wiring', 'The machine and its one kernel, shared by every container'],
        ['A room and its guest', 'A container: a process, or a few'],
        ['The walls, the door and the view from the window', 'Namespaces: what the process can see'],
        ['A fair share of hot water each hour', 'A cgroup limit, such as a share of CPU time in every 100 ms'],
        ['The warden', 'The kernel, which enforces both'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Namespace', meaning: 'A kernel feature that gives the processes inside it their own private copy of one system resource, such as the process list or the network.' },
        { term: 'PID namespace', meaning: 'A separate numbering of processes. The first process inside it is PID 1, and it can’t see processes outside.' },
        { term: 'Mount namespace', meaning: 'A separate list of mounted filesystems, so the container can have its own root directory, `/`.' },
        { term: 'Network namespace', meaning: 'A separate set of network interfaces, IP addresses, routes and ports.' },
        { term: 'Cgroup', meaning: 'A control group: a set of processes the kernel limits and measures together, for example "at most 512 MiB of memory".' },
        { term: 'OOM killer', meaning: 'The kernel code that kills a process when memory runs out. OOM stands for out of memory.' },
      ],
    },
    { kind: 'heading', text: 'A container is a process' },
    {
      kind: 'text',
      text: 'You can check this yourself on any Linux host that runs Docker. Ask Docker for the host PID of the container’s main process, then look it up with `ps`, the standard tool for listing processes.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The container is an ordinary host process. Reading another process’s namespace links needs root.',
      code: proofSession,
    },
    {
      kind: 'text',
      text: '**What just happened.** Docker said the notes API’s main process is PID 48211 on the host. `ps` found it there like any other process, and its parent, PID 48190, is the shim from the last lesson.\n\nThen we read namespace links. Every process has a directory, `/proc/<pid>/ns/`, with one link per namespace, naming its type and an ID number. The same ID means a shared namespace. Host PID 1 and the app show different IDs, so they live in different PID namespaces.\n\n**The kernel doesn’t know about containers. A container is a process with a different view.**',
    },
    { kind: 'heading', text: 'Namespaces: what a process can see' },
    {
      kind: 'text',
      text: 'Back to the hostel. A namespace is a wall, and each kind of wall hides one thing. The Linux manual says a namespace "wraps a global system resource in an abstraction that makes it appear to the processes within the namespace that they have their own isolated instance". So the process gets its own copy of something that’s really shared.\n\nLinux has eight namespace types. A new process can be started in new namespaces, and a running process can join existing ones. runc creates all of a container’s namespaces at once, before the program starts. Below, we add them one at a time, so you can see what each one hides.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building a container, one namespace at a time',
        width: 800,
        height: 420,
        nodes: [hostProcs, hostFs, hostNet, nsProc],
        groups: [
          ring('ns-pid', 'PID namespace', 1),
          ring('ns-mnt', 'Mount namespace', 2),
          ring('ns-uts', 'UTS namespace', 3),
          ring('ns-net', 'Network namespace', 4),
          ring('ns-ipc', 'IPC namespace', 5),
          ring('ns-cg', 'Cgroup namespace', 6),
        ],
        steps: [
          {
            title: 'An ordinary process',
            caption: 'Picture `node server.js` started on the host with no walls at all. It sees every process, the host’s files, the host’s name and the host’s network. Any library or port it needs must not clash with anything else on the machine.',
            focus: ['proc', 'hprocs', 'hfs', 'hnet'],
            inspect: [{ label: 'With no namespaces, it sees', content: 'processes  every process on the host (300+)\nfiles      the host’s /: /home/maya, /etc, /var …\nhostname   web-01\nnetwork    eth0 10.0.1.11, and every host port', language: 'text' }],
          },
          {
            title: 'PID namespace: its own process list',
            caption: 'The first process in a new **PID namespace** gets PID 1. It can see only the processes in its own namespace, so the host’s processes vanish from its view. The host still sees it, under its normal host PID.',
            show: ['ns-pid'],
            focus: ['proc', 'hprocs'],
            nodeState: { hprocs: { badge: 'not visible' }, proc: { tone: 'ok', badge: 'PID 1' } },
            inspect: [
              { label: 'Process list, inside', content: 'PID  CMD\n  1  node server.js', language: 'text' },
              { label: 'Same process, from the host', content: '$ ps -o pid,cmd -p 48211\n    PID CMD\n  48211 node server.js' },
            ],
          },
          {
            title: 'Mount namespace: its own files',
            caption: 'A **mount namespace** gives it its own list of mounted filesystems. Docker mounts the image’s files as its root directory, `/`. The host’s `/home` and `/etc` aren’t visible, unless you mount something in on purpose.',
            show: ['ns-mnt'],
            focus: ['proc', 'hfs'],
            nodeState: { hfs: { badge: 'not visible' }, proc: { tone: 'ok', badge: 'own /' } },
            inspect: [{ label: 'Root directory, inside', content: 'app   bin   boot  dev   etc   home  lib   lib64\nmedia mnt   opt   proc  root  run   sbin  srv\nsys   tmp   usr   var\n\n(Debian files from node:22-slim, plus /app)', language: 'text' }],
          },
          {
            title: 'UTS namespace: its own hostname',
            caption: 'A **UTS namespace** holds the hostname, the name card on the door. Docker sets it to the container’s short ID by default, or to the value of `--hostname`. Changing it inside doesn’t touch the host’s name.',
            show: ['ns-uts'],
            focus: ['proc'],
            nodeState: { proc: { tone: 'ok', badge: CID_SHORT } },
            inspect: [
              { label: 'hostname, inside', content: CID_SHORT, language: 'text' },
              { label: 'hostname, on the host', content: 'web-01', language: 'text' },
            ],
          },
          {
            title: 'Network namespace: its own interfaces',
            caption: 'A **network namespace** brings its own interfaces, addresses, routes and ports. The container gets a loopback interface and one virtual interface, `eth0`, with a private address. Its port 3000 isn’t the host’s port 3000. [Container networking](lesson:container-networking) shows how traffic gets in.',
            show: ['ns-net'],
            focus: ['proc', 'hnet'],
            nodeState: { hnet: { badge: 'separate' }, proc: { tone: 'ok', badge: '172.17.0.2' } },
            inspect: [
              { label: 'Interfaces, inside', content: 'lo     127.0.0.1/8\neth0   172.17.0.2/16', language: 'text' },
              { label: 'Interfaces, on host (trimmed)', content: 'lo       127.0.0.1/8\neth0     10.0.1.11/24\ndocker0  172.17.0.1/16\nveth…    host end of the container’s eth0', language: 'text' },
            ],
          },
          {
            title: 'IPC namespace: its own shared memory',
            caption: 'An **IPC namespace** separates the objects processes use to talk to each other directly: System V shared memory, semaphores and message queues, and POSIX message queues. Two containers can’t reach each other’s shared memory by accident.',
            show: ['ns-ipc'],
            focus: ['proc'],
            nodeState: { proc: { tone: 'ok', badge: 'own IPC' } },
          },
          {
            title: 'Cgroup namespace: its own cgroup root',
            caption: 'A **cgroup namespace** hides where the process sits in the host’s tree of cgroups. Inside, its own cgroup looks like the top of the tree, `/`. Docker creates one by default on hosts with cgroup v2. We get to cgroups themselves below.',
            show: ['ns-cg'],
            focus: ['proc'],
            nodeState: { proc: { tone: 'ok', badge: 'cgroup at /' } },
            inspect: [
              { label: '/proc/self/cgroup, inside', content: '0::/', language: 'text' },
              { label: 'Same process, read on the host', content: `$ cat /proc/48211/cgroup\n0::/system.slice/docker-${CID_SHORT}….scope` },
            ],
          },
          {
            title: 'What is still shared',
            caption: 'Some walls are missing. By default Docker creates no **user namespace**, so root inside the container is root on the host. It creates no **time namespace** either, so clocks are shared. And every container runs on the host’s one kernel. That’s why container isolation is weaker than a virtual machine’s.',
            focus: ['proc', 'hprocs'],
            nodeState: { proc: { tone: 'warn', badge: 'root = root' } },
            inspect: [
              { label: 'id, inside', content: 'uid=0(root) gid=0(root) groups=0(root)', language: 'text' },
              { label: 'Same process, from the host', content: '$ ps -o user,pid,cmd -p 48211\nUSER         PID CMD\nroot       48211 node server.js' },
            ],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'The eight namespace types, as listed in the Linux manual page namespaces(7), and what Docker does with each by default.',
      columns: ['Namespace', 'Isolates', 'Inside a Docker container', 'New one by default?'],
      rows: [
        ['PID', 'Process IDs', 'Own process list; the app is PID 1', 'Yes'],
        ['Mount', 'Mount points', 'The image’s files as `/`', 'Yes'],
        ['UTS', 'Hostname and NIS domain name', 'Hostname is the short container ID', 'Yes'],
        ['Network', 'Network devices, stacks, ports, etc.', 'Own `eth0`, IP address and ports', 'Yes'],
        ['IPC', 'System V IPC, POSIX message queues', 'Own shared memory and message queues', 'Yes'],
        ['Cgroup', 'Cgroup root directory', 'Own cgroup appears as `/`', 'Yes, on cgroup v2 hosts'],
        ['User', 'User and group IDs', 'Root inside is root on the host', 'No: only with `userns-remap` or rootless mode'],
        ['Time', 'Boot and monotonic clocks', 'Same clocks as the host', 'No'],
      ],
    },
    {
      kind: 'text',
      text: 'Some `docker run` flags skip a namespace and share the host’s instead. For example, `--pid=host` lets a debugging container see every host process, and `--network=host` puts the container straight onto the host’s network. Each one knocks down a wall, so use them only when you need to.\n\nYou can watch the walls work with the tiny `alpine` image, which includes the `ps` tool.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Three one-line containers, each removed when it ends. The last command assumes a cgroup v2 host.',
      code: tryItSession,
    },
    {
      kind: 'text',
      text: '**What just happened.** The first container listed exactly one process: `ps` itself, as PID 1. That’s Maya’s one-line list, thanks to the PID namespace. The second printed the name we chose, `notes-dev`, from its own UTS namespace, while the host kept its name. The third read its own cgroup path and got `0::/`: from inside, its cgroup looks like the top of the tree.\n\n**Namespaces don’t give a process anything new. They take things out of its view.**',
    },
    { kind: 'heading', text: 'PID 1 is special' },
    {
      kind: 'text',
      text: 'Inside its PID namespace, your app is PID 1. On a whole machine, that’s the role of an init system such as systemd. The manual page pid_namespaces(7) gives PID 1 three special rules.\n\nFirst, when any process in the namespace loses its parent, PID 1 adopts it. Second, other processes can send PID 1 only the signals it has set up a handler for. A **signal** is a short message from the kernel to a process, such as SIGTERM, "please stop". Even from the host, only SIGKILL and SIGSTOP are forced through. Third, when PID 1 exits, the kernel kills every other process in the namespace with SIGKILL.\n\nSo **a container lives exactly as long as its PID 1.** [The container lifecycle](lesson:container-lifecycle) shows how these rules shape `docker stop`.',
    },
    { kind: 'heading', text: 'Cgroups: how much a process can use' },
    {
      kind: 'text',
      text: 'Walls don’t stop anyone from using all the hot water, and namespaces don’t stop a process from using all the memory or CPU. That’s the job of **cgroups**. The kernel manual describes them as a way to organize processes into groups "whose usage of various types of resources can then be limited and monitored".\n\nModern Linux distributions use **cgroup v2**: a single tree of cgroups, mounted as a filesystem at `/sys/fs/cgroup`. Each cgroup is a directory. Its files are the settings and counters of **controllers**, the kernel parts that each manage one resource, such as `memory`, `cpu`, `pids` and `io`.\n\nDocker gives each container its own cgroup. On hosts where systemd manages cgroups, that’s the directory `/sys/fs/cgroup/system.slice/docker-<container id>.scope`. Docker’s documentation is clear about the default: "By default, a container has no resource constraints." The limits come from `docker run` flags.',
    },
    {
      kind: 'table',
      caption: 'Each flag becomes a value in a cgroup v2 file. "max" means no limit.',
      columns: ['Flag', 'cgroup v2 file', 'Value written', 'What happens at the limit'],
      rows: [
        ['`--memory 512m`', '`memory.max`', '`536870912` (bytes)', 'The kernel frees what it can, then the OOM killer kills a process in the container'],
        ['`--cpus 1.5`', '`cpu.max`', '`150000 100000`', 'The container is **throttled**: it waits for the next 100 ms period. Nothing is killed.'],
        ['`--pids-limit 200`', '`pids.max`', '`200`', 'Creating another process or thread fails'],
        ['(no flag)', 'each file', '`max` (`max 100000` in `cpu.max`)', 'No limit beyond the host itself'],
      ],
    },
    {
      kind: 'text',
      text: '`cpu.max` holds two numbers: a quota and a period, both in microseconds. `150000 100000` means "150 ms of CPU time in every 100 ms window". How can 150 ms fit into 100? The time can be spread over several CPUs at once, so this is one and a half CPUs. Docker’s documentation gives exactly this equivalence for `--cpus="1.5"`. It’s the hostel’s hot-water rule: a share per period, and a wait once it’s used up.\n\nOne detail about memory: if the host has swap space and you don’t set `--memory-swap`, the container may also use as much swap as its `--memory` value.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Set limits, read them back from the cgroup files, and watch usage with `docker stats`.',
      code: limitsSession,
    },
    {
      kind: 'text',
      text: '**What just happened.** Each flag landed in its own cgroup file: `536870912` bytes in `memory.max`, `150000 100000` in `cpu.max` and `200` in `pids.max`. Then `docker stats` read the counters. The app uses 61.3 MiB of its 512 MiB, about 12%, and has 11 processes and threads.\n\n**Namespaces decide what a process sees. Cgroups decide how much it gets.**',
    },
    { kind: 'heading', text: 'When the app hits its memory limit' },
    {
      kind: 'text',
      text: 'CPU limits slow a container down. Memory limits are harsher, because memory can’t be handed out in turns the way CPU time can. When the share runs out, there’s no next period to wait for.\n\nSuppose a bug in the notes API caches every note it reads and never lets go. Let’s watch what the kernel and Docker do.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A memory leak meets --memory 512m',
        width: 800,
        height: 330,
        nodes: [oProc, oCgroup, oKernel, oShim, oContainerd, oDockerd],
        edges: [
          { id: 'p-cg', from: 'proc', to: 'cg', label: 'uses memory' },
          { id: 'cg-k', from: 'cg', to: 'kernel', label: 'limit hit' },
          { id: 'k-p', from: 'kernel', to: 'proc', curve: 150, hidden: true },
          { id: 'p-s', from: 'proc', to: 'shim', label: 'exit status' },
          { id: 's-c', from: 'shim', to: 'ctrd' },
          { id: 'c-d', from: 'ctrd', to: 'dockerd' },
        ],
        steps: [
          {
            title: 'Running within its limit',
            caption: 'The notes API runs with `--memory 512m`. The kernel charges every page of memory the process uses to its cgroup. Right now that’s about 180 MiB.',
            focus: ['proc', 'cg'],
            activeEdges: ['p-cg'],
            nodeState: { proc: { tone: 'ok', badge: 'running' }, cg: { tone: 'ok', badge: '180 / 512 MiB' } },
            inspect: [{ label: 'cgroup files, read inside', content: '$ cat /sys/fs/cgroup/memory.max\n536870912\n$ cat /sys/fs/cgroup/memory.current\n188743680' }],
          },
          {
            title: 'A leak fills the memory',
            caption: 'Every request adds more notes to an in-memory cache that never shrinks. Usage climbs toward the limit. As it gets close, the kernel first tries to free memory it can safely drop, such as cached file data.',
            focus: ['proc', 'cg'],
            activeEdges: ['p-cg'],
            nodeState: { proc: { tone: 'busy', badge: 'allocating' }, cg: { tone: 'warn', badge: '509 / 512 MiB' } },
            packets: [{ path: ['proc', 'cg'], label: 'allocate', tone: 'data' }],
            inspect: [{ label: 'The bug (sketch)', language: 'js', content: 'const cache = new Map();\n// Every note read is kept forever: the Map only grows\ncache.set(note.id, note);' }],
          },
          {
            title: 'The limit is reached',
            caption: 'The app asks for more memory, but usage is at `memory.max` and nothing more can be freed. The kernel documentation says that in this case "the OOM killer is invoked in the cgroup". The `oom` counter goes up.',
            focus: ['cg', 'kernel'],
            activeEdges: ['cg-k'],
            nodeState: { cg: { tone: 'error', badge: 'at limit' } },
            packets: [{ path: ['cg', 'kernel'], label: 'limit hit', tone: 'error' }],
            inspect: [{ label: 'memory.events (trimmed)', content: 'oom 1\noom_kill 0', language: 'text' }],
          },
          {
            title: 'The OOM killer sends SIGKILL',
            caption: 'The OOM killer picks a process in the cgroup, here the only one, and sends it **SIGKILL**. No program can catch or ignore SIGKILL, so there’s no chance to clean up. The kernel logs what it did.',
            show: ['k-p'],
            focus: ['kernel', 'proc'],
            activeEdges: ['k-p'],
            nodeState: { proc: { tone: 'error', badge: 'killed' } },
            packets: [{ path: ['kernel', 'proc'], label: 'SIGKILL', tone: 'error' }],
            inspect: [{ label: 'Kernel log (trimmed)', content: 'Memory cgroup out of memory: Killed process 48211 (node)\n  total-vm:1342968kB, anon-rss:480180kB, file-rss:41960kB', language: 'text' }],
          },
          {
            title: 'PID 1 is gone, so the container stops',
            caption: 'The killed process was PID 1 of its namespace, so the container is over. Its parent, the shim, collects the exit status: killed by signal 9, which is SIGKILL.',
            focus: ['proc', 'shim'],
            activeEdges: ['p-s'],
            nodeState: { proc: { tone: 'error', badge: 'exited' } },
            packets: [{ path: ['proc', 'shim'], label: 'killed: signal 9', tone: 'error' }],
            inspect: [{ label: 'memory.events (trimmed)', content: 'oom 1\noom_kill 1', language: 'text' }],
          },
          {
            title: 'The exit travels up',
            caption: 'The shim reports the exit to containerd, which passes it to dockerd as an event. A process killed by signal N is reported with exit code 128 + N, so SIGKILL (9) becomes **137**.',
            focus: ['shim', 'ctrd', 'dockerd'],
            activeEdges: ['s-c', 'c-d'],
            nodeState: { proc: { tone: 'error', badge: 'exited' } },
            packets: [{ path: ['shim', 'ctrd', 'dockerd'], label: 'exit 137', tone: 'event' }],
            inspect: [{ label: 'Exit event (simplified)', content: `topic:        /tasks/exit\ncontainer_id: ${CID_SHORT}…\npid:          48211\nexit_status:  137`, language: 'text' }],
          },
          {
            title: 'dockerd records an OOM kill',
            caption: 'dockerd marks the container as exited with code 137 and sets `OOMKilled` to true. That flag tells this case apart from other reasons for 137, such as `docker kill`.',
            focus: ['dockerd'],
            nodeState: { dockerd: { tone: 'warn', badge: 'OOMKilled' }, proc: { tone: 'error', badge: 'exited' } },
            inspect: [
              { label: 'docker ps -a', content: '$ docker ps -a --format "table {{.Names}}\\t{{.Status}}"\nNAMES       STATUS\nnotes-api   Exited (137) 4 seconds ago' },
              { label: 'docker inspect', content: "$ docker inspect -f '{{.State.OOMKilled}}' notes-api\ntrue" },
            ],
          },
          {
            title: 'The damage stayed inside',
            caption: 'Only the leaking container died. The host and every other container kept their memory. Without `--memory`, the leak could have filled the whole machine, and the kernel might have killed some unrelated process instead. The next lesson shows how to restart a container automatically.',
            focus: ['proc', 'cg', 'kernel', 'shim', 'ctrd', 'dockerd'],
            nodeState: { proc: { tone: 'error', badge: 'exit 137' }, cg: { tone: 'ok', badge: 'limit held' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Back to Maya’s question from the start. A memory limit in the notes API’s cgroup is what keeps its leak away from the other three containers. Without a limit, nothing does.\n\n**Too much CPU makes a container slow. Too much memory gets it killed.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'The same mechanism in Kubernetes',
      text: 'Kubernetes sets memory and CPU limits for containers with the same cgroup files, through the container runtime on each node. A container that hits its memory limit there is reported as `OOMKilled` with exit code 137 too. See [Resource requests and limits](lesson:kubernetes/resource-requests-and-limits).',
    },
    {
      kind: 'think',
      question: 'Maya runs the notes API with `--cpus 0.5`. Under load it gets slow, but it never crashes and the logs show no errors. What’s going on?',
      answer: 'The container is being throttled. `--cpus 0.5` writes `50000 100000` to `cpu.max`: 50 ms of CPU time in every 100 ms window. Once the app has used its 50 ms, the kernel makes it wait for the next window: the tap runs cold until the hour turns. Requests queue up and slow down. Nothing is killed, because CPU time can always be handed out later. The counters `nr_throttled` and `throttled_usec` in the cgroup’s `cpu.stat` file show how often it happened. The fix is a higher limit or a faster app, not a restart.',
    },
  ],
  takeaways: [
    'A container is an ordinary Linux process. `docker inspect -f \'{{.State.Pid}}\'` gives its PID on the host.',
    '**Namespaces** decide what a process can see. Docker gives each container new PID, mount, UTS, network and IPC namespaces, plus a cgroup namespace on cgroup v2 hosts.',
    'Docker creates **no user namespace** by default, so root inside a container is root on the host. All containers share the host kernel.',
    'The app is **PID 1** in its PID namespace. When PID 1 exits, the kernel kills everything else in the namespace and the container ends.',
    '**Cgroups** decide how much a process can use. `--memory`, `--cpus` and `--pids-limit` become values in files such as `memory.max`, `cpu.max` and `pids.max`.',
    'Too much CPU means throttling. Too much memory means an **OOM kill** with SIGKILL, exit code **137** and `OOMKilled: true`.',
  ],
  explainIt:
    'A container is just a Linux process with two kinds of fences. Namespaces control what it can see: its own process list where it’s PID 1, its own root filesystem, hostname, network interfaces, IPC objects and cgroup view. Cgroups control how much it can use. Flags like --memory 512m and --cpus 1.5 become values in cgroup files such as memory.max and cpu.max. Going over the CPU limit only throttles the container. Going over the memory limit makes the kernel’s OOM killer send SIGKILL, so the container exits with code 137 and Docker marks it OOMKilled. By default there is no user namespace, so root in the container is root on the host, and every container shares one kernel.',
  references: [
    {
      title: 'namespaces(7): overview of Linux namespaces',
      url: 'https://man7.org/linux/man-pages/man7/namespaces.7.html',
      source: 'Linux man-pages',
      note: 'The table of all namespace types, the per-process namespace links in /proc, and the system calls behind them.',
    },
    {
      title: 'pid_namespaces(7): overview of Linux PID namespaces',
      url: 'https://man7.org/linux/man-pages/man7/pid_namespaces.7.html',
      source: 'Linux man-pages',
      note: 'The exact rules for PID 1: adopted orphans, protected signals and what happens when it exits.',
    },
    {
      title: 'cgroups(7): Linux control groups',
      url: 'https://man7.org/linux/man-pages/man7/cgroups.7.html',
      source: 'Linux man-pages',
      note: 'What cgroups and controllers are, with the differences between cgroup v1 and v2.',
    },
    {
      title: 'Control Group v2',
      url: 'https://docs.kernel.org/admin-guide/cgroup-v2.html',
      source: 'Linux kernel documentation',
      note: 'The reference for memory.max, memory.events, cpu.max and pids.max. Advanced.',
    },
    {
      title: 'Resource constraints',
      url: 'https://docs.docker.com/engine/containers/resource_constraints/',
      source: 'Docker documentation',
      note: 'Every memory and CPU flag for docker run, with examples and OOM advice.',
    },
  ],
});
