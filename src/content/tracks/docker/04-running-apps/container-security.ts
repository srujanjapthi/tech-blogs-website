import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

const IMAGE = 'registry.example.com/acme/notes-api:1.4.2';

// ---------------------------------------------------------------------------
// Diagram 1: escaping through a mounted Docker socket
// ---------------------------------------------------------------------------

const attacker: DiagramNode = {
  id: 'attacker',
  label: 'Attacker',
  sublabel: 'the internet',
  kind: 'user',
  x: 80,
  y: 110,
  w: 130,
  info: 'Someone who has found a bug in the API, or in one of its dependencies, that lets them run their own commands inside the container. This is called remote code execution.',
};

const apiRoot: DiagramNode = {
  id: 'api',
  label: 'api container',
  sublabel: 'user: root',
  kind: 'container',
  x: 300,
  y: 110,
  w: 150,
  info: 'The notes API, started without a `USER` and with the Docker socket mounted. Any code that runs here runs as UID 0 and can open the socket.',
};

const sock: DiagramNode = {
  id: 'sock',
  label: 'docker.sock',
  sublabel: 'bind-mounted',
  kind: 'file',
  x: 530,
  y: 110,
  w: 150,
  info: 'The Unix socket `/var/run/docker.sock`, where the Docker Engine API listens. It was bind-mounted into the container, so the container can send API requests straight to the daemon.',
};

const dockerd: DiagramNode = {
  id: 'dockerd',
  label: 'dockerd',
  sublabel: 'runs as root',
  kind: 'server',
  x: 700,
  y: 215,
  w: 150,
  info: 'The Docker daemon. It runs as root on the host and does whatever a valid API request asks: create containers, mount host folders, grant privileges. It can’t tell who is behind a request on its socket.',
};

const evil: DiagramNode = {
  id: 'evil',
  label: 'new container',
  sublabel: 'privileged',
  kind: 'container',
  x: 530,
  y: 320,
  w: 160,
  hidden: true,
  info: 'A container the attacker asked the daemon to create. It’s privileged and has the host’s whole root filesystem mounted at `/host`.',
};

const hostFiles: DiagramNode = {
  id: 'hostfs',
  label: 'Host files',
  sublabel: '/ of the host',
  kind: 'file',
  x: 300,
  y: 320,
  w: 150,
  info: 'The host machine’s own filesystem: `/etc/shadow` with password hashes, SSH keys, every other container’s files and volumes, and the Docker configuration itself.',
};

// ---------------------------------------------------------------------------
// Diagram 2: the same bug against a hardened container
// ---------------------------------------------------------------------------

const apiHard: DiagramNode = {
  id: 'api',
  label: 'api container',
  sublabel: 'user: node, read-only',
  kind: 'container',
  x: 330,
  y: 130,
  w: 190,
  info: 'The same API image, run as UID 1000 (`node`), with a read-only root filesystem, every capability dropped, `no-new-privileges` set and no Docker socket.',
};

const attacker2: DiagramNode = { ...attacker, y: 130 };

const dbHard: DiagramNode = {
  id: 'db',
  label: 'db',
  sublabel: 'postgres:17',
  kind: 'database',
  x: 640,
  y: 130,
  w: 150,
  info: 'The notes database. The API holds a valid password for it, so code running inside the API can still reach it. Hardening the container doesn’t change that.',
};

const dockerd2: DiagramNode = {
  ...dockerd,
  x: 640,
  y: 270,
  info: 'The Docker daemon, still running as root on the host. With no socket inside the container, nothing in the container can send it requests.',
};

const unsafeCompose = `services:
  api:
    image: ${IMAGE}
    # no "user:" and no USER in the image: runs as root
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock`;

const createRequest = lines(
  'POST /containers/create HTTP/1.1',
  'Host: localhost',
  'Content-Type: application/json',
  '',
  '{',
  `  "Image": "${IMAGE}",`,
  '  "Cmd": ["sleep", "infinity"],',
  '  "HostConfig": {',
  '    "Privileged": true,',
  '    "Binds": ["/:/host"]',
  '  }',
  '}',
);

const hardenedRun = `docker run -d --name api \\
  --user node \\
  --read-only --tmpfs /tmp \\
  --cap-drop ALL \\
  --security-opt no-new-privileges \\
  -p 127.0.0.1:8080:3000 \\
  ${IMAGE}`;

const hardenedCompose = `services:
  api:
    image: ${IMAGE}
    user: node                     # not needed if the image sets USER node
    read_only: true                # root filesystem is read-only
    tmpfs:
      - /tmp                       # a small writable scratch area in memory
    cap_drop:
      - ALL                        # no Linux capabilities at all
    security_opt:
      - no-new-privileges:true     # setuid programs cannot raise privileges
    ports:
      - "127.0.0.1:8080:3000"`;

