import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

/* ---------- Shared nodes for the replica diagrams ---------- */

const mia: DiagramNode = {
  id: 'mia',
  label: 'Mia’s phone',
  sublabel: 'one user session',
  kind: 'mobile',
  x: 100,
  y: 200,
  w: 150,
  info: 'One user. Session guarantees are promises about what **one** user sees across their own sequence of requests.',
};

const app: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'routes reads',
  kind: 'server',
  x: 320,
  y: 200,
  info: 'Sends writes to the leader and spreads reads across the followers, as in the replication lesson.',
};

const leader: DiagramNode = {
  id: 'leader',
  label: 'Leader',
  sublabel: 'takes all writes',
  kind: 'database',
  x: 600,
  y: 70,
  w: 150,
  info: 'The replica that accepts writes and streams them to the followers.',
};

const f1: DiagramNode = {
  id: 'f1',
  label: 'Follower 1',
  sublabel: 'up to date',
  kind: 'database',
  x: 600,
  y: 200,
  w: 150,
  info: 'A follower that receives changes from the leader quickly.',
};

const f2: DiagramNode = {
  id: 'f2',
  label: 'Follower 2',
  sublabel: 'lagging',
  kind: 'database',
  x: 600,
  y: 330,
  w: 150,
  info: 'A follower that is a few seconds behind, perhaps because it is busy or further away. Replication lag like this is normal with asynchronous replication.',
};

const replicaEdges: DiagramEdge[] = [
  { id: 'm-a', from: 'mia', to: 'app' },
  { id: 'a-l', from: 'app', to: 'leader' },
  { id: 'a-f1', from: 'app', to: 'f1' },
  { id: 'a-f2', from: 'app', to: 'f2' },
  { id: 'l-f1', from: 'leader', to: 'f1', dashed: true },
  { id: 'l-f2', from: 'leader', to: 'f2', dashed: true, curve: -200 },
];

/* ---------- Read-your-writes diagram ---------- */

const ryFollower: DiagramNode = {
  ...f1,
  sublabel: 'lagging',
  info: 'A follower a few seconds behind the leader.',
};

const ryEdges: DiagramEdge[] = [
  { id: 'm-a', from: 'mia', to: 'app' },
  { id: 'a-l', from: 'app', to: 'leader' },
  { id: 'a-f1', from: 'app', to: 'f1' },
  { id: 'l-f1', from: 'leader', to: 'f1', dashed: true },
];

/* ---------- Quorum diagram ---------- */

const coordinator: DiagramNode = {
  id: 'coord',
  label: 'App server',
  sublabel: 'N=3, W=2, R=2',
  kind: 'server',
  x: 150,
  y: 200,
  w: 150,
  info: 'The client of the database. In leaderless systems, the client (or a coordinator node acting for it) sends each write and read to several replicas itself and counts the replies.',
};

const replicas: DiagramNode[] = [1, 2, 3].map((i) => ({
  id: `r${i}`,
  label: `Replica ${i}`,
  sublabel: 'holds price:sku-7',
  kind: 'database' as const,
  x: 620,
  y: 80 + (i - 1) * 120,
  w: 160,
  info: 'One of the N = 3 copies of the key. Every stored value carries a version number so readers can tell which copy is newer.',
}));

