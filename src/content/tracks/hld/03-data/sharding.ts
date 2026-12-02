import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

/* ---------- Range-based sharding ---------- */

const rangeApp: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'holds shard map',
  kind: 'server',
  x: 130,
  y: 200,
  w: 160,
  info: 'Your application. Here the app itself holds the **shard map** and decides which shard to query. A separate router or proxy can do the same job.',
};

const rangeShards: DiagramNode[] = [
  {
    id: 's1',
    label: 'Shard 1',
    sublabel: 'user_id 1 – 1M',
    kind: 'database',
    x: 620,
    y: 80,
    w: 170,
    info: 'Holds every user whose id is between 1 and 1,000,000, plus all of their rows. Same schema as the other shards, different rows.',
  },
  {
    id: 's2',
    label: 'Shard 2',
    sublabel: 'user_id 1M – 2M',
    kind: 'database',
    x: 620,
    y: 200,
    w: 170,
    info: 'Holds users 1,000,001 to 2,000,000.',
  },
  {
    id: 's3',
    label: 'Shard 3',
    sublabel: 'user_id 2M +',
    kind: 'database',
    x: 620,
    y: 320,
    w: 170,
    info: 'Holds users from 2,000,001 upwards. Ids are handed out in increasing order, so every new user lands here.',
  },
];

const rangeEdges: DiagramEdge[] = [
  { id: 'a-s1', from: 'app', to: 's1' },
  { id: 'a-s2', from: 'app', to: 's2' },
  { id: 'a-s3', from: 'app', to: 's3' },
];

/* ---------- Hash-based sharding ---------- */

const hashApp: DiagramNode = {
  ...rangeApp,
  sublabel: 'hash(id) mod 4',
  info: 'The app hashes the shard key and takes the result modulo the number of shards. There’s no map to store: the formula is the map.',
};

const hashShards: DiagramNode[] = [0, 1, 2, 3].map((i) => ({
  id: `h${i}`,
  label: `Shard ${i}`,
  sublabel: `hash mod 4 = ${i}`,
  kind: 'database' as const,
  x: 620,
  y: 60 + i * 100,
  w: 170,
  info: `Holds every user whose hashed id, modulo 4, equals ${i}. Shards are numbered from 0 because that’s what the modulo operation returns.`,
}));

const hashEdges: DiagramEdge[] = [0, 1, 2, 3].map((i) => ({ id: `a-h${i}`, from: 'app', to: `h${i}` }));
const allHashShards = ['h0', 'h1', 'h2', 'h3'];
const allHashEdges = hashEdges.map((e) => e.id);

/* ---------- Directory-based sharding ---------- */

const dirApp: DiagramNode = {
  ...rangeApp,
  x: 120,
  w: 150,
  sublabel: 'asks directory',
  info: 'The app doesn’t compute the shard. It asks the directory, and usually keeps a copy of the answer in memory for a while.',
};

const directory: DiagramNode = {
  id: 'dir',
  label: 'Directory',
  sublabel: 'tenant → shard',
  kind: 'service',
  x: 380,
  y: 70,
  w: 150,
  info: 'A small lookup table that maps each key (here, each customer company) to the shard that holds its data. Everyone reads it, so it must stay up: if it’s down, nobody can find their data.',
};

const dirShards: DiagramNode[] = [
  { id: 'd1', label: 'Shard 1', sublabel: 'many small tenants', kind: 'database', x: 650, y: 140, w: 170, info: 'Holds lots of small customers side by side.' },
  { id: 'd2', label: 'Shard 2', sublabel: 'medium tenants', kind: 'database', x: 650, y: 240, w: 170, info: 'Holds a few medium-sized customers. It has spare room.' },
  { id: 'd3', label: 'Shard 3', sublabel: 'acme only', kind: 'database', x: 650, y: 340, w: 170, info: 'A very large customer can get a shard of its own. The directory makes this possible, because placement is a choice, not a formula.' },
];

const dirEdges: DiagramEdge[] = [
  { id: 'a-dir', from: 'app', to: 'dir' },
  { id: 'a-d1', from: 'app', to: 'd1' },
  { id: 'a-d2', from: 'app', to: 'd2' },
  { id: 'a-d3', from: 'app', to: 'd3' },
  { id: 'd3-d2', from: 'd3', to: 'd2', dashed: true, hidden: true },
];

/* ---------- Cross-shard query ---------- */

