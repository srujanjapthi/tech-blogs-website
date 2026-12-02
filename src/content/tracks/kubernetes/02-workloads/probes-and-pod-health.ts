import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Shared nodes: one notes-api Pod on node-1 ---------- */

const kubelet: DiagramNode = {
  id: 'kubelet',
  label: 'kubelet',
  sublabel: 'on node-1',
  kind: 'worker',
  x: 120,
  y: 170,
  w: 150,
  info: 'The node agent from [Cluster Architecture](lesson:cluster-architecture). It starts the Pod’s containers and runs every probe itself, from the node, on a timer. It reports the results to the API server as Pod status.',
};

const container: DiagramNode = {
  id: 'app',
  label: 'notes-api',
  sublabel: 'container, port 3000',
  kind: 'container',
  x: 410,
  y: 80,
  w: 190,
  info: 'The notes-api container inside Pod `notes-api-7c9d6b8f5-x2k4p`, with Pod IP 10.244.1.7. It answers `GET /healthz` (is the process working?) and `GET /readyz` (can it serve requests right now?).',
};

const apiServer: DiagramNode = {
  id: 'api',
  label: 'API server',
  sublabel: 'kube-apiserver',
  kind: 'server',
  x: 410,
  y: 270,
  w: 190,
  info: 'Stores the Pod object, including its `status.conditions`. The kubelet writes probe results there, and other controllers watch for the changes.',
};

const endpoints: DiagramNode = {
  id: 'eps',
  label: 'Service endpoints',
  sublabel: 'EndpointSlice',
  kind: 'loadbalancer',
  x: 670,
  y: 270,
  w: 190,
  info: 'The list of Pod IPs that the `notes-api` Service sends traffic to. Simplified: the EndpointSlice controller in the control plane watches Pods and keeps this list up to date. Services get a full lesson in [Services](lesson:services).',
};

const postgres: DiagramNode = {
  id: 'db',
  label: 'PostgreSQL',
  sublabel: 'postgres:17',
  kind: 'database',
  x: 670,
  y: 80,
  w: 170,
  info: 'The notes database. notes-api keeps a pool of open connections to it. The readiness endpoint checks that pool; the liveness endpoint does not.',
};

/* ---------- Crash loop diagram ---------- */

const timer: DiagramNode = {
  id: 'timer',
  label: 'Back-off timer',
  sublabel: 'per container',
  kind: 'clock',
  x: 680,
  y: 170,
  w: 170,
  info: 'The kubelet keeps a restart delay for each container. It doubles after every failed restart, up to 5 minutes, and resets after 10 minutes of running without problems.',
};

const crashKubelet: DiagramNode = { ...kubelet, y: 170 };
const crashApp: DiagramNode = { ...container, x: 410, y: 170, sublabel: 'image 1.5.0', w: 170 };

/* ---------- Shutdown diagram ---------- */

const dev: DiagramNode = {
  id: 'dev',
  label: 'Dev',
  sublabel: 'kubectl',
  kind: 'user',
  x: 100,
  y: 80,
  w: 130,
  info: 'Dev, Acme’s platform engineer. Deleting a Pod by hand is the simplest trigger. A rolling update, a scale-down or draining a node ends Pods through exactly the same steps.',
};

const sApi: DiagramNode = { ...apiServer, x: 360, y: 80, w: 170 };
const sEps: DiagramNode = { ...endpoints, x: 640, y: 80, w: 190 };
const sKubelet: DiagramNode = { ...kubelet, x: 360, y: 270, w: 170 };
const sApp: DiagramNode = { ...container, x: 640, y: 270, w: 190 };

const POD = 'notes-api-7c9d6b8f5-x2k4p';

const deploymentYaml = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: notes-api
  namespace: notes
spec:
  replicas: 3
  selector:
    matchLabels:
      app: notes-api
  template:
    metadata:
      labels:
        app: notes-api
    spec:
      terminationGracePeriodSeconds: 30
      containers:
      - name: notes-api
        image: registry.example.com/acme/notes-api:1.4.2
        ports:
        - containerPort: 3000
        startupProbe:            # gives a cold start up to 5 x 24 = 120 s
          httpGet:
            path: /healthz
            port: 3000
          periodSeconds: 5
          failureThreshold: 24
        livenessProbe:           # restart after ~30 s of no answer
          httpGet:
            path: /healthz
            port: 3000
          periodSeconds: 10
          timeoutSeconds: 2
          failureThreshold: 3
        readinessProbe:          # out of rotation after ~15 s of failures
          httpGet:
            path: /readyz
            port: 3000
          periodSeconds: 5
          failureThreshold: 3
        lifecycle:
          preStop:
            sleep:
              seconds: 5         # let traffic stop arriving first`;

