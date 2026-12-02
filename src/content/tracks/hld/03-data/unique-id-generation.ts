import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

/* ---------- Two shards, two counters ---------- */

const shardApp: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'routes by user_id',
  kind: 'server',
  x: 130,
  y: 190,
  w: 160,
  info: 'Your application. It knows which shard holds each user and sends every order insert to that user’s shard, as in [Sharding](lesson:sharding).',
};

const shardA: DiagramNode = {
  id: 'shard-a',
  label: 'Shard A',
  sublabel: 'own id counter',
  kind: 'database',
  x: 620,
  y: 90,
  w: 170,
  info: 'A normal database holding the orders of about half the users. Its `orders` table has an auto-increment `id` column, and the counter behind it knows nothing about shard B.',
};

const shardB: DiagramNode = {
  id: 'shard-b',
  label: 'Shard B',
  sublabel: 'own id counter',
  kind: 'database',
  x: 620,
  y: 290,
  w: 170,
  info: 'Holds the orders of the other users. Same schema, same kind of auto-increment counter, counting on its own.',
};

const shardEdges: DiagramEdge[] = [
  { id: 'app-a', from: 'app', to: 'shard-a' },
  { id: 'app-b', from: 'app', to: 'shard-b' },
];

/* ---------- UUID v4 vs v7 in a B-tree ---------- */

const insertApp: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'inserts orders',
  kind: 'server',
  x: 130,
  y: 210,
  w: 150,
  info: 'Creates new orders. It makes each order’s UUID itself, before talking to the database, so no counter is involved.',
};

const leafPage = (i: number, sublabel: string, y: number, info: string): DiagramNode => ({
  id: `p${i}`,
  label: `Leaf page ${i}`,
  sublabel,
  kind: 'file',
  x: 620,
  y,
  w: 170,
  info,
});

const leafPages: DiagramNode[] = [
  leafPage(1, 'smallest keys', 60, 'One leaf page of the primary key index, a [B-tree](lesson:database-indexes). It holds the smallest ids in sorted order. A real page holds hundreds of keys.'),
  leafPage(2, 'larger keys', 160, 'The next leaf page in sorted order. Every key here is larger than every key in page 1.'),
  leafPage(3, 'larger still', 260, 'The third leaf page. A real index could have millions of leaf pages; four are enough to show the pattern.'),
  leafPage(4, 'largest keys', 360, 'The rightmost leaf page: it holds the largest ids so far. Any new id bigger than all existing ids must go here.'),
];

const insertEdges: DiagramEdge[] = [1, 2, 3, 4].map((i) => ({ id: `app-p${i}`, from: 'app', to: `p${i}` }));
const allPages = ['p1', 'p2', 'p3', 'p4'];
const allPageEdges = insertEdges.map((e) => e.id);

/* ---------- Range allocation ---------- */

const serverA: DiagramNode = {
  id: 'srv-a',
  label: 'App server A',
  sublabel: 'hands out ids',
  kind: 'server',
  x: 130,
  y: 100,
  w: 150,
  info: 'One of several app servers. It keeps a block of ids in memory and gives the next one to each new order, without asking anyone.',
};

const serverB: DiagramNode = {
  id: 'srv-b',
  label: 'App server B',
  sublabel: 'hands out ids',
  kind: 'server',
  x: 130,
  y: 300,
  w: 150,
  info: 'Another app server with its own block. The blocks never overlap, so A and B can never hand out the same id.',
};

const allocator: DiagramNode = {
  id: 'alloc',
  label: 'ID allocator',
  sublabel: 'one small table',
  kind: 'database',
  x: 620,
  y: 200,
  w: 160,
  info: 'A tiny database table that stores the next unused number. Its only job is to give out blocks that never overlap. It’s called once per block, not once per id, so it sees very little traffic.',
};

const allocEdges: DiagramEdge[] = [
  { id: 'a-alloc', from: 'srv-a', to: 'alloc' },
  { id: 'b-alloc', from: 'srv-b', to: 'alloc' },
];

/* ---------- Snowflake generator ---------- */

const snowApp: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'new order',
  kind: 'server',
  x: 120,
  y: 200,
  w: 140,
  info: 'Needs an id for a new order. It asks the generator, which may be a library inside the same process or a small service next to it.',
};

const generator: DiagramNode = {
  id: 'gen',
  label: 'ID generator',
  sublabel: 'machine id 37',
  kind: 'function',
  x: 420,
  y: 200,
  w: 160,
  info: 'Builds 64-bit ids from three parts: the time, its own machine id, and a sequence counter. It never talks to other generators. Every generator has a different machine id, and that’s what keeps ids unique.',
};

const clock: DiagramNode = {
  id: 'clock',
  label: 'System clock',
  sublabel: 'kept in sync by NTP',
  kind: 'clock',
  x: 420,
  y: 60,
  w: 170,
  info: 'The machine’s wall clock. NTP (Network Time Protocol) keeps it close to real time by correcting it against time servers. A correction can occasionally move it backwards.',
};

const snowDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'orders',
  kind: 'database',
  x: 120,
  y: 340,
  w: 140,
  info: 'Stores the new order with the generated id as its primary key. The database doesn’t create the id; it only stores it.',
};

