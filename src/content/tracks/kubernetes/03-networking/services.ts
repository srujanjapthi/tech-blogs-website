import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram A: creating a Service (control plane) ---------- */

const aDev: DiagramNode = {
  id: 'dev',
  label: 'kubectl',
  sublabel: 'run by Dev',
  kind: 'user',
  x: 100,
  y: 200,
  w: 160,
  info: 'Dev, Acme’s platform engineer, applies the Service manifest with `kubectl apply`.',
};

const aApi: DiagramNode = {
  id: 'api',
  label: 'API server',
  sublabel: 'kube-apiserver',
  kind: 'server',
  x: 340,
  y: 200,
  w: 160,
  info: 'The **kube-apiserver**. It checks the Service, gives it a cluster IP from the Service address range, and stores it in etcd. Every other component learns about the Service by watching the API server.',
};

const aCtrl: DiagramNode = {
  id: 'ctrl',
  label: 'EndpointSlice',
  sublabel: 'controller',
  kind: 'service',
  x: 620,
  y: 70,
  w: 170,
  info: 'The **EndpointSlice controller**, one of the control loops in kube-controller-manager. For each Service with a selector, it keeps the list of matching Pods’ IPs and ports, and whether each Pod is ready: the board of open counters.',
};

const aProxy: DiagramNode = {
  id: 'proxy',
  label: 'kube-proxy',
  sublabel: 'on every node',
  kind: 'service',
  x: 620,
  y: 200,
  w: 170,
  info: '**kube-proxy** usually runs on every node as a DaemonSet. It watches Services and EndpointSlices and turns them into packet rules in the node’s kernel. It doesn’t carry any traffic itself.',
};

const aDns: DiagramNode = {
  id: 'dns',
  label: 'CoreDNS',
  sublabel: 'cluster DNS',
  kind: 'dns',
  x: 620,
  y: 330,
  w: 170,
  info: '**CoreDNS**, the cluster’s DNS server: the phone directory. It watches Services and answers queries such as `notes-api.notes.svc.cluster.local` with the Service’s cluster IP.',
};

/* ---------- Diagram B: one request to a ClusterIP Service ---------- */

const bWeb: DiagramNode = {
  id: 'web',
  label: 'notes-web Pod',
  sublabel: '10.244.1.21',
  kind: 'container',
  x: 120,
  y: 110,
  w: 170,
  info: '`notes-web`, the small server that renders Acme’s web pages. It calls `notes-api` for data by the name `notes-api`, never by a Pod IP.',
};

const bRules: DiagramNode = {
  id: 'rules',
  label: 'Node rules',
  sublabel: 'written by kube-proxy',
  kind: 'generic',
  x: 360,
  y: 110,
  w: 190,
  info: 'Packet rules in node-1’s kernel (here iptables rules in the netfilter framework), written by kube-proxy. They catch packets sent to a Service IP and rewrite the destination to one Pod.',
};

const bDns: DiagramNode = {
  id: 'coredns',
  label: 'CoreDNS Pod',
  sublabel: '10.244.2.3',
  kind: 'dns',
  x: 645,
  y: 110,
  w: 170,
  info: 'One of the CoreDNS Pods, in the `kube-system` namespace. Pods reach it through the `kube-dns` Service at `10.96.0.10`.',
};

const bApi1: DiagramNode = {
  id: 'api1',
  label: 'notes-api Pod',
  sublabel: '10.244.1.12',
  kind: 'container',
  x: 130,
  y: 330,
  w: 170,
  info: 'A `notes-api` replica on node-1, listening on port 3000.',
};

const bApi3: DiagramNode = {
  id: 'api3',
  label: 'notes-api Pod',
  sublabel: '10.244.1.14',
  kind: 'container',
  x: 360,
  y: 330,
  w: 170,
  info: 'Another `notes-api` replica on node-1.',
};

const bApi2: DiagramNode = {
  id: 'api2',
  label: 'notes-api Pod',
  sublabel: '10.244.2.7',
  kind: 'container',
  x: 645,
  y: 330,
  w: 170,
  info: 'A `notes-api` replica on node-2. Traffic from node-1 reaches it over the Pod network, as in the previous lesson.',
};

/* ---------- Diagram C: NodePort and LoadBalancer ---------- */

const cClient: DiagramNode = {
  id: 'client',
  label: 'Client',
  sublabel: 'outside the cluster',
  kind: 'browser',
  x: 100,
  y: 180,
  w: 170,
  info: 'A client outside the cluster. It can’t reach Pod IPs or cluster IPs: those addresses exist only inside the cluster.',
};

const cLb: DiagramNode = {
  id: 'lb',
  label: 'Cloud LB',
  sublabel: '203.0.113.10:80',
  kind: 'loadbalancer',
  x: 310,
  y: 180,
  w: 160,
  hidden: true,
  info: 'A load balancer the cloud provider created for the Service. The **cloud-controller-manager** asks for it and points it at the node port on the cluster’s nodes.',
};

const cNode1: DiagramNode = {
  id: 'node1',
  label: 'node-1',
  sublabel: '192.168.1.11:31380',
  kind: 'server',
  x: 520,
  y: 90,
  w: 180,
  info: 'A node. Its kernel has rules for node port 31380, so a packet to this port on this node reaches the Service, even though no notes-api Pod runs here in this example.',
};

const cNode2: DiagramNode = {
  id: 'node2',
  label: 'node-2',
  sublabel: '192.168.1.12:31380',
  kind: 'server',
  x: 520,
  y: 270,
  w: 180,
  info: 'Another node with the same node port rules. Every node opens the port, whether or not it runs a matching Pod.',
};

