import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const IMAGE = 'registry.example.com/acme/notes-api:1.4.2';

/* ---------- Diagram 1: the default bridge network ---------- */

const bInternet: DiagramNode = {
  id: 'internet',
  label: 'Internet',
  kind: 'internet',
  x: 70,
  y: 190,
  w: 110,
  info: 'Everything outside the Docker host: package registries, other APIs, your users.',
};

const bEth0: DiagramNode = {
  id: 'eth0',
  label: 'Host eth0',
  sublabel: '192.168.1.50',
  kind: 'server',
  x: 230,
  y: 190,
  w: 130,
  info: 'The host’s real network interface, with the host’s own IP address. Every packet between a container and the outside world passes through it.',
};

const bDocker0: DiagramNode = {
  id: 'docker0',
  label: 'docker0',
  sublabel: '172.17.0.1/16',
  kind: 'loadbalancer',
  x: 410,
  y: 190,
  w: 150,
  info: 'A **Linux bridge**: a virtual network switch inside the host’s kernel, and the intercom every container plugs into. Docker creates it at startup for the default `bridge` network. Its address, `172.17.0.1`, is the gateway for every container on that network.',
};

const bVethA: DiagramNode = {
  id: 'vethA',
  label: 'veth9c2e',
  sublabel: 'host end',
  kind: 'generic',
  x: 560,
  y: 110,
  w: 110,
  hidden: true,
  info: 'The host end of a **veth pair**, plugged into `docker0`. Whatever goes in here comes out of `eth0` inside the `notes-api` container, and the other way around. Real names look like `veth9c2e4f1`.',
};

const bApi: DiagramNode = {
  id: 'api',
  label: 'notes-api',
  sublabel: '172.17.0.2',
  kind: 'container',
  x: 720,
  y: 110,
  w: 130,
  hidden: true,
  info: `The \`notes-api\` container, from \`${IMAGE}\`. It has its own network namespace, so it sees only its own interfaces: \`lo\` and \`eth0\`.`,
};

const bVethB: DiagramNode = {
  id: 'vethB',
  label: 'veth41d7',
  sublabel: 'host end',
  kind: 'generic',
  x: 560,
  y: 270,
  w: 110,
  hidden: true,
  info: 'The host end of a second veth pair, for the `redis` container. Every container on the bridge gets its own pair.',
};

const bRedis: DiagramNode = {
  id: 'redis',
  label: 'redis',
  sublabel: '172.17.0.3',
  kind: 'cache',
  x: 720,
  y: 270,
  w: 130,
  hidden: true,
  info: 'A Redis 7 container (`redis:7`) on the same default bridge. It listens on port 6379.',
};

/* ---------- Diagram 2: a published port ---------- */

const pLaptop: DiagramNode = {
  id: 'laptop',
  label: 'Maya’s laptop',
  sublabel: '192.168.1.30',
  kind: 'browser',
  x: 90,
  y: 160,
  w: 150,
  info: 'Another machine on the same office network. It knows only the host’s address, `192.168.1.50`, and has no idea containers exist.',
};

const pEth0: DiagramNode = {
  id: 'eth0',
  label: 'Host eth0',
  sublabel: 'port 8080',
  kind: 'server',
  x: 285,
  y: 160,
  w: 130,
  info: 'The host’s network interface: the building’s gate. Packets for `192.168.1.50:8080` arrive here.',
};

const pNat: DiagramNode = {
  id: 'nat',
  label: 'NAT rules',
  sublabel: 'iptables nat table',
  kind: 'gateway',
  x: 475,
  y: 160,
  w: 170,
  info: 'The guard’s list: rules in the Linux kernel’s packet filter (netfilter) that rewrite addresses. Docker adds one rule per published port. The kernel applies them to each packet; no Docker process sits in the path.',
};

const pApi: DiagramNode = {
  id: 'api',
  label: 'notes-api',
  sublabel: '172.17.0.2:3000',
  kind: 'container',
  x: 700,
  y: 160,
  w: 150,
  info: 'The container. The Node.js process listens on port 3000 on the container’s own `eth0`. Packets reach it through `docker0` and its veth pair, drawn here as one line.',
};

/* ---------- Diagram 3: DNS on a user-defined network ---------- */

const dApi: DiagramNode = {
  id: 'api',
  label: 'notes-api',
  sublabel: '172.18.0.3',
  kind: 'container',
  x: 150,
  y: 190,
  w: 140,
  hidden: true,
  info: 'The API container. Its code connects to the host name `postgres`, read from the `DB_HOST` environment variable. It never needs to know an IP address.',
};

