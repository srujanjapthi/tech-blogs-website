import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

/* ---------- Race diagrams: two servers renaming the same group ---------- */

const serverA: DiagramNode = {
  id: 'srvA',
  label: 'Server A',
  sublabel: 'app server',
  kind: 'server',
  x: 120,
  y: 90,
  info: 'One of several app servers. It handles Asha’s request to rename group 42 to "Goa".',
};

const serverB: DiagramNode = {
  id: 'srvB',
  label: 'Server B',
  sublabel: 'app server',
  kind: 'server',
  x: 120,
  y: 260,
  info: 'Another app server. It handles Ravi’s request to rename the same group to "Ooty", a moment later.',
};

const raceCache: DiagramNode = {
  id: 'cache',
  label: 'Cache',
  sublabel: 'shared, Redis',
  kind: 'cache',
  x: 580,
  y: 90,
  w: 140,
  info: 'The shared cache both servers read and write. It holds a copy of group 42.',
};

const raceDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'source of truth',
  kind: 'database',
  x: 580,
  y: 260,
  w: 148,
  info: 'The authoritative copy. Whatever it says last is the real name of group 42.',
};

const raceEdges: DiagramEdge[] = [
  { id: 'a-c', from: 'srvA', to: 'cache' },
  { id: 'a-d', from: 'srvA', to: 'db' },
  { id: 'b-c', from: 'srvB', to: 'cache' },
  { id: 'b-d', from: 'srvB', to: 'db' },
];

/* ---------- Stampede diagrams: many servers, one hot key ---------- */

const app1: DiagramNode = { id: 'app1', label: 'App server 1', kind: 'server', x: 110, y: 70, w: 140, info: 'One of many app servers, each handling hundreds of requests per second for the home feed.' };
const app2: DiagramNode = { id: 'app2', label: 'App server 2', kind: 'server', x: 110, y: 180, w: 140, info: 'Another app server getting the same kind of traffic.' };
const app3: DiagramNode = { id: 'app3', label: 'App server 3', kind: 'server', x: 110, y: 290, w: 140, info: 'And another. A real system may have dozens.' };

const hotCache: DiagramNode = {
  id: 'cache',
  label: 'Cache',
  sublabel: 'home:feed',
  kind: 'cache',
  x: 560,
  y: 90,
  w: 150,
  info: 'Holds `home:feed`, an expensive result that every visitor needs. It’s one of the hottest keys in the system.',
};

const hotDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'slow feed query',
  kind: 'database',
  x: 560,
  y: 270,
  w: 150,
  info: 'Building the feed takes an expensive query. The database can run a handful at a time, not thousands.',
};

const hotEdges: DiagramEdge[] = [
  { id: '1-c', from: 'app1', to: 'cache' },
  { id: '2-c', from: 'app2', to: 'cache' },
  { id: '3-c', from: 'app3', to: 'cache' },
  { id: '1-d', from: 'app1', to: 'db' },
  { id: '2-d', from: 'app2', to: 'db' },
  { id: '3-d', from: 'app3', to: 'db' },
];

const hotNodes = [app1, app2, app3, hotCache, hotDb];

/* ---------- Penetration diagram ---------- */

const scraper: DiagramNode = {
  id: 'client',
  label: 'Client',
  sublabel: 'scraper or bug',
  kind: 'internet',
  w: 144,
  x: 100,
  y: 170,
  info: 'Anything that keeps asking for IDs that don’t exist: a buggy client retrying, a scraper walking through numbers, or an attacker.',
};

const penApp: DiagramNode = { id: 'app', label: 'App server', kind: 'server', x: 340, y: 170, w: 140, info: 'Runs cache-aside reads: cache first, database on a miss.' };
const penCache: DiagramNode = { id: 'cache', label: 'Cache', kind: 'cache', x: 620, y: 80, w: 140, info: 'The shared cache. Normally it only stores things that exist.' };
const penDb: DiagramNode = { id: 'db', label: 'Database', kind: 'database', x: 620, y: 260, w: 140, info: 'Every miss lands here. A lookup that finds nothing still costs a query.' };

