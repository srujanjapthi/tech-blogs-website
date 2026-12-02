import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram A: how a new Pod gets its network ---------- */

const aKubelet: DiagramNode = {
  id: 'kubelet',
  label: 'kubelet',
  sublabel: 'node agent',
  kind: 'service',
  x: 120,
  y: 100,
  w: 150,
  info: 'The **kubelet**: the Kubernetes agent on every node. It watches for Pods assigned to its node and asks the container runtime to run them. It doesn’t set up networking itself.',
};

const aRuntime: DiagramNode = {
  id: 'runtime',
  label: 'containerd',
  sublabel: 'container runtime',
  kind: 'container',
  x: 120,
  y: 250,
  w: 160,
  info: 'The **container runtime** (containerd here; CRI-O works the same way). It takes requests from the kubelet over the Container Runtime Interface (CRI), creates the Pod’s network namespace and calls the CNI plugin.',
};

const aCni: DiagramNode = {
  id: 'cni',
  label: 'CNI plugin',
  sublabel: 'bridge',
  kind: 'generic',
  x: 400,
  y: 250,
  w: 150,
  info: 'A **CNI plugin**: a small program in `/opt/cni/bin` that the runtime runs once per Pod, like the electrician called to wire each new flat. This one, `bridge`, plugs Pods into a virtual switch on the node. Flannel uses it under the hood.',
};

const aIpam: DiagramNode = {
  id: 'ipam',
  label: 'IPAM plugin',
  sublabel: 'host-local',
  kind: 'generic',
  x: 400,
  y: 370,
  w: 150,
  info: '**IPAM** (IP address management) hands out addresses. The `host-local` plugin picks a free address from this node’s range and records it in a file, so no two Pods on the node ever get the same one.',
};

const aPod: DiagramNode = {
  id: 'pod',
  label: 'notes-api Pod',
  sublabel: 'own network namespace',
  kind: 'container',
  x: 670,
  y: 100,
  w: 190,
  hidden: true,
  info: 'The Pod’s **network namespace**: its own private set of network interfaces, IP addresses and routes. Every container in the Pod shares it, so they all have the same IP and can reach each other on `localhost`.',
};

const aBridge: DiagramNode = {
  id: 'bridge',
  label: 'cni0 bridge',
  sublabel: '10.244.1.1/24',
  kind: 'generic',
  x: 670,
  y: 250,
  w: 160,
  info: 'A **bridge**: a virtual network switch inside the node’s kernel, like the intercom exchange in a tower’s basement. Every Pod on this node is plugged into it. Its own address, `10.244.1.1`, is the gateway Pods use to reach the rest of the network.',
};

/* ---------- Diagram B: Pod to Pod on one node ---------- */

const bPodA: DiagramNode = {
  id: 'podA',
  label: 'notes-api Pod',
  sublabel: 'eth0 10.244.1.12',
  kind: 'container',
  x: 130,
  y: 90,
  w: 170,
  info: 'A `notes-api` Pod. Inside its network namespace it sees one interface, `eth0`, with the address `10.244.1.12`.',
};

const bPodB: DiagramNode = {
  id: 'podB',
  label: 'redis Pod',
  sublabel: 'eth0 10.244.1.15',
  kind: 'container',
  x: 670,
  y: 90,
  w: 170,
  info: 'A Redis Pod on the same node, listening on port 6379. It has its own namespace and its own `eth0`.',
};

const bVethA: DiagramNode = {
  id: 'vethA',
  label: 'veth1a2b3c4d',
  sublabel: 'node end',
  kind: 'generic',
  x: 130,
  y: 240,
  w: 150,
  info: 'The node end of notes-api’s **veth pair**. A veth pair is a virtual cable with two ends: whatever goes in one end comes out of the other. The Pod’s `eth0` is the other end.',
};

const bVethB: DiagramNode = {
  id: 'vethB',
  label: 'veth5e6f7a8b',
  sublabel: 'node end',
  kind: 'generic',
  x: 670,
  y: 240,
  w: 150,
  info: 'The node end of the Redis Pod’s veth pair, plugged into the same bridge.',
};

const bBridge: DiagramNode = {
  id: 'bridge',
  label: 'cni0 bridge',
  sublabel: '10.244.1.1',
  kind: 'generic',
  x: 400,
  y: 240,
  w: 150,
  info: 'The node’s virtual switch. It sends each frame to the port where the destination **MAC address** (the hardware address of a network interface) was last seen. Broadcasts go to every port.',
};

/* ---------- Diagram C: across nodes with a VXLAN overlay ---------- */

const cPodA: DiagramNode = {
  id: 'podA',
  label: 'notes-api Pod',
  sublabel: '10.244.1.12',
  kind: 'container',
  x: 200,
  y: 80,
  w: 170,
  info: 'A `notes-api` Pod on node-1. Its default route points at the bridge, `10.244.1.1`.',
};

const cBridge1: DiagramNode = {
  id: 'cni1',
  label: 'cni0',
  sublabel: '10.244.1.1',
  kind: 'generic',
  x: 200,
  y: 180,
  w: 140,
  info: 'node-1’s bridge. Traffic for another node goes from here to node-1’s own routing table.',
};