const whoAmI = `$ docker run --rm node:22-slim id
uid=0(root) gid=0(root) groups=0(root)

$ docker run --rm --user node node:22-slim id
uid=1000(node) gid=1000(node) groups=1000(node)`;

const userDockerfile = `FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
# Everything above runs as root and the files belong to root.
# From here on, the container runs as the unprivileged "node" user,
# which can read the code but cannot change it.
USER node
CMD ["node", "server.js"]`;

const capsDemo = `# Root with Docker's default capabilities (a bit mask, one bit per capability)
$ docker run --rm node:22-slim grep -E 'CapEff|CapBnd' /proc/self/status
CapEff:\t00000000a80425fb
CapBnd:\t00000000a80425fb

# A non-root user: nothing effective, but the upper limit is still there
$ docker run --rm --user node node:22-slim grep -E 'CapEff|CapBnd' /proc/self/status
CapEff:\t0000000000000000
CapBnd:\t00000000a80425fb

# Drop everything: even a process that becomes root gets no capabilities
$ docker run --rm --user node --cap-drop ALL --security-opt no-new-privileges \\
    node:22-slim grep -E 'CapEff|CapBnd|NoNewPrivs' /proc/self/status
CapEff:\t0000000000000000
CapBnd:\t0000000000000000
NoNewPrivs:\t1`;

const readOnlyDemo = `$ docker run --rm --read-only node:22-slim touch /hello.txt
touch: cannot touch '/hello.txt': Read-only file system

# A tmpfs mount gives one writable folder, held in memory
$ docker run --rm --read-only --tmpfs /tmp node:22-slim touch /tmp/hello.txt`;

const scanCommands = `# Docker Scout: a summary, then only critical and high findings
docker scout quickview ${IMAGE}
docker scout cves --only-severity critical,high ${IMAGE}

# Trivy: fail (exit code 1) if any high or critical finding exists
trivy image --severity HIGH,CRITICAL --exit-code 1 ${IMAGE}`;