const scatterApp: DiagramNode = {
  ...rangeApp,
  sublabel: 'orders by user_id',
  info: 'The orders table is sharded by `user_id`, so each user’s orders live together on one shard.',
};

const scatterShards: DiagramNode[] = [1, 2, 3].map((i) => ({
  id: `o${i}`,
  label: `Shard ${i}`,
  sublabel: 'some users’ orders',
  kind: 'database' as const,
  x: 620,
  y: 80 + (i - 1) * 120,
  w: 170,
  info: 'Holds the orders of the users assigned to this shard. It knows nothing about orders on the other shards.',
}));

const scatterEdges: DiagramEdge[] = [1, 2, 3].map((i) => ({ id: `a-o${i}`, from: 'app', to: `o${i}` }));
const allScatter = ['o1', 'o2', 'o3'];
const allScatterEdges = scatterEdges.map((e) => e.id);

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 12:00 on the first day of Ravi’s Diwali sale, and orders pour in by the hundreds every second. Last year he added read replicas, as in [Database replication](lesson:database-replication), so product pages still load fast. But every order is a **write**, and every write still lands on the one leader. Its CPU sits at 100%, and checkout starts timing out. Meanwhile its disk is 85% full and filling up every day.\n\nMore replicas won’t help. Every replica holds **all** of the data, and every write still has to be applied on every replica. Copies share the reading, never the writing.\n\nThe fix is to split the data itself, so each machine holds only part of it and handles only the writes for that part. This is called **sharding**, also known as **partitioning**.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'One exam list, split across rooms',
      text: 'On exam day, a college with 3,000 students doesn’t put everyone in one hall with one long list. That hall would be packed, and the crowd around the list would block the door. So the exam office splits the students by roll number: 1 to 1,000 in Room 101, 1,001 to 2,000 in Room 102, 2,001 to 3,000 in Room 103. A notice at the gate shows the ranges.\n\nEvery room has the same kind of list, just with fewer names. Nobody searches every room: your roll number tells you exactly where to go. And each invigilator looks after one room only.',
    },
    {
      kind: 'table',
      caption: 'Every part of exam day has a partner in a sharded database.',
      columns: ['On exam day', 'In a sharded database'],
      rows: [
        ['One student', 'One row'],
        ['A room with its own list', 'A **shard**: one database server holding some of the rows'],
        ['The roll number', 'The **shard key**, such as `user_id`'],
        ['The notice at the gate', 'The **shard map**: which range lives on which shard'],
        ['Every list has the same columns', 'Every shard has the same schema'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Shard (partition)', meaning: 'One piece of the data, on its own database server. MongoDB and Elasticsearch say shard; Cassandra and DynamoDB say partition.' },
        { term: 'Shard key (partition key)', meaning: 'The column that decides which shard a row lives on, for example `user_id`.' },
        { term: 'Horizontal partitioning', meaning: 'Splitting a table by **rows**: every shard has the same columns but different rows. This is what "sharding" usually means.' },
        { term: 'Vertical partitioning', meaning: 'Splitting by **columns or features**: different tables, or different groups of columns, go to different databases.' },
        { term: 'Hot spot', meaning: 'A shard that gets far more traffic than the others, so it becomes the bottleneck.' },
        { term: 'Resharding (rebalancing)', meaning: 'Moving data between shards, for example when you add a new shard.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'Some databases also use "partitioning" for splitting one table into pieces on the **same** server, mainly to make maintenance and some queries cheaper. Here we mean splitting data across **different** machines.',
    },
    { kind: 'heading', text: 'Two ways to split: vertical and horizontal' },
    {
      kind: 'text',
      text: 'There are two ways to cut a database, and only one of them keeps scaling.\n\n**Vertical partitioning** splits by what the data *is*. You might move the `orders` and `payments` tables to one database and `users` and `profiles` to another. Or you might move a large, rarely read column, like a long `bio`, into its own table. It’s simple and often a good first step. But each piece must still fit on one machine, and one busy table is still one bottleneck.\n\n**Horizontal partitioning** splits by *which rows*. The `users` table exists on every shard with the same columns, but users 1 to 1,000,000 live on shard 1, the next million on shard 2, and so on. That’s the exam-day split. You can keep adding shards, so this approach has no fixed limit, and it’s the one we’ll follow from here.',
    },
    {
      kind: 'table',
      columns: ['', 'Vertical partitioning', 'Horizontal partitioning (sharding)'],
      rows: [
        ['Splits by', 'Tables, features or columns', 'Rows, using a shard key'],
        ['Each piece holds', 'Different kinds of data', 'The same kind of data, for different keys'],
        ['Hits a limit when', 'The biggest single table outgrows one machine', 'A single key gets more traffic than one shard can handle'],
        ['Main cost', 'Joins across the split need the application', 'Routing, hot spots, cross-shard queries, resharding'],
      ],
    },
    { kind: 'heading', text: 'Range-based sharding' },
    {
      kind: 'text',
      text: 'The simplest rule is the exam-day rule: give each shard a continuous **range** of shard key values. To find a row, check which range its key falls into. For now, the app server does the routing itself. Other places to put that logic come later.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Routing a request with range-based sharding',
        width: 800,
        height: 400,
        nodes: [rangeApp, ...rangeShards],
        edges: rangeEdges,
        steps: [
          {
            title: 'Three shards, three ranges',
            caption: 'The users table is split by `user_id` into three ranges. Each shard is a normal database with the same schema. It just holds fewer rows. The **shard map** records which range lives where, like the notice at the exam gate. The app can reach every shard, and the map tells it which one to ask.',
            focus: ['app', 's1', 's2', 's3'],
            activeEdges: ['a-s1', 'a-s2', 'a-s3'],
            inspect: [{ label: 'Shard map', content: 'user_id range          → shard\n1         – 1,000,000  → shard 1\n1,000,001 – 2,000,000  → shard 2\n2,000,001 – ∞          → shard 3' }],
          },
          {
            title: 'A request for user 1,500,042',
            caption: 'Someone opens the profile of user 1,500,042. Before the app can query anything, it has to decide *which* database to ask.',
            focus: ['app'],
            nodeState: { app: { tone: 'busy', badge: 'which shard?' } },
            inspect: [{ label: 'Incoming request', content: 'GET /users/1500042 HTTP/1.1\nHost: api.example.com' }],
          },
          {
            title: 'Look up the range',
            caption: '1,500,042 falls between 1,000,001 and 2,000,000, so the row is on **shard 2**. That’s a quick lookup in memory, with no network call.',
            focus: ['app', 's2'],
            nodeState: { app: { tone: 'busy', badge: '→ shard 2' } },
            inspect: [{ label: 'Routing decision', content: '1,000,001 ≤ 1,500,042 ≤ 2,000,000\n→ shard 2' }],
          },
          {
            title: 'Query only shard 2',
            caption: 'The app sends the query to shard 2 alone. Shards 1 and 3 never see this request, and that’s exactly how sharding spreads the load.',
            focus: ['app', 's2'],
            activeEdges: ['a-s2'],
            packets: [{ path: ['app', 's2'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL sent to shard 2', content: 'SELECT id, name, plan\nFROM users\nWHERE id = 1500042;' }],
          },
          {
            title: 'Shard 2 returns the row',
            caption: 'Shard 2 finds the row with its own index and replies. As far as the database knows, this was an ordinary query.',
            focus: ['app', 's2'],
            activeEdges: ['a-s2'],
            nodeState: { s2: { tone: 'ok', badge: '1 row' } },
            packets: [{ path: ['s2', 'app'], label: '1 row', tone: 'data' }],
            inspect: [{ label: 'Row returned', content: 'id      | name  | plan\n--------+-------+-----\n1500042 | Priya | free' }],
          },
          {
            title: 'Range queries stay on one shard',
            caption: 'Here’s a strength of ranges: neighboring keys live together. "Users 1,000,001 to 1,000,500" is answered by shard 2 alone, in one efficient scan.',
            focus: ['app', 's2'],
            activeEdges: ['a-s2'],
            nodeState: { s2: { tone: 'ok', badge: '500 rows' } },
            packets: [
              { path: ['app', 's2'], label: 'id BETWEEN …' },
              { path: ['s2', 'app'], label: '500 rows', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL sent to shard 2', content: 'SELECT id, name\nFROM users\nWHERE id BETWEEN 1000001 AND 1000500;' }],
          },
          {
            title: 'The weakness: every new user hits shard 3',
            caption: 'New users get the next id, and the next id always falls in the last range. So **every** sign-up goes to shard 3, while shards 1 and 2 get none. Shard 3 is a **hot spot**, like the last exam room that takes every late registration. Sharding by timestamp does the same: "now" is always in the newest range.',
            focus: ['app', 's1', 's2', 's3'],
            activeEdges: ['a-s3'],
            nodeState: {
              s1: { badge: '0 new writes' },
              s2: { badge: '0 new writes' },
              s3: { tone: 'warn', badge: 'all new writes', note: 'the bottleneck' },
            },
            packets: [
              { path: ['app', 's3'], label: 'INSERT …' },
              { path: ['app', 's3'], label: 'INSERT …', delay: 0.5 },
              { path: ['app', 's3'], label: 'INSERT …', delay: 1 },
            ],
            loop: true,
          },
        ],
      },
    },
    { kind: 'heading', text: 'Hash-based sharding' },
    {
      kind: 'text',
      text: 'Ranges keep neighbors together. That’s their strength, and it’s also why new keys pile up in one place.\n\nTo spread keys evenly, run the shard key through a **hash function** first. A hash function turns any input into a number that looks random but is always the same for the same input. Then take that number modulo the number of shards to pick one. `hash mod N` is simply the remainder after dividing by N.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Routing a request with hash-based sharding',
        width: 800,
        height: 420,
        nodes: [hashApp, ...hashShards],
        edges: hashEdges,
        steps: [
          {
            title: 'Hash the shard key',
            caption: 'Same users, now on four shards chosen by a formula instead of a map. The app needs user 42, so it hashes the id. The exact number doesn’t matter. What matters is that `hash(42)` gives the same answer every time, on every server.',
            focus: ['app'],
            nodeState: { app: { tone: 'busy', badge: 'hashing' } },
            inspect: [{ label: 'Hash (illustrative value)', content: 'hash(42) = 2,953,115,094' }],
          },
          {
            title: 'Take the remainder',
            caption: 'There are 4 shards, so the app divides by 4 and keeps the remainder. A remainder is always 0, 1, 2 or 3: a shard number.',
            focus: ['app', 'h2'],
            nodeState: { app: { tone: 'busy', badge: '→ shard 2' } },
            inspect: [{ label: 'Routing decision', content: '2,953,115,094 mod 4 = 2\n→ shard 2' }],
          },
          {
            title: 'Query shard 2',
            caption: 'As before, only one shard receives the query.',
            focus: ['app', 'h2'],
            activeEdges: ['a-h2'],
            packets: [{ path: ['app', 'h2'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL sent to shard 2', content: 'SELECT id, name, plan\nFROM users\nWHERE id = 42;' }],
          },
          {
            title: 'The row comes back',
            caption: 'Shard 2 answers. A single-key lookup costs the same as with ranges: one shard, one query.',
            focus: ['app', 'h2'],
            activeEdges: ['a-h2'],
            nodeState: { h2: { tone: 'ok', badge: '1 row' } },
            packets: [{ path: ['h2', 'app'], label: '1 row', tone: 'data' }],
          },
          {
            title: 'New users spread out evenly',
            caption: 'Neighboring ids produce unrelated hashes, so sign-ups land on all four shards in roughly equal numbers. The hot spot from range sharding is gone.',
            focus: ['app', ...allHashShards],
            activeEdges: allHashEdges,
            nodeState: {
              h0: { badge: '~25% of writes' },
              h1: { badge: '~25% of writes' },
              h2: { badge: '~25% of writes' },
              h3: { badge: '~25% of writes' },
            },
            packets: [
              { path: ['app', 'h0'], label: 'INSERT 43' },
              { path: ['app', 'h3'], label: 'INSERT 44', delay: 0.4 },
              { path: ['app', 'h1'], label: 'INSERT 45', delay: 0.8 },
            ],
            inspect: [{ label: 'Neighbors (illustrative)', content: 'hash(43) mod 4 = 0  → shard 0\nhash(44) mod 4 = 3  → shard 3\nhash(45) mod 4 = 1  → shard 1' }],
            loop: true,
          },
          {
            title: 'The price: range queries ask everyone',
            caption: 'Because neighbors scatter, "users 1,000 to 2,000" could be on any shard. The app has to send the query to **all four**.',
            focus: ['app', ...allHashShards],
            activeEdges: allHashEdges,
            packets: allHashShards.map((id) => ({ path: ['app', id], label: 'id BETWEEN …' })),
            inspect: [{ label: 'SQL sent to every shard', content: 'SELECT id, name\nFROM users\nWHERE id BETWEEN 1000 AND 2000;' }],
          },
          {
            title: 'Every shard answers, the app merges',
            caption: 'Each shard returns its share, about a quarter of the 1,001 users, and the app merges and sorts the four lists. Four queries did the work one shard did with ranges. Hashing trades range queries for an even spread.',
            focus: ['app', ...allHashShards],
            activeEdges: allHashEdges,
            nodeState: { app: { tone: 'ok', badge: 'merged 1,001' } },
            packets: allHashShards.map((id) => ({ path: [id, 'app'], label: '~250 rows', tone: 'data' as const })),
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'With 4 shards and `hash(id) mod 4`, what happens to existing rows when you add a fifth shard and switch to `mod 5`?',
      answer:
        'Most rows now get a different shard number. For a key to stay put, `hash mod 4` and `hash mod 5` must give the same answer, and that’s true for only about 1 key in 5. So roughly **80%** of all rows must be copied to a new shard. In general, going from N to N+1 shards moves about N/(N+1) of the keys. The next lesson, [Consistent hashing](lesson:consistent-hashing), is the standard fix.',
    },
    { kind: 'heading', text: 'Directory-based sharding' },
    {
      kind: 'text',
      text: 'Sometimes you don’t want a formula at all. You want to *choose* where each key lives. Then keep an explicit **lookup table**, called a directory, that records which shard holds each key or group of keys.\n\nOn exam day, it’s the desk at the gate with a printed sheet: "Mechanical, Room 101. Civil, Room 102." The office can move a whole department to a bigger room by changing one line. Software sold to many companies works the same way. Each customer company, called a **tenant**, is placed on a shard as one unit.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Routing a request through a shard directory',
        width: 800,
        height: 400,
        nodes: [dirApp, directory, ...dirShards],
        edges: dirEdges,
        steps: [
          {
            title: 'Tenants placed by hand',
            caption: 'Each customer company, a tenant, lives wholly on one shard. Many small tenants share shard 1, medium ones sit on shard 2, and acme, a very large customer, has shard 3 to itself. The directory records every placement.',
            focus: ['app', 'dir', 'd1', 'd2', 'd3'],
            activeEdges: ['a-d1', 'a-d2', 'a-d3'],
            nodeState: { d1: { badge: 'kaveri, nilgiri' }, d2: { badge: 'sahyadri' }, d3: { badge: 'acme' } },
            inspect: [{ label: 'Directory table', content: 'tenant   | shard\n---------+------\nacme     | 3\nkaveri   | 1\nnilgiri  | 1\nsahyadri | 2' }],
          },
          {
            title: 'Ask the directory',
            caption: 'Someone at acme opens their projects. The app doesn’t know where acme’s data lives, so it asks the directory.',
            focus: ['app', 'dir'],
            activeEdges: ['a-dir'],
            packets: [{ path: ['app', 'dir'], label: 'where is acme?' }],
          },
          {
            title: 'The directory answers',
            caption: 'The directory looks up acme and replies "shard 3". Most apps **cache** this answer, which means keeping a copy in memory for a while. Otherwise the directory would sit on the path of every single request.',
            focus: ['app', 'dir'],
            activeEdges: ['a-dir'],
            nodeState: { dir: { tone: 'ok', badge: 'acme → 3' } },
            packets: [{ path: ['dir', 'app'], label: 'shard 3', tone: 'response' }],
            inspect: [{ label: 'Directory table', content: 'tenant   | shard\n---------+------\nacme     | 3\nkaveri   | 1\nnilgiri  | 1\nsahyadri | 2' }],
          },
          {
            title: 'Query shard 3',
            caption: 'Now the app queries the right shard directly.',
            focus: ['app', 'd3'],
            activeEdges: ['a-d3'],
            packets: [{ path: ['app', 'd3'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL sent to shard 3', content: "SELECT id, title\nFROM projects\nWHERE tenant_id = 'acme';" }],
          },
          {
            title: 'Rows come back',
            caption: 'Shard 3 returns acme’s projects.',
            focus: ['app', 'd3'],
            activeEdges: ['a-d3'],
            nodeState: { d3: { tone: 'ok', badge: '12 rows' } },
            packets: [{ path: ['d3', 'app'], label: '12 rows', tone: 'data' }],
          },
          {
            title: 'Moving a tenant: copy the data',
            caption: 'Say acme shrinks and shard 2 has room. You copy acme’s rows from shard 3 to shard 2 while shard 3 keeps serving them. (Simplified: real migrations also copy the writes that arrive during the move.)',
            show: ['d3-d2'],
            focus: ['d3', 'd2'],
            activeEdges: ['d3-d2'],
            nodeState: { d3: { tone: 'busy', badge: 'copying' } },
            packets: [{ path: ['d3', 'd2'], label: 'acme rows', tone: 'data' }],
          },
          {
            title: 'Moving a tenant: flip one entry',
            caption: 'Once shard 2 has a full copy, you change **one row** in the directory. No other tenant moved, and no formula changed.',
            focus: ['dir', 'd2'],
            nodeState: { dir: { tone: 'ok', badge: 'acme → 2' }, d2: { tone: 'ok', badge: 'now has acme' } },
            inspect: [{ label: 'Directory update', content: "UPDATE shard_directory\nSET shard = 2\nWHERE tenant = 'acme';" }],
          },
          {
            title: 'The app asks again',
            caption: 'The app’s cached answer still says shard 3, so it must be thrown away, either when it expires or because the move clears it. The next lookup for acme gets the new answer.',
            focus: ['app', 'dir'],
            activeEdges: ['a-dir'],
            nodeState: { dir: { tone: 'ok', badge: 'acme → 2' } },
            packets: [
              { path: ['app', 'dir'], label: 'where is acme?' },
              { path: ['dir', 'app'], label: 'shard 2', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'acme’s requests now go to shard 2',
            caption: 'The app queries shard 2 and gets the same 12 projects back. acme moved without any other tenant noticing. That flexibility is the main reason to pay for a directory.',
            focus: ['app', 'd2'],
            activeEdges: ['a-d2'],
            nodeState: { d2: { tone: 'ok', badge: '12 rows' }, d3: { badge: 'acme moved out' } },
            packets: [
              { path: ['app', 'd2'], label: 'SELECT …' },
              { path: ['d2', 'app'], label: '12 rows', tone: 'data', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'The three strategies side by side.',
      columns: ['Strategy', 'How a key finds its shard', 'Good at', 'Watch out for'],
      rows: [
        ['Range', 'Look up which range the key falls in', 'Range scans ("ids 1,000–2,000", "orders from March")', 'Hot spots when new keys always fall in the last range'],
        ['Hash', '`hash(key) mod N`', 'Spreading data and writes evenly', 'Range queries must ask every shard; changing N moves most keys'],
        ['Directory', 'Ask a lookup table', 'Flexible placement; moving one tenant at a time', 'The directory is an extra hop and must never be down'],
      ],
    },
    {
      kind: 'text',
      text: '**A formula costs nothing but decides for you. A directory costs a lookup but lets you choose.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Where the routing lives',
      text: 'The routing logic can sit in one of three places. It can be in the **application**, as a library that knows the shard map. It can be in a **proxy** in front of the shards, such as Vitess’s `vtgate` for MySQL or MongoDB’s `mongos`. Or it can be inside the **database** itself. In systems like Cassandra, any node can accept a request and forward it to the nodes that own the key.',
    },
    { kind: 'heading', text: 'Choosing a shard key' },
    {
      kind: 'text',
      text: 'The shard key is the biggest decision in a sharded design, and the hardest to change later. Imagine the exam office splitting rooms by the first letter of each name instead of roll number. The S room overflows while the Q room sits nearly empty. A good shard key has three properties:',
    },
    {
      kind: 'list',
      items: [
        '**High cardinality**: many distinct values. You can never have more useful shards than you have distinct key values. `user_id` has millions; `country` has about two hundred; `is_premium` has two.',
        '**Even distribution**: both the data and the traffic spread roughly evenly across values. If 40% of rows share one value, one shard ends up giant.',
        '**Matches your queries**: most queries should include the shard key, so each one goes to one shard. If your app mostly asks "show this user’s orders", sharding orders by `user_id` keeps each user’s orders together on one shard.',
      ],
    },
    {
      kind: 'think',
      question: 'An online store shards its `orders` table by `order_id` using hashing. Data is perfectly even. What goes wrong with the most common page, "My orders"?',
      answer:
        'One user’s orders have unrelated `order_id`s, so they’re scattered across every shard. Showing "My orders" now means asking **all** shards and merging the results, on every page view. Sharding by `user_id` instead keeps a user’s orders on one shard, so the common query touches a single machine. The shard key should follow the access pattern, not just spread data evenly.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Notion shards by workspace',
      text: 'Notion wrote in 2021 that it had sharded its PostgreSQL data by workspace ID, because users usually work inside one workspace at a time ([source](https://www.notion.com/blog/sharding-postgres-at-notion)). It used 480 small shards spread over 32 database servers. Because 480 divides evenly in many ways, servers can be added or removed while the shards stay evenly spread.',
    },
    { kind: 'heading', text: 'Hot spots' },
    {
      kind: 'text',
      text: 'Even a good shard key can produce a hot spot when **one key** is far more popular than the rest. Say posts are sharded by `author_id`, and a film star with tens of millions of followers posts a photo. Every read and like on that post lands on one shard. No shard function helps, because the problem is a single key.\n\nA common workaround is to split just the hot keys. Add a small suffix, from `celebrity_id:0` to `celebrity_id:9`, so writes spread over ten shards. The cost is that reads must fetch all ten and combine them. You only want that for the few keys that need it, so the application has to know which keys are hot.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Discord stored messages grouped by channel and time window. It wrote in 2023 that heavy reading in one busy channel could make that partition hot, and that a hot partition often slowed down its whole database cluster ([source](https://discord.com/blog/how-discord-stores-trillions-of-messages)).',
    },
    { kind: 'heading', text: 'Queries that cross shards' },
    {
      kind: 'text',
      text: 'Back to exam day. The principal asks for the ten highest marks in the whole college. No single room knows that. Someone has to collect the top ten from every room, then pick the overall top ten from those. A query that doesn’t include the shard key works the same way: it has to visit every shard. This pattern is called **scatter-gather**.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A query without the shard key: scatter-gather',
        width: 800,
        height: 400,
        nodes: [scatterApp, ...scatterShards],
        edges: scatterEdges,
        steps: [
          {
            title: 'A query with no shard key',
            caption: 'An admin page wants "the 10 most recent orders over ₹5,000, from any user". The query doesn’t mention `user_id`, so the app can’t pick a shard.',
            focus: ['app'],
            nodeState: { app: { tone: 'busy', badge: 'no shard key' } },
            inspect: [{ label: 'Query', content: 'SELECT id, user_id, total, created_at\nFROM orders\nWHERE total > 5000\nORDER BY created_at DESC\nLIMIT 10;' }],
          },
          {
            title: 'Scatter: ask every shard',
            caption: 'The app sends the same query to all three shards at the same time.',
            focus: ['app', ...allScatter],
            activeEdges: allScatterEdges,
            packets: allScatter.map((id) => ({ path: ['app', id], label: 'top 10 …' })),
          },
          {
            title: 'Each shard answers for itself',
            caption: 'Each shard returns its own 10 most recent big orders. None of them knows what the others hold. Shard 3 is busy with other work today, so its answer arrives last, and the app can’t finish until it does.',
            focus: ['app', ...allScatter],
            activeEdges: allScatterEdges,
            nodeState: { o1: { badge: '10 rows' }, o2: { badge: '10 rows' }, o3: { tone: 'warn', badge: '10 rows, slowest' }, app: { note: 'waiting for all 3' } },
            packets: [
              { path: ['o1', 'app'], label: '10 rows', tone: 'data' },
              { path: ['o2', 'app'], label: '10 rows', tone: 'data', delay: 0.3 },
              { path: ['o3', 'app'], label: '10 rows', tone: 'data', delay: 1.2 },
            ],
          },
          {
            title: 'Gather: merge and cut',
            caption: 'The app merges 30 rows, sorts them by date and keeps the top 10. The request is only as fast as the **slowest** shard, and every shard did work for it. Fine for a rare admin page. Expensive for a page everyone opens.',
            focus: ['app'],
            nodeState: { app: { tone: 'ok', badge: '30 → 10 rows' } },
            inspect: [{ label: 'Merged result (first rows)', content: 'id     | user_id | total | created_at\n-------+---------+-------+-----------\n981233 | 5521    | 7420  | 10:42:07\n981230 | 17      | 5150  | 10:41:55\n…' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Other things that were easy on one database get harder too.\n\n**Joins** across shards aren’t done by the database any more. Teams either keep related data on the same shard (shard `users`, `orders` and `addresses` all by `user_id`), copy small reference tables to every shard, or join in application code.\n\n**Transactions** that touch two shards lose the simple all-or-nothing guarantee from [Transactions and ACID](lesson:transactions-and-acid), because each shard commits on its own. Getting it back needs a coordination protocol or a different design, covered in [Distributed transactions and sagas](lesson:distributed-transactions-and-sagas).\n\n**Uniqueness and ids** need care as well. On one database, an auto-increment counter hands out 1, 2, 3 and never repeats. Give each shard its own counter, and two shards will both create order 1. So sharded systems use [ids that are unique without coordination](lesson:unique-id-generation). One option is a random **UUID**, a long id such as `3f2b9c1e-7a4d-4c1e-9b0a-5d6e2f8a1c34` that is almost never repeated. Another is to build the shard number into each id.',
    },
    { kind: 'heading', text: 'Resharding is the painful part' },
    {
      kind: 'text',
      text: 'Sooner or later a shard fills up and you need more. Moving data while the system keeps serving traffic is one of the hardest jobs in this whole area. Picture moving students to a new exam room halfway through the paper, without anyone losing an answer sheet. You copy rows to their new home and keep copying the writes that arrive meanwhile. Then you switch traffic over, without losing or duplicating anything.\n\nThe shard function decides how much has to move. With `hash mod N`, changing N moves most keys, as the think block above showed. Two common ways out:',
    },
    {
      kind: 'list',
      items: [
        '**Consistent hashing**, where adding a shard moves only a small fraction of the keys. It’s the next lesson: [Consistent hashing](lesson:consistent-hashing).',
        '**Many fixed logical partitions.** Split the key space into many more partitions than you have machines, and give each machine several partitions. Adding a machine means moving a few whole partitions; a key never changes partition. Redis Cluster works this way. Its [specification](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/) maps every key to one of 16,384 hash slots, using the hash function CRC16: `CRC16(key) mod 16384`. Each slot belongs to one node, so adding a node means moving some slots to it.',
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Each shard is usually replicated too',
      text: 'Sharding and replication solve different problems, so real systems use both. Each shard is typically its own small replicated group, for example one leader and two followers. Sharding spreads the data and the writes. Replication within each shard keeps it available when a machine fails, and adds read capacity.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Shard last, not first',
      text: 'Sharding adds permanent complexity to every query, migration and incident. Before you shard, make sure a bigger machine, better indexes, read replicas and caching (coming up in [Caching fundamentals](lesson:caching-fundamentals)) aren’t enough. Many successful products run on a single well-tuned primary database for a long time. Shard because you must, not because you can.',
    },
  ],
  takeaways: [
    'Replication copies **all** the data to every node. **Sharding** splits the data so each node holds part of it and takes only part of the writes.',
    '**Range** sharding keeps neighbors together, which suits range scans, but can create hot spots. **Hash** sharding spreads load evenly but scatters range queries. A **directory** lets you choose placement, at the cost of an extra lookup.',
    'A good **shard key** has many distinct values, spreads data and traffic evenly, and appears in your most common queries.',
    'Queries without the shard key, cross-shard joins and cross-shard transactions all become harder and slower.',
    'With `hash mod N`, adding a shard moves most keys; consistent hashing or fixed logical partitions make resharding cheaper.',
    'Each shard is normally replicated, and you shard only after simpler options run out.',
  ],
  explainIt:
    'Replication lets more machines serve reads, but every replica still stores all the data and applies every write, so it can’t help when the data or the write rate outgrows one machine. Sharding splits the rows across machines by a shard key, like `user_id`, so each shard holds and writes only its part. The key can be mapped in three ways. Ranges keep neighbors together but can create hot spots. Hashing spreads load but scatters range queries. A directory is flexible but adds a lookup. I’d pick a shard key with high cardinality that matches the main queries, and replicate each shard. Cross-shard queries, joins and resharding all get harder, which is why I’d only shard once simpler options run out.',
  references: [
    {
      title: 'Herding elephants: Lessons learned from sharding Postgres at Notion',
      url: 'https://www.notion.com/blog/sharding-postgres-at-notion',
      source: 'Notion blog',
      note: 'Choosing a shard key, sizing logical shards and migrating live data, told by the team that did it.',
    },
    {
      title: 'Redis cluster specification',
      url: 'https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/',
      source: 'Redis documentation',
      note: 'Hash slots, hash tags that keep related keys together, and how slots move between nodes. Advanced.',
    },
    {
      title: 'How Discord Stores Trillions of Messages',
      url: 'https://discord.com/blog/how-discord-stores-trillions-of-messages',
      source: 'Discord blog',
      note: 'What hot partitions do to a large cluster, and the changes that tamed them.',
    },
  ],
});
