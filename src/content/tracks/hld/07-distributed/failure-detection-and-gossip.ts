import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode, NodeState } from '@/engine/diagram/types';

/* ---------- Diagram 1: a central monitor with heartbeats ---------- */

const hbNode = (id: string, label: string, y: number, info: string): DiagramNode => ({
  id,
  label,
  kind: 'server',
  x: 130,
  y,
  info,
});

const nodeA = hbNode('a', 'Node A', 70, 'A storage server in the cluster. It owns shard 1 of the data and sends the monitor a heartbeat every second.');
const nodeB = hbNode('b', 'Node B', 190, 'Another storage server. It owns shard 2. Something is about to happen to it, and the monitor will only see the effect: silence.');
const nodeC = hbNode('c', 'Node C', 310, 'A third storage server. It owns shard 3 and keeps sending heartbeats all through this story.');

const monitor: DiagramNode = {
  id: 'mon',
  label: 'Monitor',
  sublabel: 'failure detector',
  kind: 'monitor',
  x: 560,
  y: 190,
  w: 160,
  info: 'A service that notes when it last heard from each node. If a node stays silent too long, the monitor marks it suspect, then dead, and tells the rest of the cluster.',
};

/* ---------- Diagram 2: gossip across 8 nodes ---------- */

const gossipInfo = (letter: string, extra: string): string =>
  `Node ${letter} keeps its own **membership list**: every node it knows about, with a heartbeat counter for each. Once per round it sends that list to one random peer. ${extra}`;

const gNode = (id: string, x: number, y: number, extra: string): DiagramNode => ({
  id,
  label: id.toUpperCase(),
  kind: 'server',
  x,
  y,
  w: 100,
  info: gossipInfo(id.toUpperCase(), extra),
});

const gA = gNode('a', 400, 50, 'The new node n9 contacted A to join, so A hears the news first.');
const gB = gNode('b', 612, 105, 'B learns the news in round 3 and passes it to G in round 4.');
const gC = gNode('c', 700, 210, 'C learns the news from D in round 3.');
const gD = gNode('d', 612, 315, 'D learns the news from A in round 2.');
const gE = gNode('e', 400, 355, 'E learns the news from F in round 3.');
const gF = gNode('f', 188, 315, 'F is the first node A happens to pick, in round 1.');
const gG = gNode('g', 100, 210, 'G is the last to hear. By chance, nobody picks it until round 4.');
const gH = gNode('h', 188, 105, 'H learns the news from F in round 2. In round 3, A also picks H, which wastes A’s message.');

const gossipEdges: DiagramEdge[] = [
  { id: 'a-f', from: 'a', to: 'f', dashed: true },
  { id: 'a-d', from: 'a', to: 'd', dashed: true },
  { id: 'f-h', from: 'f', to: 'h', dashed: true },
  { id: 'a-h', from: 'a', to: 'h', dashed: true },
  { id: 'd-c', from: 'd', to: 'c', dashed: true },
  { id: 'f-e', from: 'f', to: 'e', dashed: true },
  { id: 'h-b', from: 'h', to: 'b', dashed: true },
  { id: 'b-g', from: 'b', to: 'g', dashed: true },
];

const knows: NodeState = { tone: 'ok', badge: 'knows' };
const justLearned: NodeState = { tone: 'ok', badge: 'new' };

/* ---------- Diagram 3: SWIM probes ---------- */

const swimA: DiagramNode = {
  id: 'sa',
  label: 'Node A',
  sublabel: 'prober',
  kind: 'server',
  x: 120,
  y: 200,
  info: 'This round, A is checking on B. Every node does the same each round, each checking one random member, so the work is spread evenly.',
};
const swimB: DiagramNode = {
  id: 'sb',
  label: 'Node B',
  sublabel: 'target',
  kind: 'server',
  x: 680,
  y: 200,
  info: 'The node being checked. It carries an **incarnation number**, starting at 0, that only B itself may raise. It uses that number to prove it’s alive after being suspected.',
};
const swimC: DiagramNode = {
  id: 'sc',
  label: 'Node C',
  sublabel: 'helper',
  kind: 'server',
  x: 400,
  y: 80,
  info: 'A random member that A asks for help. Its network path to B is different from A’s, so it can reach B even if A’s path is broken.',
};
const swimD: DiagramNode = {
  id: 'sd',
  label: 'Node D',
  sublabel: 'helper',
  kind: 'server',
  x: 400,
  y: 320,
  info: 'A second random helper. Asking two members instead of one makes it less likely that a single bad path causes a false alarm.',
};

