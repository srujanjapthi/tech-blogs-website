import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Forward proxy                                                        */
/* ------------------------------------------------------------------ */

const laptop: DiagramNode = {
  id: 'laptop',
  label: 'Laptop',
  sublabel: '10.1.0.25',
  kind: 'browser',
  x: 100,
  y: 180,
  info: 'Kabir’s laptop on the office network. The company has set it up to send web traffic through the proxy.',
};
const fwdProxy: DiagramNode = {
  id: 'proxy',
  label: 'Forward proxy',
  sublabel: '203.0.113.5',
  kind: 'server',
  x: 290,
  y: 180,
  w: 150,
  info: 'A **forward proxy** works for the clients. It connects to outside sites for them, applies company rules, and hides their individual addresses.',
};
const news: DiagramNode = {
  id: 'news',
  label: 'news.example',
  sublabel: 'allowed site',
  kind: 'internet',
  x: 640,
  y: 100,
  w: 150,
  info: 'A website on the internet. It sees connections coming from the proxy’s address, not from the laptop.',
};
const games: DiagramNode = {
  id: 'games',
  label: 'games.example',
  sublabel: 'blocked site',
  kind: 'internet',
  x: 640,
  y: 260,
  w: 150,
  info: 'A website that company policy blocks.',
};

/* ------------------------------------------------------------------ */
/* Reverse proxy                                                        */
/* ------------------------------------------------------------------ */

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: '198.51.100.7',
  kind: 'browser',
  x: 90,
  y: 180,
  info: 'A shopper’s browser visiting `shop.example.com`. As far as the browser knows, the proxy **is** the website.',
};
const revProxy: DiagramNode = {
  id: 'rp',
  label: 'Reverse proxy',
  sublabel: 'Nginx',
  kind: 'gateway',
  x: 320,
  y: 180,
  w: 150,
  info: 'A **reverse proxy** works for the servers. It’s the public face of the site: it terminates TLS, compresses responses, serves static files and forwards everything else to the app servers.',
};
const app1: DiagramNode = { id: 'app1', label: 'App server 1', sublabel: '10.0.1.11', kind: 'server', x: 630, y: 100, w: 140, info: 'An app server with only a private address. The internet can’t reach it directly.' };
const app2: DiagramNode = { id: 'app2', label: 'App server 2', sublabel: '10.0.1.12', kind: 'server', x: 630, y: 260, w: 140, info: 'A second app server, also private.' };

/* ------------------------------------------------------------------ */
/* API gateway                                                          */
/* ------------------------------------------------------------------ */

