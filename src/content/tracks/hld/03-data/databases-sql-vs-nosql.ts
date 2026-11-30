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
  info: 'Your application. It sends a query to the database and gets rows back. It never reads the database files itself.',
};

const engine: DiagramNode = {
  id: 'engine',
  label: 'Database',
  sublabel: 'PostgreSQL',
  kind: 'database',
  x: 370,
  y: 170,
  w: 140,
  info: 'The database server. It parses the SQL, decides how to find the rows, reads them from its tables and sends back the result.',
};

const usersTable: DiagramNode = {
  id: 'users',
  label: 'users',
  sublabel: 'table',
  kind: 'file',
  x: 650,
  y: 90,
  info: 'One row per user. The `id` column is the **primary key**: no two rows share it.',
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
    info: 'Tables with a fixed schema, linked by keys, queried with SQL.',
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
    info: 'Each record is a self-contained document (JSON-like) that can hold nested objects and lists.',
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
      text: 'Your app needs to remember things: users, orders, messages. The simplest idea is to write them to a file on disk. That works for a weekend project and breaks quickly after that.\n\nTo find user 42 you would read the file from the top until you hit the right line. If two requests save at the same moment, one can overwrite the other. If the server crashes halfway through a save, the file is left half written. A **database** is software built to solve exactly these problems, so your code does not have to.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'A file is a notebook: fine for one person, hopeless when a hundred people need to look things up and write in it at once. A database is a well-run records office. It keeps a catalog so it can find anything fast. It lets many people work at the same time without trampling each other. And it keeps a record of every change, so nothing is lost if the lights go out.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Table, row, column', meaning: 'In a relational database, data lives in **tables**. Each **row** is one record (one user); each **column** is one field (their email).' },
        { term: 'Schema', meaning: 'The declared structure of the data: which tables exist, which columns they have, and the type of each column.' },
        { term: 'Primary key', meaning: 'A column (or set of columns) that uniquely identifies each row, like `users.id`.' },
        { term: 'Foreign key', meaning: 'A column that holds another table’s primary key, linking the two, like `orders.user_id`.' },
        { term: 'SQL', meaning: 'Structured Query Language: the standard language for asking relational databases questions and changing their data.' },
        { term: 'NoSQL', meaning: 'An umbrella name for databases that are not relational tables: key-value, document, wide-column and graph stores.' },
      ],
    },
    { kind: 'heading', text: 'What a database gives you' },
    {
      kind: 'table',
      columns: ['Problem', 'With a plain file', 'With a database'],
      rows: [
        ['Finding data', 'Read the file until you find it', '**Queries** describe what you want; **indexes** find it without reading everything, like the index at the back of a book'],
        ['Many users at once', 'Two people saving at the same moment can overwrite each other', '**Concurrency control** keeps simultaneous changes from corrupting data: two buyers cannot both get the last ticket'],
        ['Crashes', 'A half-finished write can leave garbage', '**Durability**: once a change is confirmed, it survives a crash'],
        ['Rules', 'Anything can be written', 'The database can **reject** invalid data, such as an order for a user that does not exist'],
      ],
    },
    {
      kind: 'text',
      text: 'Each of these gets its own lesson later in this module: [indexes](lesson:database-indexes) for fast lookups, [transactions](lesson:transactions-and-acid) for concurrency and crashes. First, the two big families of databases.',
    },
    { kind: 'heading', text: 'The relational model' },
    {
      kind: 'text',
      text: 'A **relational database** (PostgreSQL, MySQL, SQL Server, Oracle, SQLite) stores data in tables with a fixed schema. Each fact is stored once. When one record refers to another, it stores that record’s key instead of a copy.\n\nHere is a small shop: a `users` table and an `orders` table. Asha’s name lives in exactly one row of `users`. Each of her orders just stores her id in `user_id`.',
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
      text: '`REFERENCES users (id)` makes `user_id` a foreign key: the database will refuse an order whose `user_id` does not match a real user. To show "Asha’s orders with her name", you combine rows from both tables with a **join**. Step through it.',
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
            caption: 'The app wants every order placed by user 42, with the user’s name next to each one. It sends a single SQL query that **joins** the two tables on `u.id = o.user_id`.',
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
            caption: 'SQL is **declarative**: the query says *what* rows you want, not *how* to find them. The database chooses the steps itself. How it finds rows without reading every one is the subject of [Database Indexes](lesson:database-indexes).',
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
            caption: 'The database looks up the one row in `users` whose primary key is 42.',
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
            caption: 'Next it finds every row in `orders` whose foreign key `user_id` is 42. Order 1002 belongs to user 7, so it is skipped.',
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
                content: 'id   | user_id | total\n-----+---------+------\n1001 | 42      | 59.00   <- match\n1002 | 7       | 20.00\n1003 | 42      | 12.50   <- match',
              },
            ],
          },
          {
            title: 'Join the rows',
            caption: 'The database pairs each matching order with the user row, producing one result row per order. Asha’s name appears twice in the result, but it is stored only once on disk.',
            focus: ['engine'],
            nodeState: { engine: { tone: 'busy', badge: 'joining' } },
            inspect: [{ label: 'Result', content: 'name | id   | total\n-----+------+------\nAsha | 1001 | 59.00\nAsha | 1003 | 12.50' }],
          },
          {
            title: 'Return the result',
            caption: 'The two result rows go back to the app, which can render Asha’s order history. One query, two tables, no duplicated data.',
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
        'Because then the name exists in one place only. If Asha changes her name, you update one row in `users` and every order shows the new name automatically. With a copy in every order you would have to find and update all of them, and any you missed would disagree. Storing each fact once is called **normalization**; the next lesson looks at when breaking that rule is worth it.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Relational databases are strong when data is **related** and you do not know every question in advance. Because SQL lets you filter, join, group and sort in any combination, a new report usually needs a new query, not a new database design.',
    },
    { kind: 'heading', text: 'NoSQL: four other shapes for data' },
    {
      kind: 'text',
      text: '"NoSQL" started as a label for databases that are not relational, and is often read today as "not only SQL". It is not one technology. It covers four quite different families, each built around a different shape of data. Step through the same data, user 42 and her orders, stored in each one.',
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
            caption: 'Two tables linked by a foreign key, as you just saw. Flexible queries and joins; the schema is declared up front and enforced by the database.',
            focus: ['data', 'rel'],
            activeEdges: ['d-rel'],
            packets: [{ path: ['data', 'rel'], label: '2 tables', tone: 'data' }],
            inspect: [
              { label: 'users', content: 'id | name\n---+-----\n42 | Asha' },
              { label: 'orders', content: 'id   | user_id | total\n-----+---------+------\n1001 | 42      | 59.00\n1003 | 42      | 12.50' },
            ],
          },
          {
            title: 'Key-value: one key, one value',
            caption: 'You read and write a value by its key, and that is the main operation. Lookups by key are very fast and easy to spread across machines. Asking "which users have the pro plan?" is not something a plain key-value store can answer.',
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
            caption: 'Each record is a JSON-like document that can nest objects and lists, so a user and her orders can live together and be read in one go. Different documents may have different fields: Asha’s may have a `company` field while Ben’s has none. You can query by any field, such as `{ plan: "pro" }`.',
            show: ['doc', 'd-doc'],
            focus: ['data', 'doc'],
            activeEdges: ['d-doc'],
            packets: [{ path: ['data', 'doc'], label: '1 document', tone: 'data' }],
            inspect: [
              {
                label: 'Document in "users"',
                content: '{\n  "_id": 42,\n  "name": "Asha",\n  "plan": "pro",\n  "orders": [\n    { "id": 1001, "total": 59.00 },\n    { "id": 1003, "total": 12.50 }\n  ]\n}',
              },
            ],
          },
          {
            title: 'Wide-column: partitions of sorted rows',
            caption: 'Rows are grouped into **partitions** by a partition key, and partitions are spread across many machines. Here the key is `user_id`, so all of Asha’s orders form one partition. Inside it, rows stay sorted by a **clustering key**: `order_id`, newest first. You design one table per query. Queries are expected to name the partition key.',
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
            caption: 'Nodes and relationships are both stored directly, so following connections is cheap even many hops deep. Questions like "people Asha’s friends follow" are natural here and awkward as repeated joins.',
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
      text: 'Document stores do not make you declare columns, which is handy when records vary. But your code still expects certain fields with certain types. The schema has moved from the database into the application, where nothing enforces it unless you add validation yourself.',
    },
    { kind: 'heading', text: '"SQL doesn’t scale" and other myths' },
    {
      kind: 'text',
      text: 'You will hear that relational databases cannot scale and NoSQL databases always do. Both halves are wrong, and the real picture is more useful.\n\n**Relational databases scale further than people expect.** One well-sized server handles a lot of traffic. Reads can be spread over copies of the database ([Database Replication](lesson:database-replication)). Data can be split across machines ([Sharding](lesson:sharding)), either in your application or with tools such as Vitess for MySQL or Citus for PostgreSQL. Distributed SQL databases such as Google Spanner and CockroachDB keep SQL while spreading data over many machines.\n\n**Many NoSQL systems are designed to split data across machines from day one.** Cassandra and DynamoDB partition by key, so adding machines is part of the normal design. The price is paid in queries: no joins, and efficient queries usually have to name the partition key. You design your tables around the questions you will ask, and a new kind of question can mean a new table.',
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
      text: 'The line keeps blurring. PostgreSQL stores and indexes JSON documents with its `jsonb` type. MongoDB supports transactions across several documents and joins with `$lookup`. Many systems use more than one kind of database, for example a relational database for orders and Redis for sessions.',
    },
    {
      kind: 'think',
      question: 'A startup with 10,000 users picks a NoSQL database "because it scales". Is that a good reason?',
      answer:
        'Usually not on its own. At that size a single relational server is nowhere near its limits, and scaling needs may change completely by the time they matter. Better questions are: what shape is the data, and which queries will the app run? Must several changes succeed or fail together, like moving money between two accounts? What does the team already know how to run? Sometimes the answer is a NoSQL store; the reason should be the access patterns, not a slogan. The next lesson turns this into a method.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'Next: [Data Modeling and Choosing a Database](lesson:choosing-a-database) shows how to pick between these families by starting from the queries your app actually runs.',
    },
  ],
  takeaways: [
    'A database gives you **queries, safe concurrent access, durability and rules**, which plain files do not.',
    'Relational databases store each fact once in **tables**, link them with **primary and foreign keys**, and combine them with **joins** in SQL.',
    'NoSQL covers four families: **key-value** (lookup by key), **document** (self-contained JSON-like records), **wide-column** (partitioned, sorted rows) and **graph** (nodes and relationships).',
    'Relational databases can scale with bigger machines, read copies and sharding; many NoSQL stores partition from the start but give up joins and flexible queries.',
    'Choose by data shape and access patterns, not by "SQL vs NoSQL" slogans.',
  ],
  explainIt:
    'A relational database stores data in tables with a fixed schema and keeps each fact in one place. It links rows with primary and foreign keys and combines them with joins in SQL. That makes it great for related data and questions I did not plan for. NoSQL is a family of alternatives: key-value stores like Redis for fast lookups by key, document stores like MongoDB for self-contained records, wide-column stores like Cassandra for huge write volumes with known queries, and graph databases like Neo4j for deep relationships. "SQL doesn’t scale" is a myth: relational databases scale with replicas and sharding. Many NoSQL stores partition from the start but give up joins and flexible queries. So I pick based on the data’s shape and the queries the app will run.',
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
