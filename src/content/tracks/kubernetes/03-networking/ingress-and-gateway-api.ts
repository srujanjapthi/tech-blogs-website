import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram A: an HTTPS request through an Ingress controller ---------- */

const aBrowser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'a notes user',
  kind: 'browser',
  x: 100,
  y: 230,
  w: 150,
  info: 'A user opening `https://notes.example.com/notes`. The browser knows only the public host name.',
};

const aDns: DiagramNode = {
  id: 'dns',
  label: 'Public DNS',
  sublabel: 'example.com zone',
  kind: 'dns',
  x: 100,
  y: 80,
  w: 160,
  info: 'Public DNS for `example.com`. Dev pointed `notes.example.com` at the load balancer’s address once, by hand or with a tool such as ExternalDNS.',
};

const aLb: DiagramNode = {
  id: 'lb',
  label: 'Cloud LB',
  sublabel: '203.0.113.20:443',
  kind: 'loadbalancer',
  x: 290,
  y: 230,
  w: 150,
  info: 'The cloud load balancer for the Ingress controller’s own `LoadBalancer` Service. It passes TCP connections through to the controller Pods without decrypting them.',
};

const aApiServer: DiagramNode = {
  id: 'apiserver',
  label: 'API server',
  sublabel: 'kube-apiserver',
  kind: 'server',
  x: 500,
  y: 80,
  w: 190,
  info: 'The kube-apiserver. The controller watches it for Ingress objects of its class, the TLS Secrets they name, and the Services and EndpointSlices they route to.',
};

const aCtrl: DiagramNode = {
  id: 'ctrl',
  label: 'Ingress controller',
  sublabel: 'reverse proxy Pod',
  kind: 'gateway',
  x: 500,
  y: 230,
  w: 190,
  info: 'The **Ingress controller**: a reverse proxy running in Pods, plus a control loop that turns Ingress objects into proxy configuration. It’s the guard at the main gate. Kubernetes doesn’t ship one; you install it.',
};

const aApi: DiagramNode = {
  id: 'apipod',
  label: 'notes-api Pod',
  sublabel: '10.244.2.7:3000',
  kind: 'container',
  x: 705,
  y: 130,
  w: 150,
  info: 'One of the ready `notes-api` Pods behind the `notes-api` Service.',
};

const aWeb: DiagramNode = {
  id: 'webpod',
  label: 'notes-web Pod',
  sublabel: '10.244.1.21:8080',
  kind: 'container',
  x: 705,
  y: 330,
  w: 150,
  info: 'A `notes-web` Pod behind the `notes-web` Service. It serves the web pages for every path that isn’t `/notes`.',
};

/* ---------- Diagram B: the Gateway API, set up by two roles ---------- */

const bDev: DiagramNode = {
  id: 'dev',
  label: 'Dev',
  sublabel: 'platform engineer',
  kind: 'user',
  x: 100,
  y: 80,
  w: 170,
  info: 'Dev runs the cluster for Acme. In Gateway API terms this is the **cluster operator** role, like the society committee: they own the shared entry point, its address, its certificates and who may use it.',
};

const bTeam: DiagramNode = {
  id: 'team',
  label: 'Notes team',
  sublabel: 'app developers',
  kind: 'user',
  x: 100,
  y: 220,
  w: 170,
  info: 'The developers of the notes app: the **application developer** role. Like one tower’s association, they own only the rules for their own app, in their own namespace.',
};

const bClient: DiagramNode = {
  id: 'client',
  label: 'Browser',
  sublabel: 'a notes user',
  kind: 'browser',
  x: 100,
  y: 360,
  w: 170,
  info: 'A user calling `https://notes.example.com/notes`.',
};

const bGateway: DiagramNode = {
  id: 'gateway',
  label: 'Gateway',
  sublabel: 'infra/public',
  kind: 'file',
  x: 360,
  y: 80,
  w: 150,
  info: 'A **Gateway** object: one entry point with listeners (port, protocol, host name, certificate). It lives in the `infra` namespace, which Dev’s team owns.',
};

const bRoute: DiagramNode = {
  id: 'route',
  label: 'HTTPRoute',
  sublabel: 'notes/notes',
  kind: 'file',
  x: 360,
  y: 220,
  w: 150,
  info: 'An **HTTPRoute** object: rules that match requests by host, path or headers and send them to Services. It lives in the `notes` namespace, next to the app.',
};

const bCtrl: DiagramNode = {
  id: 'controller',
  label: 'Gateway controller',
  sublabel: 'implements the class',
  kind: 'service',
  x: 630,
  y: 80,
  w: 200,
  info: 'The controller of a Gateway API implementation. It watches Gateways of its GatewayClass and the Routes attached to them, sets up the proxy and reports status back on each object.',
};

const bProxy: DiagramNode = {
  id: 'proxy',
  label: 'Gateway proxy',
  sublabel: '203.0.113.30:443',
  kind: 'gateway',
  x: 400,
  y: 360,
  w: 170,
  hidden: true,
  info: 'The data plane the controller created for the Gateway: proxy Pods behind a cloud load balancer, or a managed cloud load balancer, depending on the implementation.',
};