const quorumEdges: DiagramEdge[] = [1, 2, 3].map((i) => ({ id: `c-r${i}`, from: 'coord', to: `r${i}` }));

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'In [Database replication](lesson:database-replication) you saw replication lag: followers can be a little behind the leader. In [CAP and PACELC](lesson:cap-theorem-and-pacelc) you saw that keeping every copy perfectly in step costs latency and, during partitions, availability. So most systems allow some lag. The question becomes: **what exactly can a user see after a write?**\n\nA **consistency model** is the answer, written as a contract between the data store and the application. Stronger contracts are easier to program against and cost more. Weaker ones are cheaper and push more surprises up to your code and your users.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Consistency model', meaning: 'The rules about which values a read may return, given the writes that have happened.' },
        { term: 'Linearizability (strong consistency)', meaning: 'The system behaves as if there were one copy of the data: once a write is confirmed, every later read, by anyone, sees it or something newer.' },
        { term: 'Eventual consistency', meaning: 'If writes stop, all replicas eventually end up with the same value. Nothing is promised about what reads return in the meantime.' },
        { term: 'Session guarantees', meaning: 'Promises about what **one user** sees across their own requests: read-your-writes, monotonic reads, monotonic writes.' },
        { term: 'Causal consistency', meaning: 'If one write could have influenced another (a reply to a message), everyone sees them in that order.' },
        { term: 'Quorum', meaning: 'The number of replicas that must take part in a read or write for it to count.' },
      ],
    },
    { kind: 'heading', text: 'Strong consistency: as if there were one copy' },
    {
      kind: 'text',
      text: '**Linearizability** is the strongest single-object model. Every operation appears to happen at one instant somewhere between when it was sent and when it was confirmed, and everyone agrees on the order. In practice: once Asha’s transfer is confirmed, no one anywhere can read her old balance.\n\nThis is what you want for bank balances, usernames, inventory with a hard limit, and locks. The cost is coordination. Reads and writes must go through a leader or a majority of replicas, which adds latency, and as CAP showed, some requests must fail during a partition.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Three different "consistencies"',
      text: '"Strong consistency" is used loosely in the industry, so check what people mean. **Linearizability** is about how fresh single reads and writes are. **Serializability**, from [Transactions and ACID](lesson:transactions-and-acid), is about multi-step transactions behaving as if they ran one at a time. The **C in ACID** means your data always obeys its rules (such as "balance never negative"). They are separate guarantees.',
    },
    { kind: 'heading', text: 'Eventual consistency: they will agree, someday' },
    {
      kind: 'text',
      text: 'At the other end, **eventual consistency** only promises convergence: stop writing, wait long enough, and every replica will hold the same value. It says nothing about how long "eventually" is, or what a read returns before then. DNS works like this: after you change a record, resolvers around the world keep serving the old answer until their cached copy expires.\n\nIt is a fine contract for like counts, view counters and recommendation lists, where a slightly old number hurts no one. On its own, though, it allows some genuinely confusing behavior, as the next diagram shows.',
    },
    { kind: 'heading', text: 'Session guarantees: making it make sense for one user' },
    {
      kind: 'text',
      text: 'Most user complaints about stale data are about **their own** experience: "I saved it and it’s gone", "the comment was there and then it vanished". A set of cheaper guarantees, scoped to one user’s session, fixes exactly these. Here is the vanishing comment.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A comment that appears, then disappears',
        width: 800,
        height: 400,
        nodes: [mia, app, leader, f1, f2],
        edges: replicaEdges,
        steps: [
          {
            title: 'A new comment reaches the leader',
            caption: 'Leo has just posted comment #7 on a post. The leader has it; neither follower does yet.',
            focus: ['leader', 'f1', 'f2'],
            nodeState: { leader: { tone: 'ok', badge: 'has #7' }, f1: { badge: 'no #7' }, f2: { badge: 'no #7' } },
            inspect: [{ label: 'Write on the leader', content: "INSERT INTO comments (id, post_id, author, body)\nVALUES (7, 9, 'leo', 'Great photo');" }],
          },
          {
            title: 'Follower 1 catches up, follower 2 lags',
            caption: 'The change streams to follower 1 almost at once. Follower 2 is a couple of seconds behind.',
            focus: ['leader', 'f1', 'f2'],
            activeEdges: ['l-f1'],
            nodeState: { leader: { badge: 'has #7' }, f1: { tone: 'ok', badge: 'has #7' }, f2: { tone: 'warn', badge: '~2 s behind' } },
            packets: [{ path: ['leader', 'f1'], label: 'comment #7', tone: 'data' }],
          },
          {
            title: 'Mia opens the post',
            caption: 'Mia’s phone asks the app server for the post and its comments.',
            focus: ['mia', 'app'],
            activeEdges: ['m-a'],
            packets: [{ path: ['mia', 'app'], label: 'GET /posts/9' }],
          },
          {
            title: 'The read goes to follower 1',
            caption: 'The app spreads reads over the followers. This one happens to go to follower 1.',
            focus: ['app', 'f1'],
            activeEdges: ['a-f1'],
            nodeState: { f2: { tone: 'warn', badge: '~2 s behind' } },
            packets: [{ path: ['app', 'f1'], label: 'SELECT …' }],
          },
          {
            title: 'Mia sees comment #7',
            caption: 'Follower 1 has the comment, so Mia sees it on the page.',
            focus: ['mia', 'app', 'f1'],
            activeEdges: ['a-f1', 'm-a'],
            nodeState: { mia: { tone: 'ok', badge: 'sees #7' }, f2: { tone: 'warn', badge: '~2 s behind' } },
            packets: [{ path: ['f1', 'app', 'mia'], label: '7 comments', tone: 'response' }],
          },
          {
            title: 'Mia refreshes; the read goes to follower 2',
            caption: 'A second later Mia pulls to refresh. This time the app sends the read to follower 2.',
            focus: ['mia', 'app', 'f2'],
            activeEdges: ['m-a', 'a-f2'],
            nodeState: { f2: { tone: 'warn', badge: '~1 s behind' } },
            packets: [{ path: ['mia', 'app', 'f2'], label: 'GET /posts/9' }],
          },
          {
            title: 'The comment is gone',
            caption: 'Follower 2 has not received comment #7 yet, so Mia now sees **older** data than she saw a second ago. Time appears to go backwards. This breaks **monotonic reads**.',
            focus: ['mia', 'app', 'f2'],
            activeEdges: ['m-a', 'a-f2'],
            nodeState: { mia: { tone: 'error', badge: 'no #7' }, f2: { tone: 'warn', badge: 'no #7' } },
            packets: [{ path: ['f2', 'app', 'mia'], label: '6 comments', tone: 'error' }],
          },
          {
            title: 'Eventually, follower 2 catches up',
            caption: 'Moments later follower 2 receives the comment and all replicas agree. That is all eventual consistency promises. It did not stop Mia from seeing the comment vanish in between.',
            focus: ['leader', 'f2'],
            activeEdges: ['l-f2'],
            nodeState: { f2: { tone: 'ok', badge: 'has #7' } },
            packets: [{ path: ['leader', 'f2'], label: 'comment #7', tone: 'data' }],
          },
          {
            title: 'The fix: same user, same replica',
            caption: 'To guarantee monotonic reads, send each user’s reads to the same replica, for example by choosing it from a hash of the user id. Mia then always reads from follower 1 and never sees time go backwards. (If that replica fails, she must be moved carefully.)',
            focus: ['mia', 'app', 'f1'],
            activeEdges: ['m-a', 'a-f1'],
            nodeState: { app: { tone: 'ok', badge: 'mia → f1' } },
            packets: [{ path: ['mia', 'app', 'f1'], label: 'GET /posts/9' }],
            inspect: [{ label: 'Sticky replica choice', content: 'replica = followers[hash(user_id) % followers.length]\n// Mia (user 1180) → follower 1, every time' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A different surprise happens when the user is the one who wrote the data. Mia updates her bio, and the very next page load reads from a follower that has not received it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Read-your-writes: “I saved it and it’s gone”',
        width: 800,
        height: 400,
        nodes: [mia, app, leader, ryFollower],
        edges: ryEdges,
        steps: [
          {
            title: 'Mia saves a new bio',
            caption: 'Mia edits her profile and taps Save.',
            focus: ['mia', 'app'],
            activeEdges: ['m-a'],
            packets: [{ path: ['mia', 'app'], label: 'PUT /me/bio' }],
            inspect: [{ label: 'HTTP request', content: 'PUT /me/bio HTTP/1.1\nContent-Type: application/json\n\n{ "bio": "Climber. Coffee. Maps." }' }],
          },
          {
            title: 'The app writes to the leader',
            caption: 'Writes always go to the leader.',
            focus: ['app', 'leader'],
            activeEdges: ['a-l'],
            packets: [{ path: ['app', 'leader'], label: 'UPDATE …' }],
            inspect: [{ label: 'SQL', content: "UPDATE users\nSET bio = 'Climber. Coffee. Maps.'\nWHERE id = 1180;" }],
          },
          {
            title: 'Confirmed',
            caption: 'The leader commits the change and the app tells Mia it worked.',
            focus: ['mia', 'app', 'leader'],
            activeEdges: ['a-l', 'm-a'],
            nodeState: { leader: { tone: 'ok', badge: 'new bio' }, mia: { tone: 'ok', badge: '200 OK' } },
            packets: [
              { path: ['leader', 'app'], label: 'UPDATE 1', tone: 'data' },
              { path: ['app', 'mia'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Replication is still in flight',
            caption: 'The change is on its way to the follower, but asynchronous replication means it has not arrived yet.',
            focus: ['leader', 'f1'],
            activeEdges: ['l-f1'],
            nodeState: { leader: { badge: 'new bio' }, f1: { tone: 'warn', badge: 'old bio' } },
          },
          {
            title: 'Mia’s profile page reloads from the follower',
            caption: 'The app shows Mia her profile and, as usual, reads it from a follower.',
            focus: ['mia', 'app', 'f1'],
            activeEdges: ['m-a', 'a-f1'],
            nodeState: { f1: { tone: 'warn', badge: 'old bio' } },
            packets: [{ path: ['mia', 'app', 'f1'], label: 'GET /me' }],
          },
          {
            title: 'Her edit seems to have vanished',
            caption: 'The follower returns the **old** bio. Mia assumes the save failed and types it again. This breaks **read-your-writes**: a user should always see their own confirmed changes.',
            focus: ['mia', 'app', 'f1'],
            activeEdges: ['m-a', 'a-f1'],
            nodeState: { mia: { tone: 'error', badge: 'old bio?' } },
            packets: [{ path: ['f1', 'app', 'mia'], label: 'old bio', tone: 'error' }],
          },
          {
            title: 'The fix: read your own recent writes from the leader',
            caption: 'One common approach: for data the user just changed (or for a short window after any write), the app reads from the leader. Another: remember how far the log had got at Mia’s write, and only read from a follower that has reached it.',
            focus: ['mia', 'app', 'leader'],
            activeEdges: ['m-a', 'a-l'],
            nodeState: { leader: { tone: 'ok', badge: 'new bio' }, mia: { tone: 'ok', badge: 'new bio' } },
            packets: [{ path: ['app', 'leader'], label: 'SELECT …' }],
            inspect: [{ label: 'Routing rule (sketch)', content: 'if (now - user.lastWriteAt < 10_000) {\n  readFrom(leader)      // recent writer: be safe\n} else {\n  readFrom(anyFollower) // cheap, maybe slightly old\n}' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The main session guarantees, plus one closely related guarantee (consistent prefix) that applies to every reader:',
    },
    {
      kind: 'list',
      items: [
        '**Read-your-writes**: after you write something, your own later reads include it. (Other users may still see the old value for a while.)',
        '**Monotonic reads**: once you have seen a value, you never later see an older one. Time does not go backwards for you.',
        '**Monotonic writes**: your writes are applied in the order you made them, everywhere. If you create a document and then rename it, no replica applies the rename to a document that does not exist yet.',
        '**Consistent prefix**: if writes happened in a certain order, readers see them in that order, never a later one without the earlier ones. In a chat, nobody sees the answer "3 pm" appear before the question "What time is the meeting?".',
      ],
    },
    { kind: 'heading', text: 'Causal consistency' },
    {
      kind: 'text',
      text: 'Session guarantees protect one user. **Causal consistency** protects cause and effect across users. If one write could have been influenced by another, because its author had seen it, then everyone must see them in that order.\n\nAna posts "Lost my keys". Later she posts "Found them". Bo sees that and replies "Glad you found them". Under causal consistency, nobody can see Bo’s reply without also seeing "Found them", because the reply depends on it. Meanwhile, two **unrelated** posts by strangers can appear in different orders to different readers, and that is allowed.\n\nBecause it only orders writes that are related, causal consistency does not need every operation to coordinate across all replicas the way linearizability does, so it can be offered with much lower latency. The catch is that the system must track which writes depend on which, using techniques covered in [Time, clocks and ordering](lesson:time-clocks-and-ordering).',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'MongoDB offers causally consistent sessions, with guarantees such as "writes follow reads": a write is ordered after the data its author had already read ([documentation](https://www.mongodb.com/docs/manual/core/causal-consistency-read-write-concerns/)). Its docs say the full set of guarantees holds only with its "majority" settings, where most replicas must confirm the data first.',
    },
    {
      kind: 'think',
      question: 'Is read-your-writes enough to stop Bo’s reply from appearing before Ana’s "Found them" for a third user, Cy?',
      answer:
        'No. Read-your-writes only promises that **Bo** sees **Bo’s** writes. Cy may read Bo’s reply from a replica that has it, while that replica (or another one Cy reads from) has not yet received Ana’s post. Preventing that needs **causal** consistency, which orders related writes for every reader, not just for their author.',
    },
    { kind: 'heading', text: 'Quorums: tuning consistency with N, W and R' },
    {
      kind: 'text',
      text: 'Some databases, in the style of Amazon’s Dynamo design, have no single leader. The client sends every write to all the replicas of a key and every read to several of them. Three numbers control the behavior:\n\n**N** is how many replicas hold each key. **W** is how many must confirm a write before it counts. **R** is how many must answer a read. Each stored value carries a **version** so the reader can tell which reply is newest.\n\nCassandra, for example, lets the application pick per request: consistency level `ONE` waits for a single replica, and `QUORUM` waits for a majority (with N = 3, that is 2).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A quorum write and read with N = 3, W = 2, R = 2',
        width: 800,
        height: 400,
        nodes: [coordinator, ...replicas],
        edges: quorumEdges,
        steps: [
          {
            title: 'Three copies, all at version 1',
            caption: 'The price of product sku-7 is stored on N = 3 replicas. All of them hold version 1: $20.',
            focus: ['coord', 'r1', 'r2', 'r3'],
            nodeState: { r1: { badge: 'v1: $20' }, r2: { badge: 'v1: $20' }, r3: { badge: 'v1: $20' } },
          },
          {
            title: 'Write version 2 to all three',
            caption: 'The app writes a new price, $25, as version 2 and sends it to all three replicas at once. Replica 3 is briefly unreachable and misses it.',
            focus: ['coord', 'r1', 'r2', 'r3'],
            activeEdges: ['c-r1', 'c-r2', 'c-r3'],
            nodeState: { r3: { tone: 'warn', badge: 'v1: $20' } },
            packets: [
              { path: ['coord', 'r1'], label: 'v2: $25' },
              { path: ['coord', 'r2'], label: 'v2: $25' },
              { path: ['coord', 'r3'], label: 'v2: $25', tone: 'error' },
            ],
          },
          {
            title: 'Two confirmations: W reached',
            caption: 'Replicas 1 and 2 store version 2 and confirm. W = 2, so the write is a success, even though replica 3 still holds the old value.',
            focus: ['coord', 'r1', 'r2'],
            activeEdges: ['c-r1', 'c-r2'],
            nodeState: {
              coord: { tone: 'ok', badge: '2 of 2 acks' },
              r1: { tone: 'ok', badge: 'v2: $25' },
              r2: { tone: 'ok', badge: 'v2: $25' },
              r3: { tone: 'warn', badge: 'v1: $20' },
            },
            packets: [
              { path: ['r1', 'coord'], label: 'ok', tone: 'response' },
              { path: ['r2', 'coord'], label: 'ok', tone: 'response' },
            ],
          },
          {
            title: 'A read asks two replicas',
            caption: 'Later, a read needs R = 2 answers. It happens to ask replicas 2 and 3, including the stale one.',
            focus: ['coord', 'r2', 'r3'],
            activeEdges: ['c-r2', 'c-r3'],
            nodeState: { r1: { badge: 'v2: $25' }, r2: { badge: 'v2: $25' }, r3: { tone: 'warn', badge: 'v1: $20' } },
            packets: [
              { path: ['coord', 'r2'], label: 'get sku-7' },
              { path: ['coord', 'r3'], label: 'get sku-7' },
            ],
          },
          {
            title: 'Pick the newest version',
            caption: 'The replies disagree. The reader keeps the one with the higher version, so it returns $25. The stale copy was outvoted.',
            focus: ['coord', 'r2', 'r3'],
            activeEdges: ['c-r2', 'c-r3'],
            nodeState: { coord: { tone: 'ok', badge: 'returns v2' }, r3: { tone: 'warn', badge: 'v1: $20' } },
            packets: [
              { path: ['r2', 'coord'], label: 'v2: $25', tone: 'data' },
              { path: ['r3', 'coord'], label: 'v1: $20', tone: 'data' },
            ],
            inspect: [{ label: 'Replies', content: 'replica 2 → version 2, $25   ← newest, returned\nreplica 3 → version 1, $20' }],
          },
          {
            title: 'Why it always works here: overlap',
            caption: 'W + R = 4, more than N = 3. Any 2 replicas that took the write and any 2 that answer a read must share at least one replica, so every read includes at least one copy of the latest acknowledged write.',
            focus: ['coord', 'r1', 'r2', 'r3'],
            inspect: [{ label: 'Every possible read set', content: 'write landed on {1, 2}\nread {1, 2} → includes 1 and 2\nread {1, 3} → includes 1\nread {2, 3} → includes 2\nNo read set misses the write.' }],
          },
          {
            title: 'Read repair',
            caption: 'Having noticed replica 3 is behind, the reader can send it the newer value. Dynamo-style systems call this **read repair**; background processes also compare replicas to fix copies that are rarely read.',
            focus: ['coord', 'r3'],
            activeEdges: ['c-r3'],
            nodeState: { r3: { tone: 'ok', badge: 'v2: $25' } },
            packets: [{ path: ['coord', 'r3'], label: 'v2: $25', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Common settings for N = 3. W + R > N gives overlapping read and write sets.',
      columns: ['Setting', 'W + R > N?', 'Effect'],
      rows: [
        ['W = 2, R = 2', 'Yes (4 > 3)', 'Balanced. Tolerates one slow or failed replica for both reads and writes.'],
        ['W = 3, R = 1', 'Yes (4 > 3)', 'Fast reads, but a write fails if any one replica is down.'],
        ['W = 1, R = 3', 'Yes (4 > 3)', 'Fast writes, but a read fails if any one replica is down.'],
        ['W = 1, R = 1', 'No (2 < 3)', 'Fastest and most available, but a read can miss the latest write: eventual consistency.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Simplified: the edge cases',
      text: 'W + R > N guarantees overlap only in the simple model above. Real systems have gaps. With a **sloppy quorum**, when the usual replicas are unreachable, writes are accepted by other nodes and handed back later (hinted handoff), so the read and write sets may not overlap. Two clients writing **at the same time** can produce conflicting versions. A write that reached fewer than W replicas reports failure but may still be on some of them and show up in later reads. So quorums make stale reads much rarer, but they do not on their own make a system linearizable.',
    },
    { kind: 'heading', text: 'Choosing per feature' },
    {
      kind: 'text',
      text: 'You rarely pick one model for a whole application. Different features can tolerate different surprises, and stronger guarantees cost latency and availability, so give each feature the weakest model that still feels correct to users.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Per request, with a price tag',
      text: 'Amazon DynamoDB reads are eventually consistent by default. Setting `ConsistentRead` to true returns the latest data but costs twice as much ([documentation](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html)).',
    },
    {
      kind: 'table',
      columns: ['Feature', 'Model', 'Why'],
      rows: [
        ['Bank balance, payments', 'Strong (linearizable), with transactions', 'Showing or acting on an old balance can lose money.'],
        ['Username sign-up', 'Strong', 'Two people must never both get "sam".'],
        ['Editing your own profile', 'Read-your-writes', 'You must see your change; others can see it a moment later.'],
        ['Comment threads', 'Monotonic reads, consistent prefix', 'Comments should not vanish or appear out of order.'],
        ['Chat replies', 'Causal', 'A reply must never appear before the message it answers.'],
        ['Like counts, view counters', 'Eventual', 'Being off by a few for a second harms no one.'],
      ],
    },
    {
      kind: 'table',
      caption: 'Summary, roughly from strongest to weakest.',
      columns: ['Model', 'Promise', 'What it prevents', 'Typical cost'],
      rows: [
        ['Linearizable', 'Behaves like a single copy', 'Any stale read after a confirmed write', 'Coordination on every operation; unavailable on the minority side of a partition'],
        ['Causal', 'Related writes are seen in order by everyone', 'Replies before the message they answer', 'Tracking dependencies between writes'],
        ['Session guarantees', 'One user’s view makes sense', 'Lost own edits, vanishing data, out-of-order own writes', 'Sticky routing or tracking each session’s position'],
        ['Eventual', 'Replicas converge once writes stop', 'Permanent disagreement', 'Almost none, but the app must tolerate surprises'],
      ],
    },
  ],
  takeaways: [
    'A consistency model is a contract about what reads may return after writes; stronger contracts cost latency and availability.',
    '**Linearizability** behaves like one copy of the data; **eventual consistency** only promises that replicas converge someday.',
    '**Session guarantees** (read-your-writes, monotonic reads, monotonic writes) and **consistent prefix** fix the most visible user-facing anomalies cheaply.',
    '**Causal consistency** keeps cause before effect for every reader, such as replies after the messages they answer.',
    'With quorums, **W + R > N** makes read and write sets overlap so reads see the latest acknowledged write in the simple model; sloppy quorums and concurrent writes are exceptions.',
    'Choose per feature: strong for money and uniqueness, session or causal for user-facing content, eventual for counters.',
  ],
  explainIt:
    'With replication, the question is what a read can return after a write. Linearizability makes the system behave like a single copy, which I would use for balances and usernames, but it needs coordination and costs latency. Eventual consistency only promises that replicas converge, which is fine for like counts. In between are session guarantees. I would get read-your-writes by reading a user’s recent changes from the leader, and monotonic reads by pinning a user to one replica. Causal consistency fits things like chat replies. In a leaderless store I would tune N, W and R so that W + R > N, which makes reads overlap the latest acknowledged write in the normal case.',
  references: [
    {
      title: 'Consistency Models',
      url: 'https://jepsen.io/consistency/models',
      source: 'Jepsen',
      note: 'A clickable map of consistency models and what each one forbids. Intermediate to advanced.',
    },
    {
      title: 'Causal Consistency and Read and Write Concerns',
      url: 'https://www.mongodb.com/docs/manual/core/causal-consistency-read-write-concerns/',
      source: 'MongoDB documentation',
      note: 'Session guarantees in a real database, with a table of which settings provide which guarantee.',
    },
    {
      title: 'DynamoDB read consistency',
      url: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html',
      source: 'AWS documentation',
      note: 'Eventually versus strongly consistent reads as a per-request option, and what each costs.',
    },
    {
      title: 'Amazon’s Dynamo',
      url: 'https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html',
      source: 'All Things Distributed (Werner Vogels)',
      note: 'Where N, R and W, sloppy quorums and hinted handoff come from. Advanced.',
    },
  ],
});
