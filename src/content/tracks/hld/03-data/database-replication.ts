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
  info: 'Your application. It sends every write to the leader and can send reads to any copy.',
};

const leader: DiagramNode = {
  id: 'leader',
  label: 'Leader',
  sublabel: 'accepts writes',
  kind: 'database',
  x: 390,
  y: 180,
  w: 150,
  info: 'The one database server that accepts writes, also called the **primary**. It records every change in its log and sends the log to the followers, like a head office sending out its ledger entries.',
};

const f1: DiagramNode = {
  id: 'f1',
  label: 'Follower 1',
  sublabel: 'read-only copy',
  kind: 'database',
  x: 680,
  y: 90,
  w: 150,
  info: 'A copy of the database, also called a **replica** or secondary. It applies the leader’s log in order and answers reads.',
};

const f2: DiagramNode = {
  id: 'f2',
  label: 'Follower 2',
  sublabel: 'read-only copy',
  kind: 'database',
  x: 680,
  y: 270,
  w: 150,
  info: 'Another copy. More followers mean more room for reads, and more machines that could take over if the leader fails.',
};

const user: DiagramNode = {
  id: 'user',
  label: 'Asha',
  sublabel: 'browser',
  kind: 'browser',
  x: 90,
  y: 180,
  w: 120,
  info: 'Asha, editing her own profile.',
};
const rywApp: DiagramNode = { ...app, x: 310, sublabel: 'reads → follower', w: 160, info: 'The app sends writes to the leader and, to spread the load, sends reads to a follower.' };
const rywLeader: DiagramNode = { ...leader, x: 600, y: 80 };
const rywFollower: DiagramNode = { ...f1, label: 'Follower', x: 600, y: 280, info: 'An asynchronous follower. Right now it’s about two seconds behind the leader.' };

const db1: DiagramNode = { id: 'db1', label: 'db-1', sublabel: 'leader at start', kind: 'database', x: 390, y: 190, w: 150, info: 'The leader when the story starts.' };
const db2: DiagramNode = { id: 'db2', label: 'db-2', sublabel: 'follower', kind: 'database', x: 680, y: 100, w: 150, info: 'The follower closest to the leader: just one entry behind when the story starts.' };
const db3: DiagramNode = { id: 'db3', label: 'db-3', sublabel: 'follower', kind: 'database', x: 680, y: 290, w: 150, info: 'A follower that’s a few entries behind.' };
const monitor: DiagramNode = {
  id: 'mon',
  label: 'Monitor',
  sublabel: 'failover manager',
  kind: 'monitor',
  x: 390,
  y: 50,
  w: 160,
  info: 'A process that checks the leader’s health and runs the failover. Depending on the setup, it’s a separate tool, the followers themselves, or a managed cloud service.',
};

const sbApp1: DiagramNode = { id: 'app1', label: 'App server 1', sublabel: 'on side 1', kind: 'server', x: 120, y: 100, w: 150, info: 'One of two app servers. When the network splits, it ends up on the same side as db-1.' };
const sbApp2: DiagramNode = { id: 'app2', label: 'App server 2', sublabel: 'on side 2', kind: 'server', x: 120, y: 290, w: 150, info: 'The other app server. After the split it can’t reach db-1, so it gets repointed to whichever server the monitor promotes.' };
const sbDb1: DiagramNode = { id: 'db1', label: 'db-1', sublabel: 'leader', kind: 'database', x: 400, y: 100, w: 150, info: 'The leader. In this story it never crashes: it’s only cut off from the other side by a network fault.' };
const sbDb2: DiagramNode = { id: 'db2', label: 'db-2', sublabel: 'follower', kind: 'database', x: 400, y: 290, w: 150, info: 'A follower, fully caught up when the network splits.' };
const sbMon: DiagramNode = { ...monitor, x: 660, y: 290, info: 'The failover manager. It can only judge db-1 by whether its health checks get answers.' };

