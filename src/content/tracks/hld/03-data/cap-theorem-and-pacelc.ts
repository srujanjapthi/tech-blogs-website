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
  info: 'A user on one side of the network split. Her requests reach node 1.',
};

const n1: DiagramNode = {
  id: 'n1',
  label: 'Node 1',
  sublabel: 'replica',
  kind: 'database',
  x: 330,
  y: 110,
  info: 'One of three replicas of the usernames table. Each node holds a full copy and they keep each other up to date over the network.',
};

const n2: DiagramNode = {
  id: 'n2',
  label: 'Node 2',
  sublabel: 'replica',
  kind: 'database',
  x: 330,
  y: 290,
  info: 'The second replica. During the split it can still talk to node 1, so together they are a majority: 2 of 3.',
};

const n3: DiagramNode = {
  id: 'n3',
  label: 'Node 3',
  sublabel: 'replica',
  kind: 'database',
  x: 530,
  y: 200,
  info: 'The third replica. During the split it is still running and Ben can still reach it, but it cannot reach node 1 or node 2.',
};

const ben: DiagramNode = {
  id: 'ben',
  label: 'Ben’s phone',
  sublabel: 'reaches node 3',
  kind: 'mobile',
  x: 715,
  y: 200,
  w: 150,
  info: 'A user on the other side of the split. His requests reach node 3.',
};

const nodes = [asha, n1, n2, n3, ben];

const baseEdges: DiagramEdge[] = [
  { id: 'a-n1', from: 'asha', to: 'n1' },
  { id: 'n1-n2', from: 'n1', to: 'n2', both: true },
  { id: 'n3-b', from: 'n3', to: 'ben', both: true },
];

const linksUp: DiagramEdge[] = [
  { id: 'n1-n3', from: 'n1', to: 'n3', both: true },
  { id: 'n2-n3', from: 'n2', to: 'n3', both: true },
];

const linksDown: DiagramEdge[] = [
  { id: 'x13', from: 'n1', to: 'n3', dashed: true },
  { id: 'x23', from: 'n2', to: 'n3', dashed: true },
];

