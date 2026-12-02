import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Diagram 1: kernel and user space on one Linux server                 */
/* ------------------------------------------------------------------ */

const procNotes: DiagramNode = {
  id: 'pnotes',
  label: 'node server.js',
  sublabel: 'PID 4127, notes-api',
  kind: 'service',
  x: 200,
  y: 85,
  w: 190,
  hidden: true,
  info: 'notes-api running as a process. The kernel gave it the process ID (PID) 4127. Like every process, it can’t touch the hardware itself.',
};

const procJournal: DiagramNode = {
  id: 'pjournal',
  label: 'systemd-journald',
  sublabel: 'PID 389, system logs',
  kind: 'service',
  x: 600,
  y: 85,
  w: 190,
  hidden: true,
  info: 'Another ordinary process: the service that collects system logs on many Linux distributions. It runs in user space next to notes-api.',
};

const kernel: DiagramNode = {
  id: 'kernel',
  label: 'Linux kernel',
  sublabel: 'processes, memory, files, network, devices',
  kind: 'generic',
  x: 400,
  y: 215,
  w: 560,
  hidden: true,
  info: 'The **kernel**: the core of the operating system, and the only software with direct control of the hardware. It decides which process runs on the CPU, hands out memory, and handles every file and network operation.',
};

const cpuMem: DiagramNode = {
  id: 'cpu',
  label: 'CPU and memory',
  sublabel: 'runs instructions',
  kind: 'server',
  x: 200,
  y: 335,
  w: 180,
  info: 'The processor runs instructions, and memory (RAM) holds the data of running programs. The kernel shares both between processes.',
};

const disk: DiagramNode = {
  id: 'disk',
  label: 'Disk',
  sublabel: 'SSD',
  kind: 'storage',
  x: 450,
  y: 335,
  w: 130,
  info: 'Stores files permanently. Programs never read it directly: they ask the kernel, which knows where each file’s data lives.',
};

const nic: DiagramNode = {
  id: 'nic',
  label: 'Network card',
  sublabel: 'sends and receives',
  kind: 'internet',
  x: 640,
  y: 335,
  w: 170,
  info: 'Sends and receives network packets. The kernel decides which process each incoming packet belongs to, using the port number.',
};

/* ------------------------------------------------------------------ */
/* Diagram 2: virtual machines vs containers, built layer by layer      */
/* ------------------------------------------------------------------ */

const hw = (id: string, x: number, w: number): DiagramNode => ({
  id,
  label: 'Server hardware',
  sublabel: '16 CPU cores, 64 GiB memory',
  kind: 'server',
  x,
  y: 385,
  w,
  info: 'One physical machine: the plot of land. Both sides of this picture start with the same hardware, so the only difference is the software stacked on top.',
});

const hypervisor: DiagramNode = {
  id: 'hyp',
  label: 'Hypervisor',
  sublabel: 'e.g. KVM, VMware ESXi',
  kind: 'generic',
  x: 195,
  y: 305,
  w: 330,
  hidden: true,
  info: 'Software that creates virtual machines. It gives each VM a share of the real CPU, memory and disk, and keeps VMs apart. Modern CPUs have built-in features that help, such as Intel VT and AMD-V.',
};

const guestOs = (id: string, n: number, distro: string, x: number): DiagramNode => ({
  id,
  label: `Guest OS ${n}`,
  sublabel: `kernel + ${distro}`,
  kind: 'generic',
  x,
  y: 225,
  w: 150,
  hidden: true,
  info: `A complete operating system inside VM ${n}: its own Linux kernel plus ${distro}’s system programs and libraries. It boots like a real computer and needs its own memory, disk space and security updates.`,
});

const vmApp = (id: string, name: string, node: string, x: number): DiagramNode => ({
  id,
  label: name,
  sublabel: `+ Node.js ${node}`,
  kind: 'service',
  x,
  y: 145,
  w: 150,
  hidden: true,
  info: `${name} and Node.js ${node}, installed inside its own VM. It can only start after the guest OS underneath has finished booting.`,
});

const hostOs: DiagramNode = {
  id: 'hos',
  label: 'Host OS: Linux kernel',
  sublabel: 'one kernel, shared by all containers',
  kind: 'generic',
  x: 585,
  y: 305,
  w: 370,
  hidden: true,
  info: 'One ordinary Linux system running directly on the hardware: the building’s shared pipes and wiring. Its kernel is the only kernel on this side, and every container uses it.',
};

