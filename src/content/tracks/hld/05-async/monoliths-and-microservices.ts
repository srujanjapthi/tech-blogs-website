import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: monolith ---------- */

const browserM: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'checkout',
  kind: 'browser',
  x: 100,
  y: 170,
  info: 'Neha’s browser. She has just pressed "Place order".',
};

const ordersM: DiagramNode = {
  id: 'orders',
  label: 'Orders',
  sublabel: 'module',
  kind: 'service',
  x: 330,
  y: 170,
  info: 'The part of the code that handles orders. It calls the other modules directly, as ordinary functions.',
};

const inventoryM: DiagramNode = {
  id: 'inventory',
  label: 'Inventory',
  sublabel: 'module',
  kind: 'service',
  x: 555,
  y: 85,
  info: 'Code that tracks stock. Same process, same memory, same deploy as the orders module.',
};

const shippingM: DiagramNode = {
  id: 'shipping',
  label: 'Shipping',
  sublabel: 'module',
  kind: 'service',
  x: 555,
  y: 255,
  info: 'Code that creates shipments. Also part of the same application.',
};

const dbM: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'one schema',
  kind: 'database',
  x: 730,
  y: 170,
  w: 120,
  info: 'One database holds orders, stock and shipments, so a single transaction can change all three.',
};

/* ---------- Diagram 2: microservices ---------- */

const browserS: DiagramNode = { ...browserM, x: 90, y: 150 };

const orderSvc: DiagramNode = {
  id: 'orders',
  label: 'Order service',
  sublabel: 'own deploy',
  kind: 'service',
  x: 300,
  y: 150,
  w: 150,
  info: 'A separate application, deployed on its own and owned by one team. It must call the other services over the network.',
};

const ordersDb: DiagramNode = {
  id: 'orders-db',
  label: 'Orders DB',
  sublabel: 'only orders',
  kind: 'database',
  x: 300,
  y: 290,
  info: 'Only the order service reads and writes this database.',
};

const inventorySvc: DiagramNode = {
  id: 'inventory',
  label: 'Inventory',
  sublabel: 'service',
  kind: 'service',
  x: 530,
  y: 60,
  info: 'A separate service that owns stock levels. Others can only change stock through its API, like ordering at its counter.',
};

const inventoryDb: DiagramNode = {
  id: 'inventory-db',
  label: 'Stock DB',
  sublabel: 'only inventory',
  kind: 'database',
  x: 720,
  y: 60,
  w: 140,
  info: 'Owned by the inventory service. No other service connects to it.',
};

const shippingSvc: DiagramNode = {
  id: 'shipping',
  label: 'Shipping',
  sublabel: 'service',
  kind: 'service',
  x: 530,
  y: 240,
  info: 'A separate service that creates shipments with courier companies.',
};