const sides: DiagramGroup[] = [
  { id: 'side1', label: 'Side 1: majority (2 of 3 nodes)', x: 20, y: 30, w: 400, h: 345 },
  { id: 'side2', label: 'Side 2: minority (1 of 3)', x: 440, y: 30, w: 350, h: 345 },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Once your data lives on several machines, through [replication](lesson:database-replication) or [sharding](lesson:sharding), those machines depend on the network to stay in sync. Networks fail. A network switch (the box that links a group of machines together) dies, a cable is cut, a firewall rule is wrong, or the link between two data centers drops. The machines keep running, but some of them can no longer talk to the others.\n\nThe **CAP theorem** describes what that forces you to give up. It is one of the most quoted results in system design, and one of the most often misquoted, so this lesson states it precisely.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Network partition', meaning: 'A network failure that splits the nodes into groups that cannot reach each other, while the nodes themselves keep running.' },
        { term: 'Consistency (in CAP)', meaning: 'Every read sees the most recent completed write, as if there were a single copy of the data. The formal name is **linearizability**, covered fully in [Consistency Models](lesson:consistency-models). This is not the C in ACID.' },
        { term: 'Availability (in CAP)', meaning: 'Every request that reaches a node that has not failed gets a non-error response, without waiting forever.' },
        { term: 'Partition tolerance', meaning: 'The system keeps operating, in some defined way, while messages between nodes are lost.' },
      ],
    },
    { kind: 'heading', text: 'The theorem, stated carefully' },
    {
      kind: 'text',
      text: 'Eric Brewer presented the idea in a keynote talk in 2000, and Seth Gilbert and Nancy Lynch proved it in 2002. In plain words:\n\n**When a network partition happens, a distributed data system must choose between consistency and availability.** One option is to refuse or delay some requests, so that no one ever sees stale or conflicting data. That system is consistent, but not available. The other option is to keep answering every request on both sides of the split, and accept that answers may be stale or conflict. That system is available, but not consistent. It cannot do both.\n\nThe reason is simple. If node 3 cannot hear from nodes 1 and 2, it has no way to know whether they accepted a write a moment ago. It can either answer anyway and risk being wrong, or not answer.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '"Pick two of three" is misleading',
      text: 'CAP is often summarized as "choose two of consistency, availability and partition tolerance". But you do not get to choose whether partitions happen. Any system that spans more than one machine can be split by the network, so a "CA" system only exists if it never partitions, which in practice means a single machine. The real choice is narrower: **during** a partition, give up C or give up A. When there is no partition, a system can offer both.',
    },
    { kind: 'heading', text: 'Choosing consistency (CP)' },
    {
      kind: 'text',
      text: 'Let’s make it concrete. Three replicas store which usernames are taken. Asha and Ben both want the username "sam", and the network splits just before they try. In this first design, a write only counts once a **majority** of the nodes (2 of 3) have it.\n\nWhy a majority? Two groups can never both contain 2 of the same 3 nodes. So however the network splits, at most one side can gather a majority and keep accepting writes, and the two sides can never hand out "sam" twice.',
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
            caption: 'Three replicas each hold a copy of the usernames table. Every write is copied to the others, and a write succeeds only when a majority (2 of 3) have it. Right now "sam" is free everywhere.',
            focus: ['n1', 'n2', 'n3'],
            activeEdges: ['n1-n2', 'n1-n3', 'n2-n3'],
            inspect: [{ label: 'Every node’s copy', content: 'username | owner\n---------+------\nsam      | (free)' }],
          },
          {
            title: 'The network splits',
            caption: 'The links to node 3 fail. All three nodes are still running, and Ben can still reach node 3, but node 3 cannot reach nodes 1 and 2. Side 1 has a majority (2 of 3); side 2 does not.',
            show: ['side1', 'side2', 'x13', 'x23'],
            hide: ['n1-n3', 'n2-n3'],
            focus: ['n1', 'n2', 'n3'],
            nodeState: { n3: { tone: 'warn', badge: 'cut off' } },
          },
          {
            title: 'Asha claims "sam" on node 1',
            caption: 'Asha’s request reaches node 1, on the majority side.',
            focus: ['asha', 'n1'],
            activeEdges: ['a-n1'],
            packets: [{ path: ['asha', 'n1'], label: 'claim sam' }],
            inspect: [{ label: 'HTTP request', content: 'POST /usernames HTTP/1.1\nContent-Type: application/json\n\n{ "username": "sam" }' }],
          },
          {
            title: 'Node 1 copies the write to node 2',
            caption: 'Node 1 cannot confirm the write on its own. It sends it to the nodes it can reach. Only node 2 is reachable.',
            focus: ['n1', 'n2'],
            activeEdges: ['n1-n2'],
            nodeState: { n1: { tone: 'busy', badge: '1 of 3' } },
            packets: [{ path: ['n1', 'n2'], label: 'sam → Asha', tone: 'data' }],
          },
          {
            title: 'Node 2 confirms: a majority',
            caption: 'Node 2 stores the write and acknowledges. Two of three nodes now have it, which is a majority, so the write is committed.',
            focus: ['n1', 'n2'],
            activeEdges: ['n1-n2'],
            nodeState: { n1: { tone: 'ok', badge: '2 of 3' }, n2: { tone: 'ok', badge: 'stored' } },
            packets: [{ path: ['n2', 'n1'], label: 'ack', tone: 'response' }],
          },
          {
            title: 'Asha gets her username',
            caption: 'Node 1 tells Asha the username is hers.',
            focus: ['asha', 'n1'],
            activeEdges: ['a-n1'],
            nodeState: { asha: { tone: 'ok', badge: '201' } },
            packets: [{ path: ['n1', 'asha'], label: '201 Created', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 201 Created\nContent-Type: application/json\n\n{ "username": "sam", "owner": "asha" }' }],
          },
          {
            title: 'Ben claims "sam" on node 3',
            caption: 'Ben’s request reaches node 3. Its own copy still says "sam" is free, but it cannot reach a majority to confirm anything, and it cannot know what side 1 has done.',
            focus: ['ben', 'n3'],
            activeEdges: ['n3-b'],
            nodeState: { n3: { tone: 'warn', badge: '1 of 3' } },
            packets: [{ path: ['ben', 'n3'], label: 'claim sam' }],
          },
          {
            title: 'Node 3 refuses',
            caption: 'Rather than risk a wrong answer, node 3 returns an error (or the request times out). Reads get the same treatment: node 3 will not report "sam is free", because that may be stale. This is the CP choice: **consistent, but not available** on the minority side.',
            focus: ['ben', 'n3'],
            activeEdges: ['n3-b'],
            nodeState: { n3: { tone: 'error', badge: 'no majority' }, ben: { tone: 'error', badge: '503' } },
            packets: [{ path: ['n3', 'ben'], label: '503 Unavailable', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 503 Service Unavailable\nRetry-After: 5\n\n{ "error": "Cannot reach a majority of replicas" }' }],
          },
          {
            title: 'The partition heals',
            caption: 'The network comes back. Node 3 catches up from the majority and learns that "sam" belongs to Asha. No conflict ever existed, because only one side could write.',
            show: ['n1-n3', 'n2-n3'],
            hide: ['side1', 'side2', 'x13', 'x23'],
            focus: ['n1', 'n3'],
            activeEdges: ['n1-n3'],
            nodeState: { n3: { tone: 'ok', badge: 'caught up' } },
            packets: [{ path: ['n1', 'n3'], label: 'sam → Asha', tone: 'data' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Choosing availability (AP)' },
    {
      kind: 'text',
      text: 'Same three nodes, same split, same two users. This time every node accepts writes on its own and syncs with the others whenever it can.',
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
            caption: 'The network has split exactly as before. Every node is running; node 3 is cut off from nodes 1 and 2. "sam" is free on every copy.',
            focus: ['n1', 'n2', 'n3'],
            nodeState: { n3: { tone: 'warn', badge: 'cut off' } },
          },
          {
            title: 'Asha claims "sam" on node 1',
            caption: 'Node 1 stores the claim locally and answers straight away. It does not wait for anyone.',
            focus: ['asha', 'n1'],
            activeEdges: ['a-n1'],
            nodeState: { n1: { tone: 'ok', badge: 'sam → Asha' } },
            packets: [
              { path: ['asha', 'n1'], label: 'claim sam' },
              { path: ['n1', 'asha'], label: '201 Created', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Node 1 syncs with node 2',
            caption: 'In the background, node 1 copies the write to node 2, the only node it can reach.',
            focus: ['n1', 'n2'],
            activeEdges: ['n1-n2'],
            nodeState: { n2: { badge: 'sam → Asha' } },
            packets: [{ path: ['n1', 'n2'], label: 'sam → Asha', tone: 'data' }],
          },
          {
            title: 'Ben claims "sam" on node 3',
            caption: 'Node 3’s copy says "sam" is free, so it accepts Ben’s claim and answers. It has no way to know about Asha.',
            focus: ['ben', 'n3'],
            activeEdges: ['n3-b'],
            nodeState: { n3: { tone: 'ok', badge: 'sam → Ben' } },
            packets: [
              { path: ['ben', 'n3'], label: 'claim sam' },
              { path: ['n3', 'ben'], label: '201 Created', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Both users got a yes',
            caption: 'Every request to a running node got a successful answer. The system stayed **available**. But it is not consistent: two users have each been told they own "sam".',
            focus: ['asha', 'ben', 'n1', 'n3'],
            nodeState: {
              asha: { tone: 'ok', badge: 'owns sam?' },
              ben: { tone: 'ok', badge: 'owns sam?' },
              n1: { badge: 'sam → Asha' },
              n3: { badge: 'sam → Ben' },
            },
          },
          {
            title: 'The partition heals, the nodes compare',
            caption: 'The network comes back and the nodes exchange the writes they missed.',
            show: ['n1-n3', 'n2-n3'],
            hide: ['side1', 'side2', 'x13', 'x23'],
            focus: ['n1', 'n2', 'n3'],
            activeEdges: ['n1-n3', 'n2-n3'],
            packets: [
              { path: ['n1', 'n3'], label: 'sam → Asha', tone: 'data' },
              { path: ['n3', 'n1'], label: 'sam → Ben', tone: 'data' },
            ],
          },
          {
            title: 'A conflict',
            caption: 'There are now two versions of the same record. The system has to **reconcile** them, and the database alone cannot know which one is "right".',
            focus: ['n1', 'n3'],
            nodeState: { n1: { tone: 'warn', badge: 'conflict' }, n3: { tone: 'warn', badge: 'conflict' } },
            inspect: [{ label: 'Two versions of one key', content: 'username:sam\n  version from node 1: owner = asha\n  version from node 3: owner = ben' }],
          },
          {
            title: 'Resolve, and live with the cost',
            caption: 'A rule picks a winner, for example "keep the earliest claim" or "last write wins", or both versions are kept for the application to sort out. Either way, one user was promised something they will not get, and the app must handle it (rename Ben and tell him).',
            focus: ['n1', 'n2', 'n3', 'ben'],
            nodeState: { n1: { tone: 'ok', badge: 'sam → Asha' }, n3: { tone: 'ok', badge: 'sam → Asha' }, ben: { tone: 'warn', badge: 'renamed' } },
            inspect: [{ label: 'After reconciliation', content: 'username | owner\n---------+------\nsam      | asha\nsam_2    | ben    (Ben is notified)' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Neither outcome is free. CP turned Ben away with an error. AP said yes to both and created a mess to clean up later. Which is worse depends entirely on the feature.\n\nFor usernames, a payment, or the last seat on a flight, a wrong "yes" is expensive, so a short outage on one side is the lesser evil. For a shopping cart, a like count, or a social feed, a temporary disagreement is harmless and an error page is the bigger problem. Merging two shopping carts is easy; un-selling a seat is not. Conflict resolution needs care too. "Last write wins" depends on comparing timestamps from different machines, which is harder than it sounds (see [Time, clocks and ordering](lesson:time-clocks-and-ordering)). Data types designed to merge automatically are covered in [Real-time collaboration](lesson:real-time-collaboration-crdts).',
    },
    {
      kind: 'think',
      question: 'In the CP design, what happens if the split leaves three groups, each with one node?',
      answer:
        'No group has a majority (2 of 3), so **no** node can accept writes, and the whole system is unavailable for writes until the network recovers. This is the price of requiring a majority. It is also why such systems usually run an odd number of nodes (3 or 5) and place them so that a single failure cannot split them into small pieces.',
    },
    { kind: 'heading', text: 'Real systems: typical configurations, not labels' },
    {
      kind: 'text',
      text: 'It is tempting to stamp every database "CP" or "AP". In practice many systems are **tunable**, and their behavior depends on how you configure them and even on each individual request. The table describes typical configurations.',
    },
    {
      kind: 'table',
      columns: ['Kind of system', 'What it typically does during a partition', 'Leans'],
      rows: [
        ['Coordination services such as etcd and ZooKeeper. These are small databases that hold critical settings, such as which server is the leader. They decide by majority vote ([Consensus and leader election](lesson:consensus-and-leader-election))', 'The side without a majority stops accepting writes', 'CP'],
        ['Dynamo-style stores such as Cassandra and Riak, with low consistency settings (for example, a write counts once a single replica has it)', 'Every reachable replica keeps accepting reads and writes; conflicts are resolved later', 'AP'],
        ['The same Dynamo-style stores, configured to require a majority of replicas', 'Requests that cannot reach a majority fail', 'Toward CP'],
        ['A single database server', 'Not distributed, so CAP does not apply; if the machine fails, it is simply down', 'n/a'],
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'CAP is a deliberately narrow result. It only talks about one kind of failure (partitions) and one strict kind of consistency (linearizability). Many real systems give neither full CAP consistency nor full CAP availability, and still work well. Use CAP to ask the right question, "what should this feature do when the network splits?", rather than as a label. The consistency options between "strict" and "anything goes" are the subject of [Consistency models](lesson:consistency-models).',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Google’s Spanner is a global database that offers strong consistency and is described by Google as highly available. In a 2017 paper, Eric Brewer, who proposed CAP, explains how Spanner offers both without breaking the theorem ([Spanner, TrueTime and the CAP Theorem](https://research.google/pubs/spanner-truetime-and-the-cap-theorem/)).',
    },
    { kind: 'heading', text: 'PACELC: the trade-off you make every day' },
    {
      kind: 'text',
      text: 'Partitions are rare. A system might go months without one. CAP says nothing about the other 99.9% of the time, yet replicated systems face a trade-off on **every** request even when the network is healthy.\n\nDaniel Abadi’s **PACELC** (pronounced "pass-elk"), first proposed on his blog in 2010, adds that missing half:\n\n**If** there is a **P**artition, choose between **A**vailability and **C**onsistency. **E**lse, choose between **L**atency and **C**onsistency.',
    },
    {
      kind: 'text',
      text: 'Why is there a choice when nothing is broken? Because keeping replicas in agreement takes time. If a write must reach a replica in another region before you confirm it, every write pays that cross-region round trip (roughly 100 ms between continents). If you confirm the write as soon as the leader has it and copy it afterwards, writes are fast but a read from another replica may briefly return old data. Reads face the same choice: ask a nearby replica (fast, possibly stale) or ask the leader or a majority (slower, current). You saw this exact trade-off as synchronous versus asynchronous replication in [Database replication](lesson:database-replication).',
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
      text: 'Amazon DynamoDB global tables copy a table to several regions, and you choose the E side per table ([documentation](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html)). By default, changes reach other regions typically within a second, so reads there can be briefly stale. In strong mode, each write waits until it is copied to another region.',
    },
    {
      kind: 'think',
      question: 'Your app has users in Europe and the US and a database replicated in both regions. Which matters more for day-to-day user experience, the P side or the E side of PACELC?',
      answer:
        'Usually the **E** side. A partition between regions might happen a few times a year. The latency-versus-consistency choice applies to every request: confirming each write in both regions adds a transatlantic round trip to all of them. That is why many designs keep each user’s writes in their home region and replicate asynchronously, accepting that the other region sees changes a little later.',
    },
  ],
  takeaways: [
    'A **network partition** splits nodes into groups that cannot talk, while all of them keep running.',
    '**CAP**: during a partition, a replicated system must choose between **consistency** (every read sees the latest write, i.e. linearizability) and **availability** (every request to a running node gets a non-error answer).',
    '"CA" is not a real option for a distributed system, because partitions cannot be ruled out.',
    'CP refuses requests on the minority side; AP accepts writes everywhere and must reconcile conflicts later. Pick per feature based on which failure costs more.',
    '**PACELC**: else, when there is no partition, you still trade **latency** against **consistency** on every request.',
  ],
  explainIt:
    'CAP says that when the network partitions, a replicated system has to choose. It can refuse some requests so nobody sees stale or conflicting data, which is consistency. Or it can keep answering on both sides and reconcile later, which is availability. You cannot opt out of partitions, so "CA" is not a real choice for a distributed system. For something like usernames or payments I would choose consistency and accept errors on the minority side. For carts or like counts I would choose availability. PACELC adds that even without a partition, keeping replicas in sync costs latency, so day to day the real trade-off is latency versus consistency.',
  references: [
    {
      title: 'CAP Twelve Years Later: How the "Rules" Have Changed',
      url: 'https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/',
      source: 'InfoQ (Eric Brewer, first published in IEEE Computer)',
      note: 'The theorem’s author on why "pick two of three" misleads and how to manage partitions. Intermediate.',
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