const sigtermCode = `// server.js (excerpt): shut down cleanly when Kubernetes asks
const server = app.listen(3000);

process.on('SIGTERM', () => {
  console.log('SIGTERM received, draining');
  // Stop accepting new connections; the callback runs
  // once the requests already in progress have finished.
  server.close(async () => {
    await pool.end();            // close the Postgres connections
    console.log('shutdown complete');
    process.exit(0);
  });
});`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 1:15 pm, the lunch-hour rush. Kabir opens the notes app to check his grocery list and taps the note. The spinner turns. Thirty seconds later: "Something went wrong." Dev looks at the cluster, and all three `notes-api` Pods say `Running`. As far as Kubernetes knows, everything is fine.\n\nIt isn’t. One of the Pods is deadlocked. The Node.js process is still there, so the kubelet sees nothing wrong, but it answers nobody. Until now, the only health signal you’ve seen is the process itself: if it exits, the kubelet restarts it. A stuck process never exits.',
    },
    {
      kind: 'text',
      text: 'There’s a quieter version of the same problem. A Pod that has just started may need 20 seconds to load its configuration and open database connections. The process is alive, but requests sent to it now would fail. [ReplicaSets and Deployments](lesson:replicasets-and-deployments) replaced Pods that disappeared, and [Rolling Updates and Rollbacks](lesson:rolling-updates-and-rollbacks) waited for new Pods to be "ready". Both need a better answer to one question: is this container really healthy?\n\nKubernetes answers with **probes**: small checks that the kubelet runs against each container, on a timer.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The guard and the manager',
      text: 'Think of a shop with two people checking on the staff. The security guard walks past every few minutes and asks one thing: "Are you awake?" No answer three rounds in a row, and the guard sends that person home and calls in a fresh one.\n\nThe manager asks something else: "Are you ready for customers?" A counter that says "not yet" just gets a "counter closed" board. Nobody is sent home, and customers go to the other counters. And on someone’s first morning, both of them hold off until the new person has settled in.',
    },
    {
      kind: 'table',
      caption: 'The guard, the manager and the three probes.',
      columns: ['In the shop', 'In Kubernetes'],
      rows: [
        ['The guard: "Are you awake?"', 'Liveness probe: failure restarts the container'],
        ['The manager: "Ready for customers?"', 'Readiness probe: failure takes the Pod out of the Service'],
        ['Letting a new person settle in first', 'Startup probe: the other two wait until it passes'],
        ['Three rounds with no answer', '`failureThreshold`'],
        ['The "counter closed" board', 'The Pod’s `Ready` condition set to `False`'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Probe', meaning: 'A health check that the kubelet runs on one container, again and again, at a set interval. Each run results in success or failure.' },
        { term: 'Startup probe', meaning: 'Asks "has the app finished starting?" The other two probes wait until it passes once.' },
        { term: 'Liveness probe', meaning: 'Asks "is the app still working?" Repeated failures make the kubelet restart the container.' },
        { term: 'Readiness probe', meaning: 'Asks "can the app take requests right now?" Failures remove the Pod from the Service’s list of targets, without restarting it.' },
        { term: 'CrashLoopBackOff', meaning: 'The status a container shows while the kubelet waits before restarting it again, after it has failed repeatedly.' },
        { term: 'Grace period', meaning: 'The time a container gets to shut down cleanly after it’s told to stop, 30 seconds by default, before it’s killed.' },
      ],
    },
    { kind: 'heading', text: 'Three probes, three questions' },
    {
      kind: 'text',
      text: 'Each probe is set per container, in the Pod template. All three are optional. If a container has no probe of a given kind, the kubelet treats that probe as always passing.\n\nThe big difference is what happens on failure. A failed **liveness** or **startup** probe gets the container killed and restarted. A failed **readiness** probe only marks the Pod as not ready. The container keeps running, and the kubelet keeps probing it.',
    },
    {
      kind: 'table',
      caption: 'What each probe asks, when it runs, and what failure does.',
      columns: ['Probe', 'Question', 'When it runs', 'What failure does'],
      rows: [
        ['`startupProbe`', 'Has the app finished starting?', 'From container start until it passes once, then never again', 'Kill the container, then apply the restart policy'],
        ['`livenessProbe`', 'Is the app still working, or is it stuck?', 'After startup succeeds, for the whole life of the container', 'Kill the container, then apply the restart policy'],
        ['`readinessProbe`', 'Should this Pod receive requests right now?', 'After startup succeeds, for the whole life of the container', 'Set the Pod’s `Ready` condition to false; the Service stops sending it traffic'],
      ],
    },
    {
      kind: 'text',
      text: 'Acme’s notes-api already had `GET /healthz`. Dev’s team adds a second endpoint, `GET /readyz`, so the guard and the manager get separate answers. `/healthz` returns `200` whenever the HTTP server can answer at all. `/readyz` also checks that the Postgres connection pool works, and returns `503 Service Unavailable` when it doesn’t.\n\nOne more piece before we follow a container from start to its first request. Services, which send traffic to Pods, get their own lesson later. For now, one sentence is enough: a Service keeps a list of ready Pod IPs, called its **endpoints**, and spreads requests across them.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From container start to first request',
        width: 800,
        height: 340,
        nodes: [kubelet, container, apiServer, endpoints],
        edges: [
          { id: 'k-app', from: 'kubelet', to: 'app' },
          { id: 'k-api', from: 'kubelet', to: 'api' },
          { id: 'api-eps', from: 'api', to: 'eps' },
          { id: 'eps-app', from: 'eps', to: 'app', dashed: true, hidden: true },
        ],
        steps: [
          {
            title: 'The container starts',
            caption: 'The kubelet starts the notes-api container. Only the startup probe runs for now. Liveness and readiness probes stay off until it passes.',
            focus: ['kubelet', 'app'],
            activeEdges: ['k-app'],
            nodeState: { app: { tone: 'busy', badge: 'starting' } },
            packets: [{ path: ['kubelet', 'app'], label: 'start' }],
            inspect: [
              {
                label: 'Probes in the Pod spec',
                language: 'yaml',
                content: 'startupProbe:\n  httpGet: { path: /healthz, port: 3000 }\n  periodSeconds: 5\n  failureThreshold: 24\nlivenessProbe:\n  httpGet: { path: /healthz, port: 3000 }\n  periodSeconds: 10\n  timeoutSeconds: 2\nreadinessProbe:\n  httpGet: { path: /readyz, port: 3000 }\n  periodSeconds: 5',
              },
            ],
          },
          {
            title: 'Startup probe: not yet',
            caption: 'Node.js is still loading, so nothing listens on port 3000 yet. The probe fails. That’s fine: the startup probe may fail up to 24 times in a row, 5 seconds apart, before the kubelet gives up.',
            focus: ['kubelet', 'app'],
            activeEdges: ['k-app'],
            nodeState: { app: { tone: 'warn', badge: 'starting' } },
            packets: [
              { path: ['kubelet', 'app'], label: 'GET /healthz' },
              { path: ['app', 'kubelet'], label: 'refused', tone: 'error', delay: 1 },
            ],
            inspect: [
              { label: 'kubectl describe pod (event)', language: 'text', content: 'Type     Reason     From     Message\nWarning  Unhealthy  kubelet  Startup probe failed: Get\n  "http://10.244.1.7:3000/healthz": dial tcp\n  10.244.1.7:3000: connect: connection refused' },
              { label: 'kubectl get pods -n notes', content: `$ kubectl get pods -n notes\nNAME                        READY   STATUS    RESTARTS   AGE\n${POD}   0/1     Running   0          6s` },
            ],
          },
          {
            title: 'Startup probe passes',
            caption: 'Seconds later the server is up and `/healthz` returns `200`. Any status from 200 to 399 counts as success. The startup probe has done its job and never runs again for this container. Liveness and readiness probes start now.',
            focus: ['kubelet', 'app'],
            activeEdges: ['k-app'],
            nodeState: { app: { tone: 'ok', badge: 'started' } },
            packets: [
              { path: ['kubelet', 'app'], label: 'GET /healthz' },
              { path: ['app', 'kubelet'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Probe request from the kubelet', content: 'GET /healthz HTTP/1.1\nHost: 10.244.1.7:3000\nUser-Agent: kube-probe/1.37\nAccept: */*' },
              { label: 'Response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{"status":"ok"}' },
            ],
          },
          {
            title: 'Readiness probe passes',
            caption: 'The readiness probe calls `/readyz`. The app checks its Postgres pool before answering, and everything works.',
            focus: ['kubelet', 'app'],
            activeEdges: ['k-app'],
            nodeState: { app: { tone: 'ok', badge: 'ready' } },
            packets: [
              { path: ['kubelet', 'app'], label: 'GET /readyz' },
              { path: ['app', 'kubelet'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{"status":"ok","postgres":"ok"}' }],
          },
          {
            title: 'The kubelet reports Ready',
            caption: 'The kubelet updates the Pod’s status in the API server. The `Ready` condition becomes `True`, and `kubectl get pods` shows `1/1` in the READY column.',
            focus: ['kubelet', 'api'],
            activeEdges: ['k-api'],
            nodeState: { api: { tone: 'ok', badge: 'Ready: True' } },
            packets: [{ path: ['kubelet', 'api'], label: 'Ready: True', tone: 'data' }],
            inspect: [
              { label: 'Pod status (excerpt)', language: 'yaml', content: 'status:\n  phase: Running\n  conditions:\n  - type: ContainersReady\n    status: "True"\n  - type: Ready\n    status: "True"' },
              { label: 'kubectl get pods -n notes', content: `$ kubectl get pods -n notes\nNAME                        READY   STATUS    RESTARTS   AGE\n${POD}   1/1     Running   0          21s` },
            ],
          },
          {
            title: 'The Pod joins the Service endpoints',
            caption: 'The EndpointSlice controller sees the change and adds the Pod’s IP to the `notes-api` Service’s endpoint list, marked ready. Until this moment, the Pod got no traffic at all.',
            focus: ['api', 'eps'],
            activeEdges: ['api-eps'],
            nodeState: { eps: { tone: 'ok', badge: '+10.244.1.7' } },
            packets: [{ path: ['api', 'eps'], label: 'Pod ready', tone: 'data' }],
            inspect: [
              {
                label: 'EndpointSlice (excerpt)',
                content: 'apiVersion: discovery.k8s.io/v1\nkind: EndpointSlice\nmetadata:\n  name: notes-api-7k2xq\n  labels:\n    kubernetes.io/service-name: notes-api\nendpoints:\n- addresses: ["10.244.1.7"]\n  conditions:\n    ready: true\n    serving: true\n    terminating: false\n  nodeName: node-1',
              },
            ],
          },
          {
            title: 'Requests arrive',
            caption: 'Requests sent to the Service can now reach this Pod. A user’s `GET /notes` lands on the container, which is ready for it and answers at once.',
            show: ['eps-app'],
            focus: ['eps', 'app'],
            activeEdges: ['eps-app'],
            packets: [
              { path: ['eps', 'app'], label: 'GET /notes' },
              { path: ['app', 'eps'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The checks keep running',
            caption: 'From now on the kubelet calls `/healthz` every 10 seconds for liveness and `/readyz` every 5 seconds for readiness, for as long as the container runs. Each probe must answer within its timeout: 2 seconds for liveness here, 1 second by default.',
            focus: ['kubelet', 'app'],
            activeEdges: ['k-app'],
            loop: true,
            nodeState: { app: { tone: 'ok', badge: 'live + ready' } },
            packets: [
              { path: ['kubelet', 'app'], label: 'GET /healthz' },
              { path: ['app', 'kubelet'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**No traffic until ready, and the questions never stop.**',
    },
    { kind: 'heading', text: 'The probe settings' },
    {
      kind: 'text',
      text: 'Every probe has the same timing fields. All have defaults, so a probe can be as short as a path and a port.',
    },
    {
      kind: 'table',
      caption: 'Probe timing fields and their defaults.',
      columns: ['Field', 'Meaning', 'Default'],
      rows: [
        ['`initialDelaySeconds`', 'Wait this long after the container starts before the first probe', '0'],
        ['`periodSeconds`', 'Time between two probes', '10'],
        ['`timeoutSeconds`', 'How long one probe may take before it counts as a failure', '1'],
        ['`failureThreshold`', 'Failures in a row before the probe counts as failed', '3'],
        ['`successThreshold`', 'Successes in a row before a failed probe counts as passing again. Must be 1 for liveness and startup probes.', '1'],
      ],
    },
    {
      kind: 'text',
      text: 'Here’s notes-api’s Deployment with all three probes.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'notes-deployment.yaml: the notes-api Deployment with startup, liveness and readiness probes.',
      code: deploymentYaml,
    },
    {
      kind: 'text',
      text: 'A handy rule of thumb: time to react ≈ `periodSeconds × failureThreshold`. Run it on each probe. Readiness takes a broken Pod out of the endpoints after about 5 × 3 = 15 seconds. Liveness restarts a stuck container after about 10 × 3 = 30 seconds. And the startup probe allows up to 5 × 24 = 120 seconds for a slow start, while liveness stays quick once the app is up.\n\n`terminationGracePeriodSeconds` and `lifecycle.preStop` are about shutting down. Both come back in the shutdown section at the end.',
    },
    { kind: 'heading', text: 'Four ways to check' },
    {
      kind: 'text',
      text: 'Each probe uses exactly one check mechanism. notes-api uses HTTP, the most common choice for web services. The kubelet sends the request from the node to the Pod’s IP address, so the app must listen on the Pod’s network interface, not only on `127.0.0.1`.',
    },
    {
      kind: 'table',
      columns: ['Mechanism', 'What the kubelet does', 'Success means'],
      rows: [
        ['`httpGet`', 'Sends an HTTP `GET` to the Pod IP on a port and path', 'A status code from 200 to 399'],
        ['`tcpSocket`', 'Opens a TCP connection to a port on the Pod IP', 'The connection opens'],
        ['`exec`', 'Runs a command inside the container, for example `pg_isready`', 'The command exits with code 0'],
        ['`grpc`', 'Calls the standard gRPC health checking service (stable since Kubernetes 1.27)', 'The response status is `SERVING`'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Keep health endpoints cheap',
      text: 'Probes run every few seconds on every replica, forever. A health endpoint should answer quickly and return a tiny body. The kubelet reads at most 10 KiB of an HTTP probe’s response. `exec` probes start a new process each time, which costs CPU on busy nodes, so prefer HTTP, TCP or gRPC when the app supports them.',
    },
    { kind: 'heading', text: 'When readiness fails' },
    {
      kind: 'text',
      text: 'Readiness failure is the gentle response: the "counter closed" board. Kubernetes stops sending the Pod new requests and keeps checking. When the check passes again, the Pod goes back into rotation. Nothing restarts.\n\nIn the next diagram, one notes-api Pod’s connection pool breaks after a short network problem. The other two replicas are fine.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A readiness failure: out of rotation, still running',
        width: 800,
        height: 340,
        nodes: [kubelet, container, apiServer, endpoints, postgres],
        edges: [
          { id: 'k-app', from: 'kubelet', to: 'app' },
          { id: 'k-api', from: 'kubelet', to: 'api' },
          { id: 'api-eps', from: 'api', to: 'eps' },
          { id: 'eps-app', from: 'eps', to: 'app', dashed: true },
          { id: 'app-db', from: 'app', to: 'db' },
        ],
        steps: [
          {
            title: 'Normal operation',
            caption: 'The Pod is ready and listed in the Service endpoints. Requests arrive, and the app reads notes from Postgres.',
            focus: ['eps', 'app', 'db'],
            activeEdges: ['eps-app', 'app-db'],
            nodeState: { app: { tone: 'ok', badge: 'ready' } },
            packets: [
              { path: ['eps', 'app'], label: 'GET /notes' },
              { path: ['app', 'db'], label: 'SELECT', tone: 'data', delay: 1 },
              { path: ['db', 'app'], label: 'rows', tone: 'response', delay: 2 },
              { path: ['app', 'eps'], label: '200 OK', tone: 'response', delay: 3 },
            ],
          },
          {
            title: 'The connection pool breaks',
            caption: 'After a brief network problem, this Pod’s database connections hang. Requests that still reach it wait on the database and then fail. The process itself is fine, and `/healthz` still answers.',
            focus: ['eps', 'app', 'db'],
            activeEdges: ['eps-app', 'app-db'],
            nodeState: { app: { tone: 'warn', badge: 'pool broken' } },
            packets: [
              { path: ['eps', 'app'], label: 'GET /notes' },
              { path: ['app', 'db'], label: 'SELECT', tone: 'error', delay: 1 },
              { path: ['app', 'eps'], label: 'timeout', tone: 'error', delay: 2 },
            ],
          },
          {
            title: 'Readiness probe fails',
            caption: '`/readyz` checks the pool, finds it broken and returns `503`. One failure isn’t enough: the threshold is 3 in a row, so this Pod has about 15 seconds before it’s taken out.',
            focus: ['kubelet', 'app'],
            activeEdges: ['k-app'],
            nodeState: { app: { tone: 'warn', badge: 'failure 1 of 3' } },
            packets: [
              { path: ['kubelet', 'app'], label: 'GET /readyz' },
              { path: ['app', 'kubelet'], label: '503', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Response', content: 'HTTP/1.1 503 Service Unavailable\nContent-Type: application/json\n\n{"status":"unavailable","postgres":"timeout"}' }],
          },
          {
            title: 'Third failure: not ready',
            caption: 'After the third failure in a row, the kubelet sets the Pod’s `Ready` condition to `False` in the API server. READY drops to `0/1`. RESTARTS stays at 0.',
            focus: ['kubelet', 'api'],
            activeEdges: ['k-api'],
            nodeState: { api: { tone: 'warn', badge: 'Ready: False' } },
            packets: [{ path: ['kubelet', 'api'], label: 'Ready: False', tone: 'data' }],
            inspect: [
              { label: 'kubectl describe pod (event)', language: 'text', content: 'Type     Reason     Age               From     Message\nWarning  Unhealthy  1s (x3 over 11s)  kubelet  Readiness probe\n  failed: HTTP probe failed with statuscode: 503' },
              { label: 'kubectl get pods -n notes', content: `$ kubectl get pods -n notes\nNAME                        READY   STATUS    RESTARTS   AGE\n${POD}   0/1     Running   0          3h` },
            ],
          },
          {
            title: 'Removed from the endpoints',
            caption: 'The endpoint for this Pod is now marked not ready, so the Service stops sending it requests. The other two replicas carry the traffic, and users stop seeing errors from this Pod.',
            focus: ['api', 'eps'],
            activeEdges: ['api-eps'],
            nodeState: { eps: { tone: 'warn', badge: '10.244.1.7 out' } },
            packets: [{ path: ['api', 'eps'], label: 'not ready', tone: 'data' }],
            inspect: [{ label: 'EndpointSlice entry', language: 'yaml', content: '- addresses: ["10.244.1.7"]\n  conditions:\n    ready: false\n    serving: false\n    terminating: false' }],
          },
          {
            title: 'Liveness still passes',
            caption: 'The liveness probe calls `/healthz`, which doesn’t depend on Postgres. It passes, so the kubelet restarts nothing. The app keeps running and keeps trying to reconnect.',
            focus: ['kubelet', 'app'],
            activeEdges: ['k-app'],
            nodeState: { app: { tone: 'warn', badge: 'alive, not ready' } },
            packets: [
              { path: ['kubelet', 'app'], label: 'GET /healthz' },
              { path: ['app', 'kubelet'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The pool reconnects',
            caption: 'The app replaces its broken connections, and queries work again. This Pod still gets no traffic, because it hasn’t passed a readiness probe yet.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { app: { tone: 'busy', badge: 'recovered' } },
            packets: [
              { path: ['app', 'db'], label: 'SELECT 1', tone: 'data' },
              { path: ['db', 'app'], label: 'ok', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'One success: ready again',
            caption: 'The next `/readyz` returns `200`. With the default `successThreshold` of 1, one success is enough. The kubelet sets `Ready` back to `True`.',
            focus: ['kubelet', 'app', 'api'],
            activeEdges: ['k-app', 'k-api'],
            nodeState: { app: { tone: 'ok', badge: 'ready' } },
            packets: [
              { path: ['kubelet', 'app'], label: 'GET /readyz' },
              { path: ['app', 'kubelet'], label: '200 OK', tone: 'response', delay: 1 },
              { path: ['kubelet', 'api'], label: 'Ready: True', tone: 'data', delay: 2 },
            ],
          },
          {
            title: 'Back in rotation',
            caption: 'The endpoint is marked ready again and requests return to this Pod. The whole episode cost no restart, and the Pod kept its in-memory state.',
            focus: ['api', 'eps', 'app'],
            activeEdges: ['api-eps', 'eps-app'],
            nodeState: { eps: { tone: 'ok', badge: '10.244.1.7 in' } },
            packets: [
              { path: ['api', 'eps'], label: 'ready', tone: 'data' },
              { path: ['eps', 'app'], label: 'GET /notes', delay: 1 },
              { path: ['app', 'eps'], label: '200 OK', tone: 'response', delay: 2 },
            ],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why not make `/healthz`, the liveness endpoint, check Postgres too?',
      answer: 'Because a restart can’t fix the database. If Postgres goes down for a minute, every notes-api replica would fail its liveness probe at the same time. The kubelet would restart all of them, again and again, and the restarts would add load just as the database comes back. That’s the guard sending every cashier home because the supplier’s truck is late. Liveness should check only the container’s own health, such as "can the HTTP server answer?". Problems outside the container belong in readiness, which takes the Pod out of rotation without killing it.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Readiness on a shared dependency',
      text: 'Readiness has its own trap. In the diagram, only one Pod lost its database connections. If Postgres itself goes down, every replica fails `/readyz` together, and the Service is left with no ready endpoints. Clients then get connection errors instead of a helpful `503` from the app. So some teams check only things local to the Pod in readiness, and let the app report database errors per request. Choose deliberately.',
    },
    { kind: 'heading', text: 'When liveness fails: restarts and CrashLoopBackOff' },
    {
      kind: 'text',
      text: 'What the kubelet does after a container stops depends on the Pod’s **restart policy**. The `restartPolicy` field in the Pod spec applies to all its containers, and it has three values. `Always`, the default, restarts the container after any exit. `OnFailure` restarts it only after a non-zero exit code. `Never` doesn’t restart it.\n\nPods made by a Deployment must use `Always`, because a web service should never stop. `OnFailure` and `Never` are for Pods that are meant to finish, which the [next lesson](lesson:statefulsets-daemonsets-and-jobs) covers with Jobs.',
    },
    {
      kind: 'text',
      text: 'A restart happens in place. The kubelet starts a fresh container from the same image, in the same Pod, on the same node, with the same Pod IP. The Pod object isn’t replaced, and its RESTARTS counter goes up by one.\n\nWhat if the fresh container fails too? To avoid hammering a broken app, the kubelet waits longer before each new restart. The Kubernetes documentation describes it like this. After the first crash, the kubelet restarts the container right away. After that it waits 10 seconds, then 20, then 40, doubling each time, up to a cap of 5 minutes. If a container then runs for 10 minutes without problems, the kubelet resets its timer.',
    },
    {
      kind: 'text',
      text: 'Now watch the guard at work. Acme ships notes-api 1.5.0 with a bug: about 20 seconds after it starts, a deadlock freezes it. The process doesn’t exit, so only the liveness probe can notice.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Liveness failures, restarts and the growing back-off',
        width: 800,
        height: 300,
        nodes: [crashKubelet, crashApp, timer],
        edges: [
          { id: 'k-app', from: 'kubelet', to: 'app' },
          { id: 'k-timer', from: 'kubelet', to: 'timer', curve: 120 },
        ],
        steps: [
          {
            title: 'The app freezes',
            caption: 'Twenty seconds after starting, notes-api 1.5.0 deadlocks. The process is still running, so nothing crashes and the kubelet sees no exit. Requests to the container hang.',
            focus: ['app'],
            nodeState: { app: { tone: 'warn', badge: 'stuck' } },
          },
          {
            title: 'Liveness probes time out',
            caption: 'Each `/healthz` call gets no answer within `timeoutSeconds` (2 seconds), which counts as a failure. After 3 failures in a row, about 30 seconds, the liveness probe has failed.',
            focus: ['kubelet', 'app'],
            activeEdges: ['k-app'],
            nodeState: { app: { tone: 'error', badge: 'failure 3 of 3' } },
            packets: [
              { path: ['kubelet', 'app'], label: 'GET /healthz' },
              { path: ['app', 'kubelet'], label: 'timeout', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'kubectl describe pod (event)', language: 'text', content: 'Warning  Unhealthy  2s (x3 over 22s)  kubelet  Liveness probe\n  failed: Get "http://10.244.1.7:3000/healthz": context\n  deadline exceeded (Client.Timeout exceeded while\n  awaiting headers)' }],
          },
          {
            title: 'The kubelet kills the container',
            caption: 'The kubelet stops the container the normal way: preStop hook, then `SIGTERM`, then the grace period. A frozen Node.js process can’t run its shutdown code, so after 30 seconds it gets `SIGKILL` and exits with code 137.',
            focus: ['kubelet', 'app'],
            activeEdges: ['k-app'],
            nodeState: { app: { tone: 'error', badge: 'exit 137' } },
            packets: [
              { path: ['kubelet', 'app'], label: 'SIGTERM', tone: 'error' },
              { path: ['kubelet', 'app'], label: 'SIGKILL at 30 s', tone: 'error', delay: 1.5 },
            ],
            inspect: [{ label: 'kubectl describe pod (event)', language: 'text', content: 'Normal  Killing  kubelet  Container notes-api failed\n  liveness probe, will be restarted' }],
          },
          {
            title: 'First restart: right away',
            caption: 'The restart policy is `Always`, so the kubelet starts a new container in the same Pod immediately. RESTARTS becomes 1. The startup probe runs again, as it does for every new container.',
            focus: ['kubelet', 'app'],
            activeEdges: ['k-app'],
            nodeState: { app: { tone: 'busy', badge: 'restart 1' } },
            packets: [{ path: ['kubelet', 'app'], label: 'start' }],
            inspect: [{ label: 'kubectl get pods -n notes', content: `$ kubectl get pods -n notes\nNAME                        READY   STATUS    RESTARTS     AGE\n${POD}   0/1     Running   1 (3s ago)   80s` }],
          },
          {
            title: 'It freezes again: wait 10 seconds',
            caption: 'The same bug strikes again, and the liveness probe kills the container a second time. This time the kubelet doesn’t restart it at once. It sets the back-off timer to 10 seconds.',
            focus: ['kubelet', 'timer'],
            activeEdges: ['k-timer'],
            nodeState: { app: { tone: 'error', badge: 'killed' }, timer: { tone: 'warn', badge: '10 s' } },
            packets: [{ path: ['kubelet', 'timer'], label: 'wait 10 s', tone: 'event' }],
          },
          {
            title: 'Status: CrashLoopBackOff',
            caption: 'While the kubelet waits, the container is in the `Waiting` state with reason `CrashLoopBackOff`. It isn’t a Pod phase: the phase is still `Running`. It’s a sign that the container keeps failing and the kubelet is pausing between attempts.',
            focus: ['app', 'timer'],
            nodeState: { app: { tone: 'error', badge: 'waiting' }, timer: { tone: 'warn', badge: '10 s' } },
            inspect: [
              { label: 'kubectl get pods (trimmed)', content: `$ kubectl get pods -n notes\nNAME                        STATUS             RESTARTS\n${POD}   CrashLoopBackOff   2 (5s ago)` },
              { label: 'kubectl describe pod (excerpt)', language: 'text', content: 'State:          Waiting\n  Reason:       CrashLoopBackOff\nLast State:     Terminated\n  Reason:       Error\n  Exit Code:    137' },
            ],
          },
          {
            title: 'Each wait doubles',
            caption: 'Every further failure doubles the wait: 20 seconds, 40, 80, 160, then the cap of 300 seconds. A broken container ends up retried about every 5 minutes, which keeps it from flooding the node with restarts.',
            focus: ['kubelet', 'timer'],
            activeEdges: ['k-timer'],
            nodeState: { timer: { tone: 'error', badge: '300 s (cap)' } },
            packets: [{ path: ['kubelet', 'timer'], label: 'double', tone: 'event' }],
            inspect: [{ label: 'Restart delays', language: 'text', content: 'failure 1   restart right away\nfailure 2   wait 10 s\nfailure 3   wait 20 s\nfailure 4   wait 40 s\nfailure 5   wait 80 s\nfailure 6   wait 160 s\nfailure 7+  wait 300 s (the cap)' }],
          },
          {
            title: 'Rolling back ends the loop',
            caption: 'Dev rolls back to 1.4.2 with `kubectl rollout undo`, and new Pods start with fresh timers. And if a container ever crashes once after running cleanly for 10 minutes, its timer has already reset, so it restarts right away again.',
            focus: ['app', 'timer'],
            nodeState: { app: { tone: 'ok', badge: 'replaced: 1.4.2' }, timer: { tone: 'ok', badge: 'reset' } },
            inspect: [{ label: 'Terminal', content: '$ kubectl rollout undo deployment/notes-api -n notes\ndeployment.apps/notes-api rolled back' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'When you meet `CrashLoopBackOff`, the question is always *why does the container stop?* Two commands answer it most of the time. `kubectl describe pod` shows the events, the last state and the exit code. `kubectl logs --previous` shows the output of the container that just died, not the new one. Exit code 137 means the process was killed with `SIGKILL`. Exit code 1 means the app exited with an error on its own. The Docker course covers exit codes in [The Container Lifecycle](lesson:docker/container-lifecycle).',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The two first commands for a crash loop.',
      code: `$ kubectl logs ${POD} -n notes --previous
notes-api listening on 0.0.0.0:3000
connected to postgres
$ kubectl describe pod ${POD} -n notes
...
    Last State:     Terminated
      Reason:       Error
      Exit Code:    137
    Restart Count:  4
...
Events:
  Type     Reason     Age                 From     Message
  ----     ------     ----                ----     -------
  Warning  Unhealthy  95s (x12 over 6m)   kubelet  Liveness probe failed: ...
  Normal   Killing    95s (x4 over 5m)    kubelet  Container notes-api failed liveness probe, will be restarted
  Warning  BackOff    10s (x9 over 4m)    kubelet  Back-off restarting failed container notes-api in pod ...`,
    },
    {
      kind: 'text',
      text: 'Read it like a detective. The previous container’s log ends at "connected to postgres", with no error: the app went quiet rather than crashing. `describe` fills in the rest. Exit code 137 means it was killed, and the events show who did it: four kills after failed liveness probes, then back-off between restarts.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Recent changes to the back-off',
      text: 'The defaults above are unchanged in current Kubernetes (1.37). Since 1.35, a beta feature lets cluster administrators lower the 5-minute cap for each node, with the kubelet setting `crashLoopBackOff.maxContainerRestartPeriod`. An alpha feature, off by default, would shorten the defaults to start at 1 second with a 60-second cap. Managed services may differ, so check before relying on exact timings.',
    },
    {
      kind: 'think',
      question: 'notes-api sometimes needs 90 seconds to start after a cold deploy. Why use a startup probe instead of simply setting `initialDelaySeconds: 90` on the liveness probe?',
      answer: 'A fixed delay is the wrong size most of the time. When the app starts in 10 seconds, the liveness probe still waits the full 90, so a container that freezes early goes unnoticed for over a minute. When a start takes 100 seconds, liveness starts too early and kills a healthy container, which can turn into a crash loop. A startup probe adapts. It allows up to `periodSeconds × failureThreshold` (120 seconds here), but hands over to the normal liveness probe as soon as the app answers.',
    },
    { kind: 'heading', text: 'Shutting down without dropping requests' },
    {
      kind: 'text',
      text: 'A good shop doesn’t slam its shutter on customers at the counter. At closing time it pulls the shutter halfway down so nobody new walks in, serves the people already inside, and then locks up.\n\nPods close all the time: during every rolling update, every scale-down and every node maintenance. A careless shutdown drops the requests that were in progress. So Kubernetes gives each Pod a **graceful termination**: a warning, time to finish, and only then a forced stop.',
    },
    {
      kind: 'text',
      text: 'There’s one subtle part. When a Pod is deleted, two things start at the same moment. The control plane begins removing the Pod from Service endpoints, and the kubelet begins stopping the containers. Because both happen in parallel, a few requests may still arrive just after shutdown begins. A short **preStop hook** covers that gap. It’s a step that the kubelet runs inside the container before it sends the stop signal.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Graceful termination of a notes-api Pod',
        width: 800,
        height: 340,
        nodes: [dev, sApi, sEps, sKubelet, sApp],
        edges: [
          { id: 'dev-api', from: 'dev', to: 'api' },
          { id: 'api-eps', from: 'api', to: 'eps' },
          { id: 'api-k', from: 'api', to: 'kubelet' },
          { id: 'k-app', from: 'kubelet', to: 'app' },
          { id: 'eps-app', from: 'eps', to: 'app', dashed: true },
        ],
        steps: [
          {
            title: 'Dev deletes the Pod',
            caption: 'Dev deletes one notes-api Pod. The Deployment will create a replacement, but here we follow the old Pod as it ends.',
            focus: ['dev', 'api'],
            activeEdges: ['dev-api'],
            packets: [{ path: ['dev', 'api'], label: 'DELETE pod' }],
            inspect: [{ label: 'Command', language: 'bash', content: `kubectl delete pod ${POD} -n notes` }],
          },
          {
            title: 'The Pod is marked Terminating',
            caption: 'The API server doesn’t remove the Pod yet. It records a deletion time and the grace period, 30 seconds by default, and answers Dev. `kubectl get pods` now shows the status `Terminating`.',
            focus: ['dev', 'api'],
            activeEdges: ['dev-api'],
            nodeState: { api: { tone: 'warn', badge: 'Terminating' } },
            packets: [{ path: ['api', 'dev'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'Pod metadata (excerpt)', language: 'yaml', content: `metadata:\n  name: ${POD}\n  deletionTimestamp: "2026-11-30T10:00:00Z"\n  deletionGracePeriodSeconds: 30` }],
          },
          {
            title: 'Endpoints: no new requests',
            caption: 'The endpoint is marked `terminating`, and `ready` becomes `false`, so the Service stops picking this Pod for new requests: the shutter is halfway down. `serving` still reports the probe result, for load balancers that want to drain connections. This update takes a moment to reach every node.',
            focus: ['api', 'eps'],
            activeEdges: ['api-eps'],
            nodeState: { eps: { tone: 'warn', badge: 'terminating' } },
            packets: [{ path: ['api', 'eps'], label: 'terminating', tone: 'data' }],
            inspect: [{ label: 'EndpointSlice entry', language: 'yaml', content: '- addresses: ["10.244.1.7"]\n  conditions:\n    ready: false\n    serving: true\n    terminating: true' }],
          },
          {
            title: 'At the same time: preStop runs',
            caption: 'The kubelet sees the deletion and runs the preStop hook: `sleep` for 5 seconds. The app keeps serving any requests that still arrive while routing catches up. The 30-second grace period started before the hook, so the sleep uses up part of it.',
            focus: ['api', 'kubelet', 'app', 'eps'],
            activeEdges: ['api-k', 'k-app', 'eps-app'],
            nodeState: { app: { tone: 'busy', badge: 'preStop 5 s' } },
            packets: [
              { path: ['api', 'kubelet', 'app'], label: 'preStop: sleep 5' },
              { path: ['eps', 'app'], label: 'late request', delay: 0.5 },
              { path: ['app', 'eps'], label: '200 OK', tone: 'response', delay: 1.5 },
            ],
            inspect: [{ label: 'Hook in the container spec', language: 'yaml', content: 'lifecycle:\n  preStop:\n    sleep:\n      seconds: 5' }],
          },
          {
            title: 'SIGTERM',
            caption: 'After the hook, the kubelet asks the container runtime to send `SIGTERM` to process 1 in the container. notes-api stops accepting connections, finishes the requests it’s handling, and closes its Postgres pool.',
            focus: ['kubelet', 'app'],
            activeEdges: ['k-app'],
            nodeState: { app: { tone: 'busy', badge: 'draining' } },
            packets: [{ path: ['kubelet', 'app'], label: 'SIGTERM', tone: 'event' }],
            inspect: [{ label: 'kubectl logs', language: 'text', content: 'SIGTERM received, draining\nshutdown complete' }],
          },
          {
            title: 'A clean exit',
            caption: 'About 8 seconds after the delete, the app exits with code 0. No request was dropped. This is the normal case, well inside the 30-second budget.',
            focus: ['app'],
            nodeState: { app: { tone: 'ok', badge: 'exit 0' } },
            inspect: [{ label: 'Timeline', language: 'text', content: 't = 0 s   Pod marked Terminating\nt = 0 s   endpoint terminating | preStop sleep starts\nt = 5 s   SIGTERM sent\nt = 8 s   app exits with code 0\nt = 30 s  (deadline, not needed)' }],
          },
          {
            title: 'If time runs out: SIGKILL',
            caption: 'Had the app ignored `SIGTERM`, the kubelet would wait until the grace period ends and then send `SIGKILL`, exiting with code 137. If the preStop hook itself is still running at that point, the kubelet allows one extra 2 seconds first.',
            focus: ['kubelet', 'app'],
            activeEdges: ['k-app'],
            nodeState: { app: { tone: 'error', badge: 'SIGKILL at 30 s' } },
            packets: [{ path: ['kubelet', 'app'], label: 'SIGKILL', tone: 'error' }],
          },
          {
            title: 'The Pod object is removed',
            caption: 'With its containers stopped, the kubelet marks the Pod as finished and tells the API server to delete it right away. The Pod disappears from `kubectl get pods`.',
            focus: ['kubelet', 'api'],
            activeEdges: ['api-k'],
            nodeState: { api: { tone: 'ok', badge: 'deleted' } },
            packets: [{ path: ['kubelet', 'api'], label: 'remove Pod', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The app has to do its part: it must react to `SIGTERM`. A Node.js process that runs as process 1 in a container gets no default handling for `SIGTERM`. Without a handler, it ignores the signal and is killed after the full grace period. The Docker course explains why in [The Container Lifecycle](lesson:docker/container-lifecycle). Here’s a minimal handler for notes-api:',
    },
    {
      kind: 'code',
      language: 'js',
      caption: 'Graceful shutdown in notes-api. `pool` is the app’s Postgres connection pool.',
      code: sigtermCode,
    },
    {
      kind: 'text',
      text: 'That’s the shop’s closing routine in code. `server.close` pulls the shutter down: no new connections. Its callback runs once the customers inside have been served. Then the app closes its database connections and exits with code 0, long before the kubelet would reach for `SIGKILL`.',
    },
    {
      kind: 'list',
      items: [
        '**`terminationGracePeriodSeconds`** (Pod spec, default 30) is the total budget for the preStop hook plus the app’s own shutdown. If the hook takes 55 seconds and the app needs 10 more, a 60-second grace period is too short.',
        '**The `sleep` action** for preStop became stable in Kubernetes 1.34. It needs no `sleep` program in the image, which matters for minimal images. On older clusters, teams use an `exec` hook such as `["sleep", "5"]` instead.',
        '**A liveness restart uses the same path**: preStop, `SIGTERM`, grace period, `SIGKILL`.',
        '**`kubectl delete --grace-period=<seconds>`** overrides the grace period for one deletion. `--grace-period=0 --force` removes the Pod object without waiting for the node, which can leave the container running. Use it only when you understand the risk.',
      ],
    },
    {
      kind: 'text',
      text: '**Stop new customers first, finish the ones inside, then lock up.**',
    },
  ],
  takeaways: [
    'The kubelet runs probes on each container on a timer: **startup** (finished starting?), **liveness** (still awake?) and **readiness** (ready for customers?). A missing probe counts as passing.',
    'Failed liveness or startup probes get the container killed and restarted under the Pod’s `restartPolicy`. A failed readiness probe only takes the Pod out of the Service endpoints; nothing restarts.',
    'Time to react is about `periodSeconds × failureThreshold`. Use a startup probe for slow starts so liveness can stay quick. Keep liveness checks local: never let a shared dependency restart every replica.',
    'Restarts happen in place with growing waits: right away, then 10 s, 20 s, 40 s and so on, capped at 5 minutes, reset after 10 minutes of healthy running. `CrashLoopBackOff` is a container waiting between those restarts.',
    'Deleting a Pod starts endpoint removal and container shutdown together. A short preStop sleep, a `SIGTERM` handler in the app and a big enough `terminationGracePeriodSeconds` (default 30) give a shutdown without dropped requests.',
  ],
  explainIt:
    'Kubernetes checks container health with three probes that the kubelet runs on a timer, usually HTTP calls to the Pod. The startup probe gives a slow app time to start; the other two wait until it passes. Liveness asks whether the process is stuck: after a few failures in a row the kubelet restarts the container in place. Readiness asks whether the Pod should get traffic: a failure removes it from the Service endpoints but keeps it running. So liveness should check only the container itself, never a shared database.\n\nRepeated failures put a container into CrashLoopBackOff, where restart delays double from 10 seconds up to 5 minutes. When a Pod is deleted, endpoint removal and shutdown start together, so I add a short preStop sleep, handle SIGTERM in the app, and keep the grace period long enough to finish in-flight requests.',
  references: [
    {
      title: 'Liveness, Readiness, and Startup Probes',
      url: 'https://kubernetes.io/docs/concepts/workloads/pods/probes/',
      source: 'Kubernetes documentation',
      note: 'The concept page: what each probe does, the four check mechanisms, every timing field and its default.',
    },
    {
      title: 'Configure Liveness, Readiness and Startup Probes',
      url: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/',
      source: 'Kubernetes documentation',
      note: 'Hands-on examples of exec, HTTP, TCP and gRPC probes you can apply to a test cluster.',
    },
    {
      title: 'Pod Lifecycle',
      url: 'https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/',
      source: 'Kubernetes documentation',
      note: 'Restart policies, the restart back-off and CrashLoopBackOff, container states and Pod conditions.',
    },
    {
      title: 'Termination of Pods',
      url: 'https://kubernetes.io/docs/concepts/workloads/pods/pod-termination/',
      source: 'Kubernetes documentation',
      note: 'The full termination flow: grace period, preStop, SIGTERM, endpoint conditions and forced deletion.',
    },
    {
      title: 'Container Lifecycle Hooks',
      url: 'https://kubernetes.io/docs/concepts/containers/container-lifecycle-hooks/',
      source: 'Kubernetes documentation',
      note: 'How preStop and postStart hooks run, the exec, HTTP and sleep handlers, and how the grace period covers them.',
    },
  ],
});
