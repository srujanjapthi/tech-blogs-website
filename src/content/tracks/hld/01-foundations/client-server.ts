import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'the client',
  kind: 'browser',
  x: 110,
  y: 150,
  info: 'The **client**: the program that asks for something. Here it’s Ravi’s web browser, but a mobile app or another server plays the same role.',
};

const server: DiagramNode = {
  id: 'server',
  label: 'App server',
  sublabel: 'runs your code',
  kind: 'server',
  x: 400,
  y: 150,
  w: 140,
  info: 'The **server**: a program that waits for requests, runs your application code and sends back a response. In the restaurant, it’s the counter and the kitchen.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'stores data',
  kind: 'database',
  x: 690,
  y: 150,
  info: 'Where data lives permanently, like the storeroom. Only the server talks to it. The browser never does.',
};

const edges = [
  { id: 'b-s', from: 'browser', to: 'server' },
  { id: 's-d', from: 'server', to: 'db' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Ravi opens a website and clicks **View profile** next to his friend Asha’s name. Half a second later her profile appears: her name and the plan she’s on. None of that was on Ravi’s laptop a moment ago. So where did it come from?\n\nHis browser asked another computer for it, and that computer answered. Every app you use, from UPI payments to live cricket scores, runs on this same simple conversation. One program **asks** for something, and another program **answers**. The one asking is the **client**. The one answering is the **server**.\n\nLet’s follow Ravi’s click from start to finish and see exactly who talks to whom, and what they say.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Ordering at the counter',
      text: 'Think of a busy dosa counter at lunchtime. You walk up and say "one masala dosa". The person at the counter passes your order to the kitchen. The cook fetches batter from the storeroom, and a few minutes later a plate comes back to you. Ask for something that isn’t on the menu, and you hear "sorry, we don’t make that" instead.\n\nEither way, you get an answer. And you never walk into the storeroom yourself: you only ever talk to the counter.',
    },
    {
      kind: 'table',
      caption: 'Every part of the counter has a partner in an app.',
      columns: ['At the counter', 'In an app'],
      rows: [
        ['You, placing the order', 'The **client**: a browser or a mobile app'],
        ['The counter and the kitchen behind it', 'The **server**'],
        ['The storeroom', 'The **database**'],
        ['"One masala dosa"', 'The **request**'],
        ['The plate, or "sorry, we don’t make that"', 'The **response**, with a status code saying how it went'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Client', meaning: 'The program that starts the conversation by sending a request: a browser, a mobile app, or even another server.' },
        { term: 'Server', meaning: 'A program that listens for requests, does the work and sends a response. It usually runs on a machine in a data center: a building full of computers with reliable power, cooling and fast network connections.' },
        { term: 'Request', meaning: 'The message the client sends, saying *what* it wants, such as "the profile of user 42".' },
        { term: 'Response', meaning: 'The message the server sends back: a **status code** saying how it went, plus any data.' },
        { term: 'Database', meaning: 'Software that stores data permanently and lets the server look it up quickly.' },
      ],
    },
    { kind: 'heading', text: 'One request, start to finish' },
    {
      kind: 'text',
      text: 'Back to Ravi’s click. Asha is user 42 on this site, and her details sit in the site’s database. Here’s every hop the request makes, with the exact data at each moment.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Loading Asha’s profile',
        width: 800,
        height: 300,
        nodes: [browser, server, db],
        edges,
        steps: [
          {
            title: 'Ravi clicks "View profile"',
            caption: 'The browser needs data it doesn’t have, so it writes a **request** in a standard format called HTTP (more in [HTTP and the Request Lifecycle](lesson:http-and-request-lifecycle)). The first line says *what* it wants: `GET` means "give me", and the path `/users/42` names user 42. The `Host` line names the site the request is for.',
            focus: ['browser'],
            inspect: [{ label: 'HTTP request (being built)', content: 'GET /users/42 HTTP/1.1\nHost: api.example.com\nAccept: application/json' }],
          },
          {
            title: 'The request travels to the server',
            caption: 'The request crosses the network and arrives at the server. Now the browser waits, like you at the counter. It can’t do anything with the page until an answer comes back.',
            focus: ['browser', 'server'],
            activeEdges: ['b-s'],
            nodeState: { browser: { note: 'waiting…' } },
            packets: [{ path: ['browser', 'server'], label: 'GET /users/42' }],
          },
          {
            title: 'The server runs your code',
            caption: 'The server reads the request, sees the path `/users/42`, and runs the code for "get a user". That code needs Asha’s details, and the server doesn’t keep them in memory.',
            focus: ['server'],
            nodeState: { server: { tone: 'busy', badge: 'working' }, browser: { note: 'waiting…' } },
          },
          {
            title: 'The server asks the database',
            caption: 'The server sends a **query** to the database. A query is a question written in SQL, the language most databases understand. Notice the twist: the server is now a *client* of the database, just as the cook is a customer of the storeroom. Client and server are roles, not kinds of machine.',
            focus: ['server', 'db'],
            activeEdges: ['s-d'],
            nodeState: { browser: { note: 'waiting…' } },
            packets: [{ path: ['server', 'db'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL query', content: 'SELECT id, name, plan\nFROM users\nWHERE id = 42;' }],
          },
          {
            title: 'The database returns the row',
            caption: 'The database finds the matching row and sends it back. This kind of database stores data in tables, much like a spreadsheet. Each row is one record (one user), and each column is one field, such as `id`, `name` or `plan`.',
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
            caption: 'The response crosses the network back to Ravi’s browser, the same way the request came.',
            focus: ['browser', 'server'],
            activeEdges: ['b-s'],
            packets: [{ path: ['server', 'browser'], label: '200 OK + JSON', tone: 'response' }],
          },
          {
            title: 'The browser shows the profile',
            caption: 'The browser reads the status code, sees success, and uses the JSON to draw Asha’s profile. One click, one full round trip: client → server → database → server → client.',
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
        'Because the browser runs on Ravi’s laptop, and anyone can open the browser’s tools and change what it sends. To talk to the database, the browser would need the database password, and then so would everyone. The server sits in between to **protect the data** and **enforce the rules**: who may see what, which changes are allowed, and what to do when something goes wrong. A counter works the same way. You can order anything on the menu, but you can’t walk into the storeroom and help yourself.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Payment companies build their APIs around the same rule. Stripe’s documentation says only its *publishable* keys are safe to put in code on the user’s device, such as a web page or a mobile app. Those keys can’t do sensitive things such as creating charges. The keys that can move money must stay on your own servers ([Stripe docs: API keys](https://docs.stripe.com/keys)).',
    },
    { kind: 'heading', text: 'When something goes wrong' },
    {
      kind: 'text',
      text: 'Not every request succeeds. Say Ravi mistypes a link and asks for user 999, who doesn’t exist. The status code is how the server tells the browser what happened, so the browser can react sensibly instead of showing a broken page. **A clear "no" is still a useful answer.**',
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
            caption: 'The database is working fine. It simply has nothing to return. An empty result is a normal answer, not a crash.',
            focus: ['server', 'db'],
            activeEdges: ['s-d'],
            nodeState: { db: { badge: '0 rows' } },
            packets: [{ path: ['db', 'server'], label: '0 rows', tone: 'data' }],
          },
          {
            title: 'The server answers 404',
            caption: 'The server decides this means "not found" and replies with status `404`. The client asked for something that doesn’t exist, like a dish that isn’t on the menu. The server itself is fine.',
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
      caption: 'Status codes are grouped by their first digit. You’ll meet more of them in the HTTP lesson.',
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
      text: 'A client is anything that sends a request. The server doesn’t care whether it came from a laptop, a phone or another program, just as the counter doesn’t mind whether you order for yourself or a delivery rider collects for someone else. It only cares that the request is well formed and allowed.',
    },
    {
      kind: 'list',
      items: [
        '**Web browsers** request pages, images and data.',
        '**Mobile apps** ask the same servers for data, usually as JSON.',
        '**Other servers** act as clients when they call a payment provider, an email service or a database.',
        '**Command-line tools and scripts** send requests too. `curl`, for example, is a text-only program you run in a terminal to send a request and print the response.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Opening one modern web page usually sets off dozens of requests. The first fetches the HTML, which is the page’s text and structure. More follow for stylesheets, scripts, fonts, images and data. Stylesheets describe how the page looks, and scripts are code that runs in the browser.\n\nThe HTTP Archive regularly loads and measures a large sample of public websites. Its 2024 Web Almanac reported that the median page makes 71 requests on desktop and 66 on mobile ([Web Almanac 2024](https://almanac.httparchive.org/en/2024/page-weight)). Each one is a client-server exchange like Ravi’s. That’s why the number and size of requests matter so much for speed.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'Two questions are still open. How did Ravi’s browser find the server’s address? And what exactly do these messages look like? The next two lessons answer them: [IP addresses and DNS](lesson:ip-addresses-and-dns), then [HTTP](lesson:http-and-request-lifecycle).',
    },
  ],
  takeaways: [
    'A **client** sends a request. A **server** does the work and sends back a response.',
    'Client and server are **roles**: an app server is a server to the browser and a client to the database.',
    'Every response carries a **status code**: 2xx success, 4xx the client’s mistake, 5xx the server’s failure.',
    'Clients never talk to the database directly. The server protects the data and enforces the rules.',
    'One click can mean a full round trip: client → server → database → server → client.',
  ],
  explainIt:
    'When I open a profile, my browser, the client, sends a request like `GET /users/42` to the server. The server runs the code for that path and queries the database for user 42. It turns the row into a JSON response with a status code: `200 OK` if it worked, `404` if the user doesn’t exist. The browser never touches the database directly, because the server protects the data and decides who can see what. It’s like ordering at a counter: you talk to the counter, never to the storeroom.',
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
