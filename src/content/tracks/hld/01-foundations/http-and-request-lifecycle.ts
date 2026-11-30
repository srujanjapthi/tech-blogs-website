import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'the client',
  kind: 'browser',
  x: 100,
  y: 200,
  info: 'The client. It turns what you typed or clicked into HTTP requests, and turns the responses into a page.',
};

const dns: DiagramNode = {
  id: 'dns',
  label: 'DNS resolver',
  sublabel: 'name → address',
  kind: 'dns',
  x: 290,
  y: 70,
  w: 150,
  info: 'Turns `shop.example.com` into an IP address, as covered in [IP Addresses and DNS](lesson:ip-addresses-and-dns). Often the answer is already cached and this step is skipped.',
};

const server: DiagramNode = {
  id: 'server',
  label: 'Web server',
  sublabel: 'shop.example.com',
  kind: 'server',
  x: 440,
  y: 200,
  w: 150,
  info: 'Accepts connections on port 443, reads HTTP requests, runs the application code and sends HTTP responses.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'products',
  kind: 'database',
  x: 680,
  y: 200,
  info: 'Stores the product catalog. Only the server talks to it.',
};

const tcpClient: DiagramNode = {
  id: 'client',
  label: 'Browser',
  sublabel: 'port 51514',
  kind: 'browser',
  x: 150,
  y: 110,
  info: 'The side that opens the connection. Its operating system picked the temporary port `51514` for this connection.',
};

