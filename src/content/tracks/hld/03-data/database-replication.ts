import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const app: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'your code',
  kind: 'server',
  x: 100,
  y: 180,
  w: 140,
  info: 'Your application. It sends writes to the leader and can send reads to any copy.',
};

const leader: DiagramNode = {
  id: 'leader',
  label: 'Leader',
  sublabel: 'accepts writes',
  kind: 'database',
  x: 390,
  y: 180,
  w: 150,
  info: 'The one database server that accepts writes (also called the **primary**). It records every change in its log and sends the log to the followers.',
};

const f1: DiagramNode = {
  id: 'f1',
  label: 'Follower 1',
  sublabel: 'read-only copy',
  kind: 'database',
  x: 680,
  y: 90,
  w: 150,
  info: 'A copy of the database (also called a **replica** or secondary). It applies the leader’s log in order and serves reads.',
};

const f2: DiagramNode = {
  id: 'f2',
  label: 'Follower 2',
  sublabel: 'read-only copy',
  kind: 'database',
  x: 680,
  y: 270,
  w: 150,
  info: 'Another copy. More followers mean more capacity for reads and more machines that could take over if the leader fails.',
};

const user: DiagramNode = {
  id: 'user',
  label: 'Asha',
  sublabel: 'browser',
  kind: 'browser',
  x: 90,
  y: 180,
  w: 120,
  info: 'A user editing her own profile.',
};
const rywApp: DiagramNode = { ...app, x: 310, sublabel: 'reads → follower', w: 160, info: 'The app sends writes to the leader and, to spread load, sends reads to a follower.' };
const rywLeader: DiagramNode = { ...leader, x: 600, y: 80 };
const rywFollower: DiagramNode = { ...f1, label: 'Follower', x: 600, y: 280, info: 'An asynchronous follower. Right now it is a couple of seconds behind the leader.' };

const db1: DiagramNode = { id: 'db1', label: 'db-1', sublabel: 'leader at start', kind: 'database', x: 390, y: 190, w: 150, info: 'The original leader.' };
const db2: DiagramNode = { id: 'db2', label: 'db-2', sublabel: 'follower', kind: 'database', x: 680, y: 100, w: 150, info: 'A follower that is fully caught up.' };
const db3: DiagramNode = { id: 'db3', label: 'db-3', sublabel: 'follower', kind: 'database', x: 680, y: 290, w: 150, info: 'A follower that is a little behind.' };
const monitor: DiagramNode = {
  id: 'mon',
  label: 'Monitor',
  sublabel: 'failover manager',
  kind: 'monitor',
  x: 390,
  y: 50,
  w: 160,
  info: 'A process that checks the leader’s health and runs the failover. Depending on the setup this is a separate tool, the followers themselves, or a managed cloud service.',
};

