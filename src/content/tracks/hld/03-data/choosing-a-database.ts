import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const app: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'blog backend',
  kind: 'server',
  x: 110,
  y: 180,
  w: 140,
  info: 'The application. It shows post pages all day long, and now and then changes a user’s name.',
};

const sqlDb: DiagramNode = {
  id: 'sql',
  label: 'Relational DB',
  sublabel: 'normalized',
  kind: 'database',
  x: 500,
  y: 80,
  w: 170,
  info: 'Users, posts and comments in separate tables. Each fact is stored once, and rows point at each other by id.',
};

const docDb: DiagramNode = {
  id: 'doc',
  label: 'Document DB',
  sublabel: 'denormalized',
  kind: 'file',
  x: 500,
  y: 280,
  w: 170,
  info: 'One document per post, with the author’s name and all comments copied inside it.',
};

const STORE_X = 560;
const shopApp: DiagramNode = {
  id: 'shop',
  label: 'Shop backend',
  sublabel: 'checkout feature',
  kind: 'server',
  x: 130,
  y: 200,
  w: 160,
  info: 'The application for an online shoe shop. We’re deciding where each kind of data should live.',
};

const shopStores: DiagramNode[] = [
  {
    id: 'pg',
    label: 'Orders DB',
    sublabel: 'PostgreSQL',
    kind: 'database',
    x: STORE_X,
    y: 50,
    w: 190,
    hidden: true,
    info: 'The **source of truth** for users, products, stock and orders. Chosen for transactions, constraints and flexible queries.',
  },
  {
    id: 'redis',
    label: 'Session store',
    sublabel: 'Redis',
    kind: 'cache',
    x: STORE_X,
    y: 150,
    w: 190,
    hidden: true,
    info: 'Login sessions: tiny values read by key on every request, and allowed to expire.',
  },
  {
    id: 'search',
    label: 'Search index',
    sublabel: 'e.g. Elasticsearch',
    kind: 'search',
    x: STORE_X,
    y: 250,
    w: 190,
    hidden: true,
    info: 'A copy of product data organized for full-text search and relevance ranking. It can be rebuilt from the orders DB.',
  },
  {
    id: 'blob',
    label: 'Object storage',
    sublabel: 'product images',
    kind: 'storage',
    x: STORE_X,
    y: 350,
    w: 190,
    hidden: true,
    info: 'Large files such as images. The database stores only each file’s key or URL.',
  },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s the first planning meeting for a new blogging app. Kabir wants the database everyone is talking about this year. Meera wants the one she used at her last job. Ten minutes in, they’re arguing about brands, and nobody has asked the question that matters: what will this app do with its data, all day, every day?\n\nPick by popularity, and you find out six months later. The one page people open a million times a day turns out to be slow or awkward in the database you chose. So let’s start from the other end. Before choosing anything, write down how the app will **read and write** its data. Those access patterns, plus a few questions about consistency and scale, usually point to a sensible choice.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Access pattern', meaning: 'One specific way the app reads or writes data, with its rough frequency: "show a post with its comments, about 500 times a second".' },
        { term: 'Normalization', meaning: 'Storing each fact exactly once and linking records by id. Changes are easy; reads may need joins.' },
        { term: 'Denormalization', meaning: 'Copying data on purpose into the place where it’s read, so a read needs fewer lookups. Reads get simpler; changes must update every copy.' },
        { term: 'Read/write ratio', meaning: 'How many reads the data gets for every write. Most apps people use read far more than they write.' },
        { term: 'Polyglot persistence', meaning: 'Using several kinds of data store in one system, each for the access pattern it handles best.' },
      ],
    },
    { kind: 'heading', text: 'Start with access patterns' },
    {
      kind: 'text',
      text: 'Say the app is a simple blog: people write posts, and others comment on them. Before drawing a single table, list what the app does with that data, and roughly how often.',
    },
    {
      kind: 'list',
      items: [
        '**Show a post page**: the post, its author’s name and all comments with each commenter’s name. By far the most common operation.',
        '**Add a comment** to a post. Common, but much rarer than viewing.',
        '**Show a user’s profile** with their recent posts.',
        '**Rename a user.** Rare.',
      ],
    },
    {
      kind: 'text',
      text: '**Write down the reads and writes first. The database choice comes out of that list.**\n\nThere are two broad ways to store this data, and an everyday example shows both.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'One contact sheet, or a number in every phone',
      text: 'Asha’s phone number can live in two kinds of places. One is the contact sheet for her college class: one line, and anyone who needs her number looks it up there. The other is the contact list on each friend’s phone. Calling from your own contacts is instant, with no lookup at all.\n\nThen Asha changes her number. The sheet needs one fix. Every friend’s phone needs its own, and for weeks someone still dials the old number.',
    },
    {
      kind: 'table',
      caption: 'Each part of the phone-number story has a partner in data modeling.',
      columns: ['Phone numbers', 'Data'],
      rows: [
        ['One line on the class contact sheet', '**Normalized**: each name lives in one row of `users`'],
        ['Looking her up before each call', 'A join on every read'],
        ['Her number saved in every friend’s phone', '**Denormalized**: names copied into every post and comment'],
        ['Calling straight from your contacts', 'One document read, no joins'],
        ['Changing her number', 'Renaming a user: one row, or every copy'],
        ['A friend still dialing the old number', 'A page that shows the old name until every copy is updated'],
      ],
    },
    {
      kind: 'text',
      text: 'Here’s the blog stored the first way, **normalized**, as in the previous lesson.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Normalized: three tables. A user’s name exists in exactly one row.',
      code: `CREATE TABLE users (
  id   BIGINT PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE posts (
  id        BIGINT PRIMARY KEY,
  author_id BIGINT NOT NULL REFERENCES users (id),
  title     TEXT NOT NULL,
  body      TEXT NOT NULL
);

CREATE TABLE comments (
  id         BIGINT PRIMARY KEY,
  post_id    BIGINT NOT NULL REFERENCES posts (id),
  author_id  BIGINT NOT NULL REFERENCES users (id),
  body       TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL
);`,
    },
    {
      kind: 'text',
      text: 'This is the class contact sheet. Names live only in `users`. Posts and comments point at their authors through `author_id`, and each comment points at its post through `post_id`.\n\nThe second way is **denormalized**: one document holds everything the post page needs, including copies of the author’s and commenters’ names.',
    },
    {
      kind: 'code',
      language: 'json',
      caption: 'Denormalized: one document per post in a "posts" collection.',
      code: `{
  "_id": 7,
  "title": "Choosing a database",
  "author": { "id": 42, "name": "Asha" },
  "comments": [
    { "author": { "id": 9,  "name": "Rohan" }, "body": "Great post" },
    { "author": { "id": 42, "name": "Asha" },  "body": "Thanks, Rohan" }
  ]
}`,
    },
    {
      kind: 'text',
      text: 'These are the saved contacts. Asha’s name appears twice in this one document: once as the author, once on her reply. Every other post she wrote or commented on carries its own copies.\n\nNeither way is "right". Each makes some operations easy and others hard. Let’s run the most common read and the rare rename against both.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Normalized vs denormalized: one read, one change',
        width: 800,
        height: 360,
        nodes: [app, sqlDb, docDb],
        edges: [
          { id: 'a-s', from: 'app', to: 'sql' },
          { id: 'a-d', from: 'app', to: 'doc' },
        ],
        steps: [
          {
            title: 'Normalized read: join three tables',
            caption: 'Let’s run two jobs against both designs: the page everyone opens, then a rare rename. Someone opens post 7. The app asks the relational database for the post, its author, its comments and each commenter. The names live only in `users`, so the query joins `users` twice: once for the author, once for the commenters.',
            focus: ['app', 'sql'],
            activeEdges: ['a-s'],
            packets: [{ path: ['app', 'sql'], label: 'SELECT … JOIN' }],
            inspect: [
              {
                label: 'SQL query',
                content: 'SELECT p.title, pa.name AS author,\n       c.body, ca.name AS commenter\nFROM posts p\nJOIN users pa ON pa.id = p.author_id\nLEFT JOIN comments c ON c.post_id = p.id\nLEFT JOIN users ca ON ca.id = c.author_id\nWHERE p.id = 7\nORDER BY c.created_at;',
              },
            ],
          },
          {
            title: 'The database combines the rows',
            caption: 'The database matches rows across the tables and returns one row per comment. With the right **indexes**, sorted lookup structures ([Database Indexes](lesson:database-indexes)), this is cheap. But it’s real work on every page view: the lookup before every call.',
            focus: ['app', 'sql'],
            activeEdges: ['a-s'],
            nodeState: { sql: { tone: 'ok', badge: '2 rows' } },
            packets: [{ path: ['sql', 'app'], label: '2 rows', tone: 'response' }],
            inspect: [
              {
                label: 'Result',
                content: 'title               | author | body          | commenter\n--------------------+--------+---------------+----------\nChoosing a database | Asha   | Great post    | Rohan\nChoosing a database | Asha   | Thanks, Rohan | Asha',
              },
            ],
          },
          {
            title: 'Denormalized read: fetch one document',
            caption: 'The same page from the document database is a single lookup by the post’s id. No joins: everything the page shows is already inside the document, like a number already saved in your phone.',
            focus: ['app', 'doc'],
            activeEdges: ['a-d'],
            packets: [{ path: ['app', 'doc'], label: 'findOne _id: 7' }],
            inspect: [{ label: 'MongoDB query', content: 'db.posts.findOne({ _id: 7 })' }],
          },
          {
            title: 'One document comes back',
            caption: 'The page can be drawn straight from this document. For a page viewed thousands of times a second, skipping the joins is a real saving.',
            focus: ['app', 'doc'],
            activeEdges: ['a-d'],
            nodeState: { doc: { tone: 'ok', badge: '1 document' } },
            packets: [{ path: ['doc', 'app'], label: '1 document', tone: 'response' }],
            inspect: [
              {
                label: 'Document returned',
                content: '{ "_id": 7, "title": "Choosing a database",\n  "author": { "id": 42, "name": "Asha" },\n  "comments": [ { ...Rohan... }, { ...Asha... } ] }',
              },
            ],
          },
          {
            title: 'Asha renames herself: normalized',
            caption: 'Now the rare operation: Asha changes her display name to "Asha K." In the normalized schema her name is stored once, so one row changes and every page shows the new name straight away.',
            focus: ['app', 'sql'],
            activeEdges: ['a-s'],
            nodeState: { sql: { tone: 'ok', badge: '1 row changed' } },
            packets: [
              { path: ['app', 'sql'], label: 'UPDATE users' },
              { path: ['sql', 'app'], label: 'UPDATE 1', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: "UPDATE users\nSET name = 'Asha K.'\nWHERE id = 42;\n-- UPDATE 1" }],
          },
          {
            title: 'Asha renames herself: denormalized',
            caption: 'In the document model her name is copied into every post she wrote and every comment she left. One update can’t reach both places, so the app starts with the author name on her 12 posts.',
            focus: ['app', 'doc'],
            activeEdges: ['a-d'],
            nodeState: { doc: { tone: 'warn', badge: '12 documents' } },
            packets: [
              { path: ['app', 'doc'], label: 'author names' },
              { path: ['doc', 'app'], label: 'modified: 12', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'MongoDB update 1 of 2',
                content: 'db.posts.updateMany(\n  { "author.id": 42 },\n  { $set: { "author.name": "Asha K." } }\n)\n// { acknowledged: true, matchedCount: 12, modifiedCount: 12 }',
              },
            ],
          },
          {
            title: 'Someone opens post 7 in between',
            caption: 'Before the second update runs, Rohan opens post 7. The author line already says "Asha K.", but her reply below still says "Asha". One page, two names for the same person: a friend still dialing the old number.',
            focus: ['app', 'doc'],
            activeEdges: ['a-d'],
            nodeState: { doc: { tone: 'warn', badge: 'half updated' } },
            packets: [
              { path: ['app', 'doc'], label: 'findOne _id: 7' },
              { path: ['doc', 'app'], label: '1 document', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Document returned',
                content: '{ "_id": 7, "title": "Choosing a database",\n  "author": { "id": 42, "name": "Asha K." },\n  "comments": [\n    { "author": { "id": 9,  "name": "Rohan" }, ... },\n    { "author": { "id": 42, "name": "Asha" },  ... }\n  ] }',
              },
            ],
          },
          {
            title: 'The second update fixes the comments',
            caption: 'Now the app updates every post where Asha left a comment, 30 of them, and changes her name inside each `comments` list. Only after this does every page agree. Each new place you copy the name into is one more update to remember.',
            focus: ['app', 'doc'],
            activeEdges: ['a-d'],
            nodeState: { doc: { tone: 'ok', badge: 'all copies fixed' } },
            packets: [
              { path: ['app', 'doc'], label: 'comment names' },
              { path: ['doc', 'app'], label: 'modified: 30', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'MongoDB update 2 of 2',
                content: 'db.posts.updateMany(\n  { "comments.author.id": 42 },\n  { $set: { "comments.$[c].author.name": "Asha K." } },\n  { arrayFilters: [ { "c.author.id": 42 } ] }\n)\n// { acknowledged: true, matchedCount: 30, modifiedCount: 30 }',
              },
            ],
          },
          {
            title: 'The trade-off',
            caption: 'Denormalizing made the frequent read cheaper and the rare write harder. That’s a good deal when reads dominate and a briefly stale name is fine. It’s a bad deal for data that changes often or must always agree, like an account balance.',
            focus: ['sql', 'doc'],
            nodeState: { sql: { badge: 'easy writes' }, doc: { badge: 'easy reads' } },
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'What each shape makes easy or hard for this blog.',
      columns: ['Task', 'Normalized (tables)', 'Denormalized (one document per post)'],
      rows: [
        ['Show a post with author and comments', 'One query with joins', 'One document read'],
        ['Rename a user', 'Update one row', 'Update every copy of the name'],
        ['All comments by user 42, on any post', 'Simple: `WHERE author_id = 42` on `comments`', 'Comments are buried inside posts: needs an index on the nested field and extra work to pull them out'],
        ['A post with 50,000 comments', 'Fine: fetch comments a page at a time', 'One huge document (MongoDB caps documents at 16 MB); usually you move comments to their own collection'],
        ['A new question nobody planned for', 'Usually just a new query', 'May need a new document shape or extra copies'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Real designs often mix the two. A common middle ground keeps comments in their own collection or table, and copies only small, rarely changing fields (like a display name) to where they’re read. You can also stay normalized and put a **cache** in front of the expensive read. A cache is a small, fast store in memory that keeps a copy of the finished post page, so most views skip the joins ([Caching Fundamentals](lesson:caching-fundamentals)).\n\n**Denormalize to make the common read cheap. Normalize to make change safe.**',
    },
    { kind: 'heading', text: 'The questions that decide' },
    {
      kind: 'text',
      text: 'Once you know the access patterns, a handful of questions narrow the choice. None of them has one universal answer. Their job is to make the trade-offs visible.',
    },
    {
      kind: 'list',
      items: [
        '**Access patterns.** Are reads mostly by a single key, or do you filter, sort and join in many ways? Do you know all the queries up front?',
        '**Read/write ratio.** Read-heavy data can often stay in one database, with reads spread across copies ([Database Replication](lesson:database-replication)) or served from a cache. Very write-heavy data, such as events or sensor readings, may need a store built to absorb many writes.',
        '**Consistency needs.** Must several changes happen together or not at all (money, stock)? Can users briefly see stale data, such as a like count a few seconds old? Strong guarantees point toward databases with [transactions](lesson:transactions-and-acid). A transaction is a group of changes applied all together or not at all.',
        '**Query flexibility.** Will product managers ask new questions every week? SQL handles unplanned questions well; key-value and wide-column stores expect you to design for each query.',
        '**Scale.** Estimate data size and peak requests per second ([Back-of-the-Envelope Estimation](lesson:back-of-the-envelope)). Will it fit on one machine for the next year or two? If not, how will you split it ([Sharding](lesson:sharding))?',
        '**Running it.** Does your team know how to back it up, monitor it, upgrade it and recover it at 3 a.m.? Is there a managed service? A slightly worse fit that you can run well often beats a perfect fit you can’t.',
      ],
    },
    {
      kind: 'table',
      caption: 'A starting point, not a rulebook. Most of these databases can do more than one row suggests.',
      columns: ['If your main need is…', 'Often a good fit', 'Watch out for'],
      rows: [
        ['Related data, transactions, queries you haven’t thought of yet', 'Relational (PostgreSQL, MySQL)', 'Spreading writes over many machines takes deliberate work'],
        ['Very fast lookups by key: sessions, counters, rate limits', 'Key-value (Redis, DynamoDB)', 'Little or no querying by anything but the key; Redis keeps data in memory, so RAM limits size'],
        ['Self-contained records read as a whole, with varying fields', 'Document (MongoDB)', 'Duplicated data to keep in sync; queries across many documents get awkward'],
        ['Huge write volumes, queries known in advance (by key and time)', 'Wide-column (Cassandra)', 'One table per query; no joins; changing queries later is costly'],
        ['Following relationships many hops deep', 'Graph (Neo4j)', 'Less suited to bulk reports over all data'],
        ['Full-text search with relevance ranking', 'A search engine beside your main database ([Search](lesson:search-and-inverted-indexes))', 'It’s a copy: keep it in sync and treat the main database as the truth'],
        ['Images, videos, backups', '[Object storage](lesson:object-storage)', 'Not a database: store the file’s key in your database'],
      ],
    },
    { kind: 'heading', text: 'Walking through a decision' },
    {
      kind: 'text',
      text: 'Let’s run the method on one feature: checkout and order history for an online shoe shop. Each step takes one access pattern and decides where it lives. The traffic numbers are made up for the example.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Choosing stores for a shop’s checkout feature',
        width: 800,
        height: 400,
        nodes: [shopApp, ...shopStores],
        edges: [
          { id: 's-pg', from: 'shop', to: 'pg', hidden: true },
          { id: 's-redis', from: 'shop', to: 'redis', hidden: true },
          { id: 's-search', from: 'shop', to: 'search', hidden: true },
          { id: 's-blob', from: 'shop', to: 'blob', hidden: true },
        ],
        steps: [
          {
            title: 'List the access patterns',
            caption: 'Before naming any database, write down what the feature reads and writes, and roughly how often. Every decision that follows comes from this list.',
            focus: ['shop'],
            inspect: [
              {
                label: 'Access patterns (example)',
                content: 'view a product page         ~2,000 reads/s\nsearch products by text     ~300 reads/s\ncheck the login session     on every request\ncheckout (stock + order)    ~20 writes/s\nview my order history       ~50 reads/s\nshow product images         on every page',
              },
            ],
          },
          {
            title: 'Checkout must be all or nothing',
            caption: 'Asha buys the last pair of ₹1,499 running shoes. Reducing stock and creating her order must succeed or fail together, and stock must never go below zero. That calls for **transactions** and **constraints**: rules the database enforces, like "stock is never negative". Order history needs joins and filters too. So a relational database becomes the **source of truth**, the copy every other store is built from.',
            show: ['pg', 's-pg'],
            focus: ['shop', 'pg'],
            activeEdges: ['s-pg'],
            packets: [
              { path: ['shop', 'pg'], label: 'BEGIN … COMMIT' },
              { path: ['pg', 'shop'], label: 'COMMIT', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Checkout transaction (sketch)',
                content: 'BEGIN;\nUPDATE products SET stock = stock - 1\n  WHERE id = 5 AND stock > 0;\n-- 0 rows updated? Sold out: ROLLBACK\nINSERT INTO orders (id, user_id, total, created_at)\n  VALUES (9001, 42, 1499.00, now());\nCOMMIT;',
              },
            ],
          },
          {
            title: 'Reads far outnumber writes',
            caption: 'Product pages get about 100 reads for every checkout write. One relational database handles 20 writes a second easily. If reads ever become a bottleneck, add read copies or a cache in front. No need for a different database yet.',
            focus: ['pg'],
            nodeState: { pg: { tone: 'ok', badge: 'read-heavy' } },
          },
          {
            title: 'Sessions: tiny, by key, every request',
            caption: 'Every request checks the session, always by its id, and sessions should expire on their own. A key-value store with built-in expiry fits. PostgreSQL could do it too; Redis keeps this constant traffic off the main database.',
            show: ['redis', 's-redis'],
            focus: ['shop', 'redis'],
            activeEdges: ['s-redis'],
            packets: [
              { path: ['shop', 'redis'], label: 'GET session:9f2c' },
              { path: ['redis', 'shop'], label: '"user:42"', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Redis commands', content: 'SET session:9f2c "user:42" EX 3600\nGET session:9f2c\n"user:42"\n\n(EX 3600: the key expires after one hour)' }],
          },
          {
            title: 'Search needs relevance, not equality',
            caption: 'Shoppers type "red running shoes" and expect the best matches first. `LIKE \'%shoes%\'` can’t use a normal index, because the word can sit anywhere in the text. It also has no idea of relevance. A search engine holds a copy of the product data built for this, fed from the orders DB.',
            show: ['search', 's-search'],
            focus: ['shop', 'search'],
            activeEdges: ['s-search'],
            packets: [
              { path: ['shop', 'search'], label: 'red running shoes' },
              { path: ['search', 'shop'], label: 'best matches', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Search request (Elasticsearch)', language: 'text', content: 'GET /products/_search\n{ "query": { "match": { "name": "red running shoes" } } }' }],
          },
          {
            title: 'Images are files, not rows',
            caption: 'Product photos are large binary files. The shop uploads each one to object storage once and keeps only its key in the orders DB. Pages link to the photo, so browsers fetch it from storage directly, not through the shop. See [Object Storage](lesson:object-storage).',
            show: ['blob', 's-blob'],
            focus: ['shop', 'blob'],
            activeEdges: ['s-blob'],
            packets: [
              { path: ['shop', 'blob'], label: 'PUT shoe-5.jpg' },
              { path: ['blob', 'shop'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The result, and its cost',
            caption: 'Four stores, each matched to an access pattern. The price is four systems to run, monitor and back up, and copies (like the search index) that can lag behind the source of truth. On day one, PostgreSQL alone could cover everything except the images.',
            focus: ['shop', 'pg', 'redis', 'search', 'blob'],
            nodeState: { pg: { badge: 'source of truth' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'Polyglot persistence, with care' },
    {
      kind: 'text',
      text: 'Using several stores, each for what it does best, is called **polyglot persistence**. It’s common in larger systems, and it isn’t free. Every extra store is one more thing to secure, monitor, back up and upgrade. Data copied from one store to another can drift out of sync. So for each piece of data, decide which store is the **source of truth**, and treat the others as copies that can be rebuilt.\n\nFor many new products, a sensible default is one general-purpose database, often a relational one.\n\n**Start with one database used well. Add a second only when a real access pattern outgrows it, and write down why.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Discord chose its message store from its access patterns',
      text: 'Discord wrote in 2017 that it replaced MongoDB for messages, and that it started by listing its access patterns. Every query worked on one channel, and reads and writes were about equal ([How Discord Stores Billions of Messages](https://discord.com/blog/how-discord-stores-billions-of-messages)). It chose Cassandra and stored each channel’s messages together, grouped by time window.',
    },
    {
      kind: 'think',
      question: 'Your app’s activity feed is read about 1,000 times for every new item, and each item shows the author’s display name. Would you join to `users` on every read, or copy the name into each feed item?',
      answer:
        'Copying the name (denormalizing) is a reasonable choice here. Reads dominate by a huge margin, display names rarely change, and an old name on an old feed item for a while is harmless. You’d then need a way to update the copies when a name changes, or accept that old items keep the old name. The opposite choice, staying normalized and caching the joined result, is also valid. What matters is that you decided from the read/write ratio and how much staleness users can live with.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'Whatever you choose, queries that filter on a column need a way to find rows without reading the whole table. That’s the next lesson: [Database Indexes](lesson:database-indexes).',
    },
  ],
  takeaways: [
    'Start from **access patterns**: what the app reads and writes, and how often. Choose the database after, not before.',
    '**Normalized** data stores each fact once, like one contact sheet: easy, safe writes and flexible queries, at the cost of joins on read.',
    '**Denormalized** data copies facts to where they’re read, like a number saved in every phone: cheap reads, at the cost of updating every copy on write.',
    'Weigh the read/write ratio, consistency needs, query flexibility, scale and how well your team can run the system.',
    '**Polyglot persistence** fits each pattern to a store, but every extra store adds work and copies that can drift. Pick one source of truth.',
  ],
  explainIt:
    'I start by listing the access patterns: which reads and writes the feature does and how often. Then I decide how to model the data. Normalized means each fact lives once and reads use joins. Denormalized means I copy data to where it’s read, so reads are cheap but writes must update every copy. The read/write ratio, how fresh the data must be, whether I need transactions, how flexible the queries must be, the expected scale and what the team can run all feed into the choice. Often that means a relational database as the source of truth, with specialized stores like Redis or a search engine added only when a specific pattern needs them.',
  references: [
    {
      title: 'How Discord Stores Billions of Messages',
      url: 'https://discord.com/blog/how-discord-stores-billions-of-messages',
      source: 'Discord blog',
      note: 'A 2017 walk-through of choosing a database from access patterns and requirements, then designing the table around them.',
    },
    {
      title: 'How Discord Stores Trillions of Messages',
      url: 'https://discord.com/blog/how-discord-stores-trillions-of-messages',
      source: 'Discord blog',
      note: 'The 2023 sequel: what went wrong at a larger scale and how the team migrated. Intermediate.',
    },
    {
      title: 'Data Modeling in MongoDB',
      url: 'https://www.mongodb.com/docs/manual/data-modeling/',
      source: 'MongoDB documentation',
      note: 'Embedding versus referencing, which is the document-database version of denormalized versus normalized.',
    },
  ],
});
