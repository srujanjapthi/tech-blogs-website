import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramGroup, DiagramNode } from '@/engine/diagram/types';

const asha: DiagramNode = {
  id: 'asha',
  label: 'Asha’s phone',
  sublabel: 'reaches node 1',
  kind: 'mobile',
  x: 100,
  y: 110,
  w: 150,
  info: 'Asha, on one side of the network split. Her requests reach node 1.',
};

const n1: DiagramNode = {
  id: 'n1',
  label: 'Node 1',
  sublabel: 'replica',
  kind: 'database',
  x: 330,
  y: 110,
  info: 'One of three replicas of the usernames table. Each node holds a full copy, and the nodes keep each other up to date over the network.',
};

const n2: DiagramNode = {
  id: 'n2',
  label: 'Node 2',
  sublabel: 'replica',
  kind: 'database',
  x: 330,
  y: 290,
  info: 'The second replica. During the split it can still talk to node 1, so together they’re a majority: 2 of 3.',
};

const n3: DiagramNode = {
  id: 'n3',
  label: 'Node 3',
  sublabel: 'replica',
  kind: 'database',
  x: 530,
  y: 200,
  info: 'The third replica. During the split it’s still running and Rohan can still reach it, but it can’t reach node 1 or node 2.',
};

const rohan: DiagramNode = {
  id: 'rohan',
  label: 'Rohan’s phone',
  sublabel: 'reaches node 3',
  kind: 'mobile',
  x: 715,
  y: 200,
  w: 150,
  info: 'Rohan, on the other side of the split. His requests reach node 3.',
};

const nodes = [asha, n1, n2, n3, rohan];

const baseEdges: DiagramEdge[] = [
  { id: 'a-n1', from: 'asha', to: 'n1' },
  { id: 'n1-n2', from: 'n1', to: 'n2', both: true },
  { id: 'n3-r', from: 'n3', to: 'rohan', both: true },
];

const linksUp: DiagramEdge[] = [
  { id: 'n1-n3', from: 'n1', to: 'n3', both: true },
  { id: 'n2-n3', from: 'n2', to: 'n3', both: true },
];

const linksDown: DiagramEdge[] = [
  { id: 'x13', from: 'n1', to: 'n3', dashed: true, both: true },
  { id: 'x23', from: 'n2', to: 'n3', dashed: true, both: true },
];

