import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const app: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'your code',
  kind: 'server',
  x: 140,
  y: 175,
  w: 140,
  info: 'Runs the application code. Depending on the strategy, it talks to the cache and the database separately, or only to the cache.',
};

const cache: DiagramNode = {
  id: 'cache',
  label: 'Cache',
  sublabel: 'in memory',
  kind: 'cache',
  x: 540,
  y: 80,
  w: 150,
  info: 'A fast in-memory store holding copies of data, such as Redis. In some strategies it’s a passive store. In others, a **cache layer** (often a library) also talks to the database.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'source of truth',
  kind: 'database',
  x: 540,
  y: 270,
  w: 150,
  info: 'The authoritative copy of the data, like the shop’s register. Whatever the strategy, if the cache and the database disagree, the database is right.',
};

const appToCache: DiagramEdge = { id: 'a-c', from: 'app', to: 'cache' };
const appToDb: DiagramEdge = { id: 'a-d', from: 'app', to: 'db' };
const cacheToDb: DiagramEdge = { id: 'c-d', from: 'cache', to: 'db' };

/* Each diagram draws only the lines its strategy uses, so a missing line shows who never talks to whom. */
const appTalksToBoth: DiagramEdge[] = [appToCache, appToDb];
const cacheTalksToDb: DiagramEdge[] = [appToCache, cacheToDb];

const nodes = [app, cache, db];