const pinDigest = `# A tag can be moved to a different image later
FROM node:22-slim

# A digest names exactly one image and can never change.
# Replace <digest> with the value your registry reports for the tag.
FROM node:22-slim@sha256:<digest>`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Tuesday morning when the alert lands in Acme’s team chat. A library deep inside notes-api’s dependencies has a serious flaw: one carefully crafted request can make the API run any command the sender likes. A fixed version is already out. Maya updates the lockfile, rebuilds and ships before lunch.\n\nThen her lead asks the uncomfortable question. The flaw was public for three days before the fix went out. If someone had used it, **what could they have done next?**\n\nWith Docker’s default settings, more than you’d think. Flaws like this are found in popular libraries regularly, so you can’t plan on never having one. What you can control is how far one bug reaches: limit what code inside a container can do, so one bug stays one bug, and keep known flaws out of the image in the first place.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A building with good rules',
      text: 'Think of a well-run office building. A plumber comes to fix a tap on the third floor. The guard at the gate checks his ID against a list of known troublemakers. He gets a visitor’s badge, not a master key, and it opens only the third-floor washroom. Nobody at the front desk will turn it into a staff badge. He can use the room, but not move its walls or leave things behind. And the cabinet with every key in the building is never left in his room.\n\nNone of these rules assume the plumber is a thief. They make sure that if a visitor ever is one, the damage stays in one washroom.',
    },
    {
      kind: 'table',
      caption: 'Each building rule has a container setting.',
      columns: ['In the building', 'In a container'],
      rows: [
        ['A visitor’s badge, not a master key', 'Run as a non-root user'],
        ['The badge opens only the rooms needed', 'Drop all capabilities, then add back only what the app needs'],
        ['No turning the badge into a staff badge', '`no-new-privileges`'],
        ['Use the room, don’t move walls or leave things behind', 'A read-only root filesystem'],
        ['Never leave the key cabinet in a visitor’s room', 'Never mount the Docker socket or use `--privileged`'],
        ['The guard checks IDs against a list of known troublemakers', 'Scan images for known vulnerabilities'],
      ],
    },
    {
      kind: 'text',
      text: '**Treat every container as a visitor, because one day the code running in it may not be yours.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Root', meaning: 'The administrator account on Linux, allowed to do almost anything. Its user ID (UID) is 0.' },
        { term: 'Privilege escalation', meaning: 'Turning limited access into more access, for example from "runs code in a container" to "root on the host".' },
        { term: 'Capability', meaning: 'One piece of root’s power, such as changing file owners or loading kernel modules. Linux can grant or withhold each piece separately.' },
        { term: 'Attack surface', meaning: 'Everything an attacker could try to abuse: open ports, installed programs, libraries, permissions.' },
        { term: 'CVE', meaning: 'Common Vulnerabilities and Exposures: a public ID, such as `CVE-2019-5736`, for one known security flaw in one piece of software.' },
        { term: 'Least privilege', meaning: 'Give each process only the access it needs to do its job, and nothing more.' },
      ],
    },
    { kind: 'heading', text: 'Root inside a container' },
    {
      kind: 'text',
      text: 'Start with the badge. Unless the image or the `docker run` command says otherwise, the process in a container runs as **root**. Docker’s documentation says it plainly: the default user is `root` (UID 0).',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The official Node.js image runs as root unless you ask for its built-in `node` user (UID 1000).',
      code: whoAmI,
    },
    {
      kind: 'text',
      text: '**What just happened.** `id` prints who the process is. With no instructions, it’s UID 0, root. Ask for the image’s `node` user, and it’s UID 1000, an ordinary account.\n\nIs that root the same as root on the host? The kernel knows users only by number, so UID 0 in the container is UID 0 to the host kernel. Docker can map container root to an ordinary host user with **user namespaces**, but that feature isn’t on by default.',
    },
    {
      kind: 'text',
      text: 'So what keeps container root from being host root? A set of fences. [Namespaces](lesson:namespaces-and-cgroups) hide the rest of the machine. Docker withholds most capabilities, as you’ll see below. A default **seccomp** profile blocks about 44 of the kernel’s 300+ system calls. A system call is a request a program makes to the kernel, such as "open this file". AppArmor or SELinux add rules where the host supports them.\n\nThese fences are good. But a kernel bug or one careless flag can open them, and then root in the container is root on the host.\n\n**Container root is host root behind a few fences. Don’t bet everything on the fences.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'A container escape through runc',
      text: 'In February 2019, a flaw in runc, the low-level tool Docker uses to start containers, was published as CVE-2019-5736. It let a malicious container overwrite the host’s runc program and so run code as root on the host. Palo Alto Networks’ Unit 42 team explained that the attack needs root inside the container, because the runc file on the host belongs to root ([Unit 42 analysis](https://unit42.paloaltonetworks.com/breaking-docker-via-runc-explaining-cve-2019-5736/)). Docker 18.09.2 shipped the fix. A container running as a non-root user was a much harder target.',
    },
    { kind: 'heading', text: 'Run as a non-root user' },
    {
      kind: 'text',
      text: 'So the simplest and most effective fix is the visitor’s badge: stop running as root. In the Dockerfile, the `USER` instruction sets the user for every later instruction and for the running container. Install as root, then switch at the very end.',
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'Switching to the image’s built-in `node` user at the very end.',
      code: userDockerfile,
    },
    {
      kind: 'text',
      text: 'The comments carry the key idea. Because the files belong to root, an attacker who gets in as `node` can’t quietly edit `server.js`.',
    },
    {
      kind: 'list',
      items: [
        'If an image has no suitable user, create one with `RUN groupadd --system app && useradd --system --gid app app` (Debian-based images) and then `USER app`.',
        'You can also override the user at run time: `docker run --user 1000:1000`, or `user: "1000:1000"` in Compose.',
        'Give the app a high port such as 3000 and map it with `-p 8080:3000` or `-p 80:3000`. Which port the app uses inside the container is invisible from outside.',
        'Files the app must write, such as uploads, belong in a volume owned by that user, not in the image.',
      ],
    },
    {
      kind: 'text',
      text: '**Install as root, run as someone else.**',
    },
    { kind: 'heading', text: 'Capabilities: root split into pieces' },
    {
      kind: 'text',
      text: 'Traditional Unix had two kinds of process: root, which skips every permission check, and everyone else. Linux splits root’s power into about 40 **capabilities**, which can be granted one at a time, like keys to single rooms. For example, `CAP_NET_BIND_SERVICE` allows listening on ports below 1024. `CAP_CHOWN` allows changing any file’s owner. `CAP_SYS_ADMIN` is a huge grab bag; the Linux manual calls it "overloaded" and says to avoid it if you possibly can.\n\nDocker uses an allowlist. A container gets only 14 capabilities by default and loses the rest. The defaults are `AUDIT_WRITE`, `CHOWN`, `DAC_OVERRIDE`, `FOWNER`, `FSETID`, `KILL`, `MKNOD`, `NET_BIND_SERVICE`, `NET_RAW`, `SETFCAP`, `SETGID`, `SETPCAP`, `SETUID` and `SYS_CHROOT`. Riskier ones such as `SYS_ADMIN`, `SYS_MODULE` (load kernel code), `SYS_PTRACE` (inspect other processes) and `NET_ADMIN` are withheld.',
    },
    {
      kind: 'text',
      text: 'Two sets matter here. The **effective** set is what the kernel checks right now. The **bounding** set is the upper limit: no program started inside the container can ever gain a capability outside it. When a non-root user starts a program, its effective set is emptied. So running as `node` already removes the 14 defaults in practice. `--cap-drop ALL` also empties the bounding set, so even a process that somehow becomes root gets nothing.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Reading a process’s capability sets from /proc. a80425fb is the bit mask of Docker’s 14 default capabilities.',
      code: capsDemo,
    },
    {
      kind: 'text',
      text: '**What just happened.** As root, both sets hold Docker’s 14 defaults. As `node`, the effective set drops to zero, but the bounding set still allows all 14. With `--cap-drop ALL`, both are zero, and `NoNewPrivs: 1` shows the next setting at work.\n\nSo the pattern is: drop everything, then add back only what the app proves it needs, one capability at a time with `--cap-add`. Both flags accept `ALL` and names with or without the `CAP_` prefix. Most web apps, including `notes-api`, need no capabilities at all.\n\n**Start with no keys, and hand one out only when a door won’t open without it.**',
    },
    { kind: 'heading', text: 'No new privileges' },
    {
      kind: 'text',
      text: 'Some programs carry a **setuid** bit. When anyone runs such a program, it runs as the file’s owner, often root. That’s how `su`, `sudo` and `passwd` work. Inside a container, a setuid program is a ladder from a normal user up to root: the front desk that turns a visitor’s badge into a staff badge.\n\n`--security-opt no-new-privileges` takes the ladder away. It sets a kernel flag that every child process inherits and that can never be unset. With it, setuid and setgid bits no longer change the user or group, and file capabilities no longer add to a program’s permitted set. Docker’s docs note the visible effect: `su` and `sudo` stop working.',
    },
    { kind: 'heading', text: 'A read-only root filesystem' },
    {
      kind: 'text',
      text: 'An attacker who gets code running usually wants to write files: download a tool, change the app’s code, or plant a script that runs later. `--read-only` mounts the container’s root filesystem read-only, so all of that fails. Where the app really does write, give it exactly that: a `tmpfs` for scratch files, and a volume for real data. A tmpfs is a small filesystem in memory, removed when the container stops.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'A read-only root filesystem, with one writable tmpfs folder.',
      code: readOnlyDemo,
    },
    {
      kind: 'text',
      text: '**What just happened.** The first `touch` failed, because the root filesystem is read-only. The second printed nothing, which means it worked: `/tmp` is a writable tmpfs.\n\nThere’s a useful side effect, too. Turning on `--read-only` shows you every place your app writes. Log files, PID files and caches you didn’t know about now fail loudly, instead of quietly growing in the writable layer.\n\n**Anything the app doesn’t need to write, nobody should be able to write.**',
    },
    { kind: 'heading', text: 'The two flags that undo everything' },
    {
      kind: 'text',
      text: '`--privileged` gives the container all capabilities and access to all host devices, and relaxes AppArmor or SELinux. In the words of Docker’s reference, the container "can then do almost everything that the host can do." It’s handing the plumber the master key and switching off every lock. Tutorials use it to make a hard problem go away. Treat it as running the process directly on the host as root.\n\nThe second is mounting the **Docker socket**: leaving the key cabinet in the visitor’s room. The Docker Engine API listens on the Unix socket `/var/run/docker.sock`, and the daemon behind it runs as root. Anyone who can send requests to that socket can ask the daemon to start a container with the host’s files mounted.',
    },
    {
      kind: 'text',
      text: 'Docker’s install docs warn that the `docker` group "grants root-level privileges", and members of that group are exactly the users allowed to open this socket. OWASP puts it bluntly: access to the socket is equivalent to unrestricted root on the host.\n\nSome tools still ask you to mount the socket so they can list or start containers. Here’s what that one line means on the day the API is compromised.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From an app bug to root on the host',
        width: 800,
        height: 400,
        nodes: [attacker, apiRoot, sock, dockerd, evil, hostFiles],
        edges: [
          { id: 'at-api', from: 'attacker', to: 'api' },
          { id: 'api-sock', from: 'api', to: 'sock' },
          { id: 'sock-d', from: 'sock', to: 'dockerd' },
          { id: 'd-evil', from: 'dockerd', to: 'evil', hidden: true },
          { id: 'evil-host', from: 'evil', to: 'hostfs', hidden: true },
        ],
        groups: [{ id: 'host', label: 'Host: app server', x: 175, y: 30, w: 615, h: 355 }],
        steps: [
          {
            title: 'A convenient setup',
            caption: 'The API runs as root, and someone mounted the Docker socket so the app could start background jobs as containers. Everything works, and nothing looks wrong.',
            focus: ['api', 'sock', 'dockerd'],
            activeEdges: ['api-sock', 'sock-d'],
            inspect: [{ label: 'compose.yaml (excerpt)', language: 'yaml', content: unsafeCompose }],
          },
          {
            title: 'An attacker gets code running',
            caption: 'The vulnerable dependency lets the attacker run commands inside the API process. Their first command shows who they are: root.',
            focus: ['attacker', 'api'],
            activeEdges: ['at-api'],
            nodeState: { api: { tone: 'warn', badge: 'compromised' } },
            packets: [
              { path: ['attacker', 'api'], label: 'exploit', tone: 'error' },
              { path: ['api', 'attacker'], label: 'uid=0(root)', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Inside the container', content: lines('$ id', 'uid=0(root) gid=0(root) groups=0(root)') }],
          },
          {
            title: 'They find the socket',
            caption: 'Listing `/var/run` turns up the Docker socket. It belongs to root, and the attacker is root, so they can open it.',
            focus: ['api', 'sock'],
            activeEdges: ['api-sock'],
            nodeState: { api: { tone: 'warn', badge: 'compromised' }, sock: { tone: 'warn', badge: 'reachable' } },
            inspect: [
              {
                label: 'Inside the container',
                content: lines('$ ls -l /var/run/docker.sock', 'srw-rw---- 1 root 999 0 Nov 30 09:12 /var/run/docker.sock'),
              },
            ],
          },
          {
            title: 'A request to the Docker API',
            caption: 'Through the socket, the attacker asks the daemon for a new container. It uses an image already on the host, is **privileged**, and mounts the host’s root directory `/` at `/host`. `curl` or a few lines of Node.js can send this.',
            focus: ['api', 'sock', 'dockerd'],
            activeEdges: ['api-sock', 'sock-d'],
            nodeState: { api: { tone: 'warn', badge: 'compromised' } },
            packets: [{ path: ['api', 'sock', 'dockerd'], label: 'POST /containers', tone: 'error' }],
            inspect: [{ label: 'HTTP over the Unix socket', language: 'http', content: createRequest }],
          },
          {
            title: 'The daemon obeys',
            caption: 'The daemon can’t tell this request from Maya’s own `docker run`. It runs as root, so it creates the container exactly as asked. A second request starts it.',
            show: ['evil', 'd-evil'],
            focus: ['api', 'sock', 'dockerd', 'evil'],
            activeEdges: ['d-evil', 'sock-d', 'api-sock'],
            nodeState: { dockerd: { tone: 'warn', badge: 'did as told' }, evil: { tone: 'error', badge: 'privileged' } },
            packets: [
              { path: ['dockerd', 'evil'], label: 'create + start', tone: 'error' },
              { path: ['dockerd', 'sock', 'api'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'API response', content: lines('HTTP/1.1 201 Created', 'Content-Type: application/json', '', '{"Id":"4f7a9c2e81b3…","Warnings":[]}') }],
          },
          {
            title: 'The host’s files are wide open',
            caption: 'Inside the new container, `/host` is the host’s real filesystem, writable, as root. `chroot /host` makes it the root directory. The attacker can now read password hashes, add their own SSH key or change any service on the machine.',
            show: ['evil-host'],
            focus: ['evil', 'hostfs'],
            activeEdges: ['evil-host'],
            nodeState: { evil: { tone: 'error', badge: 'privileged' }, hostfs: { tone: 'error', badge: 'exposed' } },
            packets: [{ path: ['evil', 'hostfs'], label: 'read + write', tone: 'error' }],
            inspect: [{ label: 'Inside the new container', content: lines('$ chroot /host /bin/sh', '# id', 'uid=0(root) gid=0(root) groups=0(root)', '# ls /root/.ssh', 'authorized_keys') }],
          },
          {
            title: 'One bug, the whole machine',
            caption: 'No kernel bug was needed. A bug in one app plus one convenient mount gave the attacker every container, volume and secret on the host. The fix isn’t a clever filter: don’t give containers the socket.',
            focus: ['attacker', 'api', 'dockerd', 'evil', 'hostfs'],
            nodeState: {
              api: { tone: 'error', badge: 'compromised' },
              dockerd: { tone: 'error', badge: 'controlled' },
              evil: { tone: 'error', badge: 'privileged' },
              hostfs: { tone: 'error', badge: 'exposed' },
            },
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Would mounting the socket read-only, with `/var/run/docker.sock:/var/run/docker.sock:ro`, have stopped this attack?',
      answer: 'No. The `:ro` flag stops the container from changing the socket **file**, for example deleting it. Sending API requests through a socket isn’t a file write, so every request in the diagram still works. OWASP’s Docker cheat sheet makes the same point: a read-only socket mount doesn’t make the Docker API read-only. If a tool truly needs the Docker API, run it as a trusted, separate component, or put a filtering proxy in front of the API that allows only the calls it needs.',
    },
    {
      kind: 'text',
      text: 'Now replay the same exploit against the same image, started with the settings from this lesson. The bug is still there. Watch how little it buys the attacker.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same bug, in a hardened container',
        width: 800,
        height: 360,
        nodes: [attacker2, apiHard, dbHard, dockerd2],
        edges: [
          { id: 'at-api', from: 'attacker', to: 'api' },
          { id: 'api-db', from: 'api', to: 'db' },
        ],
        groups: [{ id: 'host', label: 'Host: app server', x: 175, y: 30, w: 615, h: 315 }],
        steps: [
          {
            title: 'The hardened settings',
            caption: 'Same image, same bug. This time the container runs as the `node` user, with a read-only root filesystem, no capabilities, `no-new-privileges`, and no socket.',
            focus: ['api'],
            inspect: [{ label: 'compose.yaml (excerpt)', language: 'yaml', content: lines('api:', '  user: node', '  read_only: true', '  tmpfs: [/tmp]', '  cap_drop: [ALL]', '  security_opt: [no-new-privileges:true]') }],
          },
          {
            title: 'The exploit still lands',
            caption: 'Hardening doesn’t fix the bug, so the attacker can still run commands. But they run as UID 1000, an ordinary user.',
            focus: ['attacker', 'api'],
            activeEdges: ['at-api'],
            nodeState: { api: { tone: 'warn', badge: 'compromised' } },
            packets: [
              { path: ['attacker', 'api'], label: 'exploit', tone: 'error' },
              { path: ['api', 'attacker'], label: 'uid=1000(node)', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Inside the container', content: lines('$ id', 'uid=1000(node) gid=1000(node) groups=1000(node)') }],
          },
          {
            title: 'No way to reach the daemon',
            caption: 'There’s no socket to find. The daemon is still on the host, but nothing inside the container can talk to it.',
            focus: ['api', 'dockerd'],
            nodeState: { api: { tone: 'warn', badge: 'compromised' }, dockerd: { tone: 'ok', badge: 'out of reach' } },
            inspect: [
              {
                label: 'Inside the container',
                content: lines('$ ls -l /var/run/docker.sock', "ls: cannot access '/var/run/docker.sock':", '    No such file or directory'),
              },
            ],
          },
          {
            title: 'Nothing can be written',
            caption: 'The attacker tries to change the app’s code so it keeps working for them after a restart. The root filesystem is read-only, and the code belongs to root anyway.',
            focus: ['api'],
            nodeState: { api: { tone: 'warn', badge: 'read-only' } },
            inspect: [
              {
                label: 'Inside the container',
                content: lines('$ touch /app/server.js', "touch: cannot touch '/app/server.js':", '    Read-only file system'),
              },
            ],
          },
          {
            title: 'No ladder to root',
            caption: 'Setuid programs are the classic way up. With `no-new-privileges`, the kernel ignores their setuid bit, so they run as `node` like everything else.',
            focus: ['api'],
            nodeState: { api: { tone: 'warn', badge: 'no setuid' } },
            inspect: [{ label: 'Inside the container', content: lines('$ grep NoNewPrivs /proc/self/status', 'NoNewPrivs:    1') }],
          },
          {
            title: 'No capabilities at all',
            caption: 'The bounding set is empty. Even if the attacker found a way to become root, there would be no capabilities to use: no changing file owners, no raw sockets, no mounting.',
            focus: ['api'],
            nodeState: { api: { tone: 'warn', badge: 'no caps' } },
            inspect: [{ label: 'Inside the container', content: lines('$ grep -E "CapEff|CapBnd" /proc/self/status', 'CapEff:    0000000000000000', 'CapBnd:    0000000000000000') }],
          },
          {
            title: 'What is still at risk',
            caption: 'Be honest about the limits. The attacker can do whatever the app itself can: read its password file and query the database, which answers as it would answer the app. Hardening keeps one bug from becoming the whole host. You still need to patch the bug and limit what the app’s database user may do.',
            focus: ['api', 'db'],
            activeEdges: ['api-db'],
            nodeState: { api: { tone: 'warn', badge: 'contained' }, db: { tone: 'warn', badge: 'app access' }, dockerd: { tone: 'ok' } },
            packets: [
              { path: ['api', 'db'], label: 'SELECT …', tone: 'error' },
              { path: ['db', 'api'], label: 'notes rows', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The visitor still got in. This time, though, the damage stays in one room.\n\n**Hardening doesn’t remove the bug. It decides how far the bug can reach.**',
    },
    { kind: 'heading', text: 'Putting it together' },
    {
      kind: 'text',
      text: 'Here are all the runtime settings in one command, and then the same settings in Compose. The host port is bound to `127.0.0.1` too, so other machines can’t reach the API unless you put a proxy in front.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'A hardened docker run for the notes API.',
      code: hardenedRun,
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'The same settings for the api service in compose.yaml.',
      code: hardenedCompose,
    },
    {
      kind: 'table',
      caption: 'Each control, what it blocks, and what it costs you.',
      columns: ['Control', 'Blocks', 'Cost'],
      rows: [
        ['Non-root user (`USER`, `--user`)', 'Using root’s power inside the container; many escape techniques that need root', 'Files the app writes must be owned by that user'],
        ['`--cap-drop ALL`', 'Every capability-based trick, even after becoming root', 'You must find and add back any capability the app really needs'],
        ['`no-new-privileges`', 'Climbing to root through setuid programs', '`su` and `sudo` stop working, which is rarely a loss in a container'],
        ['`--read-only` + `tmpfs`', 'Dropping tools, changing code, planting files', 'Every write location must be declared'],
        ['No Docker socket, no `--privileged`', 'Taking over the daemon and the host', 'Tools that manage containers need another design'],
        ['Rootless mode', 'Root on the host even after a full escape', 'Some features and setups are limited; covered below'],
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'Not every image can take every setting. The official `postgres` image, for example, starts as root, fixes the ownership of its data folder, and only then switches to its `postgres` user. Dropping all capabilities would break that first step. Harden your own services fully, and check each official image’s documentation before tightening it.',
    },
    { kind: 'heading', text: 'Securing the image itself' },
    {
      kind: 'text',
      text: 'Runtime settings limit the damage. The other half is the guard at the gate: keeping known flaws out of the image.\n\n**Start small.** Every package in the image is something that can have a CVE. A [multi-stage build](lesson:multi-stage-builds) leaves compilers and build tools behind. A slim or distroless base image ships far fewer programs; distroless images don’t even include a shell.\n\n**Scan for known vulnerabilities.** A scanner lists every package in the image, often as an SBOM (software bill of materials), and matches each one against databases of known CVEs, the way the guard checks each ID against a list. Two widely used scanners are Docker Scout, which comes with Docker Desktop, and Trivy, an open-source scanner from Aqua Security.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Scanning the notes API image. In CI, a non-zero exit code stops the pipeline before the image is pushed.',
      code: scanCommands,
    },
    {
      kind: 'text',
      text: 'A scan is a snapshot, though. New CVEs are published every day against packages that were clean yesterday, so the guard’s list keeps growing. Scan again on a schedule, and **rebuild often**: `docker build --pull` fetches the newest base image, which usually carries the fixes.\n\n**Pin what you build on.** A tag such as `node:22-slim` is a pointer that its publisher moves with every update. A digest names one exact image forever, as covered in [tags and registries](lesson:tags-and-registries). Pinning the base image by digest makes builds repeatable. The cost is that updates no longer arrive by themselves; teams use automated update pull requests to bump digests.',
    },
    {
      kind: 'code',
      language: 'dockerfile',
      caption: 'Tag versus digest in FROM. The second form is a template: fill in a real digest.',
      code: pinDigest,
    },
    {
      kind: 'text',
      text: '**Sign what you ship.** A digest proves you got exactly the bytes you asked for. It doesn’t prove who built them. Image signing adds that proof: the publisher signs the image digest, and the server checks the signature before running it. Docker recommends Sigstore’s Cosign and the Notary Project’s Notation for this. Docker’s older Docker Content Trust is being retired: Docker set December 8, 2026 as the date its Notary v1 service at notary.docker.io shuts down.\n\n**Runtime settings limit what a bug can do. A small, scanned, fresh image means fewer bugs to begin with.**',
    },
    { kind: 'heading', text: 'Rootless mode' },
    {
      kind: 'text',
      text: 'Everything so far still has a root daemon on the host. **Rootless mode** removes it. The Docker daemon and its containers run as an ordinary user, inside a user namespace. A process that fully escapes a container then lands as that ordinary user, not as root.\n\nIt differs from user-namespace remapping (`userns-remap`), where containers are mapped to unprivileged users but the daemon itself still runs as root. Rootless mode needs some host setup, such as a range of subordinate user IDs in `/etc/subuid`, and some features behave differently. It’s worth knowing for shared build machines and other hosts where the daemon itself is a big target.',
    },
    {
      kind: 'think',
      question: 'Maya’s teammate says: "Our containers run as non-root now, so we can skip the image scanning." What’s wrong with that argument?',
      answer: 'The two controls protect against different things. Running as non-root limits what an attacker can do **after** they exploit a flaw. Scanning and patching cut the number of flaws they can exploit in the first place. A vulnerable library in a non-root container can still leak the app’s data, because the app itself can read that data. In building terms, a visitor’s badge doesn’t replace the guard at the gate. Defense in depth means layering both: fewer known flaws, and less damage from the ones that remain.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'The same ideas come back in Kubernetes as a Pod’s `securityContext` (`runAsNonRoot`, `readOnlyRootFilesystem`, `allowPrivilegeEscalation: false`, dropped capabilities) and in Pod Security Standards, covered in [Namespaces and RBAC](lesson:kubernetes/namespaces-and-rbac).',
    },
  ],
  takeaways: [
    'Containers run as **root** (UID 0) by default, and without user namespaces that’s the same UID 0 the host kernel knows. Switch to a non-root user with `USER`.',
    'Linux splits root into **capabilities**. Docker keeps 14 by default; `--cap-drop ALL` plus a minimal `--cap-add` is the safe pattern.',
    '`no-new-privileges` stops setuid programs from raising privileges, and `--read-only` with a `tmpfs` stops attackers from writing files.',
    '`--privileged` and a mounted **Docker socket** each hand over the host. Access to the socket is equivalent to root.',
    'Keep images small, scan them for CVEs (for example with Docker Scout or Trivy), rebuild often, pin base images by digest and sign what you ship.',
    'Hardening limits how far a bug reaches; it doesn’t remove the bug. Patch, too.',
  ],
  explainIt:
    'By default a container’s process runs as root, and that’s the host’s UID 0, kept in check only by namespaces, a reduced capability set and seccomp. So I run apps as a non-root user, drop all capabilities, set no-new-privileges so setuid binaries can’t escalate, and make the root filesystem read-only with a tmpfs for scratch space. I never use `--privileged` or mount the Docker socket, because control of the daemon is root on the host. On the image side I use small multi-stage images, scan them for CVEs in CI, rebuild regularly to pick up base-image fixes, pin by digest and sign releases. Rootless mode goes one step further by running the daemon itself without root.',
  references: [
    {
      title: 'Docker Engine security',
      url: 'https://docs.docker.com/engine/security/',
      source: 'Docker documentation',
      note: 'Namespaces, cgroups, the daemon attack surface and capabilities, from Docker itself. Intermediate.',
    },
    {
      title: 'capabilities(7) - Linux manual page',
      url: 'https://man7.org/linux/man-pages/man7/capabilities.7.html',
      source: 'man7.org (Linux man-pages project)',
      note: 'The definitive list of capabilities and how capability sets change across exec. Reference level.',
    },
    {
      title: 'Docker Security - OWASP Cheat Sheet Series',
      url: 'https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html',
      source: 'OWASP',
      note: 'A practical checklist: the socket, users, capabilities, read-only filesystems, scanning and rootless mode.',
    },
    {
      title: 'Rootless mode',
      url: 'https://docs.docker.com/engine/security/rootless/',
      source: 'Docker documentation',
      note: 'How to run the daemon and containers without root, and the host setup it needs.',
    },
    {
      title: 'Docker Scout',
      url: 'https://docs.docker.com/scout/',
      source: 'Docker documentation',
      note: 'How Scout builds an SBOM for an image and matches it against vulnerability data.',
    },
    {
      title: 'Breaking out of Docker via runC – Explaining CVE-2019-5736',
      url: 'https://unit42.paloaltonetworks.com/breaking-docker-via-runc-explaining-cve-2019-5736/',
      source: 'Palo Alto Networks Unit 42 (2019)',
      note: 'A walkthrough of a real container escape and why root inside the container mattered. Advanced.',
    },
  ],
});
