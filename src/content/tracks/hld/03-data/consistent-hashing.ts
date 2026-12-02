import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

/*
 * Ring layout: nodes sit on an ellipse in clockwise order of their ring
 * position. Spacing is schematic; the sublabels give the real positions.
 */

const zero: DiagramNode = {
  id: 'zero',
  label: 'Position 0',
  sublabel: 'ring wraps here',
  kind: 'generic',
  x: 400,
  y: 60,
  w: 150,
  info: 'Positions run clockwise from 0 to 99 in this example, then wrap back to 0. Real systems use a much bigger range, such as 0 to 2³² − 1, but the idea is the same.',
};

const serverA: DiagramNode = {
  id: 'A',
  label: 'Server A',
  sublabel: 'position 20',
  kind: 'server',
  x: 605,
  y: 102,
  info: 'Server A’s position comes from hashing its name. It owns every key from just after the previous server (C at 80), wrapping past 99 and 0, up to and including 20.',
};

const keyUser: DiagramNode = {
  id: 'k1',
  label: 'user:42',
  sublabel: 'hash → 35',
  kind: 'file',
  x: 690,
  y: 205,
  info: 'A key, placed on the ring by hashing it with the same hash function used for the servers.',
};

const serverB: DiagramNode = {
  id: 'B',
  label: 'Server B',
  sublabel: 'position 50',
  kind: 'server',
  x: 605,
  y: 308,
  info: 'Server B owns positions 21 to 50.',
};

const keyCart: DiagramNode = {
  id: 'k2',
  label: 'cart:7',
  sublabel: 'hash → 60',
  kind: 'file',
  x: 400,
  y: 350,
  info: 'A key at position 60. Walking clockwise, the first server it meets decides where it lives.',
};

const serverD: DiagramNode = {
  id: 'D',
  label: 'Server D',
  sublabel: 'position 65',
  kind: 'server',
  x: 195,
  y: 308,
  hidden: true,
  info: 'A new server. Hashing its name put it at position 65, between B (50) and C (80).',
};

const serverC: DiagramNode = {
  id: 'C',
  label: 'Server C',
  sublabel: 'position 80',
  kind: 'server',
  x: 110,
  y: 205,
  info: 'Server C owns the positions after the previous server, up to and including 80.',
};

const keyOrder: DiagramNode = {
  id: 'k3',
  label: 'order:9',
  sublabel: 'hash → 92',
  kind: 'file',
  x: 195,
  y: 102,
  info: 'A key near the end of the ring. No server sits between 92 and 99, so its walk wraps around to the start.',
};

const app: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'hashes keys',
  kind: 'server',
  x: 400,
  y: 205,
  w: 150,
  info: 'The client of the storage cluster. It knows the server positions, hashes each key, and sends the request straight to the owner. In some systems a router or any cluster node does this instead.',
};

const ringEdges: DiagramEdge[] = [
  { id: 'z-A', from: 'zero', to: 'A' },
  { id: 'A-k1', from: 'A', to: 'k1' },
  { id: 'k1-B', from: 'k1', to: 'B' },
  { id: 'B-k2', from: 'B', to: 'k2' },
  { id: 'k2-C', from: 'k2', to: 'C' },
  { id: 'C-k3', from: 'C', to: 'k3' },
  { id: 'k3-z', from: 'k3', to: 'zero' },
];