const shippingDb: DiagramNode = {
  id: 'shipping-db',
  label: 'Shipping DB',
  sublabel: 'only shipping',
  kind: 'database',
  x: 720,
  y: 240,
  w: 140,
  info: 'Owned by the shipping service.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Three years ago, five engineers built a shopping app as one application. Adding a feature was quick: change the code, test it, ship it. Today eighty engineers work in that same code, and everything goes out together in one release every Thursday. This week, a small bug in the coupon code is holding back a new payment screen, a search fix and twenty other changes that are ready.\n\nSooner or later someone asks: should we split the app into many small services? It sounds like an easy win. It isn’t free. Let’s follow one order through both designs and see what each one really costs.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'One family kitchen, or a food court',
      text: 'Picture a big joint family that cooks in one kitchen. Everyone shares the stove, the shelves and the storeroom. Need the salt? Someone passes it across the counter in a second. Lunch comes together as one effort, and either all of it is ready or none of it is. But with twenty people in one kitchen, they keep bumping into each other.\n\nA food court works the other way. Each stall has its own counter, its own kitchen and its own stock. The dosa stall can change its menu without asking the juice stall, and if one stall shuts for the day, the others keep serving. But a meal from three stalls means queuing at three counters, and one may run out after you’ve paid at the other two.',
    },
    {
      kind: 'table',
      caption: 'Every part of the kitchen and the food court has a partner in software.',
      columns: ['Kitchen or food court', 'In software'],
      rows: [
        ['One family kitchen', 'A monolith: one application, one deploy'],
        ['Passing the salt across the counter', 'A function call inside one process'],
        ['One shared storeroom', 'One shared database'],
        ['Separate stalls, each with its own counter', 'Microservices, each with its own API'],
        ['Each stall’s own stock', 'A database per service'],
        ['Three counters, and one runs out', 'Network calls and partial failure'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Deployable', meaning: 'A unit of software you build, release and run on its own.' },
        { term: 'Monolith', meaning: 'An application built and deployed as a single unit. A process is one running program with its own memory. In a monolith, all features run in the same process and usually share one database. You can still run many copies of it behind a load balancer.' },
        { term: 'Modular monolith', meaning: 'A monolith with strict internal boundaries. Modules talk only through defined interfaces and own their own tables. Everything still ships as one deployable.' },
        { term: 'Microservices', meaning: 'A design where the system is split into small services. Each one is deployed on its own, owns its own data, and talks to the others over the network.' },
      ],
    },
    { kind: 'heading', text: 'One order, two designs' },
    {
      kind: 'text',
      text: 'Neha taps **Place order** for one pair of running shoes, item `A1`. The system must reserve the stock, save the order and create a shipment. First, inside a monolith: one kitchen, everything within reach.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Placing an order inside a monolith',
        width: 800,
        height: 340,
        nodes: [browserM, ordersM, inventoryM, shippingM, dbM],
        edges: [
          { id: 'b-o', from: 'browser', to: 'orders' },
          { id: 'o-i', from: 'orders', to: 'inventory' },
          { id: 'o-s', from: 'orders', to: 'shipping' },
          { id: 'o-d', from: 'orders', to: 'db' },
        ],
        groups: [{ id: 'app', label: 'One application: one process, one deploy', x: 245, y: 20, w: 400, h: 300 }],
        steps: [
          {
            title: 'The request reaches the orders code',
            caption: 'Neha’s browser sends the order. The application hands it to the orders module, which opens a database transaction.',
            focus: ['browser', 'orders'],
            activeEdges: ['b-o'],
            packets: [{ path: ['browser', 'orders'], label: 'POST /orders' }],
            inspect: [{ label: 'HTTP request', content: 'POST /orders HTTP/1.1\nHost: shop.example.com\nContent-Type: application/json\n\n{ "sku": "A1", "qty": 1, "address": "…" }' }],
          },
          {
            title: 'Reserve stock: a function call',
            caption: 'The orders module calls `inventory.reserve()`. It’s an ordinary function call in the same process, like passing the salt. It takes well under a microsecond, and it can’t get lost on a network.',
            focus: ['orders', 'inventory'],
            activeEdges: ['o-i'],
            nodeState: { inventory: { tone: 'busy', badge: 'reserving' } },
            packets: [{ path: ['orders', 'inventory'], label: 'reserve()', tone: 'data' }],
            inspect: [{ label: 'Code', content: "inventory.reserve(tx, 'A1', 1)\n// runs: UPDATE stock SET qty = qty - 1\n//       WHERE sku = 'A1' AND qty >= 1" }],
          },
          {
            title: 'Create the shipment: another function call',
            caption: 'Next it calls `shipping.createShipment()`, again in the same process and inside the same open transaction.',
            focus: ['orders', 'shipping'],
            activeEdges: ['o-s'],
            nodeState: { inventory: { tone: 'ok', badge: 'reserved' }, shipping: { tone: 'busy', badge: 'creating' } },
            packets: [{ path: ['orders', 'shipping'], label: 'createShipment()', tone: 'data' }],
            inspect: [{ label: 'Code', content: 'shipping.createShipment(tx, order)\n// runs: INSERT INTO shipments …' }],
          },
          {
            title: 'One transaction commits everything',
            caption: 'The order row, the stock change and the shipment are committed together. If any step had failed, the whole transaction would roll back, and nothing would be left half done.',
            focus: ['orders', 'db'],
            activeEdges: ['o-d'],
            nodeState: { db: { tone: 'ok', badge: 'committed' }, inventory: { tone: 'ok' }, shipping: { tone: 'ok' } },
            packets: [{ path: ['orders', 'db'], label: 'COMMIT', tone: 'data' }],
            inspect: [{ label: 'SQL', content: "BEGIN;\nUPDATE stock SET qty = qty - 1\n  WHERE sku = 'A1' AND qty >= 1;\nINSERT INTO orders (id, sku, qty) VALUES (1001, 'A1', 1);\nINSERT INTO shipments (order_id) VALUES (1001);\nCOMMIT;" }],
          },
          {
            title: 'Neha gets an answer',
            caption: 'The application responds `201 Created`. One process, one database, one transaction. It’s easy to reason about and easy to debug.',
            focus: ['browser', 'orders'],
            activeEdges: ['b-o'],
            nodeState: { browser: { tone: 'ok', badge: '201', note: 'order 1001 placed' } },
            packets: [{ path: ['orders', 'browser'], label: '201 Created', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the food court. Orders, inventory and shipping are separate services, each with its own database. Watch for every new place where something can go wrong.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Placing an order across microservices',
        width: 800,
        height: 340,
        nodes: [browserS, orderSvc, ordersDb, inventorySvc, inventoryDb, shippingSvc, shippingDb],
        edges: [
          { id: 'b-o', from: 'browser', to: 'orders' },
          { id: 'o-od', from: 'orders', to: 'orders-db' },
          { id: 'o-i', from: 'orders', to: 'inventory' },
          { id: 'i-id', from: 'inventory', to: 'inventory-db' },
          { id: 'o-s', from: 'orders', to: 'shipping' },
          { id: 's-sd', from: 'shipping', to: 'shipping-db' },
        ],
        steps: [
          {
            title: 'The request reaches the order service',
            caption: 'Same order from Neha. This time it arrives at the order service, a separate application with its own deploy.',
            focus: ['browser', 'orders'],
            activeEdges: ['b-o'],
            packets: [{ path: ['browser', 'orders'], label: 'POST /orders' }],
          },
          {
            title: 'Reserve stock: a network call',
            caption: 'The order service can’t call a function in the inventory code. It sends an HTTP request instead, like ordering at another stall’s counter. That costs a network round trip plus encoding and decoding. And the request can be slow, fail or time out.',
            focus: ['orders', 'inventory'],
            activeEdges: ['o-i'],
            nodeState: { browser: { note: 'waiting…' } },
            packets: [{ path: ['orders', 'inventory'], label: 'POST /reservations' }],
            inspect: [{ label: 'HTTP request', content: 'POST /reservations HTTP/1.1\nHost: inventory.internal\nContent-Type: application/json\n\n{ "orderId": 1001, "sku": "A1", "qty": 1 }' }],
          },
          {
            title: 'Inventory reserves stock in its own database',
            caption: 'The inventory service updates *its* database and replies. That change is committed now, on its own. No transaction links it to whatever the order service does next.',
            focus: ['orders', 'inventory', 'inventory-db'],
            activeEdges: ['o-i', 'i-id'],
            nodeState: { 'inventory-db': { tone: 'ok', badge: 'reserved' }, browser: { note: 'waiting…' } },
            packets: [
              { path: ['inventory', 'inventory-db'], label: 'UPDATE', tone: 'data' },
              { path: ['inventory', 'orders'], label: '201 res_31', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The order service saves the order',
            caption: 'The order service writes the order to its own database with status `pending`.',
            focus: ['orders', 'orders-db'],
            activeEdges: ['o-od'],
            nodeState: { 'orders-db': { tone: 'ok', badge: 'pending' }, 'inventory-db': { badge: 'reserved' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['orders', 'orders-db'], label: 'INSERT', tone: 'data' }],
          },
          {
            title: 'The order service calls shipping',
            caption: 'Next, the order service asks the shipping service to create a shipment. It will wait at most 2 seconds for an answer.',
            focus: ['orders', 'shipping'],
            activeEdges: ['o-s'],
            nodeState: { 'orders-db': { badge: 'pending' }, 'inventory-db': { badge: 'reserved' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['orders', 'shipping'], label: 'POST /shipments' }],
            inspect: [{ label: 'HTTP request', content: 'POST /shipments HTTP/1.1\nHost: shipping.internal\nContent-Type: application/json\n\n{ "orderId": 1001, "address": "…" }' }],
          },
          {
            title: 'Shipping saves a shipment, then stalls',
            caption: 'The shipping service writes the shipment to its own database. Then, before it can reply, it stalls. It might be overloaded, or waiting on a courier company’s slow API.',
            focus: ['shipping', 'shipping-db'],
            activeEdges: ['s-sd'],
            nodeState: { 'shipping-db': { tone: 'ok', badge: 'shipment saved' }, shipping: { tone: 'busy', badge: 'stalled' }, browser: { note: 'waiting…' } },
            packets: [{ path: ['shipping', 'shipping-db'], label: 'INSERT', tone: 'data' }],
          },
          {
            title: 'The shipping call times out',
            caption: 'A **timeout** is the longest a caller is willing to wait (covered in [Timeouts, Retries and Backoff](lesson:timeouts-retries-and-backoff)). After 2 seconds with no reply, the order service gives up. Did shipping fail before creating the shipment, or create it and fail to reply? From where it stands, it can’t tell.',
            focus: ['orders', 'shipping'],
            activeEdges: ['o-s'],
            nodeState: { orders: { tone: 'error', badge: 'timeout' }, shipping: { tone: 'busy', badge: 'stalled' }, 'orders-db': { badge: 'pending' }, 'inventory-db': { badge: 'reserved' }, browser: { note: 'waiting…' } },
          },
          {
            title: 'The system is half done',
            caption: 'Stock is reserved, the order is pending, and this time a shipment does exist, though the order service doesn’t know it. Neha is still waiting. There’s no transaction to roll back. The order service can retry (safe only if shipping is idempotent), undo the reservation, or accept the order and finish later.',
            focus: ['orders', 'orders-db', 'inventory-db', 'shipping-db'],
            nodeState: {
              'inventory-db': { tone: 'warn', badge: 'reserved' },
              'orders-db': { tone: 'warn', badge: 'pending' },
              'shipping-db': { tone: 'warn', badge: 'shipment saved' },
              shipping: { tone: 'error', badge: 'no reply' },
              browser: { note: 'waiting…' },
            },
            inspect: [{ label: 'State across services', content: 'inventory:  reservation res_31 for order 1001\norders:     order 1001, status = pending\nshipping:   shipment for 1001 saved\n            (the order service thinks: unknown)' }],
          },
          {
            title: 'Every arrow is a new failure point',
            caption: 'In the monolith, only the browser call and the database could fail. Here every arrow between services is a network call. It can be slow, fail, or succeed without the caller finding out. Each one needs a timeout, a retry policy and a plan for partial failure.',
            focus: ['orders', 'inventory', 'shipping'],
            activeEdges: ['o-i', 'o-s'],
            nodeState: { inventory: { tone: 'warn', badge: 'can fail' }, shipping: { tone: 'warn', badge: 'can fail' } },
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'None of this is unsolvable. Retries with [idempotency keys](lesson:delivery-guarantees-and-idempotency) make repeat calls safe. Multi-step work across services is handled with **sagas**. A saga is a series of local transactions, with undo steps that reverse earlier ones if a later step fails (covered in [Distributed Transactions and Sagas](lesson:distributed-transactions-and-sagas)). The catch is that you have to build all of it. The monolith gave you one transaction for free.',
    },
    { kind: 'heading', text: 'What you gain and what you pay' },
    {
      kind: 'table',
      columns: ['', 'Microservices give you', 'Microservices cost you'],
      rows: [
        ['Deploying', 'Each team ships its service on its own schedule, without coordinating a big release.', 'Many deployment pipelines to maintain. A pipeline is the automated steps that test and release a service. API changes must also keep working for services that haven’t updated yet.'],
        ['Scaling', 'Scale only the busy part: 30 copies of search, 3 of billing.', 'More machines or [containers](lesson:containers-and-orchestration), and more network traffic overall. A container is a packaged program that shares a machine while staying isolated from others.'],
        ['Teams', 'A team can own a service end to end and choose what fits it.', 'Coordination moves into API contracts, and shared standards still matter.'],
        ['Failures', 'A crash in one service need not take down the others.', 'Calls fail and add latency; one slow dependency can slow everything that calls it.'],
        ['Data', 'Each service can pick the database that suits it.', 'No joins or transactions across services; data is eventually consistent between them.'],
        ['Debugging', 'Smaller codebases are easier to understand one at a time.', 'One request crosses many services and logs. To follow it you need distributed tracing, which records one request’s path and timing through every service it touches (see [Logs, Metrics and Traces](lesson:observability)).'],
      ],
    },
    {
      kind: 'text',
      text: 'Here’s a useful way to read that table. Microservices mostly solve **people** problems: many teams getting in each other’s way in one codebase and one release, like the coupon bug holding up everyone’s Thursday. They also help when parts of the system need very **different scaling**. In return, they create **technical** problems: networks, distributed data and a lot more operations work. If you don’t have the first kind of problem yet, you pay the costs and get none of the benefits.\n\n**Microservices solve team problems by creating network problems.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Amazon’s move to services',
      text: 'Amazon’s CTO Werner Vogels wrote about this problem in [Modern applications at AWS](https://www.allthingsdistributed.com/2019/08/modern-applications-at-aws.html) (2019). In 1998, every Amazon team worked on one giant "bookstore" application with a giant database. Every release had to be coordinated across every team. Amazon then began splitting the application into smaller pieces called services. It also reorganized into small teams, "small enough that we could feed each team with only two pizzas", each owning a product, service or feature set.',
    },
    { kind: 'heading', text: 'The modular monolith: one kitchen, labelled shelves' },
    {
      kind: 'text',
      text: 'Many problems blamed on monoliths come from missing boundaries, not from being one deployable. Back in the family kitchen, imagine each cook owns one labelled shelf, and nobody takes from another cook’s shelf without asking. It’s still one kitchen, but the bumping into each other stops.\n\nThat’s a **modular monolith**. Each module, such as orders, inventory or shipping, has a clear public interface and owns its own tables. Other modules can’t reach into its internals. The shipping module may call `inventory.reserve()`, but it may not run its own `UPDATE stock …` query against the inventory module’s tables. You keep function calls, one deploy and real transactions, and the code stays organized.\n\nIt also keeps your options open. A module with clean boundaries is much easier to move into its own service later than code that reaches everywhere.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Shopify’s modular monolith',
      text: 'Shopify chose this path for one of the largest Ruby on Rails codebases in existence. More than a thousand developers have worked on it for over a decade. In [Deconstructing the Monolith](https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity) (2019), Shopify explains that it wanted more modularity without more deployment units. Microservices would have meant more pipelines, more infrastructure, and network delay on every call between services. Instead, Shopify reorganized the code into components such as orders, shipping, inventory and billing. Each has a public interface and its own data.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'A common guideline: start with a monolith',
      text: 'Much of the industry’s advice is to start with a well-structured monolith, and split out a service only when there’s a clear reason. For example: a part that needs to scale very differently, a team blocked by shared releases, or a component that needs different reliability or security rules. This is a guideline, not a law. Some organizations have good reasons to start with a few services. "Large companies use microservices" isn’t one of them.',
    },
    { kind: 'heading', text: 'Conway’s law' },
    {
      kind: 'text',
      text: 'In a 1968 paper, "How Do Committees Invent?", Melvin Conway made an observation. Organizations that design systems tend to produce designs that copy their own communication structure. This is now called **Conway’s law**.\n\nSay one team owns checkout and another owns the product catalog. You tend to end up with a checkout component and a catalog component joined by an agreed interface. That happens whether or not it’s the best split for the product.\n\nIn practice it works both ways. Service boundaries tend to follow team boundaries, and if they don’t, teams end up coordinating on every change. **When you draw service boundaries, you’re also drawing team boundaries, and the reverse.**',
    },
    { kind: 'heading', text: 'Database per service' },
    {
      kind: 'text',
      text: 'In the microservices diagram, each service had its own database. That’s on purpose. In the food court, the dosa stall doesn’t walk into the biryani stall’s storeroom for rice; it asks at the counter. If several services share one database, they’re tied together through it, even if their code is separate:',
    },
    {
      kind: 'list',
      items: [
        '**Schema changes break other teams.** Renaming a column in `orders` can break the reporting service that reads it directly.',
        '**You lose independent deploys.** A schema migration is a script that changes a table’s structure, such as renaming a column. It has to be coordinated across every service that touches the table.',
        '**Load leaks across services.** One service’s heavy query slows every other service on that database.',
        '**Ownership blurs.** When three services write to the same table, nobody is sure which one enforces the rules.',
      ],
    },
    {
      kind: 'text',
      text: 'With a database per service, other services get data only through the owner’s API or the events it publishes (see [Pub/Sub and Event Streaming](lesson:pub-sub-and-event-streaming)). The cost is real. A report that used to be one SQL join now needs several API calls. Or it needs a separate read-only copy of the data built from events, and that copy can lag behind. And since each service runs its own database, there are more databases to operate, back up and monitor.\n\n**Each service owns its data, and everyone else asks at the counter.**',
    },
    {
      kind: 'think',
      question: 'A five-person startup with one product wants to build it as twelve microservices from day one "so it can scale". What would you ask them?',
      answer:
        'Which of their problems would twelve services solve today? With five engineers, there are no teams blocking each other. One well-built monolith behind a load balancer can serve a large number of users. Meanwhile, twelve services would bring network failures between every pair of services, no transactions across services, twelve deploy pipelines and distributed debugging. A modular monolith with clean boundaries gives them speed now. It also gives an easy path to split out services later, when a specific part needs to scale differently or the team grows.',
    },
  ],
  takeaways: [
    'A **monolith** is one deployable; it can still run as many copies behind a load balancer. A **modular monolith** adds strict internal boundaries.',
    '**Microservices** are independently deployable services that own their data and talk over the network.',
    'They give you independent deploys, independent scaling, team independence and failures that stay contained. They cost you network failures, latency, distributed data and much more operations work.',
    'A common guideline is to start with a well-structured monolith and split out services when there’s a clear reason.',
    '**Conway’s law**: system structure tends to mirror team communication structure, so design service and team boundaries together.',
    'Give each service its own database. Sharing one database couples services through the schema, deploys and load.',
  ],
  explainIt:
    'In a monolith, placing an order is a few function calls and one database transaction, so it’s simple to build, test and debug. Microservices split the system into services that deploy on their own and own their data. Teams can ship and scale separately, and failures stay contained. But every call becomes a network call that can fail or time out, and there are no transactions across services, so I need timeouts, idempotent retries and sagas. Given those costs, I’d usually start with a modular monolith and split out a service only for a clear reason, such as very different scaling needs or teams blocking each other. When I do split, each service gets its own database, because a shared database ties services together through the schema.',
  references: [
    {
      title: 'Monolith First',
      url: 'https://martinfowler.com/bliki/MonolithFirst.html',
      source: 'martinfowler.com',
      note: 'Martin Fowler’s short case for starting a new project as a monolith and splitting it later (2015).',
    },
    {
      title: 'Deconstructing the Monolith: Designing Software that Maximizes Developer Productivity',
      url: 'https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity',
      source: 'Shopify Engineering',
      note: 'Why a very large codebase was split into components inside one deployable instead of into microservices (2019).',
    },
    {
      title: 'Modern applications at AWS',
      url: 'https://www.allthingsdistributed.com/2019/08/modern-applications-at-aws.html',
      source: 'All Things Distributed (Werner Vogels)',
      note: 'Amazon’s own account of leaving its monolith, and how team structure changed with the architecture.',
    },
    {
      title: 'How Do Committees Invent?',
      url: 'https://www.melconway.com/Home/Committees_Paper.html',
      source: 'Melvin E. Conway (Datamation, 1968)',
      note: 'The original paper behind Conway’s law.',
    },
  ],
});
