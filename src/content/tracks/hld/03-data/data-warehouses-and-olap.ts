import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: analytics on the production database ---------- */

const priya: DiagramNode = {
  id: 'priya',
  label: 'Priya',
  sublabel: 'checking out',
  kind: 'mobile',
  x: 90,
  y: 100,
  w: 124,
  info: 'A customer paying for her weekly groceries. Every order she places is a handful of small, fast queries on the orders database.',
};

const shopApp: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'grocery app',
  kind: 'server',
  x: 330,
  y: 100,
  w: 140,
  info: 'Runs the grocery app. It gives each database query 2 seconds before it gives up and tells the customer something went wrong.',
};

const ordersDb: DiagramNode = {
  id: 'db',
  label: 'Orders DB',
  sublabel: 'PostgreSQL · 50 GB',
  kind: 'database',
  x: 610,
  y: 200,
  w: 170,
  info: 'The production database. Its `orders` table holds three years of orders, about 20 crore rows. It’s tuned for many small reads and writes, each touching a few rows through an index.',
};

const arjunDash: DiagramNode = {
  id: 'dash',
  label: 'Arjun',
  sublabel: 'weekly dashboard',
  kind: 'user',
  x: 90,
  y: 300,
  w: 150,
  info: 'Arjun from the business team. His dashboard sends one big query every Monday morning, straight to the production database.',
};

const weeklyQuery =
  "SELECT city,\n       date_trunc('week', created_at) AS week,\n       SUM(total_paise) AS revenue_paise\nFROM orders\nWHERE created_at >= now() - interval '2 years'\nGROUP BY city, week;";

/* ---------- Diagram 2: feeding the warehouse with CDC ---------- */

const pipeApp: DiagramNode = { ...shopApp, x: 100, y: 90, info: 'The grocery app. It writes orders to its own database and knows nothing about analytics.' };

const pipeDb: DiagramNode = {
  ...ordersDb,
  x: 340,
  y: 90,
  info: 'The production database. Every committed change is first written to its write-ahead log (WAL), which is what the CDC connector reads.',
};

const cdc: DiagramNode = {
  id: 'cdc',
  label: 'CDC connector',
  sublabel: 'reads the WAL',
  kind: 'worker',
  x: 620,
  y: 90,
  w: 150,
  info: 'A small service, such as Debezium, that follows the database’s change log and turns every insert, update and delete into an event. After a one-time copy when it first starts, it doesn’t query the tables.',
};

const stream: DiagramNode = {
  id: 'stream',
  label: 'Event stream',
  sublabel: 'Kafka topic',
  kind: 'queue',
  x: 620,
  y: 290,
  w: 160,
  info: 'A durable, ordered log of events, such as a Kafka topic. The connector appends to it, and loaders read from it at their own pace.',
};

const warehouse: DiagramNode = {
  id: 'wh',
  label: 'Warehouse',
  sublabel: 'raw + star schema',
  kind: 'database',
  x: 340,
  y: 290,
  w: 160,
  info: 'A database built for analytics. It keeps the raw change events, and SQL jobs inside it turn them into clean fact and dimension tables.',
};

const pipeDash: DiagramNode = { ...arjunDash, x: 100, y: 290, info: 'Arjun’s dashboard, now pointed at the warehouse instead of the production database.' };

/* ---------- Diagram 3: a columnar query with date partitions ---------- */

const analyst: DiagramNode = {
  id: 'arjun',
  label: 'Arjun',
  sublabel: 'dashboard',
  kind: 'user',
  x: 90,
  y: 190,
  w: 124,
  info: 'Arjun asks for revenue per city per week over the last 8 weeks.',
};

const engine: DiagramNode = {
  id: 'engine',
  label: 'Query engine',
  sublabel: 'warehouse',
  kind: 'server',
  x: 330,
  y: 190,
  w: 144,
  info: 'Plans the query, works out which partitions and columns it needs, reads only those, and does the adding up.',
};

const column = (id: string, label: string, sublabel: string, y: number, info: string): DiagramNode => ({
  id,
  label,
  sublabel,
  kind: 'file',
  x: 620,
  y,
  w: 160,
  info,
});

const colDate = column('c-date', 'order_date', 'column · DATE', 95, 'Every order line’s date, stored together. The table is also split into one partition per day by this column.');
const colStore = column('c-store', 'store_key', 'column · INT64', 180, 'Which store each line was sold from. Lots of repeats, so it compresses very well.');
const colAmount = column('c-amount', 'amount_paise', 'column · INT64', 265, 'What each line cost, in paise. The only number the query adds up.');
const colOther = column('c-other', '9 other columns', 'product_key, …', 350, 'product_key, customer_key, quantity, discount and the rest. This query never touches them.');

