import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: registration and health checks ---------- */

const instance = (n: number, x: number, y: number, ip: string, hidden = false): DiagramNode => ({
  id: `orders-${n}`,
  label: `orders-${n}`,
  sublabel: ip,
  kind: 'server',
  x,
  y,
  w: 140,
  hidden,
  info: `An instance of the orders service running at ${ip}. It got this address when it started. The next instance will get a different one.`,
});

const registry: DiagramNode = {
  id: 'registry',
  label: 'Service registry',
  sublabel: 'e.g. Consul',
  kind: 'database',
  x: 460,
  y: 170,
  w: 176,
  info: 'The reception desk of the system: a small database built to stay up. It lists which service instances exist right now, where they are, and whether they’re healthy.',
};

/* ---------- Diagram 2: client-side discovery ---------- */

const checkout: DiagramNode = {
  id: 'checkout',
  label: 'Checkout',
  sublabel: 'the caller',
  kind: 'service',
  x: 110,
  y: 175,
  info: 'The checkout service needs to call the orders service. It knows the service’s *name*, not the addresses of its instances.',
};

const registryTop: DiagramNode = { ...registry, x: 400, y: 55 };

/* ---------- Diagram 3: server-side discovery ---------- */

const lb: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  sublabel: 'orders.internal',
  kind: 'loadbalancer',
  x: 390,
  y: 205,
  w: 160,
  info: 'Sits at a stable address. It keeps an up-to-date list of healthy orders instances and forwards each request to one of them.',
};

/* ---------- Diagram 4: service mesh ---------- */

const appCheckout: DiagramNode = {
  id: 'app-checkout',
  label: 'Checkout',
  sublabel: 'your code',
  kind: 'service',
  x: 105,
  y: 185,
  info: 'Your application code. It makes a plain call to `http://orders/…` and knows nothing about certificates, retries or metrics.',
};

const proxyA: DiagramNode = {
  id: 'proxy-a',
  label: 'Proxy',
  sublabel: 'sidecar',
  kind: 'gateway',
  x: 285,
  y: 185,
  info: 'A proxy running right next to the checkout instance, called a **sidecar**. All network traffic in and out of checkout passes through it.',
};

const proxyB: DiagramNode = {
  id: 'proxy-b',
  label: 'Proxy',
  sublabel: 'sidecar',
  kind: 'gateway',
  x: 515,
  y: 185,
  info: 'The sidecar proxy next to the orders instance. It accepts the encrypted connection and passes the request to orders locally.',
};

const appOrders: DiagramNode = {
  id: 'app-orders',
  label: 'Orders',
  sublabel: 'your code',
  kind: 'service',
  x: 705,
  y: 185,
  info: 'The orders service code. It receives an ordinary request from its local proxy.',
};

