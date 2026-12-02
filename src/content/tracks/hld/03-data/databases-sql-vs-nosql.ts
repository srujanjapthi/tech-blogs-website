import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const app: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'runs your code',
  kind: 'server',
  x: 100,
  y: 170,
  w: 140,
  info: 'Ravi’s application. It sends a query to the database and gets rows back. It never reads the database files itself.',
};

const engine: DiagramNode = {
  id: 'engine',
  label: 'Database',
  sublabel: 'PostgreSQL',
  kind: 'database',
  x: 370,
  y: 170,
  w: 140,
  info: 'The database server. It reads the SQL, decides how to find the rows, reads them from its tables and sends back the result.',
};

const usersTable: DiagramNode = {
  id: 'users',
  label: 'users',
  sublabel: 'table',
  kind: 'file',
  x: 650,
  y: 90,
  info: 'One row per user. The `id` column is the **primary key**: like a roll number, no two rows share it.',
};

const ordersTable: DiagramNode = {
  id: 'orders',
  label: 'orders',
  sublabel: 'table',
  kind: 'file',
  x: 650,
  y: 250,
  info: 'One row per order. The `user_id` column is a **foreign key**: it holds the `id` of the user who placed the order.',
};

const STORE_X = 560;

const shapes: DiagramNode[] = [
  {
    id: 'data',
    label: 'Your data',
    sublabel: 'user 42 + orders',
    kind: 'generic',
    x: 130,
    y: 200,
    w: 170,
    info: 'The same information each time: user 42 (Asha) and the orders she placed. Only the shape changes.',
  },
  {
    id: 'rel',
    label: 'Relational',
    sublabel: 'PostgreSQL, MySQL',
    kind: 'database',
    x: STORE_X,
    y: 40,
    w: 200,
    info: 'The register: tables with a fixed schema, linked by keys, queried with SQL.',
  },
  {
    id: 'kv',
    label: 'Key-value',
    sublabel: 'Redis, DynamoDB',
    kind: 'cache',
    x: STORE_X,
    y: 120,
    w: 200,
    hidden: true,
    info: 'A giant dictionary: give it a key, get back the value stored under that key.',
  },
  {
    id: 'doc',
    label: 'Document',
    sublabel: 'MongoDB',
    kind: 'file',
    x: STORE_X,
    y: 200,
    w: 200,
    hidden: true,
    info: 'The scrapbook: each record is a self-contained, JSON-like document that can hold nested objects and lists.',
  },
  {
    id: 'wide',
    label: 'Wide-column',
    sublabel: 'Cassandra, HBase',
    kind: 'database',
    x: STORE_X,
    y: 280,
    w: 200,
    hidden: true,
    info: 'Rows grouped into partitions by a key and spread across many machines. Each partition keeps its rows sorted.',
  },
  {
    id: 'graph',
    label: 'Graph',
    sublabel: 'Neo4j',
    kind: 'generic',
    x: STORE_X,
    y: 360,
    w: 200,
    hidden: true,
    info: 'Nodes (things) and relationships (how they connect), both stored directly, so following connections is cheap.',
  },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Ravi is building an app for his family’s kirana store in Pune, so regulars like Asha can order groceries from their phones. His first version keeps it simple: every order is saved to a file on the server, `orders.txt`. For the first few weeks, that’s all it needs.\n\nThen Diwali week arrives. Asha taps My orders, and the app reads the file from the top, line by line, until it has found all of hers. Two people order in the same second, and one save wipes out the other. The server crashes halfway through a save and leaves half a line behind. The app has no bug. The file has simply run out of things it can do.\n\nA **database** is software built to solve exactly these problems, so your code doesn’t have to.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Table, row, column', meaning: 'In a relational database, data lives in **tables**. Each **row** is one record (one user), and each **column** is one field (their email).' },
        { term: 'Schema', meaning: 'The declared shape of the data: which tables exist, which columns they have, and the type of each column.' },
        { term: 'Primary key', meaning: 'A column (or set of columns) whose value is different in every row, like `users.id`.' },
        { term: 'Foreign key', meaning: 'A column that holds another table’s primary key, linking the two, like `orders.user_id`.' },
        { term: 'SQL', meaning: 'Structured Query Language: the standard language for asking a relational database questions and changing its data.' },
        { term: 'NoSQL', meaning: 'An umbrella name for databases that don’t use relational tables: key-value, document, wide-column and graph stores.' },
      ],
    },
    { kind: 'heading', text: 'What a database gives you' },
    {
      kind: 'table',
      columns: ['Problem', 'With a plain file', 'With a database'],
      rows: [
        ['Finding data', 'Read the file until you find it', '**Queries** describe what you want; **indexes** find it without reading everything, like the index at the back of a textbook'],
        ['Many users at once', 'Two people saving at the same moment can overwrite each other', '**Concurrency control** keeps simultaneous changes from corrupting data: two buyers can’t both get the last ticket'],
        ['Crashes', 'A half-finished write can leave garbage', '**Durability**: once a change is confirmed, it survives a crash'],
        ['Rules', 'Anything can be written', 'The database can **reject** bad data, such as an order for a user who doesn’t exist'],
      ],
    },
    {
      kind: 'text',
      text: 'Each of these gets its own lesson later in this module: [indexes](lesson:database-indexes) for fast lookups, and [transactions](lesson:transactions-and-acid) for many users and crashes.\n\n**A file only keeps your data. A database also finds it, shares it and protects it.**',
    },
    { kind: 'heading', text: 'Two ways to keep records' },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A register and a scrapbook',
      text: 'Think of the attendance register in a school. Every page has the same columns printed at the top: roll number, name, a box for each day. Each student gets one line. Two students can both be called Rohan, but their roll numbers differ, so nobody mixes them up. Nothing goes outside the columns.\n\nNow think of a scrapbook from a Goa trip. Each page holds whatever you paste: a train ticket, a photo, a bill from a beach shack. Page 3 looks nothing like page 4, and everything about one day sits together on one page.',
    },
    {
      kind: 'table',
      caption: 'Each notebook matches a family of databases.',
      columns: ['', 'School register', 'Scrapbook'],
      rows: [
        ['Shape', 'The same printed columns on every page', 'Each page holds whatever you paste'],
        ['In a database', 'A **table**: every **row** has the same columns, and the database checks each value', 'A **document**: each record carries its own fields, and they can differ'],
        ['Telling entries apart', 'The roll number, a **primary key**', 'Each page has its own id'],
        ['Related information', 'The library register notes only the roll number of each borrower: a **foreign key**', 'Everything about one day sits on one page and is read in one go'],
        ['Family', 'Relational, queried with SQL', 'Document, one kind of NoSQL'],
      ],
    },
    {
      kind: 'text',
      text: '**A register makes every entry fit its columns. A scrapbook lets every page be different.** Let’s open the register first.',
    },
    { kind: 'heading', text: 'The relational model' },
    {
      kind: 'text',
      text: 'A **relational database** (PostgreSQL, MySQL, SQL Server, Oracle, SQLite) is the register. Data lives in tables with a fixed schema, and each fact is stored once. When one record refers to another, it stores that record’s key instead of a copy.\n\nHere’s Ravi’s shop as two tables, `users` and `orders`. Asha’s name lives in exactly one row of `users`. Each of her orders just stores her id in `user_id`.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'PostgreSQL syntax; other relational databases are very similar.',
      code: `CREATE TABLE users (
  id    BIGINT PRIMARY KEY,
  name  TEXT   NOT NULL,
  email TEXT   NOT NULL UNIQUE
);

CREATE TABLE orders (
  id         BIGINT PRIMARY KEY,
  user_id    BIGINT NOT NULL REFERENCES users (id),
  total      NUMERIC(10, 2) NOT NULL,
  created_at TIMESTAMP NOT NULL
);`,
    },
    {
      kind: 'text',
      text: 'Let’s read it line by line. `PRIMARY KEY` makes `id` the roll number: every user gets a different one, and it can’t be empty. `NOT NULL` means the field must be filled in, and `UNIQUE` means no two users can share an email. `NUMERIC(10, 2)` stores an exact amount with two digits after the point, so ₹249.50 stays exactly 249.50.\n\nThe line that links the tables is `REFERENCES users (id)`. It makes `user_id` a foreign key, so the database refuses any order whose `user_id` doesn’t match a real user. Here’s that rule at work, when a bug in the app tries to save an order for user 999.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'An order for a user who doesn’t exist',
        width: 800,
        height: 340,
        nodes: [app, engine, usersTable, ordersTable],
        edges: [
          { id: 'a-e', from: 'app', to: 'engine' },
          { id: 'e-u', from: 'engine', to: 'users' },
        ],
        groups: [{ id: 'dbserver', label: 'Database server', x: 280, y: 20, w: 500, h: 300 }],
        steps: [
          {
            title: 'The app tries to save an order',
            caption: 'A bug in the app tries to save a ₹350 order for user 999. There is no user 999, but the app doesn’t know that. It sends an ordinary `INSERT`.',
            focus: ['app', 'engine'],
            activeEdges: ['a-e'],
            packets: [{ path: ['app', 'engine'], label: 'INSERT orders' }],
            inspect: [{ label: 'SQL', content: 'INSERT INTO orders (id, user_id, total, created_at)\nVALUES (1004, 999, 350.00, now());' }],
          },
          {
            title: 'The database checks the foreign key',
            caption: 'Before writing anything, the database checks the rule you declared: `user_id` must match an `id` in `users`. It looks for user 999 and finds nothing.',
            focus: ['engine', 'users'],
            activeEdges: ['e-u'],
            nodeState: { users: { tone: 'warn', badge: '0 rows' } },
            packets: [
              { path: ['engine', 'users'], label: 'id = 999', tone: 'data' },
              { path: ['users', 'engine'], label: '0 rows', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The insert is refused',
            caption: 'The rule is broken, so the database refuses the whole `INSERT` and sends back an error that names the rule and the missing key.',
            focus: ['app', 'engine'],
            activeEdges: ['a-e'],
            nodeState: { engine: { tone: 'error', badge: 'rejected' } },
            packets: [{ path: ['engine', 'app'], label: 'ERROR', tone: 'error' }],
            inspect: [
              {
                label: 'PostgreSQL error',
                content: 'ERROR:  insert or update on table "orders"\n        violates foreign key constraint\n        "orders_user_id_fkey"\nDETAIL:  Key (user_id)=(999) is not present in table "users".',
              },
            ],
          },
          {
            title: 'No order points at nobody',
            caption: 'The write never reached `orders`. It still has its three rows, and every one of them belongs to a real user. The app gets a clear error to log and fix, instead of a broken order that turns up weeks later.',
            focus: ['app', 'orders'],
            nodeState: { orders: { tone: 'ok', badge: 'unchanged' }, app: { tone: 'warn', note: 'logs the error' } },
            inspect: [
              {
                label: 'All rows in orders',
                content: 'id   | user_id | total\n-----+---------+--------\n1001 | 42      | 1499.00\n1002 | 7       |  799.00\n1003 | 42      |  249.50',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Rules keep bad rows out. Now the reading side: to show Asha her orders with her name on top, you combine rows from both tables with a **join**.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A join, step by step',
        width: 800,
        height: 340,
        nodes: [app, engine, usersTable, ordersTable],
        edges: [
          { id: 'a-e', from: 'app', to: 'engine' },
          { id: 'e-u', from: 'engine', to: 'users' },
          { id: 'e-o', from: 'engine', to: 'orders' },
        ],
        groups: [{ id: 'dbserver', label: 'Database server', x: 280, y: 20, w: 500, h: 300 }],
        steps: [
          {
            title: 'The app sends one query',
            caption: 'Asha taps My orders. The app wants every order placed by user 42, with her name next to each one. It sends a single SQL query that **joins** the two tables on `u.id = o.user_id`.',
            focus: ['app', 'engine'],
            activeEdges: ['a-e'],
            packets: [{ path: ['app', 'engine'], label: 'SELECT … JOIN' }],
            inspect: [
              {
                label: 'SQL query',
                content: 'SELECT u.name, o.id, o.total\nFROM orders o\nJOIN users u ON u.id = o.user_id\nWHERE u.id = 42;',
              },
            ],
          },
          {
            title: 'The database plans the work',
            caption: 'SQL is **declarative**: the query says *what* rows you want, not *how* to find them. The database picks the steps itself. How it finds rows without reading every one is the subject of [Database Indexes](lesson:database-indexes).',
            focus: ['engine'],
            nodeState: { engine: { tone: 'busy', badge: 'planning' } },
            inspect: [
              {
                label: 'Plan (simplified)',
                content: '1. find the row in users where id = 42\n2. find the rows in orders where user_id = 42\n3. pair each order with the user row',
              },
            ],
          },
          {
            title: 'Find the user',
            caption: 'First, the one row in `users` whose primary key is 42. Like a roll number in the register, there can only be one.',
            focus: ['engine', 'users'],
            activeEdges: ['e-u'],
            nodeState: { users: { tone: 'ok', badge: '1 row' } },
            packets: [
              { path: ['engine', 'users'], label: 'id = 42', tone: 'data' },
              { path: ['users', 'engine'], label: '1 row', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Row from users', content: 'id | name | email\n---+------+------------------\n42 | Asha | asha@example.com' }],
          },
          {
            title: 'Find the orders',
            caption: 'Next, every row in `orders` whose foreign key `user_id` is 42. Order 1002 belongs to user 7, so it’s skipped. Asha has two orders: ₹1,499 and ₹249.50.',
            focus: ['engine', 'orders'],
            activeEdges: ['e-o'],
            nodeState: { orders: { tone: 'ok', badge: '2 rows' } },
            packets: [
              { path: ['engine', 'orders'], label: 'user_id = 42', tone: 'data' },
              { path: ['orders', 'engine'], label: '2 rows', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'All rows in orders',
                content: 'id   | user_id | total\n-----+---------+--------\n1001 | 42      | 1499.00   <- match\n1002 | 7       |  799.00\n1003 | 42      |  249.50   <- match',
              },
            ],
          },
          {
            title: 'Join the rows',
            caption: 'The database pairs each matching order with the user row, which gives one result row per order. Asha’s name appears twice in the result, but it’s stored only once on disk.',
            focus: ['engine'],
            nodeState: { engine: { tone: 'busy', badge: 'joining' } },
            inspect: [{ label: 'Result', content: 'name | id   | total\n-----+------+--------\nAsha | 1001 | 1499.00\nAsha | 1003 |  249.50' }],
          },
          {
            title: 'Return the result',
            caption: 'The two rows go back to the app, and Asha sees her order history. One query, two tables, and her name stored in just one place.',
            focus: ['app', 'engine'],
            activeEdges: ['a-e'],
            packets: [{ path: ['engine', 'app'], label: '2 rows', tone: 'response' }],
            nodeState: { app: { tone: 'ok', note: 'shows Asha’s 2 orders' } },
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why store `user_id` in each order instead of simply copying the user’s name into it?',
      answer:
        'Because then the name exists in one place only. If Asha changes her name, you update one row in `users`, and every order shows the new name straight away. With a copy in every order, you’d have to find and update all of them, and any you missed would disagree. Storing each fact once is called **normalization**. The next lesson looks at when breaking that rule is worth it.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Relational databases shine when data is **related** and you don’t know every question in advance. SQL lets you filter, join, group and sort in any combination. So when Ravi’s aunt asks "how much did we sell on each day of Diwali week?", that’s a new query, not a new database design.\n\n**Store each fact once, point to it by key, and let a join put the pieces back together.**',
    },
    { kind: 'heading', text: 'NoSQL: four other shapes for data' },
    {
      kind: 'text',
      text: '"NoSQL" started as a label for databases that aren’t relational, and today it’s often read as "not only SQL". It isn’t one technology. The scrapbook is just one of four quite different families, each built around a different shape of data. Here’s the same data, Asha and her orders, stored in each one.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same data in five shapes',
        width: 800,
        height: 410,
        nodes: shapes,
        edges: [
          { id: 'd-rel', from: 'data', to: 'rel' },
          { id: 'd-kv', from: 'data', to: 'kv', hidden: true },
          { id: 'd-doc', from: 'data', to: 'doc', hidden: true },
          { id: 'd-wide', from: 'data', to: 'wide', hidden: true },
          { id: 'd-graph', from: 'data', to: 'graph', hidden: true },
        ],
        steps: [
          {
            title: 'Relational: tables and keys',
            caption: 'Here are Asha and her two orders, stored five different ways. First the register, as you just saw: two tables linked by a foreign key. Queries and joins can combine them in any way, and the database enforces the schema you declared up front.',
            focus: ['data', 'rel'],
            activeEdges: ['d-rel'],
            packets: [{ path: ['data', 'rel'], label: '2 tables', tone: 'data' }],
            inspect: [
              { label: 'users', content: 'id | name\n---+-----\n42 | Asha' },
              { label: 'orders', content: 'id   | user_id | total\n-----+---------+--------\n1001 | 42      | 1499.00\n1003 | 42      |  249.50' },
            ],
          },
          {
            title: 'Key-value: one key, one value',
            caption: 'You read and write a value by its key, and that’s the main operation. Lookups by key are very fast and easy to spread across machines. But a plain key-value store can’t answer "which users have the pro plan?"',
            show: ['kv', 'd-kv'],
            focus: ['data', 'kv'],
            activeEdges: ['d-kv'],
            packets: [{ path: ['data', 'kv'], label: 'user:42', tone: 'data' }],
            inspect: [
              {
                label: 'Keys and values',
                content: 'key            value\nuser:42     -> {"name":"Asha","plan":"pro"}\norders:42   -> [1001, 1003]\nsession:9f2c -> "user:42"\n\nGET user:42   returns the whole value',
              },
            ],
          },
          {
            title: 'Document: self-contained records',
            caption: 'The scrapbook page. Each record is a JSON-like document that can nest objects and lists, so Asha and her orders live together and come back in one read. Documents can differ: Asha’s may have a `company` field while Rohan’s has none. You can still query by any field, such as `{ plan: "pro" }`.',
            show: ['doc', 'd-doc'],
            focus: ['data', 'doc'],
            activeEdges: ['d-doc'],
            packets: [{ path: ['data', 'doc'], label: '1 document', tone: 'data' }],
            inspect: [
              {
                label: 'Document in "users"',
                content: '{\n  "_id": 42,\n  "name": "Asha",\n  "plan": "pro",\n  "orders": [\n    { "id": 1001, "total": 1499.00 },\n    { "id": 1003, "total": 249.50 }\n  ]\n}',
              },
            ],
          },
          {
            title: 'Wide-column: partitions of sorted rows',
            caption: 'Rows are grouped into **partitions** by a partition key, and partitions are spread across many machines. Here the key is `user_id`, so all of Asha’s orders form one partition. Inside it, rows stay sorted by a **clustering key**: `order_id`, newest first. You design one table per query, and each query is expected to name the partition key.',
            show: ['wide', 'd-wide'],
            focus: ['data', 'wide'],
            activeEdges: ['d-wide'],
            packets: [{ path: ['data', 'wide'], label: 'partition 42', tone: 'data' }],
            inspect: [
              {
                label: 'Cassandra table (CQL)',
                content: 'CREATE TABLE orders_by_user (\n  user_id  bigint,\n  order_id bigint,\n  total    decimal,\n  PRIMARY KEY ((user_id), order_id)\n) WITH CLUSTERING ORDER BY (order_id DESC);\n\nSELECT * FROM orders_by_user WHERE user_id = 42;',
              },
            ],
          },
          {
            title: 'Graph: things and connections',
            caption: 'Nodes and relationships are both stored directly, so following connections is cheap even many hops deep. A question like "people followed by the people Asha follows" is natural here and awkward as repeated joins.',
            show: ['graph', 'd-graph'],
            focus: ['data', 'graph'],
            activeEdges: ['d-graph'],
            packets: [{ path: ['data', 'graph'], label: 'nodes + edges', tone: 'data' }],
            inspect: [
              {
                label: 'Neo4j (Cypher)',
                content: '(:User {id: 42, name: "Asha"})-[:PLACED]->(:Order {id: 1001})\n(:User {id: 42})-[:FOLLOWS]->(:User {id: 7})\n\nMATCH (a:User {id: 42})-[:FOLLOWS]->()-[:FOLLOWS]->(f)\nRETURN DISTINCT f.name',
              },
            ],
          },
          {
            title: 'Same facts, different fast questions',
            caption: 'All five hold the same facts: Asha and her two orders. What changes is which question comes cheap: any SQL query, one key, one whole record, one partition, or a chain of connections. That’s the thing to match to your app.',
            focus: ['data', 'rel', 'kv', 'doc', 'wide', 'graph'],
            activeEdges: ['d-rel', 'd-kv', 'd-doc', 'd-wide', 'd-graph'],
            nodeState: {
              rel: { badge: 'any SQL query' },
              kv: { badge: 'by key' },
              doc: { badge: 'whole record' },
              wide: { badge: 'by partition' },
              graph: { badge: 'by connection' },
            },
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'A rough guide. Every product in a family differs, and many blur the lines (DynamoDB, for example, is described as both key-value and document).',
      columns: ['Family', 'Data shape', 'Good at', 'Weaker at', 'Examples'],
      rows: [
        ['Relational', 'Tables with a fixed schema', 'Related data, joins, flexible queries, transactions', 'Spreading writes across many machines takes extra work', 'PostgreSQL, MySQL, SQL Server'],
        ['Key-value', 'Key → value', 'Very fast lookups by key: sessions, counters, caches (fast temporary copies of data)', 'Queries by anything other than the key', 'Redis, DynamoDB'],
        ['Document', 'JSON-like documents', 'Records read and written as a whole; fields that vary', 'Queries that combine many documents; duplicated data', 'MongoDB'],
        ['Wide-column', 'Partitions of sorted rows', 'Huge write volumes with queries known in advance', 'Ad hoc queries, joins', 'Cassandra, HBase'],
        ['Graph', 'Nodes and relationships', 'Following connections many hops deep', 'Bulk scans and aggregate reports over everything', 'Neo4j'],
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: '"Schemaless" still has a schema',
      text: 'A scrapbook never complains about what you paste, and a document store doesn’t make you declare columns. That’s handy when records vary. But your code still expects certain fields with certain types: it breaks on an order whose `total` is the text "abc". The schema hasn’t gone away. It has moved from the database into your application, where nothing enforces it unless you add validation.',
    },
    {
      kind: 'text',
      text: '**Pick the shape that matches how you’ll read the data, not the one with the most buzz.**',
    },
    { kind: 'heading', text: '"SQL doesn’t scale" and other myths' },
    {
      kind: 'text',
      text: 'You’ll hear that relational databases can’t scale and NoSQL databases always do. Both halves are wrong, and the real picture is more useful.\n\n**Relational databases scale further than people expect.** One well-sized server handles a lot of traffic. Reads can be spread over copies of the database ([Database Replication](lesson:database-replication)). Data can be split across machines ([Sharding](lesson:sharding)), either in your application or with tools such as Vitess for MySQL or Citus for PostgreSQL. Distributed SQL databases such as Google Spanner and CockroachDB keep SQL while spreading data over many machines.\n\n**Many NoSQL systems split data across machines from day one.** Cassandra and DynamoDB partition by key, so adding machines is part of the normal design. The price is paid in queries: no joins, and fast queries usually have to name the partition key. You design your tables around the questions you’ll ask, and a new kind of question can mean a new table.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'One PostgreSQL primary behind ChatGPT',
      text: 'OpenAI wrote in January 2026 that ChatGPT’s main PostgreSQL database is not sharded: one primary server takes every write, and nearly 50 read-only copies serve reads ([source](https://openai.com/index/scaling-postgresql/)). Heavy write traffic was the harder part for PostgreSQL, so OpenAI moved write-heavy work that could be split up to other, sharded systems.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'The line keeps blurring. PostgreSQL stores and indexes JSON documents with its `jsonb` type. MongoDB supports transactions across several documents, and joins with `$lookup`. Many systems use more than one kind of database, for example a relational database for orders and Redis for sessions.',
    },
    {
      kind: 'think',
      question: 'A startup with 10,000 users picks a NoSQL database "because it scales". Is that a good reason?',
      answer:
        'Usually not on its own. At that size a single relational server is nowhere near its limits, and scaling needs may change completely by the time they matter. Better questions: What shape is the data, and which queries will the app run? Must several changes succeed or fail together, like moving money between two accounts? What does the team already know how to run? Sometimes the answer is a NoSQL store. The reason should be the access patterns, not a slogan. The next lesson turns this into a method.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'Next: [Data Modeling and Choosing a Database](lesson:choosing-a-database) shows how to pick between these families by starting from the queries your app actually runs.',
    },
  ],
  takeaways: [
    'A database gives you **queries, safe concurrent access, durability and rules**, which plain files don’t.',
    'A relational database works like a school register: **tables** with fixed columns, each fact stored once, rows linked by **primary and foreign keys** and combined with **joins** in SQL.',
    'NoSQL covers four families: **key-value** (lookup by key), **document** (self-contained, scrapbook-like records), **wide-column** (partitioned, sorted rows) and **graph** (nodes and relationships).',
    'Relational databases scale with bigger machines, read copies and sharding. Many NoSQL stores partition from the start but give up joins and flexible queries.',
    'Choose by data shape and access patterns, not by "SQL vs NoSQL" slogans.',
  ],
  explainIt:
    'A relational database stores data in tables with a fixed schema and keeps each fact in one place. It links rows with primary and foreign keys and combines them with joins in SQL. That makes it great for related data and for questions I didn’t plan for. NoSQL is a family of alternatives: key-value stores like Redis for fast lookups by key, document stores like MongoDB for self-contained records, wide-column stores like Cassandra for huge write volumes with known queries, and graph databases like Neo4j for deep relationships. "SQL doesn’t scale" is a myth: relational databases scale with replicas and sharding. Many NoSQL stores partition from the start but give up joins and flexible queries. So I pick based on the data’s shape and the queries the app will run.',
  references: [
    {
      title: '5.5. Constraints',
      url: 'https://www.postgresql.org/docs/current/ddl-constraints.html',
      source: 'PostgreSQL documentation',
      note: 'Primary keys, foreign keys, CHECK and UNIQUE: the rules a relational database enforces for you. Beginner-friendly.',
    },
    {
      title: '8.14. JSON Types',
      url: 'https://www.postgresql.org/docs/current/datatype-json.html',
      source: 'PostgreSQL documentation',
      note: 'How a relational database stores and indexes JSON documents with jsonb, blurring the SQL/NoSQL line.',
    },
    {
      title: 'Data Modeling in MongoDB',
      url: 'https://www.mongodb.com/docs/manual/data-modeling/',
      source: 'MongoDB documentation',
      note: 'The document model from the vendor’s side, including when to embed and when to reference.',
    },
    {
      title: 'Scaling PostgreSQL to power 800 million ChatGPT users',
      url: 'https://openai.com/index/scaling-postgresql/',
      source: 'OpenAI',
      note: 'A 2026 engineering account of how far one relational primary plus read copies can go, and where it stops.',
    },
  ],
});
