import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

// ---------- Last-write-wins diagram ----------

const alice: DiagramNode = { id: 'alice', label: 'Alice', kind: 'user', x: 100, y: 80, info: 'A user editing a document title.' };
const bob: DiagramNode = { id: 'bob', label: 'Bob', kind: 'user', x: 100, y: 300, info: 'Another user. He reads Alice’s change and then makes his own, so his write really does come later.' };
const replicaX: DiagramNode = {
  id: 'rx',
  label: 'Replica X',
  sublabel: 'clock 3 s fast',
  kind: 'database',
  x: 430,
  y: 80,
  w: 150,
  info: 'A database replica whose clock runs 3 seconds ahead of real time. It does not know this; as far as it can tell, its clock is correct.',
};
const replicaY: DiagramNode = {
  id: 'ry',
  label: 'Replica Y',
  sublabel: 'clock correct',
  kind: 'database',
  x: 430,
  y: 300,
  w: 150,
  info: 'A replica with an accurate clock. Both replicas accept writes and resolve conflicts with **last write wins**: the value with the highest timestamp is kept.',
};

const lwwEdges: DiagramEdge[] = [
  { id: 'a-x', from: 'alice', to: 'rx' },
  { id: 'b-y', from: 'bob', to: 'ry' },
  { id: 'x-y', from: 'rx', to: 'ry' },
];

// ---------- Logical clock diagrams (shared layout) ----------

const p1: DiagramNode = { id: 'p1', label: 'P1', sublabel: 'process 1', kind: 'server', x: 130, y: 160, info: 'A process (a server or service) that keeps its own logical clock. It never looks at the wall clock.' };
const p2: DiagramNode = { id: 'p2', label: 'P2', sublabel: 'process 2', kind: 'server', x: 400, y: 160, info: 'A second process. It only learns about P1’s events through messages.' };
const p3: DiagramNode = { id: 'p3', label: 'P3', sublabel: 'process 3', kind: 'server', x: 670, y: 160, info: 'A third process. It never talks to P1 directly.' };
const clockEdges: DiagramEdge[] = [
  { id: 'p1-p2', from: 'p1', to: 'p2' },
  { id: 'p2-p3', from: 'p2', to: 'p3' },
];

// ---------- TrueTime diagram ----------

