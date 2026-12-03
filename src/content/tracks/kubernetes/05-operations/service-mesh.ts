import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Diagram A: one call from notes-web to notes-api through two sidecars */
/* ------------------------------------------------------------------ */

const aWeb: DiagramNode = {
  id: 'web',
  label: 'notes-web',
  sublabel: 'app container',
  kind: 'container',
  x: 110,
  y: 170,
  w: 140,
  info: 'The notes-web app. It renders pages and calls notes-api with plain HTTP, exactly as it did before the mesh. It runs as the ServiceAccount `notes-web`.',
};

const aWebProxy: DiagramNode = {
  id: 'wproxy',
  label: 'Envoy proxy',
  sublabel: 'sidecar',
  kind: 'gateway',
  x: 290,
  y: 170,
  w: 140,
  info: 'The `istio-proxy` sidecar in the notes-web Pod. Every connection the app opens is redirected here. It picks a destination Pod, applies timeouts and retries, and wraps the call in mutual TLS.',
};

const aApiProxy: DiagramNode = {
  id: 'aproxy',
  label: 'Envoy proxy',
  sublabel: 'sidecar',
  kind: 'gateway',
  x: 510,
  y: 170,
  w: 140,
  info: 'The `istio-proxy` sidecar in the notes-api Pod. It ends the mutual TLS connection, checks the caller’s identity against the authorization policy, records metrics and passes the request to the app over localhost.',
};

const aApi: DiagramNode = {
  id: 'api',
  label: 'notes-api',
  sublabel: 'app container',
  kind: 'container',
  x: 690,
  y: 170,
  w: 140,
  info: 'The notes-api app, listening on port 3000. It receives ordinary HTTP from its own sidecar and never handles certificates. It runs as the ServiceAccount `notes-api`.',
};

const aIstiod: DiagramNode = {
  id: 'istiod',
  label: 'istiod',
  sublabel: 'control plane',
  kind: 'server',
  x: 400,
  y: 330,
  w: 150,
  info: 'Istio’s control plane, in the `istio-system` namespace. It watches Services and EndpointSlices, turns your routing and security objects into proxy configuration, pushes it to every proxy, and signs each proxy’s certificate as the mesh’s certificate authority.',
};

/* ------------------------------------------------------------------ */
/* Diagram B: STRICT mTLS and an authorization policy turn callers away */
/* ------------------------------------------------------------------ */

const bDebug: DiagramNode = {
  id: 'debug',
  label: 'debug Pod',
  sublabel: 'no sidecar',
  kind: 'container',
  x: 290,
  y: 90,
  w: 130,
  info: 'A throwaway Pod Rohan started in `notes`. It copies notes-web’s label `app: notes-web`, so the NetworkPolicy lets it through, but it opts out of injection with `sidecar.istio.io/inject: "false"`. It has no proxy and no mesh certificate.',
};

const bReindex: DiagramNode = {
  id: 'rapp',
  label: 'notes-reindex',
  sublabel: 'reindex Job',
  kind: 'worker',
  x: 110,
  y: 290,
  w: 150,
  info: 'The nightly search reindex Job. It reads notes from notes-api and runs as the ServiceAccount `notes-reindex`. It should only ever read.',
};

const bReindexProxy: DiagramNode = {
  id: 'rproxy',
  label: 'Envoy proxy',
  sublabel: 'sidecar',
  kind: 'gateway',
  x: 300,
  y: 290,
  w: 140,
  info: 'The reindex Pod’s sidecar. It holds a certificate for `notes-reindex` and opens mutual TLS connections on the Job’s behalf.',
};

const bApiProxy: DiagramNode = { ...aApiProxy, x: 500, y: 190 };
const bApi: DiagramNode = { ...aApi, x: 680, y: 190 };

/* ------------------------------------------------------------------ */
/* Diagram C: retries in the app and in the mesh multiply               */
/* ------------------------------------------------------------------ */

const cApi: DiagramNode = {
  id: 'capp',
  label: 'notes-api',
  sublabel: 'app container',
  kind: 'container',
  x: 110,
  y: 170,
  w: 150,
  info: 'notes-api calls notes-search to find matching notes. Its HTTP client library makes up to 3 attempts per call.',
};

const cApiProxy: DiagramNode = {
  id: 'cproxy',
  label: 'Envoy proxy',
  sublabel: 'sidecar',
  kind: 'gateway',
  x: 295,
  y: 170,
  w: 140,
  info: 'notes-api’s sidecar. The search team’s route tells it to retry any 5xx answer from notes-search twice, so each attempt from the app can become 3 tries on the wire.',
};

const cSearchProxy: DiagramNode = {
  id: 'sproxy',
  label: 'Envoy proxy',
  sublabel: 'sidecar',
  kind: 'gateway',
  x: 510,
  y: 170,
  w: 140,
  info: 'notes-search’s sidecar. It passes each try to the app and records the 503 that comes back.',
};

const cSearch: DiagramNode = {
  id: 'search',
  label: 'notes-search',
  sublabel: 'Go service',
  kind: 'search',
  x: 690,
  y: 170,
  w: 140,
  info: 'The search team’s service, written in Go. After a slow release it’s overloaded and answers many requests with `503 Service Unavailable`.',
};

/* ------------------------------------------------------------------ */
/* Panels and code                                                      */
/* ------------------------------------------------------------------ */

const podsPanel = `$ kubectl get pods -n notes -l app=notes-api
NAME                        READY   STATUS
notes-api-6f8b9c7d4-2xkqp   2/2     Running
notes-api-6f8b9c7d4-9hm4t   2/2     Running

2/2 = the notes-api app + the istio-proxy sidecar`;

const identityPanel = `client (notes-web proxy) presents:
  URI SAN: spiffe://cluster.local/ns/notes/sa/notes-web
server (notes-api proxy) presents:
  URI SAN: spiffe://cluster.local/ns/notes/sa/notes-api

both certificates signed by the mesh CA (istiod)
each side checks the other's chain -> handshake OK`;

const metricPanel = `istio_requests_total{
  reporter="destination",
  source_workload="notes-web",
  destination_workload="notes-api",
  response_code="200",
  connection_security_policy="mutual_tls"} 18342`;

const injectSession = `$ kubectl label namespace notes istio-injection=enabled
namespace/notes labeled
$ kubectl rollout restart deployment -n notes
deployment.apps/notes-api restarted
deployment.apps/notes-web restarted
$ kubectl get pods -n notes
NAME                        READY   STATUS    RESTARTS   AGE
notes-api-6f8b9c7d4-2xkqp   2/2     Running   0          40s
notes-api-6f8b9c7d4-9hm4t   2/2     Running   0          35s
notes-web-5d7c8b9f6-k8s2l   2/2     Running   0          41s`;