const lookupNodes = [zero, serverA, keyUser, serverB, keyCart, serverC, keyOrder, app];
const changeNodes = [zero, serverA, keyUser, serverB, keyCart, serverD, serverC, keyOrder, app];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s the night of a cricket final, and Kabir’s team runs ten cache servers in front of their database. A cache is a fast in-memory store that keeps copies of popular data, so most reads never reach the database. At 9 pm, with traffic climbing, they add an eleventh.\n\nWithin seconds, the database dashboards turn red. Keys were spread with `hash(key) mod N`, as in [Sharding](lesson:sharding). N went from 10 to 11, and about 91% of the keys now map to a different server. Almost every lookup misses at the same moment and falls through to the database. One extra server, added to help, nearly took the site down.\n\n**Consistent hashing** assigns keys to servers so that adding or removing a server moves only a small share of the keys. Karger and colleagues introduced it in a 1997 paper, to spread web caches across many machines. Today it’s used throughout distributed storage.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Dabbawalas on a circular route',
      text: 'Picture a team of dabbawalas sharing one long circular route through the city. Each one waits at a fixed spot on the loop and delivers to every stop between the previous dabbawala’s spot and his own.\n\nOne evening, Imran quits. Only his stretch needs a new owner, and it simply goes to the next dabbawala along the route. Nobody else’s list changes. When Joseph joins, he takes part of one stretch, from the one dabbawala just ahead of him.',
    },
    {
      kind: 'table',
      columns: ['On the dabbawala route', 'On the hash ring'],
      rows: [
        ['The circular route', 'The **hash ring**'],
        ['A stop on the route', 'A key, placed by its hash'],
        ['A dabbawala’s fixed spot', 'A server’s **position** on the ring'],
        ['His stretch: from the previous spot up to his own', 'The arc a server owns: from the previous server up to itself'],
        ['Imran quits, and only his stops change hands', 'Removing a server moves only its keys, to the next server clockwise'],
        ['Stop number mod the number of dabbawalas', '`hash mod N`: one change reshuffles almost everything'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Hash ring', meaning: 'The range of possible hash values bent into a circle, so the largest value is followed by 0.' },
        { term: 'Position (token)', meaning: 'Where something sits on the ring: the hash of its name. Cassandra calls a server’s positions **tokens**.' },
        { term: 'Virtual node (vnode)', meaning: 'One of several positions a single physical server takes on the ring, so each server owns many small arcs instead of one big one.' },
      ],
    },
    { kind: 'heading', text: 'The problem with hash mod N' },
    {
      kind: 'text',
      text: 'Take eight keys and pretend their hashes are the small numbers below. With 3 servers, each key goes to `hash mod 3`. Now add a fourth server and recompute with `mod 4`.',
    },
    {
      kind: 'table',
      caption: '6 of the 8 keys (75%) changed server, although only one server was added. Keys moved between the old servers too, not just to the new one.',
      columns: ['Key', 'Hash (pretend)', 'mod 3 (3 servers)', 'mod 4 (4 servers)', 'Moved?'],
      rows: [
        ['`priya`', '15', '0', '3', 'yes'],
        ['`ravi`', '22', '1', '2', 'yes'],
        ['`meera`', '37', '1', '1', 'no'],
        ['`arjun`', '41', '2', '1', 'yes'],
        ['`neha`', '58', '1', '2', 'yes'],
        ['`kabir`', '64', '1', '0', 'yes'],
        ['`rohan`', '73', '1', '1', 'no'],
        ['`lakshmi`', '89', '2', '1', 'yes'],
      ],
    },
    {
      kind: 'text',
      text: 'This isn’t bad luck. A key stays put only if `hash mod N` and `hash mod (N+1)` happen to be equal, which is true for about 1 key in N+1. So going from N to N+1 servers moves about **N/(N+1)** of all keys: 75% when going from 3 to 4 servers, about 91% when going from 10 to 11. The bigger your cluster, the worse it gets.\n\n**Under mod N, change N and almost every key moves.**',
    },
    { kind: 'heading', text: 'The hash ring' },
    {
      kind: 'text',
      text: 'Consistent hashing places **both servers and keys** on the same circle, using the same hash function. A key belongs to the first server you reach walking **clockwise** from the key’s position, the way a stop belongs to the next dabbawala along the route. To keep the numbers readable, the ring below has just 100 positions, and the boxes are spaced for clarity rather than to scale.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Looking up a key on the hash ring',
        width: 800,
        height: 420,
        nodes: lookupNodes,
        edges: ringEdges,
        steps: [
          {
            title: 'Servers are placed by hashing their names',
            caption: 'Each server’s name is hashed to a position: A lands at 20, B at 50, C at 80. The arrows show the clockwise direction. After 99 the ring wraps back to 0.',
            focus: ['zero', 'A', 'B', 'C'],
            activeEdges: ringEdges.map((e) => e.id),
            inspect: [{ label: 'Server positions (illustrative)', content: 'hash("server-A") → 20\nhash("server-B") → 50\nhash("server-C") → 80' }],
          },
          {
            title: 'Each server owns the arc that ends at it',
            caption: 'A server owns every position after the previous server, up to and including its own. A’s arc wraps around the top: it covers 81 to 99 and 0 to 20.',
            focus: ['A', 'B', 'C'],
            nodeState: { A: { badge: 'owns 81–99, 0–20' }, B: { badge: 'owns 21–50' }, C: { badge: 'owns 51–80' } },
            inspect: [{ label: 'Ownership', content: 'positions 81–99 and 0–20 → A\npositions 21–50          → B\npositions 51–80          → C' }],
          },
          {
            title: 'The app hashes the key',
            caption: 'The app needs `user:42`. It hashes the key with the same function and gets position 35.',
            focus: ['app', 'k1'],
            nodeState: { app: { tone: 'busy', badge: 'hashing' } },
            inspect: [{ label: 'Key position', content: 'hash("user:42") → 35' }],
          },
          {
            title: 'Walk clockwise to the first server',
            caption: 'From 35, walking clockwise, the first server is B at 50. So B owns `user:42`. In code this isn’t a real walk. It’s a **binary search** of the sorted server positions: check the middle one, keep the half that holds the answer, and repeat.',
            focus: ['k1', 'B'],
            activeEdges: ['k1-B'],
            nodeState: { B: { tone: 'ok', badge: 'owner' } },
            packets: [{ path: ['k1', 'B'], label: 'clockwise', tone: 'data' }],
          },
          {
            title: 'Send the request to B',
            caption: 'The app sends the read straight to server B. No other server is involved.',
            focus: ['app', 'B'],
            packets: [{ path: ['app', 'B'], label: 'GET user:42' }],
          },
          {
            title: 'B answers',
            caption: 'B holds the value and returns it.',
            focus: ['app', 'B'],
            nodeState: { B: { tone: 'ok', badge: 'found' } },
            packets: [{ path: ['B', 'app'], label: 'value', tone: 'response' }],
          },
          {
            title: 'Keys near the end wrap around',
            caption: '`order:9` hashes to 92. No server sits between 92 and 99, so the walk continues past 0 and reaches A at 20. That’s why A’s arc wraps around the top of the ring.',
            focus: ['k3', 'zero', 'A'],
            activeEdges: ['k3-z', 'z-A'],
            nodeState: { A: { tone: 'ok', badge: 'owner' } },
            packets: [{ path: ['k3', 'zero', 'A'], label: 'wraps past 0', tone: 'data' }],
            inspect: [{ label: 'Key position', content: 'hash("order:9") → 92\n92 → 99 → 0 → 20: first server is A' }],
          },
          {
            title: 'Every key, one rule',
            caption: 'Three keys, one rule: walk clockwise to the first server. `user:42` lives on B, `cart:7` at 60 on C, and `order:9` on A. No table lists where each key lives. Anyone with the server positions works it out from the hash.',
            focus: ['A', 'B', 'C', 'k1', 'k2', 'k3', 'zero'],
            activeEdges: ['k1-B', 'k2-C', 'k3-z', 'z-A'],
            nodeState: {
              k1: { badge: 'on B' },
              k2: { badge: 'on C' },
              k3: { badge: 'on A' },
              A: { tone: 'ok', badge: 'owns 81–99, 0–20' },
              B: { tone: 'ok', badge: 'owns 21–50' },
              C: { tone: 'ok', badge: 'owns 51–80' },
            },
            inspect: [{ label: 'Keys and owners', content: 'user:42  → 35 → B\ncart:7   → 60 → C\norder:9  → 92 → A (wraps past 0)' }],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'typescript',
      caption: 'A minimal lookup. Server positions are kept sorted; finding the owner is a binary search for the first position at or after the key’s hash.',
      code: `// positions sorted ascending, e.g. [20, 50, 80]
function ownerOf(key: string, positions: number[], servers: string[]): string {
  const h = hash(key);
  let lo = 0, hi = positions.length;
  while (lo < hi) {            // first position >= h
    const mid = (lo + hi) >> 1;
    if (positions[mid] < h) lo = mid + 1; else hi = mid;
  }
  return servers[lo === positions.length ? 0 : lo];  // wrap around
}`,
    },
    {
      kind: 'text',
      text: 'Notice the last line. For `order:9` at 92, every position is smaller, so the search runs off the end and wraps to the first server, A. That one line turns a sorted list into a circle.',
    },
    { kind: 'heading', text: 'Adding and removing a server' },
    {
      kind: 'text',
      text: 'Now the payoff: add a server, then remove one, and watch where every key ends up.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Adding server D, then removing server B',
        width: 800,
        height: 420,
        nodes: changeNodes,
        edges: [
          ...ringEdges,
          { id: 'k2-D', from: 'k2', to: 'D', hidden: true },
          { id: 'D-C', from: 'D', to: 'C', hidden: true },
          { id: 'k1-k2', from: 'k1', to: 'k2', hidden: true },
        ],
        steps: [
          {
            title: 'Before: cart:7 belongs to C',
            caption: 'The same ring as before: A at 20, B at 50, C at 80, and three keys. `cart:7` sits at 60, and the first server it meets walking clockwise is C, so C owns it. Now let’s add a server, then take one away.',
            focus: ['zero', 'A', 'k1', 'B', 'k2', 'C', 'k3'],
            activeEdges: ringEdges.map((e) => e.id),
            nodeState: { C: { tone: 'ok', badge: 'owns 51–80' } },
            packets: [{ path: ['k2', 'C'], label: 'clockwise', tone: 'data' }],
          },
          {
            title: 'Server D joins at position 65',
            caption: 'A fourth server is added. Hashing its name puts it at 65, between B (50) and C (80). Nothing else on the ring changes position.',
            show: ['D', 'k2-D', 'D-C'],
            hide: ['k2-C'],
            focus: ['D', 'B', 'C'],
            nodeState: { D: { tone: 'busy', badge: 'new' } },
          },
          {
            title: 'Only keys between B and D change owner',
            caption: 'D now owns positions 51 to 65, which used to belong to C. `cart:7` at 60 meets D first, so it moves to D. Keys at 66 to 80 still reach C first and stay there.',
            focus: ['k2', 'D', 'C'],
            activeEdges: ['k2-D'],
            nodeState: { D: { tone: 'ok', badge: 'owns 51–65' }, C: { badge: 'owns 66–80' } },
            packets: [{ path: ['k2', 'D'], label: 'clockwise', tone: 'data' }],
          },
          {
            title: 'C hands that slice to D',
            caption: 'Only one server gives up data: C copies the keys in 51 to 65 over to D. With `mod N`, every server would have been shuffling keys with every other server.',
            focus: ['C', 'D'],
            activeEdges: ['D-C'],
            nodeState: { C: { tone: 'busy', badge: 'sending 51–65' } },
            packets: [{ path: ['C', 'D'], label: 'keys 51–65', tone: 'data' }],
          },
          {
            title: 'Everyone else is untouched',
            caption: '`user:42` is still on B and `order:9` is still on A. A new server takes keys only from the server that follows it on the ring. On average that’s about 1/(N+1) of all keys: just the new server’s fair share.',
            focus: ['A', 'B', 'k1', 'k3', 'zero'],
            activeEdges: ['k1-B', 'k3-z', 'z-A'],
            nodeState: { A: { tone: 'ok', badge: 'unchanged' }, B: { tone: 'ok', badge: 'unchanged' } },
            inspect: [{ label: 'Ownership before → after', content: '81–99, 0–20 : A → A\n21–50       : B → B\n51–65       : C → D   (the only change)\n66–80       : C → C' }],
          },
          {
            title: 'Now server B leaves',
            caption: 'B is removed from the ring. Its arc, positions 21 to 50, now belongs to the next server clockwise, which is D.',
            hide: ['k1-B', 'B-k2'],
            show: ['k1-k2'],
            focus: ['B', 'k1', 'D'],
            nodeState: { B: { tone: 'error', badge: 'removed', note: 'no longer on the ring' }, D: { tone: 'ok', badge: 'owns 21–65' } },
          },
          {
            title: 'B’s keys walk on to D',
            caption: '`user:42` at 35 no longer meets B, so its walk continues to D at 65. Only B’s keys moved, like Imran’s stops going to the next dabbawala. A’s and C’s keys stayed put.',
            focus: ['k1', 'k2', 'D'],
            activeEdges: ['k1-k2', 'k2-D'],
            nodeState: { B: { tone: 'error', badge: 'removed' } },
            packets: [{ path: ['k1', 'k2', 'D'], label: 'clockwise', tone: 'data' }],
          },
          {
            title: 'The app’s next read goes to D',
            caption: 'The app hashes `user:42` to 35 as always, and the first server clockwise is now D. Say B crashed instead of retiring: D has never stored this key, so the read misses.',
            focus: ['app', 'D'],
            nodeState: { B: { tone: 'error', badge: 'removed' }, D: { tone: 'warn', badge: 'no user:42 yet' } },
            packets: [
              { path: ['app', 'D'], label: 'GET user:42' },
              { path: ['D', 'app'], label: 'miss', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Where does B’s data come from?',
            caption: 'If B is retired on purpose, it copies its keys to D before it leaves, and nothing misses. After a crash, a cache simply refills the misses from the database. A storage system keeps each key on the next few servers clockwise too, so D already holds a copy. Either way, only B’s keys were affected.',
            focus: ['B', 'D', 'app'],
            nodeState: { B: { tone: 'error', badge: 'removed' }, D: { tone: 'warn', badge: 'needs B’s keys' } },
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Adding one server to a cluster of N. The consistent hashing figures are averages; with one point per server the real number varies a lot.',
      columns: ['', '`hash mod N`', 'Consistent hashing'],
      rows: [
        ['Keys that move', 'About N/(N+1): most of them', 'About 1/(N+1): only the new server’s share'],
        ['Who sends data', 'Every server, to every other server', 'Only the server that follows each of the new server’s points'],
        ['Going from 10 to 11 servers', '~91% of keys move', '~9% of keys move'],
        ['Removing a server', 'Most keys move again', 'Only that server’s keys move'],
      ],
    },
    {
      kind: 'text',
      text: 'Back to the cricket final. Had Kabir’s caches been on a ring, the eleventh server would have taken about 9% of the keys on average.\n\n**On the ring, a new server takes only its own share, and every other key stays put.**',
    },
    {
      kind: 'think',
      question: 'With one position per server, server B fails and all of its keys move to D. What problem does that create, even though few keys moved?',
      answer:
        'D suddenly carries its own load **plus all of B’s**, while A and C get nothing extra. If the servers were evenly loaded before, D now has about twice the work and may be overwhelmed. It could fail in turn and push everything onto the next server. Moving few keys is good; dumping them all on one neighbor isn’t. Virtual nodes, next, fix this.',
    },
    { kind: 'heading', text: 'Uneven arcs and virtual nodes' },
    {
      kind: 'text',
      text: 'Hash positions are effectively random, so with one point per server the arcs come out uneven. One server can easily own half the ring while another owns a sliver, and its load follows its arc size.\n\nThe fix is **virtual nodes**: give every physical server many points on the ring by hashing variations of its name (`A#0`, `A#1`, `A#2`, …). Each server now owns many small arcs scattered around the circle. On the route, that’s each dabbawala covering a few short stretches instead of one long one, so several people share Imran’s stops when he quits. This helps in three ways:',
    },
    {
      kind: 'list',
      items: [
        '**Better balance.** The sum of many small random arcs is much closer to an even share than one big random arc. The more points per server, the closer the shares get, though it’s a statistical effect, not a guarantee.',
        '**Gentler failures and additions.** When a server leaves, its many small arcs are picked up by many different servers instead of one neighbor. A new server takes a little from everyone.',
        '**Weighting.** A machine with twice the capacity can be given twice as many points, so it owns about twice as much of the ring.',
      ],
    },
    {
      kind: 'text',
      text: 'The cost is a bigger lookup table (servers × points per server entries to keep sorted and search), and more, smaller pieces of data to track and move. That’s cheap next to the benefit, which is why practical systems almost always use virtual nodes. Cassandra, for example, exposes the number of tokens per node as a setting (`num_tokens`).',
    },
    { kind: 'heading', text: 'Try it' },
    {
      kind: 'text',
      text: 'The lab places 32 keys, `user:1` to `user:32`, on a real hash ring with 2³² positions. It starts with three servers, A, B and C, each with one point. Add and remove servers, and compare how many keys move on the ring with how many would move under `hash mod N`. Then raise the virtual nodes per server and watch the load bars even out.',
    },
    { kind: 'lab', lab: 'consistent-hashing' },
    { kind: 'heading', text: 'Where consistent hashing is used' },
    {
      kind: 'list',
      items: [
        '**Distributed caches.** Some cache clients spread keys over a pool of cache servers themselves ([Caching fundamentals](lesson:caching-fundamentals) covers caches in depth). Many memcached client libraries, for example, use a hash ring for this. Then adding a cache server sends only a small share of keys to a different server, instead of nearly all of them. Those keys start out as misses on their new server.',
        '**Dynamo-style databases.** Amazon’s 2007 Dynamo paper used a ring with virtual nodes and stored each key on the next few servers clockwise. Apache Cassandra and Riak partition data in a similar way (see the callout below).',
        '**Load balancing with affinity.** Sometimes you want the same user or key to keep reaching the same backend, for example because that backend’s local cache already holds the user’s data, while backends come and go. NGINX (`hash … consistent`) and HAProxy (`hash-type consistent`) both offer consistent hashing for this.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'From the Dynamo paper to Cassandra',
      text: 'Amazon’s 2007 Dynamo paper gives each server many points on the ring and copies each key to the next few servers clockwise, so one crashed server doesn’t lose the key ([Amazon’s Dynamo](https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html)). Cassandra uses the same design; its [documentation](https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html) notes that Cassandra 2.x used 256 tokens per node by default to keep data balanced.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Not the only option',
      text: 'Consistent hashing is one of several schemes with the "move few keys" property. **Rendezvous hashing** (highest random weight) scores every server for each key and picks the highest score; removing a server moves only its keys. Another common approach, from the sharding lesson, is a fixed number of logical partitions assigned to machines, as Redis Cluster does with its 16,384 hash slots.',
    },
  ],
  takeaways: [
    'With `hash mod N`, changing N moves about N/(N+1) of all keys: almost everything.',
    'Consistent hashing puts servers and keys on the same ring; a key belongs to the first server clockwise from it.',
    'Adding a server moves only the keys between it and the server before it, about 1/(N+1) of keys on average. Removing a server moves only its keys, like one dabbawala’s stops going to the next.',
    'With one point per server, arcs are uneven and a failed server’s load lands on one neighbor.',
    '**Virtual nodes** give each server many points: better balance, gentler failures, and weighting for bigger machines.',
    'It’s used in distributed caches, Dynamo-style databases such as Cassandra, and load balancers that need key affinity.',
  ],
  explainIt:
    'If I assign keys with `hash mod N`, adding or removing a server changes N and remaps almost every key, which means a huge data migration or a cache that suddenly misses everywhere. With consistent hashing, servers and keys are hashed onto the same ring, and each key belongs to the first server clockwise from it. Adding a server only takes the keys between it and its predecessor, roughly 1/(N+1) of them, and removing one only hands its keys to the next server. To avoid uneven arcs and a single neighbor absorbing a failed server’s load, I give each server many virtual nodes on the ring, which also lets bigger machines take a bigger share.',
  references: [
    {
      title: 'Amazon’s Dynamo',
      url: 'https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html',
      source: 'All Things Distributed (Werner Vogels)',
      note: 'The original paper, whose partitioning section shows consistent hashing with virtual nodes in a production database design. Advanced.',
    },
    {
      title: 'Dynamo',
      url: 'https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html',
      source: 'Apache Cassandra documentation',
      note: 'How Cassandra places data on a token ring, with diagrams of virtual nodes and replication.',
    },
    {
      title: 'Redis cluster specification',
      url: 'https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/',
      source: 'Redis documentation',
      note: 'The fixed hash-slot alternative to a ring, for comparison.',
    },
  ],
});