const tcpServer: DiagramNode = {
  id: 'srv',
  label: 'Web server',
  sublabel: 'port 443',
  kind: 'server',
  x: 650,
  y: 110,
  w: 140,
  info: 'The side that waits for connections. It is **listening** on port 443, ready to accept new connections.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'You now know that a browser sends a request to a server and gets a response back, and how it finds the server’s address. But what do those messages actually look like, and what has to happen before the first one can be sent?\n\nThe answer is **HTTP** (Hypertext Transfer Protocol). It is the set of rules that browsers, apps and servers use to ask for things and answer. In this lesson you will read real HTTP messages. A URL is a full web address, such as `https://shop.example.com/products/42`. Then you will follow one request through its whole life, from typing a URL to seeing the page.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'HTTP', meaning: 'The protocol of the web: a fixed format for requests and responses that any client and server can understand.' },
        { term: 'Method', meaning: 'The verb of a request, saying what the client wants to do: `GET` to read, `POST` to create, and so on.' },
        { term: 'Header', meaning: 'A `Name: value` line of extra information about a message, such as the format of its body.' },
        { term: 'Status code', meaning: 'A three-digit number at the start of every response saying how it went, like `200` or `404`.' },
        { term: 'TCP', meaning: 'Transmission Control Protocol: it gives HTTP a reliable connection, delivering bytes complete and in order.' },
        { term: 'Round trip (RTT)', meaning: 'The time for a message to reach the other side and a reply to come back. Many steps in this lesson cost one round trip each.' },
      ],
    },
    { kind: 'heading', text: 'Anatomy of an HTTP message' },
    {
      kind: 'text',
      text: 'Every HTTP message has the same three parts. A **start line** says what this message is. **Headers** add details, one per line. Then comes an empty line, followed by an optional **body** with the actual data. Here is a request that places an order:',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'Request: start line (method, path, version), headers, blank line, body',
      code: 'POST /orders HTTP/1.1\nHost: shop.example.com\nContent-Type: application/json\nAccept: application/json\nAuthorization: Bearer eyJhbGciOiJIUzI1NiJ9...\nContent-Length: 32\n\n{"productId": 42, "quantity": 2}',
    },
    {
      kind: 'text',
      text: 'The start line holds the **method** (`POST`), the **path** of the thing being acted on (`/orders`) and the protocol version. The `Host` header names the site, because one server can host many sites. `Content-Type` says the body is JSON. A byte is 8 bits, enough for one character of plain text. `Content-Length` says the body is 32 bytes long, so the server knows where the message ends. `Authorization` carries a token that proves who is placing the order (see [Access Tokens, Refresh Tokens and JWT](lesson:access-and-refresh-tokens)). The response has the same shape:',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'Response: status line (version, status code, reason), headers, blank line, body',
      code: 'HTTP/1.1 201 Created\nLocation: /orders/9001\nContent-Type: application/json\nContent-Length: 33\n\n{"id": 9001, "status": "pending"}',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'These examples use HTTP/1.1, which is plain text and easy to read. Newer versions, HTTP/2 and HTTP/3, send the same information in a compact binary form. That means bytes laid out for machines rather than readable text. The methods, headers and status codes still mean exactly the same thing. More on versions at the end of the lesson.',
    },
    { kind: 'heading', text: 'The full journey of a request' },
    {
      kind: 'text',
      text: 'What happens when you type `https://shop.example.com/products/42` and press Enter? Several separate conversations happen before the page appears. Step through them one at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From URL to rendered page',
        width: 800,
        height: 300,
        nodes: [browser, dns, server, db],
        edges: [
          { id: 'b-d', from: 'browser', to: 'dns' },
          { id: 'b-s', from: 'browser', to: 'server' },
          { id: 's-db', from: 'server', to: 'db' },
        ],
        steps: [
          {
            title: 'You enter a URL',
            caption: 'The browser splits the URL into parts. The scheme `https` means "use an encrypted connection", on port 443 unless another port is given. Encrypted data is scrambled so only the browser and the server can read it. The host says which server, and the path says which page.',
            focus: ['browser'],
            inspect: [
              {
                label: 'URL parts',
                content: 'https://shop.example.com/products/42\n\nscheme  https  (encrypted, default port 443)\nhost    shop.example.com\npath    /products/42',
              },
            ],
          },
          {
            title: 'Look up the address',
            caption: 'To connect, the browser needs the server’s IP address, so it asks DNS (the previous lesson). If the answer is already cached, this step and the next are skipped.',
            focus: ['browser', 'dns'],
            activeEdges: ['b-d'],
            packets: [{ path: ['browser', 'dns'], label: 'shop.example.com?' }],
          },
          {
            title: 'DNS answers',
            caption: 'The resolver replies with the address. Now the browser knows where to connect: `203.0.113.10`, port `443`.',
            focus: ['browser', 'dns'],
            activeEdges: ['b-d'],
            nodeState: { browser: { badge: '203.0.113.10' } },
            packets: [{ path: ['dns', 'browser'], label: '203.0.113.10', tone: 'response' }],
          },
          {
            title: 'Open a TCP connection',
            caption: 'Before any HTTP is sent, browser and server open a **TCP connection** with three short messages: SYN, SYN-ACK, ACK. This costs one full round trip. The next diagram slows it down.',
            focus: ['browser', 'server'],
            activeEdges: ['b-s'],
            nodeState: { browser: { badge: 'connecting' }, server: { badge: 'connecting' } },
            packets: [
              { path: ['browser', 'server'], label: 'SYN' },
              { path: ['server', 'browser'], label: 'SYN-ACK', tone: 'response', delay: 1 },
              { path: ['browser', 'server'], label: 'ACK', delay: 2 },
            ],
          },
          {
            title: 'Set up encryption (TLS)',
            caption: 'Because the URL is `https`, the two sides now run a **TLS handshake** over the new connection. They agree on encryption keys, the secret values used to scramble and unscramble data, and check the server’s identity. With TLS 1.3 this costs one more round trip. The next lesson, [HTTPS and TLS](lesson:https-and-tls), walks through it.',
            focus: ['browser', 'server'],
            activeEdges: ['b-s'],
            nodeState: { browser: { badge: 'TCP open' }, server: { badge: 'TCP open' } },
            packets: [
              { path: ['browser', 'server'], label: 'TLS hello' },
              { path: ['server', 'browser'], label: 'TLS hello', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Send the HTTP request',
            caption: 'Only now does the actual HTTP request travel, encrypted, over the connection. It asks for the product page.',
            focus: ['browser', 'server'],
            activeEdges: ['b-s'],
            nodeState: { browser: { badge: 'encrypted', note: 'waiting…' } },
            packets: [{ path: ['browser', 'server'], label: 'GET /products/42' }],
            inspect: [
              {
                label: 'HTTP request',
                content: 'GET /products/42 HTTP/1.1\nHost: shop.example.com\nAccept: text/html\nAccept-Language: en',
              },
            ],
          },
          {
            title: 'The server picks the code to run',
            caption: 'The web server reads the method and path, and **routes** the request to the code that handles `GET /products/:id`. That function is called the **handler**, and it needs the product’s details.',
            focus: ['server'],
            nodeState: { server: { tone: 'busy', badge: 'routing' }, browser: { note: 'waiting…' } },
            inspect: [{ label: 'Route matched', content: 'GET /products/:id   ->  showProduct(id = 42)' }],
          },
          {
            title: 'The server queries the database',
            caption: 'The handler asks the database for product 42.',
            focus: ['server', 'db'],
            activeEdges: ['s-db'],
            nodeState: { server: { tone: 'busy', badge: 'working' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['server', 'db'], label: 'SELECT …', tone: 'data' }],
            inspect: [{ label: 'SQL query', content: 'SELECT id, name, price_cents\nFROM products\nWHERE id = 42;' }],
          },
          {
            title: 'The database returns the row',
            caption: 'The database finds the row and sends it back.',
            focus: ['server', 'db'],
            activeEdges: ['s-db'],
            nodeState: { db: { tone: 'ok', badge: '1 row' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['db', 'server'], label: '1 row', tone: 'data' }],
            inspect: [{ label: 'Row returned', content: 'id | name         | price_cents\n---+--------------+------------\n42 | Desk lamp    | 3499' }],
          },
          {
            title: 'The server sends the response',
            caption: 'HTML is the language web pages are written in, and a template is a page with blanks for the data. The server fills an HTML template with the product data and sends it back with status `200 OK`. Caches are saved copies kept by the browser or by servers along the way. The `Cache-Control` header says caches may reuse this response for 60 seconds.',
            focus: ['browser', 'server'],
            activeEdges: ['b-s'],
            packets: [{ path: ['server', 'browser'], label: '200 OK + HTML', tone: 'response' }],
            inspect: [
              {
                label: 'HTTP response',
                content: 'HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\nCache-Control: max-age=60\n\n<!doctype html>\n<html> … Desk lamp, $34.99 … </html>',
              },
            ],
          },
          {
            title: 'The browser renders the page',
            caption: 'The browser reads the HTML and starts drawing the page. While reading, it finds other files it also needs: a stylesheet, a script and the product photo. The stylesheet says how the page looks, and the script is code that runs in the page.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'busy', badge: 'rendering' } },
            inspect: [
              {
                label: 'Found in the HTML',
                content: '<link rel="stylesheet" href="/app.css">\n<script src="/app.js"></script>\n<img src="/img/lamp.jpg">',
              },
            ],
          },
          {
            title: 'More requests, same connection',
            caption: 'Each file is another HTTP request. They reuse the connection that is already open, so there is no new DNS lookup, TCP handshake or TLS handshake. When the last one arrives, the page is complete.',
            focus: ['browser', 'server'],
            activeEdges: ['b-s'],
            nodeState: { browser: { tone: 'ok', badge: 'page shown' } },
            packets: [
              { path: ['browser', 'server'], label: 'GET /app.css' },
              { path: ['browser', 'server'], label: 'GET /app.js', delay: 0.4 },
              { path: ['server', 'browser'], label: '200 OK', tone: 'response', delay: 1 },
              { path: ['server', 'browser'], label: '200 OK', tone: 'response', delay: 1.4 },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Count the round trips before the first byte of the page arrives, when nothing is cached or already open: DNS (one or more), TCP (one), TLS (one), then the request itself (one). Between a phone and a server on another continent, a round trip can take 100–150 ms, so setup alone can cost several hundred milliseconds. This is why connection reuse matters so much, and why later lessons move servers closer to users.',
    },
    { kind: 'heading', text: 'Opening a connection: the TCP handshake' },
    {
      kind: 'text',
      text: 'HTTP/1.1 and HTTP/2 run on top of **TCP**. The internet itself only moves individual packets, and packets can be lost, duplicated or arrive out of order. TCP hides all of that. It gives every byte it sends a number, called a **sequence number**. It resends anything that goes missing. It hands the bytes to the program complete and in order. Before it can do that, both sides must agree to open a connection and tell each other their starting numbers.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The TCP three-way handshake',
        width: 800,
        height: 220,
        nodes: [tcpClient, tcpServer],
        edges: [{ id: 'c-s', from: 'client', to: 'srv' }],
        steps: [
          {
            title: 'The server is listening',
            caption: 'The server program has told its operating system to accept connections on port 443. It is in the `LISTEN` state. The browser has no connection yet.',
            nodeState: { client: { badge: 'CLOSED' }, srv: { badge: 'LISTEN' } },
          },
          {
            title: 'SYN: "let’s talk"',
            caption: 'A **segment** is TCP’s name for one packet of its data. A flag is an on/off marker in a segment’s header. The browser sends a segment with the **SYN** (synchronize) flag set, plus its starting sequence number. Real starting numbers are chosen at random. We use 1000 to keep it readable.',
            activeEdges: ['c-s'],
            nodeState: { client: { tone: 'busy', badge: 'SYN-SENT' }, srv: { badge: 'LISTEN' } },
            packets: [{ path: ['client', 'srv'], label: 'SYN seq=1000' }],
            inspect: [{ label: 'TCP segment', content: 'src port 51514  ->  dst port 443\nflags  SYN\nseq    1000   (browser’s starting number)' }],
          },
          {
            title: 'SYN-ACK: "OK, and here is mine"',
            caption: 'The server replies with both flags: **ACK** confirms it received the SYN, and its own **SYN** carries the server’s starting number. `ack=1001` means "I have everything up to 1000; send 1001 next".',
            activeEdges: ['c-s'],
            nodeState: { client: { tone: 'busy', badge: 'SYN-SENT' }, srv: { tone: 'busy', badge: 'SYN-RECEIVED' } },
            packets: [{ path: ['srv', 'client'], label: 'SYN-ACK', tone: 'response' }],
            inspect: [{ label: 'TCP segment', content: 'src port 443  ->  dst port 51514\nflags  SYN, ACK\nseq    5000   (server’s starting number)\nack    1001' }],
          },
          {
            title: 'ACK: "got it"',
            caption: 'The browser confirms the server’s number with an **ACK**. As soon as it sends this, the browser considers the connection open. The server does too once the ACK arrives.',
            activeEdges: ['c-s'],
            nodeState: { client: { tone: 'ok', badge: 'ESTABLISHED' }, srv: { tone: 'ok', badge: 'ESTABLISHED' } },
            packets: [{ path: ['client', 'srv'], label: 'ACK ack=5001' }],
            inspect: [{ label: 'TCP segment', content: 'src port 51514  ->  dst port 443\nflags  ACK\nseq    1001\nack    5001' }],
          },
          {
            title: 'The request can leave immediately',
            caption: 'The browser does not wait for anything else. It can send data right after its ACK. Here that data is the HTTP request. In a real `https` connection, the TLS handshake would go first.',
            activeEdges: ['c-s'],
            nodeState: { client: { badge: 'ESTABLISHED', note: 'waiting for the response' }, srv: { badge: 'ESTABLISHED' } },
            packets: [{ path: ['client', 'srv'], label: 'GET /products/42' }],
          },
          {
            title: 'The response comes back',
            caption: 'The server answers over the same connection. TCP on each side acknowledges what it receives and quietly resends anything that was lost.',
            activeEdges: ['c-s'],
            nodeState: { client: { tone: 'ok', badge: 'ESTABLISHED' }, srv: { badge: 'ESTABLISHED' } },
            packets: [{ path: ['srv', 'client'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'What the handshake cost',
            caption: 'The request could not leave until the SYN-ACK came back: one full round trip spent before any HTTP. With a 100 ms round trip, the first byte of the response arrives at 200 ms at the earliest, plus the server’s processing time.',
            nodeState: { client: { note: '1 round trip before the request' } },
            inspect: [
              {
                label: 'Timeline (round trip = 100 ms)',
                content: '  0 ms  browser sends SYN\n 50 ms  server gets SYN, sends SYN-ACK\n100 ms  browser gets SYN-ACK, sends ACK + request\n150 ms  server gets the request\n200 ms  response arrives (plus processing time)',
              },
            ],
          },
          {
            title: 'Reuse the connection',
            caption: 'The next request goes over the same connection with no new handshake. HTTP/1.1 keeps connections open by default for exactly this reason. This is called a **persistent** or **keep-alive** connection.',
            activeEdges: ['c-s'],
            nodeState: { client: { tone: 'ok', badge: 'reused' }, srv: { tone: 'ok', badge: 'reused' } },
            packets: [
              { path: ['client', 'srv'], label: 'GET /app.css' },
              { path: ['srv', 'client'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Methods: what the client wants to do' },
    {
      kind: 'text',
      text: 'Two properties of methods matter a lot when things go wrong. A method is **safe** if it only reads and does not change anything on the server. A method is **idempotent** if sending the same request twice has the same effect on the server as sending it once. The *response* can differ: deleting an order a second time may return `404`, but the order is gone either way.\n\nIn the table, a **resource** is the thing a URL names, such as order `9001` or user `42`. Picture a checkout: reading your cart is safe, pressing "Pay" is not, and pressing it twice must not charge you twice.',
    },
    {
      kind: 'table',
      columns: ['Method', 'Typical use', 'Safe', 'Idempotent'],
      rows: [
        ['`GET`', 'Read a resource: `GET /orders/9001`', 'Yes', 'Yes'],
        ['`POST`', 'Create something or trigger an action: `POST /orders`', 'No', 'No: two requests can create two orders'],
        ['`PUT`', 'Replace a resource with the body sent: `PUT /users/42/address`', 'No', 'Yes: replacing with the same data twice leaves the same result'],
        ['`PATCH`', 'Change part of a resource: `PATCH /orders/9001`', 'No', 'Not guaranteed: "set quantity to 2" is, "add 1 to quantity" is not'],
        ['`DELETE`', 'Remove a resource: `DELETE /orders/9001`', 'No', 'Yes'],
      ],
    },
    {
      kind: 'think',
      question: 'Your app sends `POST /orders`, and the connection drops before any response arrives. Should the app automatically send the request again?',
      answer:
        'Not blindly. The server may have received the request and created the order before the connection dropped. `POST` is not idempotent, so sending it again could create a second order and charge the customer twice. A common fix is for the client to attach a unique ID to the request, often in an `Idempotency-Key` header. The server can then recognize a repeat and return the first result instead of acting twice.\n\nStripe’s payments API works this way. Its `POST` requests accept an `Idempotency-Key` header, and a retry with the same key gets back the saved result of the first request ([Stripe docs](https://docs.stripe.com/api/idempotent_requests)). For a `GET`, `PUT` or `DELETE`, retrying is much safer. You will see this again in [Delivery Guarantees and Idempotency](lesson:delivery-guarantees-and-idempotency).',
    },
    { kind: 'heading', text: 'Status codes: how it went' },
    {
      kind: 'text',
      text: 'The first digit of the status code gives the category, so a client can react sensibly even to a code it does not know.',
    },
    {
      kind: 'table',
      columns: ['Code', 'Name', 'Meaning'],
      rows: [
        ['1xx', 'Informational', 'Rarely seen directly. `101 Switching Protocols` is used when a connection upgrades, for example to a WebSocket (a two-way connection that stays open; see [Real-Time](lesson:real-time-communication)).'],
        ['`200`', 'OK', 'Success; the body holds the result.'],
        ['`201`', 'Created', 'A new resource was created; `Location` usually says where it is.'],
        ['`204`', 'No Content', 'Success, with nothing to send back (common for `DELETE`).'],
        ['`301`', 'Moved Permanently', 'The resource has a new URL for good; `Location` gives it.'],
        ['`302`', 'Found', 'A temporary redirect to the URL in `Location`.'],
        ['`304`', 'Not Modified', 'Sent when the client asks "has this changed since my copy?" and it has not, so no body is needed.'],
        ['`400`', 'Bad Request', 'The request is malformed or invalid, such as broken JSON.'],
        ['`401`', 'Unauthorized', 'Despite the name, this means *not authenticated*: the server does not know who you are, because credentials (a password or token proving identity) are missing or invalid.'],
        ['`403`', 'Forbidden', 'The server knows who you are, but you are not allowed to do this.'],
        ['`404`', 'Not Found', 'Nothing exists at this URL.'],
        ['`409`', 'Conflict', 'The request conflicts with the current state, such as creating a username that is taken.'],
        ['`429`', 'Too Many Requests', 'The client is sending too fast. See [Rate Limiting](lesson:rate-limiting).'],
        ['`500`', 'Internal Server Error', 'Something failed on the server, often a bug.'],
        ['`502`', 'Bad Gateway', 'A server in the middle (such as a proxy, a server that forwards requests on to other servers; see [Reverse Proxies](lesson:reverse-proxies-and-api-gateways)) got an invalid response from the server behind it.'],
        ['`503`', 'Service Unavailable', 'The server cannot handle the request right now, for example when overloaded or under maintenance.'],
        ['`504`', 'Gateway Timeout', 'A server in the middle gave up waiting for the server behind it.'],
      ],
    },
    { kind: 'heading', text: 'Headers you will see everywhere' },
    {
      kind: 'table',
      columns: ['Header', 'Sent in', 'What it does', 'Example'],
      rows: [
        ['`Host`', 'Request', 'Names the site; required in HTTP/1.1', '`Host: shop.example.com`'],
        ['`Content-Type`', 'Both', 'The format of the body', '`Content-Type: application/json`'],
        ['`Accept`', 'Request', 'The formats the client would like back', '`Accept: application/json`'],
        ['`Authorization`', 'Request', 'Credentials proving who the client is. See [Access Tokens, Refresh Tokens and JWT](lesson:access-and-refresh-tokens)', '`Authorization: Bearer eyJhbGci...`'],
        ['`Cache-Control`', 'Both', 'Whether and for how long a response may be cached', '`Cache-Control: max-age=3600` or `no-store`'],
        ['`Set-Cookie`', 'Response', 'Asks the browser to store a small named value (a cookie). `HttpOnly` means JavaScript running in the page cannot read it; `Secure` means it is only sent over HTTPS', '`Set-Cookie: session=7f3a9c; HttpOnly; Secure`'],
        ['`Cookie`', 'Request', 'The browser sends stored cookies back on later requests to that site', '`Cookie: session=7f3a9c`'],
        ['`Location`', 'Response', 'Where to go next (redirects), or the URL of something just created', '`Location: /orders/9001`'],
        ['`Accept-Encoding`', 'Request', 'The compression formats the client can undo. Text such as HTML and JSON often shrinks to a fraction of its size', '`Accept-Encoding: gzip, br`'],
        ['`Content-Encoding`', 'Response', 'How the body was compressed, here with Brotli (`br`); `gzip` is the older, universal choice', '`Content-Encoding: br`'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'HTTP itself does not remember anything between requests. Each request stands on its own. Cookies and the `Authorization` header are how a server recognizes the same user from one request to the next. You will see why this matters for scaling in [Stateless Services and Sessions](lesson:stateless-services-and-sessions).',
    },
    { kind: 'heading', text: 'HTTP/1.1, HTTP/2 and HTTP/3' },
    {
      kind: 'text',
      text: 'The meaning of HTTP has stayed the same for decades, but the way messages travel has changed to make pages load faster.\n\nIn practice, **HTTP/1.1** handles one request at a time on a connection, and responses come back in order. A slow response blocks everything queued behind it. This is called **head-of-line blocking**. To fetch files in parallel, browsers open several connections to the same site, commonly up to six.\n\n**HTTP/2** splits messages into binary frames. It sends many requests at the same time over a single TCP connection, which is called **multiplexing**. Each request travels as an independent **stream**, so a slow response no longer blocks the others at the HTTP level. It also compresses headers. But TCP still delivers bytes strictly in order. If one packet is lost, every stream on that connection waits until it is resent.\n\n**HTTP/3** runs over **QUIC**, a newer transport built on UDP. UDP is a simpler protocol than TCP: it sends individual packets without guaranteeing delivery or order. QUIC handles each stream separately, so a lost packet only delays the stream it belongs to. It also builds in TLS 1.3 and combines the connection and encryption handshakes, so a new connection needs one round trip instead of two.',
    },
    {
      kind: 'table',
      columns: ['Aspect', 'HTTP/1.1', 'HTTP/2', 'HTTP/3'],
      rows: [
        ['Runs over', 'TCP', 'TCP', 'QUIC (over UDP)'],
        ['Message format', 'Text', 'Binary frames', 'Binary frames'],
        ['Requests at once on one connection', 'One', 'Many (multiplexed streams)', 'Many (independent streams)'],
        ['Header compression', 'No', 'Yes', 'Yes'],
        ['A lost packet delays', 'That connection', 'Every stream on the connection', 'Only the affected stream'],
        ['Encryption', 'Optional', 'In practice always TLS (browsers require it)', 'Always (TLS 1.3 built in)'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'HTTP/3 at scale',
      text: 'In 2020, Facebook’s engineering team wrote that more than 75 percent of its internet traffic used QUIC and HTTP/3. Tail latency is the time taken by the slowest requests. Compared with HTTP/2, Facebook measured 6 percent fewer request errors and 20 percent lower tail latency for data requests from its app. It also saw fewer video stalls ([Engineering at Meta](https://engineering.fb.com/2020/10/21/networking-traffic/how-facebook-is-bringing-quic-to-billions/)). Independent streams help most on connections that lose packets, such as a phone on a busy mobile network.',
    },
  ],
  takeaways: [
    'An HTTP message is a start line, headers, a blank line and an optional body. Requests carry a method and path. Responses carry a status code.',
    '`GET` is safe and idempotent. `PUT` and `DELETE` are idempotent. `POST` is neither, and `PATCH` is not guaranteed to be idempotent. This decides what is safe to retry.',
    'Status codes: 2xx success, 3xx go elsewhere, 4xx the client’s mistake, 5xx the server’s failure.',
    'Before the first HTTPS request: DNS lookup, TCP handshake (SYN, SYN-ACK, ACK: one round trip), then the TLS handshake. Reusing connections avoids paying this again.',
    'HTTP/2 multiplexes many requests over one TCP connection. HTTP/3 runs over QUIC on UDP, so one lost packet only delays its own stream.',
  ],
  explainIt:
    'When I load a page over HTTPS, the browser first looks up the host name with DNS. Then it opens a TCP connection with the three-way handshake (SYN, SYN-ACK, ACK), which costs one round trip. Then it does a TLS handshake. Only then does it send an HTTP request: a start line with the method and path, headers like Host and Accept, and maybe a body. The server routes it to the right code, which may query a database. It replies with a status line such as 200 OK, headers like Content-Type and Cache-Control, and the body. Further requests reuse the open connection, and with HTTP/2 or HTTP/3 many requests share it at once.',
  references: [
    {
      title: 'RFC 9110: HTTP Semantics',
      url: 'https://www.rfc-editor.org/rfc/rfc9110',
      source: 'IETF',
      note: 'The authoritative definition of methods, status codes and headers, for every HTTP version.',
    },
    {
      title: 'RFC 9293: Transmission Control Protocol (TCP)',
      url: 'https://www.rfc-editor.org/rfc/rfc9293',
      source: 'IETF',
      note: 'The current TCP specification, including the three-way handshake. Reference level.',
    },
    {
      title: 'RFC 9114: HTTP/3',
      url: 'https://www.rfc-editor.org/rfc/rfc9114',
      source: 'IETF',
      note: 'How HTTP maps onto QUIC streams. Read after the lesson, for detail.',
    },
    {
      title: 'How Facebook is bringing QUIC to billions',
      url: 'https://engineering.fb.com/2020/10/21/networking-traffic/how-facebook-is-bringing-quic-to-billions/',
      source: 'Engineering at Meta',
      note: 'A real migration to HTTP/3 with measured results.',
    },
  ],
});
