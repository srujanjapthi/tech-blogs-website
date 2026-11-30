import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode, NodeState } from '@/engine/diagram/types';

// ---------- Shared helpers ----------

const follower = (term: number, note?: string): NodeState => ({ badge: 'follower', note: note ?? `term ${term}` });
const candidate = (term: number, votes: string): NodeState => ({ tone: 'busy', badge: 'candidate', note: `term ${term} · ${votes}` });
const leader = (term: number, note?: string): NodeState => ({ tone: 'ok', badge: 'leader', note: note ?? `term ${term}` });
const crashed: NodeState = { tone: 'error', badge: 'crashed', note: 'no heartbeats sent' };

const serverInfo =
  'One member of the consensus group. Every member stores its current **term**, who it voted for in that term, and its copy of the **log**, all on disk so they survive a restart.';

// ---------- Election diagram (5 nodes) ----------

const e1: DiagramNode = { id: 's1', label: 'S1', kind: 'server', x: 130, y: 80, info: serverInfo };
const e2: DiagramNode = { id: 's2', label: 'S2', kind: 'server', x: 130, y: 300, info: serverInfo };
const e3: DiagramNode = { id: 's3', label: 'S3', kind: 'server', x: 400, y: 190, info: serverInfo };
const e4: DiagramNode = { id: 's4', label: 'S4', kind: 'server', x: 670, y: 80, info: serverInfo };
const e5: DiagramNode = { id: 's5', label: 'S5', kind: 'server', x: 670, y: 300, info: serverInfo };

const electionEdges: DiagramEdge[] = [
  { id: 's3-s1', from: 's3', to: 's1', dashed: true },
  { id: 's3-s2', from: 's3', to: 's2', dashed: true },
  { id: 's3-s4', from: 's3', to: 's4', dashed: true },
  { id: 's3-s5', from: 's3', to: 's5', dashed: true },
];
const allElectionEdges = ['s3-s1', 's3-s2', 's3-s4', 's3-s5'];

// ---------- Log replication diagram (client + 3 nodes) ----------

const client: DiagramNode = {
  id: 'client',
  label: 'Client',
  sublabel: 'app server',
  kind: 'service',
  x: 100,
  y: 190,
  info: 'A program that wants to store something in the cluster, for example an app server writing a configuration value. It talks to the leader.',
};
const r1: DiagramNode = {
  id: 'r1',
  label: 'S1',
  sublabel: 'leader',
  kind: 'server',
  x: 380,
  y: 190,
  info: 'The **leader** for the current term. All writes go through it. It appends them to its log and replicates them to the followers.',
};
const r2: DiagramNode = { id: 'r2', label: 'S2', sublabel: 'follower', kind: 'server', x: 660, y: 90, info: 'A follower. It accepts log entries from the leader and never takes writes from clients directly.' };
const r3: DiagramNode = { id: 'r3', label: 'S3', sublabel: 'follower', kind: 'server', x: 660, y: 300, info: 'Another follower. In this example it is a little slower to reply, which is fine: the leader only needs a majority.' };

const replicationEdges: DiagramEdge[] = [
  { id: 'c-r1', from: 'client', to: 'r1' },
  { id: 'r1-r2', from: 'r1', to: 'r2' },
  { id: 'r1-r3', from: 'r1', to: 'r3' },
];

// ---------- Failure diagram (3 nodes) ----------

const f1: DiagramNode = { id: 'f1', label: 'S1', kind: 'server', x: 140, y: 190, info: 'The original leader. In this story it crashes and later restarts.' };
const f2: DiagramNode = { id: 'f2', label: 'S2', kind: 'server', x: 560, y: 80, info: serverInfo };
const f3: DiagramNode = { id: 'f3', label: 'S3', kind: 'server', x: 560, y: 300, info: serverInfo };

const failureEdges: DiagramEdge[] = [
  { id: 'f1-f2', from: 'f1', to: 'f2', dashed: true },
  { id: 'f1-f3', from: 'f1', to: 'f3', dashed: true },
  { id: 'f2-f3', from: 'f2', to: 'f3', dashed: true },
];

// ---------- Fencing diagram ----------

const clientA: DiagramNode = { id: 'ca', label: 'Worker A', kind: 'worker', x: 110, y: 90, info: 'A worker that wants exclusive access to a shared resource, for example to be the only one writing a report file.' };
const clientB: DiagramNode = { id: 'cb', label: 'Worker B', kind: 'worker', x: 110, y: 300, info: 'A second worker competing for the same lock.' };
const lockSvc: DiagramNode = {
  id: 'lock',
  label: 'Lock service',
  sublabel: 'etcd / ZooKeeper',
  kind: 'server',
  x: 400,
  y: 190,
  w: 150,
  info: 'A coordination service built on consensus. It grants a lock as a **lease** that expires unless renewed, and hands out a number that grows with every grant.',
};
const storage: DiagramNode = {
  id: 'store',
  label: 'Storage',
  sublabel: 'checks tokens',
  kind: 'storage',
  x: 690,
  y: 190,
  info: 'The shared resource. It remembers the highest fencing token it has seen and rejects writes that carry a lower one.',
};