const swimEdges: DiagramEdge[] = [
  { id: 'sa-sb', from: 'sa', to: 'sb' },
  { id: 'sa-sc', from: 'sa', to: 'sc' },
  { id: 'sa-sd', from: 'sa', to: 'sd' },
  { id: 'sc-sb', from: 'sc', to: 'sb' },
  { id: 'sd-sb', from: 'sd', to: 'sb' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 10 am and train bookings have just opened. Thousands of people tap Book at the same moment, and behind the app a cluster of servers shares the work. Then one of them, node B, stops answering.\n\nShould the others take over B’s work right away, or wait in case it’s only busy? Wait too long, and everyone whose request lands on B stares at a spinner. Move too fast, and B may wake up still doing its job, so two servers both think they own the same data.\n\nA **cluster** is a group of machines working together, such as the replicas of a database. Almost every decision a cluster makes leans on one question: **which members are alive right now?** A load balancer needs the answer to skip broken servers. A replicated database needs it to know when to [fail over](lesson:database-replication) to a new leader. A sharded store needs it to hand a dead node’s data to the others.',
    },
    {
      kind: 'text',
      text: 'So why not just ask? Node A sends B a message and hears nothing back. Maybe B crashed. Maybe it’s alive but very slow. Maybe it answered, and the network lost the reply. From where A sits, all three look exactly the same: silence.\n\nYou met this in [Timeouts, Retries and Backoff](lesson:timeouts-retries-and-backoff). A timeout tells you that you stopped waiting, not what happened on the other side. Clusters still have to make the "alive or dead" call, and then make sure every member hears the answer.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A street that keeps an eye out',
      text: 'Lakshmi aunty in number 12 switches on her porch light at 7 every evening. Her neighbours never talk about it, but they’d notice if it stopped.\n\nOne dark evening means nothing: maybe she’s at a wedding. After two or three, people start to wonder. Before anyone phones her son in Pune, Arjun across the road asks around: "Has anyone actually seen her?" Maybe a tree blocks his view of her porch, and Fatima next door saw her this morning.\n\nAnd news on that street never goes up on a notice board. Each person mentions it to one neighbour on the evening walk, that neighbour tells another, and in a few days the whole colony knows.',
    },
    {
      kind: 'table',
      caption: 'Every part of the street has a partner in the cluster.',
      columns: ['On the street', 'In the cluster'],
      rows: [
        ['The porch light at 7 every evening', 'A heartbeat, sent on a fixed schedule'],
        ['One dark evening', 'One missed heartbeat: maybe just a lost packet'],
        ['Several dark evenings in a row', 'Silence past the timeout: the node is suspect'],
        ['A tree blocking Arjun’s view', 'A broken network path between two healthy machines'],
        ['Asking the neighbours before phoning her son', 'Asking other machines to check before declaring a node dead'],
        ['News passed on one chat at a time', 'Gossip: each node tells one random peer per round'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Failure detector', meaning: 'The part of a system that decides which other machines are probably alive and which have probably failed.' },
        { term: 'Heartbeat', meaning: 'A small "I’m still alive" message a machine sends on a fixed schedule, for example every second.' },
        { term: 'Suspect', meaning: 'An in-between state. The machine has gone quiet, but nobody has declared it dead yet. It still has a chance to show it’s alive.' },
        { term: 'False positive', meaning: 'Declaring a machine dead when it’s actually alive. The alarm went off, but nothing was wrong.' },
        { term: 'Membership list', meaning: 'Each machine’s own list of the cluster’s members and their status: alive, suspect or dead.' },
        { term: 'Gossip protocol', meaning: 'A way to spread information where each machine regularly passes what it knows to a few random others, like news through a colony.' },
      ],
    },
    { kind: 'heading', text: 'Lights in the window: heartbeats and timeouts' },
    {
      kind: 'text',
      text: 'The simplest failure detector is a **monitor** that every node reports to. Each node sends it a heartbeat every second, its porch light. The monitor remembers when it last heard from each node. If a node stays quiet for 3 seconds, the monitor marks it **suspect**. After 6 seconds it declares the node **dead** and tells the cluster to move its work elsewhere. Let’s see what happens when node B goes quiet.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A monitor watches heartbeats',
        width: 800,
        height: 380,
        nodes: [nodeA, nodeB, nodeC, monitor],
        edges: [
          { id: 'a-mon', from: 'a', to: 'mon' },
          { id: 'b-mon', from: 'b', to: 'mon' },
          { id: 'c-mon', from: 'c', to: 'mon' },
        ],
        steps: [
          {
            title: 'Every node sends a heartbeat each second',
            caption: 'We’re 10 seconds in. A, B and C each send a heartbeat with a sequence number that goes up by one each time. The monitor notes when each one arrives. Its rule: 3 seconds of silence means suspect, 6 means dead.',
            focus: ['a', 'b', 'c', 'mon'],
            activeEdges: ['a-mon', 'b-mon', 'c-mon'],
            loop: true,
            packets: [
              { path: ['a', 'mon'], label: 'heartbeat', tone: 'event' },
              { path: ['b', 'mon'], label: 'heartbeat', tone: 'event' },
              { path: ['c', 'mon'], label: 'heartbeat', tone: 'event' },
            ],
            inspect: [
              { label: 'Heartbeat from B', content: '{ "node": "B", "seq": 40, "shard": 2 }' },
              { label: 'Monitor table at t = 10.0 s', content: 'node  last heard  silent for  status\nA     10.0 s      0.0 s       alive\nB     10.0 s      0.0 s       alive\nC     10.0 s      0.0 s       alive' },
            ],
          },
          {
            title: 'B goes quiet',
            caption: 'At 10.3 seconds, something happens to B. The monitor can’t see what. All it notices is that B’s next heartbeat doesn’t arrive.',
            focus: ['b'],
            nodeState: { b: { tone: 'warn', badge: '?', note: 'what happened is hidden' } },
          },
          {
            title: 'One missed heartbeat is not enough',
            caption: 'At 11.0 seconds, A and C report in, but B doesn’t. One missing heartbeat could be a single lost packet, like one dark evening on the street, so the monitor does nothing yet.',
            focus: ['a', 'c', 'mon'],
            activeEdges: ['a-mon', 'c-mon'],
            nodeState: { b: { tone: 'warn', badge: '?' } },
            packets: [
              { path: ['a', 'mon'], label: 'heartbeat', tone: 'event' },
              { path: ['c', 'mon'], label: 'heartbeat', tone: 'event' },
            ],
            inspect: [{ label: 'Monitor table at t = 11.0 s', content: 'node  last heard  silent for  status\nA     11.0 s      0.0 s       alive\nB     10.0 s      1.0 s       alive\nC     11.0 s      0.0 s       alive' }],
          },
          {
            title: 'After 3 seconds: suspect',
            caption: 'At 13.0 seconds, B has been silent for 3 seconds. The monitor marks it **suspect**. Nothing moves yet: suspect means "probably in trouble, keep watching".',
            focus: ['mon', 'b'],
            nodeState: { mon: { tone: 'warn', badge: 'B suspect' }, b: { tone: 'warn', badge: '?' } },
            inspect: [{ label: 'Monitor table at t = 13.0 s', content: 'node  last heard  silent for  status\nA     13.0 s      0.0 s       alive\nB     10.0 s      3.0 s       SUSPECT\nC     13.0 s      0.0 s       alive' }],
          },
          {
            title: 'After 6 seconds: dead',
            caption: 'At 16.0 seconds, B has been silent for 6 seconds. The monitor declares it **dead** and tells the cluster. Node A is told to take over shard 2, so that data stays available.',
            focus: ['mon', 'a', 'c'],
            activeEdges: ['a-mon', 'c-mon'],
            nodeState: { mon: { tone: 'error', badge: 'B dead' }, b: { tone: 'error', badge: 'declared dead' }, a: { tone: 'busy', badge: 'takes shard 2' } },
            packets: [
              { path: ['mon', 'a'], label: 'B dead: take 2', tone: 'error' },
              { path: ['mon', 'c'], label: 'B is dead', tone: 'error' },
            ],
            inspect: [{ label: 'Cluster update', content: '{ "event": "NodeDead", "node": "B",\n  "silentFor": "6.0 s",\n  "reassign": { "shard": 2, "to": "A" } }' }],
          },
          {
            title: 'B was not dead',
            caption: 'At 17.5 seconds, B sends heartbeat 41 as if nothing happened. It had frozen for 7.2 seconds in a **garbage-collection pause**: the language runtime stopped the program to free unused memory. B has no idea any time went by.',
            focus: ['b', 'mon'],
            activeEdges: ['b-mon'],
            nodeState: { b: { tone: 'ok', badge: 'awake', note: 'paused 10.3 s to 17.5 s' }, a: { badge: 'owns shard 2' } },
            packets: [{ path: ['b', 'mon'], label: 'heartbeat 41', tone: 'event' }],
            inspect: [{ label: 'Heartbeat from B', content: '{ "node": "B", "seq": 41, "shard": 2 }\n(B still believes it owns shard 2)' }],
          },
          {
            title: 'Two owners for one shard',
            caption: 'The monitor marks B alive again, but the damage is done. For a moment, A and B both believe they own shard 2, and both may accept writes for it. The detector was wrong, and the rest of the system has to cope.',
            focus: ['a', 'b', 'mon'],
            nodeState: {
              a: { tone: 'warn', badge: 'owns shard 2' },
              b: { tone: 'warn', badge: 'owns shard 2' },
              mon: { badge: 'B alive again' },
            },
            inspect: [{ label: 'The problem', content: 'A: "I own shard 2 since t = 16.0 s"\nB: "I own shard 2, as always"\n=> two nodes accept writes for the same data' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The monitor followed its rules perfectly, and it was still wrong. B was Lakshmi aunty at a wedding: dark for a while, perfectly fine. That isn’t a bug in this one monitor. As long as messages and programs can be delayed by any amount, no length of silence proves a crash. Every failure detector makes mistakes. Good designs make them rare, and make sure a mistake can’t corrupt data.\n\n**Silence is a clue, never proof.**',
    },
    { kind: 'heading', text: 'How long should you wait?' },
    {
      kind: 'text',
      text: 'Picking a timeout means picking which mistake you’d rather make. A short timeout catches real crashes quickly, but it also "catches" slow nodes that are fine. A long timeout rarely raises a false alarm, but traffic keeps flowing to a crashed node for longer.\n\nLet’s put numbers on it. Heartbeats go out every second. The network sometimes delays one by up to half a second. A few times a day, a node freezes in a garbage-collection pause of up to 4 seconds. Each node handles 1,000 requests per second.',
    },
    {
      kind: 'table',
      caption: 'Numbers are for this example only. Real values depend on your network, runtime and workload.',
      columns: ['Timeout', 'A real crash is noticed after', 'Requests sent to the dead node meanwhile', 'False alarms'],
      rows: [
        ['2 seconds', 'about 2 s', 'about 2,000', 'Every pause over 2 s: a few per day, each one starting a failover'],
        ['10 seconds', 'about 10 s', 'about 10,000', 'Rare: only pauses or delays over 10 s'],
        ['60 seconds', 'about 60 s', 'about 60,000', 'Almost never, but a crash hurts for a full minute'],
      ],
    },
    {
      kind: 'text',
      text: 'False alarms aren’t free. Declaring a node dead usually kicks off expensive work: copying its data to other nodes, electing a new leader, moving its connections. If the node then comes back, that work was wasted and may have to be undone. So teams usually pick a timeout a few times longer than the longest normal delay they see, and accept slower detection in return.\n\n**A short timeout is quick and jumpy. A long one is calm and slow. You choose which mistake you can live with.**',
    },
    {
      kind: 'think',
      question: 'Your monitor runs in data center 1. Nodes B, C and D are in data center 2. The network link between the two data centers fails, but both keep working. What does the monitor conclude?',
      answer:
        'It sees all three nodes go silent at once and declares B, C and D dead. In fact they’re healthy and still serving users in data center 2. The monitor sees the cluster from **one place**, so a broken path to it looks like dead nodes: Arjun’s tree, on a bigger scale. This is a [network partition](lesson:cap-theorem-and-pacelc). Asking other members to check before deciding, as SWIM does further down, cuts this kind of mistake.',
    },
    { kind: 'heading', text: 'Why simple heartbeats scale badly' },
    {
      kind: 'text',
      text: 'The central monitor has three problems. It’s a single point of failure: if it dies, nobody detects anything. It has a single point of view, as the think question showed. And every heartbeat in the cluster pours into one machine.\n\nThe obvious fix is **all-to-all heartbeats**: every node sends a heartbeat to every other node, and each decides for itself. That’s every house on the street phoning every other house each evening. Nobody is the single watcher any more, but the number of calls explodes. With N nodes, each sends N − 1 heartbeats per interval, so the cluster sends N × (N − 1) in total. That grows with the square of the cluster size.',
    },
    {
      kind: 'table',
      caption: 'One heartbeat per second. All-to-all traffic grows with the square of N, so 10 times the nodes means about 100 times the messages.',
      columns: ['Nodes (N)', 'Central monitor: messages per second', 'All-to-all: messages per second', 'All-to-all: received by each node'],
      rows: [
        ['10', '10', '90', '9 per second'],
        ['100', '100', '9,900', '99 per second'],
        ['1,000', '1,000', '999,000', '999 per second'],
      ],
    },
    {
      kind: 'text',
      text: 'We want the best of both: no single watcher, and a small, fixed amount of work per node however big the cluster grows. That’s what gossip gives us.',
    },
    { kind: 'heading', text: 'Gossip: news through the colony, one chat at a time' },
    {
      kind: 'text',
      text: 'Back on the street, nobody phones every house. Each person tells one neighbour, that neighbour tells another, and soon everyone knows. A **gossip protocol** works the same way.\n\nTime is split into **rounds**, say one per second. In each round, every node picks one other node at random and sends it everything it knows. That’s one message per node per round, whether the cluster has 8 nodes or 8,000.\n\nWhat a node "knows" is its **membership list**. For each member, the list holds its address and a **heartbeat counter**. Each node adds 1 to its own counter every second. When a node receives another node’s list, it merges the two with one rule: for each member, keep the entry with the **higher counter**, because that one is newer.\n\nLet’s watch some news spread. A new node, n9, joins an 8-node cluster by contacting node A.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'News of a new member spreads across 8 nodes',
        width: 800,
        height: 420,
        nodes: [gA, gB, gC, gD, gE, gF, gG, gH],
        edges: gossipEdges,
        steps: [
          {
            title: 'A hears the news first',
            caption: 'n9 contacts A to join, so A adds n9 to its membership list. Nobody else knows yet. From now on, each node gossips with one random peer per round.',
            focus: ['a'],
            nodeState: { a: justLearned },
            inspect: [{ label: 'A’s membership list', content: 'node  address        heartbeat  status\nA     10.0.0.1       1042       alive\nB     10.0.0.2       1037       alive\n...   (C to H)       ...        alive\nn9    10.0.0.9       1          alive   <- new' }],
          },
          {
            title: 'Round 1: A tells F',
            caption: 'A picks F at random and sends it its membership list. Every other node sends a message this round too, but nobody else has the news yet. After round 1, two nodes know.',
            focus: ['a', 'f'],
            activeEdges: ['a-f'],
            nodeState: { a: knows },
            packets: [{ path: ['a', 'f'], label: 'my list', tone: 'event' }],
            inspect: [{ label: 'Gossip message', content: '{ "from": "A", "members": [\n  { "node": "A",  "heartbeat": 1042 },\n  { "node": "B",  "heartbeat": 1037 },\n  ...\n  { "node": "n9", "heartbeat": 1 }\n] }' }],
          },
          {
            title: 'F merges the list',
            caption: 'F compares each entry with its own. Its entry for A was older (1039 versus 1042), so it takes A’s newer one. It had no entry for n9, so it adds it.',
            focus: ['f'],
            nodeState: { a: knows, f: justLearned },
            inspect: [
              { label: 'F before', content: 'A   heartbeat 1039\nB   heartbeat 1037\n(no entry for n9)' },
              { label: 'F after merge', content: 'A   heartbeat 1042   <- higher wins\nB   heartbeat 1037   (same, kept)\nn9  heartbeat 1      <- added' },
            ],
          },
          {
            title: 'Round 2: two tell two more',
            caption: 'Now two nodes spread the news. A happens to pick D, and F picks H. After round 2, four nodes know. At first, the number who know roughly doubles every round.',
            focus: ['a', 'f', 'd', 'h'],
            activeEdges: ['a-d', 'f-h'],
            nodeState: { a: knows, f: knows, d: justLearned, h: justLearned },
            packets: [
              { path: ['a', 'd'], label: 'my list', tone: 'event' },
              { path: ['f', 'h'], label: 'my list', tone: 'event' },
            ],
            inspect: [{ label: 'Who knows about n9', content: 'after round 1:  A F               (2 of 8)\nafter round 2:  A F D H           (4 of 8)' }],
          },
          {
            title: 'Round 3: one message is wasted',
            caption: 'Four nodes spread the news. D tells C, F tells E and H tells B. But A picks H, which already knew: random picks sometimes land on someone who has heard. After round 3, seven of eight know.',
            focus: ['a', 'b', 'c', 'd', 'e', 'f', 'h'],
            activeEdges: ['a-h', 'd-c', 'f-e', 'h-b'],
            nodeState: { a: knows, f: knows, d: knows, h: { tone: 'ok', badge: 'already knew' }, c: justLearned, e: justLearned, b: justLearned },
            packets: [
              { path: ['a', 'h'], label: 'old news', tone: 'event' },
              { path: ['d', 'c'], tone: 'event' },
              { path: ['f', 'e'], tone: 'event' },
              { path: ['h', 'b'], tone: 'event' },
            ],
            inspect: [{ label: 'Who knows about n9', content: 'after round 2:  A F D H           (4 of 8)\nafter round 3:  A B C D E F H     (7 of 8)\nwasted message: A -> H (already knew)' }],
          },
          {
            title: 'Round 4: the last node hears',
            caption: 'Seven nodes send this round, but six of them pick nodes that already know. Only B’s message reaches G. Now all eight nodes know about n9.',
            focus: ['b', 'g'],
            activeEdges: ['b-g'],
            nodeState: { a: knows, b: knows, c: knows, d: knows, e: knows, f: knows, h: knows, g: justLearned },
            packets: [{ path: ['b', 'g'], label: 'my list', tone: 'event' }],
            inspect: [{ label: 'Who knows about n9', content: 'after round 3:  7 of 8\nafter round 4:  8 of 8   (everyone)' }],
          },
          {
            title: 'Everyone agrees, with no coordinator',
            caption: 'It took 4 rounds. No node sent more than one small message per round, and no central server was involved. If any one node had crashed along the way, the news would still have spread through the others.',
            focus: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'],
            nodeState: { a: knows, b: knows, c: knows, d: knows, e: knows, f: knows, g: knows, h: knows },
            inspect: [{ label: 'Cost of this spread', content: 'rounds:            4\nmessages per node: 1 per round\nbest case:         3 rounds (log2 8 = 3,\n                   if every pick were new)' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'If every pick reached someone new, the group that knows would double each round: 1, 2, 4, 8. Then all N nodes would know after log₂ N rounds, which is 3 for 8 nodes. Random picks waste some messages, so it takes a few more rounds than that. What matters is how slowly the count grows as the cluster gets bigger.',
    },
    {
      kind: 'table',
      caption: 'Average rounds until every node knows, when each node tells one random peer per round. From a simple simulation; real protocols often tell several peers per round and finish faster.',
      columns: ['Nodes', 'Best case (log₂ N)', 'Average with random picks'],
      rows: [
        ['8', '3', 'about 5'],
        ['1,000', 'about 10', 'about 18'],
        ['1,000,000', 'about 20', 'about 34'],
      ],
    },
    {
      kind: 'text',
      text: 'Look at the last two rows. A thousand times more nodes needs only about twice as many rounds.\n\nGossip also gives you failure detection almost for free. Every node bumps its own heartbeat counter each second, and gossip carries the counters everywhere. If a node’s counter stops going up in your list for long enough, you suspect it. Nobody had to talk to the silent node directly. It’s the street noticing that nobody has fresh news of Lakshmi aunty.\n\nThe price is time and accuracy. News takes several rounds to arrive, so for a few seconds different nodes see the cluster differently. And each message carries the membership list, or a summary of it, so messages grow as the cluster grows.\n\n**One small message per node per round, and the news still reaches everyone.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Gossip in Apache Cassandra',
      text: 'The [Cassandra documentation](https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html) says that every second, every node updates its own heartbeat and picks a random other node to exchange gossip state with. Each node runs its own variant of the phi accrual failure detector, which you’ll meet below.\n\nTwo details stand out. UP and DOWN are local decisions that are "not propagated with gossip": each node judges its peers for itself. And Cassandra never removes a node from its gossip state just because it looks down. That takes an explicit instruction from an operator.',
    },
    { kind: 'heading', text: 'Ask the neighbours before you decide: SWIM' },
    {
      kind: 'text',
      text: 'The monitor story showed the big danger: one observer with one bad network path can declare a healthy node dead. That’s Arjun, with a tree in the way, about to phone Lakshmi aunty’s son. **SWIM**, a protocol published in 2002, does what the street does: it asks others first. It was designed because classic heartbeating loads the network more and more as groups grow.\n\nSWIM changes three things. Instead of everyone sending heartbeats, each node **probes** one random member per round and waits for a reply. If no reply comes, it asks a few other members to **probe indirectly** on its behalf. And a quiet node is first marked **suspect**, which gives it a chance to prove it’s alive. News about members rides along on the probe messages themselves, gossip style.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Indirect probes and suspicion in SWIM',
        width: 800,
        height: 400,
        nodes: [swimA, swimB, swimC, swimD],
        edges: swimEdges,
        steps: [
          {
            title: 'A probes B directly',
            caption: 'This round, A picks B at random and sends it a **ping**. B should reply with an **ack** (acknowledgement) within a short timeout, say 200 ms.',
            focus: ['sa', 'sb'],
            activeEdges: ['sa-sb'],
            packets: [{ path: ['sa', 'sb'], label: 'ping', tone: 'request' }],
            inspect: [{ label: 'Ping', content: '{ "type": "ping", "seq": 17, "from": "A",\n  "updates": [] }\n(updates: membership news riding along)' }],
          },
          {
            title: 'No ack arrives',
            caption: 'B is fine, but the network path between A and B is dropping packets. B’s ack never reaches A. A doesn’t jump to conclusions: one failed ping proves nothing.',
            focus: ['sa', 'sb'],
            activeEdges: ['sa-sb'],
            nodeState: { sa: { tone: 'warn', badge: 'no ack' }, sb: { tone: 'ok', note: 'alive; A’s path is lossy' } },
            packets: [{ path: ['sb', 'sa'], label: 'ack lost', tone: 'error' }],
          },
          {
            title: 'A asks two random members for help',
            caption: 'A picks two other members at random, C and D, and sends each a **ping-req**: "please ping B for me". Their network paths to B are different from A’s.',
            focus: ['sa', 'sc', 'sd'],
            activeEdges: ['sa-sc', 'sa-sd'],
            nodeState: { sa: { tone: 'warn', badge: 'no ack' } },
            packets: [
              { path: ['sa', 'sc'], label: 'ping-req(B)', tone: 'request' },
              { path: ['sa', 'sd'], label: 'ping-req(B)', tone: 'request' },
            ],
            inspect: [{ label: 'Ping-req', content: '{ "type": "ping-req", "seq": 17,\n  "from": "A", "target": "B" }' }],
          },
          {
            title: 'C and D ping B',
            caption: 'Both helpers send B an ordinary ping, each over its own path.',
            focus: ['sc', 'sd', 'sb'],
            activeEdges: ['sc-sb', 'sd-sb'],
            packets: [
              { path: ['sc', 'sb'], label: 'ping', tone: 'request' },
              { path: ['sd', 'sb'], label: 'ping', tone: 'request' },
            ],
          },
          {
            title: 'B answers the helpers',
            caption: 'These paths work, so B’s acks reach C and D.',
            focus: ['sc', 'sd', 'sb'],
            activeEdges: ['sc-sb', 'sd-sb'],
            nodeState: { sb: { tone: 'ok', badge: 'alive' } },
            packets: [
              { path: ['sb', 'sc'], label: 'ack', tone: 'response' },
              { path: ['sb', 'sd'], label: 'ack', tone: 'response' },
            ],
          },
          {
            title: 'The ack is relayed to A: no false alarm',
            caption: 'C and D each forward B’s ack to A. One would have been enough. Now A knows B is alive and the problem was its own path. Nobody marks B suspect. A lone observer would have raised a false alarm here.',
            focus: ['sa', 'sc', 'sd'],
            activeEdges: ['sa-sc', 'sa-sd'],
            nodeState: { sa: { tone: 'ok', badge: 'B is alive' }, sb: { tone: 'ok', badge: 'alive' } },
            packets: [
              { path: ['sc', 'sa'], label: 'ack from B', tone: 'response' },
              { path: ['sd', 'sa'], label: 'ack from B', tone: 'response' },
            ],
          },
          {
            title: 'Later, B really goes silent',
            caption: 'A few rounds later, B freezes in a long pause. A picks B again and pings it. No ack comes back within the timeout.',
            focus: ['sa', 'sb'],
            activeEdges: ['sa-sb'],
            nodeState: { sb: { tone: 'warn', badge: 'frozen' }, sa: { tone: 'warn', badge: 'no ack' } },
            packets: [{ path: ['sa', 'sb'], label: 'ping', tone: 'error' }],
          },
          {
            title: 'The helpers hear nothing either',
            caption: 'A sends ping-reqs to C and D again, and both ping B. A frozen B can’t answer anyone, so no ack reaches the helpers and nothing comes back to A by the end of the round.',
            focus: ['sa', 'sc', 'sd', 'sb'],
            activeEdges: ['sa-sc', 'sa-sd', 'sc-sb', 'sd-sb'],
            nodeState: { sb: { tone: 'warn', badge: 'frozen' }, sa: { tone: 'warn', badge: 'no ack' } },
            packets: [
              { path: ['sa', 'sc'], label: 'ping-req(B)', tone: 'request' },
              { path: ['sa', 'sd'], label: 'ping-req(B)', tone: 'request' },
              { path: ['sc', 'sb'], label: 'ping', tone: 'error', delay: 1 },
              { path: ['sd', 'sb'], label: 'ping', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'A marks B as suspect',
            caption: 'A marks B **suspect**, not dead. It attaches "B is suspect" to the messages it was going to send anyway, so the news spreads by gossip at no extra cost. A suspicion timeout starts.',
            focus: ['sa', 'sc', 'sd'],
            activeEdges: ['sa-sc', 'sa-sd'],
            nodeState: { sa: { tone: 'warn', badge: 'B suspect' }, sb: { tone: 'warn', badge: 'frozen' } },
            packets: [
              { path: ['sa', 'sc'], label: 'suspect B', tone: 'event' },
              { path: ['sa', 'sd'], label: 'suspect B', tone: 'event' },
            ],
            inspect: [{ label: 'Update riding on a ping', content: '{ "type": "ping", "seq": 21, "from": "A",\n  "updates": [\n    { "suspect": "B", "incarnation": 0 }\n  ] }' }],
          },
          {
            title: 'B wakes up and hears it is suspected',
            caption: 'B’s pause ends before the suspicion timeout runs out. The next ping C sends it carries the gossip "B is suspect".',
            focus: ['sc', 'sb'],
            activeEdges: ['sc-sb'],
            nodeState: { sb: { tone: 'warn', badge: 'suspected' } },
            packets: [{ path: ['sc', 'sb'], label: 'suspect B', tone: 'event' }],
          },
          {
            title: 'B proves it is alive',
            caption: 'B raises its own **incarnation number** from 0 to 1 and spreads "B is alive, incarnation 1". C and D trust the higher incarnation over the old suspicion.',
            focus: ['sb', 'sc', 'sd'],
            activeEdges: ['sc-sb', 'sd-sb'],
            nodeState: { sb: { tone: 'ok', badge: 'incarnation 1' }, sc: { tone: 'ok', badge: 'B alive' }, sd: { tone: 'ok', badge: 'B alive' } },
            packets: [
              { path: ['sb', 'sc'], label: 'alive B, inc 1', tone: 'event' },
              { path: ['sb', 'sd'], label: 'alive B, inc 1', tone: 'event' },
            ],
            inspect: [{ label: 'Which message wins', content: 'suspect B, incarnation 0\nalive   B, incarnation 1   <- higher, wins\n\nOnly B may raise its own incarnation number.' }],
          },
          {
            title: 'The news reaches A: B stays alive',
            caption: 'The alive message rides on C’s next gossip to A, and A drops its suspicion. B paused, and nobody declared it dead. Had B stayed silent until the suspicion timeout ran out, it would have been.',
            focus: ['sa', 'sc', 'sb'],
            activeEdges: ['sa-sc'],
            nodeState: { sa: { tone: 'ok', badge: 'B alive' }, sb: { tone: 'ok', badge: 'incarnation 1' } },
            packets: [{ path: ['sc', 'sa'], label: 'alive B, inc 1', tone: 'event' }],
            inspect: [{ label: 'A’s membership entry for B', content: 'before:  B  suspect  incarnation 0\nafter:   B  alive    incarnation 1' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Why the incarnation number? Gossip messages arrive in no particular order. Without a number, an old "suspect B" message could arrive after the "alive" message and undo it. Only B can raise its own number, so "alive, incarnation 1" always beats "suspect, incarnation 0", whatever order they arrive in.\n\nThe SWIM paper reports two useful properties. The expected time until some member first detects a failure doesn’t grow with the size of the group. Neither does the expected message load on each member. It also says suspicion reduces false positives but doesn’t eliminate them.\n\n**Before you declare a node dead, ask the neighbours.**',
    },
    {
      kind: 'think',
      question: 'When A’s ping to B fails, why does SWIM ask other members to ping B instead of having A just retry a few times?',
      answer:
        'A retry uses the same network path, and maybe the path is the problem. Helpers send their pings over different paths, so one broken link between A and B can’t fool them all. There’s a second reason: maybe A itself is the slow one. An overloaded A might miss replies from everyone. Asking others spreads the decision across several machines, so one sick observer is less likely to raise false alarms.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'SWIM in HashiCorp tools',
      text: 'HashiCorp’s [memberlist](https://github.com/hashicorp/memberlist) is a Go library for cluster membership and failure detection. Its README says it’s based on SWIM, with extensions. One set of extensions, called Lifeguard, cuts false failure reports when a node is slow to process messages, for example because its CPU is overloaded.\n\nSerf’s [gossip documentation](https://github.com/hashicorp/serf/blob/master/docs/internals/gossip.html.markdown) describes the same steps you just saw. It lists random probing and indirect probes through random nodes. It also marks a node "suspicious" before it’s considered dead. The [Consul documentation](https://developer.hashicorp.com/consul/docs/concept/gossip) says Consul uses Serf’s gossip to discover servers and to spread failure detection across the cluster.',
    },
    { kind: 'heading', text: 'Phi accrual: how unusual is this silence?' },
    {
      kind: 'text',
      text: 'A fixed timeout treats every node and every network alike. But a node in a quiet data center may send heartbeats like clockwork, while one on a busy cloud network is often a little late. A 2-second silence means very different things for the two. On the street, a dark porch at 7:05 means nothing for a neighbour who’s always late, and a lot for Lakshmi aunty, who never misses 7.\n\nThe **phi accrual failure detector**, published in 2004 by Hayashibara and colleagues, builds that instinct in. Each node keeps a history of the gaps between heartbeats from each peer: the average gap, and how much gaps usually vary. When a heartbeat is late, it asks: "If this node were healthy, how unlikely would a silence this long be?" The answer is a number, **phi** (φ), that keeps rising the longer the silence lasts.',
    },
    {
      kind: 'list',
      items: [
        '**φ = 1** means a healthy node would be this quiet about 1 time in 10.',
        '**φ = 2** means about 1 time in 100. **φ = 3** means about 1 in 1,000.',
        '**φ = 8** means about 1 in 100 million. Each step of 1 makes the silence 10 times less likely for a healthy node.',
        'The application picks a threshold. When φ goes above it, the node is treated as down.',
      ],
    },
    {
      kind: 'table',
      caption: 'Worked example: heartbeats every 1 s on average. The model assumes gaps follow a bell curve with the given spread. Simplified: real implementations add safety margins.',
      columns: ['Silence so far', 'φ, steady network (gaps vary by about 0.2 s)', 'φ, noisy network (gaps vary by about 0.5 s)'],
      rows: [
        ['1.2 s', '0.8', '0.5'],
        ['1.5 s', '2.2', '0.8'],
        ['2.0 s', '6.5', '1.6'],
        ['2.2 s', '9.0: above 8, treated as down', '2.1'],
        ['3.0 s', '23', '4.5'],
      ],
    },
    {
      kind: 'text',
      text: 'With a threshold of 8, the steady node is treated as down after about 2.1 seconds of silence. The noisy node isn’t even close at that point, because a 2.2-second gap is fairly normal for it. One threshold, two different timeouts, each one picked automatically from what that network is really like.\n\nThe threshold is still a trade-off. A lower one catches crashes sooner and makes more mistakes. A higher one makes fewer mistakes and catches crashes later. What changed is how you state the trade-off: "how sure do I want to be?" instead of a fixed number of seconds.\n\n**Phi doesn’t ask how long it’s been. It asks how strange this silence is, for this node.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Where phi accrual is used',
      text: 'Akka is a toolkit for building distributed applications. Its documentation describes its [Phi Accrual Failure Detector](https://doc.akka.io/libraries/akka-core/current/typed/failure-detector.html), an implementation of the Hayashibara paper. Heartbeats go out every second by default. The default threshold is 8, and the docs suggest raising it to 12 in cloud environments such as Amazon EC2.\n\nCassandra also runs a phi accrual variant. Its `phi_convict_threshold` setting defaults to 8, and its configuration docs say "most users should never need to adjust this".',
    },
    { kind: 'heading', text: 'Detectors can be wrong, so design for it' },
    {
      kind: 'text',
      text: 'Everything you’ve seen makes failure detection faster, cheaper or less error-prone. Nothing makes it certain. A node can be declared dead while it’s alive, as B was. Two nodes can disagree about a third for a few seconds while gossip spreads. And a dead node is never noticed instantly.\n\nSo a careful design treats "dead" as a **hint**, not a fact. Use it to stop sending traffic to a node, or to start an election. But never let a wrong guess allow two owners to change the same data at once, as happened with shard 2.',
    },
    {
      kind: 'text',
      text: 'That’s exactly the job of the next lesson, [Consensus and Leader Election](lesson:consensus-and-leader-election). Raft uses heartbeats and timeouts to decide **when** to start an election, so it has a failure detector inside. But its safety doesn’t depend on that detector being right. A new leader needs votes from a majority, and every message carries a term number. A term is an election counter that only goes up. So once a new leader exists, an old leader that was wrongly given up for dead can’t get its writes committed.\n\n**A wrong guess should cost you an extra election, never corrupted data.**',
    },
  ],
  takeaways: [
    'A machine can’t tell a crashed peer from a slow one or a broken network path. Silence is the only signal, so every failure detector can be wrong.',
    'Heartbeats plus a timeout is the basic detector. A short timeout catches crashes fast but raises false alarms; a long one is accurate but slow.',
    'A central monitor is a single point of failure with one point of view. All-to-all heartbeats remove it but cost N × (N − 1) messages per interval.',
    '**Gossip** spreads membership news with one small message per node per round. The rounds needed grow with log N, so going from 1,000 to 1,000,000 nodes only about doubles them.',
    '**SWIM** asks other members to check before deciding and marks quiet nodes **suspect** first. **Phi accrual** turns silence into a suspicion level that adapts to each network.',
    'Treat "dead" as a hint. Systems that must never have two owners, such as Raft, rely on majorities and terms, not on the detector being right.',
  ],
  explainIt:
    'A cluster has to decide which members are alive, but a crashed node, a slow node and a lost message all look the same: silence. The basic tool is heartbeats with a timeout, and the timeout trades fast detection against false alarms. A central monitor is a single point of failure, and all-to-all heartbeats cost N squared messages. So systems like Cassandra and Consul use gossip: each node shares its membership list with a random peer every round, and news reaches everyone in a number of rounds that grows with log N. SWIM adds indirect probes and a suspect state, and phi accrual adapts the threshold to each network. Even so, detectors can be wrong, so anything that needs a single owner uses consensus with majorities and terms on top.',
  references: [
    {
      title: 'SWIM: Scalable Weakly-consistent Infection-style Process Group Membership Protocol',
      url: 'https://www.cs.cornell.edu/projects/Quicksilver/public_pdfs/SWIM.pdf',
      source: 'DSN 2002 (Das, Gupta and Motivala)',
      note: 'The original SWIM paper: random probing, indirect probes, suspicion and incarnation numbers. Readable and short.',
    },
    {
      title: 'The φ accrual failure detector',
      url: 'https://dspace.jaist.ac.jp/dspace/handle/10119/4784',
      source: 'JAIST Repository (Hayashibara, Défago, Yared and Katayama, 2004)',
      note: 'The paper that introduced suspicion levels on a continuous scale. Advanced.',
    },
    {
      title: 'Dynamo',
      url: 'https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html',
      source: 'Apache Cassandra documentation',
      note: 'How Cassandra gossips every second and decides locally whether peers are up or down.',
    },
    {
      title: 'hashicorp/memberlist',
      url: 'https://github.com/hashicorp/memberlist',
      source: 'HashiCorp on GitHub',
      note: 'A production SWIM implementation in Go, with notes on how it extends the paper.',
    },
    {
      title: 'Phi Accrual Failure Detector',
      url: 'https://doc.akka.io/libraries/akka-core/current/typed/failure-detector.html',
      source: 'Akka documentation',
      note: 'A practical explanation of phi, its formula and how to tune the threshold.',
    },
  ],
});