const LAMP_OLD = '{"id":7,"name":"Lamp","price":1499}';
const LAMP_NEW = '{"id":7,"name":"Lamp","price":1299}';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s the first morning of a Diwali sale. Meera runs an online shop for home goods, and she drops the price of a desk lamp from ₹1,499 to ₹1,299. The database has the new price within milliseconds. The product page still says ₹1,499. A customer messages her: "Your ad says ₹1,299. Your page says ₹1,499. Which is it?" The page keeps showing the old price until the cached copy’s 10-minute TTL runs out.\n\n[Caching Fundamentals](lesson:caching-fundamentals) answered one question: **who loads data into the cache on a read?** Meera has hit the other one: **what happens to the cache when the data changes?** Does the cache get the new value, lose the old one, or find out later?\n\nThe answers to those two questions are called **caching strategies**. There are five common ones, and each strikes a different balance between speed, freshness, simplicity and safety.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The register and the shelf',
      text: 'Picture Arjun’s kirana store. Arjun keeps a register: the official record of every price. Customers never read the register. They read the price tags on the shelf, because the shelf is right in front of them.\n\nSo the register is the database, the source of truth. The shelf tags are the cache: quick to read, but only copies. Each strategy below is a different habit Arjun could have for keeping the tags and the register in step.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Cache-aside', meaning: 'The app reads the cache, and on a miss loads from the database and fills the cache itself. Also called **lazy loading**.' },
        { term: 'Read-through', meaning: 'The app only talks to the cache. On a miss, the **cache layer** loads the data from the database.' },
        { term: 'Write-through', meaning: 'Every write goes to the cache and the database **together**, before the write is confirmed.' },
        { term: 'Write-around', meaning: 'Writes go **only to the database**. The cache picks the data up later, if someone reads it.' },
        { term: 'Write-behind', meaning: 'Writes go to the cache and are confirmed at once; the database is updated **later**, in the background. Also called **write-back**.' },
      ],
    },
    {
      kind: 'text',
      text: 'All five diagrams below use the same three pieces, so you can compare exactly who talks to whom, and in what order. Two pieces are joined by a line only when they talk in that strategy. The running example is Meera’s lamp, product 7. Its price is stored in whole rupees, so ₹1,499 is `1499`.',
    },
    { kind: 'heading', text: 'Cache-aside (lazy loading)' },
    {
      kind: 'text',
      text: 'At Arjun’s store, a customer points at a shelf with no tag. Arjun checks the register, tells her the price, and writes a tag for next time. When a price changes, he corrects the register first, then pulls the old tag off the shelf. He doesn’t write a new tag yet. The next customer who asks gets one.\n\nThat’s cache-aside. The app is in charge, and the cache is a plain key-value store that never talks to the database. Data enters the cache only when someone reads it, which is why it’s also called **lazy loading**. On a write, the app updates the database and then **deletes** the cached copy.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Cache-aside: a miss, a write, then a fresh read',
        width: 800,
        height: 340,
        nodes,
        edges: appTalksToBoth,
        steps: [
          {
            title: 'Read: ask the cache',
            caption: 'A customer opens the lamp’s page. The app asks the cache for `product:7` first.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            packets: [{ path: ['app', 'cache'], label: 'GET product:7' }],
            inspect: [{ label: 'Cache command', content: '> GET product:7' }],
          },
          {
            title: 'Miss',
            caption: 'The key isn’t cached, so the cache returns nothing. In cache-aside, that’s all the cache does. Fetching the data is the app’s job.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'warn', badge: 'MISS' } },
            packets: [{ path: ['cache', 'app'], label: '(nil)', tone: 'data' }],
            inspect: [{ label: 'Cache reply', content: '> GET product:7\n(nil)' }],
          },
          {
            title: 'The app reads the database',
            caption: 'The app queries the database directly.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'busy', badge: 'querying' } },
            packets: [{ path: ['app', 'db'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL query', content: 'SELECT id, name, price\nFROM products\nWHERE id = 7;' }],
          },
          {
            title: 'The row comes back',
            caption: 'The database returns the current row: the lamp costs ₹1,499.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'ok', badge: '1 row' } },
            packets: [{ path: ['db', 'app'], label: '1 row', tone: 'data' }],
            inspect: [{ label: 'Row returned', content: 'id | name | price\n---+------+------\n 7 | Lamp | 1499' }],
          },
          {
            title: 'The app fills the cache',
            caption: 'The app stores the row in the cache with a 10-minute TTL, then replies to the customer. Future reads of product 7 are hits.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: 'stored', note: 'product:7 = 1499' } },
            packets: [{ path: ['app', 'cache'], label: 'SET product:7', tone: 'data' }],
            inspect: [{ label: 'Cache command', content: `> SET product:7 '${LAMP_OLD}' EX 600\nOK` }],
          },
          {
            title: 'Write: update the database',
            caption: 'Later, Meera drops the price. The app writes the change to the database first, because the database is the source of truth.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'ok', badge: '1299' }, cache: { tone: 'warn', note: 'product:7 = 1499 (stale)' } },
            packets: [
              { path: ['app', 'db'], label: 'UPDATE …' },
              { path: ['db', 'app'], label: 'OK', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: 'UPDATE products\nSET price = 1299\nWHERE id = 7;' }],
          },
          {
            title: 'Write: delete the cached copy',
            caption: 'Then it deletes `product:7` from the cache. Why delete instead of writing the new value in? It avoids a **race**: two requests running at the same time, where the result depends on which one finishes first. [The next lesson](lesson:cache-invalidation-and-eviction) shows it step by step.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { db: { badge: '1299' }, cache: { note: 'product:7 removed' } },
            packets: [{ path: ['app', 'cache'], label: 'DEL product:7' }],
            inspect: [{ label: 'Cache command', content: '> DEL product:7\n(integer) 1' }],
          },
          {
            title: 'The next read misses',
            caption: 'A moment later, the next customer opens the lamp’s page. The key is gone, so the cache misses, just like on the very first read.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { db: { badge: '1299' }, cache: { tone: 'warn', badge: 'MISS' } },
            packets: [
              { path: ['app', 'cache'], label: 'GET product:7' },
              { path: ['cache', 'app'], label: '(nil)', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Cache reply', content: '> GET product:7\n(nil)' }],
          },
          {
            title: 'The database has the new price',
            caption: 'The app reads product 7 from the database, and this time the row says ₹1,299.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'ok', badge: '1 row' } },
            packets: [
              { path: ['app', 'db'], label: 'SELECT …' },
              { path: ['db', 'app'], label: '1 row', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Row returned', content: 'id | name | price\n---+------+------\n 7 | Lamp | 1299' }],
          },
          {
            title: 'The cache holds the new price',
            caption: 'The app caches the new row with a fresh 10-minute TTL. The page, the cache and the database all say ₹1,299 a moment after the change, not up to 10 minutes later as in Meera’s story.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: 'stored', note: 'product:7 = 1299' }, db: { tone: 'ok', badge: '1299' } },
            packets: [{ path: ['app', 'cache'], label: 'SET product:7', tone: 'data' }],
            inspect: [{ label: 'Cache command', content: `> SET product:7 '${LAMP_NEW}' EX 600\nOK` }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Cache-aside is the most common default. The cache holds only data someone actually read. If the cache goes down, the app keeps working by reading the database directly, just more slowly.\n\nIt has three costs. The first read of every key is a miss. Every service that uses the data must repeat the same cache logic. And between the database update and the delete, there’s a brief window when readers can still get the old price.\n\n**Update the database, delete the copy, and let the next read refill it.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Facebook’s 2013 paper [Scaling Memcache at Facebook](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala) describes exactly this pattern, which it calls a "demand-filled look-aside cache". On a read miss, the web server loads the data from the database and puts it in memcache. On a write, it updates the database and then sends a **delete** to memcache. The paper gives the reason for deleting rather than updating: deletes are **idempotent**. Idempotent means doing it twice has the same effect as doing it once, so a repeated or retried delete does no harm. Idempotency gets its own lesson later: [Delivery Guarantees and Idempotency](lesson:delivery-guarantees-and-idempotency).',
    },
    { kind: 'heading', text: 'Read-through' },
    {
      kind: 'text',
      text: 'Arjun gets busy, so he hires Imran to look after the shelf. Customers now ask only Imran. If a tag is missing, Imran checks the register himself, writes the tag and answers. Arjun never thinks about tags again.\n\nThat’s read-through. It moves the loading logic out of your app’s code. The app asks only the cache. On a miss, the **cache layer** calls a loader function you configured, which gets the row from the database. The cache layer stores it and returns it. The steps are the same as cache-aside. What changes is **who does them**.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Read-through: the cache layer loads on a miss',
        width: 800,
        height: 340,
        nodes,
        edges: cacheTalksToDb,
        steps: [
          {
            title: 'The app asks only the cache',
            caption: 'The app asks the cache for product 7. Its code has no database query for this read.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            packets: [{ path: ['app', 'cache'], label: 'get(7)' }],
            inspect: [
              {
                label: 'Setup (pseudo-code)',
                content: "const products = new LoadingCache({\n  ttl: '10m',\n  load: (id) => db.query(\n    'SELECT * FROM products WHERE id = $1', [id]),\n});\n\nconst lamp = await products.get(7);",
              },
            ],
          },
          {
            title: 'Miss: the cache layer calls the database',
            caption: 'The key is missing, so the cache layer runs its loader and queries the database itself. The app just waits for its `get` to return.',
            focus: ['cache', 'db'],
            activeEdges: ['c-d'],
            nodeState: { cache: { tone: 'warn', badge: 'MISS' }, app: { note: 'waiting for get(7)' } },
            packets: [{ path: ['cache', 'db'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL query (from the loader)', content: 'SELECT * FROM products WHERE id = 7;' }],
          },
          {
            title: 'The database answers the cache layer',
            caption: 'The row goes back to the cache layer, not to the app.',
            focus: ['cache', 'db'],
            activeEdges: ['c-d'],
            nodeState: { db: { tone: 'ok', badge: '1 row' }, app: { note: 'waiting for get(7)' } },
            packets: [{ path: ['db', 'cache'], label: '1 row', tone: 'data' }],
          },
          {
            title: 'Store and return',
            caption: 'The cache layer stores the value with its TTL and hands it to the app.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: 'stored', note: 'product:7 = 1499' } },
            packets: [{ path: ['cache', 'app'], label: 'lamp', tone: 'data' }],
            inspect: [{ label: 'Cache contents', content: `key        value                     TTL\nproduct:7  {"id":7,...,"price":1499}   600 s` }],
          },
          {
            title: 'Later reads are hits',
            caption: 'The next `get(7)` is answered from memory. The database isn’t involved again until the entry expires.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: 'HIT', note: 'product:7 = 1499' } },
            packets: [
              { path: ['app', 'cache'], label: 'get(7)' },
              { path: ['cache', 'app'], label: 'lamp', tone: 'data', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'Read-through needs a cache layer that supports loaders. Plain Redis and Memcached don’t call your database for you. In practice, read-through usually comes from a caching product or a caching library: ready-made code you add to your app. A useful side effect: when many requests miss the same key at once, a good library loads it only once and makes the others wait for that result. Why that matters is covered under *cache stampede* in [Cache Invalidation and Eviction](lesson:cache-invalidation-and-eviction).',
    },
    { kind: 'heading', text: 'Write-through' },
    {
      kind: 'text',
      text: 'Now a price changes, and Arjun corrects the register and the shelf tag together, before he says "done". By the time he says it, the tag and the register agree.\n\nWrite-through works the same way. Every write updates the cache as part of the write itself, and the write isn’t confirmed until both the cache and the database have the new value. So the cache is fresh the moment the write finishes.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Write-through: cache and database updated together',
        width: 800,
        height: 340,
        nodes,
        edges: cacheTalksToDb,
        steps: [
          {
            title: 'The app writes to the cache layer',
            caption: 'Meera sets the price to ₹1,299. The app sends the write to the cache layer.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { note: 'product:7 = 1499' } },
            packets: [{ path: ['app', 'cache'], label: 'put(7, 1299)' }],
          },
          {
            title: 'The cache layer writes the database',
            caption: 'Before confirming anything, the cache layer writes the change to the database. This happens **synchronously**: the app is still waiting.',
            focus: ['cache', 'db'],
            activeEdges: ['c-d'],
            nodeState: { db: { tone: 'busy', badge: 'writing' }, app: { note: 'waiting…' }, cache: { note: 'product:7 = 1499' } },
            packets: [{ path: ['cache', 'db'], label: 'UPDATE …' }],
            inspect: [{ label: 'SQL', content: 'UPDATE products\nSET price = 1299\nWHERE id = 7;' }],
          },
          {
            title: 'The database commits',
            caption: 'The database confirms the write. If it had failed, the cache layer would report an error and keep the old value. That way the cache never holds data the database rejected.',
            focus: ['cache', 'db'],
            activeEdges: ['c-d'],
            nodeState: { db: { tone: 'ok', badge: 'committed' }, app: { note: 'waiting…' } },
            packets: [{ path: ['db', 'cache'], label: 'OK', tone: 'data' }],
          },
          {
            title: 'The cache stores the new value and confirms',
            caption: 'The cache layer updates its copy, and only then tells the app the write succeeded. The write had to reach both the database and the cache, so it’s slower than writing the database alone.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: 'updated', note: 'product:7 = 1299' } },
            packets: [{ path: ['cache', 'app'], label: 'OK', tone: 'response' }],
            inspect: [{ label: 'Cache contents', content: `key        value\nproduct:7  ${LAMP_NEW}` }],
          },
          {
            title: 'The next read is a fresh hit',
            caption: 'Anyone who opens the lamp’s page now gets ₹1,299 straight from the cache. Once the write was confirmed, the cache was never empty or stale.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: 'HIT', note: 'product:7 = 1299' } },
            packets: [
              { path: ['app', 'cache'], label: 'get(7)' },
              { path: ['cache', 'app'], label: '1299', tone: 'data', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The cost: **every** write fills the cache, including data nobody will read again. Pair write-through with a TTL, so unread entries eventually leave. Also pair it with read-through or cache-aside, so data that was never written through can still be loaded.\n\nSome teams build write-through in app code: write the database, then write the same value to the cache. That works, with a catch. When two requests update the same item at the same moment, their cache writes can land in the wrong order. [Cache Invalidation and Eviction](lesson:cache-invalidation-and-eviction) shows that race step by step.\n\n**Write-through buys fresh reads with slower writes.**',
    },
    { kind: 'heading', text: 'Write-around' },
    {
      kind: 'text',
      text: 'Some things Arjun writes in the register never get a tag at all, such as each day’s sales. Nobody walks in asking for last Tuesday’s bill, so he doesn’t make a tag for it. If someone ever does ask, he looks it up then.\n\nThat’s write-around. Writes go **straight to the database**, and the cache is left alone. Data enters the cache only if someone reads it later. It suits data that’s written often and read rarely, such as orders, logs and audit records (the history of who changed what). Data like this never takes up cache space unless someone actually needs it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Write-around: writes skip the cache',
        width: 800,
        height: 340,
        nodes,
        edges: appTalksToBoth,
        steps: [
          {
            title: 'A new order goes to the database',
            caption: 'Asha, customer 42, buys the lamp at the sale price: order 9001. The app inserts it straight into the database. The cache isn’t touched.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            packets: [{ path: ['app', 'db'], label: 'INSERT …' }],
            inspect: [{ label: 'SQL', content: "INSERT INTO orders (id, customer_id, total)\nVALUES (9001, 42, 1299);" }],
          },
          {
            title: 'The database confirms',
            caption: 'The write is confirmed as soon as the database commits. Write latency is just the database write.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'ok', badge: 'committed' }, cache: { note: 'order:9001 not cached' } },
            packets: [{ path: ['db', 'app'], label: 'OK', tone: 'data' }],
          },
          {
            title: 'Most writes are never read back',
            caption: 'Thousands more sale orders arrive. Most will never be opened again, and none of them use any cache memory. The cache stays full of data people actually read.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { badge: '+3,000 rows' }, cache: { note: 'unchanged' } },
            packets: [
              { path: ['app', 'db'], label: 'INSERT …' },
              { path: ['app', 'db'], label: 'INSERT …', delay: 0.6 },
              { path: ['app', 'db'], label: 'INSERT …', delay: 1.2 },
            ],
          },
          {
            title: 'Days later, someone reads order 9001',
            caption: 'Asha opens her receipt. The app checks the cache first and misses, because the write went around it.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'warn', badge: 'MISS' } },
            packets: [
              { path: ['app', 'cache'], label: 'GET order:9001' },
              { path: ['cache', 'app'], label: '(nil)', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Read the order from the database',
            caption: 'On the miss, the app reads order 9001 from the database, cache-aside style, and gets the row back.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'ok', badge: '1 row' } },
            packets: [
              { path: ['app', 'db'], label: 'SELECT …' },
              { path: ['db', 'app'], label: '1 row', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: 'SELECT id, customer_id, total\nFROM orders\nWHERE id = 9001;' }],
          },
          {
            title: 'Store it for the next read',
            caption: 'The app stores the order in the cache, so if Asha opens the receipt again, it’s a hit. Write-around is usually paired with cache-aside reads like this.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: 'stored', note: 'order:9001 cached' } },
            packets: [{ path: ['app', 'cache'], label: 'SET order:9001', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'If a write **updates** something that may already be cached, write-around alone leaves the old copy in place until its TTL expires. That’s exactly what happened to Meera’s lamp. It’s also why cache-aside deletes the key on every update: its write path is write-around plus a delete.',
    },
    { kind: 'heading', text: 'Write-behind (write-back)' },
    {
      kind: 'text',
      text: 'Arjun also sells tea, dozens of cups an hour. Writing every cup in the register would slow him down, so he makes a tally mark on a slate by the counter, and copies the total into the register at closing time. It’s fast and easy. But if someone wipes the slate before closing, those sales vanish from the record.\n\nThat’s write-behind. A write is confirmed as soon as the **cache** has it, and the database is updated later, in the background, often in batches. Writes become very fast, and many updates to the same key can be combined into a single database write. The price: for a while, the only copy of the latest data lives in the cache.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Write-behind: a view counter',
        width: 800,
        height: 340,
        nodes,
        edges: cacheTalksToDb,
        steps: [
          {
            title: 'A view is counted in the cache',
            caption: 'Someone reads post 7 on the shop’s blog. The app sends `INCR`, a Redis command that adds 1 to a stored number in a single step. The new count comes back in about a millisecond or less. The database isn’t involved.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: '1,041', note: 'views:post:7' }, db: { note: 'views = 1,040' } },
            packets: [
              { path: ['app', 'cache'], label: 'INCR views:post:7' },
              { path: ['cache', 'app'], label: '1041', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Cache command', content: '> INCR views:post:7\n(integer) 1041' }],
          },
          {
            title: 'More views pile up',
            caption: 'Seventeen more views arrive in the next few seconds, each one a fast in-memory increment. The database is now **behind**: it still says 1,040.',
            focus: ['app', 'cache', 'db'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: '1,058', note: 'views:post:7' }, db: { tone: 'warn', badge: 'behind', note: 'views = 1,040' } },
            packets: [
              { path: ['app', 'cache'], label: 'INCR' },
              { path: ['app', 'cache'], label: 'INCR', delay: 0.5 },
              { path: ['app', 'cache'], label: 'INCR', delay: 1 },
            ],
          },
          {
            title: 'A background flush writes the database',
            caption: 'A **background job** is code that runs on a timer, separate from user requests. Every few seconds, one reads the latest count and writes it to the database. Eighteen increments became **one** database write.',
            focus: ['cache', 'db'],
            activeEdges: ['c-d'],
            nodeState: { cache: { badge: '1,058' }, db: { tone: 'busy', badge: 'writing' } },
            packets: [{ path: ['cache', 'db'], label: 'flush 1,058', tone: 'data' }],
            inspect: [{ label: 'SQL (from the flush job)', content: 'UPDATE posts\nSET views = 1058\nWHERE id = 7;' }],
          },
          {
            title: 'Cache and database agree again',
            caption: 'After the flush, both copies say 1,058. Between flushes, they drift apart again.',
            focus: ['cache', 'db'],
            nodeState: { cache: { tone: 'ok', badge: '1,058' }, db: { tone: 'ok', badge: '1,058' } },
          },
          {
            title: 'More views, not yet flushed',
            caption: 'Twelve more views arrive. The cache says 1,070; the database still says 1,058.',
            focus: ['app', 'cache', 'db'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: '1,070' }, db: { tone: 'warn', badge: '1,058' } },
            packets: [
              { path: ['app', 'cache'], label: 'INCR' },
              { path: ['app', 'cache'], label: 'INCR', delay: 0.5 },
            ],
          },
          {
            title: 'The cache node crashes before the next flush',
            caption: 'The cache server fails. The twelve views that existed only in memory are **gone**, and the database still says 1,058. For a view counter, that’s acceptable. For an order or a payment, it would be a serious bug.',
            focus: ['cache', 'db'],
            nodeState: { cache: { tone: 'error', badge: 'crashed', note: '12 updates lost' }, db: { badge: '1,058' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Write-behind is usually built from a background worker, or from a cache product that supports it. Two things shrink the window for data loss, though they add complexity. You can [replicate](lesson:database-replication) the cache to a second server. You can also **persist** its writes to disk. For example, Redis can log every write to an *append-only file* on disk. By default, it flushes that file to disk once per second. Its documentation says that with this setting you may lose about one second of writes in a disaster such as a power cut.\n\nUse write-behind only where losing the last few seconds of updates is acceptable, or where you’ve made the cache durable enough to trust.\n\n**Write-behind is the slate by the counter: fast, until someone wipes it.**',
    },
    { kind: 'heading', text: 'Comparing the strategies' },
    {
      kind: 'table',
      caption: 'Read strategies decide who fills the cache on a miss. Write strategies decide what happens to the cache when data changes. Most systems combine one of each.',
      columns: ['Strategy', 'Who fills the cache', 'Write latency', 'Staleness', 'Main cost'],
      rows: [
        ['Cache-aside', 'The app, on a read miss', 'Database write plus a delete', 'Brief window after a write; longer if a delete fails (TTL limits it)', 'Every first read is a miss; cache logic repeated in each service'],
        ['Read-through', 'The cache layer, on a read miss', 'Not a write strategy', 'Same as cache-aside', 'Needs a cache library or product with loaders'],
        ['Write-through', 'Every write', 'Slower: cache and database, synchronously', 'Lowest: cache updated by each write', 'Cache fills with data that may never be read'],
        ['Write-around', 'Later reads only', 'Fast: database only', 'Old copies linger unless deleted on update', 'Data read right after writing always misses'],
        ['Write-behind', 'Every write', 'Fastest: cache only', 'The **database** lags behind the cache', 'Risk of losing writes if the cache fails before a flush; most complex'],
      ],
    },
    { kind: 'heading', text: 'Which one should you pick?' },
    {
      kind: 'list',
      items: [
        '**Most read-heavy data** (user profiles, product pages, settings): cache-aside with a TTL, deleting the key on every update. It’s simple, it fails safely, and it’s the usual default.',
        '**Data read right after it’s written** (a user saves settings and the next page shows them): write-through, so the first read is a fresh hit.',
        '**Write-heavy data that’s rarely read back** (orders, logs, events, bulk imports): write-around, so it doesn’t push useful entries out of the cache.',
        '**Very frequent updates where losing a few seconds is acceptable** (view counts, likes, "last seen" times): write-behind, which turns thousands of writes into a few.',
        '**You want simple app code** and have a caching library that supports loaders: read-through, often combined with write-through.',
      ],
    },
    {
      kind: 'think',
      question: 'Why is write-behind a poor choice for recording payments, even though it makes writes much faster?',
      answer:
        'Because the write is confirmed to the user **before** it reaches the database. If the cache node fails before the next flush, the payment is lost, yet the customer was told it succeeded. Payments need a durable, committed record before you say "done". So the database write, inside a transaction, must be on the critical path: the steps that must finish before the user hears "done". No amount of speed is worth a confirmed payment that never existed.',
    },
    {
      kind: 'think',
      question: 'A team uses cache-aside. Their cache cluster, the group of servers that runs the cache, goes down for ten minutes. What happens to the app, and what should they watch out for?',
      answer:
        'Every read becomes a miss, so the app keeps working by reading the database directly. That’s cache-aside’s big advantage: the cache is optional for correctness. The danger is **load**. A database that normally sees only the miss traffic, say 10% of reads, suddenly sees all of it. It may slow down or fall over.\n\nTeams protect against this in three ways. They size the database to survive some cache failure. They limit how many requests reach it at once. And they **warm** the cache when it comes back: they load the most popular keys into it before it takes full traffic, so it doesn’t start out empty.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Whatever the strategy, keep a **TTL** on cached entries. If an invalidation is ever missed, through a bug, a crash or a failed network call, the TTL makes sure the bad copy eventually disappears.',
    },
  ],
  takeaways: [
    '**Cache-aside**: the app reads the cache, loads from the database on a miss, and deletes the key on writes. The common default.',
    '**Read-through**: the same flow, but the cache layer loads on a miss, keeping app code simple.',
    '**Write-through** updates cache and database together: fresh reads, slower writes, and a cache full of data that may never be read.',
    '**Write-around** writes only the database: good for write-heavy data that’s rarely read back.',
    '**Write-behind** confirms writes from the cache and flushes later: the fastest writes, but data can be lost if the cache fails.',
  ],
  explainIt:
    'A caching strategy answers two questions: who fills the cache on a read, and what happens to it on a write. The usual default is cache-aside. The app checks the cache and loads from the database on a miss. On writes it updates the database and deletes the key, with a TTL as a safety net. Read-through moves the loading into a cache layer. Write-through updates cache and database together, so reads right after a write are fresh. Write-around skips the cache for write-heavy, rarely read data. Write-behind confirms writes from the cache and flushes them later: it’s fast but can lose data, so I’d only use it for things like counters.',
  references: [
    {
      title: 'Cache-Aside Pattern',
      url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside',
      source: 'Microsoft Azure Architecture Center',
      note: 'A clear write-up of cache-aside (its examples use Azure Managed Redis), including why you update the data store before removing the cached item. Beginner friendly.',
    },
    {
      title: 'Scaling Memcache at Facebook',
      url: 'https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala',
      source: 'USENIX NSDI 2013 (Facebook)',
      note: 'Section 2 explains look-aside caching with delete-on-write as used at very large scale. Intermediate.',
    },
    {
      title: 'Redis persistence',
      url: 'https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/',
      source: 'Redis documentation',
      note: 'How snapshots and the append-only file trade speed for durability: useful before trusting a cache with write-behind. Intermediate.',
    },
  ],
});
