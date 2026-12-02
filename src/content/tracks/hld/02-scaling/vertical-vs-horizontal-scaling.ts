import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Diagram 1: scaling up                                               */
/* ------------------------------------------------------------------ */

const usersUp: DiagramNode = {
  id: 'users',
  label: 'Users',
  sublabel: '600 req/s',
  kind: 'user',
  x: 100,
  y: 150,
  info: 'Everyone shopping on Neha’s site. Traffic has grown month after month.',
};

const smallServer: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: '4 vCPU · 16 GB RAM',
  kind: 'server',
  x: 400,
  y: 150,
  w: 170,
  info: 'The only app server. A **vCPU** is a virtual CPU core that a cloud provider rents to you. This machine has 4 of them and 16 GB of memory.',
};

const bigServer: DiagramNode = {
  id: 'app-big',
  label: 'App server',
  sublabel: '8 vCPU · 32 GB RAM',
  kind: 'server',
  x: 400,
  y: 150,
  w: 170,
  hidden: true,
  info: 'The same app on a machine with twice the CPU and memory. Nothing in the code changed.',
};

const dbUp: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'own server',
  kind: 'database',
  x: 690,
  y: 150,
  info: 'The database on its own server, as set up in the [previous lesson](lesson:single-server-setup).',
};

/* ------------------------------------------------------------------ */
/* Diagram 2: scaling out                                              */
/* ------------------------------------------------------------------ */

const usersOut: DiagramNode = {
  id: 'users',
  label: 'Users',
  sublabel: 'all traffic',
  kind: 'user',
  x: 80,
  y: 200,
  info: 'All of Neha’s customers. They reach the shop through one name, `shop.example.com`.',
};

const lb: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  sublabel: '203.0.113.20',
  kind: 'loadbalancer',
  x: 262,
  y: 200,
  w: 150,
  hidden: true,
  info: 'A **load balancer** receives every request and forwards each one to one of the app servers. It gets its own lesson next: [Load balancers](lesson:load-balancers).',
};

const app1: DiagramNode = {
  id: 'app1',
  label: 'App server 1',
  sublabel: '4 vCPU',
  kind: 'server',
  x: 450,
  y: 200,
  w: 140,
  info: 'The original app server.',
};

const app2: DiagramNode = {
  id: 'app2',
  label: 'App server 2',
  sublabel: '4 vCPU',
  kind: 'server',
  x: 450,
  y: 80,
  w: 140,
  hidden: true,
  info: 'An identical copy: same machine size, same code, same configuration.',
};

const app3: DiagramNode = {
  id: 'app3',
  label: 'App server 3',
  sublabel: '4 vCPU',
  kind: 'server',
  x: 450,
  y: 320,
  w: 140,
  hidden: true,
  info: 'Another identical copy. Any of the three can handle any request.',
};