const controlPlane: DiagramNode = {
  id: 'control',
  label: 'Control plane',
  sublabel: 'mesh config',
  kind: 'monitor',
  x: 400,
  y: 50,
  w: 150,
  info: 'Configures every proxy. It tells them where services are, which calls are allowed, and the retry and timeout rules. It also issues the certificates proxies use to prove who they are.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s the first evening of a big sale. The checkout service calls the orders service at `10.0.1.12:8080`, an address someone wrote into a config file months ago. At 8 pm traffic triples, and three more orders instances start up. Checkout never hears about them, so every request still goes to the first one. At 8:10 that instance crashes. A replacement comes up at a new address, and checkout keeps calling the dead one. Orders start failing.\n\nNothing was wrong with the orders code. Checkout simply didn’t know where to find it. And addresses change all the time. An **autoscaler**, the system that adds and removes instances as load changes (from [Vertical vs Horizontal Scaling](lesson:vertical-vs-horizontal-scaling)), adds instances in busy hours. A crashed instance comes back with a new address. Every deploy starts fresh instances and stops old ones.\n\n**Service discovery** answers one question automatically: where are the healthy instances of service X right now? Later we’ll take the next question too. Once you can find a service, should you call it and wait, or send it an event?',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The hospital reception desk',
      text: 'Your father has a check-up with the heart doctors at a big hospital in Pune. Last month you went to room 214, so you walk straight there. A skin doctor sits in it today. Doctors move between rooms and shifts, one calls in sick, and an extra one is added on busy days. A room number you wrote down last month is worth nothing.\n\nSo you go to the reception desk and say "cardiology". The desk knows who signed in this morning and who went home sick. It says: "Two cardiologists are in today: third floor, rooms 312 and 318."',
    },
    {
      kind: 'table',
      caption: 'A service registry is that reception desk.',
      columns: ['At the hospital', 'In your system'],
      rows: [
        ['"Cardiology", the thing you ask for', 'A service name, such as `orders`'],
        ['A cardiologist on duty in room 312', 'One healthy instance at `10.0.1.12:8080`'],
        ['A doctor signing in when a shift starts', 'An instance registering when it starts'],
        ['The desk checking that a doctor is still in', 'A health check'],
        ['A doctor who went home sick', 'An instance marked unhealthy'],
        ['A room number on last month’s slip of paper', 'A hard-coded address'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Service instance', meaning: 'One running copy of a service, with its own network address.' },
        { term: 'Service registry', meaning: 'A database of the instances of each service, their addresses and their health. Examples: Consul, etcd, ZooKeeper, Netflix Eureka.' },
        { term: 'Health check', meaning: 'A regular test of whether an instance can serve traffic, often a request to an endpoint like `/health`.' },
        { term: 'Client-side discovery', meaning: 'The caller looks up instances in the registry and picks one itself.' },
        { term: 'Server-side discovery', meaning: 'The caller sends requests to a load balancer at a stable address, and the load balancer picks an instance.' },
      ],
    },
    { kind: 'heading', text: 'Registration and health checks' },
    {
      kind: 'text',
      text: 'Let’s watch the desk at work. Over a few minutes, instances of `orders` start, one gets stuck, and a replacement takes its place.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Instances come and go; the registry keeps track',
        width: 800,
        height: 340,
        nodes: [instance(1, 130, 60, '10.0.1.12'), instance(2, 130, 170, '10.0.2.7'), instance(3, 130, 280, '10.0.3.21', true), registry],
        edges: [
          { id: 'o1-r', from: 'orders-1', to: 'registry' },
          { id: 'o2-r', from: 'orders-2', to: 'registry' },
          { id: 'o3-r', from: 'orders-3', to: 'registry', hidden: true },
        ],
        steps: [
          {
            title: 'orders-1 starts and registers',
            caption: 'When the instance starts, it tells the registry its service name, its address and how to check its health, like a doctor signing in at the desk. Sometimes a helper program running beside it does this instead.',
            focus: ['orders-1', 'registry'],
            activeEdges: ['o1-r'],
            packets: [{ path: ['orders-1', 'registry'], label: 'register', tone: 'data' }],
            inspect: [
              { label: 'Registration', content: '{\n  "service": "orders",\n  "id": "orders-1",\n  "address": "10.0.1.12",\n  "port": 8080,\n  "check": { "http": "/health", "interval": "10s" }\n}' },
            ],
          },
          {
            title: 'orders-2 registers too',
            caption: 'A second instance starts on another machine and registers the same way. The registry now lists two instances of `orders`, but it returns an instance to callers only once its health check has passed.',
            focus: ['orders-2', 'registry'],
            activeEdges: ['o2-r'],
            packets: [{ path: ['orders-2', 'registry'], label: 'register', tone: 'data' }],
            inspect: [{ label: 'Registry: orders', content: 'id        address          health\norders-1  10.0.1.12:8080   passing\norders-2  10.0.2.7:8080    not checked yet' }],
          },
          {
            title: 'The registry checks their health',
            caption: 'Every 10 seconds the registry calls each instance’s `/health` endpoint, and both answer `200 OK`. In Consul, a helper program beside each instance runs this check. Some registries work the other way round: each instance sends regular "I’m alive" messages, called [heartbeats](lesson:failure-detection-and-gossip), and is removed when they stop.',
            focus: ['orders-1', 'orders-2', 'registry'],
            activeEdges: ['o1-r', 'o2-r'],
            nodeState: { 'orders-1': { tone: 'ok', badge: 'passing' }, 'orders-2': { tone: 'ok', badge: 'passing' } },
            packets: [
              { path: ['registry', 'orders-1'], label: 'GET /health' },
              { path: ['registry', 'orders-2'] },
              { path: ['orders-1', 'registry'], label: '200', tone: 'response', delay: 1 },
              { path: ['orders-2', 'registry'], label: '200', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Registry: orders', content: 'id        address          health\norders-1  10.0.1.12:8080   passing\norders-2  10.0.2.7:8080    passing' }],
          },
          {
            title: 'orders-2 stops responding',
            caption: 'orders-2 hangs: its process is stuck. The next health check gets no answer in time.',
            focus: ['orders-2', 'registry'],
            activeEdges: ['o2-r'],
            nodeState: { 'orders-2': { tone: 'error', badge: 'no response' }, 'orders-1': { tone: 'ok', badge: 'passing' } },
            packets: [{ path: ['registry', 'orders-2'], label: 'GET /health', tone: 'error' }],
          },
          {
            title: 'The registry marks it unhealthy',
            caption: 'The check fails, so orders-2 is marked critical and no longer returned for `orders`. Registries usually let you require several failures in a row first. That avoids **flapping**: an instance bouncing in and out of the list because of one slow answer.',
            focus: ['registry', 'orders-2'],
            nodeState: { 'orders-2': { tone: 'error', badge: 'critical' }, registry: { tone: 'warn', badge: '1 healthy' } },
            inspect: [{ label: 'Registry: orders', content: 'id        address          health\norders-1  10.0.1.12:8080   passing\norders-2  10.0.2.7:8080    critical  (hidden)' }],
          },
          {
            title: 'A replacement starts with a new address',
            caption: 'An autoscaler starts orders-3 on a different machine, with an address nobody has seen before. It registers itself, but the registry won’t hand it out until its first health check passes.',
            show: ['orders-3', 'o3-r'],
            focus: ['orders-3', 'registry'],
            activeEdges: ['o3-r'],
            nodeState: { 'orders-3': { badge: 'registered' }, 'orders-2': { tone: 'error', badge: 'critical' }, registry: { tone: 'warn', badge: '1 healthy' } },
            packets: [{ path: ['orders-3', 'registry'], label: 'register', tone: 'data' }],
            inspect: [{ label: 'Registry: orders', content: 'id        address          health\norders-1  10.0.1.12:8080   passing\norders-2  10.0.2.7:8080    critical  (hidden)\norders-3  10.0.3.21:8080   not checked yet' }],
          },
          {
            title: 'Its first health check passes',
            caption: 'The registry checks orders-3 and gets `200 OK`, so callers start getting its address. One instance out, a new one in, and nobody edited a config file.',
            focus: ['orders-3', 'registry'],
            activeEdges: ['o3-r'],
            nodeState: { 'orders-3': { tone: 'ok', badge: 'passing' }, 'orders-2': { tone: 'error', badge: 'critical' }, registry: { tone: 'ok', badge: '2 healthy' } },
            packets: [
              { path: ['registry', 'orders-3'], label: 'GET /health' },
              { path: ['orders-3', 'registry'], label: '200', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Registry: orders', content: 'id        address          health\norders-1  10.0.1.12:8080   passing\norders-2  10.0.2.7:8080    critical  (hidden)\norders-3  10.0.3.21:8080   passing' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Instances sign themselves in, and failed health checks take them off the list.**',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The registry is critical infrastructure',
      text: 'If nothing can look up addresses, nothing can call anything. So registries run as clusters of several nodes. Many, including Consul, etcd and ZooKeeper, use a consensus protocol to keep their copies in agreement (see [Consensus and Leader Election](lesson:consensus-and-leader-election)). Callers also usually cache the last known addresses, so a short registry outage doesn’t stop traffic.',
    },
    { kind: 'heading', text: 'Client-side discovery' },
    {
      kind: 'text',
      text: 'With client-side discovery, the calling service asks the registry for the healthy instances and picks one itself. It’s like getting the room numbers from the desk and walking to a room on your own. The caller does its own load balancing.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Client-side discovery',
        width: 800,
        height: 330,
        nodes: [checkout, registryTop, instance(1, 650, 160, '10.0.1.12'), instance(3, 650, 270, '10.0.3.21')],
        edges: [
          { id: 'c-r', from: 'checkout', to: 'registry' },
          { id: 'c-o1', from: 'checkout', to: 'orders-1' },
          { id: 'c-o3', from: 'checkout', to: 'orders-3' },
        ],
        steps: [
          {
            title: 'Checkout asks where orders is',
            caption: 'Checkout needs to call `orders`. It asks the registry for the healthy instances of that service.',
            focus: ['checkout', 'registry'],
            activeEdges: ['c-r'],
            packets: [{ path: ['checkout', 'registry'], label: 'lookup orders' }],
          },
          {
            title: 'The registry returns healthy instances',
            caption: 'The registry answers with the two instances passing their health checks right now. orders-2, which failed, isn’t in the list.',
            focus: ['checkout', 'registry'],
            activeEdges: ['c-r'],
            packets: [{ path: ['registry', 'checkout'], label: '2 instances', tone: 'response' }],
            inspect: [{ label: 'Registry response', content: '[\n  { "id": "orders-1", "addr": "10.0.1.12:8080" },\n  { "id": "orders-3", "addr": "10.0.3.21:8080" }\n]' }],
          },
          {
            title: 'Checkout picks an instance',
            caption: 'A discovery library inside checkout caches the list and picks an instance. Here it uses round robin, taking each instance in turn. The client makes the load-balancing decision.',
            focus: ['checkout'],
            nodeState: { checkout: { tone: 'busy', badge: 'picks orders-3' } },
            inspect: [{ label: 'Client-side cache', content: 'orders -> [10.0.1.12:8080, 10.0.3.21:8080]\nnext (round robin): 10.0.3.21:8080\nrefresh: on change, or every 30 s' }],
          },
          {
            title: 'It calls the instance directly',
            caption: 'Checkout sends the request straight to orders-3. There’s no proxy in the middle, so no extra network hop.',
            focus: ['checkout', 'orders-3'],
            activeEdges: ['c-o3'],
            packets: [
              { path: ['checkout', 'orders-3'], label: 'GET /orders/1001' },
              { path: ['orders-3', 'checkout'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The next call goes to the other instance',
            caption: 'The next request goes to orders-1, using the cached list. Checkout only asks the registry again when the list changes or the cache expires.',
            focus: ['checkout', 'orders-1'],
            activeEdges: ['c-o1'],
            packets: [
              { path: ['checkout', 'orders-1'], label: 'GET /orders/1002' },
              { path: ['orders-1', 'checkout'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'orders-1 dies, but the cache still lists it',
            caption: 'A moment later orders-1 crashes. Checkout’s cached list hasn’t been refreshed yet, so its next turn goes to orders-1. The connection is refused.',
            focus: ['checkout', 'orders-1'],
            activeEdges: ['c-o1'],
            nodeState: { 'orders-1': { tone: 'error', badge: 'crashed' }, checkout: { tone: 'warn', badge: 'call failed' } },
            packets: [{ path: ['checkout', 'orders-1'], label: 'GET /orders/1003', tone: 'error' }],
            inspect: [{ label: 'Client-side cache (stale)', content: 'orders -> [10.0.1.12:8080, 10.0.3.21:8080]\nGET /orders/1003 -> 10.0.1.12:8080\nerror: connection refused' }],
          },
          {
            title: 'Checkout retries on the other instance',
            caption: 'A `GET` is safe to repeat, so checkout tries orders-3 instead, and the call succeeds. The stale entry cost one failed attempt, and every calling service has to handle that case itself.',
            focus: ['checkout', 'orders-3'],
            activeEdges: ['c-o3'],
            nodeState: { 'orders-1': { tone: 'error', badge: 'crashed' }, checkout: { tone: 'ok', badge: '200' } },
            packets: [
              { path: ['checkout', 'orders-3'], label: 'GET /orders/1003' },
              { path: ['orders-3', 'checkout'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The upside: no extra hop, and each client can balance load in its own smart way. The downside: every calling service needs discovery logic, in every programming language you use. And an out-of-date cache can send a request to an instance that has just died.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Netflix Eureka',
      text: 'Netflix open-sourced its client-side discovery system, Eureka, in September 2012. Its documentation, [Eureka at a glance](https://github.com/Netflix/eureka/wiki/Eureka-at-a-glance), describes how it works. Services register and then send heartbeats every 30 seconds. An instance that stops sending them is removed in about 90 seconds. Callers cache the list of servers, so they keep working if the registry is briefly unreachable. Netflix built it for traffic between its internal services on AWS. As the page puts it, AWS did "not yet provide a middle tier load balancer".',
    },
    { kind: 'heading', text: 'Server-side discovery' },
    {
      kind: 'text',
      text: 'Now picture a cardiology counter on the third floor. You always go to the same counter, and the nurse there sends you to whichever doctor is free. That’s server-side discovery. Callers send every request to one stable address, a [load balancer](lesson:load-balancers), and it keeps track of the healthy instances so callers don’t have to.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Server-side discovery through a load balancer',
        width: 800,
        height: 340,
        nodes: [{ ...checkout, y: 205 }, { ...registry, x: 390, y: 60 }, lb, instance(1, 650, 145, '10.0.1.12'), instance(3, 650, 270, '10.0.3.21')],
        edges: [
          { id: 'r-lb', from: 'registry', to: 'lb' },
          { id: 'c-lb', from: 'checkout', to: 'lb' },
          { id: 'lb-o1', from: 'lb', to: 'orders-1' },
          { id: 'lb-o3', from: 'lb', to: 'orders-3' },
        ],
        steps: [
          {
            title: 'The load balancer keeps its list current',
            caption: 'The load balancer gets the current healthy instances from the registry. Or it runs health checks itself, as in the load balancer lesson.',
            focus: ['registry', 'lb'],
            activeEdges: ['r-lb'],
            packets: [{ path: ['registry', 'lb'], label: 'healthy list', tone: 'data' }],
            inspect: [{ label: 'Load balancer targets', content: 'orders.internal:80\n  -> 10.0.1.12:8080   healthy\n  -> 10.0.3.21:8080   healthy' }],
          },
          {
            title: 'Checkout calls a stable name',
            caption: 'Checkout only knows one address, `orders.internal`, and it never changes. Checkout has no discovery code at all.',
            focus: ['checkout', 'lb'],
            activeEdges: ['c-lb'],
            packets: [{ path: ['checkout', 'lb'], label: 'GET /orders/1001' }],
            inspect: [{ label: 'HTTP request', content: 'GET /orders/1001 HTTP/1.1\nHost: orders.internal' }],
          },
          {
            title: 'The load balancer forwards to an instance',
            caption: 'The load balancer picks orders-1 and forwards the request. That’s one extra network hop compared with client-side discovery.',
            focus: ['lb', 'orders-1'],
            activeEdges: ['lb-o1'],
            packets: [{ path: ['lb', 'orders-1'], label: 'GET /orders/1001' }],
          },
          {
            title: 'The response comes back the same way',
            caption: 'orders-1 answers, and the load balancer passes the response back to checkout.',
            focus: ['checkout', 'lb', 'orders-1'],
            activeEdges: ['lb-o1', 'c-lb'],
            nodeState: { checkout: { tone: 'ok', badge: '200' } },
            packets: [{ path: ['orders-1', 'lb', 'checkout'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'orders-1 dies, and the list is updated',
            caption: 'orders-1 crashes. Its health check fails, and the registry tells the load balancer to drop it. Checkout isn’t told anything.',
            focus: ['registry', 'lb', 'orders-1'],
            activeEdges: ['r-lb'],
            nodeState: { 'orders-1': { tone: 'error', badge: 'down' } },
            packets: [{ path: ['registry', 'lb'], label: 'orders-1 removed', tone: 'data' }],
            inspect: [{ label: 'Load balancer targets', content: 'orders.internal:80\n  -> 10.0.1.12:8080   removed\n  -> 10.0.3.21:8080   healthy' }],
          },
          {
            title: 'Instances change, callers don’t notice',
            caption: 'The next request goes to orders-3. Checkout still calls `orders.internal`, gets its answer, and never notices anything happened.',
            focus: ['checkout', 'lb', 'orders-3'],
            activeEdges: ['c-lb', 'lb-o3'],
            nodeState: { 'orders-1': { tone: 'error', badge: 'down' }, 'orders-3': { tone: 'ok', badge: 'all traffic' }, checkout: { tone: 'ok', badge: '200' } },
            packets: [
              { path: ['checkout', 'lb', 'orders-3'], label: 'GET /orders/1002' },
              { path: ['orders-3', 'lb', 'checkout'], label: '200 OK', tone: 'response', delay: 2 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'You get simple clients and one place to manage traffic. The cost is an extra hop, and a load balancer that must itself stay up at all times.\n\n**Client-side: the caller finds the room. Server-side: the counter finds it for you.**',
    },
    { kind: 'heading', text: 'DNS-based discovery, for example in Kubernetes' },
    {
      kind: 'text',
      text: 'Every program already knows how to look up a name with [DNS](lesson:ip-addresses-and-dns), so DNS is a natural place for discovery. A **[container](lesson:containers-and-orchestration)** is a program packaged with everything it needs to run, kept isolated from other programs on the same machine. Kubernetes, the most widely used system for running containers, has discovery built in.\n\nKubernetes runs each instance of your application as a **pod**. A pod is one or more containers deployed together. Kubernetes replaces pods freely: when a machine fails, on every deploy, and when scaling. Each new pod gets a new address.\n\nTo give callers something stable, you declare a **Service** that selects the pods of an application. The Service gets a stable DNS name and a stable **virtual IP**. A virtual IP is an address that belongs to no single machine. The cluster’s networking forwards whatever is sent to it to one of the selected pods. Services live in a **namespace**, a named section of the cluster, often one per team or application.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'A Kubernetes Service named orders in the namespace shop.',
      code: 'apiVersion: v1\nkind: Service\nmetadata:\n  name: orders\n  namespace: shop\nspec:\n  selector:\n    app: orders        # every pod labeled app=orders\n  ports:\n    - port: 80         # what callers connect to\n      targetPort: 8080 # what the pods listen on',
    },
    {
      kind: 'text',
      text: 'Read it from the top. The `selector` picks every pod labeled `app: orders`, however many there are today. Callers connect to port 80, and the traffic reaches the pods on port 8080.\n\nInside the cluster, other pods can now call `http://orders.shop.svc.cluster.local`, or just `http://orders` from the same namespace. The name points to the Service’s stable virtual IP. Traffic sent there goes to one of the pods that are ready right now, meaning they pass their readiness checks. Pods come and go, but the name never changes. It’s server-side discovery built into the platform.\n\nPlain DNS has one classic weakness. Clients and libraries cache answers, sometimes longer than they should. So a DNS name that points straight at instance addresses can keep sending traffic to an instance after it’s gone. Kubernetes’ stable virtual IP avoids most of that, because the IP itself doesn’t change.',
    },
    { kind: 'heading', text: 'Service meshes and sidecar proxies' },
    {
      kind: 'text',
      text: 'Every service needs the same plumbing for its network calls: discovery, timeouts, retries, encryption and metrics. Writing it into every service, in every language, gets old fast. A **service mesh** moves this work out of your code. It puts a proxy next to each instance, called a **sidecar**, and a **control plane** configures all the proxies. Istio and Linkerd are well-known meshes.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A call between two services through a service mesh (simplified)',
        width: 800,
        height: 290,
        nodes: [appCheckout, proxyA, proxyB, appOrders, controlPlane],
        edges: [
          { id: 'ca-pa', from: 'app-checkout', to: 'proxy-a' },
          { id: 'pa-pb', from: 'proxy-a', to: 'proxy-b', label: 'mTLS' },
          { id: 'pb-oa', from: 'proxy-b', to: 'app-orders' },
          { id: 'cp-pa', from: 'control', to: 'proxy-a', dashed: true },
          { id: 'cp-pb', from: 'control', to: 'proxy-b', dashed: true },
        ],
        groups: [
          { id: 'pod-a', label: 'checkout instance', x: 25, y: 120, w: 345, h: 130 },
          { id: 'pod-b', label: 'orders instance', x: 430, y: 120, w: 350, h: 130 },
        ],
        steps: [
          {
            title: 'The control plane configures every proxy',
            caption: 'The control plane sends each proxy three things. First, the current instances of each service. Second, the rules: timeouts, retries, and who may call whom. Third, a certificate that proves which service the proxy belongs to.',
            focus: ['control', 'proxy-a', 'proxy-b'],
            activeEdges: ['cp-pa', 'cp-pb'],
            packets: [
              { path: ['control', 'proxy-a'], label: 'config + cert', tone: 'data' },
              { path: ['control', 'proxy-b'], tone: 'data' },
            ],
            inspect: [{ label: 'Rules for calls to orders', content: 'service:  orders\ntimeout:  2s\nretries:  2 (on connection failure, 503)\nallowed callers: checkout' }],
          },
          {
            title: 'Checkout makes a plain call',
            caption: 'The checkout code calls `http://orders/orders/1001` as if nothing special were happening. The request goes to the local sidecar proxy first.',
            focus: ['app-checkout', 'proxy-a'],
            activeEdges: ['ca-pa'],
            packets: [{ path: ['app-checkout', 'proxy-a'], label: 'GET /orders/1001' }],
          },
          {
            title: 'The proxies connect with mutual TLS',
            caption: 'Proxy A picks a healthy orders instance and connects to its proxy using **mutual TLS (mTLS)**. It’s like HTTPS, but *both* sides present certificates. So each side knows exactly which service is on the other end, and the traffic is encrypted.',
            focus: ['proxy-a', 'proxy-b'],
            activeEdges: ['pa-pb'],
            nodeState: { 'proxy-a': { badge: 'id: checkout' }, 'proxy-b': { badge: 'id: orders' } },
            packets: [{ path: ['proxy-a', 'proxy-b'], label: 'encrypted', tone: 'data' }],
          },
          {
            title: 'Proxy B checks the caller and delivers',
            caption: 'Proxy B sees from the certificate that the caller is checkout, which the rules allow. It passes the request to the orders code on the same machine.',
            focus: ['proxy-b', 'app-orders'],
            activeEdges: ['pb-oa'],
            nodeState: { 'proxy-b': { tone: 'ok', badge: 'caller allowed' } },
            packets: [{ path: ['proxy-b', 'app-orders'], label: 'GET /orders/1001' }],
          },
          {
            title: 'The response returns, and both proxies record it',
            caption: 'The response travels back through both proxies, and each records the call’s latency and status. So every service gets the same metrics without a line of extra code. If the call had failed, proxy A could have retried it according to the rules.',
            focus: ['app-checkout', 'proxy-a', 'proxy-b', 'app-orders'],
            activeEdges: ['pb-oa', 'pa-pb', 'ca-pa'],
            nodeState: { 'app-checkout': { tone: 'ok', badge: '200' } },
            packets: [{ path: ['app-orders', 'proxy-b', 'proxy-a', 'app-checkout'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'Metric recorded by proxy A', content: 'source=checkout  destination=orders\nstatus=200  latency=7ms' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A mesh gives you encryption and identity between services, the same retries and timeouts everywhere, and uniform metrics, all without changing application code.\n\nIt isn’t free. Every call passes through two extra proxies, which adds a little latency and resource use per call. The mesh is also a big system to learn, upgrade and debug. And retries set in the mesh are only safe for idempotent requests, the same as anywhere else. Many teams adopt a mesh only once they have many services. Some meshes also offer modes that avoid running a sidecar next to every instance.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Envoy, from Lyft to Istio',
      text: 'Envoy is the proxy used as the sidecar in several meshes. Lyft first built it to move away from a monolith, and open-sourced it in September 2016. The CNCF wrote this when [it accepted Envoy](https://www.cncf.io/blog/2017/09/13/cncf-hosts-envoy/) in 2017. [Envoy’s documentation](https://www.envoyproxy.io/docs/envoy/latest/intro/what_is_envoy) describes it as "a self contained process that is designed to run alongside every application server".\n\nIstio’s [architecture page](https://istio.io/latest/docs/ops/deployment/architecture/) describes the two halves of the diagram above. Its **data plane**, the part that carries the actual requests, is a set of Envoy proxies deployed as sidecars. Its control plane, istiod, provides service discovery, configuration and certificate management.',
    },
    { kind: 'heading', text: 'Synchronous calls or asynchronous events?' },
    {
      kind: 'text',
      text: 'Finding a service is half the story. The other half is *how* you talk to it. Back at the hospital, you can wait outside the lab for your father’s report, or leave your phone number and get a message when it’s ready.\n\nIn a **synchronous** call, the caller sends a request and waits for the answer. REST and gRPC work this way (from [APIs](lesson:apis-rest-graphql-grpc)). In **asynchronous** communication, the caller publishes a message or event and carries on without waiting (from [Message Queues](lesson:message-queues) and [Pub/Sub](lesson:pub-sub-and-event-streaming)).',
    },
    {
      kind: 'table',
      columns: ['', 'Synchronous request/response', 'Asynchronous events or messages'],
      rows: [
        ['Coupling', 'The caller must know the callee, and the callee must be up right now.', 'The publisher only knows the queue or topic. Consumers can be down, added or removed.'],
        ['Latency', 'The caller waits for the whole chain. Calls in sequence add up.', 'The caller returns immediately; the work finishes later.'],
        ['Failure behavior', 'A failure or slowdown spreads to every caller up the chain.', 'Failures are absorbed by the broker; messages wait and are retried.'],
        ['Consistency', 'The caller knows the result when the call returns.', 'Other services catch up a little later (eventual consistency).'],
        ['Debugging', 'One request, one call chain; easier to follow.', 'Work happens later, in other processes; harder to trace.'],
        ['Good for', 'Queries, and actions where the user needs the answer now.', 'Side effects, notifications, slow work, and telling many services something happened.'],
      ],
    },
    {
      kind: 'table',
      caption: 'A starting point for common situations. Real systems mix both styles.',
      columns: ['Situation', 'Prefer', 'Why'],
      rows: [
        ['Show a product page with its current price', 'Synchronous', 'The user needs the answer to render the page.'],
        ['Check the card is valid before confirming an order', 'Synchronous', 'The response to the user depends on the result.'],
        ['Send a confirmation email after an order', 'Asynchronous', 'The user doesn’t need to wait, and the email service being down shouldn’t block orders.'],
        ['Update search, analytics and recommendations when a product changes', 'Asynchronous (pub/sub)', 'Several consumers, none of them urgent, and new ones will appear.'],
        ['Generate a video thumbnail or a large report', 'Asynchronous (queue)', 'Slow work; return `202 Accepted` ("received, will be done later") and notify when done.'],
        ['A chain of five services each calling the next', 'Rethink it', 'Latencies add up and any one failure fails the whole request. Can some steps be events?'],
      ],
    },
    {
      kind: 'text',
      text: '**Wait for the answer only when you need it right now.**',
    },
    {
      kind: 'think',
      question: 'Checkout calls orders, which calls inventory, which calls pricing, all synchronously. Each service is up 99.9% of the time. Roughly how often does checkout fail because of one of them, and what could you change?',
      answer:
        'If failures are independent, the chance that all four are up is about 0.999 × 0.999 × 0.999 × 0.999 ≈ 0.996. So roughly 0.4% of the time at least one link is down. That’s four times worse than any single service. Latencies also add up along the chain.\n\nYou have three options. Make steps the user doesn’t need right now asynchronous. Cache data that changes rarely, such as prices, so you don’t call for it on every request. And protect each call with timeouts and fallbacks. A fallback is a sensible default used when a call fails, such as the last cached price. Both are covered in [Timeouts, Retries and Backoff](lesson:timeouts-retries-and-backoff) and [Circuit Breakers and Bulkheads](lesson:circuit-breakers-and-bulkheads).',
    },
  ],
  takeaways: [
    'Instance addresses change all the time with autoscaling, failures and deploys, so services find each other by **name**, not hard-coded addresses.',
    'A **service registry** tracks instances as they register, and uses **health checks** or heartbeats to stop returning unhealthy ones.',
    '**Client-side discovery** avoids an extra hop but puts lookup logic in every caller. **Server-side discovery** keeps callers simple by sending them to a load balancer at a stable address.',
    'Kubernetes gives each **Service** a stable DNS name and virtual IP that forward to ready pods. A **service mesh** adds sidecar proxies for mTLS, retries and metrics, at the cost of more moving parts.',
    'Use **synchronous** calls when the caller needs the answer now. Use **asynchronous** events for side effects, slow work and telling many services at once. Long synchronous chains multiply latency and failure.',
  ],
  explainIt:
    'Instances are constantly added and replaced, so services find each other through discovery rather than fixed addresses. Instances register with a registry such as Consul, and health checks remove unhealthy ones. In client-side discovery, the caller looks up healthy instances and balances load itself. In server-side discovery, it calls a load balancer at a stable name. In Kubernetes, a Service gives me a stable DNS name like orders.shop.svc.cluster.local that forwards to ready pods. With enough services, a service mesh can add mTLS, retries and metrics through sidecar proxies. For the calls, I use synchronous REST or gRPC when the caller needs the answer now, and asynchronous events for side effects and slow work. I avoid long synchronous chains, because their latencies and failure rates add up.',
  references: [
    {
      title: 'Service',
      url: 'https://kubernetes.io/docs/concepts/services-networking/service/',
      source: 'Kubernetes documentation',
      note: 'How a Service selects pods, gets a cluster IP and DNS name, and forwards traffic to ready pods.',
    },
    {
      title: 'Eureka at a glance',
      url: 'https://github.com/Netflix/eureka/wiki/Eureka-at-a-glance',
      source: 'Netflix (Eureka wiki)',
      note: 'A client-side discovery registry in production: registration, heartbeats, eviction and client caching.',
    },
    {
      title: 'What is Envoy',
      url: 'https://www.envoyproxy.io/docs/envoy/latest/intro/what_is_envoy',
      source: 'Envoy documentation',
      note: 'Why a proxy that runs beside every service can take over networking concerns from application code.',
    },
    {
      title: 'Architecture',
      url: 'https://istio.io/latest/docs/ops/deployment/architecture/',
      source: 'Istio documentation',
      note: 'The data plane and control plane of a widely used service mesh.',
    },
  ],
});