const penEdges: DiagramEdge[] = [
  { id: 'c-a', from: 'client', to: 'app' },
  { id: 'a-c', from: 'app', to: 'cache' },
  { id: 'a-d', from: 'app', to: 'db' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Asha and her friends are planning a trip in a group chat. Asha renames the group from "Trip" to "Goa", and her phone shows the new name at once. On Ravi’s phone, the group is still called "Trip". He pulls down to refresh. Still "Trip". Five minutes later, it finally changes.\n\nThe database had the new name within milliseconds. But the app reads group names through a cache, and the cached copy said "Trip" until its 5-minute TTL ran out. A cache is a copy, and copies go out of date. Getting rid of wrong copies is called **invalidation**.\n\nThere’s a second problem. A cache is small, because memory is expensive. When it’s full and new data arrives, something must be thrown out. Choosing what goes is called **eviction**.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The fridge at home',
      text: 'Think of the fridge at home. It holds food that’s ready to eat, so nobody has to cook from scratch every time. And it’s always a little too small.\n\nYou throw a box out for one of two reasons. Sometimes the food is wrong now: it has gone off, or someone made a fresh batch of the same dal. That’s invalidation. Other times the food is perfectly fine, but you’ve come home with leftovers and there’s no room. That’s eviction. On top of that, every box has a "use by" date, and after it the box goes, however much room there is. That’s a TTL.',
    },
    {
      kind: 'text',
      text: '**Invalidation throws out food that’s wrong. Eviction throws out good food because there’s no room.**\n\nWhen lots of traffic meets a cache, three more things can go wrong: stampedes, lookups for keys that don’t exist, and keys that are simply too popular. We’ll take them one at a time, after invalidation and eviction.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Invalidation', meaning: 'Removing or updating a cached copy because the original data changed.' },
        { term: 'Eviction', meaning: 'Removing an entry because the cache is **full**, even though the data is still valid.' },
        { term: 'Eviction policy', meaning: 'The rule that picks which entry to evict: for example LRU, LFU or FIFO.' },
        { term: 'Cache stampede', meaning: 'Many requests miss the same key at once and all hit the database together. Also called a **thundering herd** or **dog-piling**.' },
        { term: 'Cache penetration', meaning: 'Repeated lookups for keys that don’t exist, which always miss and always reach the database.' },
        { term: 'Hot key', meaning: 'A single key that gets a very large share of all traffic.' },
      ],
    },
    { kind: 'heading', text: 'Why invalidation is hard' },
    {
      kind: 'text',
      text: 'There’s a well-known saying, usually attributed to Phil Karlton: *"There are only two hard things in computer science: cache invalidation and naming things."* It’s a joke, but the first half is earned. Three things make it hard:',
    },
    {
      kind: 'list',
      items: [
        '**Copies are everywhere.** One user’s profile might be cached in Redis, in the memory of twenty app servers, in a CDN and in browsers. You must find and fix every copy that matters.',
        '**Things happen at the same time.** Reads and writes from different servers mix together in unpredictable orders. A sequence of steps that looks correct can still leave a wrong value behind.',
        '**Invalidation itself can fail.** The delete is a network call. If it times out, or the server crashes right after updating the database, the stale copy stays.',
      ],
    },
    { kind: 'heading', text: 'Approach 1: let entries expire (TTL)' },
    {
      kind: 'text',
      text: 'The simplest approach is to do nothing on writes and let every entry expire after its **TTL**, like the "use by" date on a box in the fridge. A copy can be at most one TTL old. It’s easy, it can’t be forgotten, and it eventually heals every other mistake. The cost is that users see old data for up to the full TTL after a change, which is exactly what Ravi saw. For a list of countries with a one-day TTL, that’s fine. For a product price shown at checkout, it may not be.',
    },
    { kind: 'heading', text: 'Approach 2: invalidate on write, by deleting' },
    {
      kind: 'text',
      text: 'To show changes sooner, the app can fix the cached copy when it writes. There are two ways to do that: **update** the cache with the new value, or **delete** the key so the next read reloads it. Updating looks better, since the next read is a hit.\n\nBut watch what happens when two people rename the same group at almost the same moment. Rewind to when the group was still "Trip". This time Asha wants "Goa" and Ravi wants "Ooty". They both tap Save, and their requests land on two different app servers.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The race: updating the cache on write',
        width: 800,
        height: 340,
        nodes: [serverA, serverB, raceCache, raceDb],
        edges: raceEdges,
        steps: [
          {
            title: 'Starting point',
            caption: 'Group 42 is called "Trip". The database and the cache agree.',
            focus: ['cache', 'db'],
            nodeState: { cache: { tone: 'ok', note: 'group:42 = Trip' }, db: { tone: 'ok', note: 'name = Trip' } },
          },
          {
            title: 'Server A writes "Goa" to the database',
            caption: 'Asha’s request reaches server A, which updates the database first. Its next job is to update the cache.',
            focus: ['srvA', 'db'],
            activeEdges: ['a-d'],
            nodeState: { cache: { note: 'group:42 = Trip' }, db: { badge: 'Goa', note: 'name = Goa' } },
            packets: [
              { path: ['srvA', 'db'], label: "SET name='Goa'" },
              { path: ['db', 'srvA'], label: 'OK', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL from server A', content: "UPDATE chat_groups SET name = 'Goa' WHERE id = 42;" }],
          },
          {
            title: 'Server A pauses; server B writes "Ooty"',
            caption: 'Before server A reaches the cache, it stalls for a moment. The cause might be a slow network, or a garbage-collection pause: the language runtime briefly freezing the program to free unused memory. Meanwhile, Ravi’s request on server B renames the group to "Ooty". The database now holds the latest value: "Ooty".',
            focus: ['srvB', 'db'],
            activeEdges: ['b-d'],
            nodeState: { srvA: { tone: 'warn', badge: 'paused' }, cache: { note: 'group:42 = Trip' }, db: { badge: 'Ooty', note: 'name = Ooty' } },
            packets: [
              { path: ['srvB', 'db'], label: "SET name='Ooty'" },
              { path: ['db', 'srvB'], label: 'OK', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL from server B', content: "UPDATE chat_groups SET name = 'Ooty' WHERE id = 42;" }],
          },
          {
            title: 'Server B updates the cache to "Ooty"',
            caption: 'Server B writes its value into the cache. For a moment, everything is correct.',
            focus: ['srvB', 'cache'],
            activeEdges: ['b-c'],
            nodeState: { srvA: { tone: 'warn', badge: 'paused' }, cache: { tone: 'ok', badge: 'Ooty', note: 'group:42 = Ooty' }, db: { note: 'name = Ooty' } },
            packets: [{ path: ['srvB', 'cache'], label: 'SET group:42 Ooty', tone: 'data' }],
            inspect: [{ label: 'Cache command from B', content: `> SET group:42 '{"id":42,"name":"Ooty"}' EX 300\nOK` }],
          },
          {
            title: 'Server A resumes and writes "Goa"',
            caption: 'Server A wakes up and finishes its job: it writes the value it had, "Goa", into the cache. It has no idea that value is already out of date.',
            focus: ['srvA', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'warn', badge: 'Goa', note: 'group:42 = Goa' }, db: { note: 'name = Ooty' } },
            packets: [{ path: ['srvA', 'cache'], label: 'SET group:42 Goa', tone: 'data' }],
            inspect: [{ label: 'Cache command from A', content: `> SET group:42 '{"id":42,"name":"Goa"}' EX 300\nOK` }],
          },
          {
            title: 'The cache is wrong, and stays wrong',
            caption: 'The database says "Ooty", but the cache says "Goa". Every read is a hit on the wrong name, and nothing fixes it until the TTL expires. Two writes landed in the wrong order and left a stale value behind.',
            focus: ['cache', 'db'],
            nodeState: { cache: { tone: 'error', badge: 'stale', note: 'group:42 = Goa' }, db: { tone: 'ok', note: 'name = Ooty' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now replay the same timing, but this time each server **deletes** the key instead of writing a value.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The fix: delete the key on write',
        width: 800,
        height: 340,
        nodes: [serverA, serverB, raceCache, raceDb],
        edges: raceEdges,
        steps: [
          {
            title: 'Both servers update the database',
            caption: 'Same as before: A writes "Goa", stalls, and B writes "Ooty". The database ends with "Ooty".',
            focus: ['srvA', 'srvB', 'db'],
            activeEdges: ['a-d', 'b-d'],
            nodeState: { srvA: { tone: 'warn', badge: 'paused' }, cache: { note: 'group:42 = Trip' }, db: { badge: 'Ooty', note: 'name = Ooty' } },
            packets: [
              { path: ['srvA', 'db'], label: "SET name='Goa'" },
              { path: ['db', 'srvA'], label: 'OK', tone: 'data', delay: 1 },
              { path: ['srvB', 'db'], label: "SET name='Ooty'", delay: 1.5 },
              { path: ['db', 'srvB'], label: 'OK', tone: 'data', delay: 2.5 },
            ],
          },
          {
            title: 'Server B deletes the key',
            caption: 'Server B removes `group:42` from the cache. It doesn’t need to know the new value.',
            focus: ['srvB', 'cache'],
            activeEdges: ['b-c'],
            nodeState: { srvA: { tone: 'warn', badge: 'paused' }, cache: { note: 'group:42 deleted' }, db: { note: 'name = Ooty' } },
            packets: [{ path: ['srvB', 'cache'], label: 'DEL group:42' }],
            inspect: [{ label: 'Cache command from B', content: '> DEL group:42\n(integer) 1' }],
          },
          {
            title: 'Server A deletes it too, harmlessly',
            caption: 'Server A wakes up and deletes the key as well. It’s already gone, so nothing changes. Two deletes in either order give the same result: an empty slot. That’s the whole trick.',
            focus: ['srvA', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { note: 'still empty' }, db: { note: 'name = Ooty' } },
            packets: [{ path: ['srvA', 'cache'], label: 'DEL group:42' }],
            inspect: [{ label: 'Cache command from A', content: '> DEL group:42\n(integer) 0' }],
          },
          {
            title: 'The next read misses',
            caption: 'A moment later, Neha opens the group, and her request lands on server A. It checks the cache, and the key isn’t there.',
            focus: ['srvA', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'warn', badge: 'MISS', note: 'still empty' }, db: { note: 'name = Ooty' } },
            packets: [
              { path: ['srvA', 'cache'], label: 'GET group:42' },
              { path: ['cache', 'srvA'], label: '(nil)', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'It reads the truth from the database',
            caption: 'Server A reads group 42 from the database and gets the latest name, "Ooty".',
            focus: ['srvA', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'ok', badge: '1 row', note: 'name = Ooty' } },
            packets: [
              { path: ['srvA', 'db'], label: 'SELECT …' },
              { path: ['db', 'srvA'], label: 'Ooty', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: 'SELECT id, name FROM chat_groups WHERE id = 42;' }],
          },
          {
            title: 'The cache gets the correct value',
            caption: 'Server A caches "Ooty". Neither writer could leave its own, possibly outdated, value behind. The cache now only gets values read from the database.',
            focus: ['srvA', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: 'Ooty', note: 'group:42 = Ooty' }, db: { tone: 'ok', note: 'name = Ooty' } },
            packets: [{ path: ['srvA', 'cache'], label: 'SET group:42 Ooty', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**Update the database first, then delete the key.** Delete first, and another request can miss, read the *old* row, and put it back in the cache before your database write lands.',
        '**Deleting narrows the window but doesn’t close it.** A slow reader that fetched the old row *before* the update can still write it into the cache *after* the delete. It’s rare, and the TTL limits how long it lasts. That’s why you keep a TTL even when you invalidate on write.',
        '**Delete every copy that matters.** In-process caches on each app server can’t be reached by one `DEL`. Teams either give them very short TTLs, or broadcast an invalidation message ("drop `group:42`") that every server receives. One way to broadcast is publish/subscribe messaging, covered in [Pub/Sub and Event Streaming](lesson:pub-sub-and-event-streaming).',
      ],
    },
    {
      kind: 'think',
      question: 'Deleting means the next read is a miss, while updating would have made it a hit. Why accept the extra miss?',
      answer:
        'Because a miss is cheap and short-lived, while a wrong value is silent and can last for the whole TTL. A delete is safe to repeat and safe in any order: whatever happens, the next read gets the value straight from the database. An update only works if the writes reach the cache in the same order they reached the database, and servers working at the same time can’t promise that.',
    },
    {
      kind: 'text',
      text: '**Deletes are safe in any order. Cache updates are not.**',
    },
    { kind: 'heading', text: 'Eviction: when the cache is full' },
    {
      kind: 'text',
      text: 'Back to the fridge. You come home with a box of leftover biryani, and there’s no room. Something has to go, even though all of it is still good. Which box? The one nobody has touched for longest, the one eaten from least often, or simply the one that went in first?\n\nCaches face the same choice, and each of those answers is a classic eviction policy. Invalidation removes data that’s **wrong**. Eviction removes data that’s still correct, just because there’s no room. A good policy keeps the entries most likely to be asked for again.',
    },
    {
      kind: 'list',
      items: [
        '**LRU (least recently used)**: evict the entry that has gone longest without being read. The bet: what was used recently will be used again soon. It’s the most common default.',
        '**LFU (least frequently used)**: evict the entry with the fewest reads. The bet: popular things stay popular. It keeps long-term favourites, but can be slow to let go of something that *used* to be popular.',
        '**FIFO (first in, first out)**: evict the oldest entry, no matter how much it’s used. It’s simple and cheap, but it will happily evict the most popular item just because it arrived first.',
      ],
    },
    {
      kind: 'text',
      text: 'Let’s run one small sequence through all three. The cache holds **3** entries. The requests are `A`, `B`, `C`, `A`, `D`, then `A` again. After the first four, the cache holds A, B and C, and A has been read twice. Then D arrives, and something must go.',
    },
    {
      kind: 'table',
      caption: 'Capacity 3. Requests: A, B, C, A, D, A. When D arrives, A was used last and most. B was used least recently.',
      columns: ['Policy', 'Evicts when D arrives', 'Why', 'Cache after D', 'Next request: A'],
      rows: [
        ['LRU', 'B', 'B has gone longest without a read (A was just read, C came after B)', 'A, C, D', 'Hit'],
        ['LFU', 'B', 'B and C were read once each, A twice. Ties are commonly broken by recency, so B goes', 'A, C, D', 'Hit'],
        ['FIFO', 'A', 'A was inserted first. Its recent use doesn’t count', 'B, C, D', '**Miss**'],
      ],
    },
    {
      kind: 'code',
      language: 'redis',
      caption: 'Redis lets you choose. Its default, noeviction, rejects writes when memory is full instead of evicting anything.',
      code: '# redis.conf\nmaxmemory 2gb\nmaxmemory-policy allkeys-lru\n\n# Other options include allkeys-lfu, volatile-lru (only keys\n# that have a TTL), volatile-ttl (soonest to expire) and noeviction.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Production caches rarely track exact order. Keeping a perfect "least recently used" list for millions of keys costs memory and time. Redis, for example, approximates LRU. It samples a small number of keys at random and evicts the one unused for longest. It approximates LFU the same way. Its LFU counters also **decay**: they shrink over time when a key isn’t read, so formerly popular keys can eventually leave. [Redis’s documentation](https://redis.io/docs/latest/develop/reference/eviction/) says the approximation is very close to true LRU, and that it avoids true LRU because that costs more memory.',
    },
    { kind: 'heading', text: 'Try it: compare eviction policies' },
    {
      kind: 'text',
      text: 'Now replay that sequence yourself, with `user:1` as A, `user:2` as B, and so on. With **Cache size** at 3, request `user:1`, `user:2`, `user:3`, `user:1`, then `user:4`, and see which slot the policy evicts. Before you click `user:4`, the slot marked **next out** shows the victim. Press **Reset**, which also switches the policy back to LRU. Choose LFU and repeat, then do the same with FIFO. LRU and LFU evict `user:2`, while FIFO evicts `user:1`, the entry you just used.\n\nThen turn on **Realistic traffic** and compare the policies. In this traffic, the same few users stay popular the whole time. That suits LFU, so it usually does slightly better than LRU and FIFO. Now change the cache size: going from 3 to 5 slots raises the hit rate more than any change of policy. A bigger fridge beats a cleverer rule. The hit rate covers the last 20 requests, so give it a moment to settle after each change.',
    },
    { kind: 'lab', lab: 'cache' },
    { kind: 'heading', text: 'Cache stampede: when a hot key expires' },
    {
      kind: 'text',
      text: 'TTLs hide a quiet risk. It’s noon on the first day of a sale. A shopping app’s home feed is cached as `home:feed`, and thousands of requests per second read it from the cache. Building that feed takes an expensive query. At 12:00:00, its TTL runs out. Every request that arrives before someone refills it is a miss, and all of them go to the database at once to rebuild the same thing.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A cache stampede',
        width: 800,
        height: 360,
        nodes: hotNodes,
        edges: hotEdges,
        steps: [
          {
            title: 'A hot key, served from memory',
            caption: 'Every app server reads `home:feed` from the cache thousands of times per second. The database barely notices, because the feed is built once per TTL.',
            focus: ['app1', 'app2', 'app3', 'cache'],
            activeEdges: ['1-c', '2-c', '3-c'],
            loop: true,
            nodeState: { cache: { tone: 'ok', badge: 'HIT', note: 'home:feed · TTL 2 s' }, db: { note: 'quiet' } },
            packets: [
              { path: ['app1', 'cache'], label: 'GET home:feed' },
              { path: ['app2', 'cache'], label: 'GET home:feed', delay: 0.3 },
              { path: ['app3', 'cache'], label: 'GET home:feed', delay: 0.6 },
            ],
          },
          {
            title: 'The TTL runs out',
            caption: 'At 12:00:00 the key expires, and the cache deletes it. Nothing is wrong yet, but the next requests won’t find it.',
            focus: ['cache'],
            nodeState: { cache: { tone: 'warn', badge: 'expired', note: 'home:feed gone' } },
            inspect: [{ label: 'Cache', content: '> TTL home:feed\n(integer) -2' }],
          },
          {
            title: 'Everyone misses at the same instant',
            caption: 'In the next few milliseconds, hundreds of requests on every server ask for `home:feed`. All of them miss, because nobody has refilled it yet.',
            focus: ['app1', 'app2', 'app3', 'cache'],
            activeEdges: ['1-c', '2-c', '3-c'],
            nodeState: { app1: { badge: 'MISS' }, app2: { badge: 'MISS' }, app3: { badge: 'MISS' }, cache: { tone: 'warn', note: 'home:feed gone' } },
            packets: [
              { path: ['app1', 'cache'], label: 'GET home:feed' },
              { path: ['app2', 'cache'], label: 'GET home:feed' },
              { path: ['app3', 'cache'], label: 'GET home:feed' },
              { path: ['cache', 'app1'], label: '(nil)', tone: 'data', delay: 1 },
              { path: ['cache', 'app2'], label: '(nil)', tone: 'data', delay: 1 },
              { path: ['cache', 'app3'], label: '(nil)', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'They all run the same query',
            caption: 'Each of those requests follows cache-aside faithfully and runs the expensive feed query. The database gets hundreds of copies of the same query at once, when one would have been enough.',
            focus: ['app1', 'app2', 'app3', 'db'],
            activeEdges: ['1-d', '2-d', '3-d'],
            nodeState: { db: { tone: 'error', badge: 'overloaded', note: '800 identical queries' } },
            packets: [
              { path: ['app1', 'db'], label: 'feed query' },
              { path: ['app2', 'db'], label: 'feed query' },
              { path: ['app3', 'db'], label: 'feed query' },
            ],
          },
          {
            title: 'Everything slows down',
            caption: 'The overloaded database becomes slow for **every** query, not just the feed. Requests wait, some time out, users retry, and the extra load makes recovery harder. The feed queries finish one by one, seconds late.',
            focus: ['app1', 'app2', 'app3', 'db'],
            activeEdges: ['1-d', '2-d', '3-d'],
            nodeState: { db: { tone: 'error', badge: 'overloaded' }, app1: { tone: 'warn', badge: 'slow' }, app2: { tone: 'warn', badge: 'slow' }, app3: { tone: 'warn', badge: 'slow' } },
            packets: [
              { path: ['db', 'app1'], label: 'feed, seconds late', tone: 'data' },
              { path: ['db', 'app2'], label: 'feed, seconds late', tone: 'data', delay: 0.6 },
              { path: ['db', 'app3'], label: 'feed, seconds late', tone: 'data', delay: 1.2 },
            ],
          },
          {
            title: 'Hundreds of identical refills',
            caption: 'Each finished request writes the same feed into the cache: hundreds of copies of wasted work, when one query and one write would have been enough.',
            focus: ['app1', 'app2', 'app3', 'cache'],
            activeEdges: ['1-c', '2-c', '3-c'],
            nodeState: { db: { tone: 'warn', badge: 'recovering' }, cache: { tone: 'ok', note: 'home:feed (written 800 times)' } },
            packets: [
              { path: ['app1', 'cache'], label: 'SET home:feed', tone: 'data' },
              { path: ['app2', 'cache'], label: 'SET home:feed', tone: 'data', delay: 0.4 },
              { path: ['app3', 'cache'], label: 'SET home:feed', tone: 'data', delay: 0.8 },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Facebook, September 2010',
      text: 'Facebook’s engineering post [More Details on Today’s Outage](https://engineering.fb.com/2010/09/23/uncategorized/more-details-on-today-s-outage/) (September 23, 2010) describes a cache-driven overload that kept the site down or unreachable for about 2.5 hours. A configuration value that every client checked was changed in the database to something the clients treated as invalid. Each client then queried a database cluster to fix its cached copy. The post says that cluster "was quickly overwhelmed by hundreds of thousands of queries a second".\n\nClients read the resulting errors as more invalid values and deleted their cache keys. That sent even more queries: a feedback loop. To stop it, Facebook had to stop all traffic to that database cluster, which meant turning off the site.',
    },
    {
      kind: 'text',
      text: 'The fix: when a hot key is missing, make sure **only one** request rebuilds it. The rest wait briefly, or use the old value. One common way is a short-lived **lock** in the cache itself. A lock here is just a special key that means "someone is already rebuilding this; do not start another rebuild". It plays the same role as the row locks in [Transactions and ACID](lesson:transactions-and-acid), but it lives in the cache, so every app server can see it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The fix: one request refills, the rest wait',
        width: 800,
        height: 360,
        nodes: hotNodes,
        edges: hotEdges,
        steps: [
          {
            title: 'The key expires and requests miss',
            caption: 'Same starting point: `home:feed` has just expired, and requests on every server miss.',
            focus: ['app1', 'app2', 'app3', 'cache'],
            activeEdges: ['1-c', '2-c', '3-c'],
            nodeState: { app1: { badge: 'MISS' }, app2: { badge: 'MISS' }, app3: { badge: 'MISS' }, cache: { tone: 'warn', note: 'home:feed gone' } },
            packets: [
              { path: ['app1', 'cache'], label: 'GET home:feed' },
              { path: ['app2', 'cache'], label: 'GET home:feed' },
              { path: ['app3', 'cache'], label: 'GET home:feed' },
              { path: ['cache', 'app1'], label: '(nil)', tone: 'data', delay: 1 },
              { path: ['cache', 'app2'], label: '(nil)', tone: 'data', delay: 1 },
              { path: ['cache', 'app3'], label: '(nil)', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Everyone tries to take the lock',
            caption: 'Each request tries to create the lock key with `NX`, which means "only set it if it does not exist". As the value, each stores a random **token** of its own, such as `7f3a`. Exactly one succeeds. `PX 5000` makes the lock expire after 5 seconds, so a crashed lock holder can’t block everyone forever.',
            focus: ['app1', 'app2', 'app3', 'cache'],
            activeEdges: ['1-c', '2-c', '3-c'],
            nodeState: { app1: { tone: 'ok', badge: 'got lock' }, app2: { badge: 'no lock' }, app3: { badge: 'no lock' }, cache: { note: 'lock:home:feed held by 1' } },
            packets: [
              { path: ['app1', 'cache'], label: 'SET lock NX' },
              { path: ['app2', 'cache'], label: 'SET lock NX' },
              { path: ['app3', 'cache'], label: 'SET lock NX' },
              { path: ['cache', 'app1'], label: 'OK', tone: 'data', delay: 1 },
              { path: ['cache', 'app2'], label: '(nil)', tone: 'data', delay: 1 },
              { path: ['cache', 'app3'], label: '(nil)', tone: 'data', delay: 1 },
            ],
            inspect: [
              { label: 'Server 1 (first)', content: '> SET lock:home:feed 7f3a NX PX 5000\nOK' },
              { label: 'Servers 2 and 3 (too late)', content: '> SET lock:home:feed c91e NX PX 5000\n(nil)' },
            ],
          },
          {
            title: 'Only the lock holder queries the database',
            caption: 'Server 1 runs the feed query, once. The others stay away from the database: they wait a few milliseconds and check the cache again, or serve a slightly old copy if one was kept.',
            focus: ['app1', 'db'],
            activeEdges: ['1-d'],
            nodeState: { db: { tone: 'busy', badge: '1 query' }, app2: { note: 'waiting 50 ms' }, app3: { note: 'waiting 50 ms' } },
            packets: [
              { path: ['app1', 'db'], label: 'feed query' },
              { path: ['db', 'app1'], label: 'feed', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Refill the cache and release the lock',
            caption: 'Server 1 stores the new feed with a fresh TTL, then releases the lock. Before deleting the lock, it checks that the lock still holds its own token, `7f3a`. That way it never removes a lock another server has taken since.',
            focus: ['app1', 'cache'],
            activeEdges: ['1-c'],
            nodeState: { cache: { tone: 'ok', badge: 'refilled', note: 'home:feed · TTL 60 s' }, app2: { note: 'waiting 50 ms' }, app3: { note: 'waiting 50 ms' } },
            packets: [{ path: ['app1', 'cache'], label: 'SET home:feed', tone: 'data' }],
            inspect: [{ label: 'Cache commands', content: "> SET home:feed '[...]' EX 60\nOK\n(release lock:home:feed if its value is still 7f3a)" }],
          },
          {
            title: 'Everyone else gets a hit',
            caption: 'The waiting requests check the cache again and hit. The database ran **one** query instead of hundreds.',
            focus: ['app1', 'app2', 'app3', 'cache'],
            activeEdges: ['2-c', '3-c'],
            nodeState: { cache: { tone: 'ok', badge: 'HIT', note: 'home:feed · TTL 60 s' }, db: { tone: 'ok', note: 'one query' } },
            packets: [
              { path: ['app2', 'cache'], label: 'GET home:feed' },
              { path: ['app3', 'cache'], label: 'GET home:feed' },
              { path: ['cache', 'app2'], label: 'feed', tone: 'data', delay: 1 },
              { path: ['cache', 'app3'], label: 'feed', tone: 'data', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**When a hot key expires, one request should rebuild it, not hundreds.** Locking is one way to get there. Here are the common defenses side by side:',
    },
    {
      kind: 'table',
      caption: 'Stampede defenses. Many systems combine two or more.',
      columns: ['Technique', 'How it works', 'Cost'],
      rows: [
        ['Request coalescing (single-flight)', 'Inside one server, concurrent requests for the same missing key share a single load: the first does the work, the rest wait for its result.', 'Only coalesces within a server: with 50 servers you can still get 50 loads.'],
        ['Lock so one request refills', 'A short-lived lock in the cache (as above) lets one request across all servers rebuild the value.', 'Waiting requests add latency; the lock needs an expiry in case its holder crashes.'],
        ['Early or probabilistic refresh', 'Refresh the value **before** it expires: for example, when little TTL is left, a request occasionally rebuilds it in the background, with the chance rising as expiry nears.', 'Some extra rebuilds; slightly more complex code.'],
        ['Serve stale while refreshing', 'Keep the old value a little past its TTL and return it while one request fetches the new one.', 'Users briefly see slightly old data.'],
        ['TTL jitter', 'Add randomness to TTLs (say 300 s ± 30 s) so keys written at the same time don’t all expire at the same time.', 'Almost none. Doesn’t help a single hot key.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Leases at Facebook',
      text: 'Facebook’s 2013 paper [Scaling Memcache at Facebook](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala) describes a version of the lock approach that it calls **leases**. On a miss, memcache gives the client a lease token that allows it to refill that key. By default, each server gives out a token for a given key only once every 10 seconds. Other clients that miss are told to wait briefly and retry.\n\nThe token also lets memcache reject a refill if the key was deleted after the token was given out. That closes the gap described earlier, where a slow reader puts an old row back after a delete. The paper measured a set of keys prone to stampedes over one week. Their peak database query rate fell from 17,000 per second without leases to 1,300 per second with them.',
    },
    {
      kind: 'think',
      question: 'After a deploy, your service warms its cache by loading 100,000 product pages, all with a TTL of exactly one hour. What happens one hour later, and how do you prevent it?',
      answer:
        'All 100,000 keys expire within the same few seconds. The database suddenly gets a burst of misses for all of them: a stampede across many keys rather than one. **TTL jitter** fixes this. Give each key a random TTL of, say, 54 to 66 minutes, so the expiries spread out over twelve minutes. Jitter doesn’t protect a single very hot key, though. For that you still need coalescing, a lock, or early refresh.',
    },
    { kind: 'heading', text: 'Cache penetration: keys that don’t exist' },
    {
      kind: 'text',
      text: 'Cache-aside only caches things it finds. Ask for something that doesn’t exist, such as user 999999, a deleted product or a mistyped URL, and the request misses the cache, misses the database, and leaves nothing behind. Ask again, and it repeats the whole trip. A buggy client retrying in a loop, or someone requesting random IDs on purpose, can push a large load straight through the cache to the database.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Caching a "not found" answer',
        width: 800,
        height: 340,
        nodes: [scraper, penApp, penCache, penDb],
        edges: penEdges,
        steps: [
          {
            title: 'A request for a user that doesn’t exist',
            caption: 'A client asks for user 999999. There’s no such user.',
            focus: ['client', 'app'],
            activeEdges: ['c-a'],
            packets: [{ path: ['client', 'app'], label: 'GET /users/999999' }],
          },
          {
            title: 'Cache miss',
            caption: 'The cache has nothing for that key, as expected.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'warn', badge: 'MISS' } },
            packets: [
              { path: ['app', 'cache'], label: 'GET user:999999' },
              { path: ['cache', 'app'], label: '(nil)', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The database finds nothing',
            caption: 'The query returns zero rows. Without a fix, nothing is cached, so every repeat of this request runs this query again.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { badge: '0 rows' } },
            packets: [
              { path: ['app', 'db'], label: 'SELECT …' },
              { path: ['db', 'app'], label: '0 rows', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Cache the absence, briefly',
            caption: 'The app stores a special "not found" marker under the key with a **short** TTL, then returns `404`. The TTL is short because the user might be created soon. Creating it should also delete the marker.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: 'marker', note: 'user:999999 = not found' } },
            packets: [{ path: ['app', 'cache'], label: 'SET not-found', tone: 'data' }],
            inspect: [{ label: 'Cache command', content: '> SET user:999999 "__NOT_FOUND__" EX 60\nOK' }],
          },
          {
            title: 'The same request comes again',
            caption: 'Seconds later, the client asks for user 999999 again, as a buggy retry loop or a scraper would.',
            focus: ['client', 'app'],
            activeEdges: ['c-a'],
            nodeState: { cache: { note: 'user:999999 = not found' } },
            packets: [{ path: ['client', 'app'], label: 'GET /users/999999' }],
          },
          {
            title: 'The marker is a hit',
            caption: 'This time the cache returns the "not found" marker. The app now knows the user doesn’t exist, without asking the database.',
            focus: ['app', 'cache'],
            activeEdges: ['a-c'],
            nodeState: { cache: { tone: 'ok', badge: 'HIT', note: 'user:999999 = not found' }, db: { note: 'not queried' } },
            packets: [
              { path: ['app', 'cache'], label: 'GET user:999999' },
              { path: ['cache', 'app'], label: 'not-found marker', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Cache reply', content: '> GET user:999999\n"__NOT_FOUND__"' }],
          },
          {
            title: 'Answer 404 without the database',
            caption: 'The app answers `404 Not Found`. Repeats now stop at the cache until the marker expires.',
            focus: ['client', 'app'],
            activeEdges: ['c-a'],
            nodeState: { cache: { note: 'user:999999 = not found' }, db: { tone: 'ok', note: 'not queried' } },
            packets: [{ path: ['app', 'client'], label: '404', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Caching a "not found" answer like this is called **negative caching**. It works when the same missing keys are asked for again and again. It doesn’t help when every request uses a **different** random key, because each one is new. For that case:',
    },
    {
      kind: 'list',
      items: [
        '**Validate input early.** If IDs are positive numbers below some maximum, reject anything else before touching the cache.',
        '**Put a Bloom filter in front.** A Bloom filter is a compact structure that answers "definitely not present" or "possibly present". Load it with every existing ID. If it says "definitely not", return `404` right away. It never says "definitely not" for a key you added. But it sometimes says "possibly" for a missing key, so a few still reach the database. Covered in [Probabilistic Data Structures](lesson:probabilistic-data-structures).',
        '**Limit request rates** per client, so one caller can’t generate unlimited misses. Covered in [Rate Limiting](lesson:rate-limiting).',
      ],
    },
    { kind: 'heading', text: 'Hot keys' },
    {
      kind: 'text',
      text: 'A distributed cache spreads keys across several cache servers, called **nodes**. It’s the same idea as [sharding](lesson:sharding), often using [consistent hashing](lesson:consistent-hashing). Each key lives on one node.\n\nThat works well until one key becomes enormously popular: a cricketer’s post after a last-ball six, a viral video, the home page during a sale. Every request for that key goes to the **same** node. That node can run out of CPU or network capacity while the rest of the cluster, the whole group of nodes, sits idle. Facebook’s 2013 memcache paper gives a sense of scale: it notes that a single key can account for 20% of one server’s requests.',
    },
    {
      kind: 'list',
      items: [
        '**Add a small in-process cache** on each app server for the hottest keys, with a very short TTL (a few seconds). Most reads never leave the app server, and staleness is limited to those few seconds.',
        '**Make copies of the key.** Store it as `post:7#1` to `post:7#8` on different nodes and have readers pick one at random. Reads spread across eight nodes. The cost is that writes and invalidations must update all eight copies.',
        '**Use cache replicas** that serve reads for the same data, if your cache supports them, so a hot node gets help.',
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'You can’t fix a hot key you can’t see. Track the most frequently requested keys (many cache systems can report them), so you notice a hot key before its node falls over.',
    },
  ],
  takeaways: [
    '**Invalidation** removes copies that are wrong; **eviction** removes copies that are fine but no longer fit.',
    'On writes, update the database first, then **delete** the cache key. Deletes are safe in any order, but cache updates racing each other can leave a stale value. Keep a TTL as the safety net.',
    '**LRU** evicts the least recently used entry, **LFU** the least frequently used, **FIFO** the oldest. LRU is the common default.',
    'A **stampede** happens when a hot key expires and every request rebuilds it at once. Let one request rebuild it (coalescing, a lock, early refresh or serving stale), and add TTL jitter so many keys don’t expire together.',
    '**Penetration** (lookups for missing keys) is fixed by caching "not found" briefly, validating input, or a Bloom filter. **Hot keys** need local caching or copies.',
  ],
  explainIt:
    'Invalidation is about wrong data and eviction is about full memory. On a write I update the database and then delete the cache key, instead of writing the new value. Two servers updating at once can leave the older value in the cache, but deletes are safe in any order. I also keep a TTL to clean up anything that slips through. When the cache is full, LRU is a sensible default, with LFU when popularity is stable. For hot keys I prevent stampedes with a lock or request coalescing, so only one request rebuilds an expired value. I add TTL jitter so keys don’t expire together, and I cache "not found" results briefly so lookups for missing keys don’t all reach the database.',
  references: [
    {
      title: 'Key eviction',
      url: 'https://redis.io/docs/latest/develop/reference/eviction/',
      source: 'Redis documentation',
      note: 'Every Redis eviction policy, when to use each, and how the approximated LRU and LFU work. Short and practical.',
    },
    {
      title: 'Scaling Memcache at Facebook',
      url: 'https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala',
      source: 'USENIX NSDI 2013 (Facebook)',
      note: 'Section 3.2.1 on leases tackles stale sets and thundering herds; section 4 covers invalidation across clusters. Intermediate.',
    },
    {
      title: 'Optimal Probabilistic Cache Stampede Prevention',
      url: 'https://www.vldb.org/pvldb/vol8/p886-vattani.pdf',
      source: 'VLDB 2015 (Vattani, Chierichetti, Lowenstein)',
      note: 'Derives an optimal algorithm for probabilistic early refresh, with a short survey of locking and other stampede defenses. Advanced.',
    },
    {
      title: 'More Details on Today’s Outage',
      url: 'https://engineering.fb.com/2010/09/23/uncategorized/more-details-on-today-s-outage/',
      source: 'Engineering at Meta',
      note: 'A short, candid post-mortem of a cache-and-database feedback loop that took Facebook offline in 2010. Beginner friendly.',
    },
  ],
});