const client: DiagramNode = { id: 'client', label: 'Client', sublabel: 'N=3, W=2, R=2', kind: 'server', x: 120, y: 190, w: 150, info: 'Sends each write to all three replicas and reads from two of them. In some systems a coordinator node does this for the client.' };
const r1: DiagramNode = { id: 'r1', label: 'Replica 1', kind: 'database', x: 580, y: 70, w: 150, info: 'One of three equal replicas. Any of them accepts reads and writes. There is no leader.' };
const r2: DiagramNode = { id: 'r2', label: 'Replica 2', kind: 'database', x: 580, y: 190, w: 150, info: 'One of three equal replicas.' };
const r3: DiagramNode = { id: 'r3', label: 'Replica 3', kind: 'database', x: 580, y: 310, w: 150, info: 'One of three equal replicas. It misses a write while it’s unreachable.' };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Saturday evening, and Ravi’s ticket-booking app is having its busiest hour. Every search, every seat map and every booking goes to one database server. At 7:40 pm that server’s disk fails. Everyone gets an error page, and the last backup is from 2 am, so every booking made since then may be gone.\n\nThat one server was carrying three risks, and only one showed up tonight. If it dies, the app is down. Every read and every write lands on it, so it also sets a ceiling on how much the app can do. And a user on the other side of the world waits for every round trip.\n\nThe fix sounds simple: keep a copy of the same data on several machines. That’s **replication**. Making copies is easy. Keeping them in agreement while the data keeps changing is the hard part.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A head office ledger and its branch copies',
      text: 'Picture a cooperative bank with a head office in Pune and branches in Nashik and Satara. Only the head office writes new entries in the master ledger. After each entry, a clerk sends it to every branch, and each branch copies it into its own ledger, in the same order.\n\nAsk a branch for your balance, and the clerk reads the branch copy. But if you deposited money at the head office five minutes ago, the branch may not have that line yet. Its copy isn’t wrong, just a little behind. And if the head office floods one night, a branch with a full copy can take over the master ledger by morning.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Leader', meaning: 'The one server that accepts writes, like the head office. Also called the **primary**. Older documentation says master.' },
        { term: 'Follower', meaning: 'A read-only copy that applies the leader’s changes, like a branch ledger. Also called a **replica** or secondary.' },
        { term: 'Replication log', meaning: 'The ordered list of changes the leader sends out, like the clerk’s entries. Often it’s the write-ahead log from [Transactions and ACID](lesson:transactions-and-acid).' },
        { term: 'Replication lag', meaning: 'How far a follower is behind the leader, in seconds or in log entries.' },
        { term: 'Synchronous / asynchronous', meaning: 'Whether the leader waits for followers to confirm a change before it tells the app the write succeeded.' },
        { term: 'Failover', meaning: 'Promoting a follower to be the new leader when the old one fails, like a branch taking over the master ledger.' },
      ],
    },
    { kind: 'heading', text: 'Why keep copies' },
    {
      kind: 'list',
      items: [
        '**Survive a dead machine.** If the leader fails, a follower that already has the data can take over in seconds or minutes.',
        '**Serve more reads.** Most apps read far more than they write: people open many seat maps for every booking they make. Followers can answer reads, so each new follower adds read capacity.',
        '**Stay close to users.** A **region** is a geographic area where a cloud provider runs its own data centers, such as Mumbai or Frankfurt. A follower in another region lets nearby users read with a short round trip ([Multi-Region Architecture](lesson:multi-region-architecture) goes further).',
        '**Keep the data when a disk dies.** A copy on another machine means losing one disk doesn’t mean losing the data.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'OpenAI wrote in January 2026 that ChatGPT’s main PostgreSQL database has one leader for all writes and nearly 50 followers in several regions serving reads ([source](https://openai.com/index/scaling-postgresql/)). Reads were spread across the followers, but every write still landed on one machine.',
    },
    { kind: 'heading', text: 'One leader, many followers' },
    {
      kind: 'text',
      text: 'The most common setup works just like the bank. One server, the leader, accepts every write. Each change it makes goes into its log, and the log streams to the followers, which apply the same changes in the same order. This is **single-leader replication**. It’s how the built-in replication of PostgreSQL and MySQL works, and how MongoDB replica sets work.\n\nLet’s follow one write: Asha changes her display name to "Asha K."',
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
            caption: 'One leader and two followers, all at log position 1042. Asha taps Save on her new name. The app sends the update to the leader, because only the leader accepts writes. Followers are typically read-only.',
            focus: ['app', 'leader'],
            activeEdges: ['a-l'],
            nodeState: { leader: { badge: 'log at #1042' }, f1: { badge: 'at #1042' }, f2: { badge: 'at #1042' } },
            packets: [{ path: ['app', 'leader'], label: 'UPDATE users' }],
            inspect: [{ label: 'SQL', content: "UPDATE users SET name = 'Asha K.'\nWHERE id = 42;" }],
          },
          {
            title: 'The leader commits and logs it',
            caption: 'The leader applies the change and, as part of committing it, adds a record to its log at position 1043. The followers still have the old name.',
            focus: ['leader'],
            nodeState: { leader: { tone: 'busy', badge: 'log at #1043' }, f1: { badge: 'at #1042' }, f2: { badge: 'at #1042' } },
            inspect: [{ label: 'Log record (simplified)', content: 'position: 1043\ntable:    users   row id: 42\nchange:   name "Asha" -> "Asha K."' }],
          },
          {
            title: 'The leader confirms the write',
            caption: 'In **asynchronous** mode, the common default, the leader tells the app the write succeeded right away. It doesn’t wait for any follower.',
            focus: ['app', 'leader'],
            activeEdges: ['a-l'],
            nodeState: { leader: { badge: 'log at #1043' }, f1: { badge: 'at #1042' }, f2: { badge: 'at #1042' } },
            packets: [{ path: ['leader', 'app'], label: 'COMMIT OK', tone: 'response' }],
          },
          {
            title: 'The log streams to the followers',
            caption: 'The leader sends record 1043 to both followers at once. PostgreSQL streams its write-ahead log; MySQL sends events from its binary log. Either way, followers receive changes in log order.',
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
            caption: 'Each follower applies record 1043 to its own copy. Same changes, same order, so all three servers end up with identical data.',
            focus: ['leader', 'f1', 'f2'],
            nodeState: { leader: { tone: 'ok', badge: 'log at #1043' }, f1: { tone: 'ok', badge: 'at #1043' }, f2: { tone: 'ok', badge: 'at #1043' } },
          },
          {
            title: 'Reads can go to a follower',
            caption: 'The next time someone opens Asha’s profile, the app can read from a follower and spare the leader. Follower 1 has applied 1043, so it returns the new name. One place took the write, and the copies now share the reading.',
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
    {
      kind: 'text',
      text: '**Writes go to one place. The copies follow, in the same order.**',
    },
    { kind: 'heading', text: 'Synchronous or asynchronous' },
    {
      kind: 'text',
      text: 'Go back to the moment the leader said "done". No follower had the change yet. What if the leader had crashed one second later?\n\nThat’s the big decision in replication: **when does the leader confirm a write?** If it waits for followers, a confirmed write is safe on several machines, but every write gets slower. If it doesn’t wait, writes are fast, but a confirmed write might exist on one machine only. Many setups split the difference: one follower is synchronous and the rest are asynchronous. Here’s one write going through that setup.',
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
            caption: 'This time the leader is set up to wait for follower 1 before it says yes, and not to wait for follower 2. The app sends a write to the leader and waits for the answer.',
            focus: ['app', 'leader'],
            activeEdges: ['a-l'],
            nodeState: { app: { note: 'waiting…' } },
            packets: [{ path: ['app', 'leader'], label: 'UPDATE …' }],
          },
          {
            title: 'The leader logs it locally',
            caption: 'The leader writes the change to its own log. If it confirmed now, that would be asynchronous replication: fast, but the write would exist on one machine only.',
            focus: ['leader'],
            nodeState: { app: { note: 'waiting…' }, leader: { tone: 'busy', badge: 'log at #1044' } },
          },
          {
            title: 'The change goes to both followers',
            caption: 'The leader sends the record to both followers. It’s set up to wait for follower 1 only.',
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
            caption: 'Follower 1 writes the record to its own log and sends back an acknowledgement. Follower 2 is still working on it, and the leader doesn’t wait for it.',
            focus: ['leader', 'f1'],
            activeEdges: ['l-f1'],
            nodeState: { app: { note: 'waiting…' }, f1: { tone: 'ok', badge: 'has #1044' }, f2: { tone: 'busy', badge: 'applying' } },
            packets: [{ path: ['f1', 'leader'], label: 'ack #1044', tone: 'response' }],
          },
          {
            title: 'Now the write is confirmed',
            caption: 'With one acknowledgement in hand, the leader confirms the write. It now lives on at least two machines, so losing the leader alone can’t lose it. The price was one extra round trip to a follower on every write.',
            focus: ['app', 'leader'],
            activeEdges: ['a-l'],
            nodeState: { leader: { tone: 'ok', badge: 'log at #1044' }, f1: { tone: 'ok', badge: 'has #1044' }, f2: { tone: 'busy', badge: 'applying' } },
            packets: [{ path: ['leader', 'app'], label: 'COMMIT OK', tone: 'response' }],
          },
          {
            title: 'Follower 2 catches up on its own',
            caption: 'A moment later follower 2 finishes too, and nobody waited for it. Had the leader died in between, follower 1 would still have held the write. That safety is what the extra round trip bought.',
            focus: ['leader', 'f1', 'f2'],
            nodeState: { leader: { tone: 'ok', badge: 'log at #1044' }, f1: { tone: 'ok', badge: 'has #1044' }, f2: { tone: 'ok', badge: 'has #1044' } },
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
      text: 'MySQL’s semi-synchronous replication waits for at least one replica to confirm it has received the change, and can fall back to asynchronous after a timeout. PostgreSQL lets you name which standbys must confirm. Asynchronous replication is still a very common default, because it keeps writes fast.',
    },
    {
      kind: 'text',
      text: '**Waiting for a copy makes every write safer, and every write slower.**',
    },
    { kind: 'heading', text: 'Replication lag and reading your own writes' },
    {
      kind: 'text',
      text: 'An asynchronous follower is always a little behind, like a branch waiting for the clerk’s next entries. Usually the **replication lag** is well under a second. It can grow to seconds or even minutes when a follower is overloaded, recovering from a restart, or on a slow network link. Reads from that follower return slightly old data.\n\nOften nobody minds: a like count that’s two seconds old hurts no one. But in one case, old data looks exactly like a bug.',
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
            caption: 'Asha edits her profile and taps Save. The browser sends the new name to the app.',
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
            packets: [
              { path: ['app', 'leader'], label: 'UPDATE users' },
              { path: ['leader', 'app'], label: 'COMMIT OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: '"Saved"',
            caption: 'The app tells Asha her change was saved. The leader has started sending 1045 to the follower, but it hasn’t arrived yet.',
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
            caption: 'To spread load, the app reads from the follower. The follower is still at 1044, so it returns the old name. It isn’t broken. It’s just behind.',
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
            caption: 'The page shows "Asha". She was just told her change was saved, and now it looks like it wasn’t. So she tries again, or reports a bug.',
            focus: ['user', 'app'],
            activeEdges: ['u-a'],
            nodeState: { user: { tone: 'warn', badge: 'old name', note: 'thinks the save failed' }, f1: { tone: 'warn', badge: 'Asha #1044' } },
            packets: [{ path: ['app', 'user'], label: 'name: Asha', tone: 'response' }],
          },
          {
            title: 'The fix: check the log position',
            caption: 'Now the same reload with one of the fixes described below. The app remembers that Asha’s last write was at position 1045. The follower has only reached 1044, so this read goes to the leader instead.',
            focus: ['app', 'leader', 'f1'],
            activeEdges: ['a-l'],
            nodeState: { app: { tone: 'busy', badge: 'needs #1045' }, leader: { tone: 'ok', badge: 'Asha K. #1045' }, f1: { tone: 'warn', badge: 'Asha #1044' } },
            packets: [
              { path: ['app', 'leader'], label: 'SELECT name' },
              { path: ['leader', 'app'], label: '"Asha K."', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Routing check (sketch)', content: 'last write by Asha    at #1045\nfollower has applied  up to #1044\n1044 < 1045  ->  read from the leader' }],
          },
          {
            title: 'Asha sees her new name',
            caption: 'The page shows "Asha K.", exactly what she saved. Only Asha’s reads needed this care, and only for a moment. Everyone else kept reading from the follower.',
            focus: ['user', 'app'],
            activeEdges: ['u-a'],
            nodeState: { user: { tone: 'ok', badge: 'new name' }, f1: { tone: 'warn', badge: 'Asha #1044' } },
            packets: [{ path: ['app', 'user'], label: 'name: Asha K.', tone: 'response' }],
          },
          {
            title: 'A moment later, the follower catches up',
            caption: 'Record 1045 reaches the follower and is applied, so it can serve Asha’s reads again. Nothing was ever lost. Without the fix, her first read simply came too early.',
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
      text: 'What Asha expected has a name: **read-your-own-writes** consistency, also called read-after-write. Once you save something, you see it. Three common ways to give her that:',
    },
    {
      kind: 'list',
      items: [
        '**Read the user’s own data from the leader.** Always read a user’s own profile from the leader, and other people’s profiles from followers.',
        '**Read from the leader for a short while after a write.** Remember when each user last wrote, and send their reads to the leader for a little while afterwards.',
        '**Track log positions.** Remember the log position of the user’s last write, 1045 for Asha. Read only from a follower that has applied at least that position; otherwise use the leader or wait.',
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'A related surprise: if one user’s reads land on different followers, a new value can appear and then vanish when the next read hits a follower that’s further behind. Sending each user to the same follower avoids this. [Consistency Models](lesson:consistency-models) names and compares these guarantees.',
    },
    {
      kind: 'text',
      text: '**A follower is never wrong, only late. Send reads where late doesn’t hurt.**',
    },
    {
      kind: 'think',
      question: 'Why not make every follower synchronous, so no confirmed write is ever lost and reads are never stale?',
      answer:
        'Because every write would then wait for the slowest follower. And if any one follower crashes or its network link stalls, writes stop completing. You’d swap a data-loss risk for an availability problem. That’s why setups usually make one follower (or a majority of servers) synchronous and leave the rest asynchronous. Consensus protocols, covered in [Consensus and Leader Election](lesson:consensus-and-leader-election), build on that "wait for a majority" idea.',
    },
    { kind: 'heading', text: 'Failover: when the leader dies' },
    {
      kind: 'text',
      text: 'Back to Ravi’s Saturday night, but this time he has followers. They only help if someone notices the leader is gone and promotes one of them. That’s **failover**. An operator can do it by hand, or a monitoring process can do it automatically. Here’s an automatic failover, with one unlucky write that doesn’t survive it.',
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
            caption: 'db-1 is the leader at log position 1051. Replication is asynchronous: db-2 has reached 1050 and db-3 only 1047. Entry 1051 was confirmed to the client a moment ago but hasn’t been sent yet.',
            focus: ['app', 'db1', 'db2', 'db3'],
            activeEdges: ['a-1', '1-2', '1-3'],
            nodeState: { db1: { tone: 'ok', badge: 'LEADER #1051' }, db2: { badge: 'at #1050' }, db3: { badge: 'at #1047' } },
          },
          {
            title: 'The leader crashes',
            caption: 'db-1’s hardware fails. Writes from the app now fail or hang. Entry 1051 exists only on db-1’s disk, and nobody can reach it.',
            focus: ['app', 'db1'],
            activeEdges: ['a-1'],
            nodeState: { db1: { tone: 'error', badge: 'down' }, db2: { badge: 'at #1050' }, db3: { badge: 'at #1047' }, app: { tone: 'warn', note: 'writes failing' } },
            packets: [{ path: ['app', 'db1'], label: 'UPDATE …', tone: 'error' }],
          },
          {
            title: 'The monitor detects the failure',
            caption: 'The monitor sends regular health checks. db-1 stops answering, and after a **timeout** the monitor [declares it dead](lesson:failure-detection-and-gossip). Too short a timeout causes needless failovers during a brief slowdown. Too long a timeout means a longer outage.',
            focus: ['mon', 'db1'],
            activeEdges: ['m-1'],
            nodeState: { mon: { tone: 'warn', badge: 'db-1 down' }, db1: { tone: 'error', badge: 'down' }, app: { tone: 'warn', note: 'writes failing' } },
            packets: [{ path: ['mon', 'db1'], label: 'health check', tone: 'error' }],
          },
          {
            title: 'Promote the most up-to-date follower',
            caption: 'The monitor picks the follower with the most data, db-2 at 1050, and promotes it to leader. Entry 1051 never left db-1, so it’s **lost**, even though the client was told it succeeded. That’s the price of asynchronous replication.',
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
            caption: 'The app’s writes now go to db-2, for example through an updated DNS name, a proxy, or the configuration the app reads. Writes work again. The outage lasted from the crash until this moment.',
            show: ['a-2'],
            focus: ['app', 'db2'],
            activeEdges: ['a-2'],
            nodeState: { db1: { tone: 'error', badge: 'down' }, db2: { tone: 'ok', badge: 'LEADER #1051' }, app: { tone: 'ok', note: 'writes work again' } },
            packets: [
              { path: ['app', 'db2'], label: 'UPDATE …' },
              { path: ['db2', 'app'], label: 'COMMIT OK', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'New leader’s log', content: '#1050  (last entry from db-1)\n#1051  new write, accepted by db-2\n\nNote: db-1 also had a #1051, with different data.' }],
          },
          {
            title: 'The old leader comes back',
            caption: 'When db-1 restarts, it must rejoin as a **follower** of db-2, not carry on as leader. Its own entry 1051 clashes with db-2’s, so db-1 throws it away and copies db-2’s log instead. The cluster has three copies again, minus one write that was confirmed and then lost.',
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
      text: 'Failover is where replication gets genuinely hard. Three things can go wrong:',
    },
    {
      kind: 'list',
      items: [
        '**Lost writes.** With asynchronous replication, writes the old leader confirmed but hadn’t sent yet are gone. Worse, other systems may have seen them: a cache, a search index, an email already sent. Now they disagree with the database. Ids can even be reused. Say the old leader gave order number 1051 to Asha. The new leader never saw it and gives 1051 to Rohan, so Asha’s receipt now points at Rohan’s order.',
        '**Split brain.** What if the old leader wasn’t dead, only cut off by a network problem? It may keep accepting writes while the new leader does too. Two leaders means two versions of the data drifting apart. Systems guard against this by **fencing** the old leader (cutting its power or blocking its access). They also elect leaders with a **consensus protocol**, a set of rules that lets servers agree on one leader by majority vote ([Consensus and Leader Election](lesson:consensus-and-leader-election)).',
        '**Choosing the timeout.** Detecting a failure always means waiting long enough to be fairly sure. A false alarm triggers a failover nobody needed, with all the risks above.',
      ],
    },
    {
      kind: 'text',
      text: 'Split brain is the scariest of the three, so here it is step by step. Nothing crashes in this story. A network fault simply cuts db-1 and one app server off from everything else.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Split brain: the old leader was only cut off',
        width: 800,
        height: 390,
        nodes: [sbApp1, sbApp2, sbDb1, sbDb2, sbMon],
        edges: [
          { id: 'a1-1', from: 'app1', to: 'db1' },
          { id: 'a2-1', from: 'app2', to: 'db1' },
          { id: 'a2-2', from: 'app2', to: 'db2', hidden: true },
          { id: '1-2', from: 'db1', to: 'db2' },
          { id: 'x12', from: 'db1', to: 'db2', dashed: true, hidden: true },
          { id: 'm-1', from: 'mon', to: 'db1', dashed: true },
          { id: 'm-2', from: 'mon', to: 'db2', dashed: true },
        ],
        groups: [
          { id: 'side1', label: 'Side 1: db-1 and app server 1', x: 20, y: 30, w: 760, h: 140, hidden: true },
          { id: 'side2', label: 'Side 2: everything else', x: 20, y: 200, w: 760, h: 175, hidden: true },
        ],
        steps: [
          {
            title: 'Before the split',
            caption: 'db-1 is the leader, and both app servers send their writes to it. db-2 follows, caught up at log position 1050. The monitor checks db-1’s health every few seconds.',
            focus: ['app1', 'app2', 'db1', 'db2', 'mon'],
            activeEdges: ['a1-1', 'a2-1', '1-2', 'm-1'],
            nodeState: { db1: { tone: 'ok', badge: 'LEADER #1050' }, db2: { badge: 'at #1050' } },
          },
          {
            title: 'The network splits, but nothing crashes',
            caption: 'A network fault cuts side 1 off from side 2. Every machine keeps running. db-1 still believes it’s the leader, because nothing has told it otherwise.',
            show: ['side1', 'side2', 'x12'],
            hide: ['1-2', 'a2-1'],
            focus: ['app1', 'db1', 'db2'],
            activeEdges: ['x12'],
            nodeState: { db1: { tone: 'warn', badge: 'still leader' }, db2: { badge: 'at #1050' } },
          },
          {
            title: 'The monitor can’t reach db-1',
            caption: 'From side 2, a server that’s cut off looks exactly like a dead one. The health checks get no answer, and after the timeout the monitor declares db-1 dead.',
            focus: ['mon', 'db1'],
            activeEdges: ['m-1'],
            nodeState: { mon: { tone: 'warn', badge: 'db-1 down?' }, db1: { tone: 'warn', badge: 'still leader' } },
            packets: [{ path: ['mon', 'db1'], label: 'health check', tone: 'error' }],
          },
          {
            title: 'db-2 is promoted',
            caption: 'The monitor promotes db-2, exactly as in a normal failover. Now two servers each believe they’re the leader.',
            focus: ['mon', 'db2', 'db1'],
            activeEdges: ['m-2'],
            nodeState: { db1: { tone: 'warn', badge: 'still leader' }, db2: { tone: 'ok', badge: 'LEADER #1050' } },
            packets: [{ path: ['mon', 'db2'], label: 'promote', tone: 'event' }],
          },
          {
            title: 'Side 2 takes a write',
            caption: 'App server 2 is repointed to db-2. Rohan places an order, and db-2 gives it the next number in its log: 1051.',
            show: ['a2-2'],
            focus: ['app2', 'db2'],
            activeEdges: ['a2-2'],
            nodeState: { db1: { tone: 'warn', badge: 'still leader' }, db2: { tone: 'ok', badge: '#1051 Rohan' } },
            packets: [
              { path: ['app2', 'db2'], label: 'INSERT order' },
              { path: ['db2', 'app2'], label: 'COMMIT OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Side 1 takes a write too',
            caption: 'App server 1 can still reach db-1, and db-1 still accepts writes. Asha places an order, and db-1 also numbers it 1051.',
            focus: ['app1', 'db1'],
            activeEdges: ['a1-1'],
            nodeState: { db1: { tone: 'warn', badge: '#1051 Asha' }, db2: { badge: '#1051 Rohan' } },
            packets: [
              { path: ['app1', 'db1'], label: 'INSERT order' },
              { path: ['db1', 'app1'], label: 'COMMIT OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Two leaders, two histories',
            caption: 'Both orders were confirmed, and both are number 1051. When the network heals, nothing can merge the two logs on its own. That’s **split brain**. Systems prevent it by fencing the old leader, or by letting a server lead only while a majority agrees.',
            focus: ['db1', 'db2'],
            nodeState: { db1: { tone: 'error', badge: '#1051 Asha' }, db2: { tone: 'error', badge: '#1051 Rohan' } },
            inspect: [
              { label: 'db-1’s log', content: '#1050  (shared history)\n#1051  order 1051 for Asha' },
              { label: 'db-2’s log', content: '#1050  (shared history)\n#1051  order 1051 for Rohan' },
            ],
          },
        ],
      },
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
      text: 'If someone runs `DELETE FROM users` by mistake, every follower deletes the same rows moments later. A branch copies a wrong entry from the head office just as faithfully as a right one. Replicas protect you from a dead machine, not from a bad write. You still need backups you can restore to a point in time.',
    },
    { kind: 'heading', text: 'Try it: the Replication Playground' },
    {
      kind: 'text',
      text: 'Here’s a small cluster you can break. The client writes to node A, the leader, and nodes B and C follow. Each node holds one number, a balance that starts at 100, and each write raises it by 10. Every node shows its version (its last applied log position) and the newest entries in its log.\n\nWrite, then read from a follower before the change reaches it. Switch between async, semi-sync and sync, and compare how long each write takes. Then click the leader to crash it, and watch which writes survive the failover. Time is slowed down so you can follow each message: here replication takes seconds, where a real follower is usually well under a second behind.',
    },
    { kind: 'lab', lab: 'replication' },
    { kind: 'heading', text: 'Beyond one leader' },
    {
      kind: 'text',
      text: 'Single-leader replication is the most common design, but not the only one.\n\n**Multi-leader replication** lets several servers accept writes, usually one leader per region or data center, and each one sends its changes to the others. Local users get fast writes, and each region keeps working if another is cut off. The catch is **write conflicts**. Two users can change the same record in two regions at the same moment, and the system must decide the result. "Last write wins" keeps the write with the latest timestamp. It’s simple, but it silently drops the other write. Other approaches merge the changes or ask the application to choose ([Real-Time Collaboration: OT and CRDTs](lesson:real-time-collaboration-crdts) shows data types that merge on their own).\n\nApps that work offline face the same problem. A notes app that syncs your phone and laptop treats each device like a leader.\n\n**Leaderless replication** drops the leader altogether. Any replica accepts writes. The client, or a coordinator node acting for it, sends each write to several replicas and reads from several replicas. Cassandra, ScyllaDB and Riak work this way, following the design of Amazon’s Dynamo paper.\n\nThe key idea is a **quorum**. With N replicas, a write must be acknowledged by W of them, and a read must ask R of them. If **W + R > N**, the replicas you read from and the replicas that took the latest write must share at least one. So at least one reply carries the latest value.',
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
            caption: 'Three equal replicas and no leader, each holding version 6 of Asha’s profile. The client sends the new value, tagged version 7, to all three at once. Replica 3 is unreachable right now.',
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
            caption: 'Replicas 1 and 2 store version 7 and acknowledge. Replica 3 misses the write. Two acknowledgements meet W = 2, so the write counts as a success.',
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
            caption: 'A read asks R = 2 replicas. Say it reaches replicas 2 and 3, and one of them is stale.',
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
            caption: 'The replies disagree. But W + R = 4 is greater than N = 3, so at least one of the two replicas read had taken the write. The client keeps the reply with the highest version: version 7.',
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
            caption: 'The client noticed replica 3 is behind, so it writes version 7 back to it. This is called **read repair**. All three copies agree again. Leaderless systems also run background processes that compare replicas and fix differences.',
            focus: ['client', 'r3'],
            activeEdges: ['c-3'],
            nodeState: { r1: { badge: 'v7' }, r2: { badge: 'v7' }, r3: { tone: 'ok', badge: 'v7' } },
            packets: [
              { path: ['client', 'r3'], label: 'v7: Asha K.', tone: 'data' },
              { path: ['r3', 'client'], label: 'ack', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Make W + R bigger than N, and every read group overlaps every write group.**',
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
    'Replication keeps copies of the same data on several machines, to **survive failures, serve more reads, stay close to users and keep data safe** when a disk dies.',
    'In **single-leader** replication, every write goes to the leader, which streams its log to followers that apply it in the same order. Reads can go to any copy.',
    '**Asynchronous** replication is fast but can lose recently confirmed writes in a failover. **Synchronous** is safe but slow and fragile. **Semi-synchronous** waits for one follower and sits in between.',
    'A follower is never wrong, only late. **Replication lag** makes follower reads stale, so give users **read-your-own-writes** by reading their own data from the leader or by tracking log positions.',
    '**Failover** promotes the most up-to-date follower, but risks lost writes and **split brain**. **Leaderless** systems use quorums instead: W + R > N makes read and write groups overlap.',
    'Replication is **not a backup**: a bad write is copied everywhere.',
  ],
  explainIt:
    'I’d use single-leader replication. All writes go to the leader, which records each change in its log and streams the log to followers. They apply it in the same order and can serve reads. Asynchronous replication keeps writes fast, but followers lag, so a user can save something and then read stale data. I fix that by reading a user’s own data from the leader for a while after they write, or by tracking log positions. If the leader dies, failover promotes the most up-to-date follower and repoints clients. Any writes the old leader hadn’t shipped are lost, and the old leader must be fenced off to avoid split brain. If losing a confirmed write is unacceptable, I make at least one follower synchronous and accept slower writes.',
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