const securityYaml = `# 1. In namespace notes, accept only mutual TLS
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default
  namespace: notes
spec:
  mtls:
    mode: STRICT
---
# 2. Who may call notes-api, and how
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: notes-api-callers
  namespace: notes
spec:
  selector:
    matchLabels:
      app: notes-api
  action: ALLOW
  rules:
    # notes-web may call anything
    - from:
        - source:
            principals: ["cluster.local/ns/notes/sa/notes-web"]
    # notes-reindex may only read
    - from:
        - source:
            principals: ["cluster.local/ns/notes/sa/notes-reindex"]
      to:
        - operation:
            methods: ["GET"]`;

const policyPanel = `PeerAuthentication default:  mtls STRICT

AuthorizationPolicy notes-api-callers (ALLOW):
  sa/notes-web       any method
  sa/notes-reindex   GET only
  anyone else        denied`;

const canaryYaml = `apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: notes-api-canary
  namespace: notes
spec:
  parentRefs:                 # attach to calls made to this Service
    - group: ""
      kind: Service
      name: notes-api
      port: 80
  rules:
    - backendRefs:
        - name: notes-api-v1  # Pods running 1.4.2
          port: 80
          weight: 90
        - name: notes-api-v2  # Pods running 1.5.0
          port: 80
          weight: 10
      timeouts:
        request: 2s           # whole call, retries included`;