const client: DiagramNode = { id: 'client', label: 'Client', kind: 'service', x: 110, y: 160, info: 'An application committing a transaction to a Spanner-style database.' };
const leader: DiagramNode = {
  id: 'leader',
  label: 'DB leader',
  sublabel: 'commits writes',
  kind: 'database',
  x: 400,
  y: 160,
  w: 150,
  info: 'The replica that coordinates this commit. It picks the commit timestamp and decides when the commit becomes visible.',
};
const truetime: DiagramNode = {
  id: 'tt',
  label: 'TrueTime',
  sublabel: 'GPS + atomic clocks',
  kind: 'clock',
  x: 680,
  y: 160,
  w: 170,
  info: 'Google’s time service, described in the 2012 Spanner paper. Instead of one timestamp it returns an interval that is guaranteed to contain the true time.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'On one machine, "which happened first?" is easy: look at the clock, or at the order of lines in the log. Across machines it is surprisingly hard. Every server has its own clock, and no two of them agree exactly.\n\nSuppose the payment service’s clock runs 50 ms ahead of the order service’s. Merge their logs to debug a checkout, and "card charged for order 1001" appears **before** "order 1001 created". That cannot be right: the charge came after the order.\n\nThis matters whenever a system orders events by time: deciding which of two conflicting writes to keep, ordering log lines from different services, or expiring a lock. A **wall clock** is the ordinary time-of-day clock on each machine. This lesson shows why wall clocks cannot be trusted for ordering. It then covers **logical clocks**, which order events without looking at the time at all.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Clock skew', meaning: 'The difference between two machines’ clocks at the same moment.' },
        { term: 'Clock drift', meaning: 'A clock running slightly too fast or too slow, so skew grows over time unless corrected.' },
        { term: 'Happens-before', meaning: 'The relation "event a could have influenced event b", written a → b. If neither could have influenced the other, they are **concurrent**.' },
        { term: 'Lamport clock', meaning: 'A single counter per process that gives every event a number consistent with happens-before.' },
        { term: 'Vector clock', meaning: 'One counter per process, carried as a list. Comparing two vectors tells you whether events are ordered or concurrent.' },
      ],
    },
    { kind: 'heading', text: 'Why wall clocks disagree' },
    {
      kind: 'list',
      items: [
        '**Drift.** Server clocks are driven by quartz crystals whose speed varies with temperature and manufacturing. A figure often used for planning is up to about 200 parts per million, which is about 17 seconds a day if the clock is never corrected.',
        '**Imperfect synchronization.** **NTP** (Network Time Protocol) regularly corrects each clock against time servers, but it can only be as accurate as the network allows. Typical results range from well under a millisecond on a good local network to tens of milliseconds across the internet, and worse when networks are congested.',
        '**Jumps.** When a clock is far off, NTP may **step** it to the right time instead of gradually slowing or speeding it. A step can move the clock **backwards**, so a later event can get an earlier timestamp on the same machine. Generators of [time-ordered ids](lesson:unique-id-generation) must handle this.',
        '**Leap seconds.** Now and then, an extra second has been added to world time (UTC) to match the Earth’s rotation. Some machines repeat a second. Others run their clock slightly slow for hours to absorb it.',
        '**Pauses.** A virtual machine can be paused for seconds, and a process can stall in a garbage-collection pause, as described in [Consensus](lesson:consensus-and-leader-election). When it resumes, it may act on a time it read before the pause.',
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Measure durations with a monotonic clock',
      text: 'Operating systems provide two clocks. The **time-of-day clock** tells you the date and can jump. The **monotonic clock** only ever moves forward and is meant for measuring elapsed time (`clock_gettime(CLOCK_MONOTONIC)`, `System.nanoTime()` in Java, `performance.now()` in browsers). Use it for timeouts and latency measurements, never the time of day.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'The leap second that broke DNS lookups',
      text: 'On January 1, 2017, a leap second made clocks step back by a second. A Cloudflare DNS program subtracted two time-of-day readings, got a **negative** duration, and some DNS lookups failed for several hours.',
    },
    { kind: 'heading', text: 'When a later write loses' },
    {
      kind: 'text',
      text: 'Some databases resolve conflicting writes with **last write wins (LWW)**: each write is stamped with the clock of the replica that accepted it, and the highest timestamp is kept. It is simple, but watch what one fast clock does.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A 3-second skew silently drops a write',
        width: 800,
        height: 380,
        nodes: [alice, bob, replicaX, replicaY],
        edges: lwwEdges,
        steps: [
          {
            title: 'Alice writes through Replica X',
            caption: 'At real time 10:00:00.000, Alice sets the title to "Draft". Replica X’s clock reads 10:00:03.000, because it is 3 seconds fast, so that is the timestamp it stores.',
            focus: ['alice', 'rx'],
            activeEdges: ['a-x'],
            nodeState: { rx: { tone: 'ok', badge: '"Draft"', note: 'ts 10:00:03.000' } },
            packets: [{ path: ['alice', 'rx'], label: 'title = "Draft"' }],
            inspect: [{ label: 'Stored on X', content: 'key:   doc:7:title\nvalue: "Draft"\nts:    10:00:03.000   (real time 10:00:00.000)' }],
          },
          {
            title: 'X replicates to Y',
            caption: 'Replica X sends the write, with its timestamp, to Replica Y. Y stores it as is.',
            focus: ['rx', 'ry'],
            activeEdges: ['x-y'],
            nodeState: { rx: { badge: '"Draft"', note: 'ts 10:00:03.000' }, ry: { badge: '"Draft"', note: 'ts 10:00:03.000' } },
            packets: [{ path: ['rx', 'ry'], label: '"Draft" @ :03.000', tone: 'data' }],
          },
          {
            title: 'Bob reads "Draft"',
            caption: 'Bob opens the document through Replica Y and sees Alice’s title. Whatever he writes next is a response to it.',
            focus: ['bob', 'ry'],
            activeEdges: ['b-y'],
            nodeState: { rx: { badge: '"Draft"' }, ry: { badge: '"Draft"', note: 'ts 10:00:03.000' } },
            packets: [{ path: ['ry', 'bob'], label: '"Draft"', tone: 'response' }],
          },
          {
            title: 'Bob writes "Final", one second later',
            caption: 'At real time 10:00:01.000, a full second after Alice, Bob changes the title to "Final". Replica Y’s clock is correct, so it stamps the write 10:00:01.000.',
            focus: ['bob', 'ry'],
            activeEdges: ['b-y'],
            nodeState: { rx: { badge: '"Draft"' }, ry: { tone: 'busy', badge: 'compare', note: 'new ts 10:00:01.000' } },
            packets: [{ path: ['bob', 'ry'], label: 'title = "Final"' }],
          },
          {
            title: 'Last write wins picks the wrong one',
            caption: 'Y compares timestamps: 10:00:01.000 is lower than 10:00:03.000, so by the LWW rule "Draft" is the newer value and Bob’s write is discarded. Bob may even have received a success reply.',
            focus: ['ry'],
            nodeState: { rx: { badge: '"Draft"' }, ry: { tone: 'error', badge: '"Draft" kept', note: '"Final" discarded' } },
            inspect: [{ label: 'LWW decision on Y', content: '"Draft"  ts 10:00:03.000   <- highest, kept\n"Final"  ts 10:00:01.000   <- dropped\n\nreal order: "Draft" first, "Final" second' }],
          },
          {
            title: 'Everyone sees the older value',
            caption: 'Both replicas now say "Draft". The write that really happened last is gone, with no error anywhere. The order of the timestamps did not match the order of events.',
            focus: ['rx', 'ry', 'bob'],
            nodeState: { rx: { tone: 'error', badge: '"Draft"' }, ry: { tone: 'error', badge: '"Draft"' }, bob: { tone: 'warn', note: 'his edit vanished' } },
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'If NTP keeps the clocks within, say, 5 ms of each other, is last write wins safe?',
      answer:
        'Only for writes more than about 5 ms apart. Two writes closer together than the skew can be ordered either way, and a clock step or a paused VM can make the skew much larger for a while. LWW is acceptable when losing one of two near-simultaneous writes is fine (a "last seen online" time, a cache entry). For data where every write matters, use a method that detects concurrent writes, like the vector clocks below, or avoid the conflict by sending all writes for a key to one leader.',
    },
    { kind: 'heading', text: 'Happens-before: ordering without time' },
    {
      kind: 'text',
      text: 'In 1978 Leslie Lamport pointed out that what we usually need is not the time but **causality**: could event a have influenced event b? He defined **happens-before** (a → b) with three rules:\n\n1. If a and b happen in the same process and a comes first, then a → b.\n2. If a is sending a message and b is receiving that same message, then a → b.\n3. If a → b and b → c, then a → c.\n\nIf neither a → b nor b → a, the events are **concurrent**: neither could have known about the other, whatever the clocks say. In the example above, Bob read "Draft" before writing "Final", so Alice’s write → Bob’s write. A correct system must keep "Final".',
    },
    { kind: 'heading', text: 'Lamport clocks' },
    {
      kind: 'text',
      text: 'A **Lamport clock** is one integer counter per process, with two rules. **Before each event** (including sending a message), add 1 to the counter, and attach the counter to any message you send. **When a message arrives**, set the counter to max(your counter, the message’s counter) + 1. Step through three processes exchanging two messages.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Lamport clocks across three processes',
        width: 800,
        height: 300,
        nodes: [p1, p2, p3],
        edges: clockEdges,
        steps: [
          {
            title: 'Every counter starts at 0',
            caption: 'Each process keeps its own counter. Nothing has happened yet.',
            nodeState: { p1: { badge: 'C = 0' }, p2: { badge: 'C = 0' }, p3: { badge: 'C = 0' } },
          },
          {
            title: 'P1 has a local event (a)',
            caption: 'P1 does some work, say writing a record. Every event increments the counter first, so event a gets timestamp 1.',
            focus: ['p1'],
            nodeState: { p1: { tone: 'busy', badge: 'C = 1', note: 'a: local event @1' }, p2: { badge: 'C = 0' }, p3: { badge: 'C = 0' } },
            inspect: [{ label: 'P1', content: 'rule: before an event, C = C + 1\nC: 0 -> 1\nevent a stamped 1' }],
          },
          {
            title: 'P1 sends message m1 to P2',
            caption: 'Sending is also an event, so P1 increments to 2 and attaches 2 to the message.',
            focus: ['p1', 'p2'],
            activeEdges: ['p1-p2'],
            nodeState: { p1: { tone: 'busy', badge: 'C = 2', note: 'send m1 @2' }, p2: { badge: 'C = 0' }, p3: { badge: 'C = 0' } },
            packets: [{ path: ['p1', 'p2'], label: 'm1 (C=2)', tone: 'event' }],
            inspect: [{ label: 'Message m1', content: '{ "from": "P1", "lamport": 2, "body": "..." }' }],
          },
          {
            title: 'Meanwhile, P3 has a local event (x)',
            caption: 'P3 knows nothing about P1. Its own counter goes from 0 to 1, so event x gets timestamp 1.',
            focus: ['p3'],
            nodeState: { p1: { badge: 'C = 2' }, p2: { badge: 'C = 0' }, p3: { tone: 'busy', badge: 'C = 1', note: 'x: local event @1' } },
          },
          {
            title: 'P2 receives m1',
            caption: 'P2’s counter is 0 and the message says 2. P2 jumps ahead: max(0, 2) + 1 = 3. Now the receive is numbered after the send, as causality requires.',
            focus: ['p2'],
            nodeState: { p1: { badge: 'C = 2' }, p2: { tone: 'busy', badge: 'C = 3', note: 'receive m1 @3' }, p3: { badge: 'C = 1' } },
            inspect: [{ label: 'P2', content: 'rule: on receive, C = max(C, msg) + 1\nC = max(0, 2) + 1 = 3' }],
          },
          {
            title: 'P2 sends m2 to P3',
            caption: 'Another event: P2 increments to 4 and attaches 4.',
            focus: ['p2', 'p3'],
            activeEdges: ['p2-p3'],
            nodeState: { p1: { badge: 'C = 2' }, p2: { tone: 'busy', badge: 'C = 4', note: 'send m2 @4' }, p3: { badge: 'C = 1' } },
            packets: [{ path: ['p2', 'p3'], label: 'm2 (C=4)', tone: 'event' }],
          },
          {
            title: 'P3 receives m2',
            caption: 'P3’s counter is 1 and the message says 4: max(1, 4) + 1 = 5. P3’s clock has been pulled forward past everything that causally led to this message.',
            focus: ['p3'],
            nodeState: { p1: { badge: 'C = 2' }, p2: { badge: 'C = 4' }, p3: { tone: 'busy', badge: 'C = 5', note: 'receive m2 @5' } },
            inspect: [{ label: 'P3', content: 'C = max(1, 4) + 1 = 5' }],
          },
          {
            title: 'What the numbers can and cannot tell you',
            caption: 'If a → b, then a’s number is smaller: a(1) → receive m2 (5). But the reverse is not true. x(1) and send m1 (2) are **concurrent**, yet 1 < 2 suggests an order. Lamport clocks cannot detect concurrency.',
            nodeState: { p1: { badge: 'C = 2' }, p2: { badge: 'C = 4' }, p3: { badge: 'C = 5' } },
            inspect: [
              { label: 'All events', content: 'P1  a          1\nP1  send m1    2\nP3  x          1\nP2  recv m1    3\nP2  send m2    4\nP3  recv m2    5' },
              { label: 'Guarantee', content: 'a -> b   implies   L(a) < L(b)\nL(a) < L(b)   does NOT imply   a -> b' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Lamport clocks are still very useful. Sorting events by (counter, process id) gives a **total order**: one numbered line where every event has its own place. Every process can compute this order on its own, and it never contradicts causality. Ties, like a(1) and x(1), are broken by the process id. That total order is exactly what you need for things like agreeing on the order of requests, as long as you do not need to know which events were truly concurrent.',
    },
    { kind: 'heading', text: 'Vector clocks' },
    {
      kind: 'text',
      text: 'A **vector clock** keeps one counter **per process**: `[P1, P2, P3]`. Before each event, a process increments **its own** entry. Messages carry the whole vector. On receive, a process takes the **element-wise maximum** of its vector and the message’s vector, then increments its own entry. Here is the same sequence of events again.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Vector clocks across the same three processes',
        width: 800,
        height: 300,
        nodes: [p1, p2, p3],
        edges: clockEdges,
        steps: [
          {
            title: 'Every vector starts at zero',
            caption: 'Each process holds a vector with one slot per process, all zero.',
            nodeState: { p1: { badge: '[0,0,0]' }, p2: { badge: '[0,0,0]' }, p3: { badge: '[0,0,0]' } },
          },
          {
            title: 'P1 has a local event (a)',
            caption: 'P1 increments only its own slot, the first one.',
            focus: ['p1'],
            nodeState: { p1: { tone: 'busy', badge: '[1,0,0]', note: 'a' }, p2: { badge: '[0,0,0]' }, p3: { badge: '[0,0,0]' } },
          },
          {
            title: 'P1 sends m1 to P2',
            caption: 'Sending is an event: P1’s slot becomes 2, and the whole vector travels with the message.',
            focus: ['p1', 'p2'],
            activeEdges: ['p1-p2'],
            nodeState: { p1: { tone: 'busy', badge: '[2,0,0]', note: 'send m1' }, p2: { badge: '[0,0,0]' }, p3: { badge: '[0,0,0]' } },
            packets: [{ path: ['p1', 'p2'], label: 'm1 [2,0,0]', tone: 'event' }],
          },
          {
            title: 'Meanwhile, P3 has a local event (x)',
            caption: 'P3 increments its own slot, the third one. Its vector shows it has seen nothing from P1 or P2.',
            focus: ['p3'],
            nodeState: { p1: { badge: '[2,0,0]' }, p2: { badge: '[0,0,0]' }, p3: { tone: 'busy', badge: '[0,0,1]', note: 'x' } },
          },
          {
            title: 'P2 receives m1',
            caption: 'P2 merges: the element-wise max of [0,0,0] and [2,0,0] is [2,0,0]. Then it increments its own slot: [2,1,0]. The vector now records "I have seen P1’s first two events".',
            focus: ['p2'],
            nodeState: { p1: { badge: '[2,0,0]' }, p2: { tone: 'busy', badge: '[2,1,0]', note: 'receive m1' }, p3: { badge: '[0,0,1]' } },
            inspect: [{ label: 'P2 merge', content: 'mine:     [0, 0, 0]\nmessage:  [2, 0, 0]\nmax:      [2, 0, 0]\n+1 mine:  [2, 1, 0]' }],
          },
          {
            title: 'P2 sends m2 to P3',
            caption: 'P2 increments its own slot to 2 and sends [2,2,0].',
            focus: ['p2', 'p3'],
            activeEdges: ['p2-p3'],
            nodeState: { p1: { badge: '[2,0,0]' }, p2: { tone: 'busy', badge: '[2,2,0]', note: 'send m2' }, p3: { badge: '[0,0,1]' } },
            packets: [{ path: ['p2', 'p3'], label: 'm2 [2,2,0]', tone: 'event' }],
          },
          {
            title: 'P3 receives m2',
            caption: 'P3 merges [0,0,1] with [2,2,0] to get [2,2,1], then increments its own slot: [2,2,2]. P3 now knows about P1’s and P2’s events, even though P1 never contacted it.',
            focus: ['p3'],
            nodeState: { p1: { badge: '[2,0,0]' }, p2: { badge: '[2,2,0]' }, p3: { tone: 'busy', badge: '[2,2,2]', note: 'receive m2' } },
            inspect: [{ label: 'P3 merge', content: 'mine:     [0, 0, 1]\nmessage:  [2, 2, 0]\nmax:      [2, 2, 1]\n+1 mine:  [2, 2, 2]' }],
          },
          {
            title: 'Comparing vectors detects concurrency',
            caption: 'V happened before W if every slot of V is ≤ the same slot of W (and they differ). If each vector is bigger in some slot, the events are **concurrent**. Now x [0,0,1] and send m1 [2,0,0] are correctly identified as concurrent, which Lamport clocks could not do.',
            nodeState: { p1: { badge: '[2,0,0]' }, p2: { badge: '[2,2,0]' }, p3: { badge: '[2,2,2]' } },
            inspect: [
              { label: 'a vs recv m2', content: '[1,0,0] vs [2,2,2]\nevery slot <=, not equal  ->  a happened before' },
              { label: 'x vs send m1', content: '[0,0,1] vs [2,0,0]\nslot 3: 1 > 0   slot 1: 0 < 2\nneither <= the other      ->  concurrent' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'This is how some **Dynamo-style** databases handle conflicting writes. These are leaderless databases modeled on Amazon’s Dynamo. Any replica can accept a write, and reads and writes use [quorums](lesson:consistency-models). So two replicas can accept conflicting writes to the same key at once.\n\nEach stored value carries a vector (in databases usually called a **version vector**). If a new write’s vector is greater, it replaces the old value. If the two vectors are concurrent, the database keeps **both** versions (often called siblings) and lets the application merge them, instead of silently dropping one as last write wins would. Amazon’s Dynamo paper and the Riak database use this approach.\n\nThe cost is size: the vector needs an entry for every process that writes, so it grows with the number of writers, and real systems need ways to keep it small.',
    },
    { kind: 'heading', text: 'Hybrid logical clocks' },
    {
      kind: 'text',
      text: 'Logical clocks respect causality but their numbers mean nothing to a human ("event 5,031"). Wall clocks are readable but unsafe for ordering. A **hybrid logical clock (HLC)** combines them: each timestamp is a physical time plus a small logical counter. It stays close to the real time, so you can still ask "what was the state at 10:00?", and it still guarantees that if a → b then a’s timestamp is smaller. CockroachDB, for example, uses hybrid logical clocks to order transactions.\n\nAn HLC still relies on NTP to keep the physical part roughly right. CockroachDB, for example, allows clocks to differ by at most 500 ms by default. A node whose clock drifts too far shuts itself down rather than risk returning wrong data.',
    },
    { kind: 'heading', text: 'TrueTime: bounding the uncertainty' },
    {
      kind: 'text',
      text: 'Google’s Spanner database took a different route, described publicly in its 2012 paper. Instead of pretending clocks are exact, its **TrueTime** API returns an **interval**: "the true time is somewhere between *earliest* and *latest*". Google keeps that interval small with GPS receivers and atomic clocks in its data centers. The paper reported an uncertainty of a few milliseconds (typically varying from about 1 to 7 ms). Spanner then uses **commit wait** so that timestamps match real-time order.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Commit wait with TrueTime',
        width: 800,
        height: 300,
        nodes: [client, leader, truetime],
        edges: [
          { id: 'c-l', from: 'client', to: 'leader' },
          { id: 'l-t', from: 'leader', to: 'tt' },
        ],
        steps: [
          {
            title: 'A transaction asks to commit',
            caption: 'The client has finished its writes and asks the leader to commit.',
            focus: ['client', 'leader'],
            activeEdges: ['c-l'],
            nodeState: { client: { note: 'waiting…' } },
            packets: [{ path: ['client', 'leader'], label: 'COMMIT' }],
          },
          {
            title: 'Ask TrueTime for the time',
            caption: 'Instead of one number, TrueTime returns an interval. The leader knows only that the real time is somewhere inside it.',
            focus: ['leader', 'tt'],
            activeEdges: ['l-t'],
            nodeState: { client: { note: 'waiting…' } },
            packets: [{ path: ['tt', 'leader'], label: '[.000, .008]', tone: 'data' }],
            inspect: [{ label: 'TT.now()', content: 'earliest: 10:00:00.000\nlatest:   10:00:00.008\nuncertainty: 8 ms wide' }],
          },
          {
            title: 'Pick the latest possible time',
            caption: 'The leader picks commit timestamp s = 10:00:00.008, the top of the interval, so s is certainly not earlier than the true time now.',
            focus: ['leader'],
            nodeState: { client: { note: 'waiting…' }, leader: { tone: 'busy', badge: 's = .008' } },
          },
          {
            title: 'Commit wait',
            caption: 'The leader keeps the commit invisible and holds its locks until TrueTime’s *earliest* is past s. Then s is guaranteed to be in the past everywhere. The wait is roughly the width of the uncertainty interval.',
            focus: ['leader', 'tt'],
            activeEdges: ['l-t'],
            nodeState: { client: { note: 'waiting…' }, leader: { tone: 'warn', badge: 'waiting ~8 ms' } },
            packets: [{ path: ['tt', 'leader'], label: '[.009, .017]', tone: 'data' }],
            inspect: [{ label: 'TT.now() about 9 ms later', content: 'earliest: 10:00:00.009   > s (.008)\nlatest:   10:00:00.017\n-> safe to make the commit visible' }],
          },
          {
            title: 'Commit becomes visible',
            caption: 'Only now does the leader release locks and reply. Any transaction that starts after this reply is guaranteed to get a larger timestamp, so timestamp order matches the order users observed.',
            focus: ['client', 'leader'],
            activeEdges: ['c-l'],
            nodeState: { leader: { tone: 'ok', badge: 'committed @.008' }, client: { tone: 'ok', badge: 'OK' } },
            packets: [{ path: ['leader', 'client'], label: 'committed', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'Real Spanner commits involve replication through consensus and, across shards, two-phase commit; the wait overlaps with that work. The key idea is what this diagram shows: when you know how wrong your clock might be, you can wait out the uncertainty instead of trusting the clock.',
    },
    {
      kind: 'table',
      caption: 'Each approach answers a different question.',
      columns: ['Approach', 'Detects concurrency?', 'Close to real time?', 'Typical use'],
      rows: [
        ['Wall clock + NTP', 'No', 'Yes, within the skew', 'Logs, display, TTLs where small errors are fine'],
        ['Lamport clock', 'No', 'No', 'A total order consistent with causality'],
        ['Vector clock', 'Yes', 'No', 'Detecting conflicting writes to keep both'],
        ['Hybrid logical clock', 'No', 'Yes', 'Ordering transactions with readable timestamps'],
        ['TrueTime + commit wait', 'No', 'Yes, with known bounds', 'Globally ordered transactions (needs special hardware)'],
      ],
    },
  ],
  takeaways: [
    'Machines’ clocks drift and are only roughly synchronized by NTP; they can even jump backwards. Use a monotonic clock for measuring durations.',
    'Last write wins with wall-clock timestamps can silently discard a write that really happened later.',
    '**Happens-before** captures causality: same-process order, send before receive, and chains of the two. Events with no such chain are concurrent.',
    '**Lamport clocks** (increment per event, max + 1 on receive) give an order consistent with causality but cannot detect concurrency.',
    '**Vector clocks** keep a counter per process; comparing vectors element-wise tells "happened before" apart from "concurrent".',
    'Hybrid logical clocks add causality to physical time, and Spanner’s TrueTime bounds clock uncertainty and waits it out at commit.',
  ],
  explainIt:
    'Server clocks drift and NTP only keeps them roughly in sync, so ordering events by wall-clock time can be wrong; with last write wins, a replica with a fast clock can make a later write lose silently. What we usually need is causality, Lamport’s happens-before. A Lamport clock increments on every event and jumps to max plus one on receive, which gives an order consistent with causality, but it cannot tell whether two events were concurrent. Vector clocks keep one counter per process and compare element-wise, so a database can detect concurrent writes and keep both. Systems that need real-time order either use hybrid logical clocks or, like Spanner, bound the clock uncertainty and wait it out before committing.',
  references: [
    {
      title: 'Time, Clocks and the Ordering of Events in a Distributed System',
      url: 'https://www.microsoft.com/en-us/research/publication/time-clocks-ordering-events-distributed-system/',
      source: 'Communications of the ACM, 1978 (Leslie Lamport)',
      note: 'The paper that defined happens-before and logical clocks; short and still very readable.',
    },
    {
      title: 'Spanner: Google\'s Globally-Distributed Database',
      url: 'https://research.google/pubs/spanner-googles-globally-distributed-database-2/',
      source: 'Google Research (OSDI 2012)',
      note: 'The paper that introduced TrueTime and commit wait, with the measured clock uncertainty.',
    },
    {
      title: 'How and why the leap second affected Cloudflare DNS',
      url: 'https://blog.cloudflare.com/how-and-why-the-leap-second-affected-cloudflare-dns/',
      source: 'Cloudflare blog',
      note: 'A real outage caused by a clock that went backwards, traced to code that assumed time cannot go backwards.',
    },
    {
      title: 'Transaction Layer',
      url: 'https://docs.cockroachlabs.com/docs/stable/architecture/transaction-layer',
      source: 'CockroachDB documentation',
      note: 'How a production database uses hybrid logical clocks and a maximum clock offset to order transactions.',
    },
  ],
});