const cPod: DiagramNode = {
  id: 'pod',
  label: 'notes-api Pod',
  sublabel: 'on node-2',
  kind: 'container',
  x: 705,
  y: 180,
  w: 150,
  info: 'A ready `notes-api` Pod, `10.244.2.7:3000`, running on node-2.',
};

const serviceYaml = `apiVersion: v1
kind: Service
metadata:
  name: notes-api
  namespace: notes
spec:
  type: ClusterIP        # the default; shown for clarity
  selector:
    app: notes-api       # send traffic to Pods with this label
  ports:
  - name: http
    protocol: TCP
    port: 80             # the port clients connect to
    targetPort: 3000     # the port the container listens on`;

const sliceYaml = `apiVersion: discovery.k8s.io/v1
kind: EndpointSlice
metadata:
  name: notes-api-x7k2p
  namespace: notes
  labels:
    kubernetes.io/service-name: notes-api
    endpointslice.kubernetes.io/managed-by: endpointslice-controller.k8s.io
addressType: IPv4
ports:
- name: http
  protocol: TCP
  port: 3000
endpoints:
- addresses: ["10.244.1.12"]
  conditions: { ready: true, serving: true, terminating: false }
  nodeName: node-1
  targetRef: { kind: Pod, namespace: notes, name: notes-api-7d9c5b6f4d-2xkqp }
- addresses: ["10.244.2.7"]
  conditions: { ready: true, serving: true, terminating: false }
  nodeName: node-2
  targetRef: { kind: Pod, namespace: notes, name: notes-api-7d9c5b6f4d-9mzrt }
- addresses: ["10.244.1.14"]
  conditions: { ready: false, serving: false, terminating: false }
  nodeName: node-1
  targetRef: { kind: Pod, namespace: notes, name: notes-api-7d9c5b6f4d-tq4vw }`;

