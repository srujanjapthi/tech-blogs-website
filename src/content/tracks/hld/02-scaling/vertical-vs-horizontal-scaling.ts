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
  info: 'Everyone using the product. Traffic has been growing month after month.',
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
  info: 'All users. They reach the system through one name, `shop.example.com`.',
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
  info: 'One database shared by every app server. Adding app servers does not add database capacity.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Your database now has its own server, and traffic keeps growing. The app server’s CPU sits at 95% for most of the day, pages are slow, and some requests time out.\n\nYou have two ways to add capacity. You can make the machine **bigger** (scale up), or you can add **more machines** (scale out). This lesson walks through both, shows where each one runs out, and explains why large systems end up doing mostly the second.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'A supermarket has one checkout and the queue is out the door. You can hire a faster cashier (scale up), but there is a limit to how fast one person can scan. Or you can open more checkout lanes (scale out). More lanes need someone pointing customers to a free lane, and every lane must be able to serve any customer.',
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
      text: 'Scaling up is the simplest fix. You keep one app server but move it to a machine with more CPU and memory. Your code does not change.\n\nCloud providers sell virtual machines in fixed sizes, usually called **instance types**. Each size is described by its number of **vCPUs** (virtual CPU cores) and its memory. So "a bigger machine" means picking a larger size from the list. For example, you might go from 4 vCPUs and 16 GB to 8 vCPUs and 32 GB. Step through what that looks like, including the part people forget: the resize itself.',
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
            caption: 'Traffic has grown until the CPU is almost always busy. Requests wait in line for processing time, so every response takes longer.',
            focus: ['users', 'app'],
            activeEdges: ['u-app'],
            loop: true,
            nodeState: { app: { tone: 'error', badge: 'CPU 95%' }, users: { tone: 'warn', note: 'pages feel slow' } },
            packets: [
              { path: ['users', 'app'], label: 'request' },
              { path: ['users', 'app'], label: 'request', delay: 0.5 },
            ],
            inspect: [{ label: 'App server metrics (example)', content: 'requests per second   600\nCPU                   95%\naverage response      900 ms   (normally ~60 ms)' }],
          },
          {
            title: 'Some requests start failing',
            caption: 'When the queue of waiting requests gets too long, some requests **time out**. That means whoever is waiting gives up after a set time, here returning `504 Gateway Timeout`. Others are rejected straight away with `503 Service Unavailable`. Users see errors, not just slowness.',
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
            caption: 'On the major cloud providers, changing a virtual machine’s size usually means stopping it, picking a bigger type, and starting it again. With one app server, the site is down until it comes back, typically a few minutes.',
            focus: ['users', 'app'],
            activeEdges: ['u-app'],
            nodeState: { app: { tone: 'error', badge: 'stopped' }, users: { tone: 'error', note: 'site is down' } },
            packets: [{ path: ['users', 'app'], label: 'no answer', tone: 'error' }],
            inspect: [{ label: 'Resize plan', content: '1. stop the instance          (site down)\n2. change type: 4 → 8 vCPU\n3. start the instance\n4. check the app is healthy' }],
          },
          {
            title: 'The bigger machine takes over',
            caption: 'The app starts on a machine with twice the CPU and memory. The same traffic now uses about half the CPU, and responses are fast again. No code changed.',
            hide: ['app', 'u-app', 'app-db'],
            show: ['app-big', 'u-big', 'big-db'],
            focus: ['users', 'app-big', 'db'],
            activeEdges: ['u-big', 'big-db'],
            loop: true,
            nodeState: { 'app-big': { tone: 'ok', badge: 'CPU 48%' }, users: { tone: 'ok', note: 'fast again' } },
            packets: [
              { path: ['users', 'app-big'], label: 'request' },
              { path: ['users', 'app-big'], label: 'request', delay: 0.5 },
            ],
            inspect: [{ label: 'App server metrics', content: 'requests per second   600\nCPU                   48%\naverage response      ~60 ms' }],
          },
          {
            title: 'Months later, it fills up again',
            caption: 'Traffic keeps growing and the bigger machine climbs back toward its limit. You can resize again, but each size up costs more, means another stop, and there is a largest machine you can buy.',
            focus: ['users', 'app-big'],
            activeEdges: ['u-big'],
            loop: true,
            nodeState: { 'app-big': { tone: 'warn', badge: 'CPU 90%' } },
            packets: [
              { path: ['users', 'app-big'], label: 'request' },
              { path: ['users', 'app-big'], label: 'request', delay: 0.3 },
              { path: ['users', 'app-big'], label: 'request', delay: 0.6 },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Where scaling up runs out' },
    {
      kind: 'list',
      items: [
        '**There is a hardware ceiling.** The largest cloud machines have hundreds of CPU cores and terabytes of memory. That is a lot, but it is a fixed limit, and a fast-growing product can reach it.',
        '**Cost rises steeply at the high end.** In the cloud, prices within one family of machines grow roughly in proportion to size, so doubling the machine roughly doubles the bill. At the very top, the largest and most specialized machines cost far more. And if you buy your own hardware, high-end servers cost much more per unit of capacity than ordinary ones.',
        '**Software may not use it all.** Doubling the cores does not always double the throughput. Programs often use **locks**. A lock is a rule that only one piece of work may change a given piece of data at a time, like a single key to a shared storeroom. Work that needs the same lock waits in line for it, however many cores are free. So extra cores can end up waiting.',
        '**It is still a single point of failure.** One very large machine fails just like one small machine, and it takes everything with it.',
        '**Resizing often means downtime.** As the diagram showed, moving to a bigger machine usually requires a stop and start.',
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Scaling up is not wrong',
      text: 'It needs no code changes and adds no new moving parts, so it is often the right first move. Databases in particular are commonly scaled up for a long time before anything more complex. Just know that it buys time rather than solving growth for good.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Stack Overflow: big database machines, spare web servers',
      text: 'In a [2016 description of its architecture](https://nickcraver.com/blog/2016/02/17/stack-overflow-the-architecture-2016-edition/), Stack Overflow listed its SQL Server database machines with 384 GB and 768 GB of memory each. That is a clear case of scaling the database up. The same post says that, after performance work and hardware upgrades, the site needed only one web server. Yet it ran nine primary web servers, for "rolling builds, headroom, and redundancy". A rolling build updates servers one at a time while the others keep serving. On the day it measured, February 9, 2016, its load balancer received about 209 million HTTP requests.',
    },
    { kind: 'heading', text: 'Scaling out: more machines' },
    {
      kind: 'text',
      text: 'Scaling out means running several copies of the app server and sharing the traffic between them. Each copy can stay a modest, ordinary machine. Step through what has to be true for this to work.',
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
            caption: 'We start from the overloaded single server: all traffic goes to app server 1.',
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
            caption: 'You start two more machines with the same code and the same configuration, including the same database address. On their own, they do nothing yet.',
            show: ['app2', 'app3', 'app2-db', 'app3-db'],
            focus: ['app2', 'app3'],
            nodeState: {
              app1: { tone: 'error', badge: 'CPU 95%' },
              app2: { badge: 'CPU 0%', note: 'idle' },
              app3: { badge: 'CPU 0%', note: 'idle' },
            },
          },
          {
            title: 'Users still reach only one of them',
            caption: 'DNS still gives every user the address of server 1, so the new servers sit idle while server 1 struggles. Something has to share the traffic out.',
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
            caption: 'Server 2 crashes. The load balancer stops sending it traffic, and the other two absorb its share. Capacity drops, but users are still served. The next lesson covers how the load balancer notices.',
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
            caption: 'Every app server still talks to the same database. Adding app servers added no database capacity, so the database becomes the next bottleneck. And a database is much harder to copy than an app server.',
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
        '**A way to spread traffic.** Users need one address, and something behind it must pick a server for each request. That is the [load balancer](lesson:load-balancers).',
        '**Servers that do not keep user state.** If server 1 remembers in its own memory that you are logged in, server 2 will not know you. The fix is to keep that state somewhere shared, so the servers themselves remember nothing between requests. Such servers are **stateless**, covered in [Stateless services and sessions](lesson:stateless-services-and-sessions).',
        '**Shared data.** Every copy reads and writes the same database and file storage, so they all give the same answers.',
        '**Automation.** Ten servers must run the same version of the code with the same settings. Deploying and monitoring by hand stops working quickly.',
      ],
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
      text: 'App servers are easy to copy because they share nothing. Any copy can handle any request, since the real data lives elsewhere. A database **is** the data. If you run two databases, you have to decide which one holds what, and keep them in agreement when data changes.\n\nThere are two main techniques, each with its own lesson later. One keeps copies of the same data on several machines ([Database replication](lesson:database-replication)). The other splits the data so each machine holds a part ([Sharding](lesson:sharding)). Both add real complexity. So a common path is to scale the app servers out early, and scale the database up for as long as that works.',
    },
    {
      kind: 'think',
      question: 'Three app servers each run at 32% CPU. One fails. What happens to the other two? Now imagine each was running at 70%. What happens then?',
      answer:
        'At 32% each, the same total work is shared by two servers, so each goes to about 48%. Fine. At 70% each, the two survivors would need to run at about 105%, which is more than they have. They overload, slow down and start rejecting requests, so one failure turns into an outage. This is why you keep **headroom**: enough spare capacity that losing a server, or a sudden spike, does not push the rest over the edge.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Autoscaling',
      text: 'Cloud platforms offer **autoscaling**: the platform adds servers when load rises and removes them when it falls. Amazon EC2 Auto Scaling’s documentation gives a typical example of a **target tracking** policy: keep the group’s average CPU at around 50%. When CPU goes above the target, it scales out. When CPU drops below, it scales in. Keeping the target well below 100% is headroom by another name. It leaves spare capacity for spikes while new servers start. This only works smoothly when servers are interchangeable. That is one more reason to keep them stateless.',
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
    'Databases are much harder to scale out than app servers, so they are often scaled up first.',
  ],
  explainIt:
    'There are two ways to add capacity. Vertical scaling moves the app to a bigger machine. It needs no code changes, but there is a ceiling and the largest machines are expensive. Resizing usually means a restart, and it is still one machine that can fail. Horizontal scaling adds more ordinary machines behind a load balancer, which raises the ceiling and means one failure only reduces capacity. It requires the servers to be stateless so any of them can handle any request. App servers are easy to scale out. Databases are harder, so teams often scale the database up first and turn to replication or sharding later.',
});
