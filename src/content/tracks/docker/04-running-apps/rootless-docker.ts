import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

const IMAGE = 'registry.example.com/acme/notes-api:1.5.1';

/* uid_map lines exactly as the kernel prints them (three right-aligned columns). */
const UID_MAP = lines('         0       1000          1', '         1     100000      65536');
const UID_MAP_CI = lines('         0       1001          1', '         1     165536      65536');

// ---------------------------------------------------------------------------
// Diagram 1: starting and reaching a container in rootless mode
// ---------------------------------------------------------------------------

const cli: DiagramNode = {
  id: 'cli',
  label: 'Maya',
  sublabel: 'docker CLI, UID 1000',
  kind: 'user',
  x: 380,
  y: 100,
  w: 190,
  info: 'Maya’s shell on build-01, logged in as her ordinary account, UID 1000. No `sudo`, and she’s not in the `docker` group.',
};

const rk: DiagramNode = {
  id: 'rk',
  label: 'RootlessKit',
  sublabel: 'runs as maya',
  kind: 'service',
  x: 380,
  y: 300,
  w: 160,
  info: 'A helper that runs as Maya on the host. It creates the user namespace, starts dockerd inside it, and forwards published ports from the host into the namespace.',
};

const dockerd: DiagramNode = {
  id: 'dockerd',
  label: 'dockerd',
  sublabel: 'root inside, 1000 outside',
  kind: 'server',
  x: 655,
  y: 100,
  w: 210,
  info: 'Maya’s own Docker daemon. Inside the user namespace it is UID 0 and can do its usual work. To the host kernel it is just another process owned by UID 1000.',
};

const ctr: DiagramNode = {
  id: 'ctr',
  label: 'notes-api',
  sublabel: 'USER node',
  kind: 'container',
  x: 655,
  y: 300,
  w: 180,
  hidden: true,
  info: 'The notes API container. Its Dockerfile sets `USER node`, so the process is UID 1000 inside the namespace, which is UID 100999 on the host. It listens on port 3000.',
};

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'build-01:8080',
  kind: 'browser',
  x: 115,
  y: 300,
  w: 160,
  info: 'A teammate opening the notes API on port 8080 of build-01 to try a review build.',
};

// ---------------------------------------------------------------------------
// Diagram 2: a container escape on a rootless host
// ---------------------------------------------------------------------------

const attacker: DiagramNode = {
  id: 'attacker',
  label: 'Attacker',
  sublabel: 'npm package',
  kind: 'user',
  x: 80,
  y: 110,
  w: 130,
  info: 'The author of a poisoned package that one team’s build pulls in. Its install script runs whatever they wrote, on the build server.',
};

const ctr2: DiagramNode = {
  id: 'ctr',
  label: 'build job',
  sublabel: 'node:22, root inside',
  kind: 'container',
  x: 330,
  y: 110,
  w: 190,
  info: 'One team’s CI job, running `npm ci` in a `node:22` container under the `ci` account’s rootless daemon. The image’s default user is root, so the job is UID 0 inside, which is UID 1001 on the host.',
};

const esc: DiagramNode = {
  id: 'esc',
  label: 'Escaped process',
  sublabel: 'host UID 1001',
  kind: 'generic',
  x: 330,
  y: 290,
  w: 180,
  hidden: true,
  info: 'The attacker’s process after breaking out of the container’s fences. The host kernel sees it as UID 1001, the ordinary `ci` account.',
};

const sysFiles: DiagramNode = {
  id: 'sys',
  label: 'System files',
  sublabel: '/etc, /usr, other users',
  kind: 'file',
  x: 620,
  y: 110,
  w: 210,
  info: 'Files owned by root or by other users: `/etc/shadow` with password hashes, programs in `/usr/bin`, other teams’ home folders.',
};

const ciFiles: DiagramNode = {
  id: 'mine',
  label: 'ci’s files',
  sublabel: 'its home, its containers',
  kind: 'file',
  x: 620,
  y: 290,
  w: 210,
  info: 'Everything UID 1001 owns: the `ci` home folder, the rootless daemon’s data in `~/.local/share/docker`, its socket, and every build container it runs.',
};

const subuidDemo = `$ id
uid=1000(maya) gid=1000(maya) groups=1000(maya)
$ grep maya /etc/subuid /etc/subgid
/etc/subuid:maya:100000:65536
/etc/subgid:maya:100000:65536

# Inside any container of Maya's rootless daemon
$ docker run --rm alpine cat /proc/self/uid_map
${UID_MAP}`;

