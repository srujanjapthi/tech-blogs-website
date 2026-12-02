import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

// ---------- Two-phase commit ----------

const coord: DiagramNode = {
  id: 'coord',
  label: 'Coordinator',
  sublabel: 'in order service',
  kind: 'server',
  x: 150,
  y: 190,
  w: 150,
  info: 'The **coordinator** runs the protocol: it asks every participant to prepare, collects the votes, decides commit or abort, and tells everyone the outcome. Here it runs inside the order service.',
};
const ordersDb: DiagramNode = { id: 'odb', label: 'Orders DB', kind: 'database', x: 640, y: 70, info: 'A **participant**: the order service’s database. It will store the new order row.' };
const paymentsDb: DiagramNode = { id: 'pdb', label: 'Payments DB', kind: 'database', x: 640, y: 190, info: 'A participant: the payment service’s database. It will record the charge.' };
const inventoryDb: DiagramNode = { id: 'idb', label: 'Inventory DB', kind: 'database', x: 640, y: 310, w: 140, info: 'A participant: the inventory service’s database. It will lower the stock count.' };

const tpcEdges: DiagramEdge[] = [
  { id: 'c-o', from: 'coord', to: 'odb' },
  { id: 'c-p', from: 'coord', to: 'pdb' },
  { id: 'c-i', from: 'coord', to: 'idb' },
];
const allTpc = ['c-o', 'c-p', 'c-i'];
const toAll = (label: string, tone: 'request' | 'data' | 'error' | 'event' = 'request') => [
  { path: ['coord', 'odb'], label, tone },
  { path: ['coord', 'pdb'], label, tone },
  { path: ['coord', 'idb'], label, tone },
];

// ---------- Saga: choreography ----------

const orderSvc: DiagramNode = {
  id: 'order',
  label: 'Order service',
  sublabel: 'own database',
  kind: 'service',
  x: 120,
  y: 190,
  w: 150,
  info: 'Creates orders and tracks their status. It has its own database and reacts to events from the other services.',
};
const broker: DiagramNode = {
  id: 'broker',
  label: 'Event broker',
  sublabel: 'e.g. Kafka',
  kind: 'queue',
  x: 400,
  y: 190,
  w: 140,
  info: 'A message broker or event stream (see [Pub/Sub and Event Streaming](lesson:pub-sub-and-event-streaming)). Services publish events here and subscribe to the events they care about.',
};
const inventorySvc: DiagramNode = { id: 'inv', label: 'Inventory svc', sublabel: 'own database', kind: 'service', x: 670, y: 80, w: 150, info: 'Reserves and releases stock in its own database.' };
const paymentSvc: DiagramNode = { id: 'pay', label: 'Payment svc', sublabel: 'own database', kind: 'service', x: 670, y: 300, w: 150, info: 'Charges the customer through a card processor and records the result in its own database.' };

const choreoEdges: DiagramEdge[] = [
  { id: 'o-b', from: 'order', to: 'broker', both: true },
  { id: 'b-i', from: 'broker', to: 'inv', both: true },
  { id: 'b-p', from: 'broker', to: 'pay', both: true },
];

// ---------- Saga: orchestration ----------

const orch: DiagramNode = {
  id: 'orch',
  label: 'Saga orchestrator',
  sublabel: 'in the order service',
  kind: 'service',
  x: 160,
  y: 150,
  w: 180,
  info: 'The **orchestrator** knows the steps of the saga. It sends a command to each service in turn, waits for the reply, and decides what to do next, including which compensations to run.',
};
const sagaLog: DiagramNode = {
  id: 'sagalog',
  label: 'Saga state',
  sublabel: 'orders DB',
  kind: 'database',
  x: 160,
  y: 310,
  info: 'Where the orchestrator records how far each saga has got. If the orchestrator restarts, it reads this and carries on from the last recorded step.',
};
const inventorySvc2: DiagramNode = { ...inventorySvc, x: 640, y: 80 };
const paymentSvc2: DiagramNode = { ...paymentSvc, x: 640, y: 260 };

const orchEdges: DiagramEdge[] = [
  { id: 'or-i', from: 'orch', to: 'inv', both: true },
  { id: 'or-p', from: 'orch', to: 'pay', both: true },
  { id: 'or-s', from: 'orch', to: 'sagalog' },
];

// ---------- Outbox ----------

const svc: DiagramNode = { id: 'svc', label: 'Order service', kind: 'service', x: 100, y: 90, w: 150, info: 'Handles the "place order" request. It never talks to the broker directly; it only writes to its own database.' };
const db: DiagramNode = {
  id: 'db',
  label: 'Orders DB',
  sublabel: 'orders + outbox',
  kind: 'database',
  x: 100,
  y: 290,
  w: 150,
  info: 'Holds the `orders` table and an `outbox` table. Both are written in the same local transaction, so they can never disagree.',
};
const relay: DiagramNode = {
  id: 'relay',
  label: 'Outbox relay',
  sublabel: 'background job',
  kind: 'worker',
  x: 380,
  y: 290,
  w: 150,
  info: 'A small background process that reads new outbox rows, publishes them to the broker, then marks them as sent. It can poll the table or read the database’s change log.',
};
const broker2: DiagramNode = { ...broker, x: 640, y: 290, info: 'The message broker. It receives events from the relay and delivers them to subscribers.' };
const consumer: DiagramNode = {
  id: 'consumer',
  label: 'Inventory svc',
  sublabel: 'idempotent consumer',
  kind: 'service',
  x: 640,
  y: 90,
  w: 170,
  info: 'Consumes `OrderPlaced` events. The relay may publish the same event twice, so it records each event id it has processed and skips repeats.',
};