const ctr = (id: string, name: string, sub: string, x: number): DiagramNode => ({
  id,
  label: name,
  sublabel: sub,
  kind: 'container',
  x,
  y: 225,
  w: 118,
  hidden: true,
  info: `The ${name} container: an ordinary process on the host, fenced off by the kernel. It brings its own files (${sub} and the libraries it needs) but no kernel, so there’s nothing to boot.`,
});

/* ------------------------------------------------------------------ */
/* Diagram 3: Docker Desktop on a Mac                                   */
/* ------------------------------------------------------------------ */

const macTerm: DiagramNode = {
  id: 'term',
  label: 'Terminal',
  sublabel: 'docker CLI on macOS',
  kind: 'user',
  x: 140,
  y: 165,
  w: 170,
  info: 'Your terminal on the Mac. The `docker` command runs here, as a normal macOS program.',
};

const vmDaemon: DiagramNode = {
  id: 'daemon',
  label: 'Docker daemon',
  sublabel: 'dockerd',
  kind: 'server',
  x: 430,
  y: 125,
  w: 170,
  hidden: true,
  info: 'The background program that builds images and runs containers. On a Mac it runs inside the Linux VM, not on macOS itself.',
};

const vmContainer: DiagramNode = {
  id: 'ctr',
  label: 'alpine',
  sublabel: 'container',
  kind: 'container',
  x: 650,
  y: 125,
  w: 150,
  hidden: true,
  info: 'A container started from the small `alpine` Linux image. It’s a process inside the Linux VM and uses the VM’s Linux kernel.',
};

