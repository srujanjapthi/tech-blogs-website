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
  info: 'Your application. In this design the app itself holds the **shard map** and decides which shard to query. A separate router or proxy can do the same job.',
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
    info: 'Holds users from 2,000,001 upwards. Because ids are handed out in increasing order, every new user lands here.',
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
  info: 'The app hashes the shard key and takes the result modulo the number of shards. No map to store: the formula is the map.',
};

const hashShards: DiagramNode[] = [0, 1, 2, 3].map((i) => ({
  id: `h${i}`,
  label: `Shard ${i}`,
  sublabel: `hash mod 4 = ${i}`,
  kind: 'database' as const,
  x: 620,
  y: 60 + i * 100,
  w: 170,
  info: `Holds every user whose hashed id, modulo 4, equals ${i}. Shards are numbered from 0 because that is what the modulo operation returns.`,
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
  info: 'The app does not compute the shard. It asks the directory, and usually keeps a copy of the answer in memory for a while.',
};

const directory: DiagramNode = {
  id: 'dir',
  label: 'Directory',
  sublabel: 'tenant → shard',
  kind: 'service',
  x: 380,
  y: 70,
  w: 150,
  info: 'A small, heavily read lookup table that maps each key (here, each customer company) to the shard that holds its data. It must be highly available: if it is down, nobody can find their data.',
};

const dirShards: DiagramNode[] = [
  { id: 'd1', label: 'Shard 1', sublabel: 'many small tenants', kind: 'database', x: 650, y: 140, w: 170, info: 'Holds lots of small customers side by side.' },
  { id: 'd2', label: 'Shard 2', sublabel: 'medium tenants', kind: 'database', x: 650, y: 240, w: 170, info: 'Holds a few medium-sized customers. It has spare room.' },
  { id: 'd3', label: 'Shard 3', sublabel: 'acme only', kind: 'database', x: 650, y: 340, w: 170, info: 'A very large customer can be given a shard of its own. The directory makes this possible because placement is a choice, not a formula.' },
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
      text: 'In [Database replication](lesson:database-replication) you added copies of your database so more machines could answer reads. That helps until one of two things happens. The data no longer fits comfortably on one machine, or there are more **writes** than one machine can handle. Replication cannot fix either: every replica holds **all** of the data, and every write still has to be applied on every replica.\n\nThe fix is to split the data itself, so each machine holds only part of it and handles only the writes for that part. This is called **sharding**, also known as **partitioning**.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'An encyclopedia too big for one book is printed as volumes: A–C, D–F, and so on. Each volume holds only some of the entries, and the letter on the spine tells you which volume to open. Sharding does the same with rows, and the "letter on the spine" is the shard key.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Shard (partition)', meaning: 'One piece of the data, stored on its own database server. Different products use different words: MongoDB and Elasticsearch say shard, Cassandra and DynamoDB say partition.' },
        { term: 'Shard key (partition key)', meaning: 'The column used to decide which shard a row lives on, for example `user_id`.' },
        { term: 'Horizontal partitioning', meaning: 'Splitting a table by **rows**: every shard has the same columns but different rows. This is what "sharding" usually means.' },
        { term: 'Vertical partitioning', meaning: 'Splitting by **columns or features**: different tables, or different groups of columns, go to different databases.' },
        { term: 'Hot spot', meaning: 'A shard that receives far more traffic than the others, so it becomes the bottleneck.' },
        { term: 'Resharding (rebalancing)', meaning: 'Moving data between shards, for example when you add a new shard.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'Some databases also use "partitioning" for splitting one table into pieces on the **same** server, mainly to make maintenance and some queries cheaper. In this lesson we mean splitting data across **different** machines.',
    },
    { kind: 'heading', text: 'Two ways to split: vertical and horizontal' },
    {
      kind: 'text',
      text: '**Vertical partitioning** splits by what the data *is*. You might move the `orders` and `payments` tables to one database and `users` and `profiles` to another, or move a large, rarely read column (like a long `bio`) into its own table. It is simple and often a good first step, but each piece must still fit on one machine, and one busy table is still one bottleneck.\n\n**Horizontal partitioning** splits by *which rows*. The `users` table exists on every shard with the same columns, but users 1 to 1,000,000 live on shard 1, the next million on shard 2, and so on. Because you can keep adding shards, this is the approach that scales without a fixed limit, and it is what the rest of this lesson is about.',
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
      text: 'The simplest rule: give each shard a continuous **range** of shard key values. To find a row, look up which range its key falls into. In these diagrams the app server holds the routing logic; we look at other places to put it later.',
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
            caption: 'The users table is split by `user_id` into three ranges. Each shard is a normal database with the same schema; it simply holds fewer rows. The **shard map** records which range lives where.',
            focus: ['app', 's1', 's2', 's3'],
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
            caption: '1,500,042 falls between 1,000,001 and 2,000,000, so the row is on **shard 2**. This is a cheap in-memory lookup, no network call.',
            focus: ['app', 's2'],
            nodeState: { app: { tone: 'busy', badge: '→ shard 2' } },
            inspect: [{ label: 'Routing decision', content: '1,000,001 ≤ 1,500,042 ≤ 2,000,000\n→ shard 2' }],
          },
          {
            title: 'Query only shard 2',
            caption: 'The app sends the query to shard 2 alone. Shards 1 and 3 never see this request, which is exactly why sharding spreads the load.',
            focus: ['app', 's2'],
            activeEdges: ['a-s2'],
            packets: [{ path: ['app', 's2'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL sent to shard 2', content: 'SELECT id, name, plan\nFROM users\nWHERE id = 1500042;' }],
          },
          {
            title: 'Shard 2 returns the row',
            caption: 'Shard 2 finds the row with its own index and replies. From the database’s point of view this was an ordinary query.',
            focus: ['app', 's2'],
            activeEdges: ['a-s2'],
            nodeState: { s2: { tone: 'ok', badge: '1 row' } },
            packets: [{ path: ['s2', 'app'], label: '1 row', tone: 'data' }],
            inspect: [{ label: 'Row returned', content: 'id      | name  | plan\n--------+-------+-----\n1500042 | Priya | free' }],
          },
          {
            title: 'Range queries stay on one shard',
            caption: 'A strength of ranges: neighboring keys live together. "Users 1,000,001 to 1,000,500" is answered by shard 2 alone, as one efficient scan.',
            focus: ['app', 's2'],
            activeEdges: ['a-s2'],
            packets: [{ path: ['app', 's2'], label: 'id BETWEEN …' }],
            inspect: [{ label: 'SQL sent to shard 2', content: 'SELECT id, name\nFROM users\nWHERE id BETWEEN 1000001 AND 1000500;' }],
          },
          {
            title: 'The weakness: every new user hits shard 3',
            caption: 'New users get the next id, and the next id is always in the last range. So **all** sign-up writes go to shard 3 while shards 1 and 2 get none. Shard 3 is a **hot spot**. The same happens when you shard by timestamp: "now" is always in the newest range.',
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
      text: 'To spread keys evenly, run the shard key through a **hash function** first. A hash function turns any input into a number that looks random but is always the same for the same input. Then take that number modulo the number of shards (`hash mod N`, the remainder after dividing by N) to pick one.',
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
            caption: 'The app needs user 42. It hashes the id. The exact number does not matter; what matters is that `hash(42)` is the same every time, on every server.',
            focus: ['app'],
            nodeState: { app: { tone: 'busy', badge: 'hashing' } },
            inspect: [{ label: 'Hash (illustrative value)', content: 'hash(42) = 2,953,115,094' }],
          },
          {
            title: 'Take the remainder',
            caption: 'There are 4 shards, so the app divides by 4 and keeps the remainder. The remainder is always 0, 1, 2 or 3: a shard number.',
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
            caption: 'Shard 2 answers. A single-key lookup costs the same as with range sharding: one shard, one query.',
            focus: ['app', 'h2'],
            activeEdges: ['a-h2'],
            nodeState: { h2: { tone: 'ok', badge: '1 row' } },
            packets: [{ path: ['h2', 'app'], label: '1 row', tone: 'data' }],
          },
          {
            title: 'New users spread out evenly',
            caption: 'Consecutive ids produce unrelated hashes, so sign-ups land on all four shards in roughly equal numbers. The hot spot from range sharding is gone.',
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
            caption: 'Because neighbors scatter, "users 1,000 to 2,000" could be on any shard. The app has to send the query to **all four** and combine the answers. Hashing trades range queries for even spread.',
            focus: ['app', ...allHashShards],
            activeEdges: allHashEdges,
            packets: allHashShards.map((id) => ({ path: ['app', id], label: 'id BETWEEN …' })),
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'With 4 shards and `hash(id) mod 4`, what happens to existing rows when you add a fifth shard and switch to `mod 5`?',
      answer:
        'Most rows now compute a different shard number. For a key to stay put, `hash mod 4` and `hash mod 5` must give the same answer, which is true for only about 1 key in 5. So roughly **80%** of all rows would have to be copied to a new shard. In general, going from N to N+1 shards moves about N/(N+1) of the keys. The next lesson, [Consistent hashing](lesson:consistent-hashing), is the standard fix.',
    },
    { kind: 'heading', text: 'Directory-based sharding' },
    {
      kind: 'text',
      text: 'Instead of a formula, keep an explicit **lookup table** (a directory) that records which shard holds each key or group of keys. This is common in multi-tenant software, where each customer company (a **tenant**) is placed on a shard as a unit.',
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
            title: 'Ask the directory',
            caption: 'A user from the company "acme" loads their projects. The app does not know where acme’s data lives, so it asks the directory.',
            focus: ['app', 'dir'],
            activeEdges: ['a-dir'],
            packets: [{ path: ['app', 'dir'], label: 'where is acme?' }],
          },
          {
            title: 'The directory answers',
            caption: 'The directory looks up acme and replies "shard 3". Most apps **cache** this answer, which means keeping a copy in memory for a while. Otherwise the directory would be on the path of every single request.',
            focus: ['app', 'dir'],
            activeEdges: ['a-dir'],
            nodeState: { dir: { tone: 'ok', badge: 'acme → 3' } },
            packets: [{ path: ['dir', 'app'], label: 'shard 3', tone: 'response' }],
            inspect: [{ label: 'Directory table', content: 'tenant   | shard\n---------+------\nacme     | 3\nglobex   | 1\ninitech  | 1\numbrella | 2' }],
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
            caption: 'Suppose acme shrinks and shard 2 has room. You copy acme’s rows from shard 3 to shard 2 while shard 3 keeps serving them. (Simplified: real migrations also copy the writes that arrive during the move.)',
            show: ['d3-d2'],
            focus: ['d3', 'd2'],
            activeEdges: ['d3-d2'],
            nodeState: { d3: { tone: 'busy', badge: 'copying' } },
            packets: [{ path: ['d3', 'd2'], label: 'acme rows', tone: 'data' }],
          },
          {
            title: 'Moving a tenant: flip one entry',
            caption: 'Once shard 2 has a complete copy, you change **one row** in the directory. New requests for acme go to shard 2. No other tenant moved, and no formula changed. This flexibility is the main reason to pay for a directory.',
            focus: ['dir', 'd2'],
            nodeState: { dir: { tone: 'ok', badge: 'acme → 2' }, d2: { tone: 'ok', badge: 'now has acme' } },
            inspect: [{ label: 'Directory update', content: "UPDATE shard_directory\nSET shard = 2\nWHERE tenant = 'acme';" }],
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
      kind: 'callout',
      tone: 'real-world',
      title: 'Where the routing lives',
      text: 'The routing logic can sit in one of three places. It can be in the **application**, as a library that knows the shard map. It can be in a **proxy** in front of the shards, such as Vitess’s `vtgate` for MySQL or MongoDB’s `mongos`. Or it can be inside the **database** itself. In systems like Cassandra, any node can accept a request and forward it to the nodes that own the key.',
    },
    { kind: 'heading', text: 'Choosing a shard key' },
    {
      kind: 'text',
      text: 'The shard key is the most important decision in a sharded design, and the hardest to change later. A good one has three properties:',
    },
    {
      kind: 'list',
      items: [
        '**High cardinality**: many distinct values. You can never have more useful shards than you have distinct key values. `user_id` has millions; `country` has about two hundred; `is_premium` has two.',
        '**Even distribution**: both the data and the traffic spread roughly evenly across values. A key where 40% of rows share one value creates a giant shard.',
        '**Matches your queries**: most queries should include the shard key, so they can go to one shard. If your app mostly asks "show this user’s orders", sharding orders by `user_id` keeps each user’s orders together on one shard.',
      ],
    },
    {
      kind: 'think',
      question: 'An online store shards its `orders` table by `order_id` using hashing. Data is perfectly even. What goes wrong with the most common page, "My orders"?',
      answer:
        'One user’s orders have unrelated `order_id`s, so they are scattered across every shard. Showing "My orders" now means asking **all** shards and merging the results, for every page view. Sharding by `user_id` instead keeps a user’s orders on one shard, so the common query touches a single machine. The shard key should follow the access pattern, not just spread data evenly.',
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
      text: 'Even a good shard key can produce a hot spot when **one key** is far more popular than the rest. If posts are sharded by `author_id`, a celebrity with tens of millions of followers puts all the reads and likes for their posts on one shard. No choice of shard function helps, because the problem is a single key.\n\nA common workaround is to split just the hot keys. Add a small suffix (for example `celebrity_id:0` to `celebrity_id:9`) so writes spread over ten shards. The cost is that reads must fetch all ten and combine them. You only want to do this for the few keys that need it, so the application has to know which keys are hot.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Discord stored messages grouped by channel and time window. It wrote in 2023 that heavy reading in one busy channel could make that partition hot, and that a hot partition often slowed down its whole database cluster ([source](https://discord.com/blog/how-discord-stores-trillions-of-messages)).',
    },
    { kind: 'heading', text: 'Queries that cross shards' },
    {
      kind: 'text',
      text: 'Anything that does not include the shard key has to visit every shard. This pattern is called **scatter-gather**.',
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
            caption: 'An admin page wants "the 10 most recent orders over $500, from any user". The query does not mention `user_id`, so the app cannot pick a shard.',
            focus: ['app'],
            nodeState: { app: { tone: 'busy', badge: 'no shard key' } },
            inspect: [{ label: 'Query', content: 'SELECT id, user_id, total, created_at\nFROM orders\nWHERE total > 500\nORDER BY created_at DESC\nLIMIT 10;' }],
          },
          {
            title: 'Scatter: ask every shard',
            caption: 'The app sends the same query to all three shards in parallel.',
            focus: ['app', ...allScatter],
            activeEdges: allScatterEdges,
            packets: allScatter.map((id) => ({ path: ['app', id], label: 'top 10 …' })),
          },
          {
            title: 'Each shard answers for itself',
            caption: 'Each shard returns its own 10 most recent big orders. None of them knows what the others hold.',
            focus: ['app', ...allScatter],
            activeEdges: allScatterEdges,
            nodeState: { o1: { badge: '10 rows' }, o2: { badge: '10 rows' }, o3: { badge: '10 rows' } },
            packets: allScatter.map((id) => ({ path: [id, 'app'], label: '10 rows', tone: 'data' as const })),
          },
          {
            title: 'Gather: merge and cut',
            caption: 'The app merges 30 rows, sorts them by date, and keeps the top 10. The request is only as fast as the **slowest** shard, and every shard did work for it. Fine for a rare admin page; expensive for a hot path.',
            focus: ['app'],
            nodeState: { app: { tone: 'ok', badge: '30 → 10 rows' } },
            inspect: [{ label: 'Merged result (first rows)', content: 'id     | user_id | total | created_at\n-------+---------+-------+-----------\n981233 | 5521    | 742   | 10:42:07\n981230 | 17      | 515   | 10:41:55\n…' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Other things that were easy on one database also get harder:\n\n**Joins** across shards are not done by the database any more. Teams either keep related data on the same shard (shard `users`, `orders` and `addresses` all by `user_id`), copy small reference tables to every shard, or join in application code.\n\n**Transactions** that touch two shards lose the simple all-or-nothing guarantee from [Transactions and ACID](lesson:transactions-and-acid), because each shard commits on its own. Getting it back needs a coordination protocol or a different design, covered in [Distributed transactions and sagas](lesson:distributed-transactions-and-sagas).\n\n**Uniqueness and ids** need care too. On one database, an auto-increment counter hands out 1, 2, 3 and never repeats. With a separate counter on each shard, two shards would both create order 1. So sharded systems use [ids that are unique without coordination](lesson:unique-id-generation). One option is a random **UUID**, a long id such as `3f2b9c1e-7a4d-4c1e-9b0a-5d6e2f8a1c34` that is almost never repeated. Another is to build the shard number into each id.',
    },
    { kind: 'heading', text: 'Resharding is the painful part' },
    {
      kind: 'text',
      text: 'Sooner or later a shard fills up and you need more. Moving data while the system keeps serving traffic is one of the hardest operations in this whole area. You copy rows to their new home and keep copying the writes that arrive in the meantime. Then you switch traffic over, all without losing or duplicating anything.\n\nThe shard function decides how much has to move. With `hash mod N`, changing N moves most keys, as the think block above showed. Two common ways out:',
    },
    {
      kind: 'list',
      items: [
        '**Consistent hashing**, where adding a shard moves only a small fraction of the keys. It is the next lesson: [Consistent hashing](lesson:consistent-hashing).',
        '**Many fixed logical partitions.** Split the key space into many more partitions than you have machines, and assign several partitions to each machine. Adding a machine means moving a few whole partitions; a key never changes partition. Redis Cluster works this way. Its [specification](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/) maps every key to one of 16,384 hash slots, using the hash function CRC16: `CRC16(key) mod 16384`. Each slot belongs to one node, so adding a node means moving some slots to it.',
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Each shard is usually replicated too',
      text: 'Sharding and replication solve different problems, so real systems use both. Each shard is typically its own small replicated group, for example one leader and two followers. Sharding spreads the data and the writes; replication within each shard keeps it available when a machine fails and adds read capacity.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Shard last, not first',
      text: 'Sharding adds permanent complexity to every query, migration and incident. Before you shard, make sure a bigger machine, better indexes, read replicas and caching (coming up in [Caching fundamentals](lesson:caching-fundamentals)) are not enough. Many successful products run on a single well-tuned primary database for a long time.',
    },
  ],
  takeaways: [
    'Replication copies **all** the data to every node; **sharding** splits the data so each node holds part of it and takes only part of the writes.',
    '**Range** sharding keeps neighbors together, which suits range scans, but can create hot spots. **Hash** sharding spreads load evenly but scatters range queries. A **directory** gives flexible placement at the cost of an extra lookup.',
    'A good **shard key** has many distinct values, spreads data and traffic evenly, and appears in your most common queries.',
    'Queries without the shard key, cross-shard joins and cross-shard transactions all become harder and slower.',
    'With `hash mod N`, adding a shard moves most keys; consistent hashing or fixed logical partitions make resharding cheaper.',
    'Each shard is normally replicated, and sharding should come after simpler options are exhausted.',
  ],
  explainIt:
    'Replication lets more machines serve reads, but every replica still stores all the data and applies every write, so it cannot help when the data or the write rate outgrows one machine. Sharding splits the rows across machines by a shard key, like `user_id`, so each shard holds and writes only its part. The key can be mapped in three ways. Ranges keep neighbors together but can create hot spots. Hashing spreads load but scatters range queries. A directory is flexible but adds a lookup. I would pick a shard key with high cardinality that matches the main queries, and replicate each shard. Cross-shard queries, joins and resharding all get harder, which is why I would only shard once simpler options run out.',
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