const rulesAll =
  'KUBE-SERVICES\n  -d 10.96.120.15 -p tcp --dport 80\n     -j KUBE-SVC-K3QJ7TQ2WXQ6N5MR\n\nKUBE-SVC-K3QJ7TQ2WXQ6N5MR  (3 endpoints)\n  random 1/3  -j KUBE-SEP-AAQ5...  (.1.12)\n  random 1/2  -j KUBE-SEP-BXR2...  (.2.7)\n              -j KUBE-SEP-C7LM...  (.1.14)';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Friday evening, and Dev rolls out a new version of `notes-api`. The Deployment replaces all three Pods, one by one. Two minutes later, Acme’s web pages start failing. Someone had put one Pod’s IP address into `notes-web`’s config "just to test", and that Pod is gone. Its replacement came up at a new address, on another node.\n\nThat’s the catch from the [previous lesson](lesson:kubernetes-networking-model). Every Pod gets its own IP, but the IP lasts only as long as the Pod. A [Deployment](lesson:replicasets-and-deployments) replaces Pods during a rollout, after a crash or when a node fails. And with three replicas, which of the three addresses should `notes-web` even use?\n\n`notes-web` shouldn’t track Pod IPs at all. It needs one address that never changes, with the cluster sending each connection to a Pod that’s up right now. That’s a **Service**. Let’s see what one is made of, then follow a request through it, all the way down to the packet rules in the kernel.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'One number, many counters',
      text: 'Think of a busy restaurant that takes phone orders. It prints one number on every menu card and delivery bag. When you call, the phone system rings one of the counters that’s open right now. Counters open and close through the day and staff change shifts, but you never need any counter’s own extension. The number on the card stays the same.',
    },
    {
      kind: 'table',
      caption: 'The restaurant and the Service, part by part. One difference: the phone system here doesn’t look for the least busy counter. It picks an open one at random.',
      columns: ['At the restaurant', 'In the cluster'],
      rows: [
        ['The number on the menu card', 'The Service’s cluster IP'],
        ['The restaurant’s name in the phone directory', 'The Service’s DNS name, such as `notes-api`'],
        ['The counters taking orders', 'The Pods behind the Service'],
        ['The board showing which counters are open', 'The EndpointSlice'],
        ['A counter that puts up a Closed sign', 'A Pod that fails its readiness probe'],
        ['The phone system that routes each call', 'kube-proxy’s rules in every node’s kernel'],
        ['Once a call connects, it stays with that counter', 'Each connection stays with one Pod'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Service', meaning: 'A Kubernetes object that gives a group of Pods one stable DNS name and virtual IP, and spreads connections across them.' },
        { term: 'ClusterIP', meaning: 'The default Service type, and the name of the virtual IP it gets. The address works only inside the cluster.' },
        { term: 'EndpointSlice', meaning: 'An object that lists the IPs and ports of the Pods behind a Service, and whether each one is ready.' },
        { term: 'kube-proxy', meaning: 'The component on each node that turns Services and EndpointSlices into packet rules in the kernel.' },
        { term: 'DNAT', meaning: 'Destination NAT: rewriting a packet’s destination address. Here it turns the Service IP into one Pod’s IP.' },
        { term: 'Cluster DNS', meaning: 'The DNS server inside the cluster, usually CoreDNS. It answers queries for Service names.' },
      ],
    },
    { kind: 'heading', text: 'A Service in YAML' },
    {
      kind: 'text',
      text: 'A Service picks its Pods with a **selector**, the same label matching a Deployment uses ([ReplicaSets and Deployments](lesson:replicasets-and-deployments)). Any Pod in the namespace with the label `app: notes-api` belongs to this Service. Notice that the Service never names a Pod. A Pod that starts later with the same label joins on its own.\n\nTwo ports matter. `port` is what clients connect to: port 80 on the Service. `targetPort` is where the container really listens: port 3000 in each Pod. Clients never need to know about the 3000.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'notes-api-service.yaml. Apply it with `kubectl apply -f notes-api-service.yaml`.',
      code: serviceYaml,
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Checking what you created.',
      code: `$ kubectl get service notes-api -n notes
NAME        TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)   AGE
notes-api   ClusterIP   10.96.120.15   <none>        80/TCP    2m

$ kubectl get endpointslices -n notes -l kubernetes.io/service-name=notes-api
NAME              ADDRESSTYPE   PORTS   ENDPOINTS                            AGE
notes-api-x7k2p   IPv4          3000    10.244.1.12,10.244.2.7,10.244.1.14   2m`,
    },
    {
      kind: 'text',
      text: 'Two things appeared. The Service got a cluster IP, `10.96.120.15`, and `EXTERNAL-IP` says `<none>`, because this address works only inside the cluster. And an EndpointSlice now lists the three matching Pods, with their real port, 3000. You never created that slice. Something else did, and that’s the next story.',
    },
    { kind: 'heading', text: 'What happens when you create a Service' },
    {
      kind: 'text',
      text: 'A Service isn’t a process, and it isn’t a box on the network. It’s a record in the API server. Three separate control loops react to it, each one watching the API server. One keeps the list of Pods, one programs every node, and one answers DNS queries. Let’s take them one at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Creating the notes-api Service',
        width: 800,
        height: 400,
        nodes: [aDev, aApi, aCtrl, aProxy, aDns],
        edges: [
          { id: 'd-a', from: 'dev', to: 'api' },
          { id: 'a-c', from: 'api', to: 'ctrl', both: true },
          { id: 'a-p', from: 'api', to: 'proxy' },
          { id: 'a-d', from: 'api', to: 'dns' },
        ],
        steps: [
          {
            title: 'Dev applies the Service',
            caption: 'The manifest goes to the API server like any other object. It holds a name, a selector and ports. It says nothing about which Pods exist.',
            focus: ['dev', 'api'],
            activeEdges: ['d-a'],
            packets: [{ path: ['dev', 'api'], label: 'create Service' }],
            inspect: [{ label: 'Command', content: '$ kubectl apply -f notes-api-service.yaml\nservice/notes-api created' }],
          },
          {
            title: 'The API server assigns a cluster IP',
            caption: 'The API server picks a free address from the cluster’s Service range, here `10.96.0.0/12`, stores the Service in etcd and answers `201 Created`. That IP stays with the Service for its whole life, like the number printed on the menu card.',
            focus: ['dev', 'api'],
            activeEdges: ['d-a'],
            nodeState: { api: { tone: 'ok', badge: '10.96.120.15' } },
            packets: [{ path: ['api', 'dev'], label: '201 Created', tone: 'response' }],
            inspect: [{ label: 'Stored Service (excerpt)', content: 'spec:\n  type: ClusterIP\n  clusterIP: 10.96.120.15\n  selector:\n    app: notes-api\n  ports:\n  - name: http\n    port: 80\n    targetPort: 3000' }],
          },
          {
            title: 'The EndpointSlice controller finds the Pods',
            caption: 'The EndpointSlice controller is watching Services. It sees the new one and looks up Pods in `notes` with the label `app: notes-api`. It finds three, and all three are ready.',
            focus: ['api', 'ctrl'],
            activeEdges: ['a-c'],
            packets: [{ path: ['api', 'ctrl'], label: 'Service added', tone: 'event' }],
            inspect: [{ label: 'Matching Pods (trimmed)', content: '$ kubectl get pods -n notes -l app=notes-api -o wide\nNAME                         READY   IP            NODE\nnotes-api-7d9c5b6f4d-2xkqp   1/1     10.244.1.12   node-1\nnotes-api-7d9c5b6f4d-9mzrt   1/1     10.244.2.7    node-2\nnotes-api-7d9c5b6f4d-tq4vw   1/1     10.244.1.14   node-1' }],
          },
          {
            title: 'It writes an EndpointSlice',
            caption: 'The controller creates an EndpointSlice labelled with the Service’s name. It holds one entry per Pod: its IP, the target port 3000 and its conditions. A slice holds up to 100 endpoints by default; bigger Services get several slices.',
            focus: ['api', 'ctrl'],
            activeEdges: ['a-c'],
            packets: [{ path: ['ctrl', 'api'], label: 'EndpointSlice', tone: 'data' }],
            inspect: [{ label: 'EndpointSlice (trimmed)', language: 'yaml', content: 'kind: EndpointSlice\nmetadata:\n  name: notes-api-x7k2p\n  labels:\n    kubernetes.io/service-name: notes-api\nports:\n- { name: http, protocol: TCP, port: 3000 }\nendpoints:\n- addresses: ["10.244.1.12"]\n  conditions: { ready: true }\n- addresses: ["10.244.2.7"]\n  conditions: { ready: true }\n- addresses: ["10.244.1.14"]\n  conditions: { ready: true }' }],
          },
          {
            title: 'kube-proxy on every node hears about it',
            caption: 'kube-proxy watches both Services and EndpointSlices. Every node’s kube-proxy now knows that `10.96.120.15:80` should go to one of three Pod addresses on port 3000.',
            focus: ['api', 'proxy'],
            activeEdges: ['a-p'],
            packets: [{ path: ['api', 'proxy'], label: 'Service + slice', tone: 'event' }],
          },
          {
            title: 'kube-proxy programs the kernel',
            caption: 'kube-proxy writes rules into each node’s kernel. From now on, the kernel itself redirects packets sent to the Service IP, and kube-proxy only keeps the rules current. The chain names here are shortened.',
            focus: ['proxy'],
            nodeState: { proxy: { tone: 'ok', badge: 'rules synced' } },
            inspect: [{ label: 'iptables rules (simplified)', language: 'text', content: rulesAll }],
          },
          {
            title: 'CoreDNS starts answering for the name',
            caption: 'CoreDNS also watches Services. It now answers queries for `notes-api.notes.svc.cluster.local` with the cluster IP. The pattern is always `<service>.<namespace>.svc.<cluster domain>`, and the cluster domain is usually `cluster.local`.',
            focus: ['api', 'dns'],
            activeEdges: ['a-d'],
            packets: [{ path: ['api', 'dns'], label: 'Service added', tone: 'event' }],
            inspect: [{ label: 'DNS record served', language: 'dns', content: 'notes-api.notes.svc.cluster.local. 30 IN A 10.96.120.15' }],
          },
          {
            title: 'A Pod stops being ready',
            caption: 'Later, the Pod `…-tq4vw` fails its readiness probe ([Probes and Pod health](lesson:probes-and-pod-health)). The controller’s watch reports the Pod’s status change, and it marks that endpoint `ready: false`. The Pod stays on the list, with a Closed sign.',
            focus: ['api', 'ctrl'],
            activeEdges: ['a-c'],
            nodeState: { ctrl: { tone: 'warn', badge: '1 not ready' } },
            packets: [
              { path: ['api', 'ctrl'], label: 'Pod not ready', tone: 'event' },
              { path: ['ctrl', 'api'], label: 'ready: false', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'EndpointSlice (excerpt)', language: 'yaml', content: '- addresses: ["10.244.1.14"]\n  conditions:\n    ready: false\n    serving: false\n    terminating: false' }],
          },
          {
            title: 'kube-proxy drops it from the rules',
            caption: 'kube-proxy sees the updated slice and rewrites the rules with only two endpoints. New connections stop going to the unready Pod within moments. When it passes its probe again, the same path adds it back.',
            focus: ['api', 'proxy'],
            activeEdges: ['a-p'],
            nodeState: { proxy: { tone: 'ok', badge: '2 endpoints' } },
            packets: [{ path: ['api', 'proxy'], label: 'slice updated', tone: 'event' }],
            inspect: [{ label: 'iptables rules (simplified)', language: 'text', content: 'KUBE-SVC-K3QJ7TQ2WXQ6N5MR  (2 endpoints)\n  random 1/2  -j KUBE-SEP-AAQ5...  (.1.12)\n              -j KUBE-SEP-BXR2...  (.2.7)' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'That’s how readiness and Services fit together. A failing readiness probe doesn’t restart a Pod. It only takes the Pod out of rotation by flipping its endpoint conditions. The full EndpointSlice spells out all three: `serving` follows the Pod’s readiness, `terminating` is set once the Pod is being deleted, and `ready` means "serving and not terminating".',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'The EndpointSlice the control plane keeps for notes-api, as `kubectl get endpointslice notes-api-x7k2p -n notes -o yaml` shows it (status fields trimmed). For a Service with a selector, you never write these by hand.',
      code: sliceYaml,
    },
    {
      kind: 'text',
      text: '**A Service is only a record. Three watchers turn it into a list of Pods, rules on every node and a DNS name.**',
    },
    { kind: 'heading', text: 'Following one request through a Service' },
    {
      kind: 'text',
      text: 'Now the data path. `notes-web` on node-1 calls `http://notes-api/notes`. Two things happen before any Pod sees the request. First, a DNS lookup turns the name into the cluster IP: the directory gives you the restaurant’s number. Then the kernel on node-1 rewrites the destination to one real Pod: the phone system rings a counter.\n\nThe rules live in the kernel’s **netfilter** framework, which runs every packet through tables of rules. We’ll use kube-proxy’s default mode, iptables. In your cluster, the chain names will have different hash suffixes.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'notes-web calls http://notes-api/notes',
        width: 800,
        height: 440,
        groups: [
          { id: 'n1', label: 'node-1', x: 20, y: 30, w: 470, h: 390 },
          { id: 'n2', label: 'node-2', x: 510, y: 30, w: 270, h: 390 },
        ],
        nodes: [bWeb, bRules, bDns, bApi1, bApi3, bApi2],
        edges: [
          { id: 'w-r', from: 'web', to: 'rules' },
          { id: 'r-d', from: 'rules', to: 'coredns' },
          { id: 'r-a1', from: 'rules', to: 'api1' },
          { id: 'r-a3', from: 'rules', to: 'api3' },
          { id: 'r-a2', from: 'rules', to: 'api2' },
        ],
        steps: [
          {
            title: 'The resolver reads resolv.conf',
            caption: 'The kubelet wrote `/etc/resolv.conf` into every container. `ndots:5` means a name with fewer than five dots is first tried with each search domain. So `notes-api` becomes `notes-api.notes.svc.cluster.local` on the first try.',
            focus: ['web'],
            nodeState: { web: { tone: 'busy', badge: 'resolving' } },
            inspect: [{ label: '/etc/resolv.conf in notes-web', language: 'text', content: 'nameserver 10.96.0.10\nsearch notes.svc.cluster.local svc.cluster.local cluster.local\noptions ndots:5' }],
          },
          {
            title: 'A DNS query goes to the cluster DNS',
            caption: '`10.96.0.10` is itself a Service: `kube-dns` in the `kube-system` namespace. So the same kind of rules you’re about to see send the query to one of the CoreDNS Pods.',
            focus: ['web', 'rules', 'coredns'],
            activeEdges: ['w-r', 'r-d'],
            packets: [{ path: ['web', 'rules', 'coredns'], label: 'A notes-api…?' }],
            inspect: [{ label: 'DNS query (UDP 53)', language: 'dns', content: ';; QUESTION SECTION:\n;notes-api.notes.svc.cluster.local. IN A' }],
          },
          {
            title: 'CoreDNS answers with the cluster IP',
            caption: 'CoreDNS returns the Service’s cluster IP, not a Pod IP. The answer is the same whichever Pods are running, and that’s the whole point.',
            focus: ['web', 'rules', 'coredns'],
            activeEdges: ['w-r', 'r-d'],
            packets: [{ path: ['coredns', 'rules', 'web'], label: '10.96.120.15', tone: 'response' }],
            inspect: [{ label: 'DNS answer', language: 'dns', content: ';; ANSWER SECTION:\nnotes-api.notes.svc.cluster.local. 30 IN A 10.96.120.15' }],
          },
          {
            title: 'notes-web connects to the Service IP',
            caption: 'notes-web sends the first TCP packet to `10.96.120.15:80`. No interface anywhere owns that address. As the packet enters node-1’s network stack from the Pod’s veth, netfilter checks it against kube-proxy’s rules.',
            focus: ['web', 'rules'],
            activeEdges: ['w-r'],
            packets: [{ path: ['web', 'rules'], label: 'SYN :80' }],
            inspect: [{ label: 'Packet', language: 'text', content: 'IP   10.244.1.21 -> 10.96.120.15\nTCP  52814 -> 80  [SYN]' }],
          },
          {
            title: 'KUBE-SERVICES matches the Service',
            caption: 'The `KUBE-SERVICES` chain has one rule per Service IP and port. This packet matches the rule for `notes-api`, so it jumps to that Service’s own chain.',
            focus: ['rules'],
            nodeState: { rules: { tone: 'busy', badge: 'match' } },
            inspect: [{ label: 'iptables-save (trimmed)', language: 'text', content: '-A KUBE-SERVICES -d 10.96.120.15/32 -p tcp\n  -m comment --comment "notes/notes-api:http cluster IP"\n  -m tcp --dport 80 -j KUBE-SVC-K3QJ7TQ2WXQ6N5MR' }],
          },
          {
            title: 'The Service chain picks a Pod at random',
            caption: 'The first rule matches one time in three. If it misses, the next matches one time in two, and the last always matches. That works out to an equal chance for each of the three Pods. This time the second rule wins: `10.244.2.7`.',
            focus: ['rules', 'api1', 'api3', 'api2'],
            activeEdges: ['r-a1', 'r-a3', 'r-a2'],
            nodeState: { rules: { tone: 'busy', badge: 'pick 1 of 3' }, api2: { tone: 'ok', badge: 'picked' } },
            inspect: [{ label: 'iptables-save (trimmed)', language: 'text', content: '-A KUBE-SVC-K3QJ7TQ2WXQ6N5MR -m statistic --mode random\n  --probability 0.33333333349 -j KUBE-SEP-AAQ5MEKH3NVDLGFT\n-A KUBE-SVC-K3QJ7TQ2WXQ6N5MR -m statistic --mode random\n  --probability 0.50000000000 -j KUBE-SEP-BXR2LZ6WQ4M7TPJA\n-A KUBE-SVC-K3QJ7TQ2WXQ6N5MR -j KUBE-SEP-C7LM3YH5RZ2KD6VE' }],
          },
          {
            title: 'DNAT to the chosen Pod',
            caption: 'The endpoint chain rewrites the destination to `10.244.2.7:3000`. The kernel’s connection tracker, conntrack, records the rewrite, so every later packet of this connection goes to the same Pod without rolling the dice again.',
            focus: ['rules'],
            nodeState: { rules: { tone: 'ok', badge: 'DNAT' } },
            inspect: [
              { label: 'iptables-save (trimmed)', language: 'text', content: '-A KUBE-SEP-BXR2LZ6WQ4M7TPJA -p tcp -m tcp\n  -j DNAT --to-destination 10.244.2.7:3000' },
              { label: 'conntrack entry (wrapped)', language: 'text', content: 'tcp 6 119 SYN_SENT\n  src=10.244.1.21 dst=10.96.120.15 sport=52814 dport=80\n  [UNREPLIED]\n  src=10.244.2.7 dst=10.244.1.21 sport=3000 dport=52814' },
            ],
          },
          {
            title: 'The packet crosses to node-2',
            caption: 'Now it’s an ordinary Pod-to-Pod packet, carried by the CNI plugin as in the previous lesson. The source is still notes-web’s own address.',
            focus: ['rules', 'api2'],
            activeEdges: ['r-a2'],
            packets: [{ path: ['rules', 'api2'], label: 'SYN :3000' }],
            inspect: [{ label: 'Packet after DNAT', language: 'text', content: 'IP   10.244.1.21 -> 10.244.2.7\nTCP  52814 -> 3000  [SYN]' }],
          },
          {
            title: 'The reply is translated back',
            caption: 'The Pod answers from `10.244.2.7:3000`. On node-1, conntrack recognizes the reply and rewrites its source back to `10.96.120.15:80`. notes-web sees an answer from the address it called and never learns the Pod’s IP.',
            focus: ['web', 'rules', 'api2'],
            activeEdges: ['r-a2', 'w-r'],
            nodeState: { web: { tone: 'ok', badge: 'connected' } },
            packets: [{ path: ['api2', 'rules', 'web'], label: 'SYN-ACK', tone: 'response' }],
            inspect: [{ label: 'Reply as notes-web sees it', language: 'text', content: 'IP   10.96.120.15 -> 10.244.1.21\nTCP  80 -> 52814  [SYN, ACK]' }],
          },
          {
            title: 'GET /notes rides the same connection',
            caption: 'notes-web completes the handshake and sends `GET /notes`. conntrack already knows this connection, so the kernel rewrites every packet to `10.244.2.7` without walking the rules again. The Pod answers with the notes.',
            focus: ['web', 'rules', 'api2'],
            activeEdges: ['w-r', 'r-a2'],
            nodeState: { web: { tone: 'ok', badge: '200 OK' } },
            packets: [
              { path: ['web', 'rules', 'api2'], label: 'GET /notes' },
              { path: ['api2', 'rules', 'web'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [
              { label: 'HTTP request', content: 'GET /notes HTTP/1.1\nHost: notes-api\nAccept: application/json' },
              { label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n[{ "id": 7, "title": "Groceries" }]' },
            ],
          },
          {
            title: 'The next connection may land elsewhere',
            caption: 'The choice is made once per connection, not per HTTP request. A new connection rolls the dice again and might reach `10.244.1.12`. Requests sent over one kept-alive connection all go to the same Pod.',
            focus: ['web', 'rules', 'api1'],
            activeEdges: ['w-r', 'r-a1'],
            packets: [
              { path: ['web', 'rules', 'api1'], label: 'new connection' },
              { path: ['api1', 'rules', 'web'], label: 'SYN-ACK', tone: 'response', delay: 2 },
            ],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'You run `ping 10.96.120.15` from a Pod and get no reply, yet `curl http://10.96.120.15` works. Is the Service broken?',
      answer: 'No. A cluster IP isn’t assigned to any interface, so nothing exists to answer a ping. kube-proxy’s rules match only the protocol and ports the Service declares, here TCP port 80, and rewrite those packets to a Pod. An ICMP ping matches no rule and goes nowhere. It’s like sending a fax to the restaurant’s number when the phone system only connects voice calls. To test a Service, connect to its port, for example with `curl` or `nc`.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Long-lived connections don’t rebalance',
      text: 'Because kube-proxy picks a Pod per connection, a client that keeps one connection open for hours sends all its traffic to one Pod: one very long phone call to one counter. HTTP/2 and gRPC clients often do exactly that. Adding replicas doesn’t help those clients until they reconnect. Common fixes are a client-side load balancer that connects to every Pod (using a headless Service, covered below), or a proxy that balances each request.',
    },
    {
      kind: 'text',
      text: '**The dice are rolled once per connection, not once per request.**',
    },
    { kind: 'heading', text: 'kube-proxy modes' },
    {
      kind: 'text',
      text: 'kube-proxy can program the kernel in different ways. The mode changes how the rules are stored and matched, not what a Service does. In iptables mode, the kernel checks a packet against the Service rules one by one, so the work grows with every Service you add. The nftables mode uses the successor to iptables in the Linux kernel. It finds the Service with one map lookup, which takes about the same time however many Services exist.',
    },
    {
      kind: 'table',
      caption: 'kube-proxy modes on Linux, as of Kubernetes 1.37. Set the mode explicitly in kube-proxy’s configuration so an upgrade can’t change it for you.',
      columns: ['Mode', 'Status', 'Notes'],
      rows: [
        ['`iptables`', 'The default when no mode is set', 'Rule count grows with Services and endpoints; matching cost grows with the number of Services.'],
        ['`nftables`', 'Stable (GA) since Kubernetes 1.33; recommended', 'Needs Linux kernel 5.13 or later. The docs say a future version will make it the default.'],
        ['`ipvs`', 'Deprecated since Kubernetes 1.35; off by default from 1.40 and removed in 1.43', 'It never handled every Service edge case correctly. The project recommends moving to `nftables`.'],
      ],
    },
    {
      kind: 'text',
      text: 'kube-proxy is also optional. Some CNI plugins implement Services themselves. Cilium, for example, can replace kube-proxy entirely using eBPF: small programs loaded into the kernel. The Service API and its behavior stay the same.',
    },
    { kind: 'heading', text: 'Reaching a Service from outside: NodePort and LoadBalancer' },
    {
      kind: 'text',
      text: 'So far, the number on the menu card works only from inside the building, like an office extension. A cluster IP works only inside the cluster: a browser at home can’t reach `10.96.120.15`. Two Service types open a door to the outside, and each builds on the one before.\n\nA **NodePort** Service opens the same port on every node, chosen by default from 30000–32767. Kubernetes still gives it a cluster IP, "the same as if you had requested a Service of `type: ClusterIP`". A **LoadBalancer** Service starts as a NodePort Service. Then the cloud-controller-manager asks the cloud provider for a load balancer and points it at that node port.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'NodePort, then LoadBalancer, on top of the same ClusterIP rules',
        width: 800,
        height: 360,
        nodes: [cClient, cLb, cNode1, cNode2, cPod],
        edges: [
          { id: 'c-n1', from: 'client', to: 'node1' },
          { id: 'c-lb', from: 'client', to: 'lb', hidden: true },
          { id: 'lb-n1', from: 'lb', to: 'node1', hidden: true },
          { id: 'lb-n2', from: 'lb', to: 'node2', hidden: true },
          { id: 'n1-p', from: 'node1', to: 'pod' },
          { id: 'n2-p', from: 'node2', to: 'pod' },
        ],
        steps: [
          {
            title: 'Make it a NodePort Service',
            caption: 'Dev changes `type` to `NodePort`. The control plane picks port 31380 from the node port range, and kube-proxy on every node adds rules for that port, on top of the cluster IP rules already there. We’ll follow a single notes-api Pod, on node-2.',
            focus: ['node1', 'node2'],
            nodeState: { node1: { badge: ':31380 open' }, node2: { badge: ':31380 open' } },
            inspect: [
              { label: 'Service change', language: 'yaml', content: 'spec:\n  type: NodePort\n  ports:\n  - port: 80\n    targetPort: 3000\n    nodePort: 31380   # optional; omit to auto-pick' },
              { label: 'Result (trimmed)', content: '$ kubectl get service notes-api -n notes\nNAME        TYPE       CLUSTER-IP     PORT(S)\nnotes-api   NodePort   10.96.120.15   80:31380/TCP' },
            ],
          },
          {
            title: 'A client connects to any node’s port',
            caption: 'The client sends `GET /notes` to node-1 on port 31380. It could pick any node. Every node accepts traffic on the port, even one with no notes-api Pod.',
            focus: ['client', 'node1'],
            activeEdges: ['c-n1'],
            packets: [{ path: ['client', 'node1'], label: 'GET /notes' }],
          },
          {
            title: 'node-1 forwards it to a Pod',
            caption: 'node-1’s rules match port 31380 and jump into the same Service chain as before, which picks a Pod. The chosen Pod runs on node-2, so node-1 forwards the packet there. By default it also rewrites the source to its own IP, so the reply comes back through node-1.',
            focus: ['node1', 'pod'],
            activeEdges: ['n1-p'],
            packets: [{ path: ['node1', 'pod'], label: 'to :3000' }],
            inspect: [{ label: 'iptables-save (trimmed)', language: 'text', content: '-A KUBE-NODEPORTS -p tcp\n  -m comment --comment "notes/notes-api:http"\n  -m tcp --dport 31380 -j KUBE-EXT-K3QJ7TQ2WXQ6N5MR\n(KUBE-EXT-... marks the packet for source NAT,\n then jumps to KUBE-SVC-K3QJ7TQ2WXQ6N5MR)' }],
          },
          {
            title: 'The reply returns through node-1',
            caption: 'The Pod replies to node-1, which undoes both rewrites and answers the client. It works, but clients must know node addresses, and removing a node breaks them.',
            focus: ['client', 'node1', 'pod'],
            activeEdges: ['n1-p', 'c-n1'],
            packets: [{ path: ['pod', 'node1', 'client'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'Make it a LoadBalancer Service',
            caption: 'Dev changes `type` to `LoadBalancer`. The cloud-controller-manager asks the cloud for a load balancer with a public address and points it at port 31380 on the nodes. The address appears in the Service’s status.',
            show: ['lb', 'c-lb', 'lb-n1', 'lb-n2'],
            hide: ['c-n1'],
            focus: ['lb', 'node1', 'node2'],
            activeEdges: ['lb-n1', 'lb-n2'],
            nodeState: { lb: { tone: 'ok', badge: 'provisioned' } },
            inspect: [{ label: 'Result (trimmed)', content: '$ kubectl get service notes-api -n notes\nNAME        TYPE           EXTERNAL-IP    PORT(S)\nnotes-api   LoadBalancer   203.0.113.10   80:31380/TCP' }],
          },
          {
            title: 'The client uses one stable address',
            caption: 'The client connects to `203.0.113.10:80`. The cloud load balancer checks which nodes are healthy and forwards the connection to one of them, here node-2, on port 31380.',
            focus: ['client', 'lb', 'node2'],
            activeEdges: ['c-lb', 'lb-n2'],
            packets: [{ path: ['client', 'lb', 'node2'], label: 'GET /notes' }],
          },
          {
            title: 'node-2 sends it to a Pod',
            caption: 'From the node port on, the path is the same as before: the Service chain picks a ready Pod. This time the pick is on node-2 itself, so no extra hop is needed. The reply goes back the way it came.',
            focus: ['client', 'lb', 'node2', 'pod'],
            activeEdges: ['n2-p', 'lb-n2', 'c-lb'],
            packets: [
              { path: ['node2', 'pod'], label: 'to :3000' },
              { path: ['pod', 'node2', 'lb', 'client'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Optional: keep traffic on the node',
            caption: 'With `externalTrafficPolicy: Local`, a node sends outside traffic only to its own ready Pods and keeps the client’s source address. The load balancer health-checks each node and skips nodes with no ready Pod. The default, `Cluster`, spreads traffic across all Pods.',
            focus: ['lb', 'node2', 'pod'],
            activeEdges: ['lb-n2', 'n2-p'],
            nodeState: { node1: { tone: 'warn', badge: 'no local Pod' }, node2: { tone: 'ok', badge: 'local Pod' } },
            inspect: [{ label: 'Service change', language: 'yaml', content: 'spec:\n  type: LoadBalancer\n  externalTrafficPolicy: Local' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Each LoadBalancer Service gets its own cloud load balancer, and each one costs money. It also works at the TCP level, so it can’t send `/notes` and `/admin` to different Services or handle HTTPS certificates for you. The next lesson, [Ingress and the Gateway API](lesson:ingress-and-gateway-api), puts one HTTP-aware entry point in front of many Services.\n\n**NodePort is ClusterIP plus a port on every node. LoadBalancer is NodePort plus a cloud load balancer.**',
    },
    { kind: 'heading', text: 'Headless and ExternalName Services' },
    {
      kind: 'text',
      text: 'Sometimes a client wants every Pod’s address, not one virtual IP. A **headless Service** sets `clusterIP: None`. It gets no cluster IP, and kube-proxy ignores it. Instead, its DNS name returns the IPs of all the ready Pods behind it. [StatefulSets](lesson:statefulsets-daemonsets-and-jobs) use headless Services to give each Pod its own DNS name, such as `postgres-0.postgres.notes.svc.cluster.local`.\n\nAn **ExternalName** Service is only a DNS alias. Its name returns a CNAME record pointing at an outside host name, with no proxying at all.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'DNS answers for a normal Service and a headless one (simplified `dig` output).',
      code: `;; normal Service: one record, the cluster IP
notes-api.notes.svc.cluster.local.  30 IN A 10.96.120.15

;; headless Service (clusterIP: None): one record per ready Pod
postgres.notes.svc.cluster.local.   30 IN A 10.244.2.8`,
    },
    {
      kind: 'table',
      caption: 'Service types. Each row from ClusterIP to LoadBalancer adds to the one above it.',
      columns: ['Type', 'What you get', 'Reachable from', 'Typical use'],
      rows: [
        ['`ClusterIP` (default)', 'A virtual IP and DNS name', 'Inside the cluster only', 'Calls between services, such as notes-web to notes-api'],
        ['`NodePort`', 'ClusterIP, plus the same port on every node', 'Anything that can reach the nodes', 'Testing, or plugging in your own load balancer'],
        ['`LoadBalancer`', 'NodePort, plus a cloud load balancer', 'The internet or a private network', 'Exposing one TCP or UDP service, or an Ingress controller'],
        ['Headless (`clusterIP: None`)', 'DNS records for each Pod, no virtual IP', 'Inside the cluster', 'StatefulSets, client-side load balancing'],
        ['`ExternalName`', 'A DNS CNAME to an outside name', 'Inside the cluster', 'Giving an external database a cluster name'],
      ],
    },
    {
      kind: 'text',
      text: 'One last naming rule. Inside its own namespace, a Pod can use the short name `notes-api`, thanks to the search domains in `resolv.conf`. A Pod in another namespace must add the namespace: `notes-api.notes`. The full name, `notes-api.notes.svc.cluster.local`, works from anywhere in the cluster.\n\n**Pods come and go. The Service’s name and address stay.**',
    },
  ],
  takeaways: [
    'A Service gives a changing set of Pods one stable DNS name and virtual IP; its selector decides which Pods belong to it.',
    'The EndpointSlice controller lists the matching Pods and their readiness; an unready Pod stays listed but gets no new traffic.',
    'kube-proxy doesn’t carry traffic: it writes kernel rules on every node that DNAT the Service IP to one ready Pod, once per connection.',
    'CoreDNS answers `<service>.<namespace>.svc.cluster.local` with the cluster IP; headless Services return Pod IPs instead.',
    'NodePort adds a port on every node on top of ClusterIP, and LoadBalancer adds a cloud load balancer on top of NodePort.',
    'iptables is still the default kube-proxy mode, nftables is stable and recommended, and IPVS is deprecated.',
  ],
  explainIt:
    'A Service puts a stable virtual IP and DNS name in front of Pods that come and go. The EndpointSlice controller keeps a list of the Pods matching its selector and marks which are ready. On every node, kube-proxy watches Services and EndpointSlices and writes kernel rules, so a packet to the Service IP is rewritten with DNAT to one ready Pod, chosen per connection. Clients find the IP through CoreDNS, using names like notes-api.notes.svc.cluster.local. NodePort and LoadBalancer build on that, adding a port on every node and then a cloud load balancer in front.',
  references: [
    {
      title: 'Service',
      url: 'https://kubernetes.io/docs/concepts/services-networking/service/',
      source: 'Kubernetes documentation',
      note: 'The reference for every Service type and field, including headless and ExternalName Services.',
    },
    {
      title: 'Virtual IPs and Service Proxies',
      url: 'https://kubernetes.io/docs/reference/networking/virtual-ips/',
      source: 'Kubernetes documentation',
      note: 'How kube-proxy works in each mode, the current default, and the IPVS deprecation. Detailed and current.',
    },
    {
      title: 'DNS for Services and Pods',
      url: 'https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/',
      source: 'Kubernetes documentation',
      note: 'The DNS record formats, search domains and Pod DNS policies.',
    },
    {
      title: 'EndpointSlices',
      url: 'https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/',
      source: 'Kubernetes documentation',
      note: 'The EndpointSlice API, its conditions and how slices are split.',
    },
    {
      title: 'NFTables mode for kube-proxy',
      url: 'https://kubernetes.io/blog/2025/02/28/nftables-kube-proxy/',
      source: 'Kubernetes blog',
      note: 'Why the nftables mode was built, with real iptables and nftables rules side by side.',
    },
  ],
});