const bindMountDemo = `$ mkdir "$PWD/shared"
$ docker run --rm -v "$PWD/shared:/data" alpine touch /data/a.txt

# Inside the container, the file belongs to root
$ docker run --rm -v "$PWD/shared:/data" alpine stat -c '%u:%g %n' /data/a.txt
0:0 /data/a.txt

# On the host, the same file belongs to maya
$ stat -c '%u:%g %n' shared/a.txt
1000:1000 shared/a.txt`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Acme’s build server, `build-01`, runs CI jobs for three teams. Every job builds and tests images, so every job needs Docker. Today that means one Docker daemon running as root, and a `ci` account in the `docker` group.\n\nDuring a security review, the reviewer asks one question: "So any job that can run `docker` is root on this machine?" Maya knows the answer from [Container Security](lesson:container-security). Yes. A careless build script, or a poisoned dependency inside one, can ask the root daemon for a privileged container with the host’s disk mounted. And even with no mistakes at all, a container escape bug lands as root.\n\nMaya can’t take Docker away from the build server. But what if the daemon itself were never root?',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The manager’s master key and your own flat',
      text: 'In many housing societies, the manager holds a master key to every flat. Ask the manager for something, and they can open any door for you. That’s convenient, and that’s the problem: whoever can give the manager orders can get into any flat.\n\nNow picture renting your own flat instead. Inside it, you’re in charge. You can call yourself the owner and hand out room keys to guests. The society office has given you a block of guest pass numbers, say 100000 to 165535, that only you may use. To the building, your guests are just pass holders from your block, and you’re just the resident of flat 304. If a guest climbs out of the window, they’re standing in the corridor with no key to any other flat.',
    },
    {
      kind: 'table',
      caption: 'Each part of the society has a partner in rootless Docker.',
      columns: ['In the society', 'In rootless Docker'],
      rows: [
        ['The manager with a master key', 'A Docker daemon running as root'],
        ['Your rented flat', 'A user namespace'],
        ['Being "owner" inside your flat', 'Container root: UID 0 inside, Maya’s UID 1000 outside'],
        ['Your block of guest pass numbers', 'Subordinate IDs in `/etc/subuid`, such as 100000–165535'],
        ['The society office stamping passes', '`newuidmap` and `newgidmap`, which allow only your own block'],
        ['A guest climbing out to the corridor', 'A container escape that lands as an ordinary user'],
      ],
    },
    {
      kind: 'text',
      text: '**Rootless mode doesn’t guard the master key better. It throws the master key away.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'User namespace', meaning: 'A Linux namespace with its own numbering of user and group IDs. A process can be UID 0 inside it and an ordinary UID outside.' },
        { term: 'UID mapping', meaning: 'The table that says which ID inside a user namespace is which ID on the host.' },
        { term: 'Subordinate IDs', meaning: 'A block of host user IDs set aside for one account, listed in `/etc/subuid` (and group IDs in `/etc/subgid`).' },
        { term: 'Rootless mode', meaning: 'Running the Docker daemon and its containers as an ordinary user, inside a user namespace.' },
        { term: 'RootlessKit', meaning: 'The helper that sets up the user namespace for rootless Docker and forwards ports into it.' },
        { term: 'userns-remap', meaning: 'A daemon setting that maps containers to unprivileged host IDs while the daemon itself still runs as root.' },
      ],
    },
    { kind: 'heading', text: 'Where root still lives' },
    {
      kind: 'text',
      text: 'Container Security hardened the containers: a non-root user, no capabilities, a read-only filesystem. All good. But look at what’s left. The daemon, `dockerd`, still runs as root. Anyone who can talk to its socket can ask it for anything, which is why the `docker` group is as good as root. And by default there’s no user namespace, as [Namespaces and Cgroups](lesson:namespaces-and-cgroups) showed, so UID 0 in a container is UID 0 to the host kernel.\n\nOn Maya’s laptop that’s fine: she’s the only user, and she already has `sudo`. On a shared build server, it means three teams’ jobs all hold the master key.\n\n**Hardening limits what a container can do. It doesn’t change who the daemon is.**',
    },
    { kind: 'heading', text: 'User namespaces: root that counts only at home' },
    {
      kind: 'text',
      text: 'The tool that fixes this is the one namespace Docker leaves out by default. The Linux manual says a user namespace lets a process have "a normal unprivileged user ID outside a user namespace" while having "a user ID of 0 inside the namespace".\n\nRoot inside still gets its powers, but only over things the namespace owns. The manual is precise about it: a capability inside a user namespace works "only on resources governed by that namespace". Container root can change file owners inside its own filesystem. It can’t load a kernel module or read a root-owned file on the host.\n\nWhich inside ID is which outside ID is written in a small table, the **UID mapping**. Each line has three numbers: the first ID inside, the first ID outside, and how many IDs in a row.',
    },
    {
      kind: 'text',
      text: 'Linux normally lets any user create a user namespace and map one ID: their own. Mapping a whole range needs permission, because those host IDs must belong to you and nobody else. That permission lives in `/etc/subuid` and `/etc/subgid`. Each line gives an account a block of **subordinate IDs**. Two small trusted helpers, `newuidmap` and `newgidmap`, write the mapping, and they allow only the block listed for you, like the society office stamping passes.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Maya’s block of subordinate IDs, and the mapping her rootless containers get.',
      code: subuidDemo,
    },
    {
      kind: 'text',
      text: '**What just happened.** Maya is UID 1000, and she owns the block of 65,536 IDs starting at 100000. The mapping has two lines. The first says inside ID 0 is outside ID 1000, for one ID: container root is Maya. The second says inside IDs from 1 onward are outside IDs from 100000 onward, for 65,536 IDs. Docker’s documentation spells out the rule: container UID 0 maps to the user running rootless Docker, and container UID `n` maps to the first subordinate ID plus `n − 1`.',
    },
    {
      kind: 'table',
      caption: 'Where container users land on the host, for Maya’s rootless daemon.',
      columns: ['Inside the container', 'On the host', 'Why'],
      rows: [
        ['UID 0 (root)', 'UID 1000 (maya)', 'The first line of the mapping'],
        ['UID 1', 'UID 100000', 'The start of Maya’s subordinate block'],
        ['UID 1000 (`node` in the Node.js images)', 'UID 100999', '100000 + 1000 − 1'],
        ['UID 65536', 'UID 165535', 'The last ID in the block'],
        ['UID 70000', 'Not mapped', 'Outside the block, so it can’t be used'],
      ],
    },
    {
      kind: 'text',
      text: 'The mapping shows up the moment you share files with the host. Here’s a bind mount on Maya’s rootless daemon.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'One file, two owners, depending on who is looking.',
      code: bindMountDemo,
    },
    {
      kind: 'text',
      text: '**What just happened.** Container root created `a.txt`. Inside, `stat` reports owner 0, root. On the host it reports 1000, Maya. Same file, same bytes, two numbering systems. Docker’s docs point out the practical side: in rootless mode, files your host user owns appear as owned by root inside the container. If the app runs as `node`, it’s UID 100999 on the host, and a folder owned by Maya won’t be writable for it unless you arrange that.\n\n**Inside the namespace, you can be root. Outside it, the kernel only sees the number you were mapped to.**',
    },
    { kind: 'heading', text: 'Rootless mode, end to end' },
    {
      kind: 'text',
      text: 'Rootless mode puts the whole Docker engine inside such a namespace. Docker’s docs describe it in one line: it runs the Docker daemon and containers inside a user namespace. Here’s what happens when Maya starts notes-api on build-01, and when a teammate opens it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Starting and reaching a container in rootless mode',
        width: 800,
        height: 400,
        nodes: [cli, rk, dockerd, ctr, browser],
        edges: [
          { id: 'rk-d', from: 'rk', to: 'dockerd' },
          { id: 'cli-d', from: 'cli', to: 'dockerd' },
          { id: 'd-ctr', from: 'dockerd', to: 'ctr' },
          { id: 'b-rk', from: 'browser', to: 'rk' },
          { id: 'rk-ctr', from: 'rk', to: 'ctr' },
        ],
        groups: [{ id: 'userns', label: 'Maya’s user namespace', x: 535, y: 30, w: 250, h: 355 }],
        steps: [
          {
            title: 'RootlessKit builds the flat',
            caption: 'When Maya’s daemon starts, RootlessKit runs as Maya on the host. It creates a user namespace, has `newuidmap` write the mapping from her block, and starts dockerd inside.',
            focus: ['rk', 'dockerd'],
            activeEdges: ['rk-d'],
            nodeState: { rk: { badge: 'UID 1000' }, dockerd: { tone: 'busy', badge: 'UID 0 inside' } },
            packets: [{ path: ['rk', 'dockerd'], label: 'start dockerd', tone: 'data' }],
            inspect: [{ label: 'dockerd’s UID mapping', content: `$ cat /proc/$(pgrep -u maya -x dockerd)/uid_map\n${UID_MAP}` }],
          },
          {
            title: 'The CLI finds Maya’s daemon',
            caption: 'Maya runs `docker run`. Her CLI talks to her own daemon’s socket, under `/run/user/1000`, not the system socket in `/var/run`. No `docker` group, no `sudo`.',
            focus: ['cli', 'dockerd'],
            activeEdges: ['cli-d'],
            packets: [{ path: ['cli', 'dockerd'], label: 'POST /containers' }],
            inspect: [
              {
                label: 'Maya’s terminal',
                content: `$ echo $DOCKER_HOST\nunix:///run/user/1000/docker.sock\n$ docker run -d --name api -p 8080:3000 \\\n    ${IMAGE}`,
              },
            ],
          },
          {
            title: 'dockerd starts the container',
            caption: 'The daemon creates and starts the container the usual way, inside the namespace, and answers the CLI. The API process starts as `node`, the user its Dockerfile asks for.',
            show: ['ctr'],
            focus: ['cli', 'dockerd', 'ctr'],
            activeEdges: ['d-ctr', 'cli-d'],
            nodeState: { ctr: { tone: 'ok', badge: 'running' } },
            packets: [
              { path: ['dockerd', 'ctr'], label: 'create + start', tone: 'data' },
              { path: ['dockerd', 'cli'], label: 'container ID', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Who is it, really?',
            caption: 'Inside, the API runs as `node`, UID 1000. On the host, `ps` shows the same process as UID 100999, a number from Maya’s block that owns nothing at all. Container root would be Maya herself.',
            focus: ['ctr'],
            nodeState: { ctr: { tone: 'ok', badge: 'UID 100999', note: 'UID 1000 inside = 100999 outside' } },
            inspect: [
              { label: 'Inside the container', content: '$ docker exec api id\nuid=1000(node) gid=1000(node) groups=1000(node)' },
              { label: 'On the host', content: '$ ps -o user= -p $(pgrep -f server.js)\n100999' },
            ],
          },
          {
            title: 'Publishing port 8080',
            caption: 'The container is on a network inside the namespace, which the host can’t reach directly. So for `-p 8080:3000`, RootlessKit opens port 8080 on the host, as Maya, and will forward what arrives there into the namespace.',
            focus: ['dockerd', 'rk'],
            activeEdges: ['rk-d'],
            nodeState: { rk: { tone: 'ok', badge: 'listening :8080' } },
            packets: [{ path: ['dockerd', 'rk'], label: 'expose 8080', tone: 'event' }],
          },
          {
            title: 'A request comes in',
            caption: 'A teammate opens build-01:8080. RootlessKit accepts the connection and passes it into the namespace, to port 3000 in the container. The answer travels back the same way.',
            focus: ['browser', 'rk', 'ctr'],
            activeEdges: ['b-rk', 'rk-ctr'],
            nodeState: { rk: { tone: 'ok', badge: 'listening :8080' } },
            packets: [
              { path: ['browser', 'rk', 'ctr'], label: 'GET /notes' },
              { path: ['ctr', 'rk', 'browser'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'The path of the request', language: 'text', content: 'browser -> build-01:8080    (RootlessKit, as maya)\n        -> namespace network -> notes-api:3000' }],
          },
          {
            title: 'Port 80 is off limits',
            caption: 'Maya tries `-p 80:3000`. Linux reserves ports below 1024 for privileged processes, and RootlessKit runs as plain Maya, so it can’t open port 80. The daemon passes the error back and says why.',
            focus: ['cli', 'dockerd', 'rk'],
            activeEdges: ['cli-d'],
            nodeState: { dockerd: { tone: 'warn', badge: 'port 80 refused' }, rk: { tone: 'error', badge: 'can’t bind :80' } },
            packets: [
              { path: ['cli', 'dockerd'], label: 'run -p 80:3000' },
              { path: ['dockerd', 'cli'], label: 'cannot expose 80', tone: 'error', delay: 1 },
            ],
            inspect: [
              {
                label: 'Error (shortened)',
                content: 'docker: Error response from daemon: driver failed\n  programming external connectivity on endpoint …:\n  cannot expose privileged port 80, you might need to\n  add … or choose a larger port number (>= 1024):\n  listen tcp 0.0.0.0:80: bind: permission denied.',
              },
            ],
          },
          {
            title: 'Docker without the master key',
            caption: 'The daemon and the port forwarder run as Maya, UID 1000, and the app as UID 100999. Maya got a working Docker, and nobody handed her root to do it.',
            focus: ['cli', 'rk', 'dockerd', 'ctr', 'browser'],
            nodeState: { rk: { tone: 'ok', badge: 'UID 1000' }, dockerd: { tone: 'ok', badge: 'UID 1000' }, ctr: { tone: 'ok', badge: 'UID 100999' } },
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'In rootless mode, container root is Maya’s own UID 1000. Doesn’t that mean a compromised container can do anything Maya can?',
      answer: 'Inside its fences, it can touch only what’s mounted into it. After a full escape, though, yes: it acts as UID 1000, with access to Maya’s home folder, her SSH keys and every container her daemon runs. That’s far less than root, but it isn’t nothing. On a shared server, run the rootless daemon under a dedicated account that owns nothing else, such as a `ci` user with no login, rather than a person’s account.',
    },
    { kind: 'heading', text: 'Setting it up' },
    {
      kind: 'text',
      text: 'Setup has two parts. An administrator prepares the host once. Then each user starts their own daemon, without `sudo`.\n\nThe host needs `newuidmap` and `newgidmap`, which most distributions ship in a package called `uidmap`. It also needs a block of at least 65,536 subordinate IDs for the account in both `/etc/subuid` and `/etc/subgid`. If `/etc/subuid` exists, `useradd` usually adds a block of exactly that size when it creates an account. The setup script comes in the `docker-ce-rootless-extras` package, which is usually installed next to the engine from Docker’s own packages.\n\nOne Ubuntu detail: from 24.04 on, only programs with an AppArmor profile that allows it may create user namespaces. Ubuntu already includes such a profile for the RootlessKit that Docker’s package installs, so nothing extra is needed here.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Setting up rootless Docker for the ci account (UID 1001) on build-01, an Ubuntu server.',
      code: `# As an administrator: the ID helpers, and check the account's block
sudo apt-get install -y uidmap
grep '^ci:' /etc/subuid /etc/subgid
# Keep ci's services running even when nobody is logged in as ci
sudo loginctl enable-linger ci

# As the ci user, no sudo: install, start and enable the rootless daemon
dockerd-rootless-setuptool.sh install

# The script prints this line; tools that read DOCKER_HOST need it
export DOCKER_HOST=unix:///run/user/1001/docker.sock`,
    },
    {
      kind: 'text',
      text: 'The script installs the daemon as a **systemd user service**, starts it and enables it, so `systemctl --user restart docker` restarts it. It also creates a CLI context named `rootless` and switches to it. `loginctl enable-linger` matters on a server: without it, a user’s services start only when they log in and stop when they log out. Everything lives in the account’s home now. Images and containers go in `~/.local/share/docker`, and daemon settings in `~/.config/docker`.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Checking which daemon the CLI is talking to (output trimmed).',
      code: `$ docker info
Client:
 Context:    rootless
…
Server:
 Security Options:
  seccomp
   Profile: builtin
  rootless
  cgroupns`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The client uses the `rootless` context, and the server lists `rootless` among its security options. If you see neither, the CLI is still talking to the system daemon.\n\n**One-time host setup by an admin, then every user runs their own daemon.**',
    },
    { kind: 'heading', text: 'What changes' },
    {
      kind: 'text',
      text: 'Rootless mode is the real Docker engine, so images, Dockerfiles and Compose files all work. What changes comes from one fact: nothing has root on the host, so anything that normally needs it works differently or not at all.\n\n**Low ports.** You saw it in the diagram. Use a high host port such as 8080 and put a reverse proxy in front if you need port 80. Docker’s docs list two host-wide alternatives: give the `rootlesskit` binary the `CAP_NET_BIND_SERVICE` capability, or set `net.ipv4.ip_unprivileged_port_start=0` in `/etc/sysctl.conf`. Both are admin decisions for the whole machine.\n\n**Networking.** A normal daemon builds bridges and firewall rules in the host’s kernel. Rootless mode can’t, so container traffic leaves the namespace through a network stack that runs as an ordinary program. If **slirp4netns** is installed, that’s the default. Docker’s troubleshooting guide compares the other choices, such as **pasta**. The docs are honest about the cost: a TCP/IP stack in user mode is generally slower than the one in the kernel.',
    },
    {
      kind: 'text',
      text: '**Resource limits.** Flags such as `--memory`, `--cpus` and `--pids-limit` work through cgroups, which you met in [Namespaces and Cgroups](lesson:namespaces-and-cgroups). In rootless mode they work only on a host with cgroup v2 and systemd, because systemd must hand part of the cgroup tree to the user. Docker’s docs say that typically only the `memory` and `pids` controllers are handed over by default. On a cgroup v1 host, the flags are ignored.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Checking that limits will work for the ci account’s rootless daemon.',
      code: `$ docker info --format '{{.CgroupDriver}} {{.CgroupVersion}}'
systemd 2

# Which cgroup controllers systemd has delegated to UID 1001
$ cat /sys/fs/cgroup/user.slice/user-1001.slice/user@1001.service/cgroup.controllers
memory pids`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The daemon uses the systemd cgroup driver on cgroup v2, so limits can work. If the driver showed `none`, they wouldn’t. Only `memory` and `pids` are delegated, so `--memory` and `--pids-limit` work, but `--cpus` needs the `cpu` controller, which an admin can delegate with a systemd drop-in.',
    },
    {
      kind: 'table',
      caption: 'The same request on a normal daemon and on a rootless one.',
      columns: ['You ask for', 'Normal (rootful) daemon', 'Rootless daemon'],
      rows: [
        ['`-p 80:3000`', 'Works', 'Refused: ports below 1024 need an admin change'],
        ['Container networking', 'Kernel bridge and firewall rules', 'User-mode network stack (slirp4netns by default); slower'],
        ['`--memory`, `--cpus`, `--pids-limit`', 'Work on cgroup v1 or v2', 'Need cgroup v2 and systemd, plus delegated controllers'],
        ['`--privileged`, `--cap-add`', 'Real power over the host', 'Power only inside the user namespace'],
        ['AppArmor, checkpoint and restore, overlay networks, SCTP ports', 'Supported', 'Not supported'],
        ['Where images live', '`/var/lib/docker`', '`~/.local/share/docker`'],
      ],
    },
    {
      kind: 'text',
      text: '**Rootless trades a few conveniences for the one property that matters most: no root anywhere.**',
    },
    { kind: 'heading', text: 'The escape that lands as nobody special' },
    {
      kind: 'text',
      text: 'Now back to the reviewer’s worry. build-01 now runs its CI jobs under a rootless daemon owned by `ci`, UID 1001, a dedicated account with block 165536–231071. One team’s build pulls in a poisoned npm package. Build containers often run as root: `node:22` does unless told otherwise. And assume the worst: the attacker also has a bug that breaks out of the container’s fences.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A container escape on a rootless host',
        width: 800,
        height: 380,
        nodes: [attacker, ctr2, esc, sysFiles, ciFiles],
        edges: [
          { id: 'at-ctr', from: 'attacker', to: 'ctr' },
          { id: 'ctr-esc', from: 'ctr', to: 'esc', hidden: true },
          { id: 'esc-sys', from: 'esc', to: 'sys', hidden: true },
          { id: 'esc-mine', from: 'esc', to: 'mine', hidden: true },
        ],
        groups: [{ id: 'host', label: 'Host: build-01, rootless Docker as ci', x: 175, y: 30, w: 615, h: 335 }],
        steps: [
          {
            title: 'A poisoned package runs',
            caption: 'The job runs `npm ci`, and the bad package’s install script runs with it. The script reports back to its author. It’s running as root.',
            focus: ['attacker', 'ctr'],
            activeEdges: ['at-ctr'],
            nodeState: { ctr: { tone: 'warn', badge: 'compromised' } },
            packets: [
              { path: ['attacker', 'ctr'], label: 'install script', tone: 'error' },
              { path: ['ctr', 'attacker'], label: 'uid=0(root)', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Inside the container', content: '$ id\nuid=0(root) gid=0(root) groups=0(root)' }],
          },
          {
            title: 'Root, but only in here',
            caption: 'One look at the mapping shows the catch. This root is UID 1001 on the host, and its capabilities only work on things the namespace owns.',
            focus: ['ctr'],
            nodeState: { ctr: { tone: 'warn', badge: 'root in userns' } },
            inspect: [{ label: 'Inside the container', content: `$ cat /proc/self/uid_map\n${UID_MAP_CI}` }],
          },
          {
            title: 'Suppose they break out',
            caption: 'Now assume a kernel or runtime bug lets the script escape the container’s namespaces. Its process is on the host, and the kernel sees it as UID 1001, the `ci` account.',
            show: ['esc', 'ctr-esc'],
            focus: ['ctr', 'esc'],
            activeEdges: ['ctr-esc'],
            nodeState: { esc: { tone: 'warn', badge: 'UID 1001' } },
            packets: [{ path: ['ctr', 'esc'], label: 'escape', tone: 'error' }],
            inspect: [{ label: 'On the host, after the escape', content: '$ id\nuid=1001(ci) gid=1001(ci) groups=1001(ci)' }],
          },
          {
            title: 'The password file says no',
            caption: 'A typical first grab is `/etc/shadow`, the password hashes. It belongs to root and isn’t readable by others, so the kernel refuses.',
            show: ['esc-sys'],
            focus: ['esc', 'sys'],
            activeEdges: ['esc-sys'],
            nodeState: { esc: { tone: 'warn', badge: 'UID 1001' }, sys: { tone: 'ok', badge: 'denied' } },
            packets: [
              { path: ['esc', 'sys'], label: 'read /etc/shadow', tone: 'error' },
              { path: ['sys', 'esc'], label: 'Permission denied', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'On the host', content: '$ cat /etc/shadow\ncat: /etc/shadow: Permission denied' }],
          },
          {
            title: 'System programs say no',
            caption: 'Next, plant a back door by replacing a system program, such as the `runc` binary that starts containers. It belongs to root too.',
            focus: ['esc', 'sys'],
            activeEdges: ['esc-sys'],
            nodeState: { esc: { tone: 'warn', badge: 'UID 1001' }, sys: { tone: 'ok', badge: 'denied' } },
            packets: [
              { path: ['esc', 'sys'], label: 'write runc', tone: 'error' },
              { path: ['sys', 'esc'], label: 'Permission denied', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'On the host', content: "$ cp ./implant /usr/bin/runc\ncp: cannot create regular file '/usr/bin/runc':\n    Permission denied" }],
          },
          {
            title: 'What it can still reach',
            caption: 'Be honest about the limits. UID 1001 owns the `ci` home folder, the rootless daemon’s data and socket, and every build container it runs. All of that is open to the attacker.',
            show: ['esc-mine'],
            focus: ['esc', 'mine'],
            activeEdges: ['esc-mine'],
            nodeState: { esc: { tone: 'warn', badge: 'UID 1001' }, mine: { tone: 'error', badge: 'exposed' } },
            packets: [{ path: ['esc', 'mine'], label: 'read + write', tone: 'error' }],
            inspect: [{ label: 'Owned by ci, so reachable', language: 'text', content: '/home/ci                      home folder, CI secrets\n~/.local/share/docker         images, volumes\n/run/user/1001/docker.sock    its daemon' }],
          },
          {
            title: 'One account, not the whole machine',
            caption: 'On a rootful host, this escape would have been root. Here it’s one ordinary account that owns nothing but CI work. Maya’s files, other users and the system stay out of reach.',
            focus: ['ctr', 'esc', 'sys', 'mine'],
            nodeState: { esc: { tone: 'warn', badge: 'UID 1001' }, sys: { tone: 'ok', badge: 'safe' }, mine: { tone: 'error', badge: 'exposed' } },
            inspect: [{ label: 'Where an escape lands', language: 'text', content: 'rootful daemon    UID 0     the whole host\nrootless daemon   UID 1001  one account' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The guest climbed out of the window and found a locked corridor.\n\n**Rootless mode doesn’t stop the escape. It decides who the escapee becomes.**',
    },
    { kind: 'heading', text: 'userns-remap: the halfway option' },
    {
      kind: 'text',
      text: 'Docker has an older setting that also uses user namespaces, called `userns-remap`. Here the daemon stays root, but each container runs in a user namespace mapped to an unprivileged block of IDs. Docker’s docs are direct about the difference: with `userns-remap`, the Docker daemon still runs as root.\n\nThe mapping is different too. With the value `default`, Docker creates a user and group called `dockremap` and uses its block in `/etc/subuid`. Container UID 0 maps to the first ID of that block, and container UID `n` to that first ID plus `n`. So container root is never even the account that set it up.',
    },
    {
      kind: 'code',
      language: 'json',
      filename: '/etc/docker/daemon.json',
      caption: 'Turning on userns-remap for the whole system daemon. Restart the daemon afterwards.',
      code: `{
  "userns-remap": "default"
}`,
    },
    {
      kind: 'text',
      text: 'It has its own costs. Docker’s docs list what doesn’t mix with it: sharing the host’s PID or network namespace (`--pid=host`, `--network=host`), and `--privileged` unless you also pass `--userns=host`, which turns remapping off for that one container. Volume ownership has to be arranged in advance, because container UIDs land on unfamiliar host numbers.',
    },
    {
      kind: 'table',
      caption: 'Three ways to run the same container.',
      columns: ['', 'Default', 'userns-remap', 'Rootless mode'],
      rows: [
        ['The daemon runs as', 'root', 'root', 'An ordinary user'],
        ['Container root on the host is', 'UID 0', 'An unprivileged ID from `dockremap`’s block', 'The user who runs the daemon'],
        ['A container escape lands as', 'root', 'An unprivileged ID', 'That ordinary user'],
        ['Access to the daemon’s socket', 'Equals root', 'Still equals root', 'Equals that user'],
        ['Main costs', 'None, and no protection', 'Host namespaces and `--privileged` limited; volume ownership', 'Low ports, slower networking, cgroup v2 needed for limits'],
      ],
    },
    {
      kind: 'think',
      question: 'Neha suggests `userns-remap` for build-01 instead, because it "does the same thing with less fuss": normal ports and kernel networking. Is she right?',
      answer: 'Half right. `userns-remap` does protect against container escapes: an escapee lands as an unprivileged ID, and it keeps kernel networking and low ports. But the daemon is still root, and the socket still hands out root to anyone who can use it. On build-01, the risk the reviewer raised was exactly that: three teams’ jobs can all give the daemon orders. Only rootless mode removes root from the daemon itself, so it’s the better fit there. On a single-purpose server where only admins touch the socket, `userns-remap` can be a fair trade.',
    },
    { kind: 'heading', text: 'Podman, briefly' },
    {
      kind: 'text',
      text: 'You’ll often hear Podman mentioned next to rootless containers. Podman is an open-source container tool that describes itself as daemonless. There’s no long-running engine: the `podman` command sets up each container itself, through an OCI runtime such as runc or crun. It can run containers as an ordinary user too, using the same user namespaces and the same `/etc/subuid` blocks you saw here.\n\nIts command line copies Docker’s on purpose. Podman’s docs say most users can simply alias Docker to Podman, and images built by either tool run on both, because both follow the OCI standards. If a team wants rootless containers without running a daemon at all, Podman is the usual choice.\n\n**Whichever tool you pick, the goal is the same: a container escape should land on an ordinary user.**',
    },
  ],
  takeaways: [
    'A normal Docker daemon runs as root, so its socket and any container escape lead to root on the host. Hardening containers doesn’t change that.',
    'A **user namespace** gives a process its own IDs: root inside, an ordinary user outside, with capabilities that work only on what the namespace owns.',
    '`/etc/subuid` and `/etc/subgid` give each account a block of host IDs. In rootless mode, container root maps to the user, and container UID `n` to the block’s start plus `n − 1`.',
    '**Rootless mode** runs the daemon and its containers as an ordinary user. You set it up with `dockerd-rootless-setuptool.sh install`, after an admin adds `uidmap` and the ID blocks.',
    'It costs a few conveniences: no ports below 1024 by default, slower user-mode networking through RootlessKit, and resource limits only with cgroup v2 and systemd.',
    '`userns-remap` protects against escapes but keeps a root daemon. Podman runs rootless containers with no daemon at all.',
  ],
  explainIt:
    'A normal Docker daemon runs as root, so anyone who can reach its socket, or any process that escapes a container, ends up as root on the host. Rootless mode removes that root. RootlessKit, running as an ordinary user, creates a user namespace and starts dockerd inside it, so the daemon is UID 0 inside but that user’s UID outside. Other container IDs map onto a block of subordinate IDs from `/etc/subuid`, written by the `newuidmap` helper. The trade-offs are that ports below 1024 need an admin change, networking goes through a slower user-mode stack such as slirp4netns, and resource limits need cgroup v2 with systemd. `userns-remap` is the halfway option, because its daemon stays root. On shared CI servers, I run rootless Docker under a dedicated account.',
  references: [
    {
      title: 'Rootless mode',
      url: 'https://docs.docker.com/engine/security/rootless/',
      source: 'Docker Docs',
      note: 'Prerequisites, installation with dockerd-rootless-setuptool.sh, and how to check it’s working.',
    },
    {
      title: 'Troubleshooting',
      url: 'https://docs.docker.com/engine/security/rootless/troubleshoot/',
      source: 'Docker Docs',
      note: 'Known limitations, the network driver options and the errors you’ll meet first, such as privileged ports.',
    },
    {
      title: 'UID/GID mapping',
      url: 'https://docs.docker.com/engine/security/rootless/uid-gid-mapping/',
      source: 'Docker Docs',
      note: 'Exactly how rootless mode and userns-remap map container IDs to host IDs.',
    },
    {
      title: 'Isolate containers with a user namespace',
      url: 'https://docs.docker.com/engine/security/userns-remap/',
      source: 'Docker Docs',
      note: 'Setting up userns-remap, the dockremap user and the features it rules out.',
    },
    {
      title: 'user_namespaces(7) - Linux manual page',
      url: 'https://man7.org/linux/man-pages/man7/user_namespaces.7.html',
      source: 'man7.org (Linux man-pages project)',
      note: 'The kernel feature underneath: ID mappings, and capabilities that work only inside the namespace. Advanced.',
    },
    {
      title: 'Podman documentation',
      url: 'https://docs.podman.io/en/latest/',
      source: 'Podman project',
      note: 'The daemonless, Docker-compatible alternative that runs containers as an ordinary user.',
    },
  ],
});
