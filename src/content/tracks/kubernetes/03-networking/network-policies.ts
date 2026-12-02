import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram A: default deny, then allow only what is needed ---------- */

const aWeb: DiagramNode = {
  id: 'web',
  label: 'notes-web Pod',
  sublabel: 'app: notes-web',
  kind: 'container',
  x: 140,
  y: 100,
  w: 170,
  info: 'Renders the web pages and calls notes-api. It has no reason to talk to the database directly.',
};

const aApi: DiagramNode = {
  id: 'api',
  label: 'notes-api Pod',
  sublabel: 'app: notes-api',
  kind: 'container',
  x: 140,
  y: 290,
  w: 170,
  info: 'The API. It’s the only part of the app that should ever connect to Postgres, on port 5432.',
};

const aPg: DiagramNode = {
  id: 'pg',
  label: 'postgres Pod',
  sublabel: 'app: postgres',
  kind: 'database',
  x: 440,
  y: 190,
  w: 170,
  info: 'PostgreSQL, listening on port 5432. The goal: only notes-api may connect to it, like a lift lobby only Tower B’s residents may enter.',
};

const aDns: DiagramNode = {
  id: 'dns',
  label: 'CoreDNS Pod',
  sublabel: 'k8s-app: kube-dns',
  kind: 'dns',
  x: 690,
  y: 190,
  w: 160,
  info: 'The cluster DNS server, in the `kube-system` namespace. Every Pod that connects to a Service by name talks to it first, on port 53.',
};

/* ---------- Diagram B: how a plugin enforces a policy ---------- */

const bDev: DiagramNode = {
  id: 'dev',
  label: 'kubectl',
  sublabel: 'run by Dev',
  kind: 'user',
  x: 100,
  y: 80,
  w: 150,
  info: 'Dev applies the NetworkPolicy like any other object.',
};

const bApiServer: DiagramNode = {
  id: 'apiserver',
  label: 'API server',
  sublabel: 'stores the policy',
  kind: 'server',
  x: 360,
  y: 80,
  w: 170,
  info: 'The kube-apiserver stores the policy, like a rule pinned on the notice board. Kubernetes itself does nothing else with it: enforcement is entirely up to the network plugin.',
};

const bAgent: DiagramNode = {
  id: 'agent',
  label: 'Plugin agent',
  sublabel: 'on node-2',
  kind: 'service',
  x: 630,
  y: 80,
  w: 170,
  info: 'The network plugin’s agent on each node, usually run as a DaemonSet (for example Calico’s or Cilium’s agent). It watches NetworkPolicies, Pods and namespaces and programs the kernel to match.',
};

const bFilter: DiagramNode = {
  id: 'filter',
  label: 'Kernel filter',
  sublabel: 'at postgres Pod’s veth',
  kind: 'generic',
  x: 630,
  y: 250,
  w: 190,
  info: 'Packet filtering in node-2’s kernel, in front of the Postgres Pod’s interface: the guard at the lobby door. Depending on the plugin, it uses iptables, nftables or eBPF programs.',
};

const bPg: DiagramNode = {
  id: 'pg',
  label: 'postgres Pod',
  sublabel: '10.244.2.8',
  kind: 'database',
  x: 630,
  y: 380,
  w: 170,
  info: 'The Postgres Pod on node-2. Only packets that pass the filter reach it.',
};

const bApi: DiagramNode = {
  id: 'api',
  label: 'notes-api Pod',
  sublabel: '10.244.1.12',
  kind: 'container',
  x: 130,
  y: 250,
  w: 170,
  info: 'A notes-api Pod on node-1, labelled `app: notes-api`.',
};

const bWeb: DiagramNode = {
  id: 'web',
  label: 'notes-web Pod',
  sublabel: '10.244.1.21',
  kind: 'container',
  x: 130,
  y: 380,
  w: 170,
  info: 'A notes-web Pod, labelled `app: notes-web`. No policy allows it to reach Postgres.',
};

const bNewApi: DiagramNode = {
  id: 'newapi',
  label: 'new notes-api',
  sublabel: '10.244.1.30',
  kind: 'container',
  x: 360,
  y: 250,
  w: 170,
  hidden: true,
  info: 'A replica that a rollout just started. It has a new IP, but the same `app: notes-api` label.',
};