const sides: DiagramGroup[] = [
  { id: 'side1', label: 'Side 1: majority (2 of 3 nodes)', x: 20, y: 30, w: 400, h: 345 },
  { id: 'side2', label: 'Side 2: minority (1 of 3)', x: 440, y: 30, w: 350, h: 345 },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'A new app for cricket fans opens sign-ups at 10 am. Asha in Pune and Rohan in Kochi both want the handle "cricket", and they tap Claim within the same second.\n\nBehind the app, three database servers each keep a copy of the usernames table ([replication](lesson:database-replication)) and stay in step over the network. A moment ago, a network switch (the box that links a group of machines together) died. All three servers are still running, but one of them can’t talk to the other two any more.\n\nSo what should the app tell them? "Yes" to both? "Yes" to one and "try again later" to the other? Any data spread over several machines, by replication or [sharding](lesson:sharding), meets this question sooner or later, because networks fail. The **CAP theorem** says what that failure forces you to give up. It’s one of the most quoted ideas in system design, and one of the most misquoted, so we’ll state it exactly.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Two bank branches and a dead phone line',
      text: 'Picture a bank with two branches across town. Before paying out cash, each branch phones the other to check the balance. Asha and her brother Arjun share an account with ₹10,000 in it.\n\nOne morning the phone line between the branches goes dead, but both branches stay open. Asha asks one branch for ₹8,000. At the same moment, Arjun asks the other branch for ₹8,000.\n\nEach branch has two choices. It can say "Sorry, we can’t confirm your balance, please come back later": nobody gets money they shouldn’t, but customers are turned away. Or it can pay out based on the last balance it knew: nobody is turned away, but when the line comes back the account is ₹6,000 overdrawn, and someone has to sort it out.',
    },
    {
      kind: 'table',
      caption: 'The bank story, part by part.',
      columns: ['At the bank', 'In a replicated database'],
      rows: [
        ['A branch with its own ledger', 'A node holding its own copy of the data (a replica)'],
        ['The phone line between branches', 'The network between nodes'],
        ['The line goes dead, but both branches stay open', 'A network partition'],
        ['"Please come back later"', 'Choosing consistency: refuse rather than risk a wrong answer'],
        ['Paying out from the last known balance', 'Choosing availability: answer, even if the data may be stale'],
        ['Sorting out the overdraft once the line is back', 'Reconciling conflicting writes after the partition heals'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Network partition', meaning: 'A network failure that splits the nodes into groups that can’t reach each other, while the nodes themselves keep running.' },
        { term: 'Consistency (in CAP)', meaning: 'Every read sees the most recent completed write, as if there were a single copy of the data. The formal name is **linearizability**, covered fully in [Consistency Models](lesson:consistency-models). This is not the C in ACID.' },
        { term: 'Availability (in CAP)', meaning: 'Every request that reaches a node that hasn’t failed gets a non-error response, without waiting forever.' },
        { term: 'Partition tolerance', meaning: 'The system keeps operating, in some defined way, while messages between nodes are lost.' },
      ],
    },
    { kind: 'heading', text: 'The theorem, stated carefully' },
    {
      kind: 'text',
      text: 'Eric Brewer presented the idea in a keynote talk in 2000. In 2002, Seth Gilbert and Nancy Lynch proved it. In plain words:\n\n**When a network partition happens, a distributed data system must choose between consistency and availability.**\n\nIt can refuse or delay some requests, so nobody ever sees stale or conflicting data. That system is consistent, but not available. Or it can keep answering every request on both sides of the split, and accept that some answers may be stale or conflict. That system is available, but not consistent. It can’t be both.\n\nWhy not? Put yourself in node 3’s place. It can’t hear from nodes 1 and 2, so it has no way to know whether they accepted a write a moment ago. It can answer anyway and risk being wrong, or it can not answer. Those are the only two moves.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '"Pick two of three" is misleading',
      text: 'You’ll often hear CAP summed up as "choose two of consistency, availability and partition tolerance". But you don’t get to choose whether partitions happen. Any system that spans more than one machine can be split by the network. So a "CA" system only exists if it never partitions, which in practice means a single machine.\n\nThe real choice is narrower: **during** a partition, give up C or give up A. When there is no partition, a system can offer both. Brewer himself wrote in 2012 that the "2 of 3" formulation "was always misleading".',
    },
    { kind: 'heading', text: 'Choosing consistency (CP)' },
    {
      kind: 'text',
      text: 'Back to Asha, Rohan and the handle "cricket". In this first design, a write only counts once a **majority** of the nodes (2 of 3) have it.\n\nWhy a majority? Two groups can never both contain 2 of the same 3 nodes. So however the network splits, at most one side can gather a majority and keep accepting writes. The two sides can never both hand out "cricket".',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A partition in a system that chooses consistency',
        width: 800,
        height: 400,
        nodes,
        edges: [...baseEdges, ...linksUp, ...linksDown.map((e) => ({ ...e, hidden: true }))],
        groups: sides.map((g) => ({ ...g, hidden: true })),
        steps: [
          {
            title: 'Normal operation',
            caption: 'Three replicas each hold a copy of the usernames table. Every write is copied to the others, and a write succeeds only when a majority (2 of 3) have it. Right now "cricket" is free everywhere.',
            focus: ['n1', 'n2', 'n3'],
            activeEdges: ['n1-n2', 'n1-n3', 'n2-n3'],
            inspect: [{ label: 'Every node’s copy', content: 'username | owner\n---------+------\ncricket  | (free)' }],
          },
          {
            title: 'The network splits',
            caption: 'The links to node 3 fail. All three nodes are still running, and Rohan can still reach node 3, but node 3 can’t reach nodes 1 and 2. Side 1 has a majority (2 of 3). Side 2 doesn’t.',
            show: ['side1', 'side2', 'x13', 'x23'],
            hide: ['n1-n3', 'n2-n3'],
            focus: ['n1', 'n2', 'n3'],
            activeEdges: ['x13', 'x23'],
            nodeState: { n3: { tone: 'warn', badge: 'cut off' } },
          },
          {
            title: 'Asha claims "cricket" on node 1',
            caption: 'Asha taps Claim. Her request reaches node 1, on the majority side.',
            focus: ['asha', 'n1'],
            activeEdges: ['a-n1'],
            packets: [{ path: ['asha', 'n1'], label: 'claim cricket' }],
            inspect: [{ label: 'HTTP request', content: 'POST /usernames HTTP/1.1\nContent-Type: application/json\n\n{ "username": "cricket" }' }],
          },
          {
            title: 'Node 1 copies the write to node 2',
            caption: 'Node 1 can’t confirm the write on its own. It sends it to the nodes it can reach, and only node 2 is reachable.',
            focus: ['n1', 'n2'],
            activeEdges: ['n1-n2'],
            nodeState: { n1: { tone: 'busy', badge: '1 of 3' } },
            packets: [{ path: ['n1', 'n2'], label: 'cricket → Asha', tone: 'data' }],
          },
          {
            title: 'Node 2 confirms: a majority',
            caption: 'Node 2 stores the write and acknowledges it. Two of three nodes now have it. That’s a majority, so the write is committed.',
            focus: ['n1', 'n2'],
            activeEdges: ['n1-n2'],
            nodeState: { n1: { tone: 'ok', badge: '2 of 3' }, n2: { tone: 'ok', badge: 'stored' } },
            packets: [{ path: ['n2', 'n1'], label: 'ack', tone: 'response' }],
          },
          {
            title: 'Asha gets her username',
            caption: 'Node 1 tells Asha the handle is hers.',
            focus: ['asha', 'n1'],
            activeEdges: ['a-n1'],
            nodeState: { asha: { tone: 'ok', badge: '201' } },
            packets: [{ path: ['n1', 'asha'], label: '201 Created', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 201 Created\nContent-Type: application/json\n\n{ "username": "cricket", "owner": "asha" }' }],
          },
          {
            title: 'Rohan claims "cricket" on node 3',
            caption: 'Rohan’s request reaches node 3. Its own copy still says "cricket" is free, and it has no way to know what side 1 has done.',
            focus: ['rohan', 'n3'],
            activeEdges: ['n3-r'],
            nodeState: { n3: { tone: 'warn', badge: 'cut off' } },
            packets: [{ path: ['rohan', 'n3'], label: 'claim cricket' }],
          },
          {
            title: 'Node 3 can’t reach a majority',
            caption: 'Node 3 tries to copy the claim to nodes 1 and 2, as it always does. The messages never arrive. Without them it can’t gather 2 of 3, so it can’t commit anything.',
            focus: ['n1', 'n2', 'n3'],
            activeEdges: ['x13', 'x23'],
            nodeState: { n3: { tone: 'warn', badge: '1 of 3' } },
            packets: [
              { path: ['n3', 'n1'], label: 'cricket → Rohan', tone: 'error' },
              { path: ['n3', 'n2'], label: 'cricket → Rohan', tone: 'error' },
            ],
          },
          {
            title: 'Node 3 refuses',
            caption: 'Rather than risk a wrong answer, node 3 returns an error (or the request times out). Reads get the same treatment: node 3 won’t report "cricket is free", because that may be stale. This is the CP choice: **consistent, but not available** on the minority side.',
            focus: ['rohan', 'n3'],
            activeEdges: ['n3-r'],
            nodeState: { n3: { tone: 'error', badge: 'no majority' }, rohan: { tone: 'error', badge: '503' } },
            packets: [{ path: ['n3', 'rohan'], label: '503 Unavailable', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 503 Service Unavailable\nRetry-After: 5\n\n{ "error": "Cannot reach a majority of replicas" }' }],
          },
          {
            title: 'The partition heals',
            caption: 'The network comes back. Node 3 catches up from the majority and learns that "cricket" belongs to Asha. There was never a conflict, because only one side could write.',
            show: ['n1-n3', 'n2-n3'],
            hide: ['side1', 'side2', 'x13', 'x23'],
            focus: ['n1', 'n3'],
            activeEdges: ['n1-n3'],
            nodeState: { n3: { tone: 'ok', badge: 'caught up' } },
            packets: [{ path: ['n1', 'n3'], label: 'cricket → Asha', tone: 'data' }],
          },
          {
            title: 'Rohan tries again',
            caption: 'Rohan taps Claim again. Node 3 now knows the truth and answers straight away: the handle is taken. Disappointing, but true. Under CP, nobody was ever promised something the system couldn’t keep.',
            focus: ['rohan', 'n3'],
            activeEdges: ['n3-r'],
            nodeState: { n3: { tone: 'ok', badge: 'cricket → Asha' }, rohan: { tone: 'warn', badge: '409' } },
            packets: [
              { path: ['rohan', 'n3'], label: 'claim cricket' },
              { path: ['n3', 'rohan'], label: '409 Conflict', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 409 Conflict\nContent-Type: application/json\n\n{ "error": "Username already taken" }' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Choosing availability (AP)' },
    {
      kind: 'text',
      text: 'CP kept the data right by turning Rohan away. Now let’s try the opposite: never turn anyone away. Same three nodes, same split, same two people. This time every node accepts writes on its own and syncs with the others whenever it can.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same partition in a system that chooses availability',
        width: 800,
        height: 400,
        nodes,
        edges: [...baseEdges, ...linksUp.map((e) => ({ ...e, hidden: true })), ...linksDown],
        groups: sides,
        steps: [
          {
            title: 'Already split',
            caption: 'The network has split exactly as before. Every node is running, and node 3 is cut off from nodes 1 and 2. "cricket" is free on every copy.',
            focus: ['n1', 'n2', 'n3'],
            activeEdges: ['x13', 'x23'],
            nodeState: { n3: { tone: 'warn', badge: 'cut off' } },
          },
          {
            title: 'Asha claims "cricket" on node 1',
            caption: 'Node 1 stores the claim locally and answers straight away. It doesn’t wait for anyone.',
            focus: ['asha', 'n1'],
            activeEdges: ['a-n1'],
            nodeState: { n1: { tone: 'ok', badge: 'cricket → Asha' } },
            packets: [
              { path: ['asha', 'n1'], label: 'claim cricket' },
              { path: ['n1', 'asha'], label: '201 Created', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Node 1 syncs with node 2',
            caption: 'In the background, node 1 copies the write to node 2, the only node it can reach.',
            focus: ['n1', 'n2'],
            activeEdges: ['n1-n2'],
            nodeState: { n2: { badge: 'cricket → Asha' } },
            packets: [{ path: ['n1', 'n2'], label: 'cricket → Asha', tone: 'data' }],
          },
          {
            title: 'Rohan claims "cricket" on node 3',
            caption: 'Node 3’s copy says "cricket" is free, so it accepts Rohan’s claim and answers. It has no way to know about Asha.',
            focus: ['rohan', 'n3'],
            activeEdges: ['n3-r'],
            nodeState: { n3: { tone: 'ok', badge: 'cricket → Rohan' } },
            packets: [
              { path: ['rohan', 'n3'], label: 'claim cricket' },
              { path: ['n3', 'rohan'], label: '201 Created', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Both of them got a yes',
            caption: 'Every request to a running node got a successful answer, so the system stayed **available**. But it isn’t consistent: two people have each been told they own "cricket".',
            focus: ['asha', 'rohan', 'n1', 'n3'],
            nodeState: {
              asha: { tone: 'ok', badge: 'owns cricket?' },
              rohan: { tone: 'ok', badge: 'owns cricket?' },
              n1: { badge: 'cricket → Asha' },
              n3: { badge: 'cricket → Rohan' },
            },
          },
          {
            title: 'The partition heals, the nodes compare',
            caption: 'The network comes back, and the nodes exchange the writes they missed.',
            show: ['n1-n3', 'n2-n3'],
            hide: ['side1', 'side2', 'x13', 'x23'],
            focus: ['n1', 'n2', 'n3'],
            activeEdges: ['n1-n3', 'n2-n3'],
            packets: [
              { path: ['n1', 'n3'], label: 'cricket → Asha', tone: 'data' },
              { path: ['n3', 'n1'], label: 'cricket → Rohan', tone: 'data' },
            ],
          },
          {
            title: 'A conflict',
            caption: 'There are now two versions of the same record. The system has to **reconcile** them, and the database alone can’t know which one is "right".',
            focus: ['n1', 'n3'],
            nodeState: { n1: { tone: 'warn', badge: 'conflict' }, n3: { tone: 'warn', badge: 'conflict' } },
            inspect: [{ label: 'Two versions of one key', content: 'username:cricket\n  version from node 1: owner = asha\n  version from node 3: owner = rohan' }],
          },
          {
            title: 'Resolve the conflict',
            caption: 'A rule picks a winner, such as "keep the earliest claim" or "last write wins". Or both versions are kept for the app to sort out. Here Asha’s claim wins, every node agrees again, and Rohan’s account gets a new handle.',
            focus: ['n1', 'n2', 'n3'],
            nodeState: { n1: { tone: 'ok', badge: 'cricket → Asha' }, n2: { tone: 'ok', badge: 'cricket → Asha' }, n3: { tone: 'ok', badge: 'cricket → Asha' } },
            inspect: [{ label: 'After reconciliation', content: 'username  | owner\n----------+------\ncricket   | asha\ncricket_2 | rohan' }],
          },
          {
            title: 'Rohan gets the bad news',
            caption: 'Rohan was told he owns "cricket", and he doesn’t. The app renames him to cricket_2 and tells him. AP said yes to everyone during the split. This broken promise is the bill.',
            focus: ['n3', 'rohan'],
            activeEdges: ['n3-r'],
            nodeState: { n3: { badge: 'cricket → Asha' }, rohan: { tone: 'warn', badge: 'renamed' } },
            packets: [{ path: ['n3', 'rohan'], label: 'renamed: cricket_2', tone: 'event' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Neither outcome is free. CP turned Rohan away with an error. AP said yes to both and left a mess to clean up later. Which is worse depends entirely on the feature.\n\nFor usernames, a payment or the last seat on a train, a wrong "yes" is expensive, so a short outage on one side is the lesser evil. For a shopping cart, a like count or a social feed, a brief disagreement is harmless and an error page is the bigger problem. Merging two shopping carts is easy. Un-selling a seat is not.\n\nBanks make this call for real. In his 2012 article, Brewer describes ATMs: during a partition, an ATM can keep allowing withdrawals up to a small fixed limit, and the bank deals with any overdraft afterwards, perhaps with a fee. That’s availability with a cap on the damage.\n\nConflict resolution needs care, too. "Last write wins" depends on comparing timestamps from different machines, which is harder than it sounds (see [Time, clocks and ordering](lesson:time-clocks-and-ordering)). Data types that merge by themselves are covered in [Real-time collaboration](lesson:real-time-collaboration-crdts).\n\n**CP risks an error page. AP risks a promise you can’t keep. Pick the failure each feature can live with.**',
    },
    {
      kind: 'think',
      question: 'In the CP design, what happens if the split leaves three groups, each with one node?',
      answer:
        'No group has a majority (2 of 3), so **no** node can accept writes, and the whole system can’t take writes until the network recovers. That’s the price of requiring a majority. It’s also why such systems usually run an odd number of nodes (3 or 5), and place them so that a single failure can’t split them into small pieces.',
    },
    { kind: 'heading', text: 'Real systems: typical configurations, not labels' },
    {
      kind: 'text',
      text: 'It’s tempting to stamp every database "CP" or "AP". In practice, many systems are **tunable**: how they behave depends on how you configure them, and even on each request. The table describes typical configurations.',
    },
    {
      kind: 'table',
      columns: ['Kind of system', 'What it typically does during a partition', 'Leans'],
      rows: [
        ['Coordination services such as etcd and ZooKeeper. These are small databases that hold critical settings, such as which server is the leader. They decide by majority vote ([Consensus and leader election](lesson:consensus-and-leader-election))', 'The side without a majority stops accepting writes', 'CP'],
        ['Dynamo-style stores such as Cassandra and Riak, with low consistency settings (for example, a write counts once a single replica has it)', 'Every reachable replica keeps accepting reads and writes; conflicts are resolved later', 'AP'],
        ['The same Dynamo-style stores, configured to require a majority of replicas', 'Requests that can’t reach a majority fail', 'Toward CP'],
        ['A single database server', 'Not distributed, so CAP doesn’t apply; if the machine fails, it’s simply down', 'n/a'],
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'CAP is a deliberately narrow result. It covers one kind of failure (partitions) and one strict kind of consistency (linearizability). Many real systems give neither full CAP consistency nor full CAP availability, and still work well. Use CAP to ask the right question, "what should this feature do when the network splits?", rather than as a label. The options between "strict" and "anything goes" are the subject of [Consistency models](lesson:consistency-models).',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Google’s Spanner is a global database that is always strongly consistent, and Google calls it highly available. Does it beat CAP? No. In a 2017 paper, Eric Brewer explains that Spanner is technically CP: during a partition, it keeps consistency and gives up availability. But Google controls its whole network and runs it carefully, so partitions are rare, and Spanner achieves more than five 9s (99.999%) of availability. Users can treat it as "effectively CA" ([Spanner, TrueTime and the CAP Theorem](https://research.google/pubs/spanner-truetime-and-the-cap-theorem/)).',
    },
    { kind: 'heading', text: 'PACELC: the trade-off you make every day' },
    {
      kind: 'text',
      text: 'Partitions are rare. A system might go months without one. CAP says nothing about all the ordinary days in between, yet a replicated system faces a trade-off on **every** request, even when the network is healthy. Think of the bank again: even with the phone line working, calling the other branch before every withdrawal makes everyone in the queue wait longer.\n\nDaniel Abadi’s **PACELC** (pronounced "pass-elk"), first proposed on his blog in 2010, adds that missing half:\n\n**If** there is a **P**artition, choose between **A**vailability and **C**onsistency. **E**lse, choose between **L**atency and **C**onsistency.',
    },
    {
      kind: 'text',
      text: 'Why is there a choice when nothing is broken? Because keeping copies in agreement takes time.\n\nSay your leader database is in Mumbai and a replica is in London. If every write must reach London before you confirm it, every write pays for that round trip (roughly 100–150 ms between continents). If you confirm as soon as the leader has it and copy it afterwards, writes are fast, but a read in London may briefly return old data. Reads face the same choice: ask a nearby replica (fast, maybe stale) or ask the leader or a majority (slower, current).\n\nYou met this exact trade-off as synchronous versus asynchronous replication in [Database replication](lesson:database-replication). **Agreement costs a round trip. PACELC makes you decide whether to pay it.**',
    },
    {
      kind: 'table',
      caption: 'PACELC labels describe typical configurations. Most of these systems can be tuned.',
      columns: ['Label', 'Meaning', 'Typical example'],
      rows: [
        ['PA/EL', 'Stays available in a partition; favors low latency otherwise', 'Dynamo-style stores such as Cassandra with low consistency settings'],
        ['PC/EC', 'Favors consistency in both cases, and pays for it in availability and latency', 'Consensus-based stores such as etcd'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'The E side as a setting',
      text: 'Amazon DynamoDB global tables copy a table to several regions, and you choose the E side per table ([documentation](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html)). In the default mode, changes reach the other regions typically within a second, so reads there can be briefly stale. In the strong mode, each write waits until it has been copied to another region.',
    },
    {
      kind: 'think',
      question: 'Your app has users in Mumbai and London, and a database replicated in both regions. Which matters more for day-to-day experience, the P side or the E side of PACELC?',
      answer:
        'Usually the **E** side. A partition between the regions might happen a few times a year. The latency-versus-consistency choice applies to every request: confirming each write in both regions adds a round trip between continents to all of them. That’s why many designs keep each user’s writes in their home region and replicate asynchronously, accepting that the other region sees changes a little later.',
    },
  ],
  takeaways: [
    'A **network partition** splits nodes into groups that can’t talk to each other, while all of them keep running.',
    '**CAP**: during a partition, a replicated system must choose between **consistency** (every read sees the latest write, i.e. linearizability) and **availability** (every request to a running node gets a non-error answer).',
    '"CA" isn’t a real option for a distributed system, because you can’t rule out partitions.',
    'CP refuses requests on the minority side; AP accepts writes everywhere and must reconcile conflicts later. Pick per feature, based on which failure costs more.',
    '**PACELC**: else, when there is no partition, you still trade **latency** against **consistency** on every request.',
  ],
  explainIt:
    'CAP says that when the network partitions, a replicated system has to choose, like two bank branches whose phone line goes dead. It can refuse some requests so nobody sees stale or conflicting data, which is consistency, or keep answering on both sides and reconcile later, which is availability. You can’t opt out of partitions, so "CA" isn’t a real choice for a distributed system. For usernames or payments I’d choose consistency and accept errors on the minority side; for carts or like counts I’d choose availability. PACELC adds that even without a partition, keeping replicas in sync costs latency, so day to day the real trade-off is latency versus consistency.',
  references: [
    {
      title: 'CAP Twelve Years Later: How the "Rules" Have Changed',
      url: 'https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/',
      source: 'InfoQ (Eric Brewer, first published in IEEE Computer)',
      note: 'The theorem’s author on why "pick two of three" misleads and how to manage partitions, with the ATM example. Intermediate.',
    },
    {
      title: 'Problems with CAP, and Yahoo’s little known NoSQL system',
      url: 'https://dbmsmusings.blogspot.com/2010/04/problems-with-cap-and-yahoos-little.html',
      source: 'DBMS Musings (Daniel Abadi)',
      note: 'The 2010 blog post that proposed PACELC, with the latency trade-off argued in plain terms.',
    },
    {
      title: 'Spanner, TrueTime and the CAP Theorem',
      url: 'https://research.google/pubs/spanner-truetime-and-the-cap-theorem/',
      source: 'Google Research',
      note: 'How a globally distributed database relates to CAP in practice. Advanced.',
    },
    {
      title: 'DynamoDB read consistency',
      url: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html',
      source: 'AWS documentation',
      note: 'Eventually and strongly consistent reads, and the two consistency modes for multi-region tables.',
    },
  ],
});
