import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Diagram 1: one request on a single-server setup                     */
/* ------------------------------------------------------------------ */

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'the client',
  kind: 'browser',
  x: 100,
  y: 220,
  info: 'The user’s browser. It only knows the name `shop.example.com`, so it has to look up the address before it can send anything.',
};

const dns: DiagramNode = {
  id: 'dns',
  label: 'DNS',
  sublabel: 'name lookup',
  kind: 'dns',
  x: 100,
  y: 80,
  info: 'The DNS system from the [IP addresses and DNS](lesson:ip-addresses-and-dns) lesson. It turns `shop.example.com` into the server’s IP address. Drawn as one box here to keep the focus on the server.',
};

const web: DiagramNode = {
  id: 'web',
  label: 'Web server',
  sublabel: 'Nginx',
  kind: 'server',
  x: 320,
  y: 220,
  info: 'A **web server** such as Nginx accepts connections from the internet, handles HTTPS, and passes requests for dynamic data to your application code. It is a separate program from your app, but here it runs on the same machine.',
};

const app: DiagramNode = {
  id: 'app',
  label: 'App code',
  sublabel: 'localhost:3000',
  kind: 'service',
  x: 500,
  y: 220,
  w: 140,
  info: 'Your application: the program you wrote. It listens on port 3000, but only on `localhost`, so it can only be reached from inside the same machine.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'PostgreSQL',
  kind: 'database',
  x: 680,
  y: 220,
  info: 'The database runs as another program on the same machine and keeps its data files on the machine’s own disk. The app reaches it at `localhost:5432`.',
};

/* ------------------------------------------------------------------ */
/* Diagram 2: moving the database to its own server                    */
/* ------------------------------------------------------------------ */