const cVx1: DiagramNode = {
  id: 'vx1',
  label: 'flannel.1',
  sublabel: 'VXLAN device',
  kind: 'generic',
  x: 200,
  y: 280,
  w: 150,
  info: 'A **VXLAN device** created by Flannel. It wraps Pod packets inside ordinary UDP packets addressed to another node, and unwraps the ones that arrive.',
};

const cPodB: DiagramNode = {
  id: 'podB',
  label: 'postgres Pod',
  sublabel: '10.244.2.8',
  kind: 'database',
  x: 600,
  y: 80,
  w: 170,
  info: 'A PostgreSQL Pod on node-2, listening on port 5432.',
};

const cBridge2: DiagramNode = {
  id: 'cni2',
  label: 'cni0',
  sublabel: '10.244.2.1',
  kind: 'generic',
  x: 600,
  y: 180,
  w: 140,
  info: 'node-2’s bridge. It delivers packets for `10.244.2.0/24` to the right Pod, exactly as on one node.',
};

const cVx2: DiagramNode = {
  id: 'vx2',
  label: 'flannel.1',
  sublabel: 'VXLAN device',
  kind: 'generic',
  x: 600,
  y: 280,
  w: 150,
  info: 'node-2’s VXLAN device. It receives the UDP packets from other nodes and takes the original Pod packet out.',
};