const dbOut: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'shared',
  kind: 'database',
  x: 680,
  y: 200,
  info: 'One database shared by every app server. Adding app servers doesn’t add database capacity.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Six months on, Neha’s lamp shop is doing well, and the database has its own server now. Then the festival sale begins. By 8 pm the app server’s CPU sits at 95%, pages crawl, and some customers get an error page instead of their cart. Every minute of this costs her orders.\n\nShe has two ways to add capacity. She can make the machine **bigger**, which is called scaling up. Or she can add **more machines**, which is called scaling out. Let’s try both, see where each one runs out, and find out why large systems end up doing mostly the second.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A bigger kettle, or more stalls',
      text: 'Back at the tea stall, the queue now reaches the bus stop. The owner has two choices.\n\nHe can buy a bigger kettle and a stronger stove: same stall, same owner, more tea per hour. But there’s a biggest kettle on sale, and if he falls sick, the stall still stays shut.\n\nOr he can open two more stalls down the road. Now one stall closing doesn’t stop the tea. But someone has to point each customer to a stall with a short queue, every stall must make the tea the same way, and all three still buy milk from the same dairy.',
    },
    {
      kind: 'table',
      caption: 'The two choices at the stall, and what they become in a system.',
      columns: ['At the tea stall', 'In the system'],
      rows: [
        ['A bigger kettle and stove', 'Scaling up: a machine with more CPU and memory'],
        ['The biggest kettle on sale', 'The largest machine you can rent'],
        ['Two more stalls down the road', 'Scaling out: more app servers'],
        ['Someone pointing customers to a short queue', 'A load balancer'],
        ['Every stall makes the tea the same way', 'Identical servers, any of which can serve anyone'],
        ['One dairy supplying every stall', 'One shared database'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Vertical scaling (scaling up)', meaning: 'Giving one machine more resources: more CPU cores, more memory, faster disks.' },
        { term: 'Horizontal scaling (scaling out)', meaning: 'Adding more machines that share the work. Removing machines is called **scaling in**.' },
        { term: 'Instance', meaning: 'One running copy of a server. In the cloud, a virtual machine is often called an instance.' },
        { term: 'Capacity', meaning: 'How much work a system can do before it slows down, for example requests per second.' },
        { term: 'Headroom', meaning: 'Spare capacity kept free so the system can absorb spikes and failures.' },
      ],
    },
    { kind: 'heading', text: 'Scaling up: a bigger machine' },
    {
      kind: 'text',
      text: 'Scaling up is the simplest fix. Neha keeps one app server but moves it to a machine with more CPU and memory. Her code doesn’t change at all.\n\nCloud providers sell virtual machines in fixed sizes, usually called **instance types**. Each size is described by its number of **vCPUs** (virtual CPU cores) and its memory. So "a bigger machine" means picking a larger size from the list, say from 4 vCPUs and 16 GB to 8 vCPUs and 32 GB. Here’s what that looks like, including the part people forget: the resize itself.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Scaling up the app server',
        width: 800,
        height: 300,
        nodes: [usersUp, smallServer, bigServer, dbUp],
        edges: [
          { id: 'u-app', from: 'users', to: 'app' },
          { id: 'app-db', from: 'app', to: 'db' },
          { id: 'u-big', from: 'users', to: 'app-big', hidden: true },
          { id: 'big-db', from: 'app-big', to: 'db', hidden: true },
        ],
        steps: [
          {
            title: 'The server is overloaded',
            caption: 'It’s the evening of the sale, and the app server’s CPU is almost always busy. Requests wait in line for processing time, so every page takes longer. The database, on its own server, still has room. The app server is the bottleneck.',
            focus: ['users', 'app', 'db'],
            activeEdges: ['u-app', 'app-db'],
            loop: true,
            nodeState: { app: { tone: 'error', badge: 'CPU 95%' }, users: { tone: 'warn', note: 'pages feel slow' }, db: { tone: 'ok', note: 'has room' } },
            packets: [
              { path: ['users', 'app'], label: 'request' },
              { path: ['users', 'app'], label: 'request', delay: 0.5 },
              { path: ['app', 'users'], label: '200 OK, 900 ms', tone: 'response', delay: 1.5 },
            ],
            inspect: [{ label: 'App server metrics (example)', content: 'requests per second   600\nCPU                   95%\naverage response      900 ms   (normally ~60 ms)' }],
          },
          {
            title: 'Some requests start failing',
            caption: 'When the line of waiting requests gets too long, some requests **time out**: whoever is waiting gives up after a set time, here returning `504 Gateway Timeout`. Others are turned away at once with `503 Service Unavailable`. Customers now see errors, not just slow pages.',
            focus: ['users', 'app'],
            activeEdges: ['u-app'],
            nodeState: { app: { tone: 'error', badge: 'CPU 95%' }, users: { tone: 'error', note: 'some requests fail' } },
            packets: [
              { path: ['users', 'app'], label: 'GET /cart' },
              { path: ['app', 'users'], label: '503 Unavailable', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Request log', content: '12:04:10  GET /cart        200   1,830 ms\n12:04:11  GET /products/7  503   rejected: queue full\n12:04:11  GET /checkout    504   timed out' }],
          },
          {
            title: 'Stop the server to resize it',
            caption: 'On the major cloud providers, changing a virtual machine’s size usually means stopping it, picking a bigger type and starting it again. With one app server, the shop is down until it’s back, typically a few minutes.',
            focus: ['users', 'app'],
            activeEdges: ['u-app'],
            nodeState: { app: { tone: 'error', badge: 'stopped' }, users: { tone: 'error', note: 'site is down' } },
            packets: [{ path: ['users', 'app'], label: 'no answer', tone: 'error' }],
            inspect: [{ label: 'Resize plan', content: '1. stop the instance          (site down)\n2. change type: 4 → 8 vCPU\n3. start the instance\n4. check the app is healthy' }],
          },
          {
            title: 'Start it again as a bigger type',
            caption: 'Neha picks the larger type, 8 vCPUs and 32 GB, and starts the server again. The app’s code and settings are exactly as before. Until the app is running and passes its checks, the shop is still down.',
            hide: ['app', 'u-app', 'app-db'],
            show: ['app-big', 'u-big', 'big-db'],
            focus: ['app-big'],
            nodeState: { 'app-big': { tone: 'busy', badge: 'starting' }, users: { tone: 'error', note: 'site is down' } },
            inspect: [{ label: 'Resize plan', content: '1. stop the instance          done\n2. change type: 4 → 8 vCPU   done\n3. start the instance         starting…\n4. check the app is healthy' }],
          },
          {
            title: 'The bigger machine takes over',
            caption: 'The app is up on a machine with twice the CPU and memory. The same traffic now uses about half the CPU, and pages are fast again. Not one line of code changed.',
            focus: ['users', 'app-big', 'db'],
            activeEdges: ['u-big', 'big-db'],
            loop: true,
            nodeState: { 'app-big': { tone: 'ok', badge: 'CPU 48%' }, users: { tone: 'ok', note: 'fast again' } },
            packets: [
              { path: ['users', 'app-big'], label: 'request' },
              { path: ['users', 'app-big'], label: 'request', delay: 0.5 },
              { path: ['app-big', 'users'], label: '200 OK, ~60 ms', tone: 'response', delay: 1.5 },
            ],
            inspect: [{ label: 'App server metrics', content: 'requests per second   600\nCPU                   48%\naverage response      ~60 ms' }],
          },
          {
            title: 'Months later, it fills up again',
            caption: 'Traffic keeps growing, and the bigger machine climbs back toward its limit. Neha can resize again, but each step up costs more, means another stop, and there’s a largest machine she can buy.',
            focus: ['users', 'app-big'],
            activeEdges: ['u-big'],
            loop: true,
            nodeState: { 'app-big': { tone: 'warn', badge: 'CPU 90%' } },
            packets: [
              { path: ['users', 'app-big'], label: 'request' },
              { path: ['users', 'app-big'], label: 'request', delay: 0.3 },
              { path: ['users', 'app-big'], label: 'request', delay: 0.6 },
              { path: ['app-big', 'users'], label: '200 OK', tone: 'response', delay: 1.6 },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Where scaling up runs out' },
    {
      kind: 'list',
      items: [
        '**There’s a hardware ceiling.** The largest cloud machines have hundreds of CPU cores and terabytes of memory. That’s a lot, but it’s a fixed limit, and a fast-growing product can reach it.',
        '**Cost climbs at the top.** In the cloud, prices within one family of machines grow roughly in proportion to size, so doubling the machine roughly doubles the bill. At the very top, the largest and most specialized machines cost far more. And if you buy your own hardware, high-end servers cost much more per unit of capacity than ordinary ones.',
        '**Software may not use it all.** Doubling the cores doesn’t always double the work done. Programs often use **locks**: a rule that only one piece of work may change a given piece of data at a time, like a single key to a shared storeroom. Work that needs the same lock waits its turn, however many cores are free.',
        '**It’s still a single point of failure.** One huge machine fails just like one small one, and it takes everything with it.',
        '**Resizing often means downtime.** As you just saw, moving to a bigger machine usually needs a stop and a start.',
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Scaling up is not wrong',
      text: 'It needs no code changes and adds no new moving parts, so it’s often the right first move. Databases in particular are commonly scaled up for a long time before anything more complex. Just know what it buys you: time, not a permanent answer to growth.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Stack Overflow: big database machines, spare web servers',
      text: 'In a [2016 description of its architecture](https://nickcraver.com/blog/2016/02/17/stack-overflow-the-architecture-2016-edition/), Stack Overflow listed its SQL Server database machines with 384 GB and 768 GB of memory each. That’s a clear case of scaling the database up. The same post says that, after performance work and hardware upgrades, the site needed only one web server. Yet it ran nine primary web servers, for "rolling builds, headroom, and redundancy". A rolling build updates servers one at a time while the others keep serving. On the day it measured, February 9, 2016, its load balancer received about 209 million HTTP requests.',
    },
    { kind: 'heading', text: 'Scaling out: more machines' },
    {
      kind: 'text',
      text: 'Scaling out means running several copies of the app server and sharing the traffic between them. Each copy can stay a modest, ordinary machine. It sounds as easy as starting two more servers. Let’s see what else has to be true.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Scaling out the app tier',
        width: 800,
        height: 400,
        nodes: [usersOut, lb, app1, app2, app3, dbOut],
        edges: [
          { id: 'u-app1', from: 'users', to: 'app1' },
          { id: 'u-lb', from: 'users', to: 'lb', hidden: true },
          { id: 'lb-app1', from: 'lb', to: 'app1', hidden: true },
          { id: 'lb-app2', from: 'lb', to: 'app2', hidden: true },
          { id: 'lb-app3', from: 'lb', to: 'app3', hidden: true },
          { id: 'app1-db', from: 'app1', to: 'db' },
          { id: 'app2-db', from: 'app2', to: 'db', hidden: true },
          { id: 'app3-db', from: 'app3', to: 'db', hidden: true },
        ],
        steps: [
          {
            title: 'One server at its limit',
            caption: 'We start where we left off: one overloaded app server taking all the traffic.',
            focus: ['users', 'app1'],
            activeEdges: ['u-app1'],
            loop: true,
            nodeState: { app1: { tone: 'error', badge: 'CPU 95%' } },
            packets: [
              { path: ['users', 'app1'], label: 'request' },
              { path: ['users', 'app1'], label: 'request', delay: 0.5 },
            ],
          },
          {
            title: 'Add two identical servers',
            caption: 'Neha starts two more machines with the same code and the same configuration, including the same database address. On their own, they do nothing yet.',
            show: ['app2', 'app3', 'app2-db', 'app3-db'],
            focus: ['app2', 'app3', 'db'],
            activeEdges: ['app2-db', 'app3-db'],
            nodeState: {
              app1: { tone: 'error', badge: 'CPU 95%' },
              app2: { badge: 'CPU 0%', note: 'idle' },
              app3: { badge: 'CPU 0%', note: 'idle' },
            },
          },
          {
            title: 'Users still reach only one of them',
            caption: 'DNS still gives every customer the address of server 1, so the new servers sit idle while server 1 struggles. They’re two new stalls that nobody has been told about. Something has to share the traffic out.',
            focus: ['users', 'app1', 'app2', 'app3'],
            activeEdges: ['u-app1'],
            loop: true,
            nodeState: {
              app1: { tone: 'error', badge: 'CPU 95%' },
              app2: { badge: 'CPU 0%', note: 'idle' },
              app3: { badge: 'CPU 0%', note: 'idle' },
            },
            packets: [
              { path: ['users', 'app1'], label: 'request' },
              { path: ['users', 'app1'], label: 'request', delay: 0.5 },
            ],
            inspect: [{ label: 'DNS record', content: 'shop.example.com.  300  IN  A  203.0.113.10\n(server 1 only)' }],
          },
          {
            title: 'Put a load balancer in front',
            caption: 'A **load balancer** gets its own public address, and DNS now points there. The app servers no longer need public addresses at all. The load balancer forwards each request to one of them.',
            show: ['lb', 'u-lb', 'lb-app1', 'lb-app2', 'lb-app3'],
            hide: ['u-app1'],
            focus: ['users', 'lb'],
            activeEdges: ['u-lb'],
            inspect: [
              {
                label: 'DNS record',
                content: '# before\nshop.example.com.  300  IN  A  203.0.113.10\n\n# after (the load balancer)\nshop.example.com.  300  IN  A  203.0.113.20',
              },
            ],
          },
          {
            title: 'Traffic spreads across all three',
            caption: 'The same traffic now lands on three servers instead of one. Each runs at about a third of the old load.',
            focus: ['users', 'lb', 'app1', 'app2', 'app3'],
            activeEdges: ['u-lb', 'lb-app1', 'lb-app2', 'lb-app3'],
            loop: true,
            nodeState: {
              app1: { tone: 'ok', badge: 'CPU 32%' },
              app2: { tone: 'ok', badge: 'CPU 32%' },
              app3: { tone: 'ok', badge: 'CPU 32%' },
            },
            packets: [
              { path: ['users', 'lb', 'app1'], label: 'request' },
              { path: ['users', 'lb', 'app2'], label: 'request', delay: 0.4 },
              { path: ['users', 'lb', 'app3'], label: 'request', delay: 0.8 },
            ],
          },
          {
            title: 'One server fails, the site stays up',
            caption: 'Server 2 crashes. The load balancer stops sending it traffic, and the other two absorb its share. There’s less capacity, but customers are still served. The [next lesson](lesson:load-balancers) shows how the load balancer notices.',
            focus: ['lb', 'app1', 'app2', 'app3'],
            activeEdges: ['u-lb', 'lb-app1', 'lb-app3'],
            loop: true,
            nodeState: {
              app1: { tone: 'ok', badge: 'CPU 48%' },
              app2: { tone: 'error', badge: 'down' },
              app3: { tone: 'ok', badge: 'CPU 48%' },
            },
            packets: [
              { path: ['users', 'lb', 'app1'], label: 'request' },
              { path: ['users', 'lb', 'app3'], label: 'request', delay: 0.5 },
            ],
          },
          {
            title: 'But they all share one database',
            caption: 'Every app server still talks to the same database, like three stalls buying milk from one dairy. Adding app servers added no database capacity, so the database becomes the next bottleneck. And a database is much harder to copy than an app server.',
            focus: ['app1', 'app3', 'db'],
            activeEdges: ['app1-db', 'app3-db'],
            nodeState: { app2: { tone: 'error', badge: 'down' }, db: { tone: 'warn', badge: 'shared by all' } },
            packets: [
              { path: ['app1', 'db'], label: 'query', tone: 'data' },
              { path: ['app3', 'db'], label: 'query', tone: 'data', delay: 0.4 },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'What scaling out requires' },
    {
      kind: 'list',
      items: [
        '**A way to spread traffic.** Customers need one address, and something behind it must pick a server for each request. That’s the [load balancer](lesson:load-balancers).',
        '**Servers that don’t keep user state.** If server 1 remembers in its own memory that Rohan is logged in, server 2 won’t know him. The fix is to keep that state somewhere shared, so the servers themselves remember nothing between requests. Such servers are **stateless**, covered in [Stateless services and sessions](lesson:stateless-services-and-sessions).',
        '**Shared data.** Every copy reads and writes the same database and file storage, so they all give the same answers.',
        '**Automation.** Ten servers must run the same version of the code with the same settings. Deploying and monitoring by hand stops working very quickly.',
      ],
    },
    {
      kind: 'text',
      text: '**Scaling out works when any server can serve any customer.**',
    },
    {
      kind: 'table',
      caption: 'The two directions side by side.',
      columns: ['', 'Vertical (scale up)', 'Horizontal (scale out)'],
      rows: [
        ['What you do', 'Move to a bigger machine', 'Add more machines of the same kind'],
        ['Code changes', 'None', 'Servers must not keep user state locally'],
        ['Upper limit', 'The largest machine available', 'Very high; add machines as needed'],
        ['If a machine fails', 'Everything is down', 'The others keep serving, with less capacity'],
        ['Growing', 'Usually a stop and restart', 'Add servers while running'],
        ['Cost', 'Simple; very large machines get expensive', 'Ordinary machines, plus a load balancer'],
        ['Complexity', 'Low', 'Higher: load balancing, deploys, monitoring'],
        ['Typical use', 'Early growth; databases', 'Stateless app servers at scale'],
      ],
    },
    { kind: 'heading', text: 'Why databases are harder to scale out' },
    {
      kind: 'text',
      text: 'App servers are easy to copy because they share nothing. Any copy can handle any request, since the real data lives elsewhere. A database **is** the data. Run two databases, and you have to decide which one holds what, and keep them in agreement whenever data changes.\n\nThere are two main techniques, each with its own lesson later. One keeps copies of the same data on several machines ([Database replication](lesson:database-replication)). The other splits the data so each machine holds a part ([Sharding](lesson:sharding)). Both add real complexity. So a common path is to scale the app servers out early, and scale the database up for as long as that works.\n\n**Copy the app servers freely. Scale the database up first, and split it only when you must.**',
    },
    {
      kind: 'think',
      question: 'Three app servers each run at 32% CPU. One fails. What happens to the other two? Now imagine each was running at 70%. What happens then?',
      answer:
        'At 32% each, the same total work is shared by two servers, so each goes to about 48%. Fine. At 70% each, the two survivors would need to run at about 105%, which is more than they have. They overload, slow down and start rejecting requests, so one failure turns into an outage. That’s why you keep **headroom**: enough spare capacity that losing a server, or a sudden spike, doesn’t push the rest over the edge.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Autoscaling',
      text: 'Cloud platforms offer **autoscaling**: the platform adds servers when load rises and removes them when it falls. Amazon EC2 Auto Scaling’s documentation gives a typical example of a **target tracking** policy: keep the group’s average CPU at around 50%. When CPU goes above the target, it scales out. When CPU drops below, it scales in. Keeping the target well below 100% is headroom by another name: it leaves spare capacity for spikes while new servers start. This only works smoothly when servers are interchangeable, which is one more reason to keep them stateless.',
    },
  ],
  references: [
    {
      title: 'Stack Overflow: The Architecture - 2016 Edition',
      url: 'https://nickcraver.com/blog/2016/02/17/stack-overflow-the-architecture-2016-edition/',
      source: 'Nick Craver (Stack Overflow)',
      note: 'A detailed, dated inventory of a large site that scaled its databases up and kept spare web servers.',
    },
    {
      title: 'Target tracking scaling policies for Amazon EC2 Auto Scaling',
      url: 'https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html',
      source: 'AWS documentation',
      note: 'How a target metric such as average CPU drives scaling out and in, and why the target should leave a buffer.',
    },
    {
      title: 'Amazon EC2 instance type changes',
      url: 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-resize.html',
      source: 'AWS documentation',
      note: 'What scaling up a cloud machine involves in practice.',
    },
  ],
  takeaways: [
    '**Scaling up** means a bigger machine. **Scaling out** means more machines sharing the work.',
    'Scaling up needs no code changes, but has a hardware ceiling, gets expensive at the top end, often needs a restart, and remains a single point of failure.',
    'Scaling out has a much higher ceiling and survives individual server failures.',
    'Scaling out needs a **load balancer** to spread traffic and **stateless** servers that any request can go to.',
    'Databases are much harder to scale out than app servers, so they’re often scaled up first.',
  ],
  explainIt:
    'There are two ways to add capacity. Vertical scaling moves the app to a bigger machine. It needs no code changes, but there’s a ceiling and the largest machines are expensive. Resizing usually means a restart, and it’s still one machine that can fail. Horizontal scaling adds more ordinary machines behind a load balancer, which raises the ceiling and means one failure only reduces capacity. It requires the servers to be stateless so any of them can handle any request. App servers are easy to scale out. Databases are harder, so teams often scale the database up first and turn to replication or sharding later.',
});