const promQuery = `# Share of notes-web -> notes-api calls that failed, last 5 minutes,
# as counted by notes-web's proxy
sum(rate(istio_requests_total{
      reporter="source",
      source_workload="notes-web",
      destination_workload="notes-api",
      response_code=~"5.."}[5m]))
/
sum(rate(istio_requests_total{
      reporter="source",
      source_workload="notes-web",
      destination_workload="notes-api"}[5m]))`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Monday morning, and Dev has a security questionnaire from a large customer open on the screen. Question 14: “Is traffic between your services encrypted?” Question 15: “Can you show which services may call which?” Dev knows the honest answers. Inside the cluster, notes-web calls notes-api over plain HTTP, and any Pod that knows the address can call it too.\n\nThe same week brings two more requests. The notes team wants to send a tenth of notes-web’s calls to notes-api 1.5.0 before everyone gets it. And last Thursday’s slowdown still needs an explanation. When the search team’s new notes-search service got slow, notes-api’s retries piled on, and nobody could see which calls were failing.\n\nEach fix sounds small. Then Dev counts. notes-web is written in TypeScript, notes-search in Go, and the billing team’s services in Java. Encryption, retries, traffic splits and metrics would have to be built three times, kept in step and upgraded together.',
    },
    {
      kind: 'text',
      text: 'There’s another way. Put a small proxy beside every app, send every call through it, and let the proxies do these jobs. The apps keep sending plain HTTP to a name, as before. This idea has a name: a **service mesh**.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Managers with personal assistants',
      text: 'Picture an office where every manager has a personal assistant, and all mail goes through them. The manager writes a letter and hands it over. The assistant checks the other assistant’s ID card, seals the envelope, tries again if the other office was closed, and writes each delivery in a logbook. Head office prints everyone’s ID cards and sends every assistant the same rulebook. The managers never think about any of it.\n\nSome offices drop the personal assistants and share one mail desk per floor instead. Same jobs, fewer people.',
    },
    {
      kind: 'table',
      caption: 'The office and the mesh, part by part.',
      columns: ['In the office', 'In a service mesh'],
      rows: [
        ['A manager writing a letter', 'Your app, sending a plain HTTP request'],
        ['A personal assistant', 'A sidecar proxy, such as Envoy'],
        ['All the assistants together', 'The data plane'],
        ['Head office: ID cards and the rulebook', 'The control plane, such as istiod'],
        ['An ID card with your name and team', 'A workload identity: a certificate tied to the Pod’s ServiceAccount'],
        ['Both assistants checking IDs, then sealing the envelope', 'Mutual TLS'],
        ['Trying again when the office was closed', 'Retries and timeouts'],
        ['The logbook', 'Per-call metrics'],
        ['One shared mail desk per floor', 'Ambient mode: one proxy per node'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Service mesh', meaning: 'A layer of proxies that carries every call between services and adds encryption, retries, routing and metrics without changes to app code.' },
        { term: 'Sidecar proxy', meaning: 'A proxy container added to each Pod, next to the app. All of the Pod’s traffic in and out passes through it.' },
        { term: 'Data plane', meaning: 'The proxies that actually carry the traffic.' },
        { term: 'Control plane', meaning: 'The component that configures the proxies and issues their certificates. Istio’s is called istiod.' },
        { term: 'Mutual TLS (mTLS)', meaning: 'TLS in which both sides present a certificate, so the client proves who it is as well as the server.' },
        { term: 'Workload identity', meaning: 'The name a workload proves with its certificate. In Kubernetes meshes it comes from the Pod’s ServiceAccount.' },
      ],
    },
    { kind: 'heading', text: 'Four jobs every service ends up doing' },
    {
      kind: 'text',
      text: 'None of Dev’s list is about notes. It’s all about how services talk to each other:',
    },
    {
      kind: 'list',
      items: [
        '**Encryption with identity.** Every call is encrypted, and the receiver knows for sure which service sent it.',
        '**Retries and timeouts.** Give up on a slow call in time, and try again only when it’s safe.',
        '**Traffic splitting.** Send a chosen share of calls to a new version.',
        '**Per-call metrics.** Requests per second, error rate and latency for every pair of services.',
      ],
    },
    {
      kind: 'text',
      text: 'You can build all four into each app with libraries, and many companies did. But each language needs its own library, and they never behave quite the same. Changing a retry rule means releasing every service that calls notes-search. And a team that forgets the library is simply unprotected.\n\nA mesh moves these jobs out of the app’s process and into a proxy that’s configured in one place.\n\n**Every service needs the same plumbing. A mesh lays it once, outside the code.**',
    },
    { kind: 'heading', text: 'Sidecars: a proxy in every Pod' },
    {
      kind: 'text',
      text: 'In the classic design, the mesh adds a proxy container to every Pod. It’s a sidecar, like the log shipper in [Pods](lesson:pods). Istio uses **Envoy**, an open-source proxy that many gateways are built on too. Linkerd uses its own small proxy, written in Rust and built only for this job.\n\nNobody adds the proxy by hand. The mesh installs a **mutating admission webhook**: an admission step, like the ones in [Namespaces and RBAC](lesson:namespaces-and-rbac), that edits each new Pod before it’s stored. With Istio, you label a namespace, and the webhook adds the proxy to every Pod created there from then on.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Turn on sidecar injection for the notes namespace, then restart the Deployments so their Pods are created again.',
      code: injectSession,
    },
    {
      kind: 'text',
      text: 'The label changes nothing that’s already running, because the webhook acts only when a Pod is created. That’s why Dev restarts the Deployments. Each new Pod shows `2/2`: the app plus a container called `istio-proxy`.\n\nOne more piece makes it work. Before the app starts, rules in the Linux kernel’s packet filter (iptables) are set up inside the Pod’s network namespace, so every connection in or out goes to the proxy first. A small init container usually does this, and it needs extra network capabilities. The `notes` namespace enforces the restricted Pod Security level, which forbids them, so Dev installs Istio with its **CNI plugin**, which sets up the same rules from the node instead.\n\nThe namespace’s default-deny NetworkPolicy from [Network policies](lesson:network-policies) needs one new rule too. Every proxy must reach istiod on port 15012 to get its configuration and certificate. Without that rule, the new Pods never become ready.\n\nNow let’s follow one call from notes-web to notes-api, both with sidecars.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One call from notes-web to notes-api through the mesh',
        width: 800,
        height: 400,
        nodes: [aWeb, aWebProxy, aApiProxy, aApi, aIstiod],
        edges: [
          { id: 'w-wp', from: 'web', to: 'wproxy' },
          { id: 'wp-ap', from: 'wproxy', to: 'aproxy', label: 'mTLS' },
          { id: 'ap-a', from: 'aproxy', to: 'api' },
          { id: 'i-wp', from: 'istiod', to: 'wproxy', dashed: true },
          { id: 'i-ap', from: 'istiod', to: 'aproxy', dashed: true },
        ],
        groups: [
          { id: 'webpod', label: 'notes-web Pod', x: 30, y: 110, w: 345, h: 120 },
          { id: 'apipod', label: 'notes-api Pod', x: 425, y: 110, w: 350, h: 120 },
        ],
        steps: [
          {
            title: 'Two Pods, four containers',
            caption: 'Each Pod now holds its app and an Envoy sidecar. Below them sits istiod, the control plane. We’ll follow one request for note 42, from the notes-web app to the notes-api app and back.',
            focus: ['web', 'wproxy', 'aproxy', 'api', 'istiod'],
            inspect: [{ label: 'The Pods', content: podsPanel }],
          },
          {
            title: 'istiod hands out config and certificates',
            caption: 'When each proxy starts, it connects to istiod. istiod sends it the list of Services and Pod addresses and the routing and security rules, and signs a certificate naming the Pod’s ServiceAccount. Whenever something changes, istiod pushes an update.',
            focus: ['istiod', 'wproxy', 'aproxy'],
            activeEdges: ['i-wp', 'i-ap'],
            nodeState: { wproxy: { tone: 'ok', badge: 'sa/notes-web' }, aproxy: { tone: 'ok', badge: 'sa/notes-api' } },
            packets: [
              { path: ['istiod', 'wproxy'], label: 'config + cert', tone: 'data' },
              { path: ['istiod', 'aproxy'], label: 'config + cert', tone: 'data' },
            ],
            inspect: [{ label: 'notes-web proxy now knows', language: 'text', content: 'notes-api.notes.svc:80 ->\n  10.244.1.12:3000\n  10.244.2.7:3000\n\nown identity: sa/notes-web (certificate + key)\ntrusted CA:   the mesh root certificate' }],
          },
          {
            title: 'notes-web makes an ordinary call',
            caption: 'The app sends plain HTTP to `http://notes-api`, the same code as before the mesh. The iptables rules catch the outgoing connection and hand it to the proxy in the same Pod.',
            focus: ['web', 'wproxy'],
            activeEdges: ['w-wp'],
            packets: [{ path: ['web', 'wproxy'], label: 'GET /notes/42' }],
            inspect: [{ label: 'HTTP request, as the app sent it', content: 'GET /notes/42 HTTP/1.1\nHost: notes-api\nAccept: application/json' }],
          },
          {
            title: 'The proxy picks a Pod',
            caption: 'The proxy chooses one of the notes-api Pods itself, per request, instead of leaving it to kube-proxy. It also applies the route’s rules. Istio sets no HTTP timeout by default, so there’s none yet. We’ll add one later.',
            focus: ['wproxy'],
            nodeState: { wproxy: { tone: 'busy', badge: 'routing' } },
            inspect: [{ label: 'Routing decision (simplified)', language: 'text', content: 'route:    notes-api.notes.svc:80\nendpoint: 10.244.2.7:3000   (fewest active requests)\ntimeout:  none (Istio default)\nretries:  2, only if connecting fails (default)' }],
          },
          {
            title: 'The two proxies check each other’s ID',
            caption: 'The proxies run a mutual TLS handshake. Each presents its certificate, and each checks that the other’s was signed by the mesh’s certificate authority. Now both sides know exactly who is on the other end.',
            focus: ['wproxy', 'aproxy'],
            activeEdges: ['wp-ap'],
            packets: [
              { path: ['wproxy', 'aproxy'], label: 'cert: notes-web', tone: 'data' },
              { path: ['aproxy', 'wproxy'], label: 'cert: notes-api', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Identities in the handshake', language: 'text', content: identityPanel }],
          },
          {
            title: 'The request crosses the network, encrypted',
            caption: 'The request travels between nodes inside the TLS connection. Anyone capturing packets on the node network sees only encrypted bytes.',
            focus: ['wproxy', 'aproxy'],
            activeEdges: ['wp-ap'],
            packets: [{ path: ['wproxy', 'aproxy'], label: 'encrypted GET' }],
          },
          {
            title: 'The receiving proxy checks the caller',
            caption: 'The notes-api proxy reads the caller’s identity from the certificate, not from an IP address. An authorization policy allows `sa/notes-web` to call notes-api, so the request goes on.',
            focus: ['aproxy'],
            nodeState: { aproxy: { tone: 'ok', badge: 'allowed' } },
            inspect: [{ label: 'Policy check', language: 'text', content: 'source principal: cluster.local/ns/notes/sa/notes-web\ndestination:      notes-api\nmethod / path:    GET /notes/42\n\nAuthorizationPolicy notes-api-callers -> ALLOW' }],
          },
          {
            title: 'Handed to the app over localhost',
            caption: 'The proxy forwards the request as plain HTTP to port 3000 inside the same Pod. The notes-api app sees an ordinary request and has no idea TLS was involved.',
            focus: ['aproxy', 'api'],
            activeEdges: ['ap-a'],
            packets: [{ path: ['aproxy', 'api'], label: 'GET /notes/42' }],
          },
          {
            title: 'notes-api answers',
            caption: 'The app loads note 42 and replies `200 OK`. Its own proxy notes the status and how long the app took.',
            focus: ['api', 'aproxy'],
            activeEdges: ['ap-a'],
            nodeState: { api: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['api', 'aproxy'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "id": 42, "title": "Groceries", "updatedAt": "2026-12-01" }' }],
          },
          {
            title: 'The reply goes back, and both proxies count it',
            caption: 'The answer returns through the same encrypted connection to notes-web. Both proxies add the call to their metrics: who called whom, the status, the latency and whether mTLS was used. Neither app wrote a line of code for any of it.',
            focus: ['web', 'wproxy', 'aproxy', 'api'],
            activeEdges: ['ap-a', 'wp-ap', 'w-wp'],
            nodeState: { web: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['aproxy', 'wproxy', 'web'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'One of the counters it updated', language: 'text', content: metricPanel }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice where the work happened. Encryption, the choice of Pod, the identity check and the metrics all lived in the two proxies. The apps only sent and answered one plain request.\n\n**The app talks to a name. The proxies take care of the trip.**',
    },
    { kind: 'heading', text: 'The control plane: head office' },
    {
      kind: 'text',
      text: 'Hundreds of proxies need the same rulebook, kept up to date. That’s the control plane’s job. Istio packs it into one program, **istiod**, which does three things. It watches the Kubernetes API for Services and EndpointSlices, so it always knows where each Pod is. It turns your routing and security objects into Envoy configuration and pushes it to every proxy. And it acts as a certificate authority, signing a certificate for each proxy.\n\nLinkerd splits the same work into separate parts: a **destination** service that tells proxies where to send traffic and which policies apply, an **identity** service that issues certificates, and a **proxy injector**, the admission webhook that adds the sidecars.',
    },
    {
      kind: 'text',
      text: 'The control plane is never in the path of a request. Calls flow from proxy to proxy, as in the diagram above. So if istiod has a bad few minutes, the proxies keep using the configuration and certificates they already hold, and traffic keeps flowing. What stops is change: new Pods can’t get a certificate, and new rules don’t arrive. That’s why teams run more than one replica of the control plane, like any other important Deployment.\n\n**The proxies do the work. The control plane tells them how.**',
    },
    { kind: 'heading', text: 'Mutual TLS and workload identity' },
    {
      kind: 'text',
      text: 'When your browser opens `https://notes.example.com`, only the server shows a certificate. You check it, but the server learns nothing about you from TLS. That’s fine on the public web, where users log in with passwords. Between services it leaves a gap: notes-api can’t tell whether the caller is notes-web or some other Pod that found its address.\n\n**Mutual TLS** closes the gap. Both sides present a certificate, both sides check the other’s, and then the connection is encrypted as usual. Each proxy now knows exactly who sent every request.',
    },
    {
      kind: 'text',
      text: 'What name goes on the certificate? Not an IP address, because Pod IPs change every time a Pod is replaced. The mesh uses the Pod’s **ServiceAccount**, the identity for programs you met in [Namespaces and RBAC](lesson:namespaces-and-rbac). Istio writes it as a **SPIFFE ID**, a standard format for workload names: `spiffe://cluster.local/ns/notes/sa/notes-web` means the ServiceAccount `notes-web` in namespace `notes`.\n\nThe certificates are short-lived and replaced automatically. Linkerd’s, for example, expire after 24 hours and are rotated before then. A stolen certificate is useful for a day at most, and nobody ever has to renew one by hand.',
    },
    {
      kind: 'text',
      text: 'Istio starts gently. Its default mode, `PERMISSIVE`, accepts both mutual TLS and plain text, so services without a sidecar can still call meshed ones while you roll the mesh out. Once every caller has a sidecar, you switch to `STRICT`. Then you write down who may call whom.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'mesh-security.yaml: STRICT mTLS for the notes namespace, and the two identities allowed to call notes-api.',
      code: securityYaml,
    },
    {
      kind: 'text',
      text: 'The `PeerAuthentication` named `default` applies to every workload in `notes`: from now on, a connection without a valid mesh certificate is refused. The `AuthorizationPolicy` selects the notes-api Pods. It allows two **principals**, which is Istio’s word for the identity proven by the certificate. notes-web may call anything. The reindex Job may only send `GET` requests. Once an `ALLOW` policy selects a workload, every request it doesn’t match is denied.\n\nThe NetworkPolicies still apply underneath. Dev has already added a rule that lets the reindex Job reach notes-api on port 3000, so its calls get as far as the proxy.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'STRICT mTLS and an authorization policy at work',
        width: 800,
        height: 400,
        nodes: [bDebug, bReindex, bReindexProxy, bApiProxy, bApi],
        edges: [
          { id: 'd-ap', from: 'debug', to: 'aproxy' },
          { id: 'r-rp', from: 'rapp', to: 'rproxy' },
          { id: 'rp-ap', from: 'rproxy', to: 'aproxy', label: 'mTLS' },
          { id: 'ap-a', from: 'aproxy', to: 'api' },
        ],
        groups: [
          { id: 'jobpod', label: 'notes-reindex Pod', x: 25, y: 230, w: 355, h: 120 },
          { id: 'apipod', label: 'notes-api Pod', x: 415, y: 130, w: 350, h: 120 },
        ],
        steps: [
          {
            title: 'The rules are in place',
            caption: 'The notes namespace now runs STRICT mutual TLS, and notes-api has an authorization policy. Three requests will arrive at its proxy: one in plain text, one read and one delete.',
            focus: ['aproxy'],
            nodeState: { aproxy: { badge: 'STRICT' } },
            inspect: [{ label: 'Rules for notes-api', language: 'text', content: policyPanel }],
          },
          {
            title: 'A Pod without a sidecar calls in plain text',
            caption: 'Rohan runs `curl` from a debug Pod with no sidecar. It carries the label `app: notes-web`, so the NetworkPolicy lets the connection through. It sends plain HTTP.',
            focus: ['debug', 'aproxy'],
            activeEdges: ['d-ap'],
            packets: [{ path: ['debug', 'aproxy'], label: 'GET /notes/42' }],
            inspect: [{ label: 'Inside the debug Pod', content: '$ curl -s http://notes-api/notes/42' }],
          },
          {
            title: 'Refused before any HTTP is read',
            caption: 'The proxy expects a TLS handshake with a mesh certificate. Plain text isn’t one, so it closes the connection. The request never reaches the app, and the debug Pod sees a reset connection rather than an HTTP error.',
            focus: ['debug', 'aproxy'],
            activeEdges: ['d-ap'],
            nodeState: { aproxy: { tone: 'error', badge: 'not mTLS' }, debug: { tone: 'error', badge: 'reset' } },
            packets: [{ path: ['aproxy', 'debug'], label: 'connection reset', tone: 'error' }],
            inspect: [{ label: 'curl output', content: 'curl: (56) Recv failure: Connection reset by peer' }],
          },
          {
            title: 'The reindex Job asks for recent notes',
            caption: 'At 3 a.m. the nightly reindex Job starts. Its code sends a plain `GET` to notes-api, and its own sidecar picks the request up.',
            focus: ['rapp', 'rproxy'],
            activeEdges: ['r-rp'],
            packets: [{ path: ['rapp', 'rproxy'], label: 'GET /notes' }],
            inspect: [{ label: 'HTTP request', content: 'GET /notes?updatedSince=2026-12-02T03:00:00Z HTTP/1.1\nHost: notes-api' }],
          },
          {
            title: 'It arrives over mutual TLS',
            caption: 'The reindex proxy opens a mutual TLS connection and presents its certificate for `sa/notes-reindex`. The handshake succeeds, because the certificate is signed by the mesh’s authority.',
            focus: ['rproxy', 'aproxy'],
            activeEdges: ['rp-ap'],
            nodeState: { aproxy: { tone: 'ok', badge: 'mTLS OK' } },
            packets: [{ path: ['rproxy', 'aproxy'], label: 'GET /notes' }],
          },
          {
            title: 'A read from notes-reindex is allowed',
            caption: 'The caller is `sa/notes-reindex` and the method is `GET`. The second rule matches, so the proxy passes the request to the app.',
            focus: ['aproxy', 'api'],
            activeEdges: ['ap-a'],
            nodeState: { aproxy: { tone: 'ok', badge: 'allowed' } },
            packets: [{ path: ['aproxy', 'api'], label: 'GET /notes' }],
            inspect: [{ label: 'Policy check', language: 'text', content: 'principal: cluster.local/ns/notes/sa/notes-reindex\nmethod:    GET\nrule 2 matches -> ALLOW' }],
          },
          {
            title: 'The notes come back',
            caption: 'notes-api answers `200 OK` with the notes changed since yesterday, and the reply travels back to the Job through both proxies.',
            focus: ['api', 'aproxy', 'rproxy', 'rapp'],
            activeEdges: ['ap-a', 'rp-ap', 'r-rp'],
            nodeState: { rapp: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['api', 'aproxy', 'rproxy', 'rapp'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'A bug sends a delete',
            caption: 'A bug in a new version of the Job sends `DELETE /notes/42`. The request leaves through the same proxy, with the same valid certificate.',
            focus: ['rapp', 'rproxy', 'aproxy'],
            activeEdges: ['r-rp', 'rp-ap'],
            packets: [{ path: ['rapp', 'rproxy', 'aproxy'], label: 'DELETE /notes/42' }],
          },
          {
            title: 'Right identity, wrong action: 403',
            caption: 'The identity is fine, but no rule lets `sa/notes-reindex` use `DELETE`. The proxy answers `403` itself, and the app never sees the request. Note 42 is safe.',
            focus: ['aproxy', 'rproxy', 'rapp'],
            activeEdges: ['rp-ap', 'r-rp'],
            nodeState: { aproxy: { tone: 'error', badge: 'denied' }, rapp: { tone: 'error', badge: '403' } },
            packets: [{ path: ['aproxy', 'rproxy', 'rapp'], label: '403 Forbidden', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 403 Forbidden\ncontent-type: text/plain\n\nRBAC: access denied' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Don’t let the body text confuse you. "RBAC" here is Istio’s own authorization engine, not Kubernetes RBAC: one guards calls between services, the other guards the Kubernetes API.\n\nCompare this with [Network policies](lesson:network-policies). A NetworkPolicy allows traffic by Pod labels, IP ranges and ports, and it can’t look at HTTP methods. A mesh policy works on a proven identity and can match methods and paths. Many teams use both: the NetworkPolicy as a fence at the network layer, and the mesh policy for who may do what.\n\n**A NetworkPolicy checks the address on the envelope. Mutual TLS checks the ID of the sender.**',
    },
    {
      kind: 'think',
      question: 'Rohan’s debug Pod got a reset connection. He removes the opt-out label and starts it again, so now it gets a sidecar. It still carries `app: notes-web` and runs as the ServiceAccount `default`. Can it read note 42?',
      answer: 'No. The mutual TLS handshake now succeeds, because the new proxy has a valid mesh certificate. But the certificate says `cluster.local/ns/notes/sa/default`, and the policy allows only `notes-web` and `notes-reindex`. So the proxy answers `403 RBAC: access denied`. Anyone can copy a label. Nobody can copy another workload’s certificate.',
    },
    { kind: 'heading', text: 'Traffic splitting for canaries' },
    {
      kind: 'text',
      text: 'Back to the notes team’s request: send a tenth of notes-web’s calls to notes-api 1.5.0. In [Ingress and Gateway API](lesson:ingress-and-gateway-api) you saw an HTTPRoute split traffic by weight at the cluster’s front door. That split only covers requests coming from outside. notes-web’s calls to notes-api never pass the front door, so they need the split inside the cluster.\n\nA mesh can do it, because every caller’s proxy chooses the destination for each request. Istio and Linkerd both accept the Gateway API’s HTTPRoute for this. Instead of a Gateway, the route’s parent is the notes-api Service itself.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'A canary inside the mesh: 90% of calls to notes-api go to version 1.4.2, 10% to 1.5.0. `notes-api-v1` and `notes-api-v2` are two Services, each selecting one version’s Pods.',
      code: canaryYaml,
    },
    {
      kind: 'text',
      text: '`parentRefs` names a Service, so the rule applies wherever a meshed client calls `notes-api` on port 80. The proxy in each notes-web Pod sends about 90 of every 100 requests to the v1 Pods and about 10 to the v2 Pods. To go further, Dev changes the weights to 50/50, then 0/100, with no restart. `timeouts.request` caps the whole call at 2 seconds, retries included.\n\nChanging weights by hand works. Tools such as Argo Rollouts and Flagger, from [GitOps and Continuous Delivery](lesson:gitops-and-delivery), change them for you and roll back when the error rate rises. They read the error rate from the mesh’s own metrics.',
    },
    {
      kind: 'think',
      question: 'With a 90/10 split, Priya refreshes her notes page five times. Could some of her requests be answered by 1.4.2 and others by 1.5.0?',
      answer: 'Yes. The weight is applied per request, not per user, so the same person can bounce between versions. For a change that’s invisible to users, that’s fine. If 1.5.0 changes what users see, the jumping looks broken. Then route by something stable instead, for example an HTTPRoute rule that sends requests with a header such as `x-canary: true` (set for staff, or for a fixed set of users) to v2.',
    },
    {
      kind: 'text',
      text: '**A weight in the proxy is a dial: turn it slowly, and turn it back the moment the errors rise.**',
    },
    { kind: 'heading', text: 'Retries and timeouts: in the mesh or in the app?' },
    {
      kind: 'text',
      text: 'Now last Thursday. notes-search had a slow release and started answering many requests with `503 Service Unavailable`. notes-api’s HTTP client already made up to 3 attempts per call. And a month earlier, the search team had added a route in the mesh that retries any 5xx answer from notes-search twice, to smooth over short blips. They used Istio’s own routing object, the **VirtualService**. Two layers were retrying, and neither team knew about the other.\n\nIstio has a quieter default as well. With no retry settings at all, a proxy retries twice when it can’t connect to the destination Pod. It doesn’t retry a 503 that the app sends back, so on Thursday the search team’s route did the damage.\n\n[Timeouts, Retries and Backoff](lesson:system-design/timeouts-retries-and-backoff) explains why that’s dangerous. Here’s what it looked like on the wire for one search.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Retries in the app and in the mesh multiply',
        width: 800,
        height: 300,
        nodes: [cApi, cApiProxy, cSearchProxy, cSearch],
        edges: [
          { id: 'c-cp', from: 'capp', to: 'cproxy' },
          { id: 'cp-sp', from: 'cproxy', to: 'sproxy', label: 'mTLS' },
          { id: 'sp-s', from: 'sproxy', to: 'search' },
        ],
        groups: [
          { id: 'capod', label: 'notes-api Pod', x: 25, y: 110, w: 350, h: 120 },
          { id: 'cspod', label: 'notes-search Pod', x: 430, y: 110, w: 350, h: 120 },
        ],
        steps: [
          {
            title: 'An overloaded service, two layers of retries',
            caption: 'notes-search is struggling and returns 503 for most requests. notes-api’s client makes up to 3 attempts. The search team’s route tells notes-api’s sidecar to retry each 5xx twice. Watch how many calls one search becomes.',
            focus: ['capp', 'cproxy', 'sproxy', 'search'],
            nodeState: { search: { tone: 'warn', badge: 'overloaded' }, capp: { badge: '3 attempts' }, cproxy: { badge: '2 retries on 5xx' } },
            inspect: [{ label: 'Retry settings', language: 'text', content: 'notes-api HTTP client:   3 attempts in total\nsearch team’s route:     retries: { attempts: 2,\n                                   retryOn: 5xx }\n                         = 3 tries per attempt\nnobody set:              a timeout for the call' }],
          },
          {
            title: 'Attempt 1 leaves the app',
            caption: 'Ravi searches for "invoice". notes-api sends its first attempt to notes-search, and its sidecar picks it up.',
            focus: ['capp', 'cproxy'],
            activeEdges: ['c-cp'],
            packets: [{ path: ['capp', 'cproxy'], label: 'attempt 1' }],
            inspect: [{ label: 'HTTP request', content: 'GET /search?q=invoice&owner=ravi HTTP/1.1\nHost: notes-search' }],
          },
          {
            title: 'Try 1: 503',
            caption: 'The proxy sends the request on. notes-search can’t keep up and answers `503`.',
            focus: ['cproxy', 'sproxy', 'search'],
            activeEdges: ['cp-sp', 'sp-s'],
            nodeState: { search: { tone: 'error', badge: 'calls: 1' } },
            packets: [
              { path: ['cproxy', 'sproxy', 'search'], label: 'try 1' },
              { path: ['search', 'sproxy', 'cproxy'], label: '503', tone: 'error', delay: 2 },
            ],
          },
          {
            title: 'The proxy retries: try 2',
            caption: 'The route says to retry any 5xx, and 503 is one, so the proxy tries again after a short wait. Another 503.',
            focus: ['cproxy', 'sproxy', 'search'],
            activeEdges: ['cp-sp', 'sp-s'],
            nodeState: { search: { tone: 'error', badge: 'calls: 2' } },
            packets: [
              { path: ['cproxy', 'sproxy', 'search'], label: 'try 2' },
              { path: ['search', 'sproxy', 'cproxy'], label: '503', tone: 'error', delay: 2 },
            ],
          },
          {
            title: 'Try 3, then the proxy gives up',
            caption: 'The third try fails too. The proxy has used its 2 retries, so it returns the `503` to the app.',
            focus: ['capp', 'cproxy', 'sproxy', 'search'],
            activeEdges: ['c-cp', 'cp-sp', 'sp-s'],
            nodeState: { search: { tone: 'error', badge: 'calls: 3' }, capp: { tone: 'warn', badge: '503' } },
            packets: [
              { path: ['cproxy', 'sproxy', 'search'], label: 'try 3' },
              { path: ['search', 'sproxy', 'cproxy', 'capp'], label: '503', tone: 'error', delay: 2 },
            ],
          },
          {
            title: 'The app retries: three more tries',
            caption: 'notes-api’s client sees a 503 and makes attempt 2. Its sidecar knows nothing about the app’s retries, so it runs its own three tries again. All fail.',
            focus: ['capp', 'cproxy', 'sproxy', 'search'],
            activeEdges: ['c-cp', 'cp-sp', 'sp-s'],
            nodeState: { search: { tone: 'error', badge: 'calls: 6' }, capp: { tone: 'warn', badge: '503' } },
            packets: [
              { path: ['capp', 'cproxy', 'sproxy', 'search'], label: 'tries 4 to 6' },
              { path: ['search', 'sproxy', 'cproxy', 'capp'], label: '503', tone: 'error', delay: 3 },
            ],
          },
          {
            title: 'Attempt 3: three more, and an error for Ravi',
            caption: 'The last attempt runs the same way. After nine calls to notes-search, notes-api gives up and Ravi sees an error. With no timeout set, he also waited for every one of those calls.',
            focus: ['capp', 'cproxy', 'sproxy', 'search'],
            activeEdges: ['c-cp', 'cp-sp', 'sp-s'],
            nodeState: { search: { tone: 'error', badge: 'calls: 9' }, capp: { tone: 'error', badge: 'gave up' } },
            packets: [
              { path: ['capp', 'cproxy', 'sproxy', 'search'], label: 'tries 7 to 9' },
              { path: ['search', 'sproxy', 'cproxy', 'capp'], label: '503', tone: 'error', delay: 3 },
            ],
          },
          {
            title: 'Now multiply by everyone',
            caption: 'Every search does the same. A service that was failing under its normal load now receives up to nine times that load, so it can’t recover. This is a retry storm.',
            focus: ['search'],
            nodeState: { search: { tone: 'error', badge: 'up to 9x load' } },
            inspect: [{ label: 'Estimate (example numbers)', language: 'text', content: 'normal load:        200 searches per second\nworst case:   200 x 3 attempts x 3 tries\n            = 1,800 calls per second\nto a service that failed at 200' }],
          },
          {
            title: 'The fix: retry in one layer, inside a deadline',
            caption: 'Dev and the search team keep retries in one place: the route in the caller’s sidecar, for `GET` only, inside a 2-second timeout for the whole call. The app makes a single attempt and shows a friendly message if it fails.',
            focus: ['capp', 'cproxy'],
            nodeState: { capp: { tone: 'ok', badge: '1 attempt' }, cproxy: { tone: 'ok', badge: '2 retries, 2s' } },
            inspect: [
              { label: 'Before and after', language: 'text', content: '              before          after\napp           3 attempts      1 attempt\nsidecar       2 retries       2 retries, GET only\ntimeout       none            2s for the whole call\nworst case    9 calls         3 calls, at most 2s' },
              { label: 'The new route (trimmed)', language: 'yaml', content: 'kind: VirtualService\nmetadata: { name: notes-search, namespace: notes }\nspec:\n  hosts: [notes-search]\n  http:\n  - match: [{ method: { exact: GET } }]\n    timeout: 2s\n    retries: { attempts: 2, retryOn: 5xx }\n    route: [{ destination: { host: notes-search } }]\n  - route: [{ destination: { host: notes-search } }]' },
            ],
          },
          {
            title: 'One search, at most three calls',
            caption: 'The next failing search costs notes-search at most three calls, and Ravi gets an answer within 2 seconds, even if that answer is "Search is busy, try again in a minute". With less pressure, notes-search can recover.',
            focus: ['capp', 'cproxy', 'sproxy', 'search'],
            activeEdges: ['c-cp', 'cp-sp', 'sp-s'],
            nodeState: { search: { tone: 'warn', badge: 'calls: 3' }, capp: { tone: 'ok', badge: 'answered in 2s' } },
            packets: [
              { path: ['capp', 'cproxy', 'sproxy', 'search'], label: 'tries 1 to 3' },
              { path: ['search', 'sproxy', 'cproxy', 'capp'], label: '503 within 2s', tone: 'error', delay: 3 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Which layer should own retries, then? Each one knows different things.',
    },
    {
      kind: 'table',
      columns: ['', 'Retries in the mesh', 'Retries in the app'],
      rows: [
        ['Setup', 'One configuration, the same for every language', 'A library per language, settings in every service'],
        ['What it knows', 'Connection failures, status codes, timing', 'Whether a request is safe to repeat, and what fallback to show'],
        ['Changing it', 'Edit a route; no release needed', 'A new release of the service'],
        ['Main risk', 'Retries you didn’t know were on, added by another team or by a default', 'Every team picks different numbers'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**Retry in one layer only.** Often that’s the sidecar of the service closest to the failing dependency. Turn the other layers’ retries off.',
        '**Retry only requests that are safe to repeat.** A `GET` is. A `POST /notes` isn’t, unless it carries an idempotency key. The proxy can’t tell the difference. Your app can.',
        '**Put a deadline on the whole call.** A route timeout that includes retries keeps a slow dependency from holding the caller forever.',
        '**Know your mesh’s defaults.** Istio retries twice when a connection can’t be made, even with no settings. Linkerd treats retries as opt-in, set with annotations on a route or Service.',
      ],
    },
    {
      kind: 'text',
      text: '**One layer retries, and every layer has a deadline.**',
    },
    { kind: 'heading', text: 'Observability: every call is counted' },
    {
      kind: 'text',
      text: 'Remember the second half of Thursday’s problem: nobody could see which calls were failing. With a mesh, every proxy counts every request it handles, labeled with the source workload, the destination, the status code and the latency. Istio exposes these as Prometheus metrics, such as `istio_requests_total` and `istio_request_duration_milliseconds`. That gives you an error rate and latency for every pair of services, for every language, with no code changes.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'A Prometheus query: the share of notes-web’s calls to notes-api that failed in the last five minutes.',
      code: promQuery,
    },
    {
      kind: 'text',
      text: 'Read it as a fraction. Both proxies on a call count it, so `reporter="source"` keeps only the caller’s count. The top half counts calls from notes-web to notes-api that returned a 5xx status, per second, over the last five minutes. The bottom half counts all of them. A result of `0.02` means 2% of calls are failing. This is the number Flagger or Argo Rollouts watches during a canary.\n\nTraces need a little help from the app. The proxies can start and report a trace span for each hop. But a proxy can’t know that the call notes-api makes to notes-search belongs to the request it just received from notes-web. The app must copy the trace headers from the incoming request onto its outgoing calls. An OpenTelemetry library does that for you.',
    },
    { kind: 'heading', text: 'Sidecar or sidecarless' },
    {
      kind: 'text',
      text: 'Sidecars have costs of their own. There’s one proxy per Pod, each with its own CPU and memory. And because the proxy is added when a Pod is created, every app Pod must restart to get the mesh or to upgrade its proxy.\n\nIstio’s **ambient mode**, generally available since Istio 1.24 in November 2024, drops the sidecar. Like the shared mail desk per floor, a proxy called **ztunnel** runs once per node, as a DaemonSet. It’s written in Rust and handles only layer 4: TCP connections, mutual TLS and identity-based policy. For layer 7 features, such as HTTP routing, retries and policies on methods, you add a **waypoint proxy**: an Envoy Deployment, usually one per namespace. You enroll a namespace with the label `istio.io/dataplane-mode=ambient`, and Pods in sidecar mode and ambient mode can share one mesh. Linkerd sticks with sidecars and keeps them small instead.',
    },
    {
      kind: 'table',
      columns: ['', 'Sidecar mode', 'Ambient mode (Istio)'],
      rows: [
        ['Where the proxy runs', 'In every Pod', 'ztunnel on every node, plus optional waypoints'],
        ['Mutual TLS', 'Yes', 'Yes, from ztunnel'],
        ['HTTP features', 'Yes, in every sidecar', 'Only where a waypoint is deployed'],
        ['Joining or upgrading', 'Restart the app Pods', 'Label the namespace; no sidecar to inject'],
        ['When a proxy fails', 'One Pod is affected', 'Every meshed Pod on that node is affected'],
      ],
    },
    { kind: 'heading', text: 'What a mesh costs' },
    {
      kind: 'text',
      text: 'None of this is free. Before adding a mesh, count three kinds of cost.\n\n**Latency.** In sidecar mode, every call passes through two extra proxies, one on each side. A page that triggers a chain of four service calls passes through eight. Each proxy adds a little time, and the p99 latency is where you’ll notice it. Measure before and after.\n\n**CPU and memory.** Istio’s own benchmark for version 1.24 measured a sidecar at about 0.20 vCPU and 60 MB of memory per 1,000 requests per second, and a ztunnel at about 0.06 vCPU and 12 MB. Requests add up too. By default, Istio gives each sidecar a request of 100m CPU and 128Mi. A cluster with 60 meshed Pods then reserves 60 × 100m = 6 CPUs and 60 × 128Mi = 7.5Gi just for proxies, and as [Cost and Capacity Planning](lesson:cost-and-capacity) shows, reserved capacity is what you pay for.\n\n**Complexity.** A mesh is a distributed system of its own. It brings new custom resources, a control plane to upgrade, certificates to understand, and a new place where requests can fail. When a call breaks, you now ask: the app, the proxy, or the policy?',
    },
    {
      kind: 'think',
      question: 'A small company runs three services, all in Go, owned by one team. Their only security requirement is encryption between nodes. Do they need a service mesh?',
      answer: 'Probably not yet. With one language, a shared library can handle retries, timeouts and metrics consistently. For encryption alone there are lighter options: some CNI plugins, Cilium for example, can encrypt traffic between nodes with WireGuard or IPsec, with no proxies at all. A mesh starts paying off with many services, several languages or teams, a need for identity-based policy, or canaries between internal services. If they want only mTLS later, an ambient mesh with no waypoints is the light way in.',
    },
    {
      kind: 'text',
      text: '**A mesh solves the same problems for every service, and you pay for it on every call.**',
    },
  ],
  takeaways: [
    'A **service mesh** moves encryption, retries and timeouts, traffic splitting and per-call metrics out of every app and into proxies configured in one place.',
    'The **data plane** is the proxies: Envoy sidecars in Istio, Linkerd’s Rust proxy, or per-node ztunnels plus waypoints in Istio’s ambient mode. The **control plane** (istiod in Istio) configures them and issues their certificates, but never carries requests.',
    '**Mutual TLS** makes both sides prove who they are. The identity comes from the Pod’s ServiceAccount, certificates are short-lived and rotated automatically, and authorization policies can allow calls by identity, method and path.',
    'A mesh can split calls between versions by weight for canaries inside the cluster, using an HTTPRoute attached to a Service.',
    'Retry in **one layer only**, only for requests that are safe to repeat, inside a timeout for the whole call. Retries in the app and in the mesh multiply, and Istio already retries failed connections twice by default.',
    'A mesh costs latency on every hop, CPU and memory for every proxy, and operational complexity. Adopt it when the problems it solves are real for you.',
  ],
  explainIt:
    'A service mesh puts a proxy in the path of every call between services, either a sidecar in each Pod or, in Istio’s ambient mode, a proxy per node. The apps keep sending plain HTTP to a Service name. The proxies add mutual TLS, so both sides prove their identity with short-lived certificates tied to their ServiceAccount, and authorization policies decide which identities may call which methods. A control plane, istiod in Istio, pushes configuration and signs the certificates, but requests never pass through it.\n\nBecause each caller’s proxy picks the destination, the mesh can split traffic by weight for canaries and record request rates, errors and latency for every pair of services. I would keep retries in one layer, only for idempotent requests, inside a timeout for the whole call, because retries stacked in the app and the mesh multiply into retry storms, and Istio already retries failed connections twice by default. And I would weigh the cost: extra latency per hop, CPU and memory for every proxy, and one more system to run.',
  references: [
    {
      title: 'Architecture',
      url: 'https://istio.io/latest/docs/ops/deployment/architecture/',
      source: 'Istio documentation',
      note: 'The data plane and control plane, Envoy’s role and what istiod does. A short, clear starting point.',
    },
    {
      title: 'Overview',
      url: 'https://istio.io/latest/docs/ambient/overview/',
      source: 'Istio documentation',
      note: 'Istio’s introduction to ambient mode: how ztunnel and waypoint proxies split the work when there are no sidecars.',
    },
    {
      title: 'Traffic Management',
      url: 'https://istio.io/latest/docs/concepts/traffic-management/',
      source: 'Istio documentation',
      note: 'Routing with VirtualServices, weighted splits, timeouts, retries (including the default of two) and circuit breaking.',
    },
    {
      title: 'Performance and Scalability',
      url: 'https://istio.io/latest/docs/ops/deployment/performance-and-scalability/',
      source: 'Istio documentation',
      note: 'Measured CPU, memory and latency costs of sidecars, ztunnel and waypoints. Useful before you size a cluster.',
    },
    {
      title: 'Automatic mTLS',
      url: 'https://linkerd.io/2-edge/features/automatic-mtls/',
      source: 'Linkerd documentation',
      note: 'How Linkerd turns on mutual TLS by default, ties certificates to ServiceAccounts and rotates them every 24 hours.',
    },
    {
      title: 'Retries and Timeouts',
      url: 'https://linkerd.io/2-edge/features/retries-and-timeouts/',
      source: 'Linkerd documentation',
      note: 'Opt-in retries and timeouts set with annotations, and a clear warning about retrying requests that aren’t idempotent.',
    },
  ],
});