const browser2: DiagramNode = { ...browser, x: 90, y: 150 };
const web2: DiagramNode = { ...web, x: 280, y: 150 };
const app2: DiagramNode = { ...app, x: 460, y: 150 };
const dbLocal: DiagramNode = {
  ...db,
  x: 670,
  y: 150,
  info: 'The original database, sharing server 1 with the web server and the app.',
};
const dbServer: DiagramNode = {
  id: 'db2',
  label: 'Database',
  sublabel: 'PostgreSQL',
  kind: 'database',
  x: 670,
  y: 320,
  hidden: true,
  info: 'The same database software, now on a machine of its own. You can choose this machine for database needs: plenty of memory to keep often-used data close, and fast disks.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Almost every product starts the same way: one machine runs everything. The web server, your application code and the database all live on the same computer, usually a rented **virtual machine** in a cloud data center. A virtual machine is a slice of a large physical computer that behaves like a complete computer of its own, with its own operating system and IP address. Cloud providers such as Amazon Web Services, Google Cloud and Microsoft Azure rent them by the hour. They come in fixed sizes, for example 4 CPU cores and 16 GB of memory.\n\nThis is a good way to start. It is cheap, easy to understand and easy to debug. In this lesson you will follow a request through that one machine, then see the limits it eventually hits and the first change most teams make.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'Picture a food truck run by one person. They take orders, cook, and keep every ingredient inside the truck. It works well for a lunch crowd. But if the line gets long, there is no one to help. If the truck breaks down, nobody eats.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Single-server setup', meaning: 'An architecture where the web server, the application and the database all run on one machine.' },
        { term: 'Web server', meaning: 'A program such as Nginx that accepts HTTP connections, handles HTTPS, serves files, and passes other requests to your application.' },
        { term: 'Resources', meaning: 'What a machine has a fixed amount of: **CPU** (processing time), **memory** (RAM), **disk** (space and read/write speed) and **network** bandwidth.' },
        { term: 'localhost', meaning: 'The name a machine uses for itself (address `127.0.0.1`). Traffic sent to localhost never leaves the machine.' },
        { term: 'Single point of failure', meaning: 'A part whose failure takes the whole system down. With one server, that server is the single point of failure.' },
      ],
    },
    { kind: 'heading', text: 'What runs on the one machine' },
    {
      kind: 'text',
      text: 'On a single server, three programs run side by side and share the same CPU, memory and disk. Each running program is called a **process**, and the operating system shares the machine’s resources between them:\n\nThe **web server** faces the internet. The **application** holds your business logic. The **database** stores data in files on the local disk. Because they are on the same machine, they talk to each other over `localhost`, which is fast because nothing crosses a real network.\n\nThe web server can answer some requests on its own. **Static files** are the same for every visitor, such as the site’s logo, its stylesheet or its JavaScript. The web server simply reads them from disk and sends them. Anything that depends on data, such as "show me product 7" or "what is in my cart", is **dynamic**. The web server passes it to the application, which builds the answer.\n\nSome setups skip the separate web server and let the application accept connections directly. We show the common version with Nginx in front.',
    },
    { kind: 'heading', text: 'One request, start to finish' },
    {
      kind: 'text',
      text: 'A user opens a product page, and the page asks the server for product 7. Step through the whole journey. Watch how, after the DNS lookup, nearly everything happens inside one box.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Loading product 7 from a single server',
        width: 800,
        height: 320,
        nodes: [browser, dns, web, app, db],
        edges: [
          { id: 'b-dns', from: 'browser', to: 'dns' },
          { id: 'b-web', from: 'browser', to: 'web' },
          { id: 'web-app', from: 'web', to: 'app' },
          { id: 'app-db', from: 'app', to: 'db' },
        ],
        groups: [{ id: 'machine', label: 'One server: 203.0.113.10', x: 220, y: 130, w: 560, h: 170 }],
        steps: [
          {
            title: 'The browser looks up the address',
            caption: 'The browser knows the name `shop.example.com` but needs an IP address. It asks DNS, exactly as in the [DNS lesson](lesson:ip-addresses-and-dns) (simplified here to one hop).',
            focus: ['browser', 'dns'],
            activeEdges: ['b-dns'],
            packets: [{ path: ['browser', 'dns'], label: 'shop.example.com?' }],
            inspect: [{ label: 'DNS question', content: 'shop.example.com.  IN  A' }],
          },
          {
            title: 'DNS returns one IP address',
            caption: 'There is only one server, so there is only one address to give out. Every user in the world will be sent to this same machine.',
            focus: ['browser', 'dns'],
            activeEdges: ['b-dns'],
            nodeState: { dns: { tone: 'ok', badge: 'A record' } },
            packets: [{ path: ['dns', 'browser'], label: '203.0.113.10', tone: 'response' }],
            inspect: [{ label: 'DNS answer', content: 'shop.example.com.  300  IN  A  203.0.113.10' }],
          },
          {
            title: 'The request reaches the web server',
            caption: 'After the TCP and TLS handshakes, the browser sends its HTTPS request to `203.0.113.10` on port 443. Nginx is listening there. It decrypts the request and reads it.',
            focus: ['browser', 'web'],
            activeEdges: ['b-web'],
            nodeState: { browser: { note: 'waiting…' } },
            packets: [{ path: ['browser', 'web'], label: 'GET /products/7' }],
            inspect: [{ label: 'HTTP request', content: 'GET /products/7 HTTP/1.1\nHost: shop.example.com\nAccept: application/json' }],
          },
          {
            title: 'Nginx passes it to the app over localhost',
            caption: 'This is a request for data, not a static file, so Nginx forwards it to the app listening on port 3000 of the same machine. The request never leaves the box.',
            focus: ['web', 'app'],
            activeEdges: ['web-app'],
            nodeState: { browser: { note: 'waiting…' } },
            packets: [{ path: ['web', 'app'], label: 'to localhost:3000' }],
            inspect: [{ label: 'Forwarded to 127.0.0.1:3000', content: 'GET /products/7 HTTP/1.1\nHost: shop.example.com\nAccept: application/json' }],
          },
          {
            title: 'The app queries the local database',
            caption: 'Your code runs the handler for "get a product" and asks the database, which is also on `localhost`, for row 7.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { app: { tone: 'busy', badge: 'running' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['app', 'db'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL query', content: 'SELECT id, name, price_cents\nFROM products\nWHERE id = 7;' }],
          },
          {
            title: 'The database returns the row',
            caption: 'The database finds the row and sends it back to the app. If it read this row recently, it still has a fast copy in memory. If not, it reads it from the local disk.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { db: { tone: 'ok', badge: '1 row' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['db', 'app'], label: '1 row', tone: 'data' }],
            inspect: [{ label: 'Row returned', content: 'id | name      | price_cents\n---+-----------+------------\n 7 | Desk lamp |        3499' }],
          },
          {
            title: 'The app hands the response to Nginx',
            caption: 'The app turns the row into JSON and returns a `200 OK` response to Nginx, again over `localhost`.',
            focus: ['web', 'app'],
            activeEdges: ['web-app'],
            nodeState: { browser: { note: 'waiting…' } },
            packets: [{ path: ['app', 'web'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "id": 7, "name": "Desk lamp", "price_cents": 3499 }' }],
          },
          {
            title: 'Nginx sends it back to the browser',
            caption: 'Nginx encrypts the response and sends it back over the same HTTPS connection.',
            focus: ['browser', 'web'],
            activeEdges: ['b-web'],
            packets: [{ path: ['web', 'browser'], label: '200 OK + JSON', tone: 'response' }],
          },
          {
            title: 'The page shows the product',
            caption: 'Only the first and last network hops crossed the internet. Everything else happened inside one machine, where each hop takes well under a millisecond. That is why a single server can feel very fast, as long as it is not overloaded.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'ok', badge: '200 OK', note: 'shows the desk lamp' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'Where it starts to hurt' },
    {
      kind: 'text',
      text: 'A single server can handle a surprising amount of traffic. But as the product grows, you run into limits that more careful code cannot fix:',
    },
    {
      kind: 'list',
      items: [
        '**CPU runs out.** Every request needs processing time from the app, and every query needs it from the database. When the CPU is fully busy, new requests wait in line and response times climb.',
        '**Memory runs out.** The app needs memory for each request, and the database uses memory to keep frequently read data close at hand. When memory is full, the operating system either stops a process to free memory or uses disk as overflow. Using disk this way is called swapping, and it is far slower.',
        '**Disk fills up or slows down.** Database files, logs and uploaded files all compete for the same disk. A full disk can stop the database from accepting writes, and a busy disk slows every query.',
        '**It is a single point of failure.** A hardware fault, a crashed operating system or a network problem at the data center takes the entire site offline. If the disk fails and there is no backup elsewhere, the data is gone too.',
        '**Deploys and maintenance cause downtime.** A **deploy** is putting a new version of your code live. Restarting the app to ship new code, or rebooting to install operating system updates, means a period when nobody can be served. This is simplified: some programs can reload without dropping requests. But a reboot or hardware change still takes the whole site down.',
        '**The database competes with the app.** One heavy query, such as a monthly sales report, can take most of the CPU, memory and disk speed. Every ordinary page gets slower at the same time.',
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Back up from day one',
      text: 'With one machine, your only copy of the data sits on that machine’s disk. Even before you need to scale, store regular backups somewhere else. You can recover from most outages. You usually cannot recover lost data.',
    },
    { kind: 'heading', text: 'The first step: give the database its own server' },
    {
      kind: 'text',
      text: 'The most common first change is to move the database to a separate machine. The web server and app stay where they are. The next diagram starts with the resource fight described above, then splits the machine in two.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Moving the database to its own server',
        width: 800,
        height: 400,
        nodes: [browser2, web2, app2, dbLocal, dbServer],
        edges: [
          { id: 'b-web', from: 'browser', to: 'web' },
          { id: 'web-app', from: 'web', to: 'app' },
          { id: 'app-db', from: 'app', to: 'db' },
          { id: 'copy', from: 'db', to: 'db2', dashed: true, hidden: true },
          { id: 'app-db2', from: 'app', to: 'db2', label: 'private network', hidden: true },
        ],
        groups: [
          { id: 'm1', label: 'Server 1', x: 180, y: 60, w: 600, h: 160 },
          { id: 'm1b', label: 'Server 1: web + app', x: 180, y: 60, w: 390, h: 160, hidden: true },
          { id: 'm2', label: 'Server 2: database', x: 570, y: 250, w: 210, h: 140, hidden: true },
        ],
        steps: [
          {
            title: 'A normal day on one machine',
            caption: 'Requests flow in, the app queries the database, and all three programs share the machine’s CPU, memory and disk. The panel shows how the machine’s resources are split right now.',
            focus: ['browser', 'web', 'app', 'db'],
            activeEdges: ['b-web', 'web-app', 'app-db'],
            loop: true,
            packets: [
              { path: ['browser', 'web', 'app'], label: 'GET /products/7' },
              { path: ['app', 'db'], label: 'SELECT …', delay: 2 },
            ],
            inspect: [
              {
                label: 'Server 1 (example numbers)',
                content: 'PROCESS    CPU    MEMORY\npostgres   30%    6.0 GB\napp        25%    3.0 GB\nnginx       2%    0.1 GB\n----------------------------\nmachine    57%    9.1 of 16 GB',
              },
            ],
          },
          {
            title: 'A heavy report query starts',
            caption: 'Someone opens the monthly sales report. Its query reads every order to add up revenue per day, and the database uses most of the machine to do it.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { db: { tone: 'warn', badge: 'heavy query' } },
            packets: [{ path: ['app', 'db'], label: 'report query' }],
            inspect: [
              { label: 'Report query', content: "SELECT date_trunc('day', created_at) AS day,\n       SUM(total_cents) AS revenue\nFROM orders\nGROUP BY day\nORDER BY day;" },
              { label: 'Server 1', content: 'PROCESS    CPU    MEMORY\npostgres   78%    9.8 GB\napp        18%    3.1 GB\nnginx       1%    0.1 GB\n----------------------------\nmachine    97%   13.0 of 16 GB' },
            ],
          },
          {
            title: 'Ordinary pages slow down',
            caption: 'Nothing is broken, yet a product page that took about 40 ms now takes close to a second. The app is waiting for CPU time, and its queries wait behind the report. Two jobs are fighting over one machine.',
            focus: ['browser', 'web', 'app', 'db'],
            activeEdges: ['b-web', 'web-app'],
            nodeState: {
              app: { tone: 'error', badge: 'waiting for CPU' },
              db: { tone: 'warn', badge: 'heavy query' },
              browser: { tone: 'warn', note: 'page loads slowly' },
            },
            packets: [{ path: ['browser', 'web', 'app'], label: 'GET /products/7' }],
            inspect: [
              {
                label: 'Request log (example)',
                content: 'TIME      REQUEST            STATUS  TIME TAKEN\n12:00:01  GET /products/7    200       41 ms\n12:00:02  GET /cart          200       38 ms\n12:05:13  GET /products/7    200      912 ms\n12:05:14  GET /cart          200    1,240 ms',
              },
            ],
          },
          {
            title: 'Add a second machine for the database',
            caption: 'You rent a second server and install the database software on it. It can be sized for database work, with plenty of memory and fast disks, without paying for that on the app machine too.',
            show: ['m2', 'db2'],
            focus: ['db2'],
            nodeState: { db2: { note: 'empty, ready' }, db: { tone: 'warn', badge: 'still in use' } },
          },
          {
            title: 'Copy the data across',
            caption: 'The data is copied from the old database to the new one. This is simplified. In practice, you first restore a recent backup and catch up on changes, or use **replication**. With replication, the new database follows every change on the old one (see [Database replication](lesson:database-replication)). Then you switch over in a short planned outage.',
            show: ['copy'],
            focus: ['db', 'db2'],
            activeEdges: ['copy'],
            packets: [{ path: ['db', 'db2'], label: 'copy data', tone: 'data' }],
            nodeState: { db2: { note: 'receiving data…' } },
          },
          {
            title: 'Point the app at the new address',
            caption: 'The only change in the app is one setting: the database address, now the private address `10.0.0.12`. The old database is shut down. The two machines talk over a **private network**, which the internet cannot reach.',
            hide: ['db', 'app-db', 'copy', 'm1'],
            show: ['m1b', 'app-db2'],
            focus: ['app', 'db2'],
            activeEdges: ['app-db2'],
            nodeState: { db2: { tone: 'ok', badge: 'live' } },
            inspect: [
              {
                label: 'App configuration',
                content: '# before\nDATABASE_URL=postgres://app@localhost:5432/shop\n\n# after\nDATABASE_URL=postgres://app@10.0.0.12:5432/shop',
              },
            ],
          },
          {
            title: 'Queries now cross the network',
            caption: 'Every query now travels between two machines. Inside one data center a round trip takes roughly 0.5 ms, compared with far less over `localhost`. That cost is small, but a page that runs 20 queries one after another now pays it 20 times.',
            focus: ['app', 'db2'],
            activeEdges: ['app-db2'],
            packets: [
              { path: ['app', 'db2'], label: 'SELECT …' },
              { path: ['db2', 'app'], label: '1 row', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Network path', content: 'app (10.0.0.11) → database (10.0.0.12)\nround trip: about 0.5 ms (same data center)' }],
          },
          {
            title: 'Each machine does one job',
            caption: 'The report still keeps the database busy, but it no longer takes CPU away from the app, so ordinary pages are far less affected. Each machine can now be resized on its own.',
            focus: ['browser', 'web', 'app', 'db2'],
            activeEdges: ['b-web', 'web-app', 'app-db2'],
            nodeState: { app: { tone: 'ok', badge: 'CPU 25%' }, db2: { tone: 'busy', badge: 'CPU 70%' } },
            inspect: [
              { label: 'Server 1: web + app', content: 'PROCESS    CPU    MEMORY\napp        25%    3.0 GB\nnginx       2%    0.1 GB' },
              { label: 'Server 2: database', content: 'PROCESS    CPU    MEMORY\npostgres   70%   12.5 GB' },
            ],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'What the split changes.',
      columns: ['', 'One server', 'App and database apart'],
      rows: [
        ['Resource competition', 'App and database share CPU, memory and disk', 'Each has its own machine'],
        ['Sizing', 'One machine must suit both jobs', 'Each machine sized for its job'],
        ['Database exposure', 'Database sits on an internet-facing machine', 'Database only on the private network'],
        ['Query latency', 'Well under 1 ms over localhost', 'About 0.5 ms extra per round trip'],
        ['Single points of failure', 'One', 'Two: losing either machine stops the site'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Instagram started on one machine',
      text: 'In a 2012 talk on scaling Instagram, co-founder Mike Krieger said that at its 2010 launch the app was "hosted on a single machine somewhere in LA". He described that machine as less powerful than his MacBook Pro. It had about 25,000 sign-ups on the first day and was quickly overloaded. Two of the early steps he listed match this module. The team moved to rented cloud machines (Amazon EC2), and it moved the database to its own machine.',
    },
    {
      kind: 'think',
      question: 'Why do teams usually split out the database first, rather than some other part?',
      answer:
        'Three reasons. The database has different needs from the app: lots of memory and fast disks rather than raw CPU. So it benefits from a machine chosen for it. It can then sit on a private network with no public address, which is safer. And most importantly, it holds the **data**. Once the data lives somewhere shared, you can run several copies of the app that all use the same database. That is exactly the next step in this module.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Many teams skip running the database machine themselves and use a managed database service from their cloud provider, such as Amazon RDS or Google Cloud SQL. Amazon’s documentation lists what RDS handles for you: installing the database software, backups, software patching, and detecting and recovering from failures. It is still a separate server, but you do not manage it.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'The app server is still a single machine, and so is the database. The next lesson, [Vertical vs horizontal scaling](lesson:vertical-vs-horizontal-scaling), looks at the two ways to give the app more capacity: a bigger machine, or more machines.',
    },
  ],
  takeaways: [
    'Starting on **one server** is a sensible choice: cheap, simple and easy to debug.',
    'On one machine, the web server, app and database talk over `localhost` and **share** CPU, memory and disk.',
    'One server eventually hits **resource limits**, is a **single point of failure**, and goes down during restarts and maintenance.',
    'The usual first step is to **move the database to its own server**, reached over a private network.',
    'The split stops the app and database fighting over resources, at the cost of a small network delay per query and a second machine that can fail.',
  ],
  explainIt:
    'Most systems start on a single server running the web server, the app and the database together. A request comes in through DNS to that one IP, Nginx passes it to the app over localhost, and the app queries the local database. It is simple and fast. But everything shares the same CPU, memory and disk, the machine is a single point of failure, and restarts mean downtime. The first fix is usually to move the database onto its own server on a private network. Then a heavy query no longer slows the app, and each machine can be sized for its own job.',
  references: [
    {
      title: 'Beginner’s Guide',
      url: 'https://nginx.org/en/docs/beginners_guide.html',
      source: 'nginx.org',
      note: 'Short official walkthrough of serving static files and proxying requests to an app, the two jobs Nginx does in this lesson.',
    },
    {
      title: 'What is Amazon Relational Database Service (Amazon RDS)?',
      url: 'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html',
      source: 'AWS documentation',
      note: 'Includes a table of which database chores you keep and which the provider takes over with a managed database.',
    },
  ],
});