const snowEdges: DiagramEdge[] = [
  { id: 'app-gen', from: 'app', to: 'gen' },
  { id: 'gen-clock', from: 'gen', to: 'clock' },
  { id: 'app-db', from: 'app', to: 'db' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Monday morning, a support agent at Ravi’s store types order number 1041 into her screen. Two orders come back. One is a ₹1,499 order from user 7. The other is a ₹349.50 order from user 12. Same number, two different customers, and she has no idea which one the caller means.\n\nNobody was hacked, and no code changed. Last week the team split the orders table across two databases, as in [Sharding](lesson:sharding). Each database kept numbering orders on its own, and both reached 1041.\n\nEvery order, user and message needs an id. It’s the row’s [primary key](lesson:databases-sql-vs-nosql). It shows up in URLs like `/orders/1041`, and other tables use it to point to the row. Many apps also sort by id to show the newest items first. On one database, ids just work. With several machines creating rows at once, each needs ids that no other machine will ever use.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Token machines at two counters',
      text: 'Think of the token machine at a hospital’s outpatient desk. It prints 41, 42, 43, and no two patients share a number. One busy morning, the hospital opens a second counter with its own machine, also starting at 1. By noon two people are holding token 41, and both stand up when 41 is called.\n\nThe fix is easy once you see it: each machine prints its own prefix. Counter A prints A-41, counter B prints B-41. The two machines never talk to each other, yet their tokens can never clash.',
    },
    {
      kind: 'table',
      caption: 'The token desk and the database, side by side.',
      columns: ['At the hospital', 'In the database'],
      rows: [
        ['One machine counting up', 'Auto-increment on one database'],
        ['A second machine that also starts at 1', 'A second shard with its own counter'],
        ['Two patients holding token 41', 'Two orders with id 1041'],
        ['A roll of tokens handed to each counter', 'A block of ids reserved for one server'],
        ['A prefix printed by each machine', 'A machine id built into every id'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Auto-increment', meaning: 'A column the database fills in itself with the next number from a counter. PostgreSQL calls it an identity column; MySQL calls it `AUTO_INCREMENT`.' },
        { term: 'UUID', meaning: 'Universally unique identifier. A 128-bit id that any machine can create on its own, written like `919108f7-52d1-4320-9bac-f847db4148a8`.' },
        { term: 'Index locality', meaning: 'Whether new keys land near each other in an index. Good locality means inserts keep touching the same few pages.' },
        { term: 'ID block (range allocation)', meaning: 'A range of numbers, such as 1–1,000, reserved for one server. The server hands them out from memory.' },
        { term: 'Snowflake ID', meaning: 'A 64-bit id built from a timestamp, a machine id and a sequence number. Named after Snowflake, the generator Twitter released in 2010.' },
        { term: 'Epoch', meaning: 'The moment a timestamp counts from. Unix time counts from 1 January 1970 UTC; Snowflake-style ids usually pick a more recent epoch.' },
      ],
    },
    { kind: 'heading', text: 'Auto-increment works on one database' },
    {
      kind: 'text',
      text: 'With one database, let it number the rows. It keeps one counter per table. Each insert takes the next value, and the database makes sure two inserts never get the same one, even when they arrive at the same instant. One machine, one queue, no clashes.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'PostgreSQL. MySQL writes the same idea as `id BIGINT AUTO_INCREMENT PRIMARY KEY`.',
      code: `CREATE TABLE orders (
  id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT NOT NULL,
  total   NUMERIC(10, 2) NOT NULL
);

INSERT INTO orders (user_id, total) VALUES (7, 1499.00) RETURNING id;
-- id = 1041`,
    },
    {
      kind: 'text',
      text: 'Notice that the app never sends an id. The database fills it in and hands it back through `RETURNING id`. These ids are small, sorted by creation time and easy to read. A `BIGINT` is 8 bytes, which is 64 bits, where a bit is a single 0 or 1. That’s enough for about 9.2 quintillion positive numbers, so a 64-bit counter won’t run out. The trouble starts when there’s more than one counter.',
    },
    { kind: 'heading', text: 'Why it breaks with several shards' },
    {
      kind: 'text',
      text: 'Here’s exactly how Monday’s two orders ended up with the same number.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two shards hand out the same id',
        width: 800,
        height: 380,
        nodes: [shardApp, shardA, shardB],
        edges: shardEdges,
        steps: [
          {
            title: 'Each shard has its own counter',
            caption: 'Orders are sharded by `user_id` across two databases, and each shard has its own auto-increment counter. They hold similar numbers of orders, so both counters have reached 1040.',
            focus: ['app', 'shard-a', 'shard-b'],
            nodeState: { 'shard-a': { badge: 'next id: 1041' }, 'shard-b': { badge: 'next id: 1041' } },
            inspect: [{ label: 'Counters', content: 'shard A  orders.id  next value 1041\nshard B  orders.id  next value 1041' }],
          },
          {
            title: 'User 7 places an order',
            caption: 'User 7 lives on shard A, so the app sends the ₹1,499 order there. It leaves out the id and lets the shard fill it in.',
            focus: ['app', 'shard-a'],
            activeEdges: ['app-a'],
            packets: [{ path: ['app', 'shard-a'], label: 'INSERT …' }],
            inspect: [{ label: 'SQL sent to shard A', content: 'INSERT INTO orders (user_id, total)\nVALUES (7, 1499.00)\nRETURNING id;' }],
          },
          {
            title: 'Shard A answers: id 1041',
            caption: 'Shard A takes the next value from its counter. On its own, this is perfectly correct: 1041 is unique **on shard A**.',
            focus: ['app', 'shard-a'],
            activeEdges: ['app-a'],
            nodeState: { 'shard-a': { tone: 'ok', badge: 'gave 1041' } },
            packets: [{ path: ['shard-a', 'app'], label: 'id = 1041', tone: 'data' }],
          },
          {
            title: 'User 12 places an order',
            caption: 'A moment later, user 12 places a ₹349.50 order. User 12 lives on shard B, so this insert goes there.',
            focus: ['app', 'shard-b'],
            activeEdges: ['app-b'],
            packets: [{ path: ['app', 'shard-b'], label: 'INSERT …' }],
            inspect: [{ label: 'SQL sent to shard B', content: 'INSERT INTO orders (user_id, total)\nVALUES (12, 349.50)\nRETURNING id;' }],
          },
          {
            title: 'Shard B answers: id 1041 too',
            caption: 'Shard B’s counter also stood at 1040, so it also hands out 1041. Neither shard did anything wrong. Each counter only knows its own rows, like two token machines that can’t see each other.',
            focus: ['app', 'shard-b'],
            activeEdges: ['app-b'],
            nodeState: { 'shard-b': { tone: 'warn', badge: 'gave 1041' } },
            packets: [{ path: ['shard-b', 'app'], label: 'id = 1041', tone: 'data' }],
          },
          {
            title: 'Two different orders, one id',
            caption: 'Now `/orders/1041` could mean either order. Anything that sees both shards breaks: a report that combines them, an [analytics copy](lesson:batch-and-stream-processing) of all orders, or moving users between shards during resharding.',
            focus: ['app', 'shard-a', 'shard-b'],
            nodeState: {
              app: { tone: 'error', badge: 'which 1041?' },
              'shard-a': { tone: 'error', badge: 'order 1041' },
              'shard-b': { tone: 'error', badge: 'order 1041' },
            },
            inspect: [{ label: 'Both rows', content: 'shard | id   | user_id | total\n------+------+---------+--------\nA     | 1041 | 7       | 1499.00\nB     | 1041 | 12      |  349.50' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A quick fix is to step the counters. Shard A counts 1, 3, 5 and shard B counts 2, 4, 6. MySQL supports this with the `auto_increment_increment` and `auto_increment_offset` settings. It works, but now the number of writers is baked into every id. Add a third shard and you have to change the scheme for all of them.\n\nApproaches that scale further come in three families:',
    },
    {
      kind: 'list',
      items: [
        '**Random ids** (UUIDs): every machine picks a number so large and random that a repeat is practically impossible.',
        '**A central counter, used rarely**: one place hands out whole blocks of numbers, like rolls of tokens, and servers use them up locally.',
        '**Structured ids** (Snowflake-style): each id carries the time and a machine id, the printed prefix of the database world, so machines never need to talk to each other.',
      ],
    },
    {
      kind: 'text',
      text: '**Counters that can’t see each other will repeat each other. Each fix gives every writer numbers that no other writer will produce.**',
    },
    { kind: 'heading', text: 'UUID v4: just pick a random number' },
    {
      kind: 'text',
      text: 'A UUID is 128 bits, twice the size of a `BIGINT`. It’s usually written as 32 hexadecimal digits in five groups. Hexadecimal digits run from 0 to 9 and then a to f, and each one stands for 4 bits.\n\nThe UUID standard is [RFC 9562](https://www.rfc-editor.org/rfc/rfc9562), published in 2024. It defines several versions. A **version 4** UUID is random: 6 bits are fixed to mark the version and variant, and the other 122 bits are random. Any server, phone or browser can create one with no coordination at all.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'The UUID v4 example from RFC 9562. The 4 marks version 4. The 9 marks the standard variant: it’s always 8, 9, a or b.',
      code: `919108f7-52d1-4320-9bac-f847db4148a8
              ^    ^
              |    variant
              version 4`,
    },
    {
      kind: 'text',
      text: 'So how likely is a repeat, called a **collision**? With 122 random bits there are about 5.3 × 10^36 possible values. Suppose you made one billion UUIDs every second. It would take about 86 years before the chance of even one duplicate reached 50%. After a trillion UUIDs, the chance that any two match is about 1 in 10 trillion.\n\nThat holds only if the random numbers are good. Use your language’s standard UUID function, which draws on the operating system’s secure random number generator. Never build UUIDs from a simple seeded random function.',
    },
    {
      kind: 'text',
      text: 'The cost shows up inside the database. A primary key lives in a [B-tree index](lesson:database-indexes) that keeps keys in sorted order, split across fixed-size pages. Random ids land at random places in that order. Here’s what that does to the index, and how a time-ordered UUID fixes it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Random UUIDs versus time-ordered UUIDs in a B-tree',
        width: 800,
        height: 420,
        nodes: [insertApp, ...leafPages],
        edges: insertEdges,
        steps: [
          {
            title: 'The index keeps keys in order',
            caption: 'The primary key index stores every id in sorted order across leaf pages. Each page is a fixed-size block, commonly 8 KB or 16 KB. Real indexes have far more than four pages.',
            focus: ['app', ...allPages],
            inspect: [{ label: 'Leaf pages (simplified)', content: 'page 1: 0b17…  1f4c…  2a90…  3e02…\npage 2: 4c1d…  5590…  6e3a…  7b88…\npage 3: 80f1…  9a43…  a7d5…  bb20…\npage 4: c41e…  d0aa…  e9f3…  fe71…' }],
          },
          {
            title: 'A random UUID lands anywhere',
            caption: 'The app inserts an order with UUID v4 `9c2e…`. In sorted order it belongs in page 3, so the database must load page 3 and add the key there.',
            focus: ['app', 'p3'],
            activeEdges: ['app-p3'],
            packets: [{ path: ['app', 'p3'], label: '9c2e…', tone: 'data' }],
          },
          {
            title: 'Every insert touches a different page',
            caption: 'The next inserts land in pages 1, 4 and 2. Any page could be next, so the whole index must stay in memory to keep inserts fast. Once the index outgrows memory, many inserts first wait for a disk read.',
            focus: ['app', ...allPages],
            activeEdges: allPageEdges,
            packets: [
              { path: ['app', 'p1'], label: '1a7b…', tone: 'data' },
              { path: ['app', 'p4'], label: 'f03d…', tone: 'data', delay: 0.4 },
              { path: ['app', 'p2'], label: '58c6…', tone: 'data', delay: 0.8 },
            ],
            loop: true,
          },
          {
            title: 'Full pages split everywhere',
            caption: 'When a page is full, the database splits it into two half-full pages to make room. Random inserts cause splits all over the index. Many pages end up partly empty, so the index takes more space than it needs.',
            focus: ['p3'],
            nodeState: { p3: { tone: 'warn', badge: 'full: split', note: 'two half-full pages' } },
          },
          {
            title: 'Switch to UUID v7',
            caption: 'A **version 7** UUID starts with the current time in milliseconds. So each new id is larger than every id from an earlier millisecond, while the rest of the bits stay random.',
            focus: ['app'],
            nodeState: { app: { tone: 'busy', badge: 'UUID v7' } },
            inspect: [{ label: 'Three UUID v7s in a row', content: '01a22bbd-16ab-7c3e-9d41-6b0f2a8e5c17\n01a22bbd-16ab-7e90-a1c2-0d5b9f7e3a48\n01a22bbd-16ac-7a05-b2e8-1f9c4d7a3e60\n^^^^^^^^ ^^^^\ntime in ms (random parts made up)' }],
          },
          {
            title: 'Every insert goes to the last page',
            caption: 'New ids are larger than almost all existing ones, so they all go to the rightmost page. Only that page needs to be in memory for inserts, however large the index grows.',
            focus: ['app', 'p4'],
            activeEdges: ['app-p4'],
            nodeState: { p4: { tone: 'ok', badge: 'all inserts' } },
            packets: [
              { path: ['app', 'p4'], label: '01a22bbd…', tone: 'data' },
              { path: ['app', 'p4'], label: '01a22bbd…', tone: 'data', delay: 0.4 },
              { path: ['app', 'p4'], label: '01a22bbd…', tone: 'data', delay: 0.8 },
            ],
            loop: true,
          },
          {
            title: 'Pages fill up and stay full',
            caption: 'When the last page fills, a new page starts to its right. Older pages stay full and untouched. RFC 9562 says this difference in index locality can be an order of magnitude or more in real-world performance.',
            focus: allPages,
            nodeState: { p1: { badge: 'full' }, p2: { badge: 'full' }, p3: { badge: 'full' }, p4: { tone: 'ok', badge: 'filling' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The UUID v7 layout is 48 bits of Unix time in milliseconds, then the version, then 74 bits that are usually random. The variant bits sit in between. The RFC example below was created on 22 February 2022 at 19:22:22 UTC. Its first 12 hex digits, `017F22E279B0`, are that moment counted in milliseconds since 1970: 1,645,557,742,000.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'The UUID v7 example from RFC 9562.',
      code: `017F22E2-79B0-7CC3-98C4-DC0C0C07398F
|-----------| |    |
 48-bit time   |    variant (8, 9, A or B)
               version 7`,
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'UUID v7 in databases',
      text: 'RFC 9562 replaced the older RFC 4122 in May 2024. It added versions 6, 7 and 8, and says implementations should use UUID v7 instead of v1 and v6 where possible. PostgreSQL 18 added a built-in `uuidv7()` function; earlier versions have only `gen_random_uuid()` built in, for random v4 UUIDs ([PostgreSQL docs](https://www.postgresql.org/docs/18/functions-uuid.html)).',
    },
    {
      kind: 'think',
      question: 'UUID v7 ids are time-ordered. Two app servers each create an id in the same millisecond. Which one is "first"?',
      answer:
        'Neither, in any meaningful way. Both ids start with the same 48-bit time, and the rest is random, so their order is a coin flip. Across machines it’s even weaker, because each server reads its own clock, and clocks differ by a few milliseconds or more. Time-ordered ids are **roughly** sorted by creation time. That’s enough for index locality and "newest first" lists, but not for deciding which of two close events really happened first.',
    },
    { kind: 'heading', text: 'A central counter, used rarely: ID blocks' },
    {
      kind: 'text',
      text: 'What if you want short 64-bit numbers, like auto-increment gives you? You can keep one central counter, as long as servers don’t ask it for every single id. Instead, each server reserves a **block** of ids and hands them out from memory. It’s the hospital giving each counter a roll of 1,000 tokens in the morning: counter A gets 1 to 1,000, counter B gets 1,001 to 2,000.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Handing out ids from reserved blocks',
        width: 800,
        height: 400,
        nodes: [serverA, serverB, allocator],
        edges: allocEdges,
        steps: [
          {
            title: 'One counter, in one place',
            caption: 'The allocator is a small table that records the next unused id for each kind of record. Right now nothing has been handed out.',
            focus: ['alloc'],
            nodeState: { alloc: { badge: 'next: 1' } },
            inspect: [{ label: 'id_blocks table', content: 'name    | next_start\n--------+-----------\norders  | 1' }],
          },
          {
            title: 'Server A asks for a block',
            caption: 'Server A starts up with no ids, so it asks for a block of 1,000. One `UPDATE` both reserves the block and returns where it begins.',
            focus: ['srv-a', 'alloc'],
            activeEdges: ['a-alloc'],
            packets: [{ path: ['srv-a', 'alloc'], label: 'next block?' }],
            inspect: [{ label: 'SQL', content: "UPDATE id_blocks\nSET next_start = next_start + 1000\nWHERE name = 'orders'\nRETURNING next_start - 1000 AS first_id;" }],
          },
          {
            title: 'A gets ids 1–1,000',
            caption: 'A single `UPDATE` is atomic, as in [Transactions and ACID](lesson:transactions-and-acid). The database locks the row while it runs, so two requests can never receive the same block.',
            focus: ['srv-a', 'alloc'],
            activeEdges: ['a-alloc'],
            nodeState: { alloc: { tone: 'ok', badge: 'next: 1001' }, 'srv-a': { badge: 'has 1–1000' } },
            packets: [{ path: ['alloc', 'srv-a'], label: '1 – 1000', tone: 'response' }],
          },
          {
            title: 'B gets ids 1,001–2,000',
            caption: 'Server B asks the same way and receives the next block. The two blocks can’t overlap.',
            focus: ['srv-b', 'alloc'],
            activeEdges: ['b-alloc'],
            nodeState: { alloc: { tone: 'ok', badge: 'next: 2001' }, 'srv-b': { badge: 'has 1001–2000' } },
            packets: [
              { path: ['srv-b', 'alloc'], label: 'next block?' },
              { path: ['alloc', 'srv-b'], label: '1001 – 2000', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Handing out ids needs no network',
            caption: 'Each new order takes the next number from the server’s own block, in memory. The allocator isn’t involved. It’s called once per 1,000 ids, so it can be a small, simple database.',
            focus: ['srv-a', 'srv-b'],
            nodeState: { 'srv-a': { tone: 'ok', badge: 'used 1, 2, 3' }, 'srv-b': { tone: 'ok', badge: 'used 1001, 1002' } },
          },
          {
            title: 'Server A crashes',
            caption: 'Server A dies with ids 4–1,000 still unused. Those numbers are never handed out, which leaves a gap. That’s fine: ids must be unique, not gap-free.',
            focus: ['srv-a'],
            nodeState: { 'srv-a': { tone: 'error', badge: 'crashed', note: '4–1000 never used' } },
          },
          {
            title: 'A restarts with a fresh block',
            caption: 'The restarted server asks for a new block and gets 2,001–3,000. Notice the order: B may still be using 1,500 while A creates 2,001. Ids are unique, but no longer sorted by time across servers.',
            focus: ['srv-a', 'alloc'],
            activeEdges: ['a-alloc'],
            nodeState: { alloc: { tone: 'ok', badge: 'next: 3001' }, 'srv-a': { tone: 'ok', badge: 'has 2001–3000' } },
            packets: [
              { path: ['srv-a', 'alloc'], label: 'next block?' },
              { path: ['alloc', 'srv-a'], label: '2001 – 3000', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The allocator goes down',
            caption: 'Later, the allocator itself fails. Nothing stops right away: A and B keep handing out ids from the blocks they already hold. Only a server that uses up its block has to wait. Through crashes and outages, no id was ever handed out twice.',
            focus: ['srv-a', 'srv-b', 'alloc'],
            nodeState: {
              alloc: { tone: 'error', badge: 'down' },
              'srv-a': { tone: 'ok', badge: 'next id: 2004' },
              'srv-b': { tone: 'ok', badge: 'next id: 1003' },
            },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The allocator is a single point of failure, but a forgiving one. If it goes down, servers keep working until their current blocks run out. Larger blocks buy more time but waste more numbers on each crash. Teams usually [replicate](lesson:database-replication) the allocator so a failure is short.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Flickr’s ticket servers',
      text: 'In 2010, Flickr described its **ticket servers**: dedicated MySQL databases whose only job was to hand out ids ([source](https://code.flickr.net/2010/02/08/ticket-servers-distributed-unique-primary-keys-on-the-cheap/)). Flickr asked for one id at a time, using MySQL’s `REPLACE INTO` on a one-row table and then `SELECT LAST_INSERT_ID()`. To avoid a single point of failure, it ran two ticket servers: one handed out odd numbers and the other even numbers. Flickr chose this over random ids partly because those are large and index poorly in MySQL.',
    },
    { kind: 'heading', text: 'Snowflake-style ids: time, machine, sequence' },
    {
      kind: 'text',
      text: 'The last approach needs no central counter at all and still fits in 64 bits. It’s the printed prefix idea, plus a clock. Each id is built from three parts, packed side by side:',
    },
    {
      kind: 'list',
      items: [
        '**Timestamp** (41 bits): milliseconds since a chosen epoch. Putting it first makes ids sort roughly by time. 41 bits of milliseconds last about 69 years.',
        '**Machine id** (10 bits): a number from 0 to 1,023, different for every generator. This is the prefix, and it’s what keeps two machines from ever producing the same id.',
        '**Sequence** (12 bits): a counter from 0 to 4,095 that restarts every millisecond. It separates ids made by the same machine in the same millisecond.',
      ],
    },
    {
      kind: 'text',
      text: 'That adds up to 63 bits. The top bit stays 0, so the id is always a positive `BIGINT`. One machine can make 4,096 ids per millisecond, which is about 4 million per second. In the example below the epoch is 1 January 2025, 00:00 UTC, and the generator has machine id 37.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Generating a Snowflake-style id',
        width: 800,
        height: 400,
        nodes: [snowApp, generator, clock, snowDb],
        edges: snowEdges,
        steps: [
          {
            title: 'The 64-bit layout',
            caption: 'Every id this generator makes has the same four parts. Only the machine id is fixed. The time and the sequence change from id to id.',
            focus: ['gen'],
            inspect: [{ label: 'Bit layout', content: 'bit  63      unused, always 0\nbits 62–22   timestamp  (41 bits, ms since epoch)\nbits 21–12   machine id (10 bits, 0–1023)\nbits 11–0    sequence   (12 bits, 0–4095)\n\nepoch = 2025-01-01T00:00:00.000Z' }],
          },
          {
            title: 'The app asks for an id',
            caption: 'A customer places an order. Before inserting it, the app asks the generator for an id.',
            focus: ['app', 'gen'],
            activeEdges: ['app-gen'],
            packets: [{ path: ['app', 'gen'], label: 'next id' }],
          },
          {
            title: 'Read the clock',
            caption: 'The generator reads the current time in milliseconds and subtracts the epoch. The result is how many milliseconds have passed since 1 January 2025.',
            focus: ['gen', 'clock'],
            activeEdges: ['gen-clock'],
            packets: [{ path: ['clock', 'gen'], label: '09:15:42.123', tone: 'data' }],
            inspect: [{ label: 'Timestamp', content: 'now    = 2026-11-30T09:15:42.123Z\n       = 1,796,030,142,123 ms since 1970\nepoch  = 1,735,689,600,000 ms since 1970\nts     = now − epoch = 60,340,542,123' }],
          },
          {
            title: 'Pack the three parts',
            caption: 'This is the sixth id in this millisecond, so the sequence is 5. The generator shifts the timestamp 22 places to the left, which multiplies it by 2^22 and leaves 22 empty bits on the right. Adding the shifted machine id and the sequence fills them.',
            focus: ['gen'],
            nodeState: { gen: { tone: 'busy', badge: 'seq 5' } },
            inspect: [
              { label: 'Arithmetic', content: 'id = (ts << 22) | (37 << 12) | 5\n   = 253086577188667392\n   +            151552\n   +                 5\n   = 253086577188818949' },
              { label: 'The same id in bits', content: 'unused     0\ntimestamp  00000111000001100100100111001101010101011\nmachine    0000100101    (37)\nsequence   000000000101  (5)' },
            ],
          },
          {
            title: 'The id goes back',
            caption: 'The generator returns the id to the app. No database counter and no other machine was involved.',
            focus: ['app', 'gen'],
            activeEdges: ['app-gen'],
            packets: [{ path: ['gen', 'app'], label: '2530…8949', tone: 'response' }],
            inspect: [{ label: 'Id returned', content: '253086577188818949' }],
          },
          {
            title: 'The row is saved',
            caption: 'The app inserts the order with that id as its primary key. The database doesn’t create the id; it only stores it.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { db: { tone: 'ok', badge: '1 row' } },
            packets: [
              { path: ['app', 'db'], label: 'INSERT …' },
              { path: ['db', 'app'], label: 'INSERT 0 1', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: 'INSERT INTO orders (id, user_id, total)\nVALUES (253086577188818949, 7, 1499.00);' }],
          },
          {
            title: 'Same millisecond, next sequence',
            caption: 'Another order asks for an id within the same millisecond. The timestamp and machine id are identical, so only the sequence changes, from 5 to 6.',
            focus: ['app', 'gen'],
            activeEdges: ['app-gen'],
            nodeState: { gen: { tone: 'busy', badge: 'seq 6' } },
            packets: [
              { path: ['app', 'gen'], label: 'next id' },
              { path: ['gen', 'app'], label: '2530…8950', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Next id', content: 'ts = 60,340,542,123  machine = 37  seq = 6\nid = 253086577188818950' }],
          },
          {
            title: 'A new millisecond resets the sequence',
            caption: 'One millisecond later the timestamp goes up by 1 and the sequence starts again at 0. If a machine ever used all 4,096 numbers in one millisecond, it would wait for the next millisecond.',
            focus: ['gen', 'clock'],
            activeEdges: ['gen-clock'],
            nodeState: { gen: { tone: 'ok', badge: 'seq 0' } },
            packets: [{ path: ['clock', 'gen'], label: '09:15:42.124', tone: 'data' }],
            inspect: [{ label: 'First id of the next ms', content: 'ts = 60,340,542,124  machine = 37  seq = 0\nid = 253086577193013248' }],
          },
          {
            title: 'The clock jumps backwards',
            caption: 'NTP, the protocol that keeps clocks in sync, finds this clock is 3 ms fast and steps it back. Reusing those milliseconds could repeat ids already given out. A safe generator refuses to make ids until the clock passes the last timestamp it used.',
            focus: ['gen', 'clock'],
            activeEdges: ['gen-clock'],
            nodeState: { clock: { tone: 'warn', badge: '−3 ms' }, gen: { tone: 'error', badge: 'refusing' } },
            packets: [{ path: ['clock', 'gen'], label: '09:15:42.121', tone: 'error' }],
            inspect: [{ label: 'Generator check', content: 'last ts used = 60,340,542,124\nclock now    = 60,340,542,121\nnow < last   → wait, do not generate' }],
          },
          {
            title: 'The clock passes the last timestamp',
            caption: 'A few milliseconds later the clock passes 124 again, and the generator starts over at sequence 0. Every new id is still larger than every id before it. A pause of a few milliseconds is a small price for never repeating an id.',
            focus: ['gen', 'clock'],
            activeEdges: ['gen-clock'],
            nodeState: { clock: { tone: 'ok', badge: 'past 124' }, gen: { tone: 'ok', badge: 'seq 0' } },
            packets: [{ path: ['clock', 'gen'], label: '09:15:42.125', tone: 'data' }],
            inspect: [{ label: 'Generator check', content: 'last ts used = 60,340,542,124\nclock now    = 60,340,542,125\nnow > last   → generate again\nid = 253086577197207552  (seq 0)' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Clocks are not as reliable as they look',
      text: 'Snowflake-style ids trust the wall clock twice. They need it to move forward on each machine, and they need clocks on different machines to roughly agree for ids to sort by time. Both can fail, as [Time, clocks and ordering](lesson:time-clocks-and-ordering) explains. Each machine id must also be unique. Two generators that share one will produce duplicates, just like two counters printing the same prefix.',
    },
    { kind: 'heading', text: 'Worked example: decoding an id' },
    {
      kind: 'text',
      text: 'The layout is fixed, so anyone with an id can take it apart. Shifting right by 22 drops the machine id and sequence, which leaves the timestamp. The `&` operator keeps only some of the bits: `& 1023` keeps the last 10, and `& 4095` keeps the last 12.',
    },
    {
      kind: 'code',
      language: 'ts',
      caption: 'Decoding the id from the diagram. BigInt (the n suffix) is needed because the id is too large for a normal JavaScript number.',
      code: `const id = 253086577188818949n;
const EPOCH = 1735689600000n;            // 2025-01-01T00:00:00Z

const timestamp = id >> 22n;             // 60340542123n
const machine   = (id >> 12n) & 1023n;   // 37n
const sequence  = id & 4095n;            // 5n

new Date(Number(timestamp + EPOCH)).toISOString();
// '2026-11-30T09:15:42.123Z'`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Each line undid one step of the packing. The shift gave back 60,340,542,123 ms, and adding the epoch turned that into the exact moment the order was placed. The two masks gave back machine 37 and sequence 5: the sixth id that machine made in that millisecond.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Send 64-bit ids to browsers as strings',
      text: 'JavaScript numbers are exact only up to 2^53 − 1, about 9 quadrillion. A Snowflake id is larger. If an API returns it as a JSON number, `JSON.parse` silently rounds 253086577188818949 to 253086577188818940. Return such ids as strings.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Twitter and Discord',
      text: 'Twitter built **Snowflake** while moving from MySQL toward Cassandra, which has no sequential id generator. It released the code in 2010. The [archived README](https://github.com/twitter-archive/snowflake/tree/snowflake-2010) lists the goals: ids under 64 bits, roughly sorted by time, and no coordination between generating machines. It gives the layout used above: 41 bits of milliseconds since a custom epoch, a 10-bit machine id and a 12-bit sequence. It also says the generator refuses to create ids while the clock is behind the last id it made.\n\nDiscord documents its own variant in its [API reference](https://docs.discord.com/developers/reference). A 42-bit timestamp counts milliseconds since the start of 2015. Then come a 5-bit worker id, a 5-bit process id and a 12-bit increment. Discord’s API returns these ids as strings to avoid integer overflow in some languages.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'MongoDB’s ObjectId',
      text: 'MongoDB’s default `_id` uses the same idea at 12 bytes ([docs](https://www.mongodb.com/docs/manual/reference/bson-types/)). It holds a 4-byte timestamp in seconds, a 5-byte random value chosen once per process, and a 3-byte counter. MongoDB notes that ObjectIds are only roughly ordered by time. They have one-second resolution and come from clients whose clocks may differ.',
    },
    {
      kind: 'think',
      question: 'A Snowflake-style layout has 10 bits for the machine id. Your service runs in containers that start and stop all day, so thousands of different processes run over a week. What goes wrong, and what can you do?',
      answer:
        'Ten bits give only 1,024 machine ids, so you can’t give every process a fresh one forever. You must reuse ids, and reuse is only safe once the previous holder has truly stopped. Otherwise two live generators share an id and can produce duplicates. One common fix is to **lease** machine ids. A lease is a claim that expires unless the holder keeps renewing it, so a dead process’s id is freed only after its lease runs out. Leases need a reliable coordination service, covered in [Consensus and leader election](lesson:consensus-and-leader-election). Another fix is to change the layout, for example fewer sequence bits and more machine bits.',
    },
    { kind: 'heading', text: 'Comparing the options' },
    {
      kind: 'table',
      caption: 'Sizes are for the usual binary storage. A UUID stored as text takes 36 bytes instead of 16.',
      columns: ['Scheme', 'Size', 'Sorted by time?', 'Coordination needed', 'Guessable?'],
      rows: [
        ['Auto-increment, one database', '8 bytes', 'Yes, exactly', 'The one database does it all', 'Very: the next id is the last one plus 1'],
        ['ID blocks (ticket server)', '8 bytes', 'Only within one server’s block', 'One call per block', 'Mostly: ids within a block are consecutive'],
        ['UUID v4', '16 bytes', 'No', 'None', 'No: 122 random bits'],
        ['UUID v7', '16 bytes', 'Roughly, to the millisecond', 'None', 'Hard, but it reveals the creation time'],
        ['Snowflake-style', '8 bytes', 'Roughly, as good as the clocks', 'Unique machine ids, assigned once', 'Partly: reveals time and machine, and neighbors differ by 1'],
      ],
    },
    {
      kind: 'text',
      text: 'For most new systems, **UUID v7** is a sensible default. It needs no coordination, indexes well and is widely supported. Choose **Snowflake-style** ids when 64-bit keys matter, for example billions of rows referenced from many other tables. Use **ID blocks** when you want short, mostly sequential numbers and can run one small extra database. Keep **UUID v4** for values that should be unpredictable. One example is the keys that make a retried payment safe, covered in [Delivery guarantees and idempotency](lesson:delivery-guarantees-and-idempotency).',
    },
    { kind: 'heading', text: 'Ids can leak information' },
    {
      kind: 'text',
      text: 'Sequential ids are easy to guess. If your invoice is `/invoices/1043`, someone will try 1042. If the server checks only that a user is logged in, and not that invoice 1042 is theirs, data leaks. This is the **insecure direct object reference** from [Authentication and authorization](lesson:authentication-and-authorization). The real fix is that authorization check on every request, whatever the id looks like.\n\nSequential ids also reveal volume. A competitor who orders on Monday and again on Tuesday can subtract the two order numbers and estimate your daily sales. Time-based ids reveal when a record was created.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A hard-to-guess id is not a password',
      text: 'RFC 9562 says implementations should not assume UUIDs are hard to guess. It also says a UUID must never be used as a security capability, meaning a value whose possession alone grants access. If a link must be secret, such as a password reset link, use a separate random token made for that purpose. Some teams also keep an internal numeric key and expose a different random id in URLs.',
    },
  ],
  takeaways: [
    'Auto-increment is perfect on one database, but separate counters on several shards hand out the same ids, like two token machines both starting at 1.',
    '**UUID v4** is 128 bits with 122 random bits: no coordination and practically no collisions, but random keys scatter across the B-tree index.',
    '**UUID v7** puts a millisecond timestamp first, so new keys go to the end of the index. It’s a good default for new systems.',
    '**ID blocks** keep ids short: a central allocator reserves ranges, servers hand them out from memory, and crashes only leave gaps.',
    '**Snowflake-style** ids pack time, machine id and sequence into 64 bits. They need unique machine ids and a clock that never goes backwards.',
    'Ids are not secrets: sequential ids are guessable and reveal volume, so always check authorization.',
  ],
  explainIt:
    'With one database, auto-increment gives unique, ordered ids, but once data is sharded, each shard’s counter can hand out the same number. There are three families of fixes. Random UUID v4 needs no coordination, but random keys hurt B-tree index locality. UUID v7 fixes that by putting a millisecond timestamp first, so I’d use it by default. If I need compact 64-bit keys, I’d use Snowflake-style ids: 41 bits of time, 10 bits of machine id and 12 bits of sequence. They need unique machine ids and protection against the clock moving backwards. A central allocator handing out blocks of ids also works, at one call per block. Whatever the format, I treat ids as public and check authorization on every request.',
  references: [
    {
      title: 'RFC 9562: Universally Unique IDentifiers (UUIDs)',
      url: 'https://www.rfc-editor.org/rfc/rfc9562',
      source: 'IETF',
      note: 'The current UUID standard, including the v4 and v7 layouts, index locality and security notes. Readable sections, precise detail.',
    },
    {
      title: 'Ticket Servers: Distributed Unique Primary Keys on the Cheap',
      url: 'https://code.flickr.net/2010/02/08/ticket-servers-distributed-unique-primary-keys-on-the-cheap/',
      source: 'Flickr engineering blog',
      note: 'A short, practical account of central id servers in MySQL, with the exact SQL.',
    },
    {
      title: 'twitter-archive/snowflake (snowflake-2010)',
      url: 'https://github.com/twitter-archive/snowflake/tree/snowflake-2010',
      source: 'GitHub',
      note: 'The original Snowflake code and README: bit layout, requirements and clock handling.',
    },
    {
      title: 'API Reference: Snowflakes',
      url: 'https://docs.discord.com/developers/reference',
      source: 'Discord developer documentation',
      note: 'A documented Snowflake variant with the formulas to extract each field.',
    },
  ],
});