const dDns: DiagramNode = {
  id: 'dns',
  label: 'Embedded DNS',
  sublabel: '127.0.0.11',
  kind: 'dns',
  x: 400,
  y: 80,
  w: 150,
  hidden: true,
  info: 'Docker’s built-in DNS server for containers on user-defined networks: the intercom’s list of names. Containers reach it at `127.0.0.11`. It knows the name and IP address of every container on the networks the asking container is attached to.',
};

const dUpstream: DiagramNode = {
  id: 'upstream',
  label: 'Host DNS servers',
  sublabel: 'from the host config',
  kind: 'dns',
  x: 650,
  y: 80,
  w: 180,
  hidden: true,
  info: 'The DNS servers the host itself uses. The embedded DNS server forwards any name it doesn’t own to them.',
};

const dBridge: DiagramNode = {
  id: 'bridge',
  label: 'notes-net',
  sublabel: 'bridge br-5d9a0c3e7f21',
  kind: 'loadbalancer',
  x: 400,
  y: 280,
  w: 190,
  hidden: true,
  info: 'A user-defined bridge network. On the host it’s a Linux bridge named `br-` plus the first 12 characters of the network ID. It works like `docker0`, with its own subnet, `172.18.0.0/16`.',
};

const dPg: DiagramNode = {
  id: 'pg',
  label: 'postgres',
  sublabel: '172.18.0.2',
  kind: 'database',
  x: 650,
  y: 190,
  w: 140,
  hidden: true,
  info: 'A PostgreSQL 17 container (`postgres:17`), listening on port 5432. It has no published port, so nothing outside its networks can reach it.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Maya moves the notes app onto a small Linux server in the office, as two containers: `notes-api` and a PostgreSQL database. The API’s log says it’s listening on port 3000. From her laptop she opens `http://192.168.1.50:3000`, and the browser can’t connect. Then the API logs its first database error, `ECONNREFUSED`: nothing accepted its connection on port 5432. It looked for the database on `localhost`, just as it did on her laptop. Postgres is running fine.\n\nTwo programs, both up, and neither can reach what it needs. Nothing is broken. Each one is simply shut inside its own space.\n\nThat space is the network namespace from [Namespaces and cgroups](lesson:namespaces-and-cgroups). Each container gets its own, with its own network interfaces, IP address, routing table and ports. So inside `notes-api`, `localhost` means `notes-api` itself, and no database listens there. And port 3000 inside the container isn’t port 3000 on the server. Docker has to build the paths: from one container to another, and from the outside world in.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Flats, an intercom and a gate guard',
      text: 'Think of an apartment building. Each flat has its own door and its own number. An intercom links every flat, so residents can ring each other. In newer buildings the intercom panel also lists residents by name, so you can ring someone without knowing their flat number.\n\nVisitors from outside never walk in on their own. They stop at the gate and tell the guard what they want. The guard checks a list (“visitors for 8080 go to flat 2”) and sends them up. Docker builds each of these pieces.',
    },
    {
      kind: 'table',
      caption: 'Every part of the building has a partner in Docker.',
      columns: ['In the building', 'In Docker'],
      rows: [
        ['The building', 'The Docker host'],
        ['A flat, with its own door and number', 'A container, with its own network namespace and IP address'],
        ['The intercom that links the flats', 'A bridge network'],
        ['Ringing a resident by name', 'Docker’s embedded DNS, on a network you create'],
        ['The guard’s list at the gate', 'A published port: a NAT rule from `-p 8080:3000`'],
        ['Parcels sent out carry the building’s address', 'Outgoing packets carry the host’s address, not the container’s'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Bridge', meaning: 'A virtual network switch inside the Linux kernel. Containers plugged into the same bridge can send packets to each other.' },
        { term: 'veth pair', meaning: 'Two virtual network interfaces joined like the ends of a cable. A packet sent into one end comes out of the other. Docker puts one end inside the container and leaves the other on the host.' },
        { term: 'NAT', meaning: 'Network Address Translation: rewriting the source or destination address of a packet as it passes through. Docker uses it to publish ports and to let containers reach the internet.' },
        { term: 'Published port', meaning: 'A port on the host that forwards to a port in a container, set with `-p host:container`.' },
        { term: 'User-defined network', meaning: 'A network you create with `docker network create`. Containers on it can find each other by name.' },
      ],
    },
    { kind: 'heading', text: 'The default bridge network' },
    {
      kind: 'text',
      text: 'Start with the intercom. When Docker starts on Linux, it creates a network called `bridge`. On the host, that network is a Linux bridge device named `docker0`. Any container you start without a `--network` flag gets plugged into it.\n\nHere’s what Docker does, one step at a time, when a container joins. The commands in the panels run on a Linux host.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Plugging containers into docker0',
        width: 800,
        height: 380,
        nodes: [bInternet, bEth0, bDocker0, bVethA, bApi, bVethB, bRedis],
        edges: [
          { id: 'i-e', from: 'internet', to: 'eth0' },
          { id: 'e-d', from: 'eth0', to: 'docker0' },
          { id: 'd-va', from: 'docker0', to: 'vethA', hidden: true },
          { id: 'va-a', from: 'vethA', to: 'api', hidden: true },
          { id: 'd-vb', from: 'docker0', to: 'vethB', hidden: true },
          { id: 'vb-r', from: 'vethB', to: 'redis', hidden: true },
        ],
        groups: [{ id: 'host', label: 'Docker host (Linux)', x: 140, y: 24, w: 650, h: 340 }],
        steps: [
          {
            title: 'Docker creates docker0',
            caption: 'Docker starts and builds the intercom: the `docker0` bridge. It gives the bridge an address, usually `172.17.0.1/16`, which makes the host the gateway for the subnet `172.17.0.0/16`. `NO-CARRIER` just means nothing is plugged in yet.',
            focus: ['docker0'],
            inspect: [
              {
                label: 'The bridge on the host',
                content: '$ ip addr show docker0\n3: docker0: <NO-CARRIER,BROADCAST,MULTICAST,UP> mtu 1500 ...\n    inet 172.17.0.1/16 brd 172.17.255.255 scope global docker0',
              },
              {
                label: 'Networks Docker creates',
                content: '$ docker network ls\nNETWORK ID     NAME      DRIVER    SCOPE\n3c1f0e9a2b44   bridge    bridge    local\n1b7d2e4f6a08   host      host      local\n8e2a9c5d1f37   none      null      local',
              },
            ],
          },
          {
            title: 'A container gets its own network namespace',
            caption: 'Maya starts `notes-api`. Docker gives it a fresh network namespace: a flat with no wiring yet. Inside there’s only `lo`, the loopback interface for `127.0.0.1`. The container can’t reach anything.',
            show: ['api'],
            focus: ['api'],
            nodeState: { api: { tone: 'warn', badge: 'only lo' } },
            inspect: [{ label: 'Start the container', content: `$ docker run -d --name notes-api \\\n    ${IMAGE}` }],
          },
          {
            title: 'Docker creates a veth pair',
            caption: 'Docker creates a veth pair, a virtual cable with two ends. It moves one end into the container and renames it `eth0`. The other end stays on the host, plugged into `docker0`. In the output, `@if27` names the far end of the cable: the container’s `eth0`.',
            show: ['vethA', 'd-va', 'va-a'],
            focus: ['docker0', 'vethA', 'api'],
            activeEdges: ['d-va', 'va-a'],
            inspect: [
              {
                label: 'Host side (trimmed)',
                content: '$ ip link show master docker0\n28: veth9c2e4f1@if27: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500',
              },
            ],
          },
          {
            title: 'The container gets an IP address',
            caption: 'Docker picks a free address from the subnet, `172.17.0.2`, and gives it to the container’s `eth0`: the flat number. It also sets the container’s default route to `172.17.0.1`, so every packet for another network goes to `docker0` first.',
            focus: ['api', 'docker0'],
            nodeState: { api: { tone: 'ok', badge: '172.17.0.2' } },
            inspect: [
              {
                label: 'Ask Docker',
                content: "$ docker inspect -f \\\n    '{{.NetworkSettings.Networks.bridge.IPAddress}}' notes-api\n172.17.0.2\n$ docker inspect -f \\\n    '{{.NetworkSettings.Networks.bridge.Gateway}}' notes-api\n172.17.0.1",
              },
            ],
          },
          {
            title: 'A second container joins',
            caption: 'Maya starts Redis, and it gets the same treatment: its own namespace, its own veth pair into `docker0`, and the next free address, `172.17.0.3`.',
            show: ['vethB', 'redis', 'd-vb', 'vb-r'],
            focus: ['vethB', 'redis', 'docker0'],
            activeEdges: ['d-vb', 'vb-r'],
            nodeState: { redis: { tone: 'ok', badge: '172.17.0.3' } },
            inspect: [{ label: 'Start Redis', content: '$ docker run -d --name redis redis:7' }],
          },
          {
            title: 'Containers talk through the bridge',
            caption: 'A packet from `notes-api` to `172.17.0.3` goes out through its veth pair, across the bridge and into Redis. On the default bridge, that works by number only. The name `redis` doesn’t resolve here, so the app would need the IP address hard-coded.',
            focus: ['api', 'vethA', 'docker0', 'vethB', 'redis'],
            activeEdges: ['va-a', 'd-va', 'd-vb', 'vb-r'],
            packets: [
              { path: ['api', 'vethA', 'docker0', 'vethB', 'redis'], label: 'to 172.17.0.3:6379', tone: 'data' },
              { path: ['redis', 'vethB', 'docker0', 'vethA', 'api'], label: 'reply', tone: 'response', delay: 4 },
            ],
          },
          {
            title: 'Traffic out to the internet',
            caption: 'When `notes-api` calls a service outside, the packet leaves through `docker0` and the host’s `eth0`. On the way out, a NAT rule called **masquerade** swaps the source address `172.17.0.2` for the host’s own, and the kernel’s connection tracking remembers the swap.',
            focus: ['api', 'vethA', 'docker0', 'eth0', 'internet'],
            activeEdges: ['va-a', 'd-va', 'e-d', 'i-e'],
            packets: [{ path: ['api', 'vethA', 'docker0', 'eth0', 'internet'], label: 'src 192.168.1.50', tone: 'request' }],
            inspect: [
              {
                label: 'The masquerade rule',
                content: '$ sudo iptables -t nat -S POSTROUTING\n-P POSTROUTING ACCEPT\n-A POSTROUTING -s 172.17.0.0/16 ! -o docker0 -j MASQUERADE',
              },
            ],
          },
          {
            title: 'The reply finds its way back',
            caption: 'The reply comes back addressed to the host. Connection tracking recognizes it, so the kernel changes the destination back to `172.17.0.2` and sends it across the bridge to `notes-api`. Outside networks only ever saw the host’s address.',
            focus: ['internet', 'eth0', 'docker0', 'vethA', 'api'],
            activeEdges: ['i-e', 'e-d', 'd-va', 'va-a'],
            nodeState: { api: { tone: 'ok', badge: 'got the reply' } },
            packets: [{ path: ['internet', 'eth0', 'docker0', 'vethA', 'api'], label: 'dst 172.17.0.2', tone: 'response' }],
            inspect: [
              {
                label: 'Destination, before and after',
                language: 'text',
                content: 'before  dst 192.168.1.50\nafter   dst 172.17.0.2',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'That’s all the wiring there is: one namespace, one veth cable and one address per container, all meeting at `docker0`. **Each container gets its own flat and number, and the bridge is the intercom that joins them.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'On macOS and Windows',
      text: 'Docker Desktop runs containers inside a small Linux virtual machine. The `docker0` bridge, the veth pairs and the NAT rules all live inside that VM, so you won’t find them on your Mac or Windows host. Docker Desktop forwards published ports from your computer into the VM for you.',
    },
    { kind: 'heading', text: 'Publishing a port' },
    {
      kind: 'text',
      text: 'Now the visitors. Addresses like `172.17.0.2` exist only inside the host. Maya’s laptop can’t send packets to them, just as a courier can’t walk up to flat 2 without passing the gate. To let outside clients in, you **publish** a port when you start the container. `-p 8080:3000` means “send traffic for port 8080 on the host to port 3000 in this container”.\n\nHere’s the part that surprises people: no Docker process copies bytes for these outside requests. Docker writes a NAT rule into the kernel, and the kernel rewrites each packet as it passes. Docker writes the guard’s list; the kernel is the guard. Let’s follow one request from Maya’s laptop.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A request to a published port',
        width: 800,
        height: 300,
        nodes: [pLaptop, pEth0, pNat, pApi],
        edges: [
          { id: 'l-e', from: 'laptop', to: 'eth0' },
          { id: 'e-n', from: 'eth0', to: 'nat' },
          { id: 'n-a', from: 'nat', to: 'api' },
        ],
        groups: [{ id: 'host', label: 'Docker host 192.168.1.50', x: 190, y: 30, w: 595, h: 240 }],
        steps: [
          {
            title: 'Maya publishes port 8080',
            caption: 'Maya recreates `notes-api` with `-p 8080:3000`, and Docker records the mapping. By default it publishes on every address the host has: `0.0.0.0` for IPv4 and `[::]` for IPv6.',
            focus: ['eth0', 'api'],
            inspect: [
              { label: 'Run with a published port', content: `$ docker run -d --name notes-api -p 8080:3000 \\\n    ${IMAGE}` },
              { label: 'Check the mapping', content: '$ docker port notes-api\n3000/tcp -> 0.0.0.0:8080\n3000/tcp -> [::]:8080' },
            ],
          },
          {
            title: 'Docker writes a NAT rule',
            caption: 'Docker adds a **DNAT** rule (destination NAT) to the `DOCKER` chain of the kernel’s `nat` table. This is the guard’s list. It says: a TCP packet for port 8080 that didn’t come from `docker0` gets its destination changed to `172.17.0.2:3000`.',
            focus: ['nat'],
            nodeState: { nat: { badge: '1 new rule' } },
            inspect: [
              {
                label: 'The rule (simplified, wrapped)',
                content: '$ sudo iptables -t nat -S DOCKER\n-N DOCKER\n-A DOCKER ! -i docker0 -p tcp -m tcp --dport 8080\n   -j DNAT --to-destination 172.17.0.2:3000',
              },
            ],
          },
          {
            title: 'The request leaves the laptop',
            caption: 'Maya’s browser opens a connection to `192.168.1.50:8080` and sends `GET /notes`. As far as the laptop knows, it’s talking to the host. It has never heard of the container.',
            focus: ['laptop', 'eth0'],
            activeEdges: ['l-e'],
            packets: [{ path: ['laptop', 'eth0'], label: 'GET /notes' }],
            inspect: [
              {
                label: 'Packet addresses and request',
                language: 'text',
                content: 'src 192.168.1.30:52814\ndst 192.168.1.50:8080\n\nGET /notes HTTP/1.1\nHost: 192.168.1.50:8080',
              },
            ],
          },
          {
            title: 'The kernel rewrites the destination',
            caption: 'Before deciding where the packet goes, the kernel checks the `nat` table. The DNAT rule matches port 8080, so the destination becomes `172.17.0.2:3000`. The kernel also notes this swap in its **connection tracking** table, so it can fix up the replies later.',
            focus: ['eth0', 'nat'],
            activeEdges: ['e-n'],
            nodeState: { nat: { tone: 'busy', badge: 'DNAT' } },
            packets: [{ path: ['eth0', 'nat'], label: 'dst :8080', tone: 'request' }],
            inspect: [
              {
                label: 'Destination, before and after',
                language: 'text',
                content: 'before  dst 192.168.1.50:8080\nafter   dst 172.17.0.2:3000\n\nsource unchanged: 192.168.1.30:52814',
              },
            ],
          },
          {
            title: 'The packet reaches the container',
            caption: 'The new destination is on the `docker0` subnet, so the kernel routes the packet to the bridge and through the veth pair into the container. Node.js accepts it on port 3000, and it sees the real client address, `192.168.1.30`.',
            focus: ['nat', 'api'],
            activeEdges: ['n-a'],
            packets: [{ path: ['nat', 'api'], label: 'dst :3000', tone: 'request' }],
            nodeState: { api: { tone: 'busy', badge: 'handling' } },
          },
          {
            title: 'notes-api replies',
            caption: 'The API sends its response from `172.17.0.2:3000` back to `192.168.1.30:52814`.',
            focus: ['api', 'nat'],
            activeEdges: ['n-a'],
            packets: [{ path: ['api', 'nat'], label: '200 OK', tone: 'response' }],
            inspect: [
              {
                label: 'HTTP response',
                content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n[{ "id": 1, "title": "Buy milk" }]',
              },
            ],
          },
          {
            title: 'The kernel reverses the translation',
            caption: 'Connection tracking recognizes the reply. The kernel rewrites its source back to `192.168.1.50:8080` and sends it out of `eth0`. The laptop gets its answer from exactly the address it called.',
            focus: ['nat', 'eth0', 'laptop'],
            activeEdges: ['e-n', 'l-e'],
            packets: [{ path: ['nat', 'eth0', 'laptop'], label: '200 OK', tone: 'response' }],
            nodeState: { laptop: { tone: 'ok', badge: '200 OK' } },
            inspect: [
              {
                label: 'Source, before and after',
                language: 'text',
                content: 'before  src 172.17.0.2:3000\nafter   src 192.168.1.50:8080',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Simplified: Docker creates more rules than the one shown, for filtering and for traffic between containers. It also runs a small helper process, `docker-proxy`, by default. It handles traffic the NAT rules can’t, such as connections from the host to its own loopback address.\n\n**For outside traffic, `-p` is a rule, not a relay: Docker writes the guard’s list, and the kernel rewrites each packet.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'iptables and nftables',
      text: 'By default, Docker Engine creates its firewall rules with `iptables`. On most current distributions that command is a front end for nftables, the newer Linux packet filter, so the rules are translated behind the scenes.\n\nDocker Engine 29.0 added an option to write nftables rules directly: `--firewall-backend=nftables` on the daemon, or `"firewall-backend": "nftables"` in `daemon.json`. Docker marks it experimental. The rules then live in nftables tables such as `ip docker-bridges`, but they do the same job. Docker has said nftables will become the default in a future release.',
    },
    {
      kind: 'text',
      text: 'Remember that default: every address the host has. Anyone who can reach the host can reach the port. For something only you need, such as a database while you develop, publish it on the loopback address instead: `-p 127.0.0.1:5432:5432`. Then only the host itself can connect.',
    },
    {
      kind: 'think',
      question: 'Maya runs Postgres on a cloud VM with `-p 5432:5432`. The VM’s firewall, ufw, is set to block port 5432. Is the database hidden from the internet?',
      answer: 'No. ufw filters packets in the kernel’s `INPUT` chain. Docker’s DNAT rule runs earlier, in the `nat` table, and changes the destination to a container address. The packet is then forwarded to the container instead of delivered to the host, so it never reaches the `INPUT` rules. Docker’s documentation warns that published ports bypass ufw in this way.\n\nThe fix is to publish nothing a stranger should reach. Bind to `127.0.0.1`, or better, put the database on a private Docker network with no published port at all, as the next section shows.',
    },
    { kind: 'heading', text: 'User-defined networks and DNS' },
    {
      kind: 'text',
      text: 'Back to Redis at `172.17.0.3`. Hard-coding that number is fragile. Docker hands out whichever address is free when a container starts, so a recreated container can come back with a different one. It’s a resident who moves to another flat: everyone who saved the old number now rings the wrong door.\n\nWhat you want is to ring by name. A **user-defined network** gives you that. It’s a network you create yourself with `docker network create`, and it’s still a bridge, with its own subnet. The big difference is DNS. DNS (the Domain Name System) turns a name into an IP address. On a user-defined network, Docker runs a small DNS server that knows every container by name. Docker’s documentation calls the default bridge “a legacy detail” that it doesn’t recommend for production.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'notes-api finds postgres by name',
        width: 800,
        height: 340,
        nodes: [dApi, dDns, dUpstream, dBridge, dPg],
        edges: [
          { id: 'a-b', from: 'api', to: 'bridge', hidden: true },
          { id: 'b-p', from: 'bridge', to: 'pg', hidden: true },
          { id: 'a-d', from: 'api', to: 'dns', dashed: true, hidden: true },
          { id: 'd-u', from: 'dns', to: 'upstream', dashed: true, hidden: true },
        ],
        groups: [{ id: 'host', label: 'Docker host', x: 40, y: 20, w: 740, h: 310 }],
        steps: [
          {
            title: 'Maya creates a network',
            caption: 'Maya creates a network called `notes-net`. Docker prints its ID, creates a new Linux bridge named after it, and picks a free subnet for it, here `172.18.0.0/16`.',
            show: ['bridge'],
            focus: ['bridge'],
            inspect: [
              {
                label: 'Create and list',
                content: '$ docker network create notes-net\n5d9a0c3e7f21b8e4a6c1d0f9e2b7a3c45d8e1f0a9b6c2d7e3f4a5b6c7d8e9f01\n$ docker network ls\nNETWORK ID     NAME        DRIVER    SCOPE\n3c1f0e9a2b44   bridge      bridge    local\n1b7d2e4f6a08   host        host      local\n8e2a9c5d1f37   none        null      local\n5d9a0c3e7f21   notes-net   bridge    local',
              },
            ],
          },
          {
            title: 'Postgres joins notes-net',
            caption: 'Maya starts Postgres with `--network notes-net`, and it gets an address on the new subnet. Notice there’s no `-p` flag: only containers on `notes-net` can reach the database. `devpass` is a throwaway password for local practice; [Configuration and Secrets](lesson:configuration-and-secrets) shows how to handle real ones.',
            show: ['pg', 'b-p'],
            focus: ['pg', 'bridge'],
            activeEdges: ['b-p'],
            nodeState: { pg: { tone: 'ok', badge: '172.18.0.2' } },
            inspect: [
              {
                label: 'Start the database',
                content: '$ docker run -d --name postgres --network notes-net \\\n    -e POSTGRES_PASSWORD=devpass postgres:17',
              },
            ],
          },
          {
            title: 'notes-api joins notes-net',
            caption: 'Maya starts the API on the same network and tells it the database host by name: `postgres`, the container’s name. She still publishes port 8080 so her browser can reach the API.',
            show: ['api', 'a-b'],
            focus: ['api', 'bridge'],
            activeEdges: ['a-b'],
            nodeState: { api: { tone: 'ok', badge: '172.18.0.3' } },
            inspect: [
              {
                label: 'Start the API',
                content: `$ docker run -d --name notes-api --network notes-net \\\n    -e DB_HOST=postgres -p 8080:3000 \\\n    ${IMAGE}`,
              },
            ],
          },
          {
            title: 'The app needs an address for "postgres"',
            caption: 'The database driver has to turn `postgres` into an IP address. Like any Linux program, it reads `/etc/resolv.conf` to find a DNS server. Docker wrote that file when it created the container, and it points at `127.0.0.11`.',
            focus: ['api'],
            nodeState: { api: { tone: 'busy', badge: 'resolving' } },
            inspect: [{ label: 'The resolver config (trimmed)', content: '$ docker exec notes-api cat /etc/resolv.conf\nnameserver 127.0.0.11\noptions ndots:0' }],
          },
          {
            title: 'The DNS query goes to Docker',
            caption: '`127.0.0.11` is a loopback address inside the container’s own namespace, and Docker’s embedded DNS server answers there. The app asks: what’s the address of `postgres`?',
            show: ['dns', 'a-d'],
            focus: ['api', 'dns'],
            activeEdges: ['a-d'],
            packets: [{ path: ['api', 'dns'], label: 'A? postgres' }],
          },
          {
            title: 'Docker answers from its own records',
            caption: 'Docker knows every container on `notes-net`, with its name and current address, so it answers `172.18.0.2`. If `postgres` is recreated with a new address, the answer follows it, the way the intercom finds a resident who moved flats.',
            focus: ['api', 'dns'],
            activeEdges: ['a-d'],
            packets: [{ path: ['dns', 'api'], label: '172.18.0.2', tone: 'response' }],
            inspect: [{ label: 'The same lookup by hand', content: '$ docker exec notes-api getent hosts postgres\n172.18.0.2      postgres' }],
          },
          {
            title: 'A direct connection over the bridge',
            caption: 'The driver opens a TCP connection to `172.18.0.2:5432`. It crosses the `notes-net` bridge with no NAT and no published port, and it never leaves the host.',
            focus: ['api', 'bridge', 'pg'],
            activeEdges: ['a-b', 'b-p'],
            packets: [
              { path: ['api', 'bridge', 'pg'], label: 'TCP :5432', tone: 'data' },
              { path: ['pg', 'bridge', 'api'], label: 'accepted', tone: 'response', delay: 2 },
            ],
            nodeState: { pg: { tone: 'ok', badge: 'connected' } },
          },
          {
            title: 'Other names go to the host’s DNS',
            caption: 'When the app looks up a name Docker doesn’t own, such as `example.com`, the embedded server forwards the question to the DNS servers the host uses, and passes the answer back. Container names stay inside Docker, and every other name still works.',
            show: ['upstream', 'd-u'],
            focus: ['api', 'dns', 'upstream'],
            activeEdges: ['a-d', 'd-u'],
            packets: [
              { path: ['api', 'dns', 'upstream'], label: 'A? example.com' },
              { path: ['upstream', 'dns', 'api'], label: 'the answer', tone: 'response', delay: 2 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A user-defined network also keeps others out. Containers on different bridge networks can’t reach each other, except through published ports, like two buildings whose intercoms aren’t connected. A container can still join several networks. It then gets one interface and one address on each.\n\n**On a network you created, containers ring each other by name, so no IP address ever goes into your config.** These are the commands you’ll use most.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Everyday network commands.',
      code: `# Create a user-defined bridge network
docker network create notes-net

# List networks, and show one in detail (subnet, gateway, attached containers)
docker network ls
docker network inspect notes-net

# Attach a running container to a second network, and detach it again
docker network connect notes-net redis
docker network disconnect notes-net redis

# Remove a network (it must have no containers attached)
docker network rm notes-net`,
    },
    {
      kind: 'think',
      question: 'The `postgres` container has no `-p` flag. How can `notes-api` still connect to it, and why is that the better setup?',
      answer: 'Publishing is only for traffic that comes from outside the host or from other networks. Containers on the same network reach each other’s ports directly over the bridge, so `notes-api` connects to `postgres:5432` with no mapping at all.\n\nIt’s better because nothing else can reach the database: not the internet, and not containers on other networks. Only the API, which needs it, can get to it. Think of a flat with no entry on the guard’s list. Residents can still ring it on the intercom, but no visitor will ever be sent up.',
    },
    { kind: 'heading', text: 'Host and none' },
    {
      kind: 'text',
      text: 'Two more network modes come built in. With `--network host`, the container skips its own network namespace and uses the host’s directly. A server on port 3000 in the container is on port 3000 of the host. There’s no NAT and no isolation, and Docker ignores any `-p` flags. Docker Desktop supports host mode from version 4.34, once you turn it on in Settings.\n\nWith `--network none`, the container gets only a loopback interface: a flat with no intercom and no door to the street. It has no network access at all, which suits a batch job that should only read and write local files.',
    },
    {
      kind: 'table',
      caption: 'The built-in choices for a single host.',
      columns: ['Network', 'What the container gets', 'Find others by name', 'Typical use'],
      rows: [
        ['Default `bridge`', 'Own namespace, address on `docker0`, NAT to the outside', 'No', 'Quick experiments'],
        ['User-defined bridge', 'Own namespace, address on its own bridge, NAT to the outside', 'Yes, through embedded DNS', 'Almost every multi-container app'],
        ['`host`', 'The host’s network stack, shared', 'Not applicable', 'Rare cases that need the host’s interfaces directly'],
        ['`none`', 'Loopback only', 'No', 'Jobs that must not use the network'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'You’ll rarely type these network commands for a real app. In [Docker Compose](lesson:docker-compose), every app gets its own user-defined network automatically, and each service is reachable by its service name.',
    },
  ],
  takeaways: [
    'Each container has its own network namespace. Docker joins it to a bridge with a **veth pair**, and the container gets its own IP address.',
    'The default `bridge` network (`docker0`) lets containers talk by IP address only. Docker calls it a legacy detail.',
    'Publishing a port (`-p 8080:3000`) adds a **DNAT** rule in the kernel. The kernel rewrites each packet, and connection tracking reverses it for the replies.',
    'Published ports listen on all host addresses by default and bypass ufw. Publish only what must be public, or bind to `127.0.0.1`.',
    'On a **user-defined network**, Docker’s embedded DNS at `127.0.0.11` resolves container names, so `notes-api` reaches `postgres` by name.',
  ],
  explainIt:
    'Every container gets its own network namespace, and Docker connects it to a Linux bridge with a veth pair, so it gets a private IP like 172.17.0.2. To let outside clients in, I publish a port with `-p 8080:3000`. Docker then adds a DNAT rule, so the kernel rewrites packets for host port 8080 to the container’s port 3000. For container-to-container traffic, I create a user-defined network. Docker’s embedded DNS lets the API reach the database by its container name, and the database needs no published port at all.',
  references: [
    {
      title: 'Networking overview',
      url: 'https://docs.docker.com/engine/network/',
      source: 'Docker documentation',
      note: 'Official overview of drivers, published ports and the embedded DNS server.',
    },
    {
      title: 'Bridge network driver',
      url: 'https://docs.docker.com/engine/network/drivers/bridge/',
      source: 'Docker documentation',
      note: 'How user-defined bridges differ from the default bridge.',
    },
    {
      title: 'Port publishing and mapping',
      url: 'https://docs.docker.com/engine/network/port-publishing/',
      source: 'Docker documentation',
      note: 'The `-p` syntax, default bind addresses and publishing to localhost.',
    },
    {
      title: 'Packet filtering and firewalls',
      url: 'https://docs.docker.com/engine/network/packet-filtering-firewalls/',
      source: 'Docker documentation',
      note: 'The firewall rules Docker creates, the nftables option and the ufw caveat.',
    },
    {
      title: 'veth(4) - Linux manual page',
      url: 'https://man7.org/linux/man-pages/man4/veth.4.html',
      source: 'man7.org',
      note: 'The Linux reference for virtual Ethernet pairs. Short and precise.',
    },
  ],
});
