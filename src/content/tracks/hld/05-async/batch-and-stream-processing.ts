import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: a data pipeline ---------- */

const appServer: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'online shop',
  kind: 'server',
  x: 110,
  y: 90,
  info: 'The shop’s normal backend. It saves each order in its own database, then publishes an `OrderPlaced` event. It knows nothing about analytics.',
};

const ordersTopic: DiagramNode = {
  id: 'topic',
  label: 'Topic',
  sublabel: 'orders',
  kind: 'queue',
  x: 400,
  y: 90,
  info: 'An event log, such as a Kafka topic, as in [Pub/Sub and Event Streaming](lesson:pub-sub-and-event-streaming). The pipeline reads it with its own consumer group, so it never slows down other subscribers.',
};

const rawStore: DiagramNode = {
  id: 'lake',
  label: 'Raw storage',
  sublabel: 'object storage',
  kind: 'storage',
  x: 670,
  y: 90,
  w: 160,
  info: 'A bucket in [object storage](lesson:object-storage) that keeps every event exactly as it arrived, in files grouped by date and hour. This is the start of a **data lake**.',
};

const transformJob: DiagramNode = {
  id: 'job',
  label: 'Transform job',
  sublabel: 'nightly batch',
  kind: 'worker',
  x: 670,
  y: 270,
  w: 160,
  info: 'A program that runs on a schedule, reads a big chunk of raw data, cleans it and computes results: the dhobi’s weekly wash. It can use many machines at once for big inputs.',
};

const warehouse: DiagramNode = {
  id: 'warehouse',
  label: 'Warehouse',
  sublabel: 'columnar tables',
  kind: 'database',
  x: 400,
  y: 270,
  w: 160,
  info: 'A **data warehouse**: a database built for analytics. It stores clean tables in a column-by-column layout, so big scans over a few columns are fast.',
};

const dashboard: DiagramNode = {
  id: 'dash',
  label: 'Dashboard',
  sublabel: 'analysts',
  kind: 'browser',
  x: 110,
  y: 270,
  info: 'Charts and reports that Meera and her team look at. Their queries go to the warehouse, never to the shop’s own database.',
};

/* ---------- Diagram 2: MapReduce ---------- */

const rawFiles: DiagramNode = {
  id: 'input',
  label: 'Raw files',
  sublabel: '8 orders',
  kind: 'file',
  x: 80,
  y: 190,
  w: 120,
  info: 'The input: one day of cleaned orders. Real inputs are many gigabytes or terabytes; eight orders keep the arithmetic easy to follow.',
};

const mapTask = (n: number, y: number, orders: string): DiagramNode => ({
  id: `m${n}`,
  label: `Map task ${n}`,
  sublabel: orders,
  kind: 'worker',
  x: 280,
  y,
  info: `A map task on its own machine. It reads one chunk of the input (orders ${orders}) and turns each order into a (city, total) pair. It never sees the other chunks.`,
});

const reduceTask = (n: number, y: number, keys: string): DiagramNode => ({
  id: `r${n}`,
  label: `Reduce task ${n}`,
  sublabel: `keys: ${keys}`,
  kind: 'worker',
  x: 500,
  y,
  w: 160,
  info: `A reduce task. It’s responsible for the keys ${keys}. It collects every pair with those keys from every map task, then adds up the totals per key.`,
});

const outputFiles: DiagramNode = {
  id: 'out',
  label: 'Output files',
  sublabel: 'one per reducer',
  kind: 'file',
  x: 700,
  y: 190,
  w: 150,
  info: 'The result, written back to shared storage. Each reduce task writes its own file, so they can all write at the same time.',
};

/* ---------- Diagram 3: stream processing ---------- */

const streamTopic: DiagramNode = {
  id: 'stream',
  label: 'Topic',
  sublabel: 'orders',
  kind: 'queue',
  x: 110,
  y: 150,
  info: 'The same `orders` topic as before. Events arrive one at a time, forever. A stream is **unbounded**: there’s no last event.',
};

const processor: DiagramNode = {
  id: 'proc',
  label: 'Stream processor',
  sublabel: 'consumer group',
  kind: 'worker',
  x: 400,
  y: 150,
  w: 170,
  info: 'A long-running program, for example built with Kafka Streams or Apache Flink: the tailor who handles each order as it comes. It reads each event as it arrives, updates its running totals and emits results.',
};

const windowState: DiagramNode = {
  id: 'state',
  label: 'Window state',
  sublabel: 'running totals',
  kind: 'cache',
  x: 400,
  y: 300,
  w: 150,
  info: 'The processor’s memory of what it has counted so far: one running total per city per window. Real systems also save it to durable storage so a restart doesn’t lose it.',
};

