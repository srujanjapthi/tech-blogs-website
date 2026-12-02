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
  info: 'A program that wants to store something in the cluster, for example an app server saving a configuration value. It talks to the leader.',
};
const r1: DiagramNode = {
  id: 'r1',
  label: 'S1',
  sublabel: 'leader',
  kind: 'server',
  x: 380,
  y: 190,
  info: 'The **leader** for the current term. Every write goes through it. It appends each one to its log and copies it to the followers.',
};
const r2: DiagramNode = { id: 'r2', label: 'S2', sublabel: 'follower', kind: 'server', x: 660, y: 90, info: 'A follower. It accepts log entries from the leader and never takes writes from clients directly.' };
const r3: DiagramNode = { id: 'r3', label: 'S3', sublabel: 'follower', kind: 'server', x: 660, y: 300, info: 'Another follower. Here it’s a little slow to reply, and that’s fine: the leader only needs a majority.' };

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
      text: 'Asha has ₹1,000 in her bank account. The bank keeps her balance on three servers. One of them, the leader, approves every withdrawal, and the other two copy what it does, as in [Database Replication](lesson:database-replication).\n\nOne evening the network between the servers stutters. A copy stops hearing from the leader, decides it’s dead, and promotes itself. But the old leader isn’t dead. It’s only cut off, and it keeps approving withdrawals too. Asha withdraws ₹1,000 at an ATM, and a moment later sends ₹1,000 over UPI. The two requests reach different leaders. Each sees a balance of ₹1,000 and says yes. The bank has paid out ₹2,000 from an account that held ₹1,000.\n\nTwo leaders accepting writes at once is called **split brain**. Avoiding it means answering two questions we skipped earlier. Who decides which node leads? And when the leader dies, how do the others agree on exactly one replacement?',
    },
    {
      kind: 'text',
      text: 'Agreeing sounds easy until you remember what networks do. Machines crash. Messages are delayed, lost, duplicated or arrive out of order. A [network partition](lesson:cap-theorem-and-pacelc) can split the cluster in two. And a node that’s merely slow [looks exactly like one that’s dead](lesson:failure-detection-and-gossip): you sent a message and nothing came back. **Consensus** is the problem of getting a group of machines to agree on a value, or on an order of operations, despite all of this.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Electing the society secretary',
      text: 'Think of your housing society’s managing committee: five members, one of whom is the secretary. A decision counts only when a majority, three of the five, agrees, and then it goes into the minutes.\n\nWhy is three enough? Each member votes once per election. For two candidates to both win, they’d need six votes between them, and five members can only cast five. Put another way, any two groups of three from five always share at least one person. That overlap is the whole trick.\n\nWhen the secretary goes quiet for weeks, someone calls a fresh election, and whoever gets three votes runs things from then on. A letter signed by the old secretary and dated before that election no longer counts.',
    },
    {
      kind: 'table',
      caption: 'Every part of the committee has a partner in Raft, a widely used consensus algorithm.',
      columns: ['In the society', 'In Raft'],
      rows: [
        ['The five committee members', 'The five servers in the group'],
        ['The secretary', 'The leader: every write goes through it'],
        ['A member standing for election', 'A candidate asking for votes'],
        ['The election number: 1st, 2nd, 3rd…', 'The term, a counter that only goes up'],
        ['One vote per member per election', 'Each server votes once per term'],
        ['Three of five must agree', 'A majority, also called a quorum'],
        ['Each member’s copy of the minutes book', 'Each server’s copy of the log'],
        ['A resolution counts once three members have it in their minutes', 'An entry is committed once a majority stores it'],
        ['The secretary’s regular "all well" message on the society group', 'The leader’s heartbeats'],
        ['A letter from the old secretary, dated before the new election', 'A message with an older term: rejected'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Consensus', meaning: 'Getting several machines to agree on one value, or one sequence of values, so that once decided, the decision never changes.' },
        { term: 'Replicated log', meaning: 'An ordered list of commands, like `SET x = 5`, that every node stores in the same order. Apply the same commands in the same order and every node ends up with the same data. This is called **state machine replication**. The **state machine** is just the data the commands build, such as a key-value map.' },
        { term: 'Leader, follower, candidate', meaning: 'The three roles a node can have in Raft. Followers are passive, a candidate is asking for votes, and the leader handles all writes.' },
        { term: 'Term', meaning: 'A numbered period of time (1, 2, 3, …). Each term starts with an election and has at most one leader. Terms only go up.' },
        { term: 'Majority (quorum)', meaning: 'More than half the nodes: 2 of 3, 3 of 5. Decisions need a majority so that any two decisions share at least one node.' },
        { term: 'Committed', meaning: 'A log entry is committed once the leader knows it’s stored on a majority of nodes. From then on it’s never lost or changed.' },
      ],
    },
    { kind: 'heading', text: 'What "agreeing" has to mean' },
    {
      kind: 'list',
      items: [
        '**Agreement (safety).** No two nodes ever decide differently. With a replicated log: no two nodes ever apply different commands at the same position.',
        '**Validity.** Whatever is decided was actually proposed by someone. The algorithm can’t invent values.',
        '**Progress (liveness).** The group eventually decides, *as long as a majority of nodes are running and can exchange messages with reasonable delays*. If too many nodes are down, it stops and waits rather than guessing, like a committee that can’t gather three members.',
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'What these algorithms assume',
      text: 'Raft and Paxos assume nodes can crash, restart or be slow, and messages can be lost or delayed. They don’t assume nodes lie. Tolerating malicious or corrupted nodes, called **Byzantine faults**, needs different and more expensive protocols. Notice the trade, too: when messages are badly delayed, Raft may pause, but it never breaks agreement.',
    },
    { kind: 'heading', text: 'Raft, the short version' },
    {
      kind: 'text',
      text: '**Raft** is the consensus algorithm behind many modern systems. It was published in 2014 and designed to be easier to understand than the older Paxos. It splits the problem in two. First, **elect a leader**. Then the leader **replicates a log**: clients send commands to the leader, the leader appends them to its log and copies them to the followers, and an entry counts as decided once a majority has stored it.\n\nTime is divided into **terms**, like the society’s numbered elections. Every message carries the sender’s term. A node that sees a higher term than its own adopts it and becomes a follower. A node that gets a message with an older term rejects it. That’s how a stale leader gets noticed and ignored: its letters are dated before the latest election.\n\n**One leader per term, and nothing counts until a majority has it.**',
    },
    { kind: 'heading', text: 'How a leader gets elected' },
    {
      kind: 'text',
      text: 'A follower expects to hear from the leader regularly. The leader sends small "I’m alive" messages called **heartbeats**, like those in [Real-Time Communication](lesson:real-time-communication). Each follower also runs an **election timeout**. If it hears nothing for that long, it assumes there’s no leader and calls an election.\n\nHere’s the clever part. Each node picks its timeout at random from a range (the Raft paper suggests something like 150–300 ms), so one node usually times out well before the others. Let’s watch a fresh five-node cluster elect its first leader.',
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
            caption: 'The cluster has just started. There’s no leader yet. Every node is a follower in term 0, and each one has picked a random election timeout. Whichever timer runs out first starts the election.',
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
            caption: 'After 160 ms with no word from a leader, S3 stops waiting. It raises its term to 1, becomes a **candidate**, and votes for itself. It saves the new term and its vote to disk.',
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
            caption: 'S3 sends a **RequestVote** message to every other node at once. It includes its term and a summary of its log, so voters can refuse a candidate whose log is behind theirs.',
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
            caption: 'Each follower sees term 1, newer than its own, so it moves to term 1. It hasn’t voted in term 1 yet, and S3’s log is at least as up to date as its own, so it grants the vote and saves `votedFor: S3` to disk. Any later candidate in term 1 will be refused.',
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
            caption: 'Replies from S1, S2 and S5 arrive. S4’s reply is still on the way, but that doesn’t matter. S3 now has 4 votes, counting its own.',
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
            caption: 'A majority of five is three. S3 has four, so it becomes **leader for term 1**. Each node votes only once per term and a win needs a majority, so two leaders in the same term are impossible: their majorities would have to share a voter.',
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
            caption: 'S3 immediately sends **AppendEntries** messages with no entries. These act as **heartbeats**: every time a follower receives one, it resets its election timer. As long as heartbeats keep coming, nobody starts another election.',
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
        'They split the votes. Say S3 gets votes from S1 and itself, and S5 gets S4 and itself, while S2’s reply is lost. Neither reaches three, so nobody wins term 1. Each candidate waits for a **new random timeout**, and whichever fires first starts term 2 and usually wins. Randomness makes repeated ties unlikely, so elections normally finish within a timeout or two. No harm is done in the meantime: without a leader, nothing gets committed.',
    },
    { kind: 'heading', text: 'How one write becomes permanent' },
    {
      kind: 'text',
      text: 'Once there’s a leader, every write becomes an entry in the leader’s log. The leader’s job is to get that entry onto a majority of nodes before telling anyone it worked. Think of the secretary: a resolution isn’t passed when she writes it in her own minutes, only once enough members have it in theirs.\n\nHere’s a three-node cluster, with S1 leading term 1, storing one key-value write. The log already holds two earlier entries.',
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
            caption: 'The client wants to set `x` to 5, so it sends the command to the leader. (Had it contacted a follower by mistake, the follower would tell it who the leader is.)',
            focus: ['client', 'r1'],
            activeEdges: ['c-r1'],
            nodeState: { client: { note: 'waiting…' } },
            packets: [{ path: ['client', 'r1'], label: 'SET x = 5' }],
            inspect: [{ label: 'Client request', content: 'PUT /v1/kv/x\n\n{ "value": 5 }' }],
          },
          {
            title: 'The leader appends the entry to its own log',
            caption: 'S1 writes the command to its log as entry 3, tagged with the current term. It’s **not committed yet**: only one of three nodes has it, so the leader doesn’t apply it or reply. Its **commit index**, the highest entry it knows is committed, stays at 2.',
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
            caption: 'Each follower has entry 2 from term 1, so the check passes. Each appends entry 3 to its log on disk. They **don’t** apply it to their data yet: they only apply entries the leader has declared committed.',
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
            caption: 'S2’s success reply reaches the leader. S3’s reply is held up somewhere in the network. The leader notes that S2 now holds everything up to entry 3.',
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
            caption: 'Entry 3 is now on S1 and S2: two of three nodes, a majority. The leader moves its **commit index** to 3. From now on the entry is permanent: any future leader must win a majority, at least one of those voters holds entry 3, and a node only votes for candidates whose logs are at least as up to date as its own.',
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
            caption: 'Only now does the leader reply with success. Had the leader crashed before this point, the client would see a timeout and retry, ideally with an [idempotency key](lesson:delivery-guarantees-and-idempotency) so the write isn’t applied twice.',
            focus: ['client', 'r1'],
            activeEdges: ['c-r1'],
            packets: [{ path: ['r1', 'client'], label: '200 OK', tone: 'response' }],
            nodeState: { client: { tone: 'ok', badge: 'saved' } },
          },
          {
            title: 'S3’s late reply arrives',
            caption: 'S3’s success reply finally reaches the leader. Nothing waits on it any more: entry 3 was committed without it. The leader just notes that S3 is up to date too.',
            focus: ['r1', 'r3'],
            activeEdges: ['r1-r3'],
            nodeState: { r1: { tone: 'ok', badge: 'commit index 3' }, r3: { badge: 'has entry 3' } },
            packets: [{ path: ['r3', 'r1'], label: 'success', tone: 'response' }],
            inspect: [{ label: 'Highest entry on each node', content: 'S1 (itself)  3\nS2           3\nS3           3   <- late reply arrived' }],
          },
          {
            title: 'Followers learn the entry is committed',
            caption: 'The next AppendEntries (a heartbeat or the next write) carries `leaderCommit: 3`. That’s how S2 and S3 find out entry 3 is committed.',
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
      kind: 'text',
      text: 'Notice the order: store on a majority, then commit, then apply, then answer the client. **Once a majority has an entry, no future election can lose it.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'Real Raft has a few more rules. When a follower’s log doesn’t match (the `prevLogIndex` check fails), the leader steps back and resends earlier entries until the logs agree, and conflicting follower entries are overwritten. And a leader only uses the "stored on a majority" count to commit entries from **its own term**; older entries become committed along with them. The Raft paper explains why that rule is needed.',
    },
    { kind: 'heading', text: 'When the leader fails' },
    {
      kind: 'text',
      text: 'The whole point of consensus is to survive failures without anyone being woken up at 3 am. Let’s watch a three-node cluster lose its leader. All three nodes already hold log entries 1–3 from term 1.',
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
            caption: 'S1’s machine dies. No error message goes out: the followers simply stop receiving heartbeats. From where they sit, a crashed leader and a very slow network look the same.',
            focus: ['f1'],
            nodeState: { f1: crashed, f2: follower(1, 'term 1 · no heartbeat'), f3: follower(1, 'term 1 · no heartbeat') },
          },
          {
            title: 'S2 times out and becomes a candidate',
            caption: 'S2’s 190 ms timeout runs out first. It moves to **term 2**, becomes a candidate and votes for itself.',
            focus: ['f2'],
            nodeState: { f1: crashed, f2: candidate(2, 'votes 1/3'), f3: follower(1, 'term 1 · waiting') },
            inspect: [{ label: 'S2 state on disk', content: 'currentTerm: 2\nvotedFor:    S2\nlast log entry: index 3, term 1' }],
          },
          {
            title: 'S2 asks for votes',
            caption: 'S2 sends RequestVote for term 2 to both other nodes. The message to S1 goes nowhere, so no answer will come from it.',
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
            caption: 'S1 reboots as a follower, as Raft nodes always do, and reloads term 1 and its log from disk. S2’s first heartbeat carries term 2, which is higher, so S1 adopts it and catches up on any entries it missed. One leader again, and nobody had to step in.',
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
      question: 'Suppose S1 hadn’t crashed but was cut off by a network partition, and it still believes it’s the leader of term 1. Could it accept writes and cause split brain, like the bank in Asha’s story?',
      answer:
        'It can *receive* writes, but it can’t *commit* them. Committing needs a majority, and the majority is on the other side of the partition with the new leader. So clients talking to S1 never get a success reply: whichever of Asha’s ₹1,000 withdrawals lands there is never approved. When the partition heals, S1 sees term 2, steps down, and its uncommitted entries are replaced by the new leader’s log. Reads need care too: a cut-off leader could serve stale data, so systems such as etcd confirm with a majority that they’re still leader before answering a read that must be up to date.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'When elections keep failing',
      text: 'In November 2020, Cloudflare described a partly broken network switch that left its etcd servers unable to agree on a leader. Elections kept failing, so the cluster refused writes until the switch recovered: agreement held, but progress stopped. Like a committee that can’t get three members to agree on anyone, it simply decided nothing.',
    },
    { kind: 'heading', text: 'Why 2f + 1 nodes tolerate f failures' },
    {
      kind: 'text',
      text: 'Every election and every commit needs a majority. If you want the cluster to keep working with **f** nodes down, the nodes still running must be a majority, and that takes **2f + 1** nodes in total.\n\nWhat about an even number? Four nodes need three for a majority, so they still survive only one failure, while every write has more nodes to reach. A six-member committee is no safer than a five-member one; it just needs four signatures instead of three. The etcd documentation gives the same advice: use an odd number of members. It says five members, which survive two failures, are "enough in most cases".',
    },
    {
      kind: 'table',
      caption: 'Most production clusters use 3 or 5 nodes. Bigger groups survive more failures, but every write must reach more nodes.',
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
      text: 'Every committed write waits for a round trip from the leader to a majority, plus disk writes on each. Inside one data center that’s around a millisecond or a few. Spread the nodes across continents and each write pays roughly 100 ms or more. That’s why consensus groups are kept small and usually hold small, critical data rather than everything.',
    },
    { kind: 'heading', text: 'Where you meet consensus' },
    {
      kind: 'text',
      text: 'Very few teams write Raft themselves. Instead they run a small **coordination service** built on consensus and let it handle the hard part. Typical uses are metadata and configuration, choosing a leader among copies of an application, [service discovery](lesson:service-discovery-and-communication), and **distributed locks**. A distributed lock is one that programs on many machines respect. For example, it lets only one machine at a time run the nightly billing job.',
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
      text: 'Say you run three copies of a scheduler, but only one should send the nightly emails. Each copy tries to create the same key in etcd with a **lease**: a lock that expires unless it’s renewed, say every 10 seconds. The consensus group guarantees only one copy succeeds. If that copy dies, it stops renewing, the lease expires, and another copy takes over.',
    },
    { kind: 'heading', text: 'Locks need fencing tokens' },
    {
      kind: 'text',
      text: 'A lease-based lock has a trap. The lock service can be perfectly correct, and the lock holder can still be wrong about whether it holds the lock.\n\nRuntimes such as Java’s pause a program now and then to free unused memory. This is a **garbage-collection pause**. A virtual machine can also be frozen for seconds by its host. Either way, the process can sleep right past the end of its lease without noticing.\n\nThe fix is a **fencing token**: a number that goes up every time the lock is granted. The holder sends it with every write, and the storage rejects any token lower than the highest it has already seen. It’s the old secretary’s letter again: the date gives it away.',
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
            caption: 'Worker A asks for the lock with a 10-second lease. Nobody holds it, so the lock service grants it and hands back fencing token 33.',
            focus: ['ca', 'lock'],
            activeEdges: ['ca-lock'],
            nodeState: { ca: { tone: 'ok', badge: 'token 33' }, lock: { badge: 'held by A' } },
            packets: [
              { path: ['ca', 'lock'], label: 'acquire lock', tone: 'request' },
              { path: ['lock', 'ca'], label: 'granted, 33', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Lock record', content: 'holder:  Worker A\ntoken:   33\nlease:   10 s, renewed by the holder' }],
          },
          {
            title: 'Worker B is refused',
            caption: 'Worker B asks for the same lock. A holds it and its lease is still running, so the lock service says no. B will try again later.',
            focus: ['cb', 'lock'],
            activeEdges: ['cb-lock'],
            nodeState: { ca: { tone: 'ok', badge: 'token 33' }, cb: { tone: 'warn', badge: 'waiting' }, lock: { badge: 'held by A' } },
            packets: [
              { path: ['cb', 'lock'], label: 'acquire lock', tone: 'request' },
              { path: ['lock', 'cb'], label: 'held by A', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Worker A freezes',
            caption: 'Worker A hits a 15-second garbage-collection pause. It hasn’t crashed, it’s just frozen, and it has no idea time is passing. Its lease runs out.',
            focus: ['ca', 'lock'],
            nodeState: { ca: { tone: 'warn', badge: 'paused', note: 'still thinks it holds the lock' }, lock: { tone: 'warn', badge: 'lease expired' } },
          },
          {
            title: 'Worker B gets the lock',
            caption: 'B tries again. The lease has expired, so this time the lock service correctly grants the lock to Worker B, with the next token: 34.',
            focus: ['cb', 'lock'],
            activeEdges: ['cb-lock'],
            nodeState: { ca: { tone: 'warn', badge: 'paused' }, cb: { tone: 'ok', badge: 'token 34' }, lock: { badge: 'held by B' } },
            packets: [
              { path: ['cb', 'lock'], label: 'acquire lock', tone: 'request' },
              { path: ['lock', 'cb'], label: 'granted, 34', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Lock record', content: 'holder:  Worker B\ntoken:   34   (33 + 1)\nlease:   10 s' }],
          },
          {
            title: 'Worker B writes with token 34',
            caption: 'B writes to storage and includes its token. Storage accepts it, remembers 34 as the highest token seen, and confirms.',
            focus: ['cb', 'store'],
            activeEdges: ['cb-store'],
            nodeState: { ca: { tone: 'warn', badge: 'paused' }, store: { tone: 'ok', badge: 'max token 34' } },
            packets: [
              { path: ['cb', 'store'], label: 'write, token 34', tone: 'request' },
              { path: ['store', 'cb'], label: 'ok', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Worker A wakes up and writes',
            caption: 'A carries on exactly where it stopped. It still believes it holds the lock and sends its write with token 33.',
            focus: ['ca', 'store'],
            activeEdges: ['ca-store'],
            nodeState: { ca: { badge: 'token 33' }, store: { badge: 'max token 34' } },
            packets: [{ path: ['ca', 'store'], label: 'write, token 33', tone: 'request' }],
          },
          {
            title: 'Storage rejects the stale write',
            caption: '33 is lower than 34, so storage refuses the write. Without the token, A would have quietly overwritten B’s work. This only works if the storage checks tokens: the protection lives in the resource, not in the lock.',
            focus: ['ca', 'store'],
            activeEdges: ['ca-store'],
            nodeState: { ca: { tone: 'error', badge: 'rejected' }, store: { tone: 'ok', badge: 'max token 34' } },
            packets: [{ path: ['store', 'ca'], label: 'stale token', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The lock says who should write. The token lets the storage enforce it.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Paxos, the older family',
      text: '**Paxos**, described by Leslie Lamport, is the classic consensus algorithm and the ancestor of most others. Its multi-decision form, often called Multi-Paxos, is used inside systems such as Google’s Chubby lock service and Spanner database. Raft offers the same kind of fault tolerance (a majority must be up) with rules that are easier to follow, which is why it became the common choice for new systems.',
    },
  ],
  takeaways: [
    'Consensus lets a group of machines agree on one value or one order of operations, even when some crash or messages are delayed.',
    'Raft elects a leader per **term** using random timeouts and majority votes. Each node votes once per term, so a term has at most one leader.',
    'The leader appends writes to its log and copies them with AppendEntries. An entry is **committed** once a majority stores it, and only then is it applied and acknowledged.',
    'A cluster of **2f + 1** nodes tolerates **f** failures: 3 nodes survive 1, 5 survive 2. Even sizes add cost without adding tolerance.',
    'Most teams use consensus through etcd, ZooKeeper or Consul for metadata, leader election and locks. Locks need **fencing tokens** that the protected resource checks.',
  ],
  explainIt:
    'Consensus is how a few machines agree on one sequence of writes even when some fail. In Raft, followers that stop hearing heartbeats start an election for a new term, and a candidate needs votes from a majority. Since each node votes once per term, there’s at most one leader per term. The leader appends each write to its log, copies it to the followers, and treats it as committed once a majority has it; then it applies the write and answers the client. Because any two majorities overlap, a committed entry survives any later election, which is why five nodes tolerate two failures. In practice I’d use etcd or ZooKeeper for leader election and locks, and pair locks with fencing tokens.',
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
