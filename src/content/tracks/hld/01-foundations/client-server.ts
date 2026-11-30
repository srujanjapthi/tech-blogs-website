import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'the client',
  kind: 'browser',
  x: 110,
  y: 150,
  info: 'The **client**: the program that asks for something. Here it is a web browser, but a mobile app or another server plays the same role.',
};

const server: DiagramNode = {
  id: 'server',
  label: 'App server',
  sublabel: 'runs your code',
  kind: 'server',
  x: 400,
  y: 150,
  w: 140,
  info: 'The **server**: a program that waits for requests, runs your application code, and sends back a response.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'stores data',
  kind: 'database',
  x: 690,
  y: 150,
  info: 'Where data lives permanently. Only the server talks to it. The browser never does.',
};

const edges = [
  { id: 'b-s', from: 'browser', to: 'server' },
  { id: 's-d', from: 'server', to: 'db' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Every app you use, from a search engine to a chat app, is built on one simple conversation. One program **asks** for something, and another program **answers**. The one asking is the **client**. The one answering is the **server**.\n\nIn this lesson we follow a single request from start to finish, one step at a time, so you can see exactly who talks to whom and what they say.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'Think of a restaurant. You (the client) place an order with the kitchen (the server). The kitchen fetches ingredients from the pantry (the database), cooks, and sends your dish back. You never walk into the pantry yourself. You only talk to the kitchen.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Client', meaning: 'The program that starts the conversation by sending a request: a browser, a mobile app, or even another server.' },
        { term: 'Server', meaning: 'A program that listens for requests, does the work, and sends a response. It usually runs on a machine in a data center: a building full of computers with reliable power, cooling and fast network connections.' },
        { term: 'Request', meaning: 'The message the client sends: *what* it wants (for example "the profile of user 42").' },
        { term: 'Response', meaning: 'The message the server sends back: a **status code** saying how it went, plus any data.' },
        { term: 'Database', meaning: 'Software that stores data permanently and lets the server look it up quickly.' },
      ],
    },
    { kind: 'heading', text: 'One request, start to finish' },
    {
      kind: 'text',
      text: 'Let’s watch what happens when you open someone’s profile page. Use **Next** and **Back** to move one step at a time. Under each step you can see the exact data being sent at that moment.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Loading a user profile',
        width: 800,
        height: 300,
        nodes: [browser, server, db],
        edges,
        steps: [
          {
            title: 'You click "View profile"',
            caption: 'The browser needs data it doesn’t have, so it prepares a **request** in a standard format called HTTP (see [HTTP and the Request Lifecycle](lesson:http-and-request-lifecycle)). The first line says *what* it wants: `GET` means "give me", and the path `/users/42` names user 42. The `Host` line says *where* to send it.',
            focus: ['browser'],
            inspect: [{ label: 'HTTP request (being built)', content: 'GET /users/42 HTTP/1.1\nHost: api.example.com\nAccept: application/json' }],
          },
          {
            title: 'The request travels to the server',
            caption: 'The request crosses the network and arrives at the server. The browser now waits. It can’t do anything with the page until an answer comes back.',
            focus: ['browser', 'server'],
            activeEdges: ['b-s'],
            nodeState: { browser: { note: 'waiting…' } },
            packets: [{ path: ['browser', 'server'], label: 'GET /users/42' }],
          },
          {
            title: 'The server runs your code',
            caption: 'The server reads the request, sees the path `/users/42`, and runs the code for "get a user". That code needs data the server doesn’t keep in memory.',
            focus: ['server'],
            nodeState: { server: { tone: 'busy', badge: 'working' }, browser: { note: 'waiting…' } },
          },
          {
            title: 'The server asks the database',
            caption: 'The server sends a **query** to the database. A query is a question written in SQL, the language most databases understand. Notice that the server is now a *client* of the database. Being a client or a server is a role, not a kind of machine.',
            focus: ['server', 'db'],
            activeEdges: ['s-d'],
            nodeState: { browser: { note: 'waiting…' } },
            packets: [{ path: ['server', 'db'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL query', content: 'SELECT id, name, plan\nFROM users\nWHERE id = 42;' }],
          },
          {
            title: 'The database returns the row',
            caption: 'The database finds the matching row and sends it back to the server. This kind of database stores data in tables, much like a spreadsheet. Each row is one record (one user). Each column is one field, such as `id`, `name` or `plan`.',
            focus: ['server', 'db'],
            activeEdges: ['s-d'],
            nodeState: { db: { tone: 'ok', badge: '1 row' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['db', 'server'], label: '1 row', tone: 'data' }],
            inspect: [{ label: 'Row returned', content: 'id | name | plan\n---+------+-----\n42 | Asha | pro' }],
          },
          {
            title: 'The server builds a response',
            caption: 'JSON is a common text format for data. The server turns the row into JSON and wraps it in a **response**. The first line holds the **status code**: `200 OK` means everything worked.',
            focus: ['server'],
            nodeState: { server: { tone: 'busy', badge: 'formatting' }, browser: { note: 'waiting…' } },
            inspect: [
              {
                label: 'HTTP response',
                content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "id": 42, "name": "Asha", "plan": "pro" }',
              },
            ],
          },
          {
            title: 'The response travels back',
            caption: 'The response crosses the network back to the browser, the same way the request came.',
            focus: ['browser', 'server'],
            activeEdges: ['b-s'],
            packets: [{ path: ['server', 'browser'], label: '200 OK + JSON', tone: 'response' }],
          },
          {
            title: 'The browser shows the profile',
            caption: 'The browser reads the status code, sees success, and uses the JSON to draw the page. One click, one full round trip: client → server → database → server → client.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'ok', badge: '200 OK', note: 'shows Asha’s profile' } },
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why doesn’t the browser just ask the database directly? It would save a step.',
      answer:
        'Because the browser runs on the user’s device, and anyone can inspect or change what it sends. If it could talk to the database, it would need the database password, and so would everyone. The server sits in between to **protect the data** and **enforce the rules**. It decides who may see what, which changes are valid, and what to do when something goes wrong.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Payment providers build their APIs around the same rule. Stripe’s documentation says only its *publishable* keys are safe to put in code on the user’s device, such as a web page or a mobile app. Those keys cannot do sensitive things such as creating charges. The keys that can move money must stay on your own servers ([Stripe docs: API keys](https://docs.stripe.com/keys)).',
    },
    { kind: 'heading', text: 'When something goes wrong' },
    {
      kind: 'text',
      text: 'Not every request succeeds. The status code is how the server tells the client what happened, so the client can react sensibly. Step through what happens when you ask for a user that doesn’t exist.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Asking for a user that doesn’t exist',
        width: 800,
        height: 300,
        nodes: [browser, server, db],
        edges,
        steps: [
          {
            title: 'Request for user 999',
            caption: 'Same as before, but this time the browser asks for user `999`.',
            focus: ['browser', 'server'],
            activeEdges: ['b-s'],
            packets: [{ path: ['browser', 'server'], label: 'GET /users/999' }],
            inspect: [{ label: 'HTTP request', content: 'GET /users/999 HTTP/1.1\nHost: api.example.com' }],
          },
          {
            title: 'The server queries the database',
            caption: 'The server runs the same code and asks the database for that row.',
            focus: ['server', 'db'],
            activeEdges: ['s-d'],
            packets: [{ path: ['server', 'db'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL query', content: 'SELECT id, name, plan\nFROM users\nWHERE id = 999;' }],
          },
          {
            title: 'No matching row',
            caption: 'The database works fine. It just has nothing to return. An empty result is a normal answer, not a crash.',
            focus: ['server', 'db'],
            activeEdges: ['s-d'],
            nodeState: { db: { badge: '0 rows' } },
            packets: [{ path: ['db', 'server'], label: '0 rows', tone: 'data' }],
          },
          {
            title: 'The server answers 404',
            caption: 'The server decides this means "not found" and replies with status `404`. The client asked for something that doesn’t exist. The server itself is fine.',
            focus: ['browser', 'server'],
            activeEdges: ['b-s'],
            packets: [{ path: ['server', 'browser'], label: '404 Not Found', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 404 Not Found\nContent-Type: application/json\n\n{ "error": "User not found" }' }],
          },
          {
            title: 'The browser shows a helpful message',
            caption: 'Because the status code is clear, the browser can show "This user doesn’t exist" instead of a broken page.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'warn', badge: '404', note: 'shows "user not found"' } },
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Status codes are grouped by their first digit. You will meet these again in the HTTP lesson.',
      columns: ['Range', 'Meaning', 'Example'],
      rows: [
        ['2xx', 'Success', '`200 OK`: here is what you asked for'],
        ['3xx', 'Look elsewhere', '`301 Moved Permanently`: the page has a new address'],
        ['4xx', 'The client made a mistake', '`404 Not Found`, or `401 Unauthorized`: you need to log in first'],
        ['5xx', 'The server failed', '`500 Internal Server Error`: a bug or crash on the server'],
      ],
    },
    { kind: 'heading', text: 'Clients come in many shapes' },
    {
      kind: 'text',
      text: 'A client is anything that sends a request. The server doesn’t care whether the request came from a laptop, a phone, or another program. It only cares that the request is well formed and allowed.',
    },
    {
      kind: 'list',
      items: [
        '**Web browsers** request pages, images and data.',
        '**Mobile apps** request data from the same servers, usually as JSON.',
        '**Other servers** act as clients when they call a payment provider, an email service or a database.',
        '**Command-line tools and scripts** send requests too. `curl`, for example, is a text-only program you run in a terminal to send a request and print the response.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Opening a single modern web page usually triggers dozens of requests. The first one fetches the HTML, which is the page’s text and structure. More requests follow for stylesheets, scripts, fonts, images and data. Stylesheets describe how the page looks, and scripts are code that runs in the browser.\n\nThe HTTP Archive regularly loads and measures a large sample of public websites. Its 2024 Web Almanac reported that the median page makes 71 requests on desktop and 66 on mobile ([Web Almanac 2024](https://almanac.httparchive.org/en/2024/page-weight)). Each one is a client-server exchange like the one above. That is why the number and size of requests matter for speed.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'We skipped two questions on purpose: how does the browser find the server’s address, and what exactly is the format of these messages? Those are the next lessons: [IP addresses and DNS](lesson:ip-addresses-and-dns), then [HTTP](lesson:http-and-request-lifecycle).',
    },
  ],
  takeaways: [
    'A **client** sends a request. A **server** does the work and sends a response.',
    'Client and server are **roles**: an app server is a server to the browser and a client to the database.',
    'Every response carries a **status code**: 2xx success, 4xx client mistake, 5xx server failure.',
    'Clients never talk to the database directly. The server protects the data and enforces the rules.',
    'One click can mean a full round trip: client → server → database → server → client.',
  ],
  explainIt:
    'When I open a profile, my browser, the client, sends a request like `GET /users/42` to the server. The server runs the code for that path and queries the database for user 42. It turns the row it gets back into a JSON response with a status code: `200 OK` if it worked, `404` if the user doesn’t exist. The browser never touches the database directly, because the server protects the data and decides who can see what.',
  references: [
    {
      title: 'Overview of HTTP',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview',
      source: 'MDN Web Docs',
      note: 'A clear, beginner-level tour of clients, servers, requests and responses.',
    },
    {
      title: 'Page Weight (The 2024 Web Almanac)',
      url: 'https://almanac.httparchive.org/en/2024/page-weight',
      source: 'HTTP Archive',
      note: 'Measured data on how many requests and bytes real web pages use.',
    },
    {
      title: 'API keys',
      url: 'https://docs.stripe.com/keys',
      source: 'Stripe documentation',
      note: 'A real example of which secrets may live in the client and which must stay on the server.',
    },
  ],
});