const bPods: DiagramNode = {
  id: 'pods',
  label: 'notes-api Pods',
  sublabel: 'Service notes-api',
  kind: 'container',
  x: 670,
  y: 360,
  w: 180,
  info: 'The ready Pods behind the `notes-api` Service. The proxy usually sends requests straight to their IPs, which it reads from the Service’s EndpointSlices.',
};

const ingressYaml = `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: notes
  namespace: notes
spec:
  ingressClassName: external     # the IngressClass of your controller
  tls:
  - hosts:
    - notes.example.com
    secretName: notes-example-com-tls
  rules:
  - host: notes.example.com
    http:
      paths:
      - path: /notes
        pathType: Prefix
        backend:
          service:
            name: notes-api
            port:
              number: 80
      - path: /
        pathType: Prefix
        backend:
          service:
            name: notes-web
            port:
              number: 80`;

const gatewayYaml = `apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: public
  namespace: infra
spec:
  gatewayClassName: external
  listeners:
  - name: https
    protocol: HTTPS
    port: 443
    hostname: notes.example.com
    tls:
      mode: Terminate
      certificateRefs:
      - kind: Secret
        name: notes-example-com-tls   # a Secret in the infra namespace
    allowedRoutes:
      namespaces:
        from: Selector
        selector:
          matchLabels:
            kubernetes.io/metadata.name: notes`;