const mobile: DiagramNode = { id: 'mobile', label: 'Mobile app', sublabel: 'user 42', kind: 'mobile', x: 90, y: 200, info: 'Ravi’s phone, running the shop’s app. The app only knows one address, `api.example.com`, which belongs to the gateway.' };
const gateway: DiagramNode = {
  id: 'gw',
  label: 'API gateway',
  sublabel: 'api.example.com',
  kind: 'gateway',
  x: 300,
  y: 200,
  w: 150,
  info: 'The **API gateway** is the single entry point for every backend service. It checks authentication and rate limits once, then routes each request to the right service.',
};
const auth: DiagramNode = {
  id: 'auth',
  label: 'Auth service',
  sublabel: 'checks tokens',
  kind: 'auth',
  x: 300,
  y: 60,
  w: 150,
  info: 'A service that knows which tokens are valid and which user each one belongs to. Some gateways skip this call and check signed tokens themselves.',
};
const usersSvc: DiagramNode = { id: 'users', label: 'Users service', sublabel: '/users/*', kind: 'service', x: 640, y: 80, w: 170, info: 'Owns user profiles. Handles every path that starts with `/users/`.' };
const ordersSvc: DiagramNode = { id: 'orders', label: 'Orders service', sublabel: '/orders/*', kind: 'service', x: 640, y: 200, w: 170, info: 'Owns orders. Handles every path that starts with `/orders/`.' };
const paymentsSvc: DiagramNode = { id: 'payments', label: 'Payments service', sublabel: '/payments/*', kind: 'service', x: 640, y: 320, w: 170, info: 'Owns payments. Handles every path that starts with `/payments/`.' };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Meera works on the backend of shop.example.com. A year ago it was one app. Now it’s three services, users, orders and payments, each run by its own team. Every team has set up its own HTTPS certificate, written its own login check and added its own limit on how often a client may call. Last month the payments team forgot to renew its certificate. For two hours, every shopper who reached checkout saw a browser security warning.\n\nThe same jobs are repeated in every service, and every server faces the internet. The usual fix is one component at the front door that does those jobs once, for everyone. Depending on what it does, it’s called a **reverse proxy** or an **API gateway**. Both are kinds of **proxy**, so let’s start there.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The hotel reception',
      text: 'Think of a big hotel. Every guest walks up to reception first. Reception checks the booking and the guest’s ID, hands over a map of the hotel, and sends each request to the right place: room service to the kitchen, a stained shirt to the laundry. Guests never wander into the kitchen, and most never learn how many people work behind the desk. To them, reception **is** the hotel.\n\nThe hotel also has a concierge, who does the opposite job. The concierge works for the guests. They book a table in town under the hotel’s name, and politely refuse places the hotel won’t deal with.',
    },
    {
      kind: 'table',
      caption: 'Each part of the hotel has a partner in the system.',
      columns: ['At the hotel', 'In the system'],
      rows: [
        ['The concierge, booking things in town for guests', 'A forward proxy, working for clients'],
        ['Reception, which every guest meets first', 'A reverse proxy, working for the servers'],
        ['The kitchen and laundry, out of sight', 'App servers on a private network'],
        ['The hotel map, handed over at the desk', 'Static files served by the proxy itself'],
        ['Checking ID once, then sending the guest to the right department', 'An API gateway: authentication, then routing'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Proxy', meaning: 'A middleman that receives requests and makes them on someone else’s behalf.' },
        { term: 'Forward proxy', meaning: 'A proxy that works for **clients**, making requests to the outside world for them.' },
        { term: 'Reverse proxy', meaning: 'A proxy that works for **servers**. It receives requests from the outside world and passes them to the servers behind it.' },
        { term: 'Upstream', meaning: 'The servers behind a proxy, the ones it forwards requests to. Also called **backends** or **origin** servers.' },
        { term: 'API gateway', meaning: 'A reverse proxy built for APIs: one entry point for many backend services, with routing, authentication, rate limiting and more.' },
        { term: 'Backend for frontend (BFF)', meaning: 'A gateway built for one kind of client, such as the mobile app, that shapes the API to what that client needs.' },
      ],
    },
    { kind: 'heading', text: 'Forward proxy: working for the clients' },
    {
      kind: 'text',
      text: 'Kabir works in an office in Pune. He tries to open games.example and gets an error instead of the page. A minute later, news.example opens fine. Same laptop, same Wi-Fi. Something between his laptop and the internet made the call.\n\nThat something is a **forward proxy**, the office’s concierge. It sits in front of a group of clients, here every laptop in the office. The laptops are set up to send their web traffic to it, and it makes the connections to outside sites for them. Websites see the proxy’s address, not Kabir’s.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A forward proxy in an office',
        width: 800,
        height: 340,
        nodes: [laptop, fwdProxy, news, games],
        edges: [
          { id: 'l-p', from: 'laptop', to: 'proxy' },
          { id: 'p-news', from: 'proxy', to: 'news' },
          { id: 'p-games', from: 'proxy', to: 'games', dashed: true },
        ],
        groups: [{ id: 'office', label: 'Office network', x: 20, y: 40, w: 360, h: 280 }],
        steps: [
          {
            title: 'The laptop asks the proxy for a site',
            caption: 'Kabir’s laptop wants `https://news.example`. It’s set up to use the proxy, so it doesn’t connect to the site itself. For an HTTPS site, it asks the proxy to open a tunnel with the `CONNECT` method.',
            focus: ['laptop', 'proxy'],
            activeEdges: ['l-p'],
            packets: [{ path: ['laptop', 'proxy'], label: 'CONNECT request' }],
            inspect: [{ label: 'Request to the proxy', content: 'CONNECT news.example:443 HTTP/1.1\nHost: news.example:443' }],
          },
          {
            title: 'The proxy checks policy and connects',
            caption: 'The proxy checks the company’s rules, sees the site is allowed, and connects to it from **its own** address. The website sees a visitor at `203.0.113.5` and knows nothing about the laptop.',
            focus: ['proxy', 'news'],
            activeEdges: ['p-news'],
            nodeState: { proxy: { tone: 'ok', badge: 'allowed' } },
            packets: [
              { path: ['proxy', 'news'], label: 'TCP connect' },
              { path: ['news', 'proxy'], label: 'connected', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Proxy log', content: '10.1.0.25  CONNECT news.example:443  ALLOWED\nconnecting from 203.0.113.5' }],
          },
          {
            title: 'The proxy says the tunnel is ready',
            caption: 'The proxy answers the laptop’s `CONNECT` with `200 Connection established`. From now on it simply relays bytes in both directions without changing them.',
            focus: ['laptop', 'proxy'],
            activeEdges: ['l-p'],
            nodeState: { proxy: { tone: 'ok', badge: 'tunnel open' } },
            packets: [{ path: ['proxy', 'laptop'], label: '200 established', tone: 'response' }],
            inspect: [{ label: 'Proxy reply to the laptop', content: 'HTTP/1.1 200 Connection established' }],
          },
          {
            title: 'The tunnel carries the encrypted page',
            caption: 'The laptop starts TLS with the site through the tunnel. The encrypted connection runs from the laptop all the way to the site, so the proxy sees which site is visited but not the page itself. The exception is **TLS inspection**: some companies install their own certificate authority on every laptop, which lets the proxy decrypt and re-encrypt the traffic.',
            focus: ['laptop', 'proxy', 'news'],
            activeEdges: ['l-p', 'p-news'],
            nodeState: { laptop: { tone: 'ok', note: 'page loads' } },
            packets: [
              { path: ['laptop', 'proxy', 'news'], label: 'encrypted' },
              { path: ['news', 'proxy', 'laptop'], label: 'encrypted', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'A blocked site is refused',
            caption: 'Now the laptop asks for `games.example`. Company policy blocks it, so the proxy answers `403 Forbidden` itself and never opens a connection to that site.',
            focus: ['laptop', 'proxy', 'games'],
            activeEdges: ['l-p'],
            nodeState: { proxy: { tone: 'error', badge: 'blocked' }, laptop: { tone: 'warn', note: 'site blocked' }, games: { note: 'never contacted' } },
            packets: [
              { path: ['laptop', 'proxy'], label: 'CONNECT request' },
              { path: ['proxy', 'laptop'], label: '403 Forbidden', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Proxy log', content: '10.1.0.25  CONNECT games.example:443  DENIED\nreplied: HTTP/1.1 403 Forbidden' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A forward proxy goes out into the internet on the clients’ behalf.**',
    },
    { kind: 'heading', text: 'Reverse proxy: working for the servers' },
    {
      kind: 'text',
      text: 'Now turn the picture around. A **reverse proxy** is the hotel’s reception. It sits in front of a group of servers. DNS points the site’s name at the proxy, so clients connect to it without knowing it’s a proxy at all. It handles the shared jobs itself and forwards the rest to the servers behind it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A reverse proxy in front of two app servers',
        width: 800,
        height: 360,
        nodes: [browser, revProxy, app1, app2],
        edges: [
          { id: 'b-rp', from: 'browser', to: 'rp' },
          { id: 'rp-1', from: 'rp', to: 'app1' },
          { id: 'rp-2', from: 'rp', to: 'app2' },
        ],
        groups: [{ id: 'private', label: 'Private network', x: 480, y: 30, w: 300, h: 300 }],
        steps: [
          {
            title: 'The browser connects to "the website"',
            caption: '`shop.example.com` resolves to the reverse proxy. The browser opens an HTTPS connection and sends its request, believing it’s talking to the website itself.',
            focus: ['browser', 'rp'],
            activeEdges: ['b-rp'],
            packets: [{ path: ['browser', 'rp'], label: 'GET /products' }],
            inspect: [{ label: 'HTTP request (after decryption)', content: 'GET /products HTTP/1.1\nHost: shop.example.com\nAccept-Encoding: gzip, br' }],
          },
          {
            title: 'It decrypts and forwards the request',
            caption: 'The proxy terminates TLS: the encrypted connection ends here. It forwards the request to an app server over the private network, adding headers so the app still knows the real client address and that the original request used HTTPS.',
            focus: ['rp', 'app1'],
            activeEdges: ['rp-1'],
            nodeState: { rp: { tone: 'busy', badge: 'TLS terminated' } },
            packets: [{ path: ['rp', 'app1'], label: 'GET /products' }],
            inspect: [
              {
                label: 'Forwarded to 10.0.1.11:3000',
                content: 'GET /products HTTP/1.1\nHost: shop.example.com\nX-Forwarded-For: 198.51.100.7\nX-Forwarded-Proto: https',
              },
            ],
          },
          {
            title: 'The app server answers the proxy',
            caption: 'The app server builds the response, hands it to the proxy straight away, and moves on to its next request.',
            focus: ['rp', 'app1'],
            activeEdges: ['rp-1'],
            packets: [{ path: ['app1', 'rp'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'Response from the app', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\nContent-Length: 48210' }],
          },
          {
            title: 'The proxy compresses it and replies',
            caption: '**Compression** rewrites data in a shorter form that the browser expands again, like zipping a file. The browser listed the formats it understands in its `Accept-Encoding` header: gzip, and Brotli as `br`. So the proxy compresses the response with gzip. Text such as JSON and HTML usually shrinks a lot, so it downloads faster.',
            focus: ['browser', 'rp'],
            activeEdges: ['b-rp'],
            nodeState: { rp: { tone: 'busy', badge: 'gzip' } },
            packets: [{ path: ['rp', 'browser'], label: '200 OK (gzip)', tone: 'response' }],
            inspect: [{ label: 'Response to the browser', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\nContent-Encoding: gzip\nContent-Length: 9120        (example)' }],
          },
          {
            title: 'Static files never reach the app',
            caption: 'Next the browser asks for `/static/app.js`. The proxy serves the file straight from its own disk, like reception handing over the hotel map. The app servers never see the request.',
            focus: ['browser', 'rp'],
            activeEdges: ['b-rp'],
            nodeState: { rp: { tone: 'ok', badge: 'served from disk' } },
            packets: [
              { path: ['browser', 'rp'], label: 'GET /static/app.js' },
              { path: ['rp', 'browser'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The next request goes to app server 2',
            caption: 'Then the browser asks for `/cart`. Like a load balancer, the proxy spreads dynamic requests across its upstream servers, so this one goes to app server 2. Its answer comes back through the proxy, the same way as before.',
            focus: ['browser', 'rp', 'app2'],
            activeEdges: ['b-rp', 'rp-2'],
            nodeState: { rp: { tone: 'busy', badge: 'to app server 2' }, app2: { tone: 'busy', badge: 'working' } },
            packets: [
              { path: ['browser', 'rp', 'app2'], label: 'GET /cart' },
              { path: ['app2', 'rp', 'browser'], label: '200 OK', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Forwarded to 10.0.1.12:3000', content: 'GET /cart HTTP/1.1\nHost: shop.example.com\nX-Forwarded-For: 198.51.100.7\nX-Forwarded-Proto: https' }],
          },
          {
            title: 'The app servers stay hidden',
            caption: 'Someone on the internet tries to reach an app server directly. Its address is private, so the attempt goes nowhere. The proxy is the only way in, which leaves far fewer machines exposed to attack.',
            focus: ['browser', 'app2'],
            nodeState: { app2: { badge: 'private only' } },
            packets: [{ path: ['browser', 'app2'], label: '10.0.1.12?', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'The same idea, working for opposite sides.',
      columns: ['', 'Forward proxy', 'Reverse proxy'],
      rows: [
        ['Works on behalf of', 'Clients', 'Servers'],
        ['Who sets it up', 'The clients’ organization', 'The site’s operators'],
        ['Who knows it’s there', 'The clients (they are set up to use it)', 'The servers; clients usually can’t tell'],
        ['Whose identity it hides', 'The clients’ addresses', 'The servers’ addresses and layout'],
        ['Typical uses', 'Access policy, filtering, auditing outbound traffic', 'TLS, compression, static files, caching, load balancing'],
      ],
    },
    { kind: 'heading', text: 'What a reverse proxy does' },
    {
      kind: 'list',
      items: [
        '**TLS termination.** Certificates live in one place, so there’s one certificate to renew instead of one per team. App servers receive plain HTTP over the private network, or re-encrypted traffic if your rules require it.',
        '**Compression.** Responses are compressed with gzip or Brotli for clients that accept it.',
        '**Serving static files.** Images, scripts and stylesheets come straight from the proxy’s disk, leaving the app servers free for dynamic work.',
        '**Caching.** The proxy keeps copies of responses, so repeated requests are answered without the app. Caching gets its own module, starting with [Caching fundamentals](lesson:caching-fundamentals).',
        '**Hiding internal servers.** Only the proxy has a public address. The number, addresses and software of the servers behind it stay private.',
        '**Buffering slow clients.** A shopper on a weak mobile signal may take seconds to upload a request or download a response. The proxy absorbs that wait. It receives the full request before passing it on. It takes the response from the app at full speed, then feeds it to the slow client itself, so the app server is free again almost at once. Nginx does this by default. Its documentation notes that "Buffering helps to optimize performance with slow clients", and response buffering stays on unless you turn it off.',
        '**Load balancing.** Most reverse proxies can also spread requests across several upstream servers.',
      ],
    },
    {
      kind: 'code',
      language: 'nginx',
      caption: 'A minimal Nginx reverse proxy: TLS, compression, static files from disk, and everything else forwarded to two app servers.',
      code: 'upstream app_servers {\n    server 10.0.1.11:3000;\n    server 10.0.1.12:3000;\n}\n\nserver {\n    listen 443 ssl;\n    server_name shop.example.com;\n    ssl_certificate     /etc/ssl/shop.crt;\n    ssl_certificate_key /etc/ssl/shop.key;\n\n    gzip on;\n    gzip_types application/json text/css application/javascript;\n\n    location /static/ {\n        root /var/www;              # serves /var/www/static/...\n    }\n\n    location / {\n        proxy_pass http://app_servers;\n        proxy_set_header Host $host;\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n        proxy_set_header X-Forwarded-Proto $scheme;\n    }\n}',
    },
    {
      kind: 'text',
      text: 'Read it from the top. The `upstream` block names the two app servers. The `server` block listens on port 443 with the site’s certificate, so TLS ends here. `gzip on` turns on compression for the listed types. Any path under `/static/` is served from `/var/www` on the proxy’s own disk. Everything else goes to `proxy_pass`, which forwards it to the app servers with the headers you saw in the diagram.\n\n**A reverse proxy faces the internet so your app servers don’t have to.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Widely used reverse proxies include **Nginx**, **HAProxy** and **Envoy**. All three can also load balance, so the line between "reverse proxy" and "load balancer" is blurry. A layer 7 load balancer is a reverse proxy, and most reverse proxies can balance load.',
    },
    { kind: 'heading', text: 'API gateways: one front door for many services' },
    {
      kind: 'text',
      text: 'Back to Meera’s three services. Larger systems are often split like this, into separate backend **services** that each own one area, such as users, orders or payments. [Monoliths and microservices](lesson:monoliths-and-microservices) covers the trade-offs. The mobile app shouldn’t need to know where each service lives. And no team should have to rebuild the login check and the limits.\n\nAn **API gateway** is a reverse proxy built for this job: reception for a hotel with many departments. Its usual features:',
    },
    {
      kind: 'list',
      items: [
        '**Routing by path**, and also by host or header: `/orders/*` to the orders service, `/users/*` to the users service.',
        '**Authentication**: check the token or API key once at the edge, then pass the verified user ID on to the services. An **API key** is a long secret string that identifies a calling program, much like a password for software.',
        '**Rate limiting**: cap how many requests each user or API key may send ([Rate limiting](lesson:rate-limiting)).',
        '**Request and response transformation**: rename fields, add or remove headers, or translate between protocols. For example, the gateway can accept JSON over HTTP from the mobile app and call an internal service over gRPC. Clients and services can then change independently.',
        '**Aggregation**: answer one client request by calling several services and combining the results, which saves a mobile app several round trips.',
        '**Logging and metrics** for every API call, in one consistent place.',
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A request through an API gateway',
        width: 800,
        height: 400,
        nodes: [mobile, gateway, auth, usersSvc, ordersSvc, paymentsSvc],
        edges: [
          { id: 'm-gw', from: 'mobile', to: 'gw' },
          { id: 'gw-auth', from: 'gw', to: 'auth' },
          { id: 'gw-users', from: 'gw', to: 'users' },
          { id: 'gw-orders', from: 'gw', to: 'orders' },
          { id: 'gw-pay', from: 'gw', to: 'payments' },
        ],
        steps: [
          {
            title: 'The app asks for an order',
            caption: 'Ravi opens the shop’s app to track order 1001. The app sends the request to the gateway, the only address it knows, with the access token it got at login.',
            focus: ['mobile', 'gw'],
            activeEdges: ['m-gw'],
            packets: [{ path: ['mobile', 'gw'], label: 'GET /orders/1001' }],
            inspect: [{ label: 'HTTP request', content: 'GET /orders/1001 HTTP/1.1\nHost: api.example.com\nAuthorization: Bearer eyJhbGciOi…' }],
          },
          {
            title: 'The gateway checks the token',
            caption: 'Before anything reaches a backend service, the gateway asks the auth service whether the token is valid. This is reception checking ID.',
            focus: ['gw', 'auth'],
            activeEdges: ['gw-auth'],
            nodeState: { gw: { tone: 'busy', badge: 'checking auth' } },
            packets: [{ path: ['gw', 'auth'], label: 'verify token', tone: 'data' }],
          },
          {
            title: 'The token is valid: user 42',
            caption: 'The auth service confirms the token is active and belongs to user 42, which is Ravi. Gateways can also check signed tokens themselves, without this call.',
            focus: ['gw', 'auth'],
            activeEdges: ['gw-auth'],
            nodeState: { auth: { tone: 'ok', badge: 'valid' } },
            packets: [{ path: ['auth', 'gw'], label: 'user 42', tone: 'data' }],
            inspect: [{ label: 'Auth service reply', content: '{ "active": true, "sub": "42", "scope": "orders:read" }' }],
          },
          {
            title: 'The gateway checks the rate limit',
            caption: 'User 42 has made 37 requests this minute, under the limit of 100, so the request may continue. Over the limit, the gateway would reply `429 Too Many Requests` itself.',
            focus: ['gw'],
            nodeState: { gw: { tone: 'ok', badge: '37 of 100 used' } },
            inspect: [{ label: 'Rate limit', content: 'key:     user 42\nlimit:   100 requests per minute\nused:    37   →  allowed' }],
          },
          {
            title: 'It routes to the orders service',
            caption: 'The path starts with `/orders/`, so the gateway forwards the request to the orders service. It passes along the verified user ID, so the service doesn’t need to check the token again.',
            focus: ['gw', 'orders'],
            activeEdges: ['gw-orders'],
            nodeState: { gw: { tone: 'busy', badge: 'route matched' } },
            packets: [{ path: ['gw', 'orders'], label: 'GET /orders/1001' }],
            inspect: [
              { label: 'Routes', content: '/users/*     → users service\n/orders/*    → orders service\n/payments/*  → payments service' },
              { label: 'Forwarded request', content: 'GET /orders/1001 HTTP/1.1\nX-User-Id: 42' },
            ],
          },
          {
            title: 'The orders service replies',
            caption: 'The orders service checks that order 1001 belongs to user 42 and returns it. Deciding who may see which order is still the service’s job. The gateway only established who the user is.',
            focus: ['gw', 'orders'],
            activeEdges: ['gw-orders'],
            nodeState: { orders: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['orders', 'gw'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'Response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "id": 1001, "status": "shipped", "total_paise": 149900 }' }],
          },
          {
            title: 'The gateway returns the response',
            caption: 'The gateway sends the response back to the app and records the call in its logs and metrics. Ravi sees his order: shipped, ₹1,499.',
            focus: ['mobile', 'gw'],
            activeEdges: ['m-gw'],
            nodeState: { mobile: { tone: 'ok', note: 'shows order 1001' } },
            packets: [{ path: ['gw', 'mobile'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'Gateway access log', content: 'GET /orders/1001  user=42  → orders  200  38 ms' }],
          },
          {
            title: 'One screen, three services',
            caption: 'Next, Ravi opens the home screen. It needs his profile, his recent orders and his saved payment methods. The app sends one request, `GET /home`. After the same token and limit checks, the gateway calls all three services at the same time.',
            focus: ['mobile', 'gw', 'users', 'orders', 'payments'],
            activeEdges: ['m-gw', 'gw-users', 'gw-orders', 'gw-pay'],
            nodeState: { gw: { tone: 'busy', badge: 'calling 3' } },
            packets: [
              { path: ['mobile', 'gw'], label: 'GET /home' },
              { path: ['gw', 'users'], label: 'profile', delay: 1 },
              { path: ['gw', 'orders'], label: 'recent orders', delay: 1 },
              { path: ['gw', 'payments'], label: 'saved methods', delay: 1 },
            ],
            inspect: [
              {
                label: 'Gateway calls, in parallel',
                content: 'GET /users/42          → users service\nGET /orders/recent     → orders service\nGET /payments/methods  → payments service\n\neach with  X-User-Id: 42',
              },
            ],
          },
          {
            title: 'One combined answer',
            caption: 'All three services answer, and the gateway combines their replies into one small response. The phone made one round trip instead of three, which matters on a weak signal. This is **aggregation**, the kind of work a mobile BFF often does.',
            focus: ['mobile', 'gw', 'users', 'orders', 'payments'],
            activeEdges: ['m-gw', 'gw-users', 'gw-orders', 'gw-pay'],
            nodeState: { mobile: { tone: 'ok', note: 'shows the home screen' } },
            packets: [
              { path: ['users', 'gw'], label: '200 OK', tone: 'response' },
              { path: ['orders', 'gw'], label: '200 OK', tone: 'response' },
              { path: ['payments', 'gw'], label: '200 OK', tone: 'response' },
              { path: ['gw', 'mobile'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Combined response to the app',
                content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{\n  "profile": { "name": "Ravi" },\n  "recentOrders": [ { "id": 1001, "status": "shipped" } ],\n  "paymentMethods": [ "UPI" ]\n}',
              },
            ],
          },
          {
            title: 'Too many requests: 429',
            caption: 'Another day, a bug makes Ravi’s app repeat the same call in a tight loop. His 101st request within one minute goes over the limit, so the gateway answers `429 Too Many Requests` itself. The orders service never feels the burst.',
            focus: ['mobile', 'gw'],
            activeEdges: ['m-gw'],
            nodeState: { gw: { tone: 'error', badge: '101 of 100 used' }, mobile: { tone: 'warn', note: 'told to slow down' } },
            packets: [
              { path: ['mobile', 'gw'], label: 'GET /orders/1001' },
              { path: ['gw', 'mobile'], label: '429 Too Many', tone: 'error', delay: 1 },
            ],
            inspect: [
              { label: 'Rate limit', content: 'key:     user 42\nlimit:   100 requests per minute\nused:    101   →  rejected' },
              { label: 'HTTP response', content: 'HTTP/1.1 429 Too Many Requests\nRetry-After: 23' },
            ],
          },
          {
            title: 'A bad token is stopped at the door',
            caption: 'Later, a request arrives with an expired token. The auth check fails, and the gateway answers `401 Unauthorized`. No backend service ever sees the request.',
            focus: ['mobile', 'gw', 'auth'],
            activeEdges: ['m-gw', 'gw-auth'],
            nodeState: { gw: { tone: 'error', badge: 'rejected' }, mobile: { tone: 'warn', note: 'asked to log in again' } },
            packets: [
              { path: ['mobile', 'gw'], label: 'GET /orders/1001' },
              { path: ['gw', 'auth'], label: 'verify token', tone: 'data', delay: 1 },
              { path: ['auth', 'gw'], label: 'expired', tone: 'error', delay: 2 },
              { path: ['gw', 'mobile'], label: '401 Unauthorized', tone: 'error', delay: 3 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The gateway checks who you are once, at the door. Each service still decides what you may do.**\n\nOne gateway can also become several. In the **backend for frontend (BFF)** pattern, you run one gateway per kind of client, such as a web BFF and a mobile BFF. Each one shapes responses for its own client. The mobile BFF might combine three calls into one small response for a phone on a weak signal. A BFF is often owned by the team that builds that client.\n\nSam Newman wrote up the pattern in 2015 in [Backends For Frontends](https://samnewman.io/patterns/architectural/bff/). He describes two ways he saw it used. At REA, there was one BFF per kind of client, with separate ones for iOS and Android. At SoundCloud, there was one BFF per kind of user interface, so the iOS and Android listener apps shared a single BFF.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Netflix’s Zuul',
      text: 'Netflix built its own gateway, Zuul, and open-sourced it. The project’s [README](https://github.com/netflix/zuul) describes it as "an L7 application gateway that provides capabilities for dynamic routing, monitoring, resiliency, security, and more". Netflix’s own [notes on how it uses Zuul](https://github.com/Netflix/zuul/wiki/How-We-Use-Zuul-At-Netflix) mention uses such as sending a specific customer or device to a separate cluster for debugging. Another is gradually shifting extra traffic onto a few servers to measure how much they can take.',
    },
    { kind: 'heading', text: 'The gateway as a bottleneck' },
    {
      kind: 'text',
      text: 'Every request passes through the gateway, so it adds a little latency to each one. If it goes down, the whole API goes down with it, like a hotel whose only receptionist has locked the front door and gone home.\n\nIt can also turn into a dumping ground. Once business logic creeps into the gateway, every team needs changes there, and it becomes slow to change. The usual protections:',
    },
    {
      kind: 'list',
      items: [
        '**Run several instances.** Keep the gateway stateless and run several copies behind a load balancer, in more than one data center, just like app servers.',
        '**Keep it thin.** Jobs every service shares, such as auth, limits and routing, belong in the gateway. Business rules belong in the services.',
        '**Protect it from slow services.** A **timeout** gives up on a call to a service after a set time. When a service keeps failing, a **circuit breaker** stops calling it for a short while and answers with an error straight away. Together they stop one slow service from tying up the gateway for everyone ([Circuit breakers and bulkheads](lesson:circuit-breakers-and-bulkheads)).',
        '**Or use a managed gateway.** Cloud providers offer gateway services that they run redundantly for you.',
      ],
    },
    { kind: 'heading', text: 'Load balancer, reverse proxy or gateway?' },
    {
      kind: 'text',
      text: 'These names describe **jobs**, not separate boxes, and the jobs overlap a lot. A layer 7 load balancer is a reverse proxy. Nginx is usually called a reverse proxy, but it load balances too, and with extra modules it can act as an API gateway. Many systems use one product for all three jobs. Larger ones may put a cloud load balancer at the edge with a gateway behind it. Read the table as a guide to emphasis, not a strict classification.',
    },
    {
      kind: 'table',
      columns: ['', 'Load balancer', 'Reverse proxy', 'API gateway'],
      rows: [
        ['Main job', 'Spread traffic across servers, route around failures', 'Front a set of servers and handle shared web tasks', 'Single entry point for many API services'],
        ['Typical extras', 'Health checks, layer 4 or layer 7 routing', 'TLS, compression, static files, caching, buffering', 'Auth, rate limits, transformation, aggregation, API keys'],
        ['Knows about', 'Servers and their health', 'HTTP requests and responses', 'APIs, users and clients'],
        ['Examples', 'Cloud load balancers, HAProxy', 'Nginx, HAProxy, Envoy', 'Amazon API Gateway, Kong, Apigee'],
      ],
    },
    {
      kind: 'think',
      question: 'You run a single web application (one codebase) on three servers. Do you need an API gateway?',
      answer:
        'Probably not. With one application there’s only one place to route to, and the app can handle authentication itself. A load balancer or reverse proxy in front of the three servers covers TLS, health checks and spreading traffic. An API gateway starts to pay off when there are many separate services, or many outside clients with API keys and usage limits. Then you want those jobs handled the same way, in one place.',
    },
  ],
  takeaways: [
    'A **forward proxy** works for clients, for example to apply company access rules and hide client addresses. A **reverse proxy** works for servers.',
    'A reverse proxy handles shared jobs at the front door: TLS termination, compression, static files, caching, buffering slow clients and hiding internal servers.',
    'An **API gateway** is a reverse proxy for APIs: one entry point that routes by path and handles authentication, rate limiting, transformation and aggregation.',
    'A **BFF** is a gateway built for one kind of client.',
    'The gateway sits on every request, so run several stateless instances and keep business logic out of it.',
    'Load balancers, reverse proxies and gateways overlap; one product often does all three jobs.',
  ],
  references: [
    {
      title: 'NGINX Reverse Proxy',
      url: 'https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/',
      source: 'NGINX documentation',
      note: 'Forwarding requests, setting headers such as X-Real-IP, and how response buffering protects app servers from slow clients.',
    },
    {
      title: 'What is Envoy',
      url: 'https://www.envoyproxy.io/docs/envoy/latest/intro/what_is_envoy',
      source: 'Envoy documentation',
      note: 'A tour of what a modern layer 7 proxy does: routing, health checks, load balancing and observability.',
    },
    {
      title: 'Backends For Frontends',
      url: 'https://samnewman.io/patterns/architectural/bff/',
      source: 'Sam Newman',
      note: 'The write-up of the BFF pattern, with the trade-offs of one BFF per client type.',
    },
    {
      title: 'How We Use Zuul At Netflix',
      url: 'https://github.com/Netflix/zuul/wiki/How-We-Use-Zuul-At-Netflix',
      source: 'Netflix (Zuul wiki)',
      note: 'Concrete jobs a gateway does at a large company, beyond simple routing.',
    },
  ],
  explainIt:
    'A proxy is a middleman. A forward proxy acts for clients, like a company proxy that applies access rules to outgoing traffic. A reverse proxy acts for servers: clients connect to it thinking it’s the site, and it terminates TLS, compresses responses, serves static files, buffers slow clients and forwards the rest to private app servers. An API gateway is a reverse proxy built for APIs and the single entry point for many services. It checks authentication and rate limits once, then routes by path, for example `/orders` to the orders service. Because every request passes through it, I’d run several stateless gateway instances behind a load balancer and keep business logic in the services.',
});