const cNet: DiagramNode = {
  id: 'net',
  label: 'Node network',
  sublabel: '192.168.1.0/24',
  kind: 'internet',
  x: 400,
  y: 380,
  w: 170,
  info: 'The ordinary network between the machines: a data center network or a cloud VPC. It knows the node addresses (`192.168.1.x`) but nothing about Pod addresses.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Before Acme moved to Kubernetes, Dev kept a spreadsheet. One row read: machine 3, host port 8081, goes to the second copy of `notes-api` on container port 3000. Every new container needed a free port and a new row, and every move meant editing rows and the nginx config. One stale row, and requests went nowhere.\n\nThat spreadsheet comes from Docker’s model. On one machine, containers sit on a private bridge network, and you reach them by publishing ports: host port 8080 goes to container port 3000. That’s fine on a laptop. Across a hundred machines, keeping the port map right becomes a job of its own.\n\nKubernetes threw the spreadsheet away with one rule. Every Pod gets its own IP address, and every Pod can reach every other Pod at that address directly, on any node. No port mapping, no address rewriting. Let’s see what that rule promises, then open up a node and watch how it’s kept.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Every flat has its own intercom number',
      text: 'Picture a huge housing society with dozens of towers. Every flat has its own intercom number, and from any flat you can dial any other, in your own tower or across the compound. When Meera in Tower 2 dials 1103 in Tower 1, the screen there shows her own number, 2402: the real caller.\n\nDocker’s way is more like a single society landline. Everyone dials the main number and asks for an extension, and the operator at the gate puts the call through. It works, but the operator has to track every extension, and whoever picks up only sees "call from the gate".',
    },
    {
      kind: 'table',
      caption: 'The society and the cluster, part by part.',
      columns: ['In the society', 'In the cluster'],
      rows: [
        ['A flat', 'A Pod'],
        ['Its intercom number', 'The Pod IP, unique in the whole cluster'],
        ['A tower', 'A node'],
        ['Tower 1’s numbers all start with 1', 'node-1 hands out addresses from its own block, `10.244.1.x`'],
        ['The electrician who wires a new flat and gives it a number', 'The CNI plugin'],
        ['The wire from a flat to the basement exchange', 'A veth pair'],
        ['The intercom exchange in each tower’s basement', 'The `cni0` bridge'],
        ['A call to another tower, carried over the society’s main cable', 'A packet to another node, wrapped for the node network (an overlay)'],
        ['The screen shows the real caller', 'No NAT: the receiver sees the sender’s real Pod IP'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Pod IP', meaning: 'The IP address of one Pod. It’s unique in the whole cluster, and all containers in the Pod share it.' },
        { term: 'Pod network', meaning: 'The network that connects all Pods in a cluster, also called the cluster network.' },
        { term: 'CNI plugin', meaning: 'A program that sets up a Pod’s network: it creates interfaces, assigns the IP and adds routes. CNI stands for Container Network Interface, the standard these plugins follow.' },
        { term: 'veth pair', meaning: 'A virtual Ethernet cable with two ends. A packet sent into one end comes out of the other.' },
        { term: 'Bridge', meaning: 'A virtual network switch inside the Linux kernel. Interfaces plugged into it can exchange packets.' },
        { term: 'Overlay network', meaning: 'A network built on top of another by wrapping packets inside packets. VXLAN is the common wrapping format.' },
      ],
    },
    { kind: 'heading', text: 'The rules of the Kubernetes network' },
    {
      kind: 'text',
      text: 'The Kubernetes documentation sets out the network model in a few rules. Each Pod "gets its own unique cluster-wide IP address". All Pods can communicate with all other Pods, "whether they are on the same node or on different nodes", and they do so "directly, without the use of proxies or address translation (NAT)". And agents on a node, such as the kubelet, can reach every Pod on that node.\n\nWhat does "its own IP" mean inside one machine? Each Pod gets a private **network namespace**: its own set of interfaces, addresses and routes, which the Linux kernel keeps apart from the host’s ([Namespaces and cgroups](lesson:docker/namespaces-and-cgroups) covers them in detail). All containers in a [Pod](lesson:pods) share that one namespace. So they share the Pod IP and talk to each other over `localhost`, like two people in one flat sharing one intercom.',
    },
    {
      kind: 'text',
      text: 'Here’s the surprise: Kubernetes itself does almost none of this work. It writes the rules and leaves the wiring to others. The container runtime creates each Pod’s network namespace. A separate **pod network implementation**, usually called a CNI plugin, connects all those namespaces into one network. Well-known plugins include **Flannel**, **Calico** and **Cilium**. You install exactly one when you build a cluster, and managed services such as EKS, GKE and AKS install one for you.',
    },
    {
      kind: 'table',
      caption: 'Who does what in Kubernetes networking. The next three lessons cover the last three rows.',
      columns: ['Piece', 'Provided by'],
      rows: [
        ['A network namespace for each Pod', 'The container runtime (containerd, CRI-O), when the kubelet asks it to start a Pod'],
        ['Pod IPs and Pod-to-Pod traffic', 'The CNI plugin, such as Flannel, Calico or Cilium'],
        ['Stable addresses in front of Pods ([Services](lesson:services))', 'kube-proxy by default; some plugins, such as Cilium, can replace it'],
        ['Traffic from outside ([Ingress and Gateway API](lesson:ingress-and-gateway-api))', 'An Ingress controller or Gateway API implementation you install'],
        ['Firewall rules between Pods ([Network Policies](lesson:network-policies))', 'The CNI plugin, if it supports them'],
      ],
    },
    {
      kind: 'text',
      text: '**Kubernetes writes the rules. The runtime and the CNI plugin do the wiring.**',
    },
    { kind: 'heading', text: 'Handing out addresses' },
    {
      kind: 'text',
      text: 'A cluster needs three address ranges that never overlap: one for nodes, one for Pods and one for Services. Ranges are written in **CIDR notation**. `10.244.1.0/24` means "the first 24 bits are fixed", which covers the 256 addresses from `10.244.1.0` to `10.244.1.255`.\n\nIn Acme’s cluster, the nodes sit on `192.168.1.0/24`: node-1 is `192.168.1.11` and node-2 is `192.168.1.12`. All Pods get addresses from `10.244.0.0/16`. That big range is cut into one smaller block per node. node-1 hands out `10.244.1.x` and node-2 hands out `10.244.2.x`, just as Tower 1’s intercom numbers all start with 1. A per-node block is often called the node’s **Pod CIDR**.\n\nWhy cut it up? Each node can hand out addresses on its own, without asking anyone. And routing becomes one simple sentence: "anything in `10.244.2.0/24` lives on node-2".\n\nAcme’s notes app runs in the `notes` **namespace**. This kind of namespace is a Kubernetes idea, not the Linux network namespace above: a named group of objects inside a cluster. [Namespaces and RBAC](lesson:namespaces-and-rbac) covers them fully. The `-n notes` flag below means "look in the `notes` namespace".',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Pod IPs and the per-node blocks they come from. The last two columns of the first command are trimmed.',
      code: `$ kubectl get pods -n notes -o wide
NAME                         READY   STATUS    RESTARTS   AGE   IP            NODE
notes-api-7d9c5b6f4d-2xkqp   1/1     Running   0          12m   10.244.1.12   node-1
notes-api-7d9c5b6f4d-9mzrt   1/1     Running   0          12m   10.244.2.7    node-2
notes-api-7d9c5b6f4d-tq4vw   1/1     Running   0          12m   10.244.1.14   node-1
postgres-0                   1/1     Running   0          3d    10.244.2.8    node-2

$ kubectl get nodes -o custom-columns=NAME:.metadata.name,PODCIDR:.spec.podCIDR
NAME     PODCIDR
node-1   10.244.1.0/24
node-2   10.244.2.0/24`,
    },
    {
      kind: 'text',
      text: 'Read the `IP` and `NODE` columns together. Both Pods on node-1 have `10.244.1.x` addresses and both on node-2 have `10.244.2.x`, matching each node’s `PODCIDR`. Flannel uses exactly this block, which the control plane assigns to each node in `spec.podCIDR`. Calico and Cilium can also manage their own blocks, and then the blocks they use may not match `spec.podCIDR`.\n\n**In a cluster like this one, the first part of a Pod’s address tells you which node it lives on.**',
    },
    { kind: 'heading', text: 'How a new Pod gets its network' },
    {
      kind: 'text',
      text: 'When a family is about to move into a new flat, the electrician wires the intercom before they arrive. Kubernetes works the same way. When the scheduler places a Pod on node-1, the network is ready before any of the Pod’s containers start.\n\nFirst the kubelet asks the runtime for a **Pod sandbox**: the shared environment the Pod’s containers will run in, including the network namespace. The runtime then hands the network work to the CNI plugin.\n\nA CNI plugin is just a program on disk. The runtime runs it with a command in an environment variable (`ADD` to connect a Pod, `DEL` to disconnect it) and passes the network configuration from `/etc/cni/net.d` on standard input. The plugin prints its result as JSON. Here it’s the standard `bridge` plugin, which Flannel calls under the hood.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Wiring up a new Pod on node-1',
        width: 800,
        height: 420,
        groups: [{ id: 'node1', label: 'node-1 (192.168.1.11)', x: 20, y: 30, w: 760, h: 380 }],
        nodes: [aKubelet, aRuntime, aCni, aIpam, aPod, aBridge],
        edges: [
          { id: 'k-r', from: 'kubelet', to: 'runtime' },
          { id: 'r-c', from: 'runtime', to: 'cni' },
          { id: 'c-i', from: 'cni', to: 'ipam' },
          { id: 'r-p', from: 'runtime', to: 'pod', hidden: true },
          { id: 'c-p', from: 'cni', to: 'pod', hidden: true },
          { id: 'c-b', from: 'cni', to: 'bridge' },
          { id: 'p-b', from: 'pod', to: 'bridge', label: 'veth pair', both: true, hidden: true },
        ],
        steps: [
          {
            title: 'A Pod is assigned to node-1',
            caption: 'The scheduler has set the Pod’s `nodeName` to node-1. The kubelet on node-1 watches the API server for Pods assigned to its node, so it picks this one up.',
            focus: ['kubelet'],
            nodeState: { kubelet: { tone: 'busy', badge: 'new Pod' } },
            inspect: [{ label: 'Pod (excerpt)', content: 'apiVersion: v1\nkind: Pod\nmetadata:\n  name: notes-api-7d9c5b6f4d-2xkqp\n  namespace: notes\nspec:\n  nodeName: node-1\nstatus:\n  phase: Pending' }],
          },
          {
            title: 'The kubelet asks for a Pod sandbox',
            caption: 'The kubelet calls the runtime over the CRI with `RunPodSandbox`. It asks for the Pod’s shared environment first. The containers come later.',
            focus: ['kubelet', 'runtime'],
            activeEdges: ['k-r'],
            packets: [{ path: ['kubelet', 'runtime'], label: 'RunPodSandbox' }],
            inspect: [{ label: 'CRI request (simplified)', language: 'text', content: 'RunPodSandbox\n  name:      notes-api-7d9c5b6f4d-2xkqp\n  namespace: notes\n  network:   pod network (not the host network)' }],
          },
          {
            title: 'The runtime creates a network namespace',
            caption: 'containerd creates a fresh network namespace for the Pod. Right now it holds only a loopback interface, `lo`. The flat exists, but no wire runs to it yet.',
            show: ['pod', 'r-p'],
            focus: ['runtime', 'pod'],
            activeEdges: ['r-p'],
            packets: [{ path: ['runtime', 'pod'], label: 'new netns' }],
            inspect: [{ label: 'On node-1', content: '$ ip netns list\ncni-6f1c2a9e-4b7d-1f3a-8c55-0e2b9d1a7c44' }],
          },
          {
            title: 'The runtime runs the CNI plugin with ADD',
            caption: 'containerd reads the network configuration and runs the `bridge` plugin. The environment variables say what to do, which namespace to use and what to call the interface inside it.',
            focus: ['runtime', 'cni'],
            activeEdges: ['r-c'],
            packets: [{ path: ['runtime', 'cni'], label: 'ADD' }],
            inspect: [
              { label: 'Environment', language: 'text', content: 'CNI_COMMAND=ADD\nCNI_CONTAINERID=3f9a1c07e2b4\nCNI_NETNS=/var/run/netns/cni-6f1c2a9e-...\nCNI_IFNAME=eth0\nCNI_PATH=/opt/cni/bin' },
              { label: 'Standard input (config)', content: '{ "cniVersion": "1.0.0",\n  "name": "podnet",\n  "type": "bridge",\n  "bridge": "cni0",\n  "isDefaultGateway": true,\n  "ipam": { "type": "host-local",\n            "subnet": "10.244.1.0/24" } }' },
            ],
          },
          {
            title: 'A veth pair connects the Pod to the bridge',
            caption: 'The plugin creates a veth pair. It moves one end into the Pod’s namespace and names it `eth0`. It plugs the other end into the `cni0` bridge, creating the bridge first if this is the node’s first Pod.',
            show: ['p-b'],
            focus: ['cni', 'pod', 'bridge'],
            activeEdges: ['c-b', 'p-b'],
            packets: [{ path: ['cni', 'bridge'], label: 'attach veth' }],
            inspect: [{ label: 'On node-1 (trimmed)', content: '$ ip link show master cni0\n9: veth1a2b3c4d@if2: <BROADCAST,MULTICAST,UP,LOWER_UP>\n    mtu 1450 master cni0 state UP' }],
          },
          {
            title: 'The plugin gets a free address',
            caption: 'The bridge plugin leaves the choice of address to the `host-local` IPAM plugin. It picks the next free address in node-1’s block and records it as a file, so the same address is never handed out twice.',
            focus: ['cni', 'ipam'],
            activeEdges: ['c-i'],
            packets: [
              { path: ['cni', 'ipam'], label: 'need an IP' },
              { path: ['ipam', 'cni'], label: '10.244.1.12', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'On node-1', content: '$ ls /var/lib/cni/networks/podnet/\n10.244.1.10  10.244.1.11  10.244.1.12\nlast_reserved_ip.0  lock' }],
          },
          {
            title: 'The plugin configures eth0 inside the Pod',
            caption: 'Inside the namespace, the plugin gives `eth0` its address and adds a default route through the bridge, `10.244.1.1`. Notice `eth0@if9`: its peer is interface 9 on the node, the node end of the veth pair.',
            show: ['c-p'],
            focus: ['cni', 'pod'],
            activeEdges: ['c-p'],
            packets: [{ path: ['cni', 'pod'], label: 'IP + route' }],
            inspect: [{ label: 'Inside the Pod', content: '$ ip addr show eth0\n2: eth0@if9: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1450\n    inet 10.244.1.12/24 brd 10.244.1.255 scope global eth0\n$ ip route\ndefault via 10.244.1.1 dev eth0\n10.244.1.0/24 dev eth0 proto kernel scope link src 10.244.1.12' }],
          },
          {
            title: 'The plugin reports what it did',
            caption: 'The plugin prints a JSON result on standard output: the interfaces it created, and the address it assigned with its gateway.',
            focus: ['runtime', 'cni'],
            activeEdges: ['r-c'],
            packets: [{ path: ['cni', 'runtime'], label: 'result', tone: 'response' }],
            inspect: [{ label: 'CNI result (trimmed)', content: '{ "cniVersion": "1.0.0",\n  "interfaces": [\n    { "name": "cni0" },\n    { "name": "veth1a2b3c4d" },\n    { "name": "eth0",\n      "sandbox": "/var/run/netns/cni-6f1c..." } ],\n  "ips": [ { "address": "10.244.1.12/24",\n             "gateway": "10.244.1.1",\n             "interface": 2 } ] }' }],
          },
          {
            title: 'The kubelet records the Pod IP',
            caption: 'The runtime returns the sandbox, and the kubelet learns the Pod IP and reports it in the Pod’s status. Only now does it ask the runtime to start the app containers, inside a namespace that’s already wired up.',
            focus: ['kubelet', 'runtime'],
            activeEdges: ['k-r'],
            nodeState: { kubelet: { tone: 'ok', badge: 'podIP set' }, pod: { tone: 'ok', badge: '10.244.1.12' } },
            packets: [{ path: ['runtime', 'kubelet'], label: 'sandbox ready', tone: 'response' }],
            inspect: [{ label: 'Pod status (excerpt)', content: 'status:\n  podIP: 10.244.1.12\n  podIPs:\n  - ip: 10.244.1.12\n  hostIP: 192.168.1.11' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'Did you spot the MTU of 1450 in the output, instead of the usual 1500? The MTU (maximum transmission unit) is the largest packet an interface sends. Flannel lowers it by 50 bytes to leave room for the VXLAN wrapping you’ll meet further down.',
    },
    {
      kind: 'text',
      text: '**A Pod’s network is wired before its first container starts, so the app never runs without an address.**',
    },
    { kind: 'heading', text: 'Pod to Pod on the same node' },
    {
      kind: 'text',
      text: 'Let’s follow one connection. A `notes-api` Pod connects to a Redis Pod on the same node. For now, assume it already knows Redis’s Pod IP, `10.244.1.15`. The next lesson shows how it finds that address by name.\n\nTwo more ideas help here. A **MAC address** is the hardware address of a network interface, such as `6a:1f:3c:9d:20:41`. On a local network, packets travel inside **Ethernet frames**, which are addressed by MAC, not by IP. So before sending to an IP address, a machine needs the matching MAC. It finds it with **ARP**: it broadcasts "who has this IP?", and the owner answers.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'notes-api to Redis, both on node-1',
        width: 800,
        height: 320,
        groups: [{ id: 'node1', label: 'node-1', x: 20, y: 30, w: 760, h: 270 }],
        nodes: [bPodA, bPodB, bVethA, bVethB, bBridge],
        edges: [
          { id: 'pa-va', from: 'podA', to: 'vethA', label: 'veth pair', both: true },
          { id: 'va-br', from: 'vethA', to: 'bridge' },
          { id: 'br-vb', from: 'bridge', to: 'vethB' },
          { id: 'vb-pb', from: 'vethB', to: 'podB', label: 'veth pair', both: true },
        ],
        steps: [
          {
            title: 'notes-api connects to 10.244.1.15:6379',
            caption: 'The kernel in notes-api’s namespace checks its routing table. `10.244.1.15` is inside `10.244.1.0/24`, the Pod’s own subnet, so the packet can go straight to the destination. No router needed.',
            focus: ['podA'],
            nodeState: { podA: { tone: 'busy', badge: 'connect' } },
            inspect: [{ label: 'Route lookup in the Pod', content: '$ ip route get 10.244.1.15\n10.244.1.15 dev eth0 src 10.244.1.12 uid 1000' }],
          },
          {
            title: 'Who has 10.244.1.15?',
            caption: 'To build an Ethernet frame, notes-api needs Redis’s MAC address. It broadcasts an ARP request out of `eth0`. The request comes out of the veth pair on the node side, and the bridge copies the broadcast to every port.',
            focus: ['podA', 'vethA', 'bridge', 'vethB', 'podB'],
            activeEdges: ['pa-va', 'va-br', 'br-vb', 'vb-pb'],
            packets: [{ path: ['podA', 'vethA', 'bridge', 'vethB', 'podB'], label: 'ARP who-has' }],
            inspect: [{ label: 'tcpdump on cni0', language: 'text', content: 'ARP, Request who-has 10.244.1.15 tell 10.244.1.12, length 28' }],
          },
          {
            title: 'Redis’s Pod answers',
            caption: 'The Redis Pod owns that address, so it replies with its MAC. The bridge notes which port each MAC address came from. From now on it sends frames for these MACs to one port instead of all of them.',
            focus: ['podA', 'vethA', 'bridge', 'vethB', 'podB'],
            activeEdges: ['pa-va', 'va-br', 'br-vb', 'vb-pb'],
            packets: [{ path: ['podB', 'vethB', 'bridge', 'vethA', 'podA'], label: 'ARP reply', tone: 'response' }],
            inspect: [{ label: 'tcpdump on cni0', language: 'text', content: 'ARP, Reply 10.244.1.15 is-at 6a:1f:3c:9d:20:41, length 28' }],
          },
          {
            title: 'The packet leaves the Pod',
            caption: 'notes-api sends the first packet of the TCP connection, a SYN. It goes into `eth0`, the Pod’s end of the veth pair, and comes out of `veth1a2b3c4d` on the node side.',
            focus: ['podA', 'vethA'],
            activeEdges: ['pa-va'],
            packets: [{ path: ['podA', 'vethA'], label: 'SYN :6379' }],
            inspect: [{ label: 'Frame', language: 'text', content: 'Ethernet  dst 6a:1f:3c:9d:20:41\nIP        10.244.1.12 -> 10.244.1.15\nTCP       41822 -> 6379  [SYN]' }],
          },
          {
            title: 'The bridge forwards it by MAC address',
            caption: 'The bridge looks up the destination MAC in its forwarding table. It learned during ARP that this MAC sits behind `veth5e6f7a8b`, so it sends the frame out of that port only.',
            focus: ['vethA', 'bridge', 'vethB'],
            activeEdges: ['va-br', 'br-vb'],
            packets: [{ path: ['vethA', 'bridge', 'vethB'], label: 'SYN :6379' }],
            inspect: [{ label: 'Bridge forwarding table', content: '$ bridge fdb show br cni0 | grep 6a:1f\n6a:1f:3c:9d:20:41 dev veth5e6f7a8b master cni0' }],
          },
          {
            title: 'Redis receives the packet unchanged',
            caption: 'The frame goes through the second veth pair into the Redis Pod. The source address is still `10.244.1.12`. Nothing rewrote it, so Redis knows exactly which Pod is calling, like the intercom screen showing the real flat.',
            focus: ['vethB', 'podB'],
            activeEdges: ['vb-pb'],
            nodeState: { podB: { tone: 'ok', badge: 'from .1.12' } },
            packets: [{ path: ['vethB', 'podB'], label: 'SYN :6379' }],
            inspect: [{ label: 'What Redis sees', language: 'text', content: 'IP   10.244.1.12 -> 10.244.1.15\nTCP  41822 -> 6379  [SYN]' }],
          },
          {
            title: 'The reply takes the same path back',
            caption: 'Redis answers with a SYN-ACK along the same path in reverse, and notes-api’s ACK completes the three-way handshake. The connection is open. Every later packet follows this same short path, all inside one machine’s kernel.',
            focus: ['podA', 'vethA', 'bridge', 'vethB', 'podB'],
            activeEdges: ['pa-va', 'va-br', 'br-vb', 'vb-pb'],
            nodeState: { podA: { tone: 'ok', badge: 'connected' } },
            packets: [
              { path: ['podB', 'vethB', 'bridge', 'vethA', 'podA'], label: 'SYN-ACK', tone: 'response' },
              { path: ['podA', 'vethA', 'bridge', 'vethB', 'podB'], label: 'ACK', tone: 'data', delay: 4 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'If you’ve taken the Docker course, this looks familiar. Docker’s default network uses the same parts: a bridge called `docker0` and one veth pair per container ([Container networking](lesson:docker/container-networking)). The difference shows up when traffic has to leave the node.\n\n**On one node, a Pod-to-Pod packet never leaves the machine: veth, bridge, veth, done.**',
    },
    { kind: 'heading', text: 'Pod to Pod across nodes' },
    {
      kind: 'text',
      text: 'Now the hard part. Pod addresses mean nothing to the physical network. A router in the data center knows how to reach `192.168.1.12`, but it has never heard of `10.244.2.8`. Hand it a packet for that address and it has nowhere to send it. The CNI plugin solves this in one of two ways.\n\nWith an **overlay**, the sending node wraps the Pod packet inside a normal packet addressed to the other node. The network carries it like any node-to-node traffic, and the receiving node unwraps it and delivers the original. In the society, it’s a call that crosses the main cable addressed to Tower 2’s exchange, with the flat number tucked inside. Flannel’s recommended backend does this with **VXLAN**, a standard format that puts the original packet inside a UDP packet.\n\nWith **native routing**, the network itself learns where each Pod CIDR lives, so Pod packets travel unwrapped. We’ll follow the overlay first and come back to native routing at the end.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'notes-api on node-1 to Postgres on node-2, through a VXLAN overlay',
        width: 800,
        height: 430,
        groups: [
          { id: 'node1', label: 'node-1 (192.168.1.11)', x: 20, y: 30, w: 360, h: 300 },
          { id: 'node2', label: 'node-2 (192.168.1.12)', x: 420, y: 30, w: 360, h: 300 },
        ],
        nodes: [cPodA, cBridge1, cVx1, cPodB, cBridge2, cVx2, cNet],
        edges: [
          { id: 'pa-b1', from: 'podA', to: 'cni1' },
          { id: 'b1-v1', from: 'cni1', to: 'vx1' },
          { id: 'v1-net', from: 'vx1', to: 'net' },
          { id: 'net-v2', from: 'net', to: 'vx2' },
          { id: 'v2-b2', from: 'vx2', to: 'cni2' },
          { id: 'b2-pb', from: 'cni2', to: 'podB' },
        ],
        steps: [
          {
            title: 'The destination is on another subnet',
            caption: 'notes-api connects to Postgres at `10.244.2.8:5432`. That address isn’t in the Pod’s own `10.244.1.0/24`, so the Pod sends the packet to its default gateway, the bridge at `10.244.1.1`.',
            focus: ['podA', 'cni1'],
            activeEdges: ['pa-b1'],
            packets: [{ path: ['podA', 'cni1'], label: 'SYN :5432' }],
            inspect: [{ label: 'Route lookup in the Pod', content: '$ ip route get 10.244.2.8\n10.244.2.8 via 10.244.1.1 dev eth0 src 10.244.1.12 uid 1000' }],
          },
          {
            title: 'node-1 looks up its routing table',
            caption: 'Now the packet is in node-1’s own network stack. Its routing table says `10.244.2.0/24` is reached through `flannel.1`. Flannel’s agent on each node, `flanneld`, wrote that route when node-2 got its block.',
            focus: ['cni1', 'vx1'],
            activeEdges: ['b1-v1'],
            packets: [{ path: ['cni1', 'vx1'], label: 'SYN :5432' }],
            inspect: [{ label: 'On node-1', content: '$ ip route\ndefault via 192.168.1.1 dev eth0\n10.244.1.0/24 dev cni0 proto kernel scope link src 10.244.1.1\n10.244.2.0/24 via 10.244.2.0 dev flannel.1 onlink\n192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.11' }],
          },
          {
            title: 'flannel.1 wraps the packet',
            caption: 'flanneld has also told the VXLAN device that node-2’s block lives behind `192.168.1.12`. So `flannel.1` puts the whole Pod packet inside a UDP packet from node-1 to node-2. The VXLAN header carries a network ID, the VNI.',
            focus: ['vx1'],
            nodeState: { vx1: { tone: 'busy', badge: 'encapsulate' } },
            inspect: [{ label: 'Packet after wrapping', language: 'text', content: 'outer IP   192.168.1.11 -> 192.168.1.12\nouter UDP  dst port 8472\nVXLAN      VNI 1\n  inner IP   10.244.1.12 -> 10.244.2.8\n  inner TCP  40116 -> 5432  [SYN]' }],
          },
          {
            title: 'The outer packet crosses the node network',
            caption: 'To the data center or cloud network, this is ordinary UDP traffic between two machines it already knows. It never has to understand Pod addresses.',
            focus: ['vx1', 'net', 'vx2'],
            activeEdges: ['v1-net', 'net-v2'],
            packets: [{ path: ['vx1', 'net', 'vx2'], label: 'UDP 8472' }],
          },
          {
            title: 'node-2 unwraps it',
            caption: 'node-2’s kernel sees UDP on port 8472 and passes it to its own `flannel.1`. The device strips the outer headers. The original Pod packet, from `10.244.1.12` to `10.244.2.8`, appears on node-2 untouched.',
            focus: ['vx2'],
            nodeState: { vx2: { tone: 'busy', badge: 'decapsulate' } },
            inspect: [{ label: 'Packet after unwrapping', language: 'text', content: 'IP   10.244.1.12 -> 10.244.2.8\nTCP  40116 -> 5432  [SYN]' }],
          },
          {
            title: 'node-2 delivers it locally',
            caption: '`10.244.2.0/24` is node-2’s own block, attached to its bridge. From here, delivery works exactly as on one node: bridge, veth pair, Pod.',
            focus: ['vx2', 'cni2', 'podB'],
            activeEdges: ['v2-b2', 'b2-pb'],
            packets: [{ path: ['vx2', 'cni2', 'podB'], label: 'SYN :5432' }],
            inspect: [{ label: 'On node-2 (excerpt)', content: '$ ip route\n10.244.1.0/24 via 10.244.1.0 dev flannel.1 onlink\n10.244.2.0/24 dev cni0 proto kernel scope link src 10.244.2.1' }],
          },
          {
            title: 'Postgres sees the real Pod address',
            caption: 'The connection arrives with its original source address. Nothing rewrote it anywhere, which is the network model’s promise. Postgres can log, and limit, which Pod connected.',
            focus: ['podB'],
            nodeState: { podB: { tone: 'ok', badge: 'from .1.12' } },
            inspect: [{ label: 'In Postgres', language: 'text', content: 'SELECT client_addr FROM pg_stat_activity\n WHERE usename = \'notes\';\n client_addr\n-------------\n 10.244.1.12' }],
          },
          {
            title: 'The reply is wrapped the other way',
            caption: 'Postgres replies to `10.244.1.12`. node-2’s route sends the reply into its `flannel.1`, which wraps it in UDP to `192.168.1.11`. node-1 unwraps it and delivers it to notes-api, whose ACK goes back the same way and completes the handshake.',
            focus: ['podA', 'cni1', 'vx1', 'net', 'vx2', 'cni2', 'podB'],
            activeEdges: ['pa-b1', 'b1-v1', 'v1-net', 'net-v2', 'v2-b2', 'b2-pb'],
            nodeState: { podA: { tone: 'ok', badge: 'connected' } },
            packets: [
              { path: ['podB', 'cni2', 'vx2', 'net', 'vx1', 'cni1', 'podA'], label: 'SYN-ACK', tone: 'response' },
              { path: ['podA', 'cni1', 'vx1', 'net', 'vx2', 'cni2', 'podB'], label: 'ACK', tone: 'data', delay: 6 },
            ],
          },
          {
            title: 'Without an overlay: plain routes',
            caption: 'With native routing, node-1 has a route that sends `10.244.2.0/24` straight to node-2’s address, with no wrapping. This works only if the network delivers those packets: nodes on one local network (Flannel’s `host-gw`), or routers that learn Pod routes, for example through BGP with Calico.',
            focus: ['net'],
            nodeState: { net: { tone: 'ok', badge: 'routes Pods' } },
            inspect: [{ label: 'On node-1, native routing', content: '$ ip route | grep 10.244.2\n10.244.2.0/24 via 192.168.1.12 dev eth0' }],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Overlay versus native routing. Many plugins support both; Calico and Cilium let you choose per cluster.',
      columns: ['', 'Overlay (VXLAN)', 'Native routing'],
      rows: [
        ['What crosses the node network', 'UDP packets between node addresses, with Pod packets inside', 'Pod packets themselves'],
        ['What the network must know', 'Only node addresses', 'Where every Pod CIDR lives (shared local network, BGP or cloud route tables)'],
        ['Cost per packet', 'About 50 extra bytes of headers, plus wrapping and unwrapping work', 'None'],
        ['MTU', 'Pods get a smaller MTU, such as 1450 on a 1500-byte network', 'Pods can use the full MTU'],
        ['Where it fits', 'Works almost anywhere; the usual default', 'When you control the network or the cloud integrates with the plugin'],
      ],
    },
    {
      kind: 'think',
      question: 'Pods talk to each other without NAT. Why did Kubernetes make that a rule, when NAT works fine for Docker on one machine?',
      answer: 'Because without NAT, the address a Pod has is the address everyone else sees. A Pod can tell another Pod its own IP and be reached there. Logs and databases see the real caller. Firewall rules, such as the NetworkPolicies later in this module, can match real Pod addresses. And since every Pod has its own IP, two Pods can both listen on port 3000 with no port juggling and no spreadsheet. The cost moves to the network layer: the CNI plugin must route Pod addresses between nodes, with an overlay or with real routes.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Pod IPs don’t last',
      text: 'A Pod IP lives only as long as the Pod. When a Deployment replaces a Pod, the new one gets a new address, often on another node. So never configure anything with a Pod IP. The next lesson, [Services](lesson:services), gives a group of Pods one stable name and address.',
    },
    {
      kind: 'text',
      text: 'One more detail. The no-NAT rule covers traffic between Pods. When a Pod connects to something outside the cluster, such as a public API, most setups rewrite the source address to the node’s IP. This is called **masquerading**. The outside world never sees Pod addresses, and replies come back to the node, which passes them on to the Pod.\n\n**Inside the cluster, every Pod is reached at its real address. On the way out, it borrows the node’s.**',
    },
  ],
  takeaways: [
    'Every Pod gets its own cluster-wide IP address, shared by all its containers, and Pods reach each other directly, without NAT.',
    'Kubernetes writes the rules; the container runtime creates each Pod’s network namespace, and a CNI plugin, such as Flannel, Calico or Cilium, wires it up.',
    'On a node, each Pod connects through a veth pair to a bridge such as `cni0`, and Pods on the same node talk through that bridge.',
    'Each node usually hands out addresses from its own Pod CIDR, so the route to any Pod follows from which node owns its block.',
    'Across nodes, the plugin either wraps Pod packets in UDP (a VXLAN overlay) or relies on real routes for Pod CIDRs (native routing).',
    'Pod IPs change whenever Pods are replaced, which is why Services exist.',
  ],
  explainIt:
    'In Kubernetes every Pod gets its own IP address from the node’s Pod CIDR, and any Pod can reach any other Pod at that address without NAT. Kubernetes only sets the rules: when a Pod starts, the runtime creates a network namespace and runs a CNI plugin, which adds a veth pair to the node’s bridge and assigns the IP. Pods on one node talk through the bridge. Across nodes, the plugin either wraps packets in UDP with VXLAN or relies on real routes for each node’s Pod range. Because Pod IPs change when Pods are replaced, clients use Services rather than Pod addresses.',
  references: [
    {
      title: 'Services, Load Balancing, and Networking',
      url: 'https://kubernetes.io/docs/concepts/services-networking/',
      source: 'Kubernetes documentation',
      note: 'The official statement of the Kubernetes network model and which component implements each part.',
    },
    {
      title: 'Cluster Networking',
      url: 'https://kubernetes.io/docs/concepts/cluster-administration/networking/',
      source: 'Kubernetes documentation',
      note: 'The four networking problems Kubernetes solves and how address ranges are assigned.',
    },
    {
      title: 'Container Network Interface (CNI) Specification',
      url: 'https://www.cni.dev/docs/spec/',
      source: 'CNI project (CNCF)',
      note: 'The contract between runtimes and plugins: ADD and DEL, environment variables and the JSON result. Readable and precise.',
    },
    {
      title: 'bridge plugin',
      url: 'https://www.cni.dev/plugins/current/main/bridge/',
      source: 'CNI project',
      note: 'How the standard bridge plugin uses a bridge and veth pairs, with every configuration option.',
    },
  ],
});