const outboxEdges: DiagramEdge[] = [
  { id: 'svc-db', from: 'svc', to: 'db' },
  { id: 'db-relay', from: 'db', to: 'relay', both: true },
  { id: 'relay-broker', from: 'relay', to: 'broker', both: true },
  { id: 'broker-consumer', from: 'broker', to: 'consumer' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Neha orders a table lamp for ₹1,499 and pays by card. The app says Order placed, and the money leaves her account. An hour later an email arrives: sorry, the lamp is out of stock. She gets her ₹1,499 back, but only after a few anxious days.\n\nBehind that app, three things had to happen together. The **order service** records the order, the **payment service** charges the card, and the **inventory service** reserves the lamp. In [Monoliths and Microservices](lesson:monoliths-and-microservices) we gave each service its own database, so that’s three separate databases.\n\nInside one database, a [transaction](lesson:transactions-and-acid) makes this easy: either every change commits or none does. Across three databases there’s no single transaction to lean on. So what stops a card being charged for a lamp that will never ship? And what if the inventory service crashes halfway through?',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Planning the family trip',
      text: 'Rohan is planning a family trip to Mysuru: train tickets, a hotel, and a cab from the station. That’s three bookings with three different companies, and the trip only works if all three come through.\n\nHe can go about it two ways. **Plan A:** use an agent who asks all three to *hold* the booking, and confirms only once every one of them says yes. **Plan B:** book each one straight away, and if the hotel falls through, cancel the train and the cab. Not pretend they never happened: actually cancel them, cancellation fee and all.\n\nSoftware has the same two choices, and they have names. Plan A is **two-phase commit**. Plan B is a **saga**.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Distributed transaction', meaning: 'A change that spans several databases or services and should be all-or-nothing.' },
        { term: 'Two-phase commit (2PC)', meaning: 'A protocol where a coordinator first asks every participant to *prepare* (promise it can commit), then tells them all to *commit* or *abort*.' },
        { term: 'Saga', meaning: 'A sequence of local transactions, one per service. If a step fails, earlier steps are undone by **compensating actions**.' },
        { term: 'Compensating action', meaning: 'A new transaction that undoes the business effect of an earlier one: a refund for a charge, a release for a reservation. It doesn’t erase history.' },
        { term: 'Dual write', meaning: 'Writing to two systems, say a database and a message broker, as separate steps. A crash between them leaves them disagreeing.' },
        { term: 'Transactional outbox', meaning: 'A pattern that avoids dual writes: store the outgoing message in the same database transaction as the data, and publish it afterwards.' },
      ],
    },
    { kind: 'heading', text: 'Plan A: two-phase commit' },
    {
      kind: 'text',
      text: 'Two-phase commit tries to make several databases act as one. A **coordinator** plays the agent. In phase 1, it asks every **participant**, here the three databases, to get ready and promise it can commit. In phase 2, if every one of them said yes, it tells them all to commit. Here’s transaction `T42`, where everything goes right.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two-phase commit: everyone votes yes',
        width: 800,
        height: 380,
        nodes: [coord, ordersDb, paymentsDb, inventoryDb],
        edges: tpcEdges,
        steps: [
          {
            title: 'Each participant does its part, without committing',
            caption: 'The coordinator starts transaction `T42`. Each database does its piece of work inside a normal local transaction, but nobody commits yet. The rows they changed stay locked, like a room on hold.',
            activeEdges: allTpc,
            packets: toAll('do work, T42'),
            nodeState: { odb: { badge: 'working' }, pdb: { badge: 'working' }, idb: { badge: 'working' } },
            inspect: [
              { label: 'Inventory DB', content: 'BEGIN;\nUPDATE stock SET qty = qty - 1\nWHERE sku = \'LAMP-7\' AND qty > 0;' },
              { label: 'Payments DB', content: 'BEGIN;\nINSERT INTO charges (order_id, amount)\nVALUES (1001, 1499.00);' },
            ],
          },
          {
            title: 'Phase 1: the coordinator asks everyone to prepare',
            caption: 'The coordinator sends **PREPARE** to every participant. The question is: "If I tell you to commit, can you guarantee you will?"',
            activeEdges: allTpc,
            packets: toAll('PREPARE T42'),
            nodeState: { coord: { tone: 'busy', badge: 'phase 1' } },
          },
          {
            title: 'Participants prepare and promise',
            caption: 'Each participant writes everything it needs to commit to disk, and keeps its locks. From now on it has **given up the right to abort on its own**: it must wait for the coordinator’s decision, however long that takes.',
            focus: ['odb', 'pdb', 'idb'],
            nodeState: {
              coord: { tone: 'busy', badge: 'phase 1' },
              odb: { tone: 'warn', badge: 'prepared', note: 'locks held' },
              pdb: { tone: 'warn', badge: 'prepared', note: 'locks held' },
              idb: { tone: 'warn', badge: 'prepared', note: 'locks held' },
            },
            inspect: [{ label: 'On each participant (PostgreSQL)', content: 'PREPARE TRANSACTION \'T42\';\n-- durable on disk, locks still held,\n-- survives a restart of this database' }],
          },
          {
            title: 'All votes are yes',
            caption: 'All three reply **YES**. Every participant has agreed.',
            activeEdges: allTpc,
            packets: [
              { path: ['odb', 'coord'], label: 'YES', tone: 'response' },
              { path: ['pdb', 'coord'], label: 'YES', tone: 'response' },
              { path: ['idb', 'coord'], label: 'YES', tone: 'response' },
            ],
            nodeState: {
              coord: { tone: 'busy', badge: '3 of 3 yes' },
              odb: { tone: 'warn', badge: 'prepared' },
              pdb: { tone: 'warn', badge: 'prepared' },
              idb: { tone: 'warn', badge: 'prepared' },
            },
          },
          {
            title: 'The coordinator records the decision',
            caption: 'Before telling anyone, the coordinator writes **COMMIT T42** to its own log on disk, much like a database’s write-ahead log. This is the moment the transaction is decided. If the coordinator crashes after this, it reads the log on restart and finishes the job.',
            focus: ['coord'],
            nodeState: {
              coord: { tone: 'ok', badge: 'decided', note: 'COMMIT T42 logged' },
              odb: { tone: 'warn', badge: 'prepared' },
              pdb: { tone: 'warn', badge: 'prepared' },
              idb: { tone: 'warn', badge: 'prepared' },
            },
            inspect: [{ label: 'Coordinator log', content: 'T42  participants: orders, payments, inventory\nT42  votes: YES, YES, YES\nT42  DECISION: COMMIT' }],
          },
          {
            title: 'Phase 2: the coordinator sends COMMIT',
            caption: 'The coordinator tells every participant to commit.',
            activeEdges: allTpc,
            packets: toAll('COMMIT T42', 'data'),
            nodeState: { coord: { tone: 'ok', badge: 'phase 2' } },
            inspect: [{ label: 'On each participant (PostgreSQL)', content: 'COMMIT PREPARED \'T42\';' }],
          },
          {
            title: 'Participants commit and release locks',
            caption: 'Each participant commits, releases its locks, and acknowledges. The order exists, the charge is recorded and the stock is reduced: all or nothing.',
            activeEdges: allTpc,
            packets: [
              { path: ['odb', 'coord'], label: 'done', tone: 'response' },
              { path: ['pdb', 'coord'], label: 'done', tone: 'response' },
              { path: ['idb', 'coord'], label: 'done', tone: 'response' },
            ],
            nodeState: {
              coord: { tone: 'ok', badge: 'T42 complete' },
              odb: { tone: 'ok', badge: 'committed' },
              pdb: { tone: 'ok', badge: 'committed' },
              idb: { tone: 'ok', badge: 'committed' },
            },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'If **any** participant votes no, or doesn’t answer in time, the coordinator aborts the whole thing. It’s the hotel saying "no rooms": the agent releases the train and cab holds, and nobody pays anything.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two-phase commit: one participant votes no',
        width: 800,
        height: 380,
        nodes: [coord, ordersDb, paymentsDb, inventoryDb],
        edges: tpcEdges,
        steps: [
          {
            title: 'PREPARE goes out',
            caption: 'Same start as before: transaction `T43` has done its work, and the coordinator asks everyone to prepare.',
            activeEdges: allTpc,
            packets: toAll('PREPARE T43'),
            nodeState: { coord: { tone: 'busy', badge: 'phase 1' } },
          },
          {
            title: 'Inventory votes no',
            caption: 'Orders and payments prepare and vote yes. Inventory finds the lamp is out of stock (its `UPDATE` changed 0 rows), so it rolls back its own work and votes **NO**.',
            activeEdges: allTpc,
            packets: [
              { path: ['odb', 'coord'], label: 'YES', tone: 'response' },
              { path: ['pdb', 'coord'], label: 'YES', tone: 'response' },
              { path: ['idb', 'coord'], label: 'NO', tone: 'error' },
            ],
            nodeState: {
              coord: { tone: 'busy', badge: '2 yes, 1 no' },
              odb: { tone: 'warn', badge: 'prepared' },
              pdb: { tone: 'warn', badge: 'prepared' },
              idb: { tone: 'error', badge: 'out of stock' },
            },
          },
          {
            title: 'The coordinator decides to abort',
            caption: 'One no is enough. (A participant that never answers counts as a no once the coordinator’s timeout runs out.) The coordinator writes **ABORT T43** to its log before telling anyone.',
            focus: ['coord'],
            nodeState: {
              coord: { tone: 'error', badge: 'ABORT logged' },
              odb: { tone: 'warn', badge: 'prepared' },
              pdb: { tone: 'warn', badge: 'prepared' },
              idb: { tone: 'error', badge: 'out of stock' },
            },
            inspect: [{ label: 'Coordinator log', content: 'T43  participants: orders, payments, inventory\nT43  votes: YES, YES, NO\nT43  DECISION: ABORT' }],
          },
          {
            title: 'ABORT goes to every participant',
            caption: 'The coordinator tells all three. Orders and payments roll back their prepared work. Inventory already rolled back when it voted no, so the message changes nothing there.',
            activeEdges: allTpc,
            packets: toAll('ABORT T43', 'error'),
            nodeState: { coord: { tone: 'error', badge: 'ABORT logged' }, odb: { tone: 'warn', badge: 'prepared' }, pdb: { tone: 'warn', badge: 'prepared' } },
            inspect: [{ label: 'On each prepared participant', content: 'ROLLBACK PREPARED \'T43\';' }],
          },
          {
            title: 'Everyone rolls back',
            caption: 'The participants release their locks and acknowledge. No order, no charge, no stock change: it’s as if `T43` never happened, and nobody pays for a lamp that isn’t there.',
            activeEdges: allTpc,
            packets: [
              { path: ['odb', 'coord'], label: 'done', tone: 'response' },
              { path: ['pdb', 'coord'], label: 'done', tone: 'response' },
              { path: ['idb', 'coord'], label: 'done', tone: 'response' },
            ],
            nodeState: {
              coord: { tone: 'error', badge: 'T43 aborted' },
              odb: { badge: 'rolled back' },
              pdb: { badge: 'rolled back' },
              idb: { badge: 'rolled back' },
            },
          },
        ],
      },
    },
    { kind: 'heading', text: 'The catch: everyone waits for the coordinator' },
    {
      kind: 'text',
      text: 'The promise a participant makes in phase 1 is what makes 2PC correct, and also what makes it fragile. Picture the hotel holding Rohan’s room. It promised the agent not to give the room away and not to cancel on its own. Then the agent’s phone dies. The hotel can’t confirm and can’t release, so it turns other guests away while it waits. Databases get stuck in exactly the same way.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The coordinator crashes after everyone prepared',
        width: 800,
        height: 380,
        nodes: [coord, ordersDb, paymentsDb, inventoryDb],
        edges: tpcEdges,
        steps: [
          {
            title: 'Everyone prepares and votes yes',
            caption: 'Transaction `T44` reaches phase 1. The coordinator sends PREPARE, and all three participants prepare, lock their rows, and send YES.',
            activeEdges: allTpc,
            packets: [
              ...toAll('PREPARE T44'),
              { path: ['odb', 'coord'], label: 'YES', tone: 'response', delay: 1 },
              { path: ['pdb', 'coord'], label: 'YES', tone: 'response', delay: 1 },
              { path: ['idb', 'coord'], label: 'YES', tone: 'response', delay: 1 },
            ],
            nodeState: {
              odb: { tone: 'warn', badge: 'prepared' },
              pdb: { tone: 'warn', badge: 'prepared' },
              idb: { tone: 'warn', badge: 'prepared' },
            },
          },
          {
            title: 'The coordinator crashes',
            caption: 'The coordinator’s machine dies before it sends any decision. Maybe it had already logged COMMIT, maybe not. Nobody else can tell.',
            focus: ['coord'],
            nodeState: {
              coord: { tone: 'error', badge: 'crashed', note: 'decision unknown' },
              odb: { tone: 'warn', badge: 'prepared' },
              pdb: { tone: 'warn', badge: 'prepared' },
              idb: { tone: 'warn', badge: 'prepared' },
            },
          },
          {
            title: 'Participants are stuck',
            caption: 'Each participant voted yes, so it can’t abort on its own: the coordinator might have decided COMMIT. It can’t commit either: the decision might have been ABORT. It must **wait**, still holding its locks.',
            focus: ['odb', 'pdb', 'idb'],
            nodeState: {
              coord: { tone: 'error', badge: 'crashed' },
              odb: { tone: 'warn', badge: 'in doubt', note: 'cannot commit or abort' },
              pdb: { tone: 'warn', badge: 'in doubt', note: 'cannot commit or abort' },
              idb: { tone: 'warn', badge: 'in doubt', note: 'cannot commit or abort' },
            },
            inspect: [{ label: 'Inventory DB (PostgreSQL)', content: 'SELECT gid, prepared FROM pg_prepared_xacts;\n\n gid | prepared\n-----+------------------------\n T44 | 2026-03-14 10:02:11+00' }],
          },
          {
            title: 'Other work piles up behind the locks',
            caption: 'Every other order for `LAMP-7` needs the same locked row, so it waits too. The blocking spreads until the coordinator recovers and resends its decision, or an operator steps in by hand.',
            focus: ['idb'],
            nodeState: {
              coord: { tone: 'error', badge: 'crashed' },
              odb: { tone: 'warn', badge: 'in doubt' },
              pdb: { tone: 'warn', badge: 'in doubt' },
              idb: { tone: 'error', badge: '37 waiting', note: 'row LAMP-7 locked' },
            },
          },
          {
            title: 'The coordinator restarts and reads its log',
            caption: 'The coordinator comes back and reads its log. Had it found no decision for `T44`, it would abort. Here it finds **COMMIT T44**: it had decided just before it crashed.',
            focus: ['coord'],
            nodeState: {
              coord: { tone: 'ok', badge: 'recovered', note: 'log says COMMIT T44' },
              odb: { tone: 'warn', badge: 'in doubt' },
              pdb: { tone: 'warn', badge: 'in doubt' },
              idb: { tone: 'error', badge: '37 waiting' },
            },
            inspect: [{ label: 'Coordinator log', content: 'T44  participants: orders, payments, inventory\nT44  votes: YES, YES, YES\nT44  DECISION: COMMIT' }],
          },
          {
            title: 'COMMIT goes out and the locks are released',
            caption: 'The coordinator resends COMMIT. Each participant commits, releases its locks and acknowledges, and the 37 waiting orders can finally go through. They all waited on one machine.',
            activeEdges: allTpc,
            packets: [
              ...toAll('COMMIT T44', 'data'),
              { path: ['odb', 'coord'], label: 'done', tone: 'response', delay: 1 },
              { path: ['pdb', 'coord'], label: 'done', tone: 'response', delay: 1 },
              { path: ['idb', 'coord'], label: 'done', tone: 'response', delay: 1 },
            ],
            nodeState: {
              coord: { tone: 'ok', badge: 'T44 complete' },
              odb: { tone: 'ok', badge: 'committed' },
              pdb: { tone: 'ok', badge: 'committed' },
              idb: { tone: 'ok', badge: 'committed', note: 'lock released' },
            },
            inspect: [{ label: 'On each participant (PostgreSQL)', content: 'COMMIT PREPARED \'T44\';' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'Participants can sometimes learn the outcome by asking each other: if any of them was told the decision, or never voted yes, the rest can follow. But when all of them voted yes and none heard the decision, only the coordinator knows. Systems such as Google Spanner avoid a single point of failure by making the coordinator and each participant a replicated [consensus](lesson:consensus-and-leader-election) group, so one crashed machine doesn’t block anyone.',
    },
    {
      kind: 'list',
      items: [
        '**Blocking.** A coordinator failure after prepare can leave participants holding locks indefinitely.',
        '**Latency.** Two rounds of messages plus forced disk writes on every participant, with locks held the whole time.',
        '**Availability.** Every participant must be up to commit. With three services at 99.9% each, all three are up at once only about 99.7% of the time, lower than any one of them.',
        '**Support.** Many relational databases and some brokers support 2PC, often through **XA**, a standard interface for it. But most microservice APIs, NoSQL stores and outside services, like a card processor, can’t take part at all.',
      ],
    },
    {
      kind: 'text',
      text: '**Two-phase commit buys all-or-nothing by making everyone wait on one coordinator.**',
    },
    {
      kind: 'think',
      question: 'Two-phase commit has "commit" in the name. How is it related to the consensus algorithms from the previous lesson?',
      answer:
        'Both get several nodes to agree, but with a different rule. 2PC needs **every** participant to say yes, because each one owns different data and any of them can veto. Raft needs only a **majority**, because every node holds a copy of the same data. That’s why Raft keeps going when a minority fails, while plain 2PC stops if any participant or the coordinator is unavailable.',
    },
    { kind: 'heading', text: 'Plan B: sagas' },
    {
      kind: 'text',
      text: 'Most microservice systems skip 2PC and use a **saga** instead. The idea comes from a 1987 database paper. Each step is an ordinary local transaction in one service, committed straight away. If a later step fails, the saga runs **compensating actions** for the steps that already committed, in reverse order.\n\nFor an order like Neha’s, the steps are: (1) create the order as `PENDING`, (2) reserve the item, (3) charge the card, (4) mark the order `CONFIRMED`. If the charge fails, compensate step 2 (release the item) and then step 1 (cancel the order).',
    },
    {
      kind: 'table',
      caption: 'Rohan’s trip and an order saga, side by side.',
      columns: ['Rohan’s trip', 'An order saga'],
      rows: [
        ['Three bookings that only make sense together', 'One business operation: placing an order'],
        ['Train, cab and hotel, each booked with its own company', 'Local transactions, each committed in its own service’s database'],
        ['The hotel falls through', 'A later step fails: the card is declined'],
        ['Cancelling the cab, then the train', 'Compensating actions, run in reverse order'],
        ['A cancellation fee, with the booking and the refund both on the statement', 'A compensation is a new action; history isn’t erased'],
        ['Rohan ringing each company in turn, ticking off a checklist', 'Orchestration: one component directs every step'],
        ['The family group: "train booked", so a cousin books the cab', 'Choreography: each service reacts to the last event'],
      ],
    },
    {
      kind: 'text',
      text: '**Compensation is a business operation, not an undo button.**',
    },
    { kind: 'heading', text: 'Choreography: services react to events' },
    {
      kind: 'text',
      text: 'In a **choreographed** saga nobody is in charge, just like the family group where each message prompts the next booking. Each service listens for events, does its local transaction, and publishes a new event. Here order 1001’s card is declined, so the earlier steps compensate.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Choreographed saga with a failed payment',
        width: 800,
        height: 380,
        nodes: [orderSvc, broker, inventorySvc, paymentSvc],
        edges: choreoEdges,
        steps: [
          {
            title: 'The order is created as PENDING',
            caption: 'The order service saves order #1001 with status `PENDING` in a local transaction, then publishes `OrderPlaced`.',
            focus: ['order', 'broker'],
            activeEdges: ['o-b'],
            nodeState: { order: { badge: 'PENDING' } },
            packets: [{ path: ['order', 'broker'], label: 'OrderPlaced', tone: 'event' }],
            inspect: [{ label: 'Event', content: '{\n  "type": "OrderPlaced",\n  "eventId": "evt-501",\n  "orderId": 1001,\n  "sku": "LAMP-7",\n  "qty": 1,\n  "amount": 1499.00\n}' }],
          },
          {
            title: 'Inventory hears about it',
            caption: 'The broker delivers `OrderPlaced` to the inventory service, which subscribes to it.',
            focus: ['broker', 'inv'],
            activeEdges: ['b-i'],
            nodeState: { order: { badge: 'PENDING' } },
            packets: [{ path: ['broker', 'inv'], label: 'OrderPlaced', tone: 'event' }],
          },
          {
            title: 'Inventory reserves the item',
            caption: 'The inventory service reserves one lamp for order 1001 in its own database, commits, and publishes `InventoryReserved`.',
            focus: ['inv', 'broker'],
            activeEdges: ['b-i'],
            nodeState: { order: { badge: 'PENDING' }, inv: { tone: 'ok', badge: 'reserved 1' } },
            packets: [{ path: ['inv', 'broker'], label: 'InventoryReserved', tone: 'event' }],
            inspect: [{ label: 'Inventory DB (local transaction)', content: 'BEGIN;\nUPDATE stock SET qty = qty - 1\n  WHERE sku = \'LAMP-7\' AND qty > 0;\nINSERT INTO reservations (order_id, sku, qty)\n  VALUES (1001, \'LAMP-7\', 1);\nCOMMIT;' }],
          },
          {
            title: 'Payment hears about the reservation',
            caption: 'The payment service subscribes to `InventoryReserved` and receives it.',
            focus: ['broker', 'pay'],
            activeEdges: ['b-p'],
            nodeState: { order: { badge: 'PENDING' }, inv: { tone: 'ok', badge: 'reserved 1' } },
            packets: [{ path: ['broker', 'pay'], label: 'InventoryReserved', tone: 'event' }],
          },
          {
            title: 'The charge is declined',
            caption: 'The card processor declines the card. The payment service records the failure and publishes `PaymentFailed`. (Had the charge gone through, it would publish `PaymentSucceeded`, and the order service would mark the order `CONFIRMED`.)',
            focus: ['pay', 'broker'],
            activeEdges: ['b-p'],
            nodeState: { order: { badge: 'PENDING' }, inv: { tone: 'ok', badge: 'reserved 1' }, pay: { tone: 'error', badge: 'declined' } },
            packets: [{ path: ['pay', 'broker'], label: 'PaymentFailed', tone: 'error' }],
            inspect: [{ label: 'Event', content: '{\n  "type": "PaymentFailed",\n  "eventId": "evt-503",\n  "orderId": 1001,\n  "reason": "card_declined"\n}' }],
          },
          {
            title: 'The failure reaches everyone who cares',
            caption: 'Both the inventory service and the order service subscribe to `PaymentFailed`, so the broker delivers it to both.',
            focus: ['broker', 'inv', 'order'],
            activeEdges: ['b-i', 'o-b'],
            nodeState: { order: { badge: 'PENDING' }, inv: { tone: 'ok', badge: 'reserved 1' }, pay: { tone: 'error', badge: 'declined' } },
            packets: [
              { path: ['broker', 'inv'], label: 'PaymentFailed', tone: 'error' },
              { path: ['broker', 'order'], label: 'PaymentFailed', tone: 'error' },
            ],
          },
          {
            title: 'Compensations run',
            caption: 'Inventory releases the reservation, a new local transaction that adds the lamp back. The order service sets order 1001 to `CANCELLED`. Each service has put its own data right; nothing was rolled back.',
            focus: ['order', 'inv'],
            nodeState: { order: { tone: 'warn', badge: 'CANCELLED' }, inv: { tone: 'warn', badge: 'released' }, pay: { tone: 'error', badge: 'declined' } },
            inspect: [{ label: 'Inventory DB (compensation)', content: 'BEGIN;\nUPDATE stock SET qty = qty + 1\n  WHERE sku = \'LAMP-7\';\nUPDATE reservations SET status = \'released\'\n  WHERE order_id = 1001;\nCOMMIT;' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Orchestration: one service directs the steps' },
    {
      kind: 'text',
      text: 'In an **orchestrated** saga, one component, the **orchestrator**, holds the whole checklist, the way Rohan rings each company in turn. It sends a command to each service, waits for the reply, and records progress so it can carry on after a crash. In real systems the commands and replies usually travel over a message queue; the picture shows them as direct arrows.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Orchestrated saga with a failed payment',
        width: 800,
        height: 380,
        nodes: [orch, sagaLog, inventorySvc2, paymentSvc2],
        edges: orchEdges,
        steps: [
          {
            title: 'The orchestrator starts the saga',
            caption: 'An order arrives. In one local transaction, the orchestrator creates order #1002 as `PENDING` and records the saga’s first state.',
            focus: ['orch', 'sagalog'],
            activeEdges: ['or-s'],
            packets: [{ path: ['orch', 'sagalog'], label: 'save state', tone: 'data' }],
            inspect: [{ label: 'Saga state', content: 'saga: place-order   order: 1002\nstep: STARTED\ncompleted: []' }],
          },
          {
            title: 'Command: reserve the item',
            caption: 'The orchestrator sends a `ReserveInventory` command to the inventory service.',
            focus: ['orch', 'inv'],
            activeEdges: ['or-i'],
            packets: [{ path: ['orch', 'inv'], label: 'ReserveInventory' }],
          },
          {
            title: 'Reply: reserved',
            caption: 'Inventory reserves the lamp locally and replies. The orchestrator records that this step is done, so it knows it may need to compensate it later.',
            focus: ['orch', 'inv', 'sagalog'],
            activeEdges: ['or-i', 'or-s'],
            nodeState: { inv: { tone: 'ok', badge: 'reserved 1' } },
            packets: [
              { path: ['inv', 'orch'], label: 'Reserved', tone: 'response' },
              { path: ['orch', 'sagalog'], label: 'save state', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Saga state', content: 'saga: place-order   order: 1002\nstep: INVENTORY_RESERVED\ncompleted: [reserve-inventory]' }],
          },
          {
            title: 'Command: charge the card',
            caption: 'Next on the checklist: the orchestrator sends `ChargePayment`.',
            focus: ['orch', 'pay'],
            activeEdges: ['or-p'],
            nodeState: { inv: { tone: 'ok', badge: 'reserved 1' } },
            packets: [{ path: ['orch', 'pay'], label: 'ChargePayment' }],
          },
          {
            title: 'Reply: declined',
            caption: 'The card is declined. The orchestrator now knows the saga can’t finish, so it switches to compensating, and records that decision first. (Had the charge gone through, it would mark the order `CONFIRMED` and close the saga.)',
            focus: ['orch', 'pay', 'sagalog'],
            activeEdges: ['or-p', 'or-s'],
            nodeState: { inv: { tone: 'ok', badge: 'reserved 1' }, pay: { tone: 'error', badge: 'declined' }, orch: { tone: 'warn', badge: 'compensating' } },
            packets: [
              { path: ['pay', 'orch'], label: 'Declined', tone: 'error' },
              { path: ['orch', 'sagalog'], label: 'save state', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Saga state', content: 'saga: place-order   order: 1002\nstep: COMPENSATING\ncompleted: [reserve-inventory]\nto undo:   [reserve-inventory]' }],
          },
          {
            title: 'Command: release the item',
            caption: 'The orchestrator walks back through the completed steps in reverse order. Only one needs undoing, so it sends `ReleaseInventory`.',
            focus: ['orch', 'inv'],
            activeEdges: ['or-i'],
            nodeState: { pay: { tone: 'error', badge: 'declined' }, orch: { tone: 'warn', badge: 'compensating' }, inv: { tone: 'ok', badge: 'reserved 1' } },
            packets: [{ path: ['orch', 'inv'], label: 'ReleaseInventory', tone: 'error' }],
          },
          {
            title: 'The saga ends canceled',
            caption: 'Inventory confirms the release. The orchestrator marks order 1002 `CANCELLED` and closes the saga. The whole story sits in one place, which makes it easy to follow and debug.',
            focus: ['orch', 'inv', 'sagalog'],
            activeEdges: ['or-i', 'or-s'],
            nodeState: { pay: { tone: 'error', badge: 'declined' }, orch: { tone: 'warn', badge: 'CANCELLED' }, inv: { tone: 'warn', badge: 'released' } },
            packets: [
              { path: ['inv', 'orch'], label: 'Released', tone: 'response' },
              { path: ['orch', 'sagalog'], label: 'save state', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Saga state', content: 'saga: place-order   order: 1002\nstep: CANCELLED   (all compensations done)\norder status: CANCELLED' }],
          },
        ],
      },
    },
    {
      kind: 'table',
      columns: ['', 'Choreography', 'Orchestration'],
      rows: [
        ['Who decides the next step', 'Each service, by reacting to events', 'The orchestrator'],
        ['Coupling', 'Services only know about events', 'The orchestrator knows every participant'],
        ['Seeing the whole flow', 'Spread across services; harder to trace', 'In one place, with recorded state'],
        ['Good for', 'Short sagas with 2–4 steps', 'Longer flows with branches and many compensations'],
        ['Risk', 'Chains of events that loop back, and nobody fully understands', 'The orchestrator grows into a "god service"'],
      ],
    },
    {
      kind: 'text',
      text: '**Choreography is easy to start and hard to follow. Orchestration is easy to follow, and puts one service in charge.**',
    },
    { kind: 'heading', text: 'What sagas give up: isolation' },
    {
      kind: 'text',
      text: 'Each saga step commits straight away, so other requests can see the **in-between states**. While order 1001 was waiting for payment, another shopper might have seen the lamp as out of stock, and then seen it come back. A saga is atomic in the end (everything completes or everything is compensated), but it has no isolation, the "I" in ACID.\n\nTeams handle this with business rules rather than locks. They show a visible `PENDING` status that other features respect. They order the steps so the ones most likely to fail come first. And they put irreversible actions, like sending an email or shipping a parcel, last, after nothing else can fail. Rohan doesn’t tell the relatives he’s coming until the hotel confirms.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Compensations must be safe to retry',
      text: 'A compensation can be delivered twice or fail halfway, just like any message. Make it [idempotent](lesson:delivery-guarantees-and-idempotency) ("release reservation for order 1001" does nothing the second time) and keep retrying until it succeeds. A compensation that can permanently fail leaves the system inconsistent, so design every step so it can be undone.',
    },
    { kind: 'heading', text: 'The dual-write problem and the outbox' },
    {
      kind: 'text',
      text: 'Both kinds of saga depend on a service doing two things together: changing its database **and** publishing a message. Doing them as two separate calls is a **dual write**, and it breaks under crashes. Save the order and crash before publishing: the order exists, but no other service ever hears about it. Publish first and then fail to save: other services act on an order that doesn’t exist.\n\nThe **transactional outbox** fixes this by turning two writes into one. The service writes the event into an `outbox` table in the same local transaction as the business data. A separate relay publishes it afterwards.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The transactional outbox',
        width: 800,
        height: 380,
        nodes: [svc, db, relay, broker2, consumer],
        edges: outboxEdges,
        steps: [
          {
            title: 'One local transaction, two rows',
            caption: 'The order service inserts the order **and** an outbox row describing the event, then commits once. Either both rows exist or neither does. No message has gone out yet.',
            focus: ['svc', 'db'],
            activeEdges: ['svc-db'],
            packets: [{ path: ['svc', 'db'], label: 'INSERT x2, COMMIT', tone: 'data' }],
            nodeState: { db: { tone: 'ok', badge: 'outbox: 1 new' } },
            inspect: [{ label: 'SQL (one transaction)', content: 'BEGIN;\nINSERT INTO orders (id, status, total)\n  VALUES (1001, \'PENDING\', 1499.00);\nINSERT INTO outbox (id, type, payload)\n  VALUES (\'evt-501\', \'OrderPlaced\',\n          \'{"orderId":1001,"sku":"LAMP-7"}\');\nCOMMIT;' }],
          },
          {
            title: 'The relay finds the new event',
            caption: 'The relay asks for outbox rows that haven’t been published yet, and gets `evt-501` back. (Instead of polling, some relays read the database’s own change log, which is called change data capture.)',
            focus: ['db', 'relay'],
            activeEdges: ['db-relay'],
            packets: [
              { path: ['relay', 'db'], label: 'SELECT new rows', tone: 'request' },
              { path: ['db', 'relay'], label: 'evt-501', tone: 'data', delay: 1 },
            ],
            nodeState: { db: { badge: 'outbox: 1 new' } },
            inspect: [{ label: 'Relay query', content: 'SELECT id, type, payload FROM outbox\nWHERE published_at IS NULL\nORDER BY created_at\nLIMIT 100;' }],
          },
          {
            title: 'The relay publishes to the broker',
            caption: 'The relay sends `OrderPlaced` to the broker and waits for the broker to confirm it has stored the message.',
            focus: ['relay', 'broker'],
            activeEdges: ['relay-broker'],
            packets: [{ path: ['relay', 'broker'], label: 'OrderPlaced', tone: 'event' }],
            nodeState: { db: { badge: 'outbox: 1 new' } },
          },
          {
            title: 'The broker confirms, and the relay crashes',
            caption: 'The broker stores the message and acknowledges. The relay’s next job is to mark the row as published, but its machine restarts first. The row still says "not published".',
            focus: ['relay', 'broker', 'db'],
            activeEdges: ['relay-broker'],
            packets: [{ path: ['broker', 'relay'], label: 'ack', tone: 'response' }],
            nodeState: { relay: { tone: 'error', badge: 'crashed', note: 'row not marked' }, db: { tone: 'warn', badge: 'outbox: 1 new' } },
          },
          {
            title: 'The consumer processes the event once',
            caption: 'Meanwhile the broker delivers the stored event. In one local transaction, the inventory service records the event id as processed and reserves the stock.',
            focus: ['broker', 'consumer'],
            activeEdges: ['broker-consumer'],
            packets: [{ path: ['broker', 'consumer'], label: 'OrderPlaced', tone: 'event' }],
            nodeState: { relay: { tone: 'error', badge: 'crashed' }, db: { tone: 'warn', badge: 'outbox: 1 new' }, consumer: { tone: 'ok', badge: 'reserved 1' } },
            inspect: [{ label: 'Consumer (one transaction)', content: 'BEGIN;\nINSERT INTO processed_events (event_id)\n  VALUES (\'evt-501\');   -- primary key\nUPDATE stock SET qty = qty - 1\n  WHERE sku = \'LAMP-7\';\nCOMMIT;' }],
          },
          {
            title: 'The relay restarts and finds evt-501 again',
            caption: 'The relay comes back and runs the same query. Nobody marked the row, so `evt-501` looks new.',
            focus: ['db', 'relay'],
            activeEdges: ['db-relay'],
            packets: [
              { path: ['relay', 'db'], label: 'SELECT new rows', tone: 'request' },
              { path: ['db', 'relay'], label: 'evt-501', tone: 'data', delay: 1 },
            ],
            nodeState: { relay: { tone: 'warn', badge: 'restarted' }, db: { tone: 'warn', badge: 'outbox: 1 new' }, consumer: { tone: 'ok', badge: 'reserved 1' } },
          },
          {
            title: 'The same event is published twice',
            caption: 'The relay publishes `evt-501` a second time. Now the broker holds two copies of the same event. The outbox never loses an event, but it can repeat one.',
            focus: ['relay', 'broker'],
            activeEdges: ['relay-broker'],
            packets: [{ path: ['relay', 'broker'], label: 'OrderPlaced', tone: 'event' }],
            nodeState: { db: { tone: 'warn', badge: 'outbox: 1 new' }, broker: { tone: 'warn', badge: '2 copies' }, consumer: { tone: 'ok', badge: 'reserved 1' } },
          },
          {
            title: 'Confirmed, so the row is marked sent',
            caption: 'This time the broker’s acknowledgement arrives and the relay marks the row as published. A crash in that gap is why delivery is **at least once**, not exactly once.',
            focus: ['relay', 'db', 'broker'],
            activeEdges: ['relay-broker', 'db-relay'],
            packets: [
              { path: ['broker', 'relay'], label: 'ack', tone: 'response' },
              { path: ['relay', 'db'], label: 'mark published', tone: 'data', delay: 1 },
            ],
            nodeState: { db: { tone: 'ok', badge: 'outbox: 0 new' }, consumer: { tone: 'ok', badge: 'reserved 1' } },
            inspect: [{ label: 'Relay update', content: 'UPDATE outbox SET published_at = now()\nWHERE id = \'evt-501\';' }],
          },
          {
            title: 'A duplicate arrives and is ignored',
            caption: 'The second copy of `evt-501` reaches the inventory service. The insert into `processed_events` fails on the primary key, so the consumer knows it already handled this event and skips it. The stock goes down once.',
            focus: ['broker', 'consumer'],
            activeEdges: ['broker-consumer'],
            packets: [{ path: ['broker', 'consumer'], label: 'OrderPlaced (dup)', tone: 'event' }],
            nodeState: { consumer: { tone: 'ok', badge: 'dup skipped' } },
            inspect: [{ label: 'Consumer', content: 'INSERT INTO processed_events (event_id)\n  VALUES (\'evt-501\');\nERROR: duplicate key value violates unique\n       constraint "processed_events_pkey"\n-- roll back, acknowledge, move on' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Don’t write to two places. Write once, and let a relay carry the news.**',
    },
    {
      kind: 'think',
      question: 'Why not keep it simple: publish the event first, and only save the order if publishing succeeds?',
      answer:
        'Because saving can still fail after publishing: a constraint violation, a full disk, a crash. Then other services reserve stock and charge cards for an order that doesn’t exist. Any order of two separate writes leaves a crash window between them. The outbox removes the window by making the event part of the same database commit as the data, and handles the remaining risk, duplicates, with idempotent consumers.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Orchestrators you can use',
      text: 'Teams rarely build an orchestrator from scratch. They use a **workflow engine**: a service that runs multi-step processes, saves each finished step and resumes after a crash. Uber built one called **Cadence**, and **Temporal** began as a fork of it by some of its original authors. AWS’s guide to sagas uses the same order, inventory and payment example, built with **AWS Step Functions**.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'An outbox relay off the shelf',
      text: '**Debezium** is an open-source change data capture tool. It can act as the outbox relay: it picks up new rows in the outbox table and publishes them as events. Sagas and outboxes are common in payment, travel and e-commerce systems.',
    },
  ],
  takeaways: [
    'When each service owns its own database, no single ACID transaction can cover a business operation that spans services.',
    '**Two-phase commit** (prepare, then commit or abort) is atomic, but participants block holding locks if the coordinator fails after prepare, and every participant must be available.',
    'A **saga** is a sequence of local transactions with **compensating actions** that undo completed steps when a later one fails. Compensation is a business action, not an undo button.',
    '**Choreography** uses events and no central controller; **orchestration** uses one component that sends commands and records progress.',
    'Sagas give up isolation: other requests can see in-between states, so use explicit statuses like `PENDING` and put irreversible steps last.',
    'The **transactional outbox** writes data and event in one local transaction; a relay publishes it at least once, so consumers must be idempotent.',
  ],
  explainIt:
    'When an order touches the order, payment and inventory services, each with its own database, I can’t use one transaction. Two-phase commit can make it atomic, but a coordinator failure after prepare leaves participants blocked holding locks, and it needs every participant up. So I’d normally use a saga: a chain of local transactions where a failure triggers compensations, like releasing stock and cancelling the order. I can coordinate it with events (choreography) or with an orchestrator that records progress. To publish events reliably I use a transactional outbox, writing the event in the same transaction as the data, and I make every consumer idempotent because the relay delivers at least once.',
  references: [
    {
      title: 'Pattern: Saga',
      url: 'https://microservices.io/patterns/data/saga.html',
      source: 'microservices.io (Chris Richardson)',
      note: 'A widely cited description of choreographed and orchestrated sagas in a microservice architecture.',
    },
    {
      title: 'Saga orchestration pattern',
      url: 'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga-orchestration.html',
      source: 'AWS Prescriptive Guidance',
      note: 'An order, inventory and payment saga built with Step Functions, including the compensation steps and sample code.',
    },
    {
      title: 'Temporal Workflow Execution overview',
      url: 'https://docs.temporal.io/workflow-execution',
      source: 'Temporal documentation',
      note: 'How a workflow engine records event history and replays it to resume after a crash.',
    },
    {
      title: 'Outbox Event Router',
      url: 'https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html',
      source: 'Debezium documentation',
      note: 'Configuring change data capture as the relay for a transactional outbox table.',
    },
  ],
});