const routeYaml = `apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: notes
  namespace: notes
spec:
  parentRefs:
  - name: public
    namespace: infra
    sectionName: https
  hostnames:
  - notes.example.com
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /notes
    backendRefs:
    - name: notes-api
      port: 80
  - backendRefs:          # no matches: defaults to path prefix "/"
    - name: notes-web
      port: 80`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Acme’s notes app is ready for the world at `https://notes.example.com`. Dev does what the [Services](lesson:services) lesson ended with and makes `notes-web` a `LoadBalancer` Service. Then `notes-api` needs to be public too: a second cloud load balancer, a second address, a second bill. The admin dashboard planned for next month would be a third.\n\nWorse, the browser wants one host name for everything. `/notes` should reach the API, and every other path should reach the web pages. A TCP load balancer can’t look at paths, and it doesn’t manage HTTPS certificates either.\n\nWhat Dev wants is one HTTP-aware front door for the whole cluster. It accepts HTTPS for many host names, decrypts it, reads the host and path, and forwards each request to the right Service. Kubernetes has two APIs for this: the older **Ingress** and its successor, the **Gateway API**.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The society’s main gate',
      text: 'A big housing society has one main gate. Visitors don’t climb the wall next to their tower. They stop at the gate, where the guard checks who they are and asks where they’re going, then sends them on: "Tower B? Second left." Inside the compound, nobody checks them again.\n\nIngress and the Gateway API are the instructions you give the gate. The controller is the guard who follows them.',
    },
    {
      kind: 'table',
      caption: 'The gate and the cluster, part by part.',
      columns: ['At the society gate', 'In the cluster'],
      rows: [
        ['The one main gate', 'One entry point: a single load balancer and proxy for many Services'],
        ['"Tower B, flat 402"', 'The host name and path, such as `notes.example.com/notes`'],
        ['The written instructions at the gate', 'An Ingress object, or a Gateway and its routes'],
        ['The guard who follows them', 'The controller and its proxy Pods'],
        ['Checking ID at the gate', 'TLS termination: HTTPS is decrypted at the entry point'],
        ['Walking freely inside the compound', 'Plain HTTP from the proxy to the Pods'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Ingress', meaning: 'A Kubernetes object with HTTP routing rules: which host name and path go to which Service, and which TLS certificate to use.' },
        { term: 'Ingress controller', meaning: 'The reverse proxy, plus a control loop, that reads Ingress objects and does the routing. You install one; Kubernetes doesn’t include it.' },
        { term: 'IngressClass', meaning: 'An object naming one installed Ingress controller, so each Ingress can say which controller should handle it.' },
        { term: 'TLS termination', meaning: 'Decrypting HTTPS at the entry point, so the proxy can read the request. Traffic behind it is plain HTTP unless you set up encryption again.' },
        { term: 'Gateway API', meaning: 'The newer set of routing APIs that replaces Ingress. Its core objects are GatewayClass, Gateway and HTTPRoute.' },
      ],
    },
    { kind: 'heading', text: 'Ingress: rules plus a controller' },
    {
      kind: 'text',
      text: 'An Ingress object on its own does nothing. The documentation is blunt: "You must have an Ingress controller to satisfy an Ingress. Only creating an Ingress resource has no effect." Instructions pinned to an empty gate stop nobody.\n\nThe controller is a reverse proxy running in Pods, such as one based on NGINX, Envoy, HAProxy or Traefik, plus a control loop. The loop watches Ingress objects and rewrites the proxy’s configuration whenever they change. In a cloud, the controller’s own Pods usually sit behind a `LoadBalancer` Service, so the whole cluster needs just one cloud load balancer. Dev then points public DNS for `notes.example.com` at that load balancer’s address.',
    },
    {
      kind: 'text',
      text: 'Here’s the Ingress for the notes app. Requests whose path starts with `/notes` go to the `notes-api` Service, and everything else goes to `notes-web`. HTTPS for `notes.example.com` uses the certificate in a **Secret** named `notes-example-com-tls`. A Secret is an object that holds sensitive data, here a certificate and its private key ([ConfigMaps and Secrets](lesson:configmaps-and-secrets) covers them).',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'notes-ingress.yaml. When several paths match, the longest one wins, so `/notes/42` goes to notes-api and `/about` goes to notes-web.',
      code: ingressYaml,
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Store the certificate as a TLS Secret, then apply the Ingress.',
      code: `$ kubectl create secret tls notes-example-com-tls -n notes \\
    --cert=notes.example.com.crt --key=notes.example.com.key
secret/notes-example-com-tls created

$ kubectl apply -f notes-ingress.yaml
ingress.networking.k8s.io/notes created

$ kubectl get ingress -n notes
NAME    CLASS      HOSTS               ADDRESS        PORTS     AGE
notes   external   notes.example.com   203.0.113.20   80, 443   1m`,
    },
    {
      kind: 'text',
      text: 'The first command stores the certificate and key under the two names a TLS Secret must have, `tls.crt` and `tls.key`. The last one shows the Ingress handled by the `external` class, serving `notes.example.com` on ports 80 and 443. `ADDRESS` is the controller’s load balancer, `203.0.113.20`: the same address for every host name this controller serves.',
    },
    {
      kind: 'table',
      caption: 'The three `pathType` values. Matching is case-sensitive.',
      columns: ['pathType', 'Meaning', 'Path `/notes` matches'],
      rows: [
        ['`Exact`', 'The URL path must equal the path exactly', '`/notes` only'],
        ['`Prefix`', 'Matches whole path elements split by `/`', '`/notes`, `/notes/`, `/notes/42`, but not `/notesxyz`'],
        ['`ImplementationSpecific`', 'Up to the controller', 'Depends on the controller; avoid it for portable rules'],
      ],
    },
    {
      kind: 'text',
      text: 'The `ingressClassName` field picks the controller. A cluster can run several controllers, say one public and one internal, and each creates an **IngressClass** naming itself. If an Ingress leaves the field out, Kubernetes gives it the IngressClass that carries the annotation `ingressclass.kubernetes.io/is-default-class: "true"`.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'An IngressClass, usually created when you install the controller. `spec.controller` identifies the controller that handles Ingresses of this class.',
      code: `apiVersion: networking.k8s.io/v1
kind: IngressClass
metadata:
  name: external
  annotations:
    ingressclass.kubernetes.io/is-default-class: "true"
spec:
  controller: example.com/ingress-controller`,
    },
    {
      kind: 'text',
      text: '**An Ingress is the instruction sheet. Without a controller to read it, nothing happens.**',
    },
    { kind: 'heading', text: 'Following an HTTPS request through an Ingress' },
    {
      kind: 'text',
      text: 'Let’s follow one request from a browser to a `notes-api` Pod. TLS works as described in [HTTPS and TLS](lesson:system-design/https-and-tls): the client checks the server’s certificate, both sides agree on keys, and everything after that is encrypted. The interesting question is where the encryption ends.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'https://notes.example.com/notes through an Ingress controller',
        width: 800,
        height: 400,
        groups: [{ id: 'cluster', label: 'Cluster', x: 400, y: 30, w: 390, h: 360 }],
        nodes: [aBrowser, aDns, aLb, aApiServer, aCtrl, aApi, aWeb],
        edges: [
          { id: 'b-d', from: 'browser', to: 'dns' },
          { id: 'b-lb', from: 'browser', to: 'lb' },
          { id: 'lb-c', from: 'lb', to: 'ctrl' },
          { id: 'as-c', from: 'apiserver', to: 'ctrl' },
          { id: 'c-api', from: 'ctrl', to: 'apipod' },
          { id: 'c-web', from: 'ctrl', to: 'webpod' },
        ],
        steps: [
          {
            title: 'The controller loads its configuration',
            caption: 'Before any request arrives, the controller has read the `notes` Ingress, the TLS Secret it names, and the EndpointSlices of `notes-api` and `notes-web`. It has turned them into proxy configuration, shown here in simplified form.',
            focus: ['apiserver', 'ctrl'],
            activeEdges: ['as-c'],
            packets: [{ path: ['apiserver', 'ctrl'], label: 'Ingress + Secret', tone: 'event' }],
            inspect: [{ label: 'Proxy config (simplified)', language: 'text', content: 'listen 443, TLS by SNI:\n  notes.example.com -> cert notes/notes-example-com-tls\n\nhost notes.example.com\n  prefix /notes -> notes-api endpoints\n      10.244.1.12:3000  10.244.2.7:3000\n  prefix /      -> notes-web endpoints\n      10.244.1.21:8080' }],
          },
          {
            title: 'The browser looks up the host name',
            caption: 'The browser resolves `notes.example.com` through public DNS. The answer is the address of the controller’s load balancer, the same for every host name this controller serves.',
            focus: ['browser', 'dns'],
            activeEdges: ['b-d'],
            packets: [
              { path: ['browser', 'dns'], label: 'A notes…?' },
              { path: ['dns', 'browser'], label: '203.0.113.20', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'DNS answer', language: 'dns', content: 'notes.example.com.  300  IN  A  203.0.113.20' }],
          },
          {
            title: 'A TCP connection reaches a controller Pod',
            caption: 'The browser connects to `203.0.113.20:443`. The cloud load balancer passes the TCP connection through, still encrypted, to one controller Pod, by way of the node port of the controller’s Service.',
            focus: ['browser', 'lb', 'ctrl'],
            activeEdges: ['b-lb', 'lb-c'],
            packets: [
              { path: ['browser', 'lb', 'ctrl'], label: 'SYN :443' },
              { path: ['ctrl', 'lb', 'browser'], label: 'SYN-ACK', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'The TLS handshake picks a certificate',
            caption: 'The browser’s first TLS message names the host it wants, in a field called SNI (Server Name Indication). The controller uses it to choose the matching certificate and completes the handshake. TLS 1.3 needs one round trip.',
            focus: ['browser', 'lb', 'ctrl'],
            activeEdges: ['b-lb', 'lb-c'],
            packets: [
              { path: ['browser', 'lb', 'ctrl'], label: 'ClientHello' },
              { path: ['ctrl', 'lb', 'browser'], label: 'ServerHello+cert', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'TLS handshake (summary)', language: 'text', content: 'ClientHello\n  server_name (SNI): notes.example.com\n  versions: TLS 1.3\nServerHello + certificate\n  subject: CN=notes.example.com\n  from Secret notes/notes-example-com-tls' }],
          },
          {
            title: 'TLS ends at the controller',
            caption: 'The encrypted HTTP request arrives, and the controller decrypts it. This is TLS termination, the ID check at the gate. Only now can anything read the host and path. The cloud load balancer only ever saw encrypted bytes.',
            focus: ['ctrl'],
            nodeState: { ctrl: { tone: 'busy', badge: 'TLS ends here' } },
            packets: [{ path: ['browser', 'lb', 'ctrl'], label: 'encrypted' }],
            inspect: [{ label: 'Decrypted request', content: 'GET /notes HTTP/1.1\nHost: notes.example.com\nAccept: application/json' }],
          },
          {
            title: 'The rules pick a Service',
            caption: 'The host matches the rule for `notes.example.com`. Both `/notes` and `/` match the path, and the longer one wins. The backend is the `notes-api` Service on port 80.',
            focus: ['ctrl'],
            nodeState: { ctrl: { tone: 'busy', badge: '-> notes-api' } },
            inspect: [{ label: 'Rule matching', language: 'text', content: 'host  notes.example.com   matches\npath  /notes  Prefix       matches (6 chars)\npath  /       Prefix       matches (1 char)\n-> longest match: /notes -> notes-api:80' }],
          },
          {
            title: 'Plain HTTP goes to a Pod',
            caption: 'Many controllers skip the cluster IP and send the request straight to a ready Pod IP from the Service’s EndpointSlices, on the target port. The request now travels unencrypted. Most controllers add headers carrying the original scheme and client address.',
            focus: ['ctrl', 'apipod'],
            activeEdges: ['c-api'],
            packets: [{ path: ['ctrl', 'apipod'], label: 'GET /notes' }],
            inspect: [{ label: 'Request to the Pod', content: 'GET /notes HTTP/1.1\nHost: notes.example.com\nAccept: application/json\nX-Forwarded-For: 198.51.100.7\nX-Forwarded-Proto: https' }],
          },
          {
            title: 'The response goes back, encrypted again',
            caption: 'notes-api answers in plain HTTP. The controller encrypts the response inside the browser’s TLS connection and sends it back through the load balancer.',
            focus: ['browser', 'lb', 'ctrl', 'apipod'],
            activeEdges: ['c-api', 'lb-c', 'b-lb'],
            nodeState: { browser: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['apipod', 'ctrl', 'lb', 'browser'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'Response from notes-api', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n[{ "id": 7, "title": "Groceries" }]' }],
          },
          {
            title: 'Another path, another Service',
            caption: 'A request for `/about` uses the same connection and certificate. Only `/` matches its path, so it goes to a notes-web Pod, and the page comes back the same way. One load balancer and one controller serve every route.',
            focus: ['browser', 'lb', 'ctrl', 'webpod'],
            activeEdges: ['b-lb', 'lb-c', 'c-web'],
            packets: [
              { path: ['browser', 'lb', 'ctrl', 'webpod'], label: 'GET /about' },
              { path: ['webpod', 'ctrl', 'lb', 'browser'], label: '200 OK', tone: 'response', delay: 3 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The documentation states the default plainly: Ingress "assumes TLS termination at the ingress point (traffic to the Service and its Pods is in plaintext)". Inside a trusted cluster network, that’s common. If your rules require encryption all the way to the Pod, the Gateway API has a standard way to encrypt that last hop, which you’ll meet below.\n\n**HTTPS ends at the gate. Behind it, requests usually travel as plain HTTP.**',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Certificates without manual work',
      text: 'Certificates expire, and renewing them by hand is easy to forget. **cert-manager**, a widely used add-on, does it for you. Add the annotation `cert-manager.io/cluster-issuer: <issuer name>` to an Ingress, and cert-manager creates a certificate for the hosts in its `tls` section. It stores the result in the Secret named by `secretName` and renews it before it expires.',
    },
    { kind: 'heading', text: 'Why Ingress was replaced' },
    {
      kind: 'text',
      text: 'Ingress covers only the basics: host names, path prefixes and one TLS port. Real traffic needs more. Teams want to route by header, split traffic between versions, rewrite paths or set timeouts. Each controller added those features through its own **annotations**: free-form `key: value` strings on the object, such as rewrite or timeout settings. So an Ingress full of one controller’s annotations doesn’t work with another controller.\n\nIngress also puts everything in one object. The listener, the certificate and the app’s routes all sit together, so the platform team and the app teams edit the same thing. Imagine every tower’s association editing the one instruction sheet at the main gate.\n\nThe Kubernetes project’s answer is the Gateway API, and the Ingress API is now frozen. The documentation says it "is no longer being developed, and will have no further changes or updates made to it", and recommends Gateway instead. Ingress isn’t going away: it remains a stable API, and "the Kubernetes project has no plans to remove Ingress from Kubernetes".',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The ingress-nginx controller has been retired',
      text: 'On November 11, 2025, Kubernetes SIG Network and the Security Response Committee announced the retirement of **Ingress NGINX** (`kubernetes/ingress-nginx`), the community controller many clusters used. Their post said: "Best-effort maintenance will continue until March 2026. Afterward, there will be no further releases, no bugfixes, and no updates to resolve any security vulnerabilities that may be discovered." The GitHub repository was archived on March 24, 2026 and is now read-only.\n\n"Existing deployments of Ingress NGINX will continue to function and installation artifacts will remain available." But a January 2026 statement from the Steering and Security Response Committees warns that "choosing to remain with Ingress NGINX after its retirement leaves you and your users vulnerable to attack". They recommend migrating to the Gateway API or another Ingress controller.\n\nThis is about one controller, not the Ingress API. The NGINX Ingress Controller made by NGINX (F5) is a separate project, listed separately in the Kubernetes docs.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'The check from the retirement announcement. Run it with cluster administrator permissions. If it lists any Pods, the cluster still runs the retired controller.',
      code: 'kubectl get pods --all-namespaces --selector app.kubernetes.io/name=ingress-nginx',
    },
    { kind: 'heading', text: 'The Gateway API: one object per role' },
    {
      kind: 'text',
      text: 'Back to the society gate. The managing committee owns the gate itself: the guards, the entry rules, which towers may post visitor instructions. Each tower’s association writes its own: "deliveries for Tower B go to the service lift". Nobody needs the committee’s keys to change their own tower’s rules.\n\nThe Gateway API splits the job the same way. The Kubernetes docs name three roles: the infrastructure provider, the cluster operator and the application developer. Each one manages its own kind of object.\n\nA **GatewayClass** names one implementation, such as a cloud provider’s load balancer or an Envoy-based proxy, a bit like the security agency the society hires. It’s installed with the implementation. A **Gateway** is one actual entry point, with its listeners, ports, host names and certificates. The cluster operator owns it. An **HTTPRoute** holds the routing rules for one app. The app team owns it and attaches it to a Gateway through `parentRefs`. The Gateway decides which namespaces may attach routes to it.',
    },
    {
      kind: 'text',
      text: 'The Gateway API isn’t built into Kubernetes the way Ingress is. Its kinds are **custom resources**: object types added to a cluster by installing their definitions, called CRDs. You install the CRDs yourself, or the implementation you choose installs them for you. They’re released separately from Kubernetes, under the API group `gateway.networking.k8s.io`.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'Installing the standard Gateway API CRDs at v1.7.0, the latest release as of late 2026. Check your implementation’s docs first: many install the CRDs themselves.',
      code: 'kubectl apply --server-side -f https://github.com/kubernetes-sigs/gateway-api/releases/download/v1.7.0/standard-install.yaml',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Exposing notes-api through a Gateway and an HTTPRoute',
        width: 800,
        height: 420,
        nodes: [bDev, bTeam, bClient, bGateway, bRoute, bCtrl, bProxy, bPods],
        edges: [
          { id: 'd-g', from: 'dev', to: 'gateway' },
          { id: 't-r', from: 'team', to: 'route' },
          { id: 'r-g', from: 'route', to: 'gateway', label: 'attaches', dashed: true },
          { id: 'g-c', from: 'gateway', to: 'controller' },
          { id: 'r-c', from: 'route', to: 'controller' },
          { id: 'c-p', from: 'controller', to: 'proxy', hidden: true },
          { id: 'cl-p', from: 'client', to: 'proxy', hidden: true },
          { id: 'p-s', from: 'proxy', to: 'pods', hidden: true },
        ],
        steps: [
          {
            title: 'An implementation is installed',
            caption: 'Dev installs a Gateway API implementation. It brings a controller and a GatewayClass named `external`. The class’s `controllerName` says which controller is responsible for Gateways of this class.',
            focus: ['controller'],
            nodeState: { controller: { tone: 'ok', badge: 'class: external' } },
            inspect: [{ label: 'GatewayClass', content: 'apiVersion: gateway.networking.k8s.io/v1\nkind: GatewayClass\nmetadata:\n  name: external\nspec:\n  controllerName: example.com/gateway-controller' }],
          },
          {
            title: 'Dev creates the Gateway',
            caption: 'Dev creates a Gateway named `public` in the `infra` namespace. It has one HTTPS listener on port 443 for `notes.example.com`, with the certificate from a Secret in `infra`. Only routes from the `notes` namespace may attach.',
            focus: ['dev', 'gateway'],
            activeEdges: ['d-g'],
            packets: [
              { path: ['dev', 'gateway'], label: 'apply Gateway' },
              { path: ['gateway', 'dev'], label: 'created', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Gateway (trimmed)', content: 'kind: Gateway\nmetadata: { name: public, namespace: infra }\nspec:\n  gatewayClassName: external\n  listeners:\n  - name: https\n    protocol: HTTPS\n    port: 443\n    hostname: notes.example.com\n    tls:\n      certificateRefs: [{ name: notes-example-com-tls }]\n    allowedRoutes:\n      namespaces: { from: Selector, selector: ... }' }],
          },
          {
            title: 'The controller sees a Gateway of its class',
            caption: 'The controller watches Gateways. This one names its class, `external`, so the controller takes charge of it.',
            focus: ['gateway', 'controller'],
            activeEdges: ['g-c'],
            packets: [{ path: ['gateway', 'controller'], label: 'Gateway added', tone: 'event' }],
          },
          {
            title: 'The controller provisions the entry point',
            caption: 'The controller creates the data plane: here, proxy Pods behind a cloud load balancer with address `203.0.113.30`. It writes the address into the Gateway’s status and marks it Programmed. Dev points DNS for `notes.example.com` there.',
            show: ['proxy', 'c-p'],
            focus: ['gateway', 'controller', 'proxy'],
            activeEdges: ['c-p', 'g-c'],
            nodeState: { proxy: { tone: 'ok', badge: 'Programmed' } },
            packets: [
              { path: ['controller', 'proxy'], label: 'provision' },
              { path: ['controller', 'gateway'], label: 'status: address', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Command', content: '$ kubectl get gateway -n infra\nNAME     CLASS      ADDRESS        PROGRAMMED   AGE\npublic   external   203.0.113.30   True         1m' }],
          },
          {
            title: 'The notes team creates an HTTPRoute',
            caption: 'In their own namespace, the notes team creates an HTTPRoute. `parentRefs` attaches it to the `https` listener of `infra/public`. Requests whose path starts with `/notes` go to the `notes-api` Service on port 80.',
            focus: ['team', 'route'],
            activeEdges: ['t-r', 'r-g'],
            packets: [
              { path: ['team', 'route'], label: 'apply HTTPRoute' },
              { path: ['route', 'team'], label: 'created', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'HTTPRoute (trimmed)', content: 'kind: HTTPRoute\nmetadata: { name: notes, namespace: notes }\nspec:\n  parentRefs:\n  - { name: public, namespace: infra, sectionName: https }\n  hostnames: ["notes.example.com"]\n  rules:\n  - matches:\n    - path: { type: PathPrefix, value: /notes }\n    backendRefs:\n    - { name: notes-api, port: 80 }' }],
          },
          {
            title: 'The controller checks the attachment',
            caption: 'The controller checks that the listener allows routes from `notes` and that the host names overlap. Both pass, and `notes-api` exists. It records the result in the route’s status, so the team can see their route is live without asking anyone.',
            focus: ['route', 'controller'],
            activeEdges: ['r-c'],
            nodeState: { route: { tone: 'ok', badge: 'Accepted' } },
            packets: [
              { path: ['route', 'controller'], label: 'Route added', tone: 'event' },
              { path: ['controller', 'route'], label: 'status: Accepted', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'HTTPRoute status', content: 'status:\n  parents:\n  - parentRef: { name: public, namespace: infra,\n                 sectionName: https }\n    controllerName: example.com/gateway-controller\n    conditions:\n    - type: Accepted\n      status: "True"\n    - type: ResolvedRefs\n      status: "True"' }],
          },
          {
            title: 'The controller updates the proxy',
            caption: 'The controller adds the new route to the proxy’s configuration, with the current Pod addresses from the `notes-api` EndpointSlices. It keeps those addresses current as Pods come and go.',
            show: ['p-s'],
            focus: ['controller', 'proxy'],
            activeEdges: ['c-p'],
            packets: [{ path: ['controller', 'proxy'], label: 'route config' }],
          },
          {
            title: 'A request arrives',
            caption: 'A browser sends `GET /notes` over HTTPS to `203.0.113.30`. The proxy terminates TLS on the `https` listener, using the Gateway’s certificate.',
            show: ['cl-p'],
            focus: ['client', 'proxy'],
            activeEdges: ['cl-p'],
            nodeState: { proxy: { tone: 'busy', badge: 'TLS ends here' } },
            packets: [{ path: ['client', 'proxy'], label: 'GET /notes' }],
          },
          {
            title: 'The route sends it to notes-api',
            caption: 'The proxy matches the Host header against the route’s host names, then the path against its rules. `/notes` matches, so the request goes to a ready notes-api Pod.',
            focus: ['proxy', 'pods'],
            activeEdges: ['p-s'],
            packets: [{ path: ['proxy', 'pods'], label: 'GET /notes' }],
          },
          {
            title: 'The response returns',
            caption: 'The Pod answers, and the proxy returns the response to the browser over TLS. Dev never touched the route, and the notes team never touched the Gateway.',
            focus: ['client', 'proxy', 'pods'],
            activeEdges: ['p-s', 'cl-p'],
            nodeState: { client: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['pods', 'proxy', 'client'], label: '200 OK', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'gateway.yaml, applied by Dev. `kubernetes.io/metadata.name` is a label the control plane puts on every namespace, set to its name.',
      code: gatewayYaml,
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'notes-route.yaml, applied by the notes team. It does the same job as the Ingress earlier.',
      code: routeYaml,
    },
    {
      kind: 'text',
      text: 'Read the two files as a handshake. The route names its parent in `parentRefs`: the `https` listener of the `public` Gateway in `infra`. The Gateway’s `allowedRoutes` agrees to take routes from the `notes` namespace. If either side says no, the route isn’t attached, and its status says why. The second rule has no `matches`, so it catches every path that `/notes` didn’t, like the `/` path in the Ingress.',
    },
    {
      kind: 'text',
      text: 'Features that needed annotations with Ingress are plain fields in the Gateway API, so they work the same with every conforming implementation. For example, a rule can split traffic between two versions by weight. That’s the basis of a canary release: send a small share of requests to the new version and watch it.',
    },
    {
      kind: 'code',
      language: 'yaml',
      caption: 'An HTTPRoute rule that sends about 90% of `/notes` requests to the current version and 10% to a new one.',
      code: `  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /notes
    backendRefs:
    - name: notes-api
      port: 80
      weight: 90
    - name: notes-api-v2
      port: 80
      weight: 10`,
    },
    {
      kind: 'think',
      question: 'Why does the Gateway API split the entry point (Gateway) and the routing rules (HTTPRoute) into separate objects, often in separate namespaces?',
      answer: 'Because different people own them. The Gateway holds shared, sensitive settings: the public address, the ports, the certificates and which namespaces may use it. The platform team controls those. Routes change often and belong to each app. With separate objects, the notes team can change its own routes without edit access to the shared Gateway, and the platform team can limit which namespaces may attach. Many teams can share one Gateway, and one load balancer, without stepping on each other.',
    },
    {
      kind: 'text',
      text: '**The committee owns the gate. Each tower writes its own visitor rules.**',
    },
    { kind: 'heading', text: 'What is stable in the Gateway API' },
    {
      kind: 'text',
      text: 'Gateway API features ship in two release channels. The **Standard** channel holds the stable, generally available (GA) parts, with a promise of no breaking changes. The **Experimental** channel holds features still being designed. Here are the GA resources as of v1.7, with the release in which each joined the Standard channel.',
    },
    {
      kind: 'table',
      caption: 'Gateway API resources in the Standard (GA) channel, from the project’s docs and release announcements.',
      columns: ['Resource', 'What it does', 'Standard since'],
      rows: [
        ['GatewayClass, Gateway, HTTPRoute', 'The core: an implementation, an entry point, HTTP routing rules', 'v0.5.0; GA version `v1` since v1.0 (2023)'],
        ['GRPCRoute', 'Routing rules for gRPC by service and method', 'v1.1.0'],
        ['BackendTLSPolicy', 'Encrypts the hop from the Gateway to the backend with TLS', 'v1.4.0'],
        ['TLSRoute, ListenerSet, ReferenceGrant', 'Routing TLS connections by host name (SNI), even without decrypting them; listeners kept in separate objects; permission for references across namespaces', 'v1.5.0 (ReferenceGrant was already in Standard as `v1beta1`; v1.5.0 made it `v1`)'],
        ['TCPRoute, UDPRoute', 'Plain TCP and UDP forwarding', 'v1.6.0'],
      ],
    },
    {
      kind: 'table',
      caption: 'Ingress and the Gateway API side by side.',
      columns: ['', 'Ingress', 'Gateway API'],
      rows: [
        ['Status', 'Stable but frozen: no new features', 'Actively developed; the recommended API'],
        ['Shipped with', 'Built into Kubernetes (`networking.k8s.io/v1`)', 'CRDs you install (`gateway.networking.k8s.io/v1`)'],
        ['Objects', 'IngressClass and Ingress', 'GatewayClass, Gateway and route objects'],
        ['Who edits what', 'One object mixes listener, certificate and routes', 'Operators own Gateways; app teams own routes'],
        ['Matching', 'Host and path only', 'Host, path, headers, query parameters, methods'],
        ['Extras such as weights, rewrites, redirects', 'Controller-specific annotations', 'Standard fields and filters'],
        ['Protocols', 'HTTP and HTTPS', 'HTTP, HTTPS, gRPC, TLS, TCP, UDP'],
      ],
    },
    {
      kind: 'text',
      text: 'Moving from Ingress is a one-time conversion. The docs note that the Gateway API "does not include the Ingress kind", so each Ingress must be rewritten as a Gateway and routes. Annotations need the most care, because each one must be mapped to a standard field or an implementation-specific setting.\n\nThe Kubernetes project’s **Ingress2Gateway** tool helps. It translates Ingress manifests, including many ingress-nginx annotations, into Gateway API objects, and warns about anything it can’t translate. Its announcement calls it "a migration assistant, not a one-shot replacement", so review its output and test it before moving traffic.\n\n**New work belongs on the Gateway API. Ingress keeps working, but it won’t learn anything new.**',
    },
  ],
  takeaways: [
    'An entry point for HTTP traffic lets one load balancer serve many Services, routing by host name and path and terminating TLS.',
    'An Ingress object does nothing without an Ingress controller: a reverse proxy plus a control loop that you install and select with an IngressClass.',
    'TLS usually ends at the controller or Gateway; traffic to the Pods is plain HTTP unless you re-encrypt, for example with BackendTLSPolicy.',
    'The Ingress API is frozen but not being removed; the Kubernetes project recommends the Gateway API instead.',
    'The ingress-nginx controller was retired in March 2026: no more releases or security fixes, and its repository is archived.',
    'The Gateway API splits ownership: GatewayClass for the implementation, Gateway for the operator’s entry point, HTTPRoute for each app’s rules.',
  ],
  explainIt:
    'To expose HTTP services, we use one entry point instead of a load balancer per Service. With Ingress, an Ingress object lists host and path rules and a TLS Secret, and an Ingress controller that we install turns them into proxy configuration. TLS ends at the proxy, which forwards plain HTTP to ready Pod IPs. Ingress is now frozen, and the ingress-nginx controller was retired in March 2026, so new work should use the Gateway API. There, the platform team owns a Gateway with listeners and certificates, and app teams attach HTTPRoutes from their own namespaces, with features like weights and header matching as standard fields.',
  references: [
    {
      title: 'Ingress',
      url: 'https://kubernetes.io/docs/concepts/services-networking/ingress/',
      source: 'Kubernetes documentation',
      note: 'The Ingress API in full: rules, path types, TLS, IngressClass and its frozen status.',
    },
    {
      title: 'Gateway API',
      url: 'https://kubernetes.io/docs/concepts/services-networking/gateway/',
      source: 'Kubernetes documentation',
      note: 'The design goals, the core kinds and a request flow through a Gateway.',
    },
    {
      title: 'API Overview',
      url: 'https://gateway-api.sigs.k8s.io/docs/concepts/api-overview/',
      source: 'Kubernetes Gateway API project',
      note: 'Roles, resource kinds and exactly how routes attach to Gateways.',
    },
    {
      title: 'Ingress NGINX Retirement: What You Need to Know',
      url: 'https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/',
      source: 'Kubernetes blog',
      note: 'The official retirement announcement, with the timeline and migration advice.',
    },
    {
      title: 'Gateway API v1.5: Moving features to Stable',
      url: 'https://kubernetes.io/blog/2026/04/21/gateway-api-v1-5/',
      source: 'Kubernetes blog',
      note: 'The release that promoted TLSRoute and ListenerSet to the Standard channel and ReferenceGrant to `v1`.',
    },
    {
      title: 'Annotated Ingress resource',
      url: 'https://cert-manager.io/docs/usage/ingress/',
      source: 'cert-manager documentation',
      note: 'How cert-manager issues and renews certificates for Ingress objects from an annotation.',
    },
  ],
});