const fencingEdges: DiagramEdge[] = [
  { id: 'ca-lock', from: 'ca', to: 'lock' },
  { id: 'cb-lock', from: 'cb', to: 'lock' },
  { id: 'ca-store', from: 'ca', to: 'store', curve: -40 },
  { id: 'cb-store', from: 'cb', to: 'store', curve: 40 },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'In [Database Replication](lesson:database-replication) one node, the leader, accepts writes and the others copy it. That raises questions we skipped. Who decides which node is the leader? When the leader dies, how do the others agree on a replacement without ending up with **two** leaders that both accept writes (a situation called **split brain**)?\n\nPicture a bank account holding $100, with two leaders. The customer withdraws $100 through each one. Both say yes, and the bank has paid out $200.\n\nAgreeing sounds easy until you remember what a network does. Machines crash. Messages are delayed, lost, duplicated or arrive out of order. A [network partition](lesson:cap-theorem-and-pacelc) can split the cluster in two. And a node that is merely slow [looks exactly like a node that is dead](lesson:failure-detection-and-gossip): you sent a message and nothing came back. **Consensus** is the problem of getting a group of machines to agree on a value, or on an order of operations, despite all of this.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'Think of a committee of five that makes decisions by majority vote. Any two majorities (3 of 5) must share at least one member, so two conflicting decisions can never both pass. That single property, overlapping majorities, is the heart of the algorithms in this lesson.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Consensus', meaning: 'Getting several machines to agree on one value (or one sequence of values) so that, once decided, the decision never changes.' },
        { term: 'Replicated log', meaning: 'An ordered list of commands (like `SET x = 5`) that every node stores in the same order. Applying the same commands in the same order gives every node the same state. This is called **state machine replication**. The **state machine** is just the data the commands build, such as a key-value map. Two cooks who follow the same recipe steps in the same order end up with the same cake.' },
        { term: 'Leader, follower, candidate', meaning: 'The three roles a node can be in under the Raft algorithm. Followers are passive, a candidate is asking for votes, and the leader handles all writes.' },
        { term: 'Term', meaning: 'A numbered period of time (1, 2, 3, …). Each term starts with an election and has at most one leader. Terms only go up.' },
        { term: 'Majority (quorum)', meaning: 'More than half the nodes: 2 of 3, 3 of 5. Decisions need a majority so that any two decisions involve at least one common node.' },
        { term: 'Committed', meaning: 'A log entry is committed once the leader knows it is stored on a majority of nodes. From then on it is never lost or changed.' },
      ],
    },
    { kind: 'heading', text: 'What consensus guarantees' },
    {
      kind: 'list',
      items: [
        '**Agreement (safety).** No two nodes ever decide differently. With a replicated log: no two nodes ever apply different commands at the same position.',
        '**Validity.** Whatever is decided was actually proposed by someone. The algorithm cannot invent values.',
        '**Progress (liveness).** The group eventually decides, *as long as a majority of nodes are running and can exchange messages with reasonable delays*. If too many nodes are down, it stops and waits rather than guessing.',
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'What these algorithms assume',
      text: 'Raft and Paxos assume nodes can crash, restart, or be slow, and messages can be lost or delayed. They do not assume nodes lie. Tolerating malicious or corrupted nodes (called **Byzantine faults**) needs different and more expensive protocols. Also note the trade: when messages are badly delayed, Raft may pause, but it never breaks agreement.',
    },
    { kind: 'heading', text: 'Raft in one paragraph' },
    {
      kind: 'text',
      text: '**Raft** is the consensus algorithm behind many modern systems. It was published in 2014 and designed to be easier to understand than the older Paxos. It splits the problem in two. First, **elect a leader**. Then the leader **replicates a log**: clients send commands to the leader, the leader appends them to its log and copies them to the followers, and an entry counts as decided once a majority has stored it.\n\nTime is divided into **terms**. Every message carries the sender’s term. If a node sees a higher term than its own, it adopts that term and becomes a follower. If it receives a message with an older term, it rejects it. This is how stale leaders are detected and ignored.',
    },
    { kind: 'heading', text: 'Step through an election' },
    {
      kind: 'text',
      text: 'A follower expects to hear from the leader regularly. The leader sends small "I am alive" messages called **heartbeats**, like those in [Real-Time Communication](lesson:real-time-communication). Each follower has an **election timeout**: if it hears nothing for that long, it assumes there is no leader and starts an election. The timeout is chosen at random from a range (the Raft paper suggests something like 150–300 ms) so that, usually, one node times out well before the others. Here is a fresh five-node cluster electing its first leader.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Electing a leader in a five-node cluster',
        width: 800,
        height: 380,
        nodes: [e1, e2, e3, e4, e5],
        edges: electionEdges,
        steps: [
          {
            title: 'Everyone starts as a follower',
            caption: 'The cluster has just started. There is no leader, every node is a follower in term 0, and each one has picked a random election timeout.',
            nodeState: {
              s1: follower(0, 'term 0 · timeout 280 ms'),
              s2: follower(0, 'term 0 · timeout 240 ms'),
              s3: follower(0, 'term 0 · timeout 160 ms'),
              s4: follower(0, 'term 0 · timeout 300 ms'),
              s5: follower(0, 'term 0 · timeout 210 ms'),
            },
            inspect: [{ label: 'Random election timeouts', content: 'S1  280 ms\nS2  240 ms\nS3  160 ms   <- shortest\nS4  300 ms\nS5  210 ms' }],
          },
          {
            title: 'S3’s timer fires first',
            caption: 'After 160 ms with no word from a leader, S3 gives up waiting. It increases its term to 1, becomes a **candidate**, and votes for itself. It records the new term and its vote on disk.',
            focus: ['s3'],
            nodeState: {
              s3: candidate(1, 'votes 1/5'),
              s1: follower(0),
              s2: follower(0),
              s4: follower(0),
              s5: follower(0),
            },
            inspect: [{ label: 'S3 state on disk', content: 'currentTerm: 1\nvotedFor:    S3\nlog:         (empty)' }],
          },
          {
            title: 'S3 asks everyone for a vote',
            caption: 'S3 sends a **RequestVote** message to every other node at the same time. It includes its term and a summary of its log, so voters can refuse a candidate whose log is behind theirs.',
            focus: ['s3', 's1', 's2', 's4', 's5'],
            activeEdges: allElectionEdges,
            nodeState: { s3: candidate(1, 'votes 1/5') },
            packets: [
              { path: ['s3', 's1'], label: 'RequestVote t1' },
              { path: ['s3', 's2'], label: 'RequestVote t1' },
              { path: ['s3', 's4'], label: 'RequestVote t1' },
              { path: ['s3', 's5'], label: 'RequestVote t1' },
            ],
            inspect: [{ label: 'RequestVote', content: '{\n  "term": 1,\n  "candidateId": "S3",\n  "lastLogIndex": 0,\n  "lastLogTerm": 0\n}' }],
          },
          {
            title: 'Each node votes at most once per term',
            caption: 'Each follower sees term 1, which is newer than its own, so it moves to term 1. It has not voted in term 1 yet, and S3’s log is at least as up to date as its own, so it grants the vote and records `votedFor: S3` on disk. Any later candidate in term 1 will be refused.',
            focus: ['s1', 's2', 's4', 's5'],
            nodeState: {
              s3: candidate(1, 'votes 1/5'),
              s1: follower(1, 'term 1 · voted S3'),
              s2: follower(1, 'term 1 · voted S3'),
              s4: follower(1, 'term 1 · voted S3'),
              s5: follower(1, 'term 1 · voted S3'),
            },
            inspect: [{ label: 'Voting rules (each follower)', content: '1. candidate term >= my term?          yes\n2. already voted for someone else\n   in this term?                       no\n3. candidate log at least as up to\n   date as mine?                       yes\n=> grant vote, save votedFor = S3' }],
          },
          {
            title: 'The votes come back',
            caption: 'Replies from S1, S2 and S5 arrive. S4’s reply is still on the way, but that does not matter. S3 now has 4 votes, counting its own.',
            focus: ['s3', 's1', 's2', 's5'],
            activeEdges: ['s3-s1', 's3-s2', 's3-s5'],
            nodeState: {
              s3: candidate(1, 'votes 4/5'),
              s1: follower(1, 'term 1 · voted S3'),
              s2: follower(1, 'term 1 · voted S3'),
              s4: follower(1, 'term 1 · voted S3'),
              s5: follower(1, 'term 1 · voted S3'),
            },
            packets: [
              { path: ['s1', 's3'], label: 'vote granted', tone: 'response' },
              { path: ['s2', 's3'], label: 'vote granted', tone: 'response' },
              { path: ['s5', 's3'], label: 'vote granted', tone: 'response' },
            ],
            inspect: [{ label: 'RequestVote reply', content: '{ "term": 1, "voteGranted": true }' }],
          },
          {
            title: 'A majority makes a leader',
            caption: 'A majority of five is three. S3 has four, so it becomes **leader for term 1**. Because each node votes only once per term and a win needs a majority, two different leaders in the same term are impossible: their majorities would have to share a voter.',
            focus: ['s3'],
            nodeState: {
              s3: leader(1, 'term 1 · 4 of 5 votes'),
              s1: follower(1),
              s2: follower(1),
              s4: follower(1),
              s5: follower(1),
            },
          },
          {
            title: 'The leader sends heartbeats',
            caption: 'S3 immediately sends **AppendEntries** messages with no entries. These act as **heartbeats**: every time a follower receives one, it resets its election timer. As long as heartbeats keep arriving, nobody starts another election.',
            focus: ['s3', 's1', 's2', 's4', 's5'],
            activeEdges: allElectionEdges,
            loop: true,
            nodeState: {
              s3: leader(1),
              s1: follower(1, 'term 1 · timer reset'),
              s2: follower(1, 'term 1 · timer reset'),
              s4: follower(1, 'term 1 · timer reset'),
              s5: follower(1, 'term 1 · timer reset'),
            },
            packets: [
              { path: ['s3', 's1'], label: 'heartbeat', tone: 'event' },
              { path: ['s3', 's2'], label: 'heartbeat', tone: 'event' },
              { path: ['s3', 's4'], label: 'heartbeat', tone: 'event' },
              { path: ['s3', 's5'], label: 'heartbeat', tone: 'event' },
            ],
            inspect: [{ label: 'AppendEntries (heartbeat)', content: '{\n  "term": 1,\n  "leaderId": "S3",\n  "prevLogIndex": 0,\n  "prevLogTerm": 0,\n  "entries": [],\n  "leaderCommit": 0\n}' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'What happens if two followers time out at almost the same moment and both become candidates in term 1?',
      answer:
        'They split the votes. Say S3 gets votes from S1 and itself, and S5 gets S4 and itself, while S2’s reply is lost: neither reaches three, so nobody wins term 1. Each candidate waits for a **new random timeout**, and whichever fires first starts term 2 and usually wins. Randomness makes repeated ties unlikely, so elections normally finish within a timeout or two. No harm is done in the meantime: without a leader, nothing gets committed.',
    },
    { kind: 'heading', text: 'Step through log replication' },
    {
      kind: 'text',
      text: 'Once there is a leader, every write becomes an entry in the leader’s log. The leader’s job is to get that entry onto a majority of nodes before telling anyone it succeeded. Here is a three-node cluster (S1 is the leader in term 1) storing one key-value write. The log already holds two earlier entries.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Replicating one write',
        width: 800,
        height: 380,
        nodes: [client, r1, r2, r3],
        edges: replicationEdges,
        steps: [
          {
            title: 'The client sends a write to the leader',
            caption: 'The client wants to set `x` to 5. It sends the command to the leader. (If it had contacted a follower by mistake, the follower would tell it who the leader is.)',
            focus: ['client', 'r1'],
            activeEdges: ['c-r1'],
            nodeState: { client: { note: 'waiting…' } },
            packets: [{ path: ['client', 'r1'], label: 'SET x = 5' }],
            inspect: [{ label: 'Client request', content: 'PUT /v1/kv/x\n\n{ "value": 5 }' }],
          },
          {
            title: 'The leader appends the entry to its own log',
            caption: 'S1 writes the command to its log as entry 3, tagged with the current term. It is **not committed yet**: only one of three nodes has it, so the leader does not apply it or reply. Its **commit index**, the highest entry it knows is committed, stays at 2.',
            focus: ['r1'],
            nodeState: { r1: { tone: 'busy', badge: 'commit index 2', note: 'entry 3 not committed' }, client: { note: 'waiting…' } },
            inspect: [{ label: 'S1 log', content: 'index  term  command      status\n1      1     SET y = 1    committed\n2      1     SET z = 2    committed\n3      1     SET x = 5    new, uncommitted' }],
          },
          {
            title: 'The leader sends AppendEntries to the followers',
            caption: 'S1 sends the new entry to both followers in parallel. The message also says which entry comes right before it (index 2, term 1), so each follower can check that its log matches the leader’s up to that point.',
            focus: ['r1', 'r2', 'r3'],
            activeEdges: ['r1-r2', 'r1-r3'],
            nodeState: { client: { note: 'waiting…' } },
            packets: [
              { path: ['r1', 'r2'], label: 'AppendEntries', tone: 'data' },
              { path: ['r1', 'r3'], label: 'AppendEntries', tone: 'data' },
            ],
            inspect: [{ label: 'AppendEntries', content: '{\n  "term": 1,\n  "leaderId": "S1",\n  "prevLogIndex": 2,\n  "prevLogTerm": 1,\n  "entries": [\n    { "index": 3, "term": 1, "cmd": "SET x = 5" }\n  ],\n  "leaderCommit": 2\n}' }],
          },
          {
            title: 'Followers check and append',
            caption: 'Each follower has entry 2 from term 1, so the check passes. Each appends entry 3 to its log on disk. They do **not** apply it to their data yet: they only apply entries the leader has declared committed.',
            focus: ['r2', 'r3'],
            nodeState: {
              r2: { badge: 'has entry 3', note: 'stored, not applied' },
              r3: { badge: 'has entry 3', note: 'stored, not applied' },
              client: { note: 'waiting…' },
            },
            inspect: [{ label: 'S2 log (S3 is the same)', content: 'index  term  command\n1      1     SET y = 1\n2      1     SET z = 2\n3      1     SET x = 5    <- appended' }],
          },
          {
            title: 'S2 confirms; S3 is slow',
            caption: 'S2’s success reply reaches the leader. S3’s reply is delayed somewhere in the network. The leader records that S2 now holds everything up to entry 3.',
            focus: ['r1', 'r2'],
            activeEdges: ['r1-r2'],
            nodeState: { r3: { tone: 'warn', badge: 'slow reply' }, client: { note: 'waiting…' } },
            packets: [{ path: ['r2', 'r1'], label: 'success', tone: 'response' }],
            inspect: [
              { label: 'AppendEntries reply', content: '{ "term": 1, "success": true }' },
              { label: 'Highest entry on each node', content: 'S1 (itself)  3\nS2           3\nS3           2   (no reply yet)' },
            ],
          },
          {
            title: 'Stored on a majority: committed',
            caption: 'Entry 3 is now on S1 and S2: two of three nodes, a majority. The leader advances its **commit index** to 3. From this moment the entry is permanent: any future leader must win votes from a majority, at least one of those voters holds entry 3, and a node only votes for candidates whose logs are at least as up to date as its own.',
            focus: ['r1'],
            nodeState: { r1: { tone: 'ok', badge: 'commit index 3', note: 'entry 3 committed' }, client: { note: 'waiting…' } },
            inspect: [{ label: 'Commit rule', content: 'entry 3 stored on: S1, S2   (2 of 3)\nmajority of 3 = 2           -> committed\ncommitIndex: 2 -> 3' }],
          },
          {
            title: 'The leader applies the command',
            caption: 'S1 applies entry 3 to its **state machine**, here a key-value map. Now `x` really is 5 on the leader.',
            focus: ['r1'],
            nodeState: { r1: { tone: 'ok', badge: 'x = 5', note: 'applied up to entry 3' }, client: { note: 'waiting…' } },
            inspect: [{ label: 'S1 key-value state', content: '{ "y": 1, "z": 2, "x": 5 }' }],
          },
          {
            title: 'The client gets its answer',
            caption: 'Only now does the leader reply with success. If the leader had crashed before this point, the client would see a timeout and retry, ideally with an [idempotency key](lesson:delivery-guarantees-and-idempotency) so the write is not applied twice.',
            focus: ['client', 'r1'],
            activeEdges: ['c-r1'],
            packets: [{ path: ['r1', 'client'], label: '200 OK', tone: 'response' }],
            nodeState: { client: { tone: 'ok', badge: 'saved' } },
          },
          {
            title: 'Followers learn the entry is committed',
            caption: 'The next AppendEntries (a heartbeat or the next write) carries `leaderCommit: 3`. By now S3’s delayed reply has also arrived, so all three nodes hold entry 3.',
            focus: ['r1', 'r2', 'r3'],
            activeEdges: ['r1-r2', 'r1-r3'],
            packets: [
              { path: ['r1', 'r2'], label: 'leaderCommit 3', tone: 'event' },
              { path: ['r1', 'r3'], label: 'leaderCommit 3', tone: 'event' },
            ],
            inspect: [{ label: 'AppendEntries (heartbeat)', content: '{\n  "term": 1,\n  "leaderId": "S1",\n  "prevLogIndex": 3,\n  "prevLogTerm": 1,\n  "entries": [],\n  "leaderCommit": 3\n}' }],
          },
          {
            title: 'Followers apply it too',
            caption: 'S2 and S3 apply entry 3. All three state machines now hold the same data, because they applied the same commands in the same order.',
            focus: ['r1', 'r2', 'r3'],
            nodeState: {
              r1: { tone: 'ok', badge: 'x = 5' },
              r2: { tone: 'ok', badge: 'x = 5', note: 'applied up to entry 3' },
              r3: { tone: 'ok', badge: 'x = 5', note: 'applied up to entry 3' },
            },
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'Real Raft has a few more rules we left out. When a follower’s log does not match (`prevLogIndex` check fails), the leader steps back and resends earlier entries until the logs agree, and conflicting follower entries are overwritten. And a leader only uses the "stored on a majority" count to commit entries from **its own term**; older entries become committed along with them. The Raft paper explains why that rule is needed.',
    },
    { kind: 'heading', text: 'When the leader fails' },
    {
      kind: 'text',
      text: 'The whole point of consensus is to survive failures without human help. Watch a three-node cluster lose its leader. All three nodes already hold log entries 1–3 from term 1.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The leader crashes and the cluster recovers',
        width: 800,
        height: 380,
        nodes: [f1, f2, f3],
        edges: failureEdges,
        steps: [
          {
            title: 'Normal operation',
            caption: 'S1 is the leader in term 1 and sends regular heartbeats. S2 and S3 keep resetting their election timers.',
            activeEdges: ['f1-f2', 'f1-f3'],
            loop: true,
            nodeState: { f1: leader(1), f2: follower(1, 'term 1 · timeout 190 ms'), f3: follower(1, 'term 1 · timeout 260 ms') },
            packets: [
              { path: ['f1', 'f2'], label: 'heartbeat', tone: 'event' },
              { path: ['f1', 'f3'], label: 'heartbeat', tone: 'event' },
            ],
          },
          {
            title: 'The leader crashes',
            caption: 'S1’s machine dies. No error message is sent: the followers simply stop receiving heartbeats. From their point of view, a crashed leader and a very slow network look the same.',
            focus: ['f1'],
            nodeState: { f1: crashed, f2: follower(1, 'term 1 · no heartbeat'), f3: follower(1, 'term 1 · no heartbeat') },
          },
          {
            title: 'S2 times out and becomes a candidate',
            caption: 'S2’s 190 ms timeout expires first. It moves to **term 2**, becomes a candidate and votes for itself.',
            focus: ['f2'],
            nodeState: { f1: crashed, f2: candidate(2, 'votes 1/3'), f3: follower(1, 'term 1 · waiting') },
            inspect: [{ label: 'S2 state on disk', content: 'currentTerm: 2\nvotedFor:    S2\nlast log entry: index 3, term 1' }],
          },
          {
            title: 'S2 asks for votes',
            caption: 'S2 sends RequestVote for term 2 to both other nodes. The message to S1 goes nowhere; S2 will not get an answer from it.',
            focus: ['f2', 'f3', 'f1'],
            activeEdges: ['f2-f3', 'f1-f2'],
            nodeState: { f1: crashed, f2: candidate(2, 'votes 1/3') },
            packets: [
              { path: ['f2', 'f3'], label: 'RequestVote t2' },
              { path: ['f2', 'f1'], label: 'no answer', tone: 'error' },
            ],
            inspect: [{ label: 'RequestVote', content: '{\n  "term": 2,\n  "candidateId": "S2",\n  "lastLogIndex": 3,\n  "lastLogTerm": 1\n}' }],
          },
          {
            title: 'S3 grants its vote',
            caption: 'S3 adopts term 2. S2’s log (last entry: index 3, term 1) is as up to date as S3’s own, so S3 votes yes. With its own vote, S2 now has 2 of 3: a majority.',
            focus: ['f2', 'f3'],
            activeEdges: ['f2-f3'],
            nodeState: { f1: crashed, f2: candidate(2, 'votes 2/3'), f3: follower(2, 'term 2 · voted S2') },
            packets: [{ path: ['f3', 'f2'], label: 'vote granted', tone: 'response' }],
          },
          {
            title: 'S2 leads term 2',
            caption: 'S2 becomes the leader for term 2 and starts sending heartbeats. The cluster accepts writes again, now with two of three nodes. Clients that were waiting on S1 time out, find the new leader and retry.',
            focus: ['f2', 'f3'],
            activeEdges: ['f2-f3'],
            loop: true,
            nodeState: { f1: crashed, f2: leader(2), f3: follower(2) },
            packets: [{ path: ['f2', 'f3'], label: 'heartbeat', tone: 'event' }],
          },
          {
            title: 'S1 restarts as a follower',
            caption: 'S1 reboots. Raft nodes always restart as followers, and S1 reloads term 1 and its log from disk. The first heartbeat from S2 carries term 2, which is higher, so S1 adopts term 2. S2 then sends it any entries it missed.',
            focus: ['f1', 'f2'],
            activeEdges: ['f1-f2'],
            nodeState: { f1: follower(2, 'term 1 -> 2 · catching up'), f2: leader(2), f3: follower(2) },
            packets: [{ path: ['f2', 'f1'], label: 'heartbeat t2', tone: 'event' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Suppose S1 had not crashed but was cut off by a network partition, and it still believes it is the leader of term 1. Could it accept writes and cause split brain?',
      answer:
        'It can *receive* writes, but it cannot *commit* them. Committing needs a majority, and the majority is on the other side of the partition with the new leader. So clients talking to S1 never get a success reply. When the partition heals, S1 sees term 2, steps down, and its uncommitted entries are replaced by the new leader’s log. Reads need care too: a cut-off leader could serve stale data, so systems such as etcd confirm with a majority that they are still leader before answering a read that must be up to date.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'When elections keep failing',
      text: 'In November 2020, Cloudflare described a partly broken network switch that left its etcd servers unable to agree on a leader. Elections kept failing, so the cluster refused writes until the switch recovered: agreement held, but progress stopped.',
    },
    { kind: 'heading', text: 'Why 2f + 1 nodes tolerate f failures' },
    {
      kind: 'text',
      text: 'Every election and every commit needs a majority. If you want the cluster to keep working with **f** nodes down, the remaining nodes must still be a majority, which takes **2f + 1** nodes in total. Adding a node to make an even count does not help: four nodes need three for a majority, so they still survive only one failure, while doing more work per write. The etcd documentation gives the same advice: use an odd number of members. It says five members, which survive two failures, are "enough in most cases".',
    },
    {
      kind: 'table',
      caption: 'Most production clusters use 3 or 5 nodes. Bigger groups survive more failures but every write must reach more nodes.',
      columns: ['Nodes', 'Majority needed', 'Failures tolerated'],
      rows: [
        ['1', '1', '0'],
        ['2', '2', '0'],
        ['3', '2', '1'],
        ['4', '3', '1'],
        ['5', '3', '2'],
        ['7', '4', '3'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The cost of agreement',
      text: 'Every committed write waits for a round trip from the leader to a majority, plus disk writes on each. Inside one data center that is around a millisecond or a few. Spread the nodes across continents and each write pays roughly 100 ms or more. That is why consensus groups are kept small and usually hold small, critical data rather than everything.',
    },
    { kind: 'heading', text: 'Where you meet consensus' },
    {
      kind: 'text',
      text: 'Very few teams implement Raft themselves. Instead they run a small **coordination service** built on consensus and let it handle the hard part. Typical uses are metadata and configuration, choosing a leader among application instances, [service discovery](lesson:service-discovery-and-communication), and **distributed locks**. A distributed lock is one that programs on many machines respect. For example, it lets only one machine at a time run the nightly billing job.',
    },
    {
      kind: 'list',
      items: [
        '**etcd** uses Raft. **[Kubernetes](lesson:containers-and-orchestration)**, the system that runs containers across many machines, keeps all its cluster data in etcd.',
        '**Consul** (service discovery and configuration) uses Raft among its servers.',
        '**Apache ZooKeeper** uses **ZAB** (ZooKeeper Atomic Broadcast), a leader-based protocol in the same spirit as Raft.',
        '**Apache Kafka** manages cluster metadata with **KRaft**, a Raft-based protocol. Kafka 4.0, released in March 2025, is the first major release that runs entirely without ZooKeeper.',
        'Distributed databases such as **CockroachDB** and **TiKV** run a separate Raft group for each range (shard) of data, so each shard elects its own leader.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Leader election for your own services',
      text: 'Say you run three copies of a scheduler but only one should send the nightly emails. Each copy tries to create the same key in etcd with a **lease** (a lock that expires unless renewed, say every 10 seconds). The consensus group guarantees only one copy succeeds. If that copy dies, it stops renewing, the lease expires, and another copy takes over.',
    },
    { kind: 'heading', text: 'Locks need fencing tokens' },
    {
      kind: 'text',
      text: 'A lease-based lock has a trap. The lock service can be perfectly correct and the lock holder can still be wrong about whether it holds the lock.\n\nSome languages, such as Java and Go, pause a program now and then to free unused memory. This is a **garbage-collection pause**. A virtual machine can also be frozen for seconds by its host. Either way, the process can sleep past its lease without noticing.\n\nThe fix is a **fencing token**: a number that increases every time the lock is granted. The holder sends it with every write, and the storage rejects any token lower than the highest it has already seen.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A fencing token stops a stale lock holder',
        width: 800,
        height: 380,
        nodes: [clientA, clientB, lockSvc, storage],
        edges: fencingEdges,
        steps: [
          {
            title: 'Worker A gets the lock',
            caption: 'Worker A acquires the lock with a 10-second lease. The lock service returns fencing token 33.',
            focus: ['ca', 'lock'],
            activeEdges: ['ca-lock'],
            nodeState: { ca: { tone: 'ok', badge: 'token 33' }, lock: { badge: 'held by A' } },
            packets: [{ path: ['lock', 'ca'], label: 'granted, 33', tone: 'response' }],
          },
          {
            title: 'Worker A freezes',
            caption: 'Worker A hits a 15-second garbage-collection pause. It is not crashed, just frozen, and it has no idea time is passing. Its lease runs out.',
            focus: ['ca', 'lock'],
            nodeState: { ca: { tone: 'warn', badge: 'paused', note: 'still thinks it holds the lock' }, lock: { tone: 'warn', badge: 'lease expired' } },
          },
          {
            title: 'Worker B gets the lock',
            caption: 'The lease expired, so the lock service correctly grants the lock to Worker B, with the next token: 34.',
            focus: ['cb', 'lock'],
            activeEdges: ['cb-lock'],
            nodeState: { ca: { tone: 'warn', badge: 'paused' }, cb: { tone: 'ok', badge: 'token 34' }, lock: { badge: 'held by B' } },
            packets: [{ path: ['lock', 'cb'], label: 'granted, 34', tone: 'response' }],
          },
          {
            title: 'Worker B writes with token 34',
            caption: 'B writes to storage and includes its token. Storage accepts it and remembers 34 as the highest token seen.',
            focus: ['cb', 'store'],
            activeEdges: ['cb-store'],
            nodeState: { ca: { tone: 'warn', badge: 'paused' }, store: { tone: 'ok', badge: 'max token 34' } },
            packets: [{ path: ['cb', 'store'], label: 'write, token 34', tone: 'data' }],
          },
          {
            title: 'Worker A wakes up and writes',
            caption: 'A resumes exactly where it stopped. It still believes it holds the lock and sends its write with token 33.',
            focus: ['ca', 'store'],
            activeEdges: ['ca-store'],
            nodeState: { ca: { badge: 'token 33' }, store: { badge: 'max token 34' } },
            packets: [{ path: ['ca', 'store'], label: 'write, token 33', tone: 'data' }],
          },
          {
            title: 'Storage rejects the stale write',
            caption: '33 is lower than 34, so storage refuses the write. Without the token, A would have silently overwritten B’s work. Note that this only works if the storage checks tokens: the protection lives in the resource, not in the lock.',
            focus: ['ca', 'store'],
            activeEdges: ['ca-store'],
            nodeState: { ca: { tone: 'error', badge: 'rejected' }, store: { tone: 'ok', badge: 'max token 34' } },
            packets: [{ path: ['store', 'ca'], label: 'stale token', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Paxos, the older family',
      text: '**Paxos**, described by Leslie Lamport, is the classic consensus algorithm and the ancestor of most others. Its multi-decision form (often called Multi-Paxos) is used inside systems such as Google’s Chubby lock service and Spanner database. Raft offers the same kind of fault tolerance (a majority must be up) with rules that are easier to follow, which is why it became the common choice for new systems.',
    },
  ],
  takeaways: [
    'Consensus lets a group of machines agree on one value or one order of operations, even when some crash or messages are delayed.',
    'Raft elects a leader per **term** using randomized timeouts and majority votes; each node votes once per term, so a term has at most one leader.',
    'The leader appends writes to its log, replicates them with AppendEntries, and an entry is **committed** once a majority stores it. Only then is it applied and acknowledged.',
    'A cluster of **2f + 1** nodes tolerates **f** failures: 3 nodes survive 1, 5 survive 2. Even sizes add cost without adding tolerance.',
    'Most teams use consensus through etcd, ZooKeeper or Consul for metadata, leader election and locks. Locks need **fencing tokens** that the protected resource checks.',
  ],
  explainIt:
    'Consensus is how a few machines agree on one sequence of writes even when some fail. In Raft, followers that stop hearing heartbeats start an election for a new term, and a candidate needs votes from a majority; since each node votes once per term, there is at most one leader per term. The leader appends each write to its log, replicates it, and treats it as committed once a majority has it, then applies it and answers the client. Because any two majorities overlap, a committed entry survives any later election, which is why five nodes tolerate two failures. In practice I would use etcd or ZooKeeper for leader election and locks, and pair locks with fencing tokens.',
  references: [
    {
      title: 'In Search of an Understandable Consensus Algorithm',
      url: 'https://www.usenix.org/conference/atc14/technical-sessions/presentation/ongaro',
      source: 'USENIX ATC 2014 (Ongaro and Ousterhout)',
      note: 'The original Raft paper: elections, log replication and the safety argument, written to be readable.',
    },
    {
      title: 'The Raft Consensus Algorithm',
      url: 'https://raft.github.io/',
      source: 'raft.github.io',
      note: 'An interactive visualization you can crash and restart nodes in, plus links to talks and implementations.',
    },
    {
      title: 'FAQ',
      url: 'https://etcd.io/docs/v3.5/faq/',
      source: 'etcd documentation',
      note: 'Practical answers on cluster size, odd member counts, quorum and what happens during partitions.',
    },
    {
      title: 'A Byzantine failure in the real world',
      url: 'https://blog.cloudflare.com/a-byzantine-failure-in-the-real-world/',
      source: 'Cloudflare blog',
      note: 'A detailed incident write-up of Raft elections failing to settle behind a partly broken switch.',
    },
  ],
});