const liveDash: DiagramNode = {
  id: 'live',
  label: 'Live dashboard',
  sublabel: 'per-minute sales',
  kind: 'browser',
  x: 690,
  y: 150,
  w: 160,
  info: 'Receives one finished result per minute and draws it on a chart within seconds of the minute ending.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s the evening of the 1st, and Meera from finance needs one number before tomorrow’s meeting: last month’s revenue per city. She points a reporting tool at the shop’s live database and clicks Run. The query starts reading every order from the month, tens of millions of rows. Meanwhile, at checkout, Rohan taps Pay and waits. And waits. The database is busy adding up Meera’s numbers.\n\nThe shop’s database is built for small, quick jobs. Load order 1001. Insert one new order. Update one stock count. Each touches a few rows, found through an [index](lesson:database-indexes), and finishes in milliseconds. Meera’s question has to read **every** order from the month. No index helps much, so the database does a full table scan, and every customer feels it.',
    },
    {
      kind: 'text',
      text: 'Nobody does the year’s accounts at the billing counter while customers queue. The usual fix is the same: stop asking the app’s database big questions. Copy the data somewhere built for them, and compute the answers there. There are two ways to do that computing.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The dhobi and the tailor',
      text: 'Think of how clothes get done in a housing society. The dhobi comes on Sunday, collects the whole week’s clothes from every flat, washes and irons them all together, and brings them back on Tuesday. It’s cheap and efficient, because he handles one big pile at once. But a shirt you wore on Monday waits almost a week.\n\nThe tailor down the road works differently. He stitches each order as it comes in, so a blouse handed over in the morning is ready by evening. The catch: he’s at his machine all day, every day, and he never sees the week’s work as one pile.\n\n**Batch processing** is the dhobi: collect a big, finished pile of data, then process it all in one go. **Stream processing** is the tailor: handle each event as it arrives, and keep the answer up to date all the time.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'OLTP', meaning: 'Online transaction processing. The work an app’s database does all day: many small reads and writes, each touching a few rows. "Get order 1001."' },
        { term: 'OLAP', meaning: 'Online analytical processing. Big questions over many rows, usually reading only a few columns and summing or counting them. "Revenue per city last month."' },
        { term: 'Data pipeline', meaning: 'A chain of steps that moves data from where it’s created to where it’s analyzed: collect, store raw, transform, serve.' },
        { term: 'ETL and ELT', meaning: 'Extract, transform, load: clean the data first, then load it into the analytics store. ELT loads the raw data first and transforms it later, inside the store.' },
        { term: 'Batch processing', meaning: 'Running a job over a large, bounded set of data, such as "all of yesterday’s orders", and producing a result when the job finishes.' },
        { term: 'Stream processing', meaning: 'Processing events continuously as they arrive, keeping running results that are always up to date within seconds.' },
      ],
    },
    { kind: 'heading', text: 'OLTP and OLAP: two different jobs' },
    {
      kind: 'table',
      caption: 'The same company data, used in two very different ways.',
      columns: ['', 'OLTP (the app’s database)', 'OLAP (analytics)'],
      rows: [
        ['Typical query', '`SELECT * FROM orders WHERE id = 1001`', '`SELECT city, SUM(total) FROM orders GROUP BY city`'],
        ['Rows touched', 'A few, found by index', 'Millions or billions'],
        ['Columns used', 'Usually all of one row', 'A few columns of every row'],
        ['Who asks', 'The app, thousands of times per second', 'Analysts, reports and scheduled jobs, far less often'],
        ['What matters', 'Low latency for each request', 'Throughput: scanning lots of data quickly'],
        ['Data', 'The current state', 'History, often from many sources joined together'],
      ],
    },
    {
      kind: 'think',
      question: 'Why not just run the big analytics queries on a read replica of the app’s database?',
      answer:
        'For a small company, that’s a fine first step. A [replica](lesson:database-replication) keeps the scans away from the primary, so Rohan’s checkout isn’t slowed down. But the replica has the same layout as the primary: rows stored together, indexes built for small lookups. Big scans stay slow. It also holds only this one database, while analysts usually want orders joined with payments, ads and website clicks from other systems. A separate analytics store solves both problems.',
    },
    { kind: 'heading', text: 'A data pipeline, step by step' },
    {
      kind: 'text',
      text: 'Most pipelines have the same four stages. **Collect** the events where they happen. **Store** them raw, exactly as received. **Transform** them: clean, combine and summarize. **Serve** the results to the people asking questions. Here’s one day in the shop’s pipeline.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From one order to a dashboard',
        width: 800,
        height: 360,
        nodes: [appServer, ordersTopic, rawStore, transformJob, warehouse, dashboard],
        edges: [
          { id: 'app-topic', from: 'app', to: 'topic' },
          { id: 'topic-lake', from: 'topic', to: 'lake' },
          { id: 'lake-job', from: 'lake', to: 'job' },
          { id: 'job-wh', from: 'job', to: 'warehouse' },
          { id: 'dash-wh', from: 'dash', to: 'warehouse', both: true },
        ],
        steps: [
          {
            title: 'Collect: the app publishes an event',
            caption: 'A customer in Pune places order 1002. The app server saves it in its own database as usual. It also publishes an `OrderPlaced` event to the `orders` topic. That one extra publish is all the shop has to do for analytics.',
            focus: ['app', 'topic'],
            activeEdges: ['app-topic'],
            packets: [{ path: ['app', 'topic'], label: 'OrderPlaced', tone: 'event' }],
            inspect: [
              {
                label: 'Event',
                content: '{\n  "type": "OrderPlaced",\n  "orderId": 1002,\n  "city": "Pune",\n  "total": 150.00,\n  "isTest": false,\n  "placedAt": "2026-03-14T10:02:11Z"\n}',
              },
            ],
          },
          {
            title: 'Store: a loader writes raw files',
            caption: 'A small consumer, in its own consumer group, reads the topic. Every few minutes it writes the events it has collected into one file in object storage. Files are grouped into one folder per hour.',
            focus: ['topic', 'lake'],
            activeEdges: ['topic-lake'],
            packets: [{ path: ['topic', 'lake'], label: 'batch of events', tone: 'data' }],
            inspect: [
              {
                label: 'New file in the bucket',
                content: 'raw/orders/date=2026-03-14/hour=10/part-0007.json\n\n{"orderId":1001,"city":"Delhi","total":200.0,...}\n{"orderId":1002,"city":"Pune","total":150.0,...}\n{"orderId":1002,"city":"Pune","total":150.0,...}\n{"orderId":9999,"city":"Delhi","isTest":true,...}',
              },
            ],
          },
          {
            title: 'Raw data is kept as it arrived',
            caption: 'Nothing is cleaned yet. The file even holds a duplicate of order 1002 and a test order. Keeping the raw data means that if a later step has a bug, you can fix it and run it again over the original events.',
            focus: ['lake'],
            nodeState: { lake: { badge: '24 folders/day', note: 'raw, unchanged, cheap to keep' } },
            inspect: [{ label: 'Folder listing', content: 'raw/orders/date=2026-03-14/\n  hour=00/  part-0000.json ... part-0011.json\n  hour=01/  part-0000.json ... part-0011.json\n  ...\n  hour=23/  part-0000.json ... part-0011.json' }],
          },
          {
            title: 'Transform: the nightly job starts',
            caption: 'At 02:00 a scheduler starts the nightly job. It reads all of yesterday’s raw files. This is **batch processing**: the input is a fixed, finished pile of data, like the dhobi’s week of clothes.',
            focus: ['lake', 'job'],
            activeEdges: ['lake-job'],
            nodeState: { job: { tone: 'busy', badge: 'running' } },
            packets: [{ path: ['lake', 'job'], label: 'all of 03-14', tone: 'data' }],
            inspect: [{ label: 'Job run', content: 'job:    daily_orders\nrun at: 2026-03-15 02:00 UTC\ninput:  raw/orders/date=2026-03-14/*\noutput: warehouse.orders_daily' }],
          },
          {
            title: 'The job cleans the data',
            caption: 'The job drops test orders and removes duplicates. Duplicates are normal: a message system may deliver the same event twice, as the [next lesson](lesson:delivery-guarantees-and-idempotency) explains. It keeps only the columns analysts need.',
            focus: ['job'],
            nodeState: { job: { tone: 'busy', badge: 'cleaning' } },
            inspect: [
              { label: 'Before', content: '1001  Delhi  200.00\n1002  Pune   150.00\n1002  Pune   150.00   <- duplicate\n9999  Delhi   10.00   <- test order' },
              { label: 'After', content: 'order_id  city   total\n1001      Delhi  200.00\n1002      Pune   150.00' },
            ],
          },
          {
            title: 'Load: results go into the warehouse',
            caption: 'The job writes the clean orders and a daily summary into tables in the warehouse. It cleaned the data **before** loading it, so this pipeline is ETL: extract, transform, load.',
            focus: ['job', 'warehouse'],
            activeEdges: ['job-wh'],
            nodeState: { job: { tone: 'ok', badge: 'done' } },
            packets: [{ path: ['job', 'warehouse'], label: 'clean rows', tone: 'data' }],
            inspect: [{ label: 'warehouse.revenue_daily', content: 'day         city   orders  revenue\n2026-03-14  Delhi  4       650.00\n2026-03-14  Pune   2       400.00\n2026-03-14  Kochi  2       200.00' }],
          },
          {
            title: 'Serve: the dashboard queries the warehouse',
            caption: 'In the morning, Meera’s dashboard asks for yesterday’s revenue. The warehouse answers from its own copy. The shop’s database never saw this query, so no customer waited at checkout.',
            focus: ['dash', 'warehouse'],
            activeEdges: ['dash-wh'],
            packets: [
              { path: ['dash', 'warehouse'], label: 'SQL query', tone: 'request' },
              { path: ['warehouse', 'dash'], label: '3 rows', tone: 'response', delay: 1 },
            ],
            nodeState: { dash: { tone: 'ok', badge: '3 rows' } },
            inspect: [
              { label: 'Query', content: 'SELECT city, revenue\nFROM revenue_daily\nWHERE day = \'2026-03-14\'\nORDER BY revenue DESC;' },
              { label: 'Rows returned', content: 'city   revenue\nDelhi  650.00\nPune   400.00\nKochi  200.00' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Customers talk to the app’s database. Analysts talk to a copy.**',
    },
    { kind: 'heading', text: 'ETL or ELT' },
    {
      kind: 'text',
      text: 'In the diagram, the job cleaned the data and then loaded it. That’s **ETL**. It was the standard approach when warehouses were expensive, because you only paid to store clean, useful data.\n\n**ELT** swaps the last two steps. You load the raw data into the analytics store first, untouched. Then you transform it there, usually with SQL. Storage is now cheap and warehouses are fast, so ELT has become common. Its main benefit: when someone needs a new column or finds a bug, the raw data is already there to transform again.',
    },
    {
      kind: 'table',
      columns: ['', 'ETL', 'ELT'],
      rows: [
        ['Order of steps', 'Extract, transform, then load', 'Extract, load, then transform'],
        ['Where transforms run', 'A separate job, before the warehouse', 'Inside the warehouse or lake, often as SQL'],
        ['Raw data kept?', 'Often not, only the cleaned result', 'Yes, so you can transform again later'],
        ['Good fit', 'Sensitive fields must be removed before loading', 'Questions change often; storage is cheap'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'How Uber’s pipeline grew',
      text: 'In [a post from October 2018](https://www.uber.com/blog/uber-big-data-platform/), Uber described three generations of its analytics platform. Before 2014, its data fit in a few OLTP databases (MySQL and PostgreSQL). The first generation copied data into a Vertica warehouse using many ad hoc ETL jobs.\n\nThe second generation was a data lake built on Hadoop, open-source software for storing huge files and running batch jobs across many machines. There, raw data was ingested "only once and with no transformation during ingestion", stored in the columnar Parquet format. That’s the ELT idea: load first, transform later. By the time of the post, Uber had over 100 petabytes of analytical data.',
    },
    { kind: 'heading', text: 'Batch processing: split, map, shuffle, reduce' },
    {
      kind: 'text',
      text: 'One machine can add up eight orders. It can’t read 10 terabytes in a reasonable time. So batch systems split the work across many machines.\n\nPicture the dhobi’s pile growing to a whole city. He’d hire helpers. Each helper washes a share of the pile and tags every garment with its flat number. Then all the clothes are sorted by flat, so one person can fold and count each flat’s bundle. That, almost exactly, is **MapReduce**, the classic way to split a batch job. You write two small functions. The framework runs them on hundreds of machines and handles the rest.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Map** runs on each chunk of input separately. It turns each record into a (key, value) pair. Here: (city, order total).',
        '**Shuffle** moves the pairs between machines so that all pairs with the same key end up on the same machine. The framework does this for you.',
        '**Reduce** runs once per key, on all of its values together. Here: add up the totals.',
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Revenue per city with MapReduce',
        width: 800,
        height: 380,
        nodes: [
          rawFiles,
          mapTask(1, 70, '1001–1003'),
          mapTask(2, 190, '1004–1006'),
          mapTask(3, 310, '1007–1008'),
          reduceTask(1, 120, 'Pune, Kochi'),
          reduceTask(2, 260, 'Delhi'),
          outputFiles,
        ],
        edges: [
          { id: 'in-m1', from: 'input', to: 'm1' },
          { id: 'in-m2', from: 'input', to: 'm2' },
          { id: 'in-m3', from: 'input', to: 'm3' },
          { id: 'm1-r1', from: 'm1', to: 'r1' },
          { id: 'm1-r2', from: 'm1', to: 'r2' },
          { id: 'm2-r1', from: 'm2', to: 'r1' },
          { id: 'm2-r2', from: 'm2', to: 'r2' },
          { id: 'm3-r1', from: 'm3', to: 'r1' },
          { id: 'm3-r2', from: 'm3', to: 'r2' },
          { id: 'r1-out', from: 'r1', to: 'out' },
          { id: 'r2-out', from: 'r2', to: 'out' },
        ],
        steps: [
          {
            title: 'Split the input into chunks',
            caption: 'The framework splits the input into chunks and gives each chunk to a map task on a different machine. Here, eight orders become three chunks. In real jobs a chunk is often tens of megabytes.',
            focus: ['input', 'm1', 'm2', 'm3'],
            activeEdges: ['in-m1', 'in-m2', 'in-m3'],
            packets: [
              { path: ['input', 'm1'], label: 'chunk 1', tone: 'data' },
              { path: ['input', 'm2'], label: 'chunk 2', tone: 'data' },
              { path: ['input', 'm3'], label: 'chunk 3', tone: 'data' },
            ],
            inspect: [{ label: 'Input chunks', content: 'chunk 1:  1001 Delhi 200 | 1002 Pune 150 | 1003 Delhi 100\nchunk 2:  1004 Kochi  80 | 1005 Pune 250 | 1006 Delhi  50\nchunk 3:  1007 Kochi 120 | 1008 Delhi 300' }],
          },
          {
            title: 'Map: each order becomes a pair',
            caption: 'All three map tasks run at the same time. Each one reads its own orders and emits one (city, total) pair per order. No map task needs to talk to another.',
            focus: ['m1', 'm2', 'm3'],
            nodeState: {
              m1: { tone: 'busy', badge: '3 pairs' },
              m2: { tone: 'busy', badge: '3 pairs' },
              m3: { tone: 'busy', badge: '2 pairs' },
            },
            inspect: [
              { label: 'Map function', content: 'map(order):\n  emit(order.city, order.total)' },
              { label: 'Map output', content: 'map 1:  (Delhi,200) (Pune,150) (Delhi,100)\nmap 2:  (Kochi,80)  (Pune,250) (Delhi,50)\nmap 3:  (Kochi,120) (Delhi,300)' },
            ],
          },
          {
            title: 'Partition: pick a reducer for each key',
            caption: 'There are two reduce tasks. Each map task sorts its pairs into two piles using `hash(key) mod 2`, the same idea as [hash-based sharding](lesson:sharding). Every map task uses the same rule, so a given city always goes to the same reducer.',
            focus: ['m1', 'm2', 'm3'],
            nodeState: {
              m1: { badge: 'split in 2' },
              m2: { badge: 'split in 2' },
              m3: { badge: 'split in 2' },
            },
            inspect: [
              { label: 'Partition rule', content: 'hash("Pune")  mod 2 = 0  -> reduce task 1\nhash("Kochi") mod 2 = 0  -> reduce task 1\nhash("Delhi") mod 2 = 1  -> reduce task 2\n(hash values are illustrative)' },
            ],
          },
          {
            title: 'Shuffle: pairs move to their reducer',
            caption: 'Each reduce task fetches its pile from **every** map task. This is the shuffle. It sends data across the network between many machines, so it’s usually the slowest part of the job.',
            focus: ['m1', 'm2', 'm3', 'r1', 'r2'],
            activeEdges: ['m1-r1', 'm1-r2', 'm2-r1', 'm2-r2', 'm3-r1', 'm3-r2'],
            packets: [
              { path: ['m1', 'r1'], label: '(Pune,150)', tone: 'data' },
              { path: ['m1', 'r2'], tone: 'data' },
              { path: ['m2', 'r1'], tone: 'data' },
              { path: ['m2', 'r2'], tone: 'data' },
              { path: ['m3', 'r1'], tone: 'data' },
              { path: ['m3', 'r2'], label: '(Delhi,300)', tone: 'data' },
            ],
            inspect: [
              { label: 'Reduce task 1 received', content: 'from map 1: (Pune,150)\nfrom map 2: (Kochi,80) (Pune,250)\nfrom map 3: (Kochi,120)' },
              { label: 'Reduce task 2 received', content: 'from map 1: (Delhi,200) (Delhi,100)\nfrom map 2: (Delhi,50)\nfrom map 3: (Delhi,300)' },
            ],
          },
          {
            title: 'Group the values by key',
            caption: 'Each reduce task sorts what it received by key, so all values for one city sit together. Now each city’s numbers are on one machine.',
            focus: ['r1', 'r2'],
            nodeState: { r1: { tone: 'busy', badge: '2 keys' }, r2: { tone: 'busy', badge: '1 key' } },
            inspect: [
              { label: 'Reduce task 1', content: 'Pune  -> [150, 250]\nKochi -> [80, 120]' },
              { label: 'Reduce task 2', content: 'Delhi -> [200, 100, 50, 300]' },
            ],
          },
          {
            title: 'Reduce: add up each key',
            caption: 'The reduce function runs once per key and sums its values. Check the result: 400 + 200 + 650 = 1,250, which is the total of all eight orders.',
            focus: ['r1', 'r2'],
            nodeState: { r1: { tone: 'ok', badge: 'summed', note: 'Pune 400, Kochi 200' }, r2: { tone: 'ok', badge: 'summed', note: 'Delhi 650' } },
            inspect: [
              { label: 'Reduce function', content: 'reduce(city, totals):\n  emit(city, sum(totals))' },
              { label: 'Results', content: 'Pune   150 + 250            = 400\nKochi   80 + 120            = 200\nDelhi  200 + 100 + 50 + 300 = 650' },
            ],
          },
          {
            title: 'Write the output',
            caption: 'Each reduce task writes its own output file to shared storage, and the output can then be loaded into the warehouse. Five tasks shared the work, and no single machine ever had to read all the orders.',
            focus: ['r1', 'r2', 'out'],
            activeEdges: ['r1-out', 'r2-out'],
            nodeState: { out: { tone: 'ok', badge: '2 files' } },
            packets: [
              { path: ['r1', 'out'], label: 'part-00000', tone: 'data' },
              { path: ['r2', 'out'], label: 'part-00001', tone: 'data' },
            ],
            inspect: [{ label: 'Output', content: 'part-00000:  Pune  400\n             Kochi 200\npart-00001:  Delhi 650' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Map task 1 sends (Delhi,200) and (Delhi,100) as two separate pairs across the network. With millions of Delhi orders, that’s millions of tiny pairs in the shuffle. How could you send less?',
      answer:
        'Add the values up **inside each map task** before the shuffle. Map task 1 sends one pair, (Delhi,300), instead of two. The reducer still gets the right total, because addition gives the same answer in any order and grouping. The MapReduce paper calls this a **combiner function** and uses word counting as its example. It doesn’t work for every calculation: an average, for instance, needs the sum and the count sent separately.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Where MapReduce came from',
      text: 'Jeffrey Dean and Sanjay Ghemawat described MapReduce in [a 2004 paper](https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/) from Google. They wrote that a typical computation processed many terabytes on thousands of machines. At the time, upwards of one thousand MapReduce jobs ran on Google’s clusters every day.\n\nThe paper also shows why the framework matters. The master pings every worker regularly. If a worker stops answering, its tasks are simply run again on another machine. You’ll see this kind of check in [Failure Detection and Gossip](lesson:failure-detection-and-gossip).',
    },
    {
      kind: 'text',
      text: 'Few people write raw MapReduce today, but the pattern is everywhere. **Apache Spark** is a popular engine for batch jobs, and its `reduceByKey` operation is exactly map, shuffle and reduce. Spark’s documentation calls the shuffle "a complex and costly operation", for the reason you just saw. SQL engines do the same thing underneath when you write `GROUP BY`. Here’s the whole job in Spark.',
    },
    {
      kind: 'code',
      language: 'python',
      caption: 'The same job in Spark (Python). The comments show which step each line is.',
      code: 'orders = spark.read.json("raw/orders/date=2026-03-14/")   # read the chunks\n\nrevenue = (\n    orders.rdd\n    .map(lambda o: (o["city"], o["total"]))                # map\n    .reduceByKey(lambda a, b: a + b)                       # shuffle + reduce\n)\n\nrevenue.saveAsTextFile("results/revenue/2026-03-14/")    # write output',
    },
    {
      kind: 'text',
      text: 'Read it top to bottom. `spark.read.json` reads the day’s raw files, which Spark splits into chunks. The `map` line turns each order into a (city, total) pair. `reduceByKey` does the shuffle and the adding up in one call. The last line writes one output file per reduce task, like `part-00000` in the diagram.\n\n**Map works on each record alone. Reduce works on everything with the same key. The shuffle connects the two, and it’s the expensive part.**',
    },
    { kind: 'heading', text: 'Data lakes and data warehouses' },
    {
      kind: 'text',
      text: 'Batch jobs need somewhere to read from and write to. There are two common answers, and many companies use both.\n\nA **data lake** is a large collection of files in object storage. Anything can go in: raw JSON events, CSV exports, images, logs. It’s cheap and flexible. But nobody checks the data on the way in, so you need extra tools to know what each file contains.\n\nA **data warehouse** is a database built for analytics. It holds clean tables with a fixed schema, and you query it with SQL. It’s fast and easy for analysts to use, but you pay more per terabyte.',
    },
    {
      kind: 'table',
      columns: ['', 'Data lake', 'Data warehouse'],
      rows: [
        ['What it is', 'Files in object storage', 'A database designed for analytics'],
        ['Data', 'Anything, often raw', 'Clean tables with a schema'],
        ['Schema', 'Applied when you read the files', 'Enforced when data is written'],
        ['Queried with', 'Batch engines such as Spark, or SQL engines that read files', 'SQL'],
        ['Cost', 'Low per terabyte', 'Higher per terabyte'],
        ['Main risk', 'Becomes a "data swamp" nobody understands', 'Less flexible; loading needs planning'],
      ],
    },
    { kind: 'heading', text: 'Why columnar storage makes analytics fast' },
    {
      kind: 'text',
      text: 'An app database stores each row’s values together on disk. That suits OLTP: loading order 1001 reads one small piece of disk and gets every column.\n\nAnalytics stores usually do the opposite. A **columnar** store keeps all the values of one column together. The `city` values sit in one place, the `total` values in another. File formats such as Apache Parquet store data this way in a data lake, and most warehouses do the same internally.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'The same three orders, laid out by row and by column.',
      code: 'Row layout (OLTP):\n  [1001, 2026-03-14, Delhi, customer 42, card, ..., 200.00]\n  [1002, 2026-03-14, Pune,  customer 7,  upi,  ..., 150.00]\n  [1003, 2026-03-14, Delhi, customer 9,  card, ..., 100.00]\n\nColumn layout (OLAP):\n  order_id: 1001, 1002, 1003\n  city:     Delhi, Pune, Delhi\n  total:    200.00, 150.00, 100.00\n  ... one list per column ...',
    },
    {
      kind: 'text',
      text: 'Now a worked example. Meera’s `orders` table has 100 million rows and 20 columns. Assume each value takes about 10 bytes. So a row is 200 bytes and the table is about 20 GB.\n\nHer query, revenue per city, needs only two columns: `city` and `total`. A row store has to read every row, all 20 GB, and throw away 18 of the 20 columns. A column store reads only those two columns: about 2 GB. At, say, 500 MB per second, that’s roughly 40 seconds versus 4 seconds.\n\nIt gets better. Values in one column look alike, so they compress well. The `city` column holds only a few hundred different values repeated millions of times. Stored as small codes, it shrinks to a fraction of its size, so even less is read.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'The cost of columns',
      text: 'Columnar storage is slow for OLTP work. Inserting one order means writing to 20 separate column lists. Loading one whole order means reading from 20 places. That’s why the shop keeps a row-based database for the app and a columnar store for analytics.',
    },
    {
      kind: 'text',
      text: '**Analytics reads a few columns of every row, so store the data by column.**',
    },
    { kind: 'heading', text: 'Stream processing: answers within seconds' },
    {
      kind: 'text',
      text: 'The nightly job has the dhobi’s drawback: yesterday’s numbers appear only the next morning. Sometimes that’s far too late. A fraud team wants to know about a burst of failed payments **now**. A live sales dashboard should move as orders come in.\n\nSo you hire the tailor. A **stream processor** is a program that runs all the time. It reads the topic like any consumer group, one event after another. For each event it updates a running result in memory, called its **state**. It never waits for the data to be "finished", because a stream never finishes.',
    },
    {
      kind: 'text',
      text: 'A running total since the beginning of time is rarely useful. You usually want "sales per minute" or "failed logins in the last 5 minutes". So stream processors group events into **windows**. A window is a time range. The simplest kind is a **tumbling window**: fixed size, no gaps and no overlap. With 1-minute tumbling windows, 10:00:00 to 10:00:59 is one window, 10:01:00 to 10:01:59 the next.\n\nWhich clock decides the window? Each event carries its **event time**: when it actually happened, here `placedAt`. That differs from **processing time**: when the processor happens to read it. A phone with a bad connection can send an order minutes after it was placed. Counting by event time puts it in the right minute.',
    },
    {
      kind: 'text',
      text: 'That raises a hard question. When is the 10:00 window finished? Events can arrive late, so the processor can never be completely sure. It uses a **watermark**: its current estimate of "I’ve probably seen everything up to this time". In this example the watermark is simply the latest event time seen so far, minus 10 seconds of allowed lateness. When the watermark passes the end of a window, the window closes and its result is sent.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Sales per minute, with 1-minute tumbling windows',
        width: 800,
        height: 380,
        nodes: [streamTopic, processor, windowState, liveDash],
        edges: [
          { id: 'st-proc', from: 'stream', to: 'proc' },
          { id: 'proc-state', from: 'proc', to: 'state', both: true },
          { id: 'proc-live', from: 'proc', to: 'live' },
        ],
        steps: [
          {
            title: 'An order arrives',
            caption: 'A Delhi order placed at 10:00:12 arrives. The processor puts it in the window for 10:00 and starts a running total for Delhi: 1 order, ₹200. The watermark becomes 10:00:12 minus 10 seconds, which is 10:00:02.',
            focus: ['stream', 'proc', 'state'],
            activeEdges: ['st-proc', 'proc-state'],
            nodeState: { proc: { badge: 'wm 10:00:02' } },
            packets: [{ path: ['stream', 'proc'], label: 'Delhi @10:00:12', tone: 'event' }],
            inspect: [
              { label: 'Event', content: '{ "orderId": 1001, "city": "Delhi",\n  "total": 200.00, "placedAt": "10:00:12" }' },
              { label: 'Window state', content: 'window 10:00\n  Delhi  1 order   ₹200' },
            ],
          },
          {
            title: 'A second key gets its own total',
            caption: 'A ₹150 order from Pune, placed at 10:00:40, arrives. The processor keeps a separate running total for each key, so Pune gets its own line in the 10:00 window. The watermark moves to 10:00:30.',
            focus: ['stream', 'proc', 'state'],
            activeEdges: ['st-proc', 'proc-state'],
            nodeState: { proc: { badge: 'wm 10:00:30' } },
            packets: [{ path: ['stream', 'proc'], label: 'Pune @10:00:40', tone: 'event' }],
            inspect: [{ label: 'Window state', content: 'window 10:00\n  Delhi  1 order   ₹200\n  Pune   1 order   ₹150' }],
          },
          {
            title: 'An existing total goes up',
            caption: 'A ₹100 Delhi order placed at 10:00:55 arrives. The processor adds it to the Delhi total it already has. The watermark moves to 10:00:45.',
            focus: ['stream', 'proc', 'state'],
            activeEdges: ['st-proc', 'proc-state'],
            nodeState: { proc: { badge: 'wm 10:00:45' } },
            packets: [{ path: ['stream', 'proc'], label: 'Delhi @10:00:55', tone: 'event' }],
            inspect: [{ label: 'Window state', content: 'window 10:00\n  Delhi  2 orders  ₹300\n  Pune   1 order   ₹150' }],
          },
          {
            title: 'A new minute begins',
            caption: 'A ₹80 Kochi order placed at 10:01:03 arrives. It belongs to a new window, 10:01. The watermark is now 10:00:53. That’s still before 10:01:00, so the 10:00 window stays open in case of stragglers.',
            focus: ['stream', 'proc', 'state'],
            activeEdges: ['st-proc', 'proc-state'],
            nodeState: { proc: { badge: 'wm 10:00:53' }, state: { badge: '2 windows open' } },
            packets: [{ path: ['stream', 'proc'], label: 'Kochi @10:01:03', tone: 'event' }],
            inspect: [{ label: 'Window state', content: 'window 10:00  (open)\n  Delhi  2 orders  ₹300\n  Pune   1 order   ₹150\nwindow 10:01  (open)\n  Kochi  1 order   ₹80' }],
          },
          {
            title: 'A late event still counts',
            caption: 'Next comes a ₹250 Pune order placed at 10:00:50. It was delayed on a slow phone connection, so it arrives after the 10:01:03 order. Its event time puts it in the 10:00 window, which is still open. Pune’s total becomes 2 orders, ₹400.',
            focus: ['stream', 'proc', 'state'],
            activeEdges: ['st-proc', 'proc-state'],
            nodeState: { proc: { tone: 'warn', badge: 'late event' } },
            packets: [{ path: ['stream', 'proc'], label: 'Pune @10:00:50', tone: 'event' }],
            inspect: [
              { label: 'Why it is accepted', content: 'event time:  10:00:50  -> window 10:00\nwatermark:   10:00:53  (< 10:01:00)\nwindow 10:00 is still open' },
              { label: 'Window state', content: 'window 10:00  (open)\n  Delhi  2 orders  ₹300\n  Pune   2 orders  ₹400\nwindow 10:01  (open)\n  Kochi  1 order   ₹80' },
            ],
          },
          {
            title: 'The watermark passes 10:01',
            caption: 'A ₹50 Delhi order placed at 10:01:15 arrives. The watermark jumps to 10:01:05. That’s past the end of the 10:00 window, so the processor treats that minute as complete and closes it.',
            focus: ['stream', 'proc', 'state'],
            activeEdges: ['st-proc', 'proc-state'],
            nodeState: { proc: { badge: 'wm 10:01:05' }, state: { tone: 'ok', badge: '10:00 closed' } },
            packets: [{ path: ['stream', 'proc'], label: 'Delhi @10:01:15', tone: 'event' }],
            inspect: [{ label: 'Watermark check', content: 'latest event time:  10:01:15\nminus lateness:     10 s\nwatermark:          10:01:05  >= 10:01:00\n=> close window 10:00' }],
          },
          {
            title: 'The result for 10:00 is sent',
            caption: 'The processor emits one result row for the finished minute and frees that window’s state. The dashboard shows it about 15 seconds after the minute ended, instead of the next morning.',
            focus: ['proc', 'live'],
            activeEdges: ['proc-live'],
            nodeState: { live: { tone: 'ok', badge: '10:00 drawn' }, state: { badge: '10:01 open' } },
            packets: [{ path: ['proc', 'live'], label: 'window 10:00', tone: 'data' }],
            inspect: [{ label: 'Result', content: '{ "window": "10:00-10:01",\n  "Delhi": { "orders": 2, "revenue": 300.00 },\n  "Pune":  { "orders": 2, "revenue": 400.00 } }' }],
          },
          {
            title: 'A very late event',
            caption: 'A ₹120 Kochi order placed at 10:00:30 finally arrives, after its window closed. The processor must do something with it. Kafka Streams, for example, drops records that arrive after a window’s **grace period**. Other systems can send them to a separate stream or update the old result. A longer wait would have caught it, but every result would arrive later.',
            focus: ['stream', 'proc'],
            activeEdges: ['st-proc'],
            nodeState: { proc: { tone: 'error', badge: 'too late' } },
            packets: [{ path: ['stream', 'proc'], label: 'Kochi @10:00:30', tone: 'error' }],
            inspect: [{ label: 'Too late', content: 'event time:  10:00:30  -> window 10:00\nwindow 10:00 closed at watermark 10:01:05\n=> drop, or send to a "late events" stream' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The lateness setting is a trade-off. Wait longer and you count more late events correctly, but every result appears later. Wait less and results come fast, but more late events miss their window. No setting is both instant and complete.\n\nThe dhobi doesn’t have this problem: by Sunday, the whole week’s clothes are in the pile. In the same way, by 02:00 almost every event from yesterday has arrived for the nightly job.\n\n**A watermark is a guess about completeness, not a promise.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'Real systems have more window types. **Sliding** windows overlap, such as "the last 5 minutes, updated every minute". **Session** windows group a user’s activity until they go quiet. Watermarks can also be produced in other ways. The idea stays the same: the processor guesses when a window is complete enough to close.',
    },
    { kind: 'heading', text: 'Batch or stream?' },
    {
      kind: 'table',
      columns: ['', 'Batch processing', 'Stream processing'],
      rows: [
        ['Input', 'A bounded chunk: "all of yesterday"', 'An unbounded stream of events'],
        ['When results appear', 'When the job finishes: minutes to hours later', 'Seconds after the events'],
        ['Late data', 'Easy: wait until the data is complete, then run', 'Hard: watermarks and lateness rules'],
        ['Fixing a bug', 'Fix the code and rerun on the raw data', 'Harder: replay the topic and rebuild state'],
        ['Running cost', 'Machines only while the job runs', 'Always running, always holding state'],
        ['Typical uses', 'Daily reports, billing, training data, backfills', 'Live dashboards, fraud alerts, monitoring, live recommendations'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**Use batch** when a delay of hours is fine and correctness matters most, such as monthly revenue for the tax return.',
        '**Use streaming** when an answer loses its value fast, such as blocking a stolen card or showing live sales.',
        '**Many companies run both.** A stream gives a fast, approximate number now. A nightly batch job over the same raw data produces the exact figure later.',
      ],
    },
    {
      kind: 'think',
      question: 'Your stream processor shows live revenue, and the nightly batch job computes it again. The next morning they differ by 0.3%. Which one do you trust, and why might they differ?',
      answer:
        'Trust the batch number for official reports. It ran after nearly all events had arrived, and it can remove every duplicate by looking at the whole day. The stream had to close each window at its watermark, so it missed events that arrived too late. If it ran with at-least-once processing, a restart may also have counted some events twice. A small gap is expected; a large one means the lateness setting or the processing guarantees need a look.',
    },
    { kind: 'heading', text: 'Exactly-once in stream processing' },
    {
      kind: 'text',
      text: 'A stream processor does three things for each event: update its state, send any results, and commit its offset in the topic. What if it crashes between those steps? Say it added an order to the total but crashed before committing the offset. After a restart it reads that order again and counts it twice.\n\nSome stream processors can prevent this inside their own world. Kafka Streams has a setting, `processing.guarantee=exactly_once_v2`, that commits the output, the state changes and the offset together. Its documentation says results are then reflected exactly once in the output topic and in the state stores. The default is `at_least_once`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A crash between counting and committing',
        width: 800,
        height: 360,
        nodes: [streamTopic, processor, windowState],
        edges: [
          { id: 'st-proc', from: 'stream', to: 'proc' },
          { id: 'proc-state', from: 'proc', to: 'state', both: true },
        ],
        steps: [
          {
            title: 'Read the next order',
            caption: 'The processor reads the order at offset 41: ₹50 from Delhi. Its committed offset, the place it would restart from, is still 41.',
            focus: ['stream', 'proc'],
            activeEdges: ['st-proc'],
            nodeState: { stream: { badge: 'committed 41' } },
            packets: [{ path: ['stream', 'proc'], label: 'offset 41', tone: 'event' }],
            inspect: [{ label: 'Progress', content: 'committed offset:  41   (start here after a restart)\nreading:           41   Delhi ₹50 @10:01:15' }],
          },
          {
            title: 'Update the state',
            caption: 'It adds the order to the 10:01 window: Delhi, 1 order, ₹50. The state is saved durably, so a restart won’t lose it.',
            focus: ['proc', 'state'],
            activeEdges: ['proc-state'],
            nodeState: { state: { tone: 'ok', badge: 'Delhi ₹50' }, stream: { badge: 'committed 41' } },
            packets: [{ path: ['proc', 'state'], label: 'Delhi +₹50', tone: 'data' }],
            inspect: [{ label: 'Window state', content: 'window 10:01\n  Delhi  1 order   ₹50' }],
          },
          {
            title: 'Crash before the commit',
            caption: 'Before it commits offset 42, the processor crashes. The state says the order was counted. The committed offset says it wasn’t.',
            focus: ['stream', 'proc', 'state'],
            nodeState: {
              proc: { tone: 'error', badge: 'crashed', note: 'commit 42 never sent' },
              state: { badge: 'Delhi ₹50' },
              stream: { badge: 'committed 41' },
            },
          },
          {
            title: 'Restart and read offset 41 again',
            caption: 'A new instance takes over. It starts from the committed offset, 41, so it reads the same ₹50 order a second time.',
            focus: ['stream', 'proc'],
            activeEdges: ['st-proc'],
            nodeState: { proc: { tone: 'busy', badge: 'restarted' }, state: { badge: 'Delhi ₹50' }, stream: { badge: 'committed 41' } },
            packets: [{ path: ['stream', 'proc'], label: 'offset 41 again', tone: 'event' }],
          },
          {
            title: 'Counted twice',
            caption: 'It adds the order again. Delhi now shows 2 orders and ₹100, but only one ₹50 order happened. This is at-least-once processing, the default.',
            focus: ['proc', 'state'],
            activeEdges: ['proc-state'],
            nodeState: { state: { tone: 'error', badge: 'Delhi ₹100', note: 'one order counted twice' } },
            packets: [{ path: ['proc', 'state'], label: 'Delhi +₹50', tone: 'error' }],
            inspect: [{ label: 'Window state', content: 'window 10:01\n  Delhi  2 orders  ₹100   <- should be 1 order, ₹50' }],
          },
          {
            title: 'Exactly-once: one transaction',
            caption: 'With `exactly_once_v2`, the state change, any output and the offset commit are saved in one transaction. If the processor crashes before it completes, the state change is thrown away too. So the re-read order is counted once.',
            focus: ['stream', 'proc', 'state'],
            activeEdges: ['st-proc', 'proc-state'],
            nodeState: { state: { tone: 'ok', badge: 'Delhi ₹50' }, stream: { tone: 'ok', badge: 'committed 42' } },
            packets: [
              { path: ['proc', 'state'], label: 'Delhi +₹50', tone: 'data' },
              { path: ['proc', 'stream'], label: 'commit 42', tone: 'data' },
            ],
            inspect: [{ label: 'One transaction', content: 'processing.guarantee = exactly_once_v2\n\n  state change    Delhi +₹50\n  output          (none yet)\n  offset commit   42\n=> all saved together, or none of them' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Exactly once stops at the edge',
      text: 'That guarantee covers data that stays inside the stream system. If the processor also sends an email or writes to another database, a crash can still repeat that action. Those side effects need to be safe to repeat. The [next lesson](lesson:delivery-guarantees-and-idempotency) explains how, with idempotent operations and deduplication.',
    },
  ],
  takeaways: [
    'Keep big analytical questions (**OLAP**) away from the app’s database (**OLTP**). Copy the data into a store built for scanning.',
    'A data pipeline collects events, stores them raw, transforms them and serves the results. **ETL** cleans before loading; **ELT** loads raw data and transforms it later.',
    '**Batch processing** runs over a finished chunk of data. MapReduce splits the work: map each record to a key and value, shuffle by key, reduce each key.',
    'Data lakes are cheap files in object storage; warehouses are clean SQL tables. **Columnar** storage makes analytics fast by reading only the columns a query needs.',
    '**Stream processing** updates results as events arrive. Windows group events by event time, and a **watermark** decides when a window is complete enough to close.',
    'Use batch when correctness matters more than speed, streaming when answers lose value fast, and often both.',
  ],
  explainIt:
    'I wouldn’t run analytics on the production database, because big scans compete with customer traffic. Instead, the app publishes events to a log, a loader writes them raw to object storage, and jobs transform them into a columnar warehouse. A nightly batch job, MapReduce-style, maps each order to a city and total, shuffles by city, and sums each group. For things that need answers within seconds, a stream processor keeps running totals in time windows. It closes each window when the watermark passes, accepting that very late events may miss it. The batch job over the same raw data then gives the exact numbers the next day.',
  references: [
    {
      title: 'MapReduce: Simplified Data Processing on Large Clusters',
      url: 'https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/',
      source: 'Google Research (OSDI 2004)',
      note: 'The original paper: the programming model, the shuffle, combiners and how failed tasks are re-run.',
    },
    {
      title: 'Timely Stream Processing',
      url: 'https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/',
      source: 'Apache Flink documentation',
      note: 'A clear explanation of event time, processing time, watermarks and late events.',
    },
    {
      title: 'Core Concepts',
      url: 'https://kafka.apache.org/44/streams/core-concepts/',
      source: 'Apache Kafka documentation',
      note: 'How Kafka Streams handles state, windows, grace periods and exactly-once processing.',
    },
    {
      title: 'The Dataflow Model: A Practical Approach to Balancing Correctness, Latency, and Cost',
      url: 'https://research.google/pubs/the-dataflow-model-a-practical-approach-to-balancing-correctness-latency-and-cost-in-massive-scale-unbounded-out-of-order-data-processing/',
      source: 'Google Research (VLDB 2015)',
      note: 'An advanced paper on windows, watermarks and the trade-off between complete and fast results.',
    },
    {
      title: 'Uber’s Big Data Platform: 100+ Petabytes with Minute Latency',
      url: 'https://www.uber.com/blog/uber-big-data-platform/',
      source: 'Uber Engineering blog',
      note: 'How one company moved from OLTP databases to a warehouse, then to a data lake.',
    },
  ],
});