const client: DiagramNode = { id: 'client', label: 'Client', sublabel: 'N=3, W=2, R=2', kind: 'server', x: 120, y: 190, w: 150, info: 'Sends each write to all three replicas and reads from two of them. In some systems a coordinator node does this on the client’s behalf.' };
const r1: DiagramNode = { id: 'r1', label: 'Replica 1', kind: 'database', x: 580, y: 70, w: 150, info: 'One of three equal replicas. Any of them accepts reads and writes; there is no leader.' };
const r2: DiagramNode = { id: 'r2', label: 'Replica 2', kind: 'database', x: 580, y: 190, w: 150, info: 'One of three equal replicas.' };
const r3: DiagramNode = { id: 'r3', label: 'Replica 3', kind: 'database', x: 580, y: 310, w: 150, info: 'One of three equal replicas. It will miss a write while it is unreachable.' };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'So far your data lives on one database server. That server is a single point of failure: if it dies, your app is down, and if its disk dies, your data may be gone. It also has a ceiling: every read and every write lands on the same machine. And users on the other side of the world wait for every round trip.\n\n**Replication** means keeping a copy of the same data on several machines. It is one of the most widely used techniques in system design, and its trade-offs show up everywhere else in this course.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Replica', meaning: 'A server holding a copy of the database.' },
        { term: 'Leader and follower', meaning: 'The leader (also called primary) accepts writes; followers (replicas, secondaries) copy its changes. Older documentation says master/slave.' },
        { term: 'Replication log', meaning: 'The ordered stream of changes the leader sends to followers, often the same write-ahead log from [Transactions and ACID](lesson:transactions-and-acid).' },
        { term: 'Replication lag', meaning: 'How far a follower is behind the leader, in time or log entries.' },
        { term: 'Synchronous / asynchronous', meaning: 'Whether the leader waits for followers to confirm a change before telling the client the write succeeded.' },
        { term: 'Failover', meaning: 'Promoting a follower to be the new leader when the old leader fails.' },
      ],
    },
    { kind: 'heading', text: 'Why keep copies' },
    {
      kind: 'list',
      items: [
        '**Read scaling.** Most apps read far more than they write. Followers can serve reads, so adding followers adds read capacity.',
        '**High availability.** If the leader fails, a follower that already has the data can take over in seconds or minutes, instead of waiting for a machine to be repaired.',
        '**Geographic proximity.** A **region** is a geographic area where a cloud provider runs its own data centers, such as Europe or US East. A follower in another region lets nearby users read with a short round trip ([Multi-Region Architecture](lesson:multi-region-architecture) goes further).',
        '**Durability.** The data survives the loss of a single machine’s disk.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'OpenAI wrote in January 2026 that ChatGPT’s main PostgreSQL database has one leader for all writes and nearly 50 followers in several regions serving reads ([source](https://openai.com/index/scaling-postgresql/)). Reads were spread across the followers, but all writes still landed on one machine.',
    },
    { kind: 'heading', text: 'Leader and followers' },
    {
      kind: 'text',
      text: 'The most common setup is **single-leader replication**. It is how the built-in replication of PostgreSQL and MySQL works, and how MongoDB replica sets work. One server, the leader, accepts all writes. Every change it makes is recorded in its log, and the log is streamed to the followers, which apply the same changes in the same order. Step through one write.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One write, replicated',
        width: 800,
        height: 360,
        nodes: [app, leader, f1, f2],
        edges: [
          { id: 'a-l', from: 'app', to: 'leader' },
          { id: 'a-f1', from: 'app', to: 'f1', curve: -70, dashed: true },
          { id: 'l-f1', from: 'leader', to: 'f1' },
          { id: 'l-f2', from: 'leader', to: 'f2' },
        ],
        steps: [
          {
            title: 'The write goes to the leader',
            caption: 'Asha renames herself. The app sends the update to the leader, because only the leader accepts writes. Followers are typically read-only.',
            focus: ['app', 'leader'],
            activeEdges: ['a-l'],
            nodeState: { leader: { badge: 'log at #1042' }, f1: { badge: 'at #1042' }, f2: { badge: 'at #1042' } },
            packets: [{ path: ['app', 'leader'], label: 'UPDATE users' }],
            inspect: [{ label: 'SQL', content: "UPDATE users SET name = 'Asha K.'\nWHERE id = 42;" }],
          },
          {
            title: 'The leader commits and logs it',
            caption: 'The leader applies the change and, as part of committing it, appends a record to its log at position 1043. Followers still have the old name.',
            focus: ['leader'],
            nodeState: { leader: { tone: 'busy', badge: 'log at #1043' }, f1: { badge: 'at #1042' }, f2: { badge: 'at #1042' } },
            inspect: [{ label: 'Log record (simplified)', content: 'position: 1043\ntable:    users   row id: 42\nchange:   name "Asha" -> "Asha K."' }],
          },
          {
            title: 'The leader confirms the write',
            caption: 'In the common **asynchronous** mode, the leader tells the app the write succeeded right away, without waiting for any follower.',
            focus: ['app', 'leader'],
            activeEdges: ['a-l'],
            nodeState: { leader: { badge: 'log at #1043' }, f1: { badge: 'at #1042' }, f2: { badge: 'at #1042' } },
            packets: [{ path: ['leader', 'app'], label: 'COMMIT OK', tone: 'response' }],
          },
          {
            title: 'The log streams to the followers',
            caption: 'The leader sends the new log record to both followers at the same time. PostgreSQL streams its write-ahead log; MySQL sends events from its binary log. Either way, followers receive changes in log order.',
            focus: ['leader', 'f1', 'f2'],
            activeEdges: ['l-f1', 'l-f2'],
            nodeState: { leader: { badge: 'log at #1043' }, f1: { tone: 'busy', badge: 'receiving' }, f2: { tone: 'busy', badge: 'receiving' } },
            packets: [
              { path: ['leader', 'f1'], label: '#1043', tone: 'data' },
              { path: ['leader', 'f2'], label: '#1043', tone: 'data' },
            ],
          },
          {
            title: 'Followers apply it',
            caption: 'Each follower applies record 1043 to its own copy. All three servers now hold the same data. Because every follower applies the same changes in the same order, they all end up identical.',
            focus: ['leader', 'f1', 'f2'],
            nodeState: { leader: { tone: 'ok', badge: 'log at #1043' }, f1: { tone: 'ok', badge: 'at #1043' }, f2: { tone: 'ok', badge: 'at #1043' } },
          },
          {
            title: 'Reads can go to a follower',
            caption: 'When the app next shows Asha’s profile, it can read from a follower and take load off the leader. The follower has applied #1043, so it returns the new name.',
            focus: ['app', 'f1'],
            activeEdges: ['a-f1'],
            nodeState: { f1: { tone: 'ok', badge: 'at #1043' } },
            packets: [
              { path: ['app', 'f1'], label: 'SELECT …' },
              { path: ['f1', 'app'], label: 'Asha K.', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Synchronous or asynchronous' },
    {
      kind: 'text',
      text: 'The big decision is **when the leader confirms a write**. If it waits for followers, a confirmed write is safe on several machines, but every write is slower. If it does not wait, writes are fast, but a write the leader confirmed might not have reached any follower yet. Many setups compromise: one follower is synchronous and the rest are asynchronous. Step through that.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One synchronous follower, one asynchronous',
        width: 800,
        height: 360,
        nodes: [app, leader, { ...f1, sublabel: 'synchronous' }, { ...f2, sublabel: 'asynchronous' }],
        edges: [
          { id: 'a-l', from: 'app', to: 'leader' },
          { id: 'l-f1', from: 'leader', to: 'f1' },
          { id: 'l-f2', from: 'leader', to: 'f2' },
        ],
        steps: [
          {
            title: 'A write arrives',
            caption: 'The app sends a write to the leader and waits for the answer.',
            focus: ['app', 'leader'],
            activeEdges: ['a-l'],
            nodeState: { app: { note: 'waiting…' } },
            packets: [{ path: ['app', 'leader'], label: 'UPDATE …' }],
          },
          {
            title: 'The leader logs it locally',
            caption: 'The leader writes the change to its own log. If it confirmed now, that would be asynchronous replication: fast, but the write exists on one machine only.',
            focus: ['leader'],
            nodeState: { app: { note: 'waiting…' }, leader: { tone: 'busy', badge: 'log at #1044' } },
          },
          {
            title: 'The change goes to both followers',
            caption: 'The leader sends the record to both followers. It is configured to wait for follower 1 only.',
            focus: ['leader', 'f1', 'f2'],
            activeEdges: ['l-f1', 'l-f2'],
            nodeState: { app: { note: 'waiting…' }, leader: { badge: 'log at #1044' } },
            packets: [
              { path: ['leader', 'f1'], label: '#1044', tone: 'data' },
              { path: ['leader', 'f2'], label: '#1044', tone: 'data' },
            ],
          },
          {
            title: 'Follower 1 acknowledges',
            caption: 'Follower 1 writes the record to its own log and sends an acknowledgement. Follower 2 is still working on it, and the leader does not wait for it.',
            focus: ['leader', 'f1'],
            activeEdges: ['l-f1'],
            nodeState: { app: { note: 'waiting…' }, f1: { tone: 'ok', badge: 'has #1044' }, f2: { tone: 'busy', badge: 'applying' } },
            packets: [{ path: ['f1', 'leader'], label: 'ack #1044', tone: 'response' }],
          },
          {
            title: 'Now the write is confirmed',
            caption: 'With one acknowledgement in hand, the leader confirms the write. It now exists on at least two machines, so losing the leader alone cannot lose it. The price was one extra round trip to a follower on every write.',
            focus: ['app', 'leader'],
            activeEdges: ['a-l'],
            nodeState: { leader: { tone: 'ok', badge: 'log at #1044' }, f1: { tone: 'ok', badge: 'has #1044' }, f2: { tone: 'busy', badge: 'applying' } },
            packets: [{ path: ['leader', 'app'], label: 'COMMIT OK', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'table',
      columns: ['Mode', 'Leader confirms after', 'Write latency', 'If the leader dies just after confirming'],
      rows: [
        ['Asynchronous', 'Writing to its own log', 'Lowest', 'Writes not yet sent to any follower are **lost**'],
        ['Semi-synchronous', 'At least one follower acknowledges', 'Higher: adds a round trip to the fastest follower', 'The write is on at least one follower, so a well-chosen new leader has it'],
        ['Fully synchronous', 'Every follower acknowledges', 'Highest: as slow as the slowest follower', 'Every follower has it. But one slow or failed follower can stall all writes'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'MySQL’s semi-synchronous replication waits for at least one replica to confirm it has received the change, and can fall back to asynchronous after a timeout. PostgreSQL lets you name which standbys must confirm. Asynchronous replication remains a very common default because it keeps writes fast.',
    },
    { kind: 'heading', text: 'Replication lag and reading your own writes' },
    {
      kind: 'text',
      text: 'An asynchronous follower is always a little behind. Usually the **replication lag** is well under a second, but it can grow to seconds or even minutes when a follower is overloaded, recovering from a restart, or on a slow network link. Reads from that follower return slightly old data.\n\nOften that is fine: nobody minds seeing a like count that is two seconds old. But it breaks one expectation very visibly. Step through it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The read-your-own-writes problem',
        width: 800,
        height: 360,
        nodes: [user, rywApp, rywLeader, rywFollower],
        edges: [
          { id: 'u-a', from: 'user', to: 'app' },
          { id: 'a-l', from: 'app', to: 'leader' },
          { id: 'a-f', from: 'app', to: 'f1' },
          { id: 'l-f', from: 'leader', to: 'f1' },
        ],
        steps: [
          {
            title: 'Asha saves a new name',
            caption: 'Asha edits her profile and clicks Save. The browser sends the new name to the app.',
            focus: ['user', 'app'],
            activeEdges: ['u-a'],
            packets: [{ path: ['user', 'app'], label: 'POST /profile' }],
            inspect: [{ label: 'HTTP request', content: 'POST /profile HTTP/1.1\nContent-Type: application/json\n\n{ "name": "Asha K." }' }],
          },
          {
            title: 'The app writes to the leader',
            caption: 'Writes always go to the leader. The leader commits the new name at log position 1045.',
            focus: ['app', 'leader'],
            activeEdges: ['a-l'],
            nodeState: { leader: { tone: 'ok', badge: 'Asha K. #1045' }, f1: { badge: 'Asha #1044' } },
            packets: [{ path: ['app', 'leader'], label: 'UPDATE users' }],
          },
          {
            title: '"Saved"',
            caption: 'The leader confirms, and the app tells Asha her change was saved. The leader has started sending #1045 to the follower, but it has not arrived yet.',
            focus: ['user', 'app'],
            activeEdges: ['u-a'],
            nodeState: { leader: { badge: 'Asha K. #1045' }, f1: { tone: 'warn', badge: 'Asha #1044' } },
            packets: [{ path: ['app', 'user'], label: '200 Saved', tone: 'response' }],
          },
          {
            title: 'The page reloads',
            caption: 'The browser reloads her profile page straight away.',
            focus: ['user', 'app'],
            activeEdges: ['u-a'],
            nodeState: { leader: { badge: 'Asha K. #1045' }, f1: { tone: 'warn', badge: 'Asha #1044' } },
            packets: [{ path: ['user', 'app'], label: 'GET /profile' }],
          },
          {
            title: 'The read goes to a lagging follower',
            caption: 'To spread load, the app reads from the follower. The follower is still at #1044, so it returns the old name. It is not broken; it is simply behind.',
            focus: ['app', 'f1'],
            activeEdges: ['a-f'],
            nodeState: { leader: { badge: 'Asha K. #1045' }, f1: { tone: 'warn', badge: 'Asha #1044', note: 'about 2 s behind' } },
            packets: [
              { path: ['app', 'f1'], label: 'SELECT name' },
              { path: ['f1', 'app'], label: '"Asha"', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Asha sees her old name',
            caption: 'The page shows "Asha". From her point of view, the save she was just told succeeded did not work, so she tries again or reports a bug.',
            focus: ['user', 'app'],
            activeEdges: ['u-a'],
            nodeState: { user: { tone: 'warn', badge: 'old name', note: 'thinks the save failed' }, f1: { tone: 'warn', badge: 'Asha #1044' } },
            packets: [{ path: ['app', 'user'], label: 'name: Asha', tone: 'response' }],
          },
          {
            title: 'A moment later, the follower catches up',
            caption: 'Record 1045 reaches the follower and is applied. A reload now would show the new name. Nothing was lost; the read simply came too early.',
            focus: ['leader', 'f1'],
            activeEdges: ['l-f'],
            nodeState: { leader: { badge: 'Asha K. #1045' }, f1: { tone: 'ok', badge: 'Asha K. #1045' } },
            packets: [{ path: ['leader', 'f1'], label: '#1045', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The guarantee Asha expected is called **read-your-own-writes** (or read-after-write) consistency. Common ways to provide it:',
    },
    {
      kind: 'list',
      items: [
        '**Read from the leader for things the user may have just changed.** For example, always read a user’s own profile from the leader, and other people’s profiles from followers.',
        '**Read from the leader for a short window after a write.** Remember when each user last wrote and send their reads to the leader for a little while afterwards.',
        '**Track log positions.** Remember the log position of the user’s last write, and only read from a follower that has applied at least that position; otherwise use the leader or wait.',
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'A related surprise: if one user’s consecutive reads hit different followers, a newer value can appear and then disappear when the next read lands on a more lagging follower. Routing each user to the same follower avoids this. [Consistency Models](lesson:consistency-models) names and compares these guarantees.',
    },
    {
      kind: 'think',
      question: 'Why not make every follower synchronous, so no confirmed write is ever lost and reads are never stale?',
      answer:
        'Because every write would then wait for the slowest follower, and if any single follower crashes or its network link stalls, writes stop completing. You would trade data-loss risk for an availability problem. That is why setups usually make one follower (or a majority of servers) synchronous and leave the rest asynchronous. Consensus protocols, covered in [Consensus and Leader Election](lesson:consensus-and-leader-election), build on the "wait for a majority" idea.',
    },
    { kind: 'heading', text: 'Failover: when the leader dies' },
    {
      kind: 'text',
      text: 'Followers make it possible to survive a leader failure, but someone has to notice the failure and promote a follower. This is **failover**. It can be done by an operator, or automatically by a monitoring process. Step through an automatic failover, and watch what happens to one unlucky write.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Failing over to a new leader',
        width: 800,
        height: 360,
        nodes: [app, db1, db2, db3, monitor],
        edges: [
          { id: 'a-1', from: 'app', to: 'db1' },
          { id: 'a-2', from: 'app', to: 'db2', curve: -60, hidden: true },
          { id: '1-2', from: 'db1', to: 'db2' },
          { id: '1-3', from: 'db1', to: 'db3' },
          { id: '2-3', from: 'db2', to: 'db3', hidden: true },
          { id: 'm-1', from: 'mon', to: 'db1', dashed: true },
          { id: 'm-2', from: 'mon', to: 'db2', dashed: true },
        ],
        steps: [
          {
            title: 'Normal operation, with some lag',
            caption: 'db-1 is the leader at log position 1051. Using asynchronous replication, db-2 has reached 1050 and db-3 only 1047. Entry 1051 was confirmed to the client a moment ago but has not been sent yet.',
            focus: ['app', 'db1', 'db2', 'db3'],
            activeEdges: ['a-1', '1-2', '1-3'],
            nodeState: { db1: { tone: 'ok', badge: 'LEADER #1051' }, db2: { badge: 'at #1050' }, db3: { badge: 'at #1047' } },
          },
          {
            title: 'The leader crashes',
            caption: 'db-1’s hardware fails. Writes from the app now fail or hang. Entry 1051 exists only on db-1’s disk, which is now unreachable.',
            focus: ['app', 'db1'],
            activeEdges: ['a-1'],
            nodeState: { db1: { tone: 'error', badge: 'down' }, db2: { badge: 'at #1050' }, db3: { badge: 'at #1047' }, app: { tone: 'warn', note: 'writes failing' } },
            packets: [{ path: ['app', 'db1'], label: 'UPDATE …', tone: 'error' }],
          },
          {
            title: 'The monitor detects the failure',
            caption: 'The monitor sends regular health checks. db-1 stops answering, and after a **timeout** the monitor [declares it dead](lesson:failure-detection-and-gossip). Too short a timeout causes needless failovers during a brief slowdown; too long a timeout means a longer outage.',
            focus: ['mon', 'db1'],
            activeEdges: ['m-1'],
            nodeState: { mon: { tone: 'warn', badge: 'db-1 down' }, db1: { tone: 'error', badge: 'down' }, app: { tone: 'warn', note: 'writes failing' } },
            packets: [{ path: ['mon', 'db1'], label: 'health check', tone: 'error' }],
          },
          {
            title: 'Promote the most up-to-date follower',
            caption: 'The monitor picks the follower with the most data, db-2 at 1050, and promotes it to leader. Entry 1051 never left db-1, so it is **lost**, even though the client was told it succeeded. This is the price of asynchronous replication.',
            focus: ['mon', 'db2'],
            activeEdges: ['m-2'],
            nodeState: { mon: { badge: 'promoting' }, db1: { tone: 'error', badge: 'down' }, db2: { tone: 'ok', badge: 'LEADER #1050' }, db3: { badge: 'at #1047' } },
            packets: [{ path: ['mon', 'db2'], label: 'promote', tone: 'event' }],
          },
          {
            title: 'db-3 follows the new leader',
            caption: 'db-3 is told to replicate from db-2 instead. It asks for everything after 1047 and catches up to 1050.',
            show: ['2-3'],
            focus: ['db2', 'db3'],
            activeEdges: ['2-3'],
            nodeState: { db1: { tone: 'error', badge: 'down' }, db2: { tone: 'ok', badge: 'LEADER #1050' }, db3: { tone: 'ok', badge: 'at #1050' } },
            packets: [{ path: ['db2', 'db3'], label: '#1048–1050', tone: 'data' }],
          },
          {
            title: 'Clients are repointed',
            caption: 'The app’s writes are redirected to db-2, for example by updating a DNS name, a proxy, or the configuration the app reads. Writes succeed again. The outage lasted from the crash until this moment.',
            show: ['a-2'],
            focus: ['app', 'db2'],
            activeEdges: ['a-2'],
            nodeState: { db1: { tone: 'error', badge: 'down' }, db2: { tone: 'ok', badge: 'LEADER #1051' }, app: { tone: 'ok', note: 'writes work again' } },
            packets: [{ path: ['app', 'db2'], label: 'UPDATE …' }],
            inspect: [{ label: 'New leader’s log', content: '#1050  (last entry from db-1)\n#1051  new write, accepted by db-2\n\nNote: db-1 also had a #1051, with different data.' }],
          },
          {
            title: 'The old leader comes back',
            caption: 'When db-1 restarts, it must rejoin as a **follower** of db-2, not carry on as leader. Its own entry 1051 conflicts with db-2’s, so it is discarded and db-1 copies db-2’s log instead.',
            focus: ['db1', 'db2'],
            activeEdges: ['1-2'],
            nodeState: { db1: { tone: 'warn', badge: 'follower now' }, db2: { tone: 'ok', badge: 'LEADER #1051' } },
            packets: [{ path: ['db2', 'db1'], label: '#1051 (db-2’s)', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Failover is where replication gets genuinely hard. The main risks:',
    },
    {
      kind: 'list',
      items: [
        '**Lost writes.** With asynchronous replication, writes the old leader confirmed but had not yet sent are gone. Worse, if other systems (a cache, a search index, an email already sent) saw those writes, they now disagree with the database. Ids can even get reused. Say the old leader gave order number 1051 to Asha. The new leader never saw it and gives 1051 to Ben, so Asha’s receipt now points at Ben’s order.',
        '**Split brain.** If the old leader was only cut off by a network problem rather than dead, it may still accept writes while the new leader does too. Two leaders means two diverging versions of the data. Systems guard against this by **fencing** the old leader (cutting its power or blocking its access) and by electing leaders with a **consensus protocol**. That is a set of rules that lets servers agree on one leader by majority vote ([Consensus and Leader Election](lesson:consensus-and-leader-election)).',
        '**Choosing the timeout.** Detecting failure always means waiting long enough to be fairly sure. A false alarm causes an unnecessary failover, which itself carries the risks above.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'GitHub, October 2018: 43 seconds, 24 hours',
      text: 'On October 21, 2018, GitHub lost the network link to its main US East Coast data center for 43 seconds, and its tooling failed the databases over to the West Coast. Each coast then held writes the other lacked, so GitHub ran with degraded service for 24 hours and 11 minutes while it reconciled them ([post-incident analysis](https://github.blog/news-insights/company-news/oct21-post-incident-analysis/)).',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Replication is not a backup',
      text: 'If someone runs `DELETE FROM users` by mistake, the delete is replicated to every follower within moments. Replicas protect you from machine failure, not from bad writes. You still need backups you can restore to a point in time.',
    },
    { kind: 'heading', text: 'Try it: the Replication Playground' },
    {
      kind: 'text',
      text: 'Below, a client talks to a leader and two followers. Each node shows its version (its last applied log position) and the newest entries in its log. Send writes, read from a follower before the change arrives, switch between asynchronous, semi-synchronous and synchronous replication, and click the leader to crash it. Watch which writes survive the failover. Time is slowed down so you can follow each message: here replication takes seconds, where a real follower is usually well under a second behind.',
    },
    { kind: 'lab', lab: 'replication' },
    { kind: 'heading', text: 'Beyond one leader' },
    {
      kind: 'text',
      text: 'Single-leader replication is the most common design, but not the only one.\n\n**Multi-leader replication** lets several servers accept writes, typically one leader per region or data center, each replicating its changes to the others. Writes are fast for local users and each region keeps working if another is cut off. The catch is **write conflicts**: two users can change the same record in two regions at the same moment, and the system must decide what the result is. "Last write wins" (keep the write with the latest timestamp) is simple but silently drops one of the writes. Other approaches merge the changes or ask the application to resolve them ([Real-Time Collaboration: OT and CRDTs](lesson:real-time-collaboration-crdts) shows data types that merge automatically). Apps that work offline, like calendar or note apps syncing several devices, face the same problem: each device acts like a leader.\n\n**Leaderless replication** drops the leader altogether. Any replica accepts writes, and the client (or a coordinator node acting for it) sends each write to several replicas and reads from several replicas. Cassandra, ScyllaDB and Riak work this way, following the design of Amazon’s Dynamo paper. The key idea is a **quorum**: with N replicas, a write must be acknowledged by W of them and a read must ask R of them. If **W + R > N**, the set of replicas you read from and the set that acknowledged the latest write must share at least one replica. So at least one reply carries the latest value.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Quorum reads and writes (N = 3, W = 2, R = 2)',
        width: 800,
        height: 380,
        nodes: [client, r1, r2, r3],
        edges: [
          { id: 'c-1', from: 'client', to: 'r1' },
          { id: 'c-2', from: 'client', to: 'r2' },
          { id: 'c-3', from: 'client', to: 'r3' },
        ],
        steps: [
          {
            title: 'Write to all three replicas',
            caption: 'The client sends the new value, tagged version 7, to all three replicas at once.',
            focus: ['client', 'r1', 'r2', 'r3'],
            activeEdges: ['c-1', 'c-2', 'c-3'],
            nodeState: { r1: { badge: 'v6' }, r2: { badge: 'v6' }, r3: { tone: 'error', badge: 'unreachable' } },
            packets: [
              { path: ['client', 'r1'], label: 'v7: Asha K.' },
              { path: ['client', 'r2'], label: 'v7: Asha K.' },
              { path: ['client', 'r3'], label: 'v7: Asha K.', tone: 'error' },
            ],
          },
          {
            title: 'Two acknowledgements: W is met',
            caption: 'Replicas 1 and 2 store version 7 and acknowledge. Replica 3 is unreachable and misses the write. Two acknowledgements meet W = 2, so the write counts as successful.',
            focus: ['client', 'r1', 'r2'],
            activeEdges: ['c-1', 'c-2'],
            nodeState: { r1: { tone: 'ok', badge: 'v7' }, r2: { tone: 'ok', badge: 'v7' }, r3: { tone: 'error', badge: 'unreachable' }, client: { tone: 'ok', badge: 'write OK' } },
            packets: [
              { path: ['r1', 'client'], label: 'ack', tone: 'response' },
              { path: ['r2', 'client'], label: 'ack', tone: 'response' },
            ],
          },
          {
            title: 'Replica 3 comes back, out of date',
            caption: 'Replica 3 is reachable again, but it still holds version 6.',
            focus: ['r3'],
            nodeState: { r1: { badge: 'v7' }, r2: { badge: 'v7' }, r3: { tone: 'warn', badge: 'v6 (stale)' } },
          },
          {
            title: 'Read from two replicas',
            caption: 'A read asks R = 2 replicas. Suppose it reaches replicas 2 and 3, one of which is stale.',
            focus: ['client', 'r2', 'r3'],
            activeEdges: ['c-2', 'c-3'],
            nodeState: { r1: { badge: 'v7' }, r2: { badge: 'v7' }, r3: { tone: 'warn', badge: 'v6 (stale)' } },
            packets: [
              { path: ['client', 'r2'], label: 'read' },
              { path: ['client', 'r3'], label: 'read' },
            ],
          },
          {
            title: 'The newest version wins',
            caption: 'The replies disagree. Because W + R = 4 is greater than N = 3, at least one of the two replicas read had acknowledged the write. The client keeps the reply with the highest version: version 7.',
            focus: ['client', 'r2', 'r3'],
            activeEdges: ['c-2', 'c-3'],
            nodeState: { r2: { badge: 'v7' }, r3: { tone: 'warn', badge: 'v6 (stale)' }, client: { tone: 'ok', badge: 'uses v7' } },
            packets: [
              { path: ['r2', 'client'], label: 'v7', tone: 'response' },
              { path: ['r3', 'client'], label: 'v6', tone: 'data' },
            ],
          },
          {
            title: 'Repair the stale replica',
            caption: 'Having noticed replica 3 is behind, the client writes version 7 back to it. This is called **read repair**. Leaderless systems also run background processes that compare replicas and fix differences.',
            focus: ['client', 'r3'],
            activeEdges: ['c-3'],
            nodeState: { r1: { badge: 'v7' }, r2: { badge: 'v7' }, r3: { tone: 'ok', badge: 'v7' } },
            packets: [{ path: ['client', 'r3'], label: 'v7: Asha K.', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'Simplified: even with W + R > N, a read can still return an old value in some edge cases. Two examples are concurrent writes to the same key, and a write that succeeded on fewer than W replicas before failing. Many leaderless systems also let you pick W and R per request (Cassandra calls this the consistency level, such as `ONE` or `QUORUM`). [Consistency Models](lesson:consistency-models) looks at what each choice really guarantees.',
    },
    {
      kind: 'table',
      columns: ['Design', 'Who accepts writes', 'Main difficulty', 'Typical examples'],
      rows: [
        ['Single-leader', 'One leader', 'Failover, lag on followers, all writes through one machine', 'PostgreSQL, MySQL, MongoDB replica sets'],
        ['Multi-leader', 'One leader per region or device', 'Resolving conflicting writes', 'Multi-region setups, offline-first apps, CouchDB'],
        ['Leaderless', 'Any replica (quorum)', 'Stale reads in edge cases, repairing replicas', 'Cassandra, ScyllaDB, Riak'],
      ],
    },
  ],
  takeaways: [
    'Replication keeps copies on several machines for **read scaling, high availability, lower latency for distant users and durability**.',
    'In **single-leader** replication, writes go to the leader, which streams its log to followers that apply it in order; reads can go to followers.',
    '**Asynchronous** replication is fast but can lose recently confirmed writes on failover; **synchronous** is safe but slow and fragile; **semi-synchronous** sits in between.',
    '**Replication lag** makes follower reads stale. Provide **read-your-own-writes** by reading from the leader after a user’s own changes or by tracking log positions.',
    '**Failover** promotes a follower, but risks lost writes and **split brain**. **Leaderless** systems use quorums: W + R > N makes read and write sets overlap.',
    'Replication is **not a backup**: mistakes replicate too.',
  ],
  explainIt:
    'I would use single-leader replication. All writes go to the leader, which records each change in its log and streams the log to followers. They apply it in the same order and can serve reads. Asynchronous replication keeps writes fast, but followers lag, so a user can save something and then read stale data. I fix that by reading a user’s own data from the leader for a while after they write, or by tracking log positions. If the leader dies, failover promotes the most up-to-date follower and repoints clients. Any writes the old leader had not shipped are lost, and the old leader must be fenced off to avoid split brain. If losing a confirmed write is unacceptable, I make at least one follower synchronous and accept slower writes.',
  references: [
    {
      title: 'Chapter 26. High Availability, Load Balancing, and Replication',
      url: 'https://www.postgresql.org/docs/current/high-availability.html',
      source: 'PostgreSQL documentation',
      note: 'How PostgreSQL ships its write-ahead log to standbys, with synchronous and asynchronous options compared.',
    },
    {
      title: '19.4.10 Semisynchronous Replication',
      url: 'https://dev.mysql.com/doc/refman/8.4/en/replication-semisync.html',
      source: 'MySQL documentation',
      note: 'Exactly when a MySQL source waits for a replica, and when it falls back to asynchronous.',
    },
    {
      title: 'October 21 post-incident analysis',
      url: 'https://github.blog/news-insights/company-news/oct21-post-incident-analysis/',
      source: 'The GitHub Blog',
      note: 'A detailed, honest account of an automatic cross-region failover that left two sides with different writes.',
    },
    {
      title: 'Amazon’s Dynamo',
      url: 'https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html',
      source: 'All Things Distributed (Werner Vogels)',
      note: 'The 2007 paper behind leaderless replication and quorums. Advanced but readable.',
    },
  ],
});