const defaultDenyYaml = `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: notes
spec:
  podSelector: {}        # every Pod in the namespace
  policyTypes:
  - Ingress
  - Egress               # no rules listed: nothing is allowed`;

const postgresYaml = `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: postgres-allow-api
  namespace: notes
spec:
  podSelector:
    matchLabels:
      app: postgres      # this policy protects the Postgres Pods
  policyTypes:
  - Ingress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: notes-api # only notes-api Pods in this namespace
    ports:
    - protocol: TCP
      port: 5432`;

const apiEgressYaml = `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-allow-postgres
  namespace: notes
spec:
  podSelector:
    matchLabels:
      app: notes-api     # this policy applies to notes-api Pods
  policyTypes:
  - Egress
  egress:
  - to:
    - podSelector:
        matchLabels:
          app: postgres
    ports:
    - protocol: TCP
      port: 5432`;

const dnsYaml = `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns
  namespace: notes
spec:
  podSelector: {}        # every Pod in the namespace may use DNS
  policyTypes:
  - Egress
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          kubernetes.io/metadata.name: kube-system
      podSelector:       # no dash: AND with the namespaceSelector
        matchLabels:
          k8s-app: kube-dns
    ports:
    - protocol: UDP
      port: 53
    - protocol: TCP
      port: 53`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'During a security review, someone asks Dev a simple question: "Which Pods can connect to your Postgres database?" Dev starts a throwaway Pod in an old `demo` namespace that nobody has touched in months, and points it at Postgres on port 5432. The connection opens.\n\nThat’s the flip side of [the Kubernetes networking model](lesson:kubernetes-networking-model). Every Pod can reach every other Pod, which makes wiring easy. It also means that if an attacker breaks into one small, forgotten service, they can try everything else from there, the database included.\n\nA **NetworkPolicy** is a firewall rule for Pods. It says which traffic a group of Pods may receive and send, and everything else to or from those Pods is blocked. Let’s build the policies that let only `notes-api` reach Postgres, including the DNS rule almost everyone forgets the first time.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Tower B’s lift lobby',
      text: 'In a big housing society, anyone inside the compound can walk into any tower. Then Tower B’s association pins up a rule: only residents of Tower B may enter Tower B’s lift lobby. From that moment, the guard at that lobby lets in only the people the rule names. Towers without a rule stay open.\n\nNotice how such rules work. There are no "keep out" lists, only lists of who may come in. Pin up a second rule, "and the plumber on Tuesdays", and it adds to the first instead of replacing it. And a rule on the notice board does nothing unless a guard at the lobby applies it.',
    },
    {
      kind: 'table',
      caption: 'The society and the cluster, part by part.',
      columns: ['In the society', 'In the cluster'],
      rows: [
        ['A tower’s lift lobby', 'The Pods a policy selects'],
        ['"Only residents of Tower B"', 'An allowed source, such as Pods labelled `app: notes-api`'],
        ['A lobby with at least one rule', 'An isolated Pod: only allowed traffic gets in'],
        ['A rule about where residents may go', 'An egress policy'],
        ['A second rule adds names', 'Policies are additive'],
        ['The guard who applies the rules', 'The network plugin, enforcing policies on each node'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'NetworkPolicy', meaning: 'A Kubernetes object that selects Pods and lists the traffic allowed to and from them.' },
        { term: 'Ingress and egress', meaning: 'In a NetworkPolicy, ingress is traffic coming into a Pod and egress is traffic leaving it. This has nothing to do with the Ingress object from the previous lesson.' },
        { term: 'Isolated Pod', meaning: 'A Pod selected by at least one policy for a direction. In that direction, it accepts only what some policy allows.' },
        { term: 'Default deny', meaning: 'A policy that selects every Pod in a namespace and allows nothing, so every connection must be allowed explicitly.' },
        { term: 'Selector', meaning: 'A label match that picks Pods (`podSelector`) or namespaces (`namespaceSelector`). `ipBlock` picks IP ranges instead.' },
      ],
    },
    { kind: 'heading', text: 'The rules in brief' },
    {
      kind: 'text',
      text: 'By default a Pod is **non-isolated**: every incoming and outgoing connection is allowed. Once any NetworkPolicy selects a Pod for ingress, that Pod becomes isolated for ingress, and it accepts only the connections some policy allows. Egress works the same way, separately.\n\nThree more rules explain almost every surprise. First, policies only ever add permissions. They "do not conflict; they are additive", so their order doesn’t matter, and the result is the union of every policy that selects the Pod. Second, a connection between two Pods needs both sides: the egress policy on the source and the ingress policy on the destination must allow it. Third, replies to an allowed connection are allowed automatically, so you never write rules for return traffic.\n\n**A selected Pod accepts only what some policy allows, and each new policy can only allow more.**',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Policies need a plugin that enforces them',
      text: 'Kubernetes stores NetworkPolicy objects, but the network plugin enforces them. The docs warn: "Creating a NetworkPolicy resource without a controller that implements it will have no effect." Calico and Cilium enforce policies. Flannel on its own doesn’t, although it can be paired with a policy engine. On a managed cluster, check that policy enforcement is turned on. Otherwise your policies are rules on a notice board with no guard: silently ignored.',
    },
    { kind: 'heading', text: 'Anatomy of a policy' },
    {
      kind: 'text',
      text: 'A policy has three parts. `podSelector` picks the Pods it applies to, in the policy’s own namespace; an empty selector, `{}`, means all of them. `policyTypes` says whether it covers ingress, egress or both. Then `ingress` rules list allowed sources (`from`), and `egress` rules list allowed destinations (`to`), each with optional ports.\n\nHere’s the rule for Postgres’s lift lobby. It selects Pods labelled `app: postgres` and allows incoming connections only from Pods labelled `app: notes-api`, only on TCP port 5432.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'postgres-allow-api.yaml. Policies select Pods by label, not Services: the rule names the Postgres Pods and the port the container listens on.',
      code: postgresYaml,
    },
    {
      kind: 'table',
      caption: 'The kinds of peers a `from` or `to` entry can name.',
      columns: ['Peer', 'Selects', 'Example use'],
      rows: [
        ['`podSelector`', 'Pods with matching labels, in the policy’s own namespace', 'notes-api Pods may reach Postgres'],
        ['`namespaceSelector`', 'All Pods in namespaces with matching labels', 'Anything in the `monitoring` namespace may scrape metrics'],
        ['`namespaceSelector` and `podSelector` in one entry', 'Pods with matching labels in matching namespaces (both must match)', 'Only the CoreDNS Pods in `kube-system`'],
        ['`ipBlock`', 'An IP range in CIDR notation, with optional `except` ranges', 'A managed database outside the cluster at `10.20.0.0/24`'],
      ],
    },
    {
      kind: 'text',
      text: 'Namespaces are selected by label. Conveniently, the control plane sets an immutable label, `kubernetes.io/metadata.name`, on every namespace, with the namespace’s name as its value. So `kubernetes.io/metadata.name: kube-system` always means "the `kube-system` namespace".',
    },
    { kind: 'heading', text: 'Locking down the notes namespace, step by step' },
    {
      kind: 'text',
      text: 'The safe pattern is **default deny**: first block everything in the namespace, then allow each connection the app really needs. You end up with an exact list of who talks to whom.\n\nLet’s watch Dev do this for the `notes` namespace, and keep an eye on DNS. Connecting to `postgres` by name starts with a DNS query to CoreDNS, and that query is egress traffic like any other.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From allow-all to only notes-api reaching Postgres',
        width: 800,
        height: 400,
        groups: [
          { id: 'ns-notes', label: 'namespace notes', x: 20, y: 30, w: 560, h: 350 },
          { id: 'ns-kube', label: 'namespace kube-system', x: 600, y: 30, w: 180, h: 350 },
        ],
        nodes: [aWeb, aApi, aPg, aDns],
        edges: [
          { id: 'w-a', from: 'web', to: 'api' },
          { id: 'w-p', from: 'web', to: 'pg' },
          { id: 'a-p', from: 'api', to: 'pg' },
          { id: 'a-d', from: 'api', to: 'dns', curve: 60 },
        ],
        steps: [
          {
            title: 'No policies: everything is open',
            caption: 'With no NetworkPolicy in the namespace, every Pod is non-isolated. notes-web can connect straight to Postgres, and so could any Pod in any other namespace.',
            focus: ['web', 'pg'],
            activeEdges: ['w-p'],
            nodeState: { pg: { tone: 'warn', badge: 'open to all' } },
            packets: [
              { path: ['web', 'pg'], label: 'SYN :5432' },
              { path: ['pg', 'web'], label: 'SYN-ACK', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Command', content: '$ kubectl get networkpolicy -n notes\nNo resources found in notes namespace.' }],
          },
          {
            title: 'Dev applies a default deny',
            caption: 'An empty `podSelector` selects every Pod in `notes`, and listing both policy types with no rules allows nothing. Every Pod is now isolated in both directions.',
            focus: ['web', 'api', 'pg'],
            nodeState: { web: { tone: 'warn', badge: 'isolated' }, api: { tone: 'warn', badge: 'isolated' }, pg: { tone: 'warn', badge: 'isolated' } },
            inspect: [{ label: 'default-deny-all', content: defaultDenyYaml.replace(/ {2,}#.*$/gm, '') }],
          },
          {
            title: 'notes-api breaks at the very first step',
            caption: 'notes-api tries to connect to `postgres`. Before it can, it must look the name up, and the DNS query to CoreDNS is egress. It’s dropped. Most plugins drop blocked packets silently, so the app sees a timeout, not a clear refusal.',
            focus: ['api', 'dns'],
            activeEdges: ['a-d'],
            nodeState: { api: { tone: 'error', badge: 'DNS timeout' } },
            packets: [{ path: ['api', 'dns'], label: 'A postgres?', tone: 'error' }],
            inspect: [{ label: 'notes-api log', language: 'text', content: 'Error: getaddrinfo EAI_AGAIN postgres' }],
          },
          {
            title: 'Allow Postgres to accept notes-api',
            caption: 'Dev adds an ingress policy on Postgres: TCP 5432, only from Pods labelled `app: notes-api`. That covers the receiving side of the connection.',
            focus: ['api', 'pg'],
            activeEdges: ['a-p'],
            nodeState: { pg: { tone: 'ok', badge: 'in: notes-api' } },
            inspect: [{ label: 'postgres-allow-api (excerpt)', language: 'yaml', content: 'spec:\n  podSelector:\n    matchLabels: { app: postgres }\n  policyTypes: [Ingress]\n  ingress:\n  - from:\n    - podSelector:\n        matchLabels: { app: notes-api }\n    ports:\n    - { protocol: TCP, port: 5432 }' }],
          },
          {
            title: 'Allow notes-api to send to Postgres',
            caption: 'notes-api is isolated for egress too, and a connection needs both sides. So Dev adds an egress policy on notes-api that allows TCP 5432 to the Postgres Pods.',
            focus: ['api', 'pg'],
            activeEdges: ['a-p'],
            nodeState: { api: { tone: 'ok', badge: 'out: postgres' }, pg: { tone: 'ok', badge: 'in: notes-api' } },
            inspect: [{ label: 'api-allow-postgres (excerpt)', language: 'yaml', content: 'spec:\n  podSelector:\n    matchLabels: { app: notes-api }\n  policyTypes: [Egress]\n  egress:\n  - to:\n    - podSelector:\n        matchLabels: { app: postgres }\n    ports:\n    - { protocol: TCP, port: 5432 }' }],
          },
          {
            title: 'Still broken: DNS is still blocked',
            caption: 'Dev runs the test again and gets the same error. Both Postgres policies are correct, but the name lookup still never leaves the Pod, because nothing allows egress to CoreDNS on port 53. This is the classic default-deny gotcha.',
            focus: ['api', 'dns'],
            activeEdges: ['a-d'],
            nodeState: { api: { tone: 'error', badge: 'DNS timeout' } },
            packets: [{ path: ['api', 'dns'], label: 'A postgres?', tone: 'error' }],
            inspect: [{ label: 'notes-api log', language: 'text', content: 'Error: getaddrinfo EAI_AGAIN postgres' }],
          },
          {
            title: 'Allow DNS for every Pod in the namespace',
            caption: 'Dev allows egress on port 53, UDP and TCP, to the CoreDNS Pods in `kube-system`. The namespace selector and Pod selector sit in one entry, so a destination must match both. The docs warn about exactly this: deny-all egress "also blocks DNS traffic".',
            focus: ['api', 'dns'],
            activeEdges: ['a-d'],
            nodeState: { dns: { tone: 'ok', badge: 'in from notes' } },
            inspect: [{ label: 'allow-dns (excerpt)', language: 'yaml', content: 'spec:\n  podSelector: {}\n  policyTypes: [Egress]\n  egress:\n  - to:\n    - namespaceSelector:\n        matchLabels:\n          kubernetes.io/metadata.name: kube-system\n      podSelector:\n        matchLabels: { k8s-app: kube-dns }\n    ports:\n    - { protocol: UDP, port: 53 }\n    - { protocol: TCP, port: 53 }' }],
          },
          {
            title: 'The lookup succeeds',
            caption: 'The DNS query now leaves notes-api and reaches CoreDNS, which has no policy of its own and accepts it. The answer comes back automatically, because replies to an allowed connection are always allowed. `postgres` is a headless Service, so the answer is the Pod’s own IP.',
            focus: ['api', 'dns'],
            activeEdges: ['a-d'],
            nodeState: { api: { tone: 'ok', badge: 'resolved' } },
            packets: [
              { path: ['api', 'dns'], label: 'A postgres?' },
              { path: ['dns', 'api'], label: '10.244.2.8', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'DNS answer', language: 'dns', content: 'postgres.notes.svc.cluster.local. 30 IN A 10.244.2.8' }],
          },
          {
            title: 'notes-api reaches Postgres',
            caption: 'notes-api connects to the address it got, `10.244.2.8:5432`. notes-api’s egress policy allows it and Postgres’s ingress policy allows it, so the connection opens.',
            focus: ['api', 'pg'],
            activeEdges: ['a-p'],
            nodeState: { api: { tone: 'ok', badge: 'connected' }, pg: { tone: 'ok', badge: 'allowed' } },
            packets: [
              { path: ['api', 'pg'], label: 'SYN :5432' },
              { path: ['pg', 'api'], label: 'SYN-ACK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'notes-web is kept out',
            caption: 'notes-web tries Postgres again. Two things stop it: no policy allows egress from notes-web to Postgres, and Postgres accepts only notes-api. The packet is dropped. An attacker inside notes-web hits the same wall.',
            focus: ['web', 'pg'],
            activeEdges: ['w-p'],
            nodeState: { web: { tone: 'error', badge: 'timeout' }, pg: { tone: 'ok', badge: 'denied' } },
            packets: [{ path: ['web', 'pg'], label: 'SYN :5432', tone: 'error' }],
          },
          {
            title: 'Remember the traffic you do want',
            caption: 'Default deny also blocks notes-web calling notes-api, and the Gateway proxy reaching both. Each wanted path needs its own allow rule. List them all before you apply a default deny to a live namespace.',
            focus: ['web', 'api'],
            activeEdges: ['w-a'],
            nodeState: { api: { tone: 'warn', badge: 'needs a rule' } },
            packets: [{ path: ['web', 'api'], label: 'GET /notes', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'The four policies from the diagram, complete. On a live namespace, apply the allow rules before the default deny, so nothing breaks in between.',
      code: `${defaultDenyYaml}\n---\n${postgresYaml}\n---\n${apiEgressYaml}\n---\n${dnsYaml}`,
    },
    {
      kind: 'text',
      text: 'The allow-dns policy assumes the CoreDNS Pods carry the label `k8s-app: kube-dns`, which most clusters keep for compatibility with the older kube-dns. Check yours with `kubectl get pods -n kube-system --show-labels`. Allow TCP as well as UDP on port 53, because DNS switches to TCP for large answers.\n\n**A default deny blocks DNS too. Allow port 53, or nothing can even look up a name.**',
    },
    {
      kind: 'think',
      question: 'Postgres has an ingress policy that allows only notes-api. Later, someone adds a second policy on Postgres that allows ingress from the `monitoring` namespace. Does the second policy weaken or override the first?',
      answer: 'Neither. Policies are additive. Postgres now accepts connections allowed by either policy: from notes-api, or from Pods in `monitoring`. Nothing else is affected, and the order in which they were created doesn’t matter. That’s why NetworkPolicy has no "deny" rules. A Pod is closed in a direction as soon as any policy selects it, and every policy can only open more. To shrink access, you have to find and change the policies that allow too much.',
    },
    { kind: 'heading', text: 'Allowing the traffic you do want' },
    {
      kind: 'text',
      text: 'After a default deny, notes-api must accept requests from notes-web, and from the Gateway proxy set up in the previous lesson. The proxy runs in the `infra` namespace. Its Pod labels depend on your Gateway implementation; here they’re `app: gateway-proxy`. notes-web also needs egress to notes-api, and the proxy needs egress if its own namespace has a default deny.\n\nThe policy below also shows the most common YAML mistake in NetworkPolicies. Inside `from`, each item that starts with a dash is a separate allowed source. A `namespaceSelector` and a `podSelector` in the same item must both match. Put a dash in front of the `podSelector`, and they become two separate sources.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'api-allow-ingress.yaml: notes-api accepts port 3000 from notes-web, and from the Gateway proxy Pods in the infra namespace.',
      code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-allow-ingress
  namespace: notes
spec:
  podSelector:
    matchLabels:
      app: notes-api
  policyTypes:
  - Ingress
  ingress:
  - from:
    - podSelector:               # source 1: notes-web in this namespace
        matchLabels:
          app: notes-web
    - namespaceSelector:         # source 2: proxy Pods in infra (both must match)
        matchLabels:
          kubernetes.io/metadata.name: infra
      podSelector:
        matchLabels:
          app: gateway-proxy
    ports:
    - protocol: TCP
      port: 3000`,
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'One dash changes everything',
      text: 'Write `- podSelector:` instead of `podSelector:` under the `namespaceSelector` above, and the rule silently widens. It would allow every Pod in the `infra` namespace, plus any Pod labelled `app: gateway-proxy` in `notes`. Both forms are valid YAML, so nothing warns you. When in doubt, the docs suggest `kubectl describe networkpolicy` to see how Kubernetes read the policy.',
    },
    { kind: 'heading', text: 'Inside the plugin: how a policy is enforced' },
    {
      kind: 'text',
      text: 'Policies are written with labels, but packets carry only IP addresses. Something has to translate. The plugin’s agent on each node does it: it watches policies, Pods and namespaces, works out which Pod IPs each selector matches right now, and programs packet filters in the kernel next to each selected Pod. Ingress rules are checked on the destination’s node, and egress rules on the source’s node.\n\nLet’s follow `postgres-allow-api` on node-2. The filter rules are simplified; each plugin has its own format.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Turning postgres-allow-api into kernel filters on node-2',
        width: 800,
        height: 440,
        nodes: [bDev, bApiServer, bAgent, bFilter, bPg, bApi, bWeb, bNewApi],
        edges: [
          { id: 'd-as', from: 'dev', to: 'apiserver' },
          { id: 'as-ag', from: 'apiserver', to: 'agent' },
          { id: 'ag-f', from: 'agent', to: 'filter' },
          { id: 'f-pg', from: 'filter', to: 'pg' },
          { id: 'api-f', from: 'api', to: 'filter', curve: -140 },
          { id: 'web-f', from: 'web', to: 'filter' },
          { id: 'new-f', from: 'newapi', to: 'filter', hidden: true },
        ],
        steps: [
          {
            title: 'Dev applies the policy',
            caption: 'The API server checks and stores `postgres-allow-api`. Kubernetes does nothing else with it. No packet is affected yet.',
            focus: ['dev', 'apiserver'],
            activeEdges: ['d-as'],
            packets: [
              { path: ['dev', 'apiserver'], label: 'NetworkPolicy' },
              { path: ['apiserver', 'dev'], label: 'created', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Command', content: '$ kubectl apply -f postgres-allow-api.yaml\nnetworkpolicy.networking.k8s.io/postgres-allow-api created' }],
          },
          {
            title: 'The plugin agent receives it',
            caption: 'The plugin’s agent on every node is watching NetworkPolicies, Pods and namespaces. The agent on node-2 sees the new policy and notes that it selects a Pod running on its node: Postgres.',
            focus: ['apiserver', 'agent'],
            activeEdges: ['as-ag'],
            packets: [{ path: ['apiserver', 'agent'], label: 'policy added', tone: 'event' }],
          },
          {
            title: 'Labels become IP addresses',
            caption: 'The agent resolves each selector to the Pods it matches right now. `app: postgres` on this node is `10.244.2.8`. `app: notes-api` in `notes` is three Pod IPs across the cluster.',
            focus: ['agent'],
            nodeState: { agent: { tone: 'busy', badge: 'resolving' } },
            inspect: [{ label: 'Selectors resolved', language: 'text', content: 'protect  app=postgres  (namespace notes)\n         -> 10.244.2.8 (on this node)\n\nallow    app=notes-api (namespace notes)\n         -> 10.244.1.12  10.244.2.7  10.244.1.14\n         TCP 5432' }],
          },
          {
            title: 'The agent programs the filter',
            caption: 'The agent installs filter rules in front of the Postgres Pod’s interface. Connections already allowed pass, new ones on 5432 from the allowed set pass, and everything else is dropped.',
            focus: ['agent', 'filter'],
            activeEdges: ['ag-f'],
            nodeState: { filter: { tone: 'ok', badge: 'programmed' } },
            packets: [{ path: ['agent', 'filter'], label: 'rules' }],
            inspect: [{ label: 'Filter rules (simplified)', language: 'text', content: 'to 10.244.2.8:\n  1. established or related   -> accept\n  2. tcp dport 5432 and src in\n     {10.244.1.12, 10.244.2.7, 10.244.1.14} -> accept\n  3. anything else            -> drop' }],
          },
          {
            title: 'A packet from notes-api passes',
            caption: 'A new connection from `10.244.1.12` to port 5432 matches rule 2, so it reaches Postgres. On the way back, its replies match rule 1, thanks to the connection tracker.',
            focus: ['api', 'filter', 'pg'],
            activeEdges: ['api-f', 'f-pg'],
            nodeState: { pg: { tone: 'ok', badge: 'accepted' } },
            packets: [
              { path: ['api', 'filter', 'pg'], label: 'SYN :5432' },
              { path: ['pg', 'filter', 'api'], label: 'SYN-ACK', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'A packet from notes-web is dropped',
            caption: '`10.244.1.21` isn’t in the allowed set, so the packet falls through to rule 3 and is dropped. notes-web never gets an answer and eventually times out.',
            focus: ['web', 'filter'],
            activeEdges: ['web-f'],
            nodeState: { filter: { tone: 'error', badge: 'drop' } },
            packets: [{ path: ['web', 'filter'], label: 'SYN :5432', tone: 'error' }],
          },
          {
            title: 'A new notes-api Pod is added automatically',
            caption: 'A rollout starts a notes-api Pod at `10.244.1.30`. The agent’s watch reports a new Pod with a matching label, and the agent adds its IP to the allowed set in the filter.',
            show: ['newapi'],
            focus: ['apiserver', 'agent', 'filter', 'newapi'],
            activeEdges: ['as-ag', 'ag-f'],
            nodeState: { filter: { tone: 'ok', badge: 'set updated' }, newapi: { tone: 'busy', badge: 'starting' } },
            packets: [
              { path: ['apiserver', 'agent'], label: 'Pod added', tone: 'event' },
              { path: ['agent', 'filter'], label: 'add 10.244.1.30', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Allowed set, updated', language: 'text', content: 'app=notes-api (namespace notes)\n  -> 10.244.1.12  10.244.2.7  10.244.1.14\n     10.244.1.30  (new)' }],
          },
          {
            title: 'Its first connection passes',
            caption: 'The new Pod connects to Postgres, and rule 2 lets it in, because its IP is already in the set. Policies follow labels, so nobody edits a rule when Pods change.',
            show: ['new-f'],
            focus: ['newapi', 'filter', 'pg'],
            activeEdges: ['new-f', 'f-pg'],
            nodeState: { newapi: { tone: 'ok', badge: 'connected' }, pg: { tone: 'ok', badge: 'accepted' } },
            packets: [
              { path: ['newapi', 'filter', 'pg'], label: 'SYN :5432' },
              { path: ['pg', 'filter', 'newapi'], label: 'SYN-ACK', tone: 'response', delay: 2 },
            ],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Checking policies. The test Pod has no label that any policy allows, so its connection to Postgres should time out after 3 seconds.',
      code: `$ kubectl get networkpolicy -n notes
NAME                 POD-SELECTOR    AGE
allow-dns            <none>          4m
api-allow-ingress    app=notes-api   2m
api-allow-postgres   app=notes-api   5m
default-deny-all     <none>          9m
postgres-allow-api   app=postgres    6m

# See how Kubernetes interpreted a policy
$ kubectl describe networkpolicy postgres-allow-api -n notes

# Try Postgres from a throwaway Pod
$ kubectl run nettest -n notes --rm -it --restart=Never \\
    --image=busybox:1.37 -- nc -zv -w 3 postgres 5432`,
    },
    {
      kind: 'text',
      text: '`<none>` under `POD-SELECTOR` means an empty selector: that policy applies to every Pod in the namespace. The throwaway Pod can still look up `postgres`, thanks to allow-dns, but its connection should go nowhere. If `nc` connects instead, check that your plugin enforces policies at all.',
    },
    { kind: 'heading', text: 'What NetworkPolicy does not do' },
    {
      kind: 'list',
      items: [
        '**No deny rules.** You can only allow. Blocking happens because a selected Pod accepts nothing else.',
        '**No logging.** The API has no way to log allowed or blocked connections. Some plugins offer it as their own feature.',
        '**No Services or host names.** Rules select Pods, namespaces or IP ranges. You can’t name a Service, or a domain such as `api.stripe.com`.',
        '**No cluster-wide defaults.** A policy lives in one namespace. A default deny must be created in each namespace, often by automation.',
        '**Layers 3 and 4 only.** Rules match addresses, protocols and ports, not HTTP paths or methods.',
      ],
    },
    {
      kind: 'text',
      text: 'Plugins fill these gaps with their own objects. Calico and Cilium both have policy types with cluster-wide scope and extra matching. Cilium, for example, can enforce rules at layer 7, such as HTTP paths. Those objects only work with that plugin, while a plain NetworkPolicy works with any plugin that enforces the standard API.\n\n**A NetworkPolicy decides which Pods may talk to which, on which ports. What they say to each other is out of its reach.**',
    },
  ],
  takeaways: [
    'Without policies, every Pod accepts and sends any traffic; a NetworkPolicy selects Pods by label and allows only the traffic it lists.',
    'Policies only add permissions: once any policy selects a Pod for a direction, that Pod accepts just the union of what the policies allow.',
    'A connection needs both sides: egress allowed on the source and ingress allowed on the destination. Replies are allowed automatically.',
    'Start with a default deny per namespace, then allow each needed path, and always allow DNS egress to CoreDNS on UDP and TCP port 53.',
    'Kubernetes only stores policies; the network plugin enforces them, so a plugin without policy support silently ignores them.',
  ],
  explainIt:
    'By default every Pod can talk to every other Pod, so we use NetworkPolicies as firewalls. A policy selects Pods by label and lists allowed sources or destinations by Pod label, namespace label or IP range, with ports. Once a Pod is selected for a direction, it accepts only what some policy allows, and policies are additive. Our pattern is a default deny in each namespace, then explicit allows, such as notes-api to Postgres on 5432 on both the egress and ingress side, plus DNS egress to CoreDNS. The CNI plugin, such as Calico or Cilium, enforces the rules on each node.',
  references: [
    {
      title: 'Network Policies',
      url: 'https://kubernetes.io/docs/concepts/services-networking/network-policies/',
      source: 'Kubernetes documentation',
      note: 'The full semantics, default policies, selector combinations and the list of what policies cannot do.',
    },
    {
      title: 'Services, Load Balancing, and Networking',
      url: 'https://kubernetes.io/docs/concepts/services-networking/',
      source: 'Kubernetes documentation',
      note: 'Where NetworkPolicy fits in the network model, and why the pod network implementation enforces it.',
    },
    {
      title: 'Installing Addons',
      url: 'https://kubernetes.io/docs/concepts/cluster-administration/addons/',
      source: 'Kubernetes documentation',
      note: 'A list of network plugins, including which ones provide network policy.',
    },
  ],
});