const vmKernel: DiagramNode = {
  id: 'vmk',
  label: 'Linux kernel',
  sublabel: 'inside the VM',
  kind: 'generic',
  x: 540,
  y: 235,
  w: 400,
  hidden: true,
  info: 'The kernel of the small Linux VM that Docker Desktop manages. All your containers share this kernel, exactly as they would on a Linux server.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Maya’s two apps from the [last lesson](lesson:the-problem-containers-solve) now run in two containers on one server, Node.js 22 and Node.js 20 side by side. In the team chat, Rohan from operations asks a fair question: “Isn’t a container just a small virtual machine? We’ve given every app its own VM for years.”\n\nBoth keep apps apart, but in very different ways. The difference decides how fast an app starts, how much memory you spend, and how safe your apps are from each other. Let’s start with a picture you already know.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Separate houses, or flats in one building',
      text: 'There are two ways to give families a home on one big plot of land. You could build separate houses. Each has its own foundation, its own water tank and its own wiring. Trouble in one house stays in that house, but every house costs a lot and takes months to build.\n\nOr you could build one apartment building. Each flat has its own front door, its own lock and its own furniture, but all the flats share the building’s foundation, water pipes and wiring. A new family can move in within a day. If the main pipe bursts, though, every flat feels it.\n\nVirtual machines are the separate houses. Containers are the flats.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Kernel', meaning: 'The core of the operating system. It’s the only software that controls the hardware directly, and it manages every process, file and network connection.' },
        { term: 'User space', meaning: 'Everything outside the kernel: your apps, the shell, system tools and libraries. Programs here run with limited rights.' },
        { term: 'System call', meaning: 'A request from a process to the kernel, such as “open this file” or “listen on port 3000”.' },
        { term: 'Hypervisor', meaning: 'Software that splits one physical computer into several virtual machines.' },
        { term: 'Virtual machine (VM)', meaning: 'An imitation computer created by a hypervisor. It runs a complete operating system with its own kernel.' },
        { term: 'Container', meaning: 'A process, or a group of processes, that the host’s kernel isolates. It has its own files and its own view of the system, but shares the host’s kernel.' },
      ],
    },
    { kind: 'heading', text: 'Inside one computer: kernel and user space' },
    {
      kind: 'text',
      text: 'To see where the two approaches split, we need to look at how an operating system is built. When a Linux server boots, the **kernel** loads first, and from then on it owns the hardware. Every other program runs in **user space**, as a process with limited rights. A process can’t read the disk or send a network packet by itself. It asks the kernel with a **system call**, and the kernel does the work if the process is allowed to.\n\nIn building terms, the kernel is the plumbing and wiring. A family never digs down to the water main. It turns on a tap, and the building does the rest. A system call is that tap.\n\nA Linux **distribution**, such as Ubuntu, Debian or Alpine, is the Linux kernel plus a set of user-space programs and libraries. Distributions differ in their user space, but they all run on the same kind of kernel. Hold on to that: it’s how a container can bring Alpine’s files and still run on an Ubuntu server.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'How a program uses the kernel',
        width: 800,
        height: 400,
        nodes: [procNotes, procJournal, kernel, cpuMem, disk, nic],
        edges: [
          { id: 'n-k', from: 'pnotes', to: 'kernel', both: true, hidden: true },
          { id: 'j-k', from: 'pjournal', to: 'kernel', both: true, hidden: true },
          { id: 'k-c', from: 'kernel', to: 'cpu', both: true, hidden: true },
          { id: 'k-d', from: 'kernel', to: 'disk', both: true, hidden: true },
          { id: 'k-n', from: 'kernel', to: 'nic', both: true, hidden: true },
        ],
        groups: [
          { id: 'user', label: 'User space', x: 20, y: 25, w: 760, h: 125, hidden: true },
          { id: 'ks', label: 'Kernel space', x: 20, y: 165, w: 760, h: 100, hidden: true },
          { id: 'hwg', label: 'Hardware', x: 20, y: 280, w: 760, h: 110 },
        ],
        steps: [
          {
            title: 'The hardware',
            caption: 'A server is CPU, memory, a disk and a network card. On their own they do nothing useful. Software has to tell them what to do.',
            focus: ['cpu', 'disk', 'nic'],
          },
          {
            title: 'The kernel loads first',
            caption: 'At boot, the Linux kernel loads into memory and takes control of all the hardware. From now on, nothing else touches the hardware directly.',
            show: ['ks', 'kernel', 'k-c', 'k-d', 'k-n'],
            focus: ['kernel', 'cpu', 'disk', 'nic'],
            activeEdges: ['k-c', 'k-d', 'k-n'],
            nodeState: { kernel: { tone: 'ok', badge: 'in control' } },
            inspect: [{ label: 'Which kernel is running', content: '$ uname -sr\nLinux 6.8.0-49-generic' }],
          },
          {
            title: 'Programs run in user space',
            caption: 'Every other program runs in user space as a **process**. The kernel gives each one a number, its process ID (PID), and shares CPU time and memory between them.',
            show: ['user', 'pnotes', 'pjournal', 'n-k', 'j-k'],
            focus: ['pnotes', 'pjournal', 'kernel'],
            inspect: [
              {
                label: 'Processes (trimmed)',
                content: '$ ps -eo pid,user,args\n    PID USER     COMMAND\n      1 root     /sbin/init\n    389 root     /usr/lib/systemd/systemd-journald\n   4127 maya     node server.js',
              },
            ],
          },
          {
            title: 'The app asks to open a file',
            caption: 'notes-api wants to read its config file. It can’t touch the disk itself, so it makes a **system call**, `openat`. The kernel checks that user `maya` may read the file and answers `21`: a file descriptor, the number the process uses for this open file from now on. The `strace` tool prints every system call, so we can watch.',
            focus: ['pnotes', 'kernel'],
            activeEdges: ['n-k'],
            packets: [
              { path: ['pnotes', 'kernel'], label: 'openat(...)' },
              { path: ['kernel', 'pnotes'], label: 'fd 21', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'System call (strace output)',
                content: 'openat(AT_FDCWD, "/srv/notes-api/config.json",\n       O_RDONLY|O_CLOEXEC) = 21',
                language: 'text',
              },
            ],
          },
          {
            title: 'The kernel reads the disk',
            caption: 'Next the app calls `read` on descriptor 21. The kernel finds where the file’s data lives on the disk and reads those blocks.',
            focus: ['pnotes', 'kernel', 'disk'],
            activeEdges: ['n-k', 'k-d'],
            nodeState: { kernel: { tone: 'busy', badge: 'reading' } },
            packets: [
              { path: ['pnotes', 'kernel'], label: 'read(21, ...)' },
              { path: ['kernel', 'disk'], label: 'read blocks', tone: 'data', delay: 1 },
              { path: ['disk', 'kernel'], label: 'file data', tone: 'data', delay: 2 },
            ],
          },
          {
            title: 'The data comes back',
            caption: 'The kernel copies the file’s contents into the process’s memory and returns. To the app, it felt like an ordinary function call that returned some text.',
            focus: ['pnotes', 'kernel'],
            activeEdges: ['n-k'],
            packets: [{ path: ['kernel', 'pnotes'], label: 'file contents', tone: 'response' }],
            inspect: [
              {
                label: 'System call (strace output)',
                content: 'read(21, "{\\"port\\":3000}\\n", 65536) = 14',
                language: 'text',
              },
            ],
          },
          {
            title: 'Networking works the same way',
            caption: 'To accept requests, notes-api asks the kernel for a socket that listens on port 3000. The kernel reserves the port for this process and returns 0, which means success.',
            focus: ['pnotes', 'kernel'],
            activeEdges: ['n-k'],
            packets: [
              { path: ['pnotes', 'kernel'], label: 'listen :3000' },
              { path: ['kernel', 'pnotes'], label: 'ok (0)', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'System calls (simplified)',
                content: 'socket(AF_INET6, SOCK_STREAM, ...) = 22\nbind(22, { port 3000, any address }) = 0\nlisten(22, 511) = 0',
                language: 'text',
              },
            ],
          },
          {
            title: 'A connection arrives at the network card',
            caption: 'A client connects to port 3000. The packet reaches the network card, and the kernel looks up which process owns that port and hands the new connection to notes-api. The app never touched the network card.',
            focus: ['nic', 'kernel', 'pnotes'],
            activeEdges: ['k-n', 'n-k'],
            nodeState: { pnotes: { badge: 'new connection' } },
            packets: [
              { path: ['nic', 'kernel'], label: 'TCP to :3000' },
              { path: ['kernel', 'pnotes'], label: 'new connection', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'System call (simplified)',
                content: 'accept4(22, ...) = 23     a new connection on port 3000',
                language: 'text',
              },
            ],
          },
          {
            title: 'Every process shares one view',
            caption: 'By default, every process sees the same files, the same process list and the same ports. A second program that tries port 3000 gets an error. It’s a building with plumbing but no walls yet, and isolation has to add the walls.',
            focus: ['pnotes', 'pjournal', 'kernel'],
            activeEdges: ['n-k', 'j-k'],
            nodeState: { pnotes: { badge: 'owns :3000' } },
            inspect: [
              {
                label: 'A second copy on port 3000',
                content: '$ node server.js\nError: listen EADDRINUSE: address already in use :::3000',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Virtual machines: a separate house per app' },
    {
      kind: 'text',
      text: 'A **hypervisor** is software that creates virtual machines. Some run directly on the hardware, such as VMware ESXi. Others are part of an operating system, such as KVM, which is built into the Linux kernel. Each VM gets its own virtual CPU, memory, disk and network card.\n\nInside each VM runs a complete **guest OS**, with its own kernel. So two apps in two VMs share nothing but the physical hardware. That’s the separate house, with strong walls all round. It’s also why VMs are heavy: every VM boots a whole OS and keeps it in memory.',
    },
    { kind: 'heading', text: 'Containers: a flat in a shared building' },
    {
      kind: 'text',
      text: 'A container takes the lighter route. It’s an ordinary process on the host, using the host’s one kernel. The kernel simply gives it a private view of the system, using two Linux features.\n\n**Namespaces** control what the process can see: its own files, process list, network and hostname. They’re the flat’s walls and front door. **Cgroups** (control groups) limit how much CPU and memory it may use, like a flat’s own meter and circuit breaker that stop one family from drawing the whole building’s power. [Namespaces and cgroups](lesson:namespaces-and-cgroups) shows both in detail.\n\nThe container’s files come from its image. The image holds a distribution’s user space, such as Debian’s libraries, plus the app. It holds **no kernel**, because the container uses the host’s. Let’s build both approaches on the same hardware and count the layers.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two ways to isolate apps on one server',
        width: 800,
        height: 440,
        nodes: [
          hw('hwl', 195, 330),
          hypervisor,
          guestOs('gos1', 1, 'Debian', 110),
          guestOs('gos2', 2, 'Ubuntu', 280),
          vmApp('app1', 'notes-api', '22', 110),
          vmApp('app2', 'billing', '20', 280),
          hw('hwr', 585, 370),
          hostOs,
          ctr('c1', 'notes', 'Node.js 22', 454),
          ctr('c2', 'billing', 'Node.js 20', 585),
          ctr('c3', 'redis', 'Redis 7', 716),
        ],
        groups: [
          { id: 'vmside', label: 'Virtual machines', x: 15, y: 25, w: 360, h: 400 },
          { id: 'ctside', label: 'Containers', x: 385, y: 25, w: 400, h: 400 },
        ],
        steps: [
          {
            title: 'Two identical servers',
            caption: 'Both sides start with the same hardware. On the left, we’ll run apps in virtual machines. On the right, we’ll run them in containers. Count the layers each side needs.',
            focus: ['hwl', 'hwr'],
          },
          {
            title: 'A hypervisor divides the machine',
            caption: 'The hypervisor runs on the hardware and hands out slices of it, like dividing the plot into house plots. A **vCPU** is a virtual CPU core backed by time on a real one.',
            show: ['hyp'],
            focus: ['hyp', 'hwl'],
            inspect: [
              {
                label: 'Hypervisor allocations',
                content: 'host   16 cores    64 GiB memory\n\nvm-1    4 vCPU      8 GiB   disk 40 GiB\nvm-2    4 vCPU      8 GiB   disk 40 GiB\nfree    8 vCPU     48 GiB',
                language: 'text',
              },
            ],
          },
          {
            title: 'VM 1 boots a whole operating system',
            caption: 'VM 1 starts like a real computer: firmware, then its own Linux kernel, then system services. This usually takes tens of seconds or more, and the guest OS uses memory before any app runs.',
            show: ['gos1'],
            focus: ['gos1', 'hyp'],
            nodeState: { gos1: { tone: 'busy', badge: 'booting' } },
            inspect: [
              {
                label: 'Inside VM 1',
                content: 'kernel     Linux (its own copy)\nservices   init, logging, SSH, package manager\ndisk       a full Debian install\nupdates    patched separately from the host',
                language: 'text',
              },
            ],
          },
          {
            title: 'notes-api runs inside VM 1',
            caption: 'Once the guest OS is up, notes-api starts on top of it with Node.js 22. It has a complete computer to itself.',
            show: ['app1'],
            focus: ['app1', 'gos1'],
            nodeState: { app1: { tone: 'ok', badge: 'running' }, gos1: { badge: 'full OS' } },
          },
          {
            title: 'billing needs a second VM',
            caption: 'billing gets VM 2, with a second complete OS and a second kernel. A crash, or even a kernel bug, inside VM 1 normally stays inside VM 1. The price is a whole OS per app, each needing memory, disk and updates.',
            show: ['gos2', 'app2'],
            focus: ['gos1', 'gos2', 'app1', 'app2'],
            nodeState: { gos1: { badge: 'full OS' }, gos2: { badge: 'full OS' }, app1: { tone: 'ok' }, app2: { tone: 'ok' } },
          },
          {
            title: 'One ordinary OS on the right',
            caption: 'On the right, the hardware runs one normal Linux system. There’s no hypervisor and no guest OS. Every container on this side will share this one kernel.',
            show: ['hos'],
            focus: ['hos', 'hwr'],
          },
          {
            title: 'notes runs as a container',
            caption: 'The notes container is a process on the host that the kernel fences off. Inside, it sees only its own files and its own process list, where it’s PID 1. On the host, it’s just another process.',
            show: ['c1'],
            focus: ['c1', 'hos'],
            nodeState: { c1: { tone: 'ok', badge: 'a process' } },
            inspect: [
              {
                label: 'One process, two views',
                content: 'Inside the notes container:\n  PID  COMMAND\n    1  node server.js\n\nOn the host, the same process:\n  PID  COMMAND\n 5203  node server.js',
                language: 'text',
              },
            ],
          },
          {
            title: 'More containers, no more operating systems',
            caption: 'billing and Redis start the same way. Nothing boots, so each starts in about the time its own program needs, often around a second. Each adds only the memory its program uses.',
            show: ['c2', 'c3'],
            focus: ['c1', 'c2', 'c3', 'hos'],
            nodeState: { c1: { tone: 'ok' }, c2: { tone: 'ok' }, c3: { tone: 'ok' } },
            inspect: [
              {
                label: 'What each container brings',
                content: 'its own files     from its image (no kernel)\nits own view      processes, network, hostname\nits own limits    CPU and memory caps\nshared            the host kernel',
                language: 'text',
              },
            ],
          },
          {
            title: 'A kernel crash on the VM side',
            caption: 'Suppose a bug crashes a kernel: a **kernel panic**. On the left it’s Guest OS 1’s kernel, so only VM 1 stops, and notes-api with it. billing keeps running in VM 2, on its own kernel.',
            focus: ['gos1', 'app1', 'gos2', 'app2'],
            nodeState: { gos1: { tone: 'error', badge: 'kernel panic' }, app1: { tone: 'error', badge: 'down' }, gos2: { tone: 'ok', badge: 'unaffected' }, app2: { tone: 'ok', badge: 'running' } },
          },
          {
            title: 'A kernel crash on the container side',
            caption: 'On the right there’s only one kernel. If the host kernel panics, the whole machine stops, and every container goes down with it: the burst main pipe that floods every flat.',
            focus: ['hos', 'c1', 'c2', 'c3'],
            nodeState: { hos: { tone: 'error', badge: 'kernel panic' }, c1: { tone: 'error', badge: 'down' }, c2: { tone: 'error', badge: 'down' }, c3: { tone: 'error', badge: 'down' } },
          },
          {
            title: 'Side by side',
            caption: 'VMs give each app its own kernel and stronger isolation, at the cost of a full OS each. Containers are lighter and start faster, but they all depend on one shared kernel.',
            focus: ['gos1', 'gos2', 'app1', 'app2', 'hyp', 'c1', 'c2', 'c3', 'hos'],
            nodeState: { gos1: { badge: 'own kernel' }, gos2: { badge: 'own kernel' }, hos: { badge: 'shared kernel' } },
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Every part of the building has a partner on the server.',
      columns: ['Houses and flats', 'On the server'],
      rows: [
        ['The plot of land', 'The server hardware'],
        ['Dividing the plot into house plots', 'The hypervisor'],
        ['A separate house with its own foundation and pipes', 'A VM with its own guest OS and kernel'],
        ['The apartment building’s shared pipes and wiring', 'The host’s one Linux kernel'],
        ['Turning on a tap', 'A system call'],
        ['A flat’s walls, door and lock', 'Namespaces: what a container can see'],
        ['A flat’s meter and circuit breaker', 'Cgroups: how much CPU and memory it may use'],
        ['A burst main pipe that floods every flat', 'A kernel bug that affects every container'],
      ],
    },
    {
      kind: 'text',
      text: '**A VM brings its own kernel. A container borrows the host’s.**',
    },
    { kind: 'heading', text: 'See the shared kernel for yourself' },
    {
      kind: 'text',
      text: 'You can check this in a few seconds. On a Linux machine with Docker, compare the host with a container made from the small **alpine** image. Alpine is a Linux distribution known for being tiny. The `--rm` flag deletes the container when its command finishes ([Your First Container](lesson:your-first-container) explains the flags).',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'On an Ubuntu 24.04 server. The alpine image was pulled earlier, so no download lines appear. Exact version numbers will differ on your machine.',
      code: '$ uname -r\n6.8.0-49-generic\n$ grep PRETTY_NAME /etc/os-release\nPRETTY_NAME="Ubuntu 24.04.1 LTS"\n\n$ docker run --rm alpine uname -r\n6.8.0-49-generic\n$ docker run --rm alpine grep PRETTY_NAME /etc/os-release\nPRETTY_NAME="Alpine Linux v3.24"',
    },
    {
      kind: 'text',
      text: '**What just happened.** `uname -r` asks the kernel for its version, and both answers are the same, because the container has only one kernel to ask: the host’s. But `/etc/os-release` is an ordinary file, and the container reads its own copy, from the alpine image. Alpine’s files, Ubuntu’s kernel.\n\nThe container also sees only its own processes.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Inside the container, `ps` sees one process: itself, as PID 1.',
      code: '$ docker run --rm alpine ps\nPID   USER     TIME  COMMAND\n    1 root      0:00 ps',
    },
    {
      kind: 'table',
      caption: 'Startup times and sizes are rough orders of magnitude. Real numbers depend on the image, the app and the hardware.',
      columns: ['', 'Virtual machine', 'Container'],
      rows: [
        ['Contains', 'A full OS with its own kernel, plus the app', 'The app and its user-space files; no kernel'],
        ['Kernel', 'Its own', 'Shares the host’s'],
        ['Starts in', 'Tens of seconds or more (boots an OS)', 'About as long as the app takes to start, often around a second'],
        ['Typical size', 'Gigabytes', 'A few MB to a few hundred MB (alpine is about 4 MB to download, nginx about 64 MB)'],
        ['Memory overhead', 'A whole OS per VM', 'Only what the app itself uses'],
        ['Isolation', 'Strong: separate kernels, helped by CPU virtualization features', 'Weaker: separate views of one shared kernel'],
        ['Different OS than the host', 'Yes: a Windows VM can run on a Linux host', 'No: a Linux container needs a Linux kernel'],
        ['Created by', 'A hypervisor (KVM, VMware ESXi, Hyper-V)', 'A container engine (Docker) using kernel features'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A shared kernel is a shared risk',
      text: 'Every container on a machine talks to the same kernel. A bug in that kernel, or a container started with too many privileges, can let a process escape to the host: the burst main pipe. That’s acceptable when you trust all the code you run. For code you don’t trust, such as code uploaded by customers, use VMs or very small, fast VMs called **microVMs**. [Container Security](lesson:container-security) covers how to make containers safer.',
    },
    {
      kind: 'think',
      question: 'Your server runs Linux. Can you run a Windows program in a container on it?',
      answer: 'Not as a normal container. A container uses the host’s kernel, and a Windows program expects the Windows kernel, which this machine doesn’t have. A flat has to fit the building’s plumbing. You’d need a Windows virtual machine, which brings its own kernel. Windows containers do exist, but they run on Windows hosts and share the Windows kernel.',
    },
    { kind: 'heading', text: 'Containers on macOS and Windows' },
    {
      kind: 'text',
      text: 'Namespaces and cgroups are Linux kernel features, and Linux containers need a Linux kernel. A Mac runs the macOS kernel, and a Windows PC runs the Windows kernel. So there’s no Linux building to put the flats in.\n\n**Docker Desktop** solves this by building one first. It runs a small Linux VM in the background and runs your containers inside it. On Windows, it uses WSL 2 by default, Microsoft’s built-in way to run a Linux kernel. Docker Desktop sets all this up for you, so you rarely notice it: one house on your laptop, with the flats inside.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Docker Desktop on a Mac',
        width: 800,
        height: 320,
        nodes: [macTerm, vmDaemon, vmContainer, vmKernel],
        edges: [
          { id: 't-d', from: 'term', to: 'daemon', hidden: true },
          { id: 'd-c', from: 'daemon', to: 'ctr', hidden: true },
          { id: 'c-k', from: 'ctr', to: 'vmk', hidden: true },
        ],
        groups: [
          { id: 'mac', label: 'Your Mac (macOS)', x: 20, y: 25, w: 760, h: 280 },
          { id: 'vm', label: 'Linux VM run by Docker Desktop', x: 310, y: 60, w: 460, h: 230, hidden: true },
        ],
        steps: [
          {
            title: 'The Mac’s kernel isn’t Linux',
            caption: 'You open a terminal on a Mac. `uname -s` prints the kernel’s name: Darwin, the core of macOS. Linux containers can’t run on it directly.',
            focus: ['term'],
            inspect: [{ label: 'On the Mac', content: '$ uname -s\nDarwin' }],
          },
          {
            title: 'Docker Desktop starts a Linux VM',
            caption: 'When Docker Desktop starts, it boots a small Linux virtual machine with a real Linux kernel. Docker Desktop manages it for you, including its memory and disk.',
            show: ['vm', 'vmk'],
            focus: ['vmk'],
            nodeState: { vmk: { tone: 'ok', badge: 'Linux' } },
          },
          {
            title: 'The Docker daemon runs inside the VM',
            caption: 'The Docker daemon, the program that actually runs containers, lives inside the VM. Only the `docker` command runs on macOS.',
            show: ['daemon'],
            focus: ['daemon', 'vmk'],
            nodeState: { daemon: { tone: 'ok', badge: 'running' } },
          },
          {
            title: 'Your command crosses into the VM',
            caption: 'You run a container. The `docker` command on the Mac sends the request to the daemon inside the VM, and Docker Desktop connects the two for you.',
            show: ['t-d'],
            focus: ['term', 'daemon'],
            activeEdges: ['t-d'],
            packets: [{ path: ['term', 'daemon'], label: 'run alpine' }],
            inspect: [{ label: 'On the Mac', content: '$ docker run --rm alpine uname -s' }],
          },
          {
            title: 'The daemon starts the container',
            caption: 'The daemon starts an `alpine` container inside the VM. There it’s an ordinary Linux process, next to the daemon.',
            show: ['ctr', 'd-c'],
            focus: ['daemon', 'ctr'],
            activeEdges: ['d-c'],
            nodeState: { ctr: { tone: 'ok', badge: 'running' } },
            packets: [{ path: ['daemon', 'ctr'], label: 'start', tone: 'data' }],
          },
          {
            title: 'The container uses the VM’s kernel',
            caption: 'Inside the container, `uname -s` asks the kernel for its name. The only kernel it can reach is the VM’s Linux kernel, so the answer is Linux, not Darwin.',
            show: ['c-k'],
            focus: ['ctr', 'vmk'],
            activeEdges: ['c-k'],
            nodeState: { ctr: { tone: 'ok', badge: 'running' } },
            packets: [
              { path: ['ctr', 'vmk'], label: 'uname()' },
              { path: ['vmk', 'ctr'], label: 'Linux', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The answer comes back to the Mac',
            caption: 'The daemon passes the container’s output back to the `docker` command, which prints it on the Mac. The command has finished, so the container exits and `--rm` removes it. A Linux answer, from the Linux kernel Docker Desktop runs for you.',
            focus: ['ctr', 'daemon', 'term'],
            activeEdges: ['d-c', 't-d'],
            nodeState: { ctr: { tone: 'warn', badge: 'removed' } },
            packets: [{ path: ['ctr', 'daemon', 'term'], label: 'Linux', tone: 'response' }],
            inspect: [{ label: 'On the Mac', content: '$ docker run --rm alpine uname -s\nLinux' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Cloud servers are usually virtual machines already. Why do teams run containers inside them instead of just using more VMs?',
      answer: 'The two solve different problems. The cloud provider uses VMs to keep different customers safely apart, and that needs strong isolation. Inside your own VM, you trust your own apps, so containers are enough. They give you the packaging benefits from the last lesson, start in seconds instead of minutes, and let many apps share one VM without each carrying a whole OS.',
    },
  ],
  takeaways: [
    'The **kernel** controls the hardware. Programs run in **user space** and ask the kernel for everything through **system calls**.',
    'A **virtual machine** is a separate house: a complete OS with its own kernel, on a **hypervisor**. Isolation is strong, but each VM is heavy and slow to boot.',
    'A **container** is a flat in a shared building: an isolated process that shares the host’s kernel. Namespaces control what it sees, and cgroups limit what it uses.',
    'An image holds a distribution’s user space and the app, but no kernel. That’s why containers are small and often start in about a second.',
    'Linux containers need a Linux kernel. On macOS and Windows, Docker Desktop runs them inside a small Linux VM.',
  ],
  explainIt:
    'A virtual machine imitates a whole computer. A hypervisor gives it virtual hardware, and it boots its own OS with its own kernel, so isolation is strong but each VM is heavy. A container is just a process on the host that the kernel fences off: namespaces give it a private view of files, processes and network, and cgroups limit its CPU and memory. It’s the difference between separate houses and flats sharing one building’s plumbing. Containers share the host’s kernel, so they start in about a second and many fit on one machine, but isolation is weaker, so untrusted code still belongs in VMs. On a Mac or Windows laptop, Docker Desktop runs containers inside a small Linux VM.',
  references: [
    {
      title: 'What is a container?',
      url: 'https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/',
      source: 'Docker documentation',
      note: 'Docker’s own beginner explanation of containers and how they differ from virtual machines.',
    },
    {
      title: 'syscalls(2): Linux system calls',
      url: 'https://man7.org/linux/man-pages/man2/syscalls.2.html',
      source: 'Linux man-pages project',
      note: 'The full list of Linux system calls. Reference material; skim the first section.',
    },
    {
      title: 'namespaces(7): overview of Linux namespaces',
      url: 'https://man7.org/linux/man-pages/man7/namespaces.7.html',
      source: 'Linux man-pages project',
      note: 'The kernel feature behind a container’s private view. Intermediate; a preview of module 2.',
    },
    {
      title: 'KVM',
      url: 'https://linux-kvm.org/page/Main_Page',
      source: 'KVM project',
      note: 'A short description of the hypervisor built into the Linux kernel.',
    },
    {
      title: 'Virtual Machine Manager',
      url: 'https://docs.docker.com/desktop/features/vmm/',
      source: 'Docker documentation',
      note: 'How Docker Desktop powers the Linux VM that runs your containers on a Mac.',
    },
  ],
});