const dimStore: DiagramNode = {
  id: 'dim',
  label: 'dim_store',
  sublabel: '120 rows',
  kind: 'database',
  x: 330,
  y: 340,
  info: 'The small store dimension table: one row per store, 120 stores in 12 cities, with each store’s city and area. It turns `store_key` numbers into city names.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Monday, 10:02 am. Priya is paying ₹1,240 for her weekly groceries, and the app just spins. Then: "Something went wrong. Please try again." Across town, Arjun from the business team has opened his weekly dashboard: revenue per city, per week, for the last two years.\n\nBoth are talking to the same database. Priya’s order needs a few rows, found through an index in milliseconds. Arjun’s question needs every order from the last two years: most of the table’s 20 crore rows. For the minutes his query runs, it hogs the disk and the CPU that checkout depends on.\n\nNeither of them is doing anything wrong. They’re asking two very different kinds of question, and one database can’t be great at both. This lesson is about the second kind: where analytics should run, how that store is built, and how data gets there.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The kirana store and the accountant',
      text: 'Lakshmi runs a busy kirana store. At the billing counter, each customer gets a bill in under a minute: items, amounts, payment mode. The counter only ever handles one customer at a time, and it’s quick.\n\nAt month end, her accountant wants to know how much atta sold each week, in each of her two branches. If he sat at the counter flipping through every bill, the queue would reach the road. So every night, the day’s bills are copied into his own register. There, a separate item list and branch list explain the codes on the bills. And for the questions he asks every month, he keeps a sheet of weekly totals, so he doesn’t add up the bills again each time.',
    },
    {
      kind: 'table',
      caption: 'Every part of the shop has a partner in the system.',
      columns: ['At the kirana store', 'In the system'],
      rows: [
        ['The billing counter', 'The production database, doing **OLTP**'],
        ['The accountant’s questions', '**OLAP** queries: big totals over many rows'],
        ['The accountant’s own register', 'A **data warehouse**'],
        ['Copying the day’s bills every night', 'A pipeline: ETL, ELT or change data capture'],
        ['One line per item sold', 'A **fact table**'],
        ['The item list and the branch list', '**Dimension tables**'],
        ['The sheet of weekly totals', 'A **materialized aggregate**'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'OLTP', meaning: 'Online transaction processing: the app’s everyday work. Many small reads and writes, each touching a few rows. "Place order 7781."' },
        { term: 'OLAP', meaning: 'Online analytical processing: big questions that scan many rows, read a few columns, and add or count them. "Revenue per city last month."' },
        { term: 'Data warehouse', meaning: 'A separate database built for analytics, holding a copy of data from the app’s databases and other sources.' },
        { term: 'Columnar storage', meaning: 'Storing each column’s values together on disk, instead of each row’s values together.' },
        { term: 'Fact table', meaning: 'A big table with one row per event worth measuring, such as one item sold, holding numbers and keys to the dimensions.' },
        { term: 'Dimension table', meaning: 'A small table that describes something facts refer to, such as a product, a store or a date.' },
      ],
    },
    { kind: 'heading', text: 'Two kinds of questions' },
    {
      kind: 'text',
      text: 'Put Priya’s query next to Arjun’s and they barely look like the same job. Priya’s touches one order and every column of it. Arjun’s touches every order and only three columns of each: the date, the city and the total. One needs an answer in milliseconds, thousands of times a second. The other runs a few times a day and can take seconds.',
    },
    {
      kind: 'table',
      columns: ['', 'OLTP (the app)', 'OLAP (analytics)'],
      rows: [
        ['Typical question', '"Show order 7781"', '"Revenue per city per week"'],
        ['Rows touched', 'A few, found through an index', 'Millions or billions, scanned'],
        ['Columns touched', 'Most of the row', 'A few out of many'],
        ['Writes', 'Constant small inserts and updates', 'Large batches loaded in'],
        ['Speed needed', 'Milliseconds', 'Seconds, sometimes minutes'],
        ['Who asks', 'Customers, through the app', 'Analysts, dashboards, reports'],
        ['Data', 'The current state', 'History, often years of it'],
      ],
    },
    { kind: 'heading', text: 'Why the dashboard broke checkout' },
    {
      kind: 'text',
      text: 'Here’s Monday morning step by step. The numbers are estimates for a mid-sized app: 20 crore orders at about 250 bytes each is about 50 GB.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One analytics query on the production database',
        width: 800,
        height: 380,
        nodes: [priya, shopApp, ordersDb, arjunDash],
        edges: [
          { id: 'p-app', from: 'priya', to: 'app' },
          { id: 'app-db', from: 'app', to: 'db' },
          { id: 'dash-db', from: 'dash', to: 'db' },
        ],
        steps: [
          {
            title: '10:00: checkout is fast',
            caption: 'An ordinary Monday. Every order is one small insert into the `orders` table, and the database answers in about 3 ms. Arjun’s dashboard is connected to the same database. Watch what happens when he opens it.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { db: { tone: 'ok', badge: '~3 ms' } },
            packets: [
              { path: ['app', 'db'], label: 'INSERT order' },
              { path: ['db', 'app'], label: 'INSERT 0 1', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Checkout query', content: "INSERT INTO orders\n  (customer_id, store_id, city, total_paise, created_at)\nVALUES (42, 17, 'Pune', 124000, now());" }],
          },
          {
            title: '10:02: the dashboard asks its question',
            caption: 'Arjun opens his dashboard, and it sends one query: revenue per city per week for two years.',
            focus: ['dash', 'db'],
            activeEdges: ['dash-db'],
            packets: [{ path: ['dash', 'db'], label: 'SELECT … GROUP BY' }],
            inspect: [{ label: 'Dashboard query', content: weeklyQuery }],
          },
          {
            title: 'The database reads everything',
            caption: 'No index helps here: the query needs most of the table’s rows. So the database scans the whole table, and because it stores data row by row, it reads all 25 columns of every row to use three of them. That’s about 50 GB of reading.',
            focus: ['dash', 'db'],
            activeEdges: ['dash-db'],
            nodeState: { db: { tone: 'busy', badge: 'reading 50 GB', note: 'disk and CPU maxed out' } },
            inspect: [{ label: 'Query plan (simplified)', content: "HashAggregate\n  Group Key: city, date_trunc('week', created_at)\n  ->  Seq Scan on orders\n        Filter: (created_at >= ...)", language: 'text' }],
          },
          {
            title: 'Priya taps Place order',
            caption: 'Priya’s order arrives at the app server, exactly like the one a minute ago.',
            focus: ['priya', 'app'],
            activeEdges: ['p-app'],
            nodeState: { db: { tone: 'busy', badge: 'reading 50 GB' } },
            packets: [{ path: ['priya', 'app'], label: 'POST /orders' }],
            inspect: [{ label: 'HTTP request', content: 'POST /orders HTTP/1.1\nHost: api.grocery.example\nContent-Type: application/json\n\n{ "cartId": "c-5521", "totalPaise": 124000 }' }],
          },
          {
            title: 'Her insert waits in line',
            caption: 'The app sends the same insert. Nothing locks it out: in PostgreSQL, a query that only reads never blocks an insert. But the insert still needs the disk and a CPU core, and the scan is hogging both. So its 3 ms stretches into seconds.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { db: { tone: 'error', badge: 'reading 50 GB', note: 'checkout queries waiting' }, priya: { note: 'spinning…' } },
            packets: [{ path: ['app', 'db'], label: 'INSERT order' }],
          },
          {
            title: 'The app gives up',
            caption: 'The app’s own rule is to wait at most 2 seconds for the database. Time’s up, so it stops waiting and answers 503: something went wrong. Many other customers see the same message in these minutes.',
            focus: ['priya', 'app', 'db'],
            activeEdges: ['p-app'],
            nodeState: { app: { tone: 'warn', badge: 'timeout 2 s' }, priya: { tone: 'error', badge: '503' }, db: { tone: 'busy', badge: 'reading 50 GB' } },
            packets: [{ path: ['app', 'priya'], label: '503', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 503 Service Unavailable\nContent-Type: application/json\n\n{ "error": "Something went wrong. Please try again." }' }],
          },
          {
            title: 'Minutes later, Arjun gets his chart',
            caption: 'The scan finishes and two years of weekly numbers come back. The query was correct and so was checkout. They just shouldn’t share one machine. The fix is to give analytics its own copy of the data, stored in a way built for this kind of question.',
            focus: ['dash', 'db'],
            activeEdges: ['dash-db'],
            nodeState: { db: { tone: 'ok', badge: 'done' }, dash: { tone: 'ok', badge: 'chart ready' } },
            packets: [{ path: ['db', 'dash'], label: 'result rows', tone: 'response' }],
            inspect: [{ label: 'Result (a few rows)', content: 'city    | week       | revenue_paise\n--------+------------+--------------\nChennai | 2024-12-02 |    908417300\nPune    | 2024-12-02 |    847120300\n...', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A common first step is to point the dashboard at a [read replica](lesson:database-replication) instead. That protects checkout, and for a small team it’s often enough for a while. But the replica stores rows exactly like the leader, so the query is still slow. And its tables are shaped for the app, not for questions about the business.\n\n**Customers and analysts ask different questions, so give them different databases.**',
    },
    {
      kind: 'think',
      question: 'Why not just add an index on `created_at` so Arjun’s query runs faster?',
      answer:
        'An index helps when a query needs a **few** rows: it jumps straight to them. Arjun’s query needs nearly all of two years’ rows, so the database would still read most of the table, and a full scan is usually cheaper than millions of index jumps. Meanwhile every extra index makes every checkout insert do more work. Indexes speed up finding rows, not reading all of them.',
    },
    { kind: 'heading', text: 'Getting data in: ETL, ELT and change data capture' },
    {
      kind: 'text',
      text: 'A warehouse is only useful if it’s fed. Data has to be copied from the app’s databases, and often from other places too: payments, support tickets, app events. There are two classic recipes.\n\n**ETL** stands for extract, transform, load. A job pulls data out of the source, cleans and reshapes it on the way, and loads only the finished tables into the warehouse. That made sense when warehouse storage was expensive.\n\n**ELT** swaps the last two steps. Load the raw data first, untouched, then transform it inside the warehouse, usually with SQL. Storage is cheap now and warehouses are fast, so ELT has become common. Its big advantage: when someone finds a bug or needs a new column, the raw data is still there to transform again.',
    },
    {
      kind: 'text',
      text: 'Either way, the **extract** step needs care. The simple version runs a query every night: give me orders changed since yesterday. That’s a smaller version of Arjun’s scan on the production database. It misses rows that were deleted, and it can only see a row’s latest state, not each change along the way.\n\nThe better way is **change data capture**, or **CDC**. Databases already write every change to a log. PostgreSQL writes each change to its **write-ahead log** (WAL) before applying it, so it can recover after a crash. MySQL keeps a **binary log** of changes, so replicas can copy them. A CDC connector follows that log and turns every insert, update and delete into an event, in commit order, within seconds. Apart from a one-time snapshot when it first starts, it never queries the tables, so checkout barely feels it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Feeding the warehouse with CDC and ELT',
        width: 800,
        height: 380,
        nodes: [pipeApp, pipeDb, cdc, stream, warehouse, pipeDash],
        edges: [
          { id: 'app-db', from: 'app', to: 'db' },
          { id: 'db-cdc', from: 'db', to: 'cdc' },
          { id: 'cdc-stream', from: 'cdc', to: 'stream' },
          { id: 'stream-wh', from: 'stream', to: 'wh' },
          { id: 'dash-wh', from: 'dash', to: 'wh' },
        ],
        steps: [
          {
            title: 'Two databases, one pipeline',
            caption: 'The orders database serves the app. The warehouse serves Arjun. Between them runs a pipeline that copies every change across without querying the orders tables. Let’s follow one order through it.',
            focus: ['db', 'cdc', 'stream', 'wh'],
            activeEdges: ['db-cdc', 'cdc-stream', 'stream-wh'],
          },
          {
            title: 'Priya’s order is committed',
            caption: 'The app inserts Priya’s order and commits it. As part of that commit, PostgreSQL writes the change to its write-ahead log.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { db: { badge: 'WAL +1 change' } },
            packets: [
              { path: ['app', 'db'], label: 'INSERT order' },
              { path: ['db', 'app'], label: 'COMMIT', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: "INSERT INTO orders\n  (id, customer_id, store_id, city, total_paise, status)\nVALUES (7781, 42, 17, 'Pune', 124000, 'placed');\n-- plus one order_items row per item\nCOMMIT;" }],
          },
          {
            title: 'The connector reads the change',
            caption: 'The CDC connector, reading the log through PostgreSQL’s logical decoding, sees the new row and turns it into an event. `op: "c"` means create. Nothing ran against the `orders` table itself.',
            focus: ['db', 'cdc'],
            activeEdges: ['db-cdc'],
            packets: [{ path: ['db', 'cdc'], label: 'change: insert', tone: 'event' }],
            inspect: [
              {
                label: 'Change event (simplified)',
                content: '{\n  "op": "c",\n  "before": null,\n  "after": { "id": 7781, "store_id": 17, "city": "Pune",\n             "total_paise": 124000, "status": "placed" },\n  "source": { "table": "orders", "lsn": 3051270312 },\n  "ts_ms": 1796013720000\n}',
              },
            ],
          },
          {
            title: 'Into the event stream',
            caption: 'The connector appends the event to a topic for the `orders` table. The stream keeps events in order and holds them even if the warehouse loader is down for a while.',
            focus: ['cdc', 'stream'],
            activeEdges: ['cdc-stream'],
            nodeState: { stream: { badge: 'orders topic' } },
            packets: [{ path: ['cdc', 'stream'], label: 'event 7781', tone: 'event' }],
          },
          {
            title: 'Loaded raw into the warehouse',
            caption: 'Every minute, a loader copies new events into a raw table in the warehouse, exactly as they arrived. That’s the L of ELT: load first, untouched.',
            focus: ['stream', 'wh'],
            activeEdges: ['stream-wh'],
            nodeState: { wh: { badge: 'raw +1 row' } },
            packets: [{ path: ['stream', 'wh'], label: 'raw events', tone: 'data' }],
            inspect: [{ label: 'raw_orders (some columns)', content: 'op | id   | store_id | total_paise | status | ts_ms\n---+------+----------+-------------+--------+--------------\nc  | 7781 |       17 |      124000 | placed | 1796013720000', language: 'text' }],
          },
          {
            title: 'Transformed inside the warehouse',
            caption: 'A scheduled SQL job, the T of ELT, reads the new raw rows for orders and their items. It writes one clean row per item into the fact table, with keys pointing at the store and product dimensions.',
            focus: ['wh'],
            nodeState: { wh: { tone: 'busy', badge: 'transforming' } },
            inspect: [{ label: 'Transform job (simplified)', content: 'INSERT INTO fact_order_items\n  (order_date, store_key, product_key,\n   quantity, amount_paise)\nSELECT DATE(o.created_at), s.store_key, p.product_key,\n       i.quantity, i.amount_paise\nFROM raw_order_items i\nJOIN raw_orders o  ON o.id = i.order_id\nJOIN dim_store s   ON s.store_id = o.store_id\nJOIN dim_product p ON p.product_id = i.product_id\nWHERE o.op = \'c\' AND o.ts_ms > @last_run;' }],
          },
          {
            title: 'An update is captured too',
            caption: 'Ten minutes later Priya cancels. The app updates the row, and the log carries that change as well. With the table set to log whole old rows (`REPLICA IDENTITY FULL`), the event shows the row before and after. A nightly "changed since yesterday" query would only see the final state, and never sees deleted rows at all.',
            focus: ['app', 'db', 'cdc'],
            activeEdges: ['app-db', 'db-cdc'],
            packets: [
              { path: ['app', 'db'], label: 'UPDATE status' },
              { path: ['db', 'cdc'], label: 'change: update', tone: 'event', delay: 1 },
            ],
            inspect: [{ label: 'Change event (simplified)', content: '{\n  "op": "u",\n  "before": { "id": 7781, "status": "placed" },\n  "after":  { "id": 7781, "status": "cancelled" }\n}' }],
          },
          {
            title: 'Arjun queries the warehouse',
            caption: 'Arjun’s dashboard now asks the warehouse. The orders database never sees his query, so checkout stays at 3 ms. His numbers are a few minutes behind, which is fine for a weekly chart.',
            focus: ['dash', 'wh', 'db'],
            activeEdges: ['dash-wh'],
            nodeState: { db: { tone: 'ok', badge: '~3 ms', note: 'no analytics load' }, dash: { tone: 'ok', badge: 'chart ready' } },
            packets: [
              { path: ['dash', 'wh'], label: 'SELECT … GROUP BY' },
              { path: ['wh', 'dash'], label: 'result rows', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Debezium is a widely used open-source CDC tool built this way: a set of connectors for Kafka Connect, with connectors for PostgreSQL, MySQL, MongoDB, SQL Server, Oracle and others. Its documentation lists what log-based capture buys you: it captures every change, including deletes, with very low delay, without the CPU cost of constant polling.\n\nThe event stream here is a durable log of messages, such as a Kafka topic. It’s covered properly in [Pub/Sub and Event Streaming](lesson:pub-sub-and-event-streaming).\n\n**Copy changes from the log, not from the tables, and production never feels analytics.**',
    },
    { kind: 'heading', text: 'Star schema: facts in the middle' },
    {
      kind: 'text',
      text: 'The app’s tables are shaped for running the app: `orders`, `order_items`, `carts`, `addresses`, many small tables joined in many ways. Analysts want something simpler to ask questions of. The usual shape is a **star schema**.\n\nIn the middle sits one big **fact table**. Each row is one thing that happened and can be measured: here, one item sold. It holds the numbers (quantity, amount in paise) and keys that point outward. Around it sit small **dimension tables** that describe those keys: which product, which store, which customer, which day. Drawn on a whiteboard, the fact table is the center and the dimensions are the points of a star.',
    },
    {
      kind: 'table',
      caption: 'Row counts are estimates for the grocery app after three years.',
      columns: ['Table', 'One row per', 'Example columns', 'Rows'],
      rows: [
        ['`fact_order_items`', 'Item sold', '`order_date`, `store_key`, `product_key`, `customer_key`, `quantity`, `amount_paise`', 'About 60 crore'],
        ['`dim_product`', 'Product', '`product_key`, `name`, `brand`, `category`', 'About 8,000'],
        ['`dim_store`', 'Store', '`store_key`, `store_id`, `city`, `area`', '120'],
        ['`dim_customer`', 'Customer', '`customer_key`, `signup_month`, `city`', 'About 50 lakh'],
        ['`dim_date`', 'Calendar day', '`date`, `week`, `month`, `is_weekend`', 'About 1,100'],
      ],
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Revenue per city and category for November: one join per dimension the question mentions.',
      code: "SELECT s.city,\n       p.category,\n       SUM(f.amount_paise) AS revenue_paise\nFROM fact_order_items AS f\nJOIN dim_store   AS s ON s.store_key   = f.store_key\nJOIN dim_product AS p ON p.product_key = f.product_key\nWHERE f.order_date BETWEEN '2026-11-01' AND '2026-11-30'\nGROUP BY s.city, p.category\nORDER BY revenue_paise DESC;",
    },
    {
      kind: 'text',
      text: 'Read it from the middle. The query filters the fact table to November, joins two small dimensions to turn keys into a city and a category, and adds up the amounts. Every question has this same shape: filter the facts, join the dimensions you need, group, add.\n\nNotice that `dim_product` keeps `category` right on each product row, even though thousands of products repeat "Atta and flour". In the app’s database you’d move categories into their own table to avoid the repetition. Here, repetition is cheap and joins are not, so dimensions stay flat. (Splitting dimensions into further tables has a name, a **snowflake schema**, after its branching shape. It isn’t a feature of the Snowflake product you’ll meet below.) Each dimension also has its own `store_key` or `product_key`, so the warehouse can keep history, such as a store that moved, without depending on the app’s ids.\n\n**One fact table of things that happened, small dimension tables that describe them.**',
    },
    { kind: 'heading', text: 'Rows on disk versus columns on disk' },
    {
      kind: 'text',
      text: 'The second big change is how the data sits on disk. The app’s database stores each row’s values together. That’s ideal for "load order 7781": one small read returns every column.\n\nA **columnar** database does the opposite. All the `order_date` values sit together, then all the `store_key` values, then all the `amount_paise` values.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'The same three fact rows, laid out by row and by column.',
      code: 'Row storage (one row after another):\n  [2026-11-30, store 17, product 512, customer 42, 2, 9000, ...]\n  [2026-11-30, store 17, product 88,  customer 42, 1, 4500, ...]\n  [2026-11-30, store 23, product 512, customer 9,  3, 13500, ...]\n\nColumn storage (one column after another):\n  order_date:   2026-11-30, 2026-11-30, 2026-11-30, ...\n  store_key:    17, 17, 23, ...\n  product_key:  512, 88, 512, ...\n  amount_paise: 9000, 4500, 13500, ...',
    },
    {
      kind: 'text',
      text: 'Now a query that needs three columns reads only those three columns, and skips the rest of the table entirely. Amazon’s Redshift documentation gives the arithmetic: in a table with 100 columns, a query that uses five reads only about 5% of the data. A row store would read the other 95 columns too.\n\nColumns also **compress** far better than rows, because one column holds one kind of value, often repeated. Two common tricks:',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Two simple compression schemes that columnar stores use.',
      code: 'Run-length encoding (values sorted by store):\n  store_key:  17 17 17 17 17 23 23 23 23\n  stored as:  (17 x 5) (23 x 4)\n\nDictionary encoding (few distinct values):\n  status:     delivered delivered cancelled delivered\n  dictionary: 0 = delivered, 1 = cancelled\n  stored as:  0 0 1 0',
    },
    {
      kind: 'text',
      text: 'Run-length encoding stores a value once with a count of how many times it repeats in a row. Dictionary encoding swaps long repeated strings for tiny numbers. Less data on disk means less to read, so compression makes queries faster as well as cheaper.\n\nSo why doesn’t every database store columns? Because inserting one order item now means writing to twelve separate places, one per column, and loading one full row means gathering from all twelve. That’s the app’s main job, so the app’s database keeps rows. Columnar stores take writes in big batches instead.\n\n**Rows suit "everything about one thing". Columns suit "one thing about everything".**',
    },
    {
      kind: 'think',
      question: 'Should the app’s "Your orders" page read from the warehouse, now that it has all the order history?',
      answer:
        'No. That page needs every column of a few rows for one customer, in milliseconds, thousands of times a second: classic OLTP. The warehouse is built for the opposite, and its data is minutes behind, so Priya might not see the order she placed a moment ago. The app’s own database, with an index on `customer_id`, is the right place. The warehouse answers questions about the business, not about one customer’s screen.',
    },
    { kind: 'heading', text: 'Partitioning by date' },
    {
      kind: 'text',
      text: 'Columnar storage skips the columns a query doesn’t need. Partitioning skips the **rows**. Almost every analytics question has a time range, such as last week or last quarter. So warehouses split big fact tables into one partition per day, or per month, by a date column. A query that filters on that date reads only the matching partitions and never opens the rest.\n\nThis is the same word as in [Sharding](lesson:sharding), used for a smaller idea. Here the pieces usually live inside one warehouse, and the point is to skip them, not to spread load over machines. In BigQuery, Google’s warehouse, you declare it when you create the table:',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'A fact table split into one partition per day (BigQuery syntax).',
      code: 'CREATE TABLE shop.fact_order_items (\n  order_date       DATE,\n  order_id         INT64,\n  store_key        INT64,\n  product_key      INT64,\n  customer_key     INT64,\n  quantity         INT64,\n  unit_price_paise INT64,\n  discount_paise   INT64,\n  amount_paise     INT64,\n  payment_mode     STRING,\n  channel          STRING,\n  delivery_slot    STRING\n)\nPARTITION BY order_date\nOPTIONS (require_partition_filter = TRUE);',
    },
    {
      kind: 'text',
      text: '`PARTITION BY order_date` gives each day its own partition, which is BigQuery’s default. You can also partition by month or year. `require_partition_filter` makes BigQuery reject any query on this table that doesn’t filter on `order_date`, so nobody scans three years by accident. BigQuery’s documentation notes that partitioning controls cost by reducing the number of bytes a query reads.\n\nHere’s Arjun’s question for the last 8 weeks, run on the warehouse, with both kinds of skipping at work.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A columnar query that skips most of the table',
        width: 800,
        height: 430,
        nodes: [analyst, engine, colDate, colStore, colAmount, colOther, dimStore],
        groups: [{ id: 'fact', label: 'fact_order_items', x: 525, y: 40, w: 190, h: 380 }],
        edges: [
          { id: 'a-e', from: 'arjun', to: 'engine' },
          { id: 'date-e', from: 'c-date', to: 'engine' },
          { id: 'store-e', from: 'c-store', to: 'engine' },
          { id: 'amount-e', from: 'c-amount', to: 'engine' },
          { id: 'dim-e', from: 'dim', to: 'engine' },
        ],
        steps: [
          {
            title: 'The fact table, stored by column',
            caption: 'Here’s the warehouse copy of the grocery data: about 60 crore order items, 12 columns, three years. Each column is stored on its own, and the table is split into one partition per day. Arjun is about to ask for revenue per city per week.',
            focus: ['engine', 'c-date', 'c-store', 'c-amount', 'c-other'],
            nodeState: { 'c-date': { badge: '1096 days' } },
          },
          {
            title: 'Arjun’s query arrives',
            caption: 'The dashboard sends the weekly revenue query for the last 8 weeks, 5 October to 29 November.',
            focus: ['arjun', 'engine'],
            activeEdges: ['a-e'],
            packets: [{ path: ['arjun', 'engine'], label: 'SELECT … GROUP BY' }],
            inspect: [
              {
                label: 'Dashboard query',
                content: "SELECT s.city,\n       DATE_TRUNC(f.order_date, WEEK(MONDAY)) AS week,\n       SUM(f.amount_paise) AS revenue_paise\nFROM shop.fact_order_items AS f\nJOIN shop.dim_store AS s USING (store_key)\nWHERE f.order_date BETWEEN '2026-10-05' AND '2026-11-29'\nGROUP BY s.city, week;",
              },
            ],
          },
          {
            title: 'Skip partitions outside the dates',
            caption: 'Before reading anything, the engine checks the date filter against the partitions. Only 56 of the 1,096 daily partitions can hold matching rows, so the other 95% of the table is never opened.',
            focus: ['engine', 'c-date'],
            nodeState: { engine: { badge: '56 of 1096 days' }, 'c-date': { badge: '56 days read' } },
            inspect: [{ label: 'Partition pruning', content: 'partitions:  2023-12-01 ... 2026-11-30   (1096)\nfilter:      2026-10-05 ... 2026-11-29\nread:        56 partitions\nskipped:     1040 partitions', language: 'text' }],
          },
          {
            title: 'Read the order_date column',
            caption: 'For those 56 days, the engine reads the `order_date` column. It needs it to put each item into its week.',
            focus: ['engine', 'c-date'],
            activeEdges: ['date-e'],
            nodeState: { engine: { badge: '56 of 1096 days' }, 'c-date': { tone: 'ok', badge: 'read' } },
            packets: [{ path: ['c-date', 'engine'], label: 'order_date', tone: 'data' }],
          },
          {
            title: 'Read store_key',
            caption: 'Next comes `store_key`, for the same 56 days. It’s full of repeats, so it compresses well and reads fast.',
            focus: ['engine', 'c-store'],
            activeEdges: ['store-e'],
            nodeState: { engine: { badge: '56 of 1096 days' }, 'c-store': { tone: 'ok', badge: 'read' } },
            packets: [{ path: ['c-store', 'engine'], label: 'store_key', tone: 'data' }],
          },
          {
            title: 'Read amount_paise, and nothing else',
            caption: 'Last, `amount_paise`, the number to add up. That’s all three columns the query mentions. The other 9 columns, product, customer, quantity and the rest, are never read at all.',
            focus: ['engine', 'c-amount', 'c-other'],
            activeEdges: ['amount-e'],
            nodeState: { engine: { badge: '56 of 1096 days' }, 'c-amount': { tone: 'ok', badge: 'read' }, 'c-other': { note: 'not read' } },
            packets: [{ path: ['c-amount', 'engine'], label: 'amount_paise', tone: 'data' }],
          },
          {
            title: 'Turn store keys into cities',
            caption: 'The engine reads the tiny `dim_store` table, 120 rows, to learn which city each `store_key` belongs to.',
            focus: ['engine', 'dim'],
            activeEdges: ['dim-e'],
            packets: [{ path: ['dim', 'engine'], label: '120 stores', tone: 'data' }],
            inspect: [{ label: 'dim_store (first rows)', content: 'store_key | store_id | city      | area\n----------+----------+-----------+-------------\n        1 |       17 | Pune      | Baner\n        2 |       23 | Pune      | Kothrud\n        3 |       31 | Bengaluru | Indiranagar', language: 'text' }],
          },
          {
            title: 'Group and add',
            caption: 'The engine decompresses the three columns, puts each item in its city and week, and adds up the amounts. Warehouses spread this work over many machines, each summing its share of the partitions.',
            focus: ['engine'],
            nodeState: { engine: { tone: 'busy', badge: 'summing' } },
          },
          {
            title: 'The answer, in seconds',
            caption: '96 rows go back: 12 cities times 8 weeks. The engine read about 190 MB of a 60 GB table, and checkout never noticed, because none of this touched the orders database.',
            focus: ['arjun', 'engine'],
            activeEdges: ['a-e'],
            nodeState: { arjun: { tone: 'ok', badge: 'chart ready' }, 'c-other': { note: 'not read' } },
            packets: [{ path: ['engine', 'arjun'], label: '96 rows', tone: 'response' }],
            inspect: [{ label: 'What was read (estimate)', content: 'all 12 columns, all days:  ~60 GB\nonly 3 of 12 columns:      60 x 3/12      = 15 GB\nonly 56 of 1096 days:      15 x 56/1096  ~ 0.77 GB\ncompressed (say 4x):       ~190 MB read', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The two kinds of skipping multiply. Columns cut the reading to a quarter, dates cut it to about a twentieth of that, and compression shrinks what’s left. Compression ratios vary a lot with the data; 4× here is only an illustration.\n\n**Read only the columns you name and only the days you ask for, and a huge table feels small.**',
    },
    { kind: 'heading', text: 'Materialized aggregates: add it up once' },
    {
      kind: 'text',
      text: 'Arjun’s dashboard asks the same few questions every day: revenue per city per day, items sold per category per week. Even in a fast warehouse, re-adding crores of rows each time someone opens the page is wasted work. So you add it up once and store the result, like the accountant’s sheet of weekly totals.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'A summary table, built once and topped up every night (BigQuery syntax).',
      code: 'CREATE TABLE shop.daily_city_revenue AS\nSELECT f.order_date,\n       s.city,\n       SUM(f.amount_paise) AS revenue_paise,\n       COUNT(*)            AS items_sold\nFROM shop.fact_order_items AS f\nJOIN shop.dim_store AS s USING (store_key)\nWHERE f.order_date >= \'2023-12-01\'\nGROUP BY f.order_date, s.city;',
    },
    {
      kind: 'text',
      text: 'The result has one row per city per day: 1,096 days times 12 cities, about 13,000 rows in all. The dashboard’s 8-week chart now reads 56 × 12 = 672 rows instead of scanning crores. (The `WHERE` line is only there because this table requires a date filter.)\n\nA stored result like this is a **materialized aggregate**. Many warehouses can keep one up to date for you as a **materialized view**. The costs are real, though. The totals are only as fresh as the last refresh. Late data, like a refund recorded three days after the order, changes old days, so the nightly job should recompute the last few days rather than only yesterday. And it answers only the questions you planned: ask for revenue by brand, and you’re back to the fact table.\n\n**Precompute the questions you ask every day. Keep the fact table for the ones you didn’t expect.**',
    },
    { kind: 'heading', text: 'Data lakes and lakehouses, briefly' },
    {
      kind: 'text',
      text: 'A warehouse wants clean tables with a fixed schema. But teams also collect data that doesn’t fit neatly yet: raw app click events, logs, files from partners. A **data lake** keeps all of it as files in [object storage](lesson:object-storage), cheaply and in any shape. Analytics files are usually stored in a columnar file format such as Apache Parquet, so the column skipping above still works. The risk is a "data swamp": years of files that nobody understands or trusts.\n\nA **lakehouse** adds a table layer on top of those files. Open table formats such as **Apache Iceberg**, Delta Lake and Apache Hudi keep track of which files make up a table, its schema and its history. Iceberg describes itself as a "high-performance format for huge analytic tables". It lets several engines, such as Spark, Trino and Flink, work safely with the same tables at the same time. The idea is warehouse-style tables at data-lake prices.',
    },
    {
      kind: 'table',
      caption: 'Where some well-known products fit. Each is columnar; the details are from their own documentation.',
      columns: ['Product', 'What it is', 'A detail worth knowing'],
      rows: [
        ['Google BigQuery', 'A managed cloud warehouse', 'Stores each column separately; partitioned tables let queries skip partitions'],
        ['Snowflake', 'A managed cloud warehouse', 'Splits tables into micro-partitions of 50–500 MB of uncompressed data, with columns stored separately and each column’s value range recorded for pruning'],
        ['Amazon Redshift', 'A managed cloud warehouse on AWS', 'Columnar storage in 1 MB blocks, with compression chosen per column'],
        ['ClickHouse', 'A column-oriented SQL database for OLAP, open source', 'Reads from disk only the columns a query needs'],
      ],
    },
    {
      kind: 'text',
      text: 'Snowflake’s value ranges work like the date partitions above, without you declaring anything. If a micro-partition’s `order_date` values run from 1 to 3 March, a query for November can skip it.\n\nOne more pointer: how big batch jobs and live stream processors produce these tables is the subject of [Batch and Stream Processing](lesson:batch-and-stream-processing).',
    },
  ],
  takeaways: [
    '**OLTP** is many small reads and writes of whole rows; **OLAP** scans many rows but only a few columns. Running OLAP on the production database slows the app for everyone.',
    'A **data warehouse** is a separate copy built for analytics, usually modeled as a **star schema**: one big fact table of events, small dimension tables that describe them.',
    'Feed it with ETL or, more often now, ELT. **Change data capture** reads the database’s own change log, so it catches updates and deletes without querying production.',
    '**Columnar storage** reads only the columns a query names and compresses well. **Partitioning by date** skips the days a query doesn’t ask for. Together they cut the reading by orders of magnitude.',
    '**Materialized aggregates** precompute the questions asked every day, at the cost of freshness and flexibility. Data lakes keep raw files cheaply, and lakehouse table formats add tables on top.',
  ],
  explainIt:
    'The app’s database is built for OLTP: lots of small reads and writes of whole rows through indexes. Analytics is OLAP: scans of millions of rows that need a few columns, and running it on production steals the disk and CPU checkout needs. So I’d copy data into a warehouse, using change data capture from the database log and ELT, so raw data lands first and SQL transforms it there. I’d model it as a star schema, a fact table of order items with small dimensions for product, store and date. The warehouse stores columns separately and compresses them, and the fact table is partitioned by date, so a query reads only the columns and days it needs. For dashboards I’d add materialized daily aggregates, refreshed nightly.',
  references: [
    {
      title: 'Columnar storage',
      url: 'https://docs.aws.amazon.com/redshift/latest/dg/c_columnar_storage_disk_mem_mgmnt.html',
      source: 'Amazon Redshift Database Developer Guide',
      note: 'A short, clear explanation of why reading by column cuts disk I/O for analytics. Beginner friendly.',
    },
    {
      title: 'Micro-partitions & Data Clustering',
      url: 'https://docs.snowflake.com/en/user-guide/tables-clustering-micropartitions',
      source: 'Snowflake Documentation',
      note: 'How a warehouse splits tables automatically and uses per-column value ranges to skip data. Intermediate.',
    },
    {
      title: 'Introduction to partitioned tables',
      url: 'https://docs.cloud.google.com/bigquery/docs/partitioned-tables',
      source: 'Google Cloud BigQuery documentation',
      note: 'Daily, hourly and integer-range partitions, and how filters on them reduce the bytes a query reads.',
    },
    {
      title: 'Debezium Features',
      url: 'https://debezium.io/documentation/reference/stable/features.html',
      source: 'Debezium documentation',
      note: 'What log-based change data capture gives you compared with polling. Short.',
    },
    {
      title: 'Apache Iceberg',
      url: 'https://iceberg.apache.org/',
      source: 'Apache Software Foundation',
      note: 'The open table format behind many lakehouses: schema evolution, time travel and shared tables across engines.',
    },
  ],
});
