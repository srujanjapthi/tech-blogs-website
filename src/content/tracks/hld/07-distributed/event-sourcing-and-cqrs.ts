import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const eventStoreInfo =
  'The **event store**: an append-only list of events, grouped into one **stream** per entity (here, `account-42`). Events are never updated or deleted.';

// ---------- Replay diagram ----------

const store: DiagramNode = { id: 'store', label: 'Event store', sublabel: 'append-only', kind: 'database', x: 130, y: 170, info: eventStoreInfo };
const aggregate: DiagramNode = {
  id: 'agg',
  label: 'Account 42',
  sublabel: 'in memory',
  kind: 'service',
  x: 560,
  y: 170,
  w: 150,
  info: 'The current state of one account, rebuilt in memory by applying its events in order. Nothing about it is stored except the events.',
};

// ---------- Command diagram ----------

const client: DiagramNode = { id: 'client', label: 'Banking app', kind: 'mobile', x: 110, y: 170, w: 140, info: 'The customer’s app. It sends **commands** (requests to change something) and **queries** (requests to read something).' };
const handler: DiagramNode = {
  id: 'handler',
  label: 'Account service',
  sublabel: 'write model',
  kind: 'service',
  x: 400,
  y: 170,
  w: 160,
  info: 'The **write model**. It handles commands: loads the account’s events, checks the business rules, and appends new events if the command is allowed.',
};
const store2: DiagramNode = { ...store, x: 690, y: 170 };

// ---------- Projection + query diagram ----------

const store3: DiagramNode = { ...store, x: 120, y: 80 };
const projector: DiagramNode = {
  id: 'proj',
  label: 'Projector',
  sublabel: 'updates views',
  kind: 'worker',
  x: 410,
  y: 80,
  w: 150,
  info: 'A **projection**: a process that reads new events in order and updates a read model. It remembers the last event it processed (its checkpoint), so it can resume after a restart.',
};
const readDb: DiagramNode = {
  id: 'readdb',
  label: 'Read model',
  sublabel: 'balances table',
  kind: 'database',
  x: 680,
  y: 190,
  w: 150,
  info: 'A **read model**: data shaped exactly for one screen or query. It can be thrown away and rebuilt from the events at any time.',
};
const queryApi: DiagramNode = { id: 'api', label: 'Query API', sublabel: 'read side', kind: 'server', x: 410, y: 300, w: 140, info: 'Serves reads straight from the read model. No replaying, no business rules: just a simple lookup.' };
const client3: DiagramNode = { ...client, x: 120, y: 300 };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Most applications store **current state**. An `accounts` table has a row for account 42 with `balance = 80`, and every deposit or withdrawal overwrites that number. That works until someone asks *how* it got to 80. Was there a refund? Did a bug double-count a deposit last Tuesday? The old values are gone.\n\n**Event sourcing** stores something different: the full sequence of **events**, facts about what happened, like `MoneyDeposited` or `MoneyWithdrawn`. The current balance is not stored at all. It is calculated by replaying the events from the beginning.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'A bank statement or an accountant’s ledger works this way. Entries are only ever added. A mistake is not erased; it is fixed with a new correcting entry. Your balance is simply the result of adding up every line.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Event', meaning: 'An immutable record of something that happened, named in the past tense: `MoneyDeposited { amount: 100 }`.' },
        { term: 'Event store', meaning: 'An append-only database of events, grouped into **streams** (one per entity, such as `account-42`), each event with an increasing version number.' },
        { term: 'Command', meaning: 'A request to change something, like `Withdraw 50`. Unlike an event, a command can be rejected.' },
        { term: 'Replay', meaning: 'Rebuilding state by applying a stream’s events in order, starting from nothing.' },
        { term: 'CQRS', meaning: 'Command Query Responsibility Segregation: using one model to handle writes and separate models, shaped for reading, to answer queries.' },
        { term: 'Projection (read model)', meaning: 'A view built from events for a specific kind of query, such as "current balance of each account" or "monthly statement".' },
      ],
    },
    { kind: 'heading', text: 'Rebuilding state from events' },
    {
      kind: 'text',
      text: 'Account 42 has four events in its stream. To find its balance, the service starts with an empty account and applies each event in order.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Replaying account 42',
        width: 800,
        height: 340,
        nodes: [store, aggregate],
        edges: [{ id: 's-a', from: 'store', to: 'agg' }],
        steps: [
          {
            title: 'Load the stream',
            caption: 'The service asks the event store for every event in stream `account-42`, in version order. The account starts empty in memory.',
            focus: ['store', 'agg'],
            nodeState: { store: { badge: '4 events' }, agg: { badge: 'empty' } },
            inspect: [{ label: 'Stream account-42', content: 'v1  AccountOpened   { owner: "Asha" }\nv2  MoneyDeposited  { amount: 100 }\nv3  MoneyWithdrawn  { amount: 30 }\nv4  MoneyDeposited  { amount: 10 }' }],
          },
          {
            title: 'Apply v1: AccountOpened',
            caption: 'The first event creates the account with a balance of 0.',
            activeEdges: ['s-a'],
            packets: [{ path: ['store', 'agg'], label: 'v1 AccountOpened', tone: 'data' }],
            nodeState: { agg: { tone: 'ok', badge: 'balance 0', note: 'version 1' } },
            inspect: [{ label: 'State after v1', content: '{ "id": 42, "owner": "Asha", "balance": 0 }' }],
          },
          {
            title: 'Apply v2: MoneyDeposited 100',
            caption: 'A deposit of 100 raises the balance to 100.',
            activeEdges: ['s-a'],
            packets: [{ path: ['store', 'agg'], label: 'v2 Deposited 100', tone: 'data' }],
            nodeState: { agg: { tone: 'ok', badge: 'balance 100', note: 'version 2' } },
            inspect: [{ label: 'State after v2', content: '{ "id": 42, "owner": "Asha", "balance": 100 }' }],
          },
          {
            title: 'Apply v3: MoneyWithdrawn 30',
            caption: 'A withdrawal of 30 brings it down to 70.',
            activeEdges: ['s-a'],
            packets: [{ path: ['store', 'agg'], label: 'v3 Withdrawn 30', tone: 'data' }],
            nodeState: { agg: { tone: 'ok', badge: 'balance 70', note: 'version 3' } },
            inspect: [{ label: 'State after v3', content: '{ "id": 42, "owner": "Asha", "balance": 70 }' }],
          },
          {
            title: 'Apply v4: MoneyDeposited 10',
            caption: 'A deposit of 10 gives the current balance: **80**. The number 80 was never stored anywhere; it is derived from the history.',
            activeEdges: ['s-a'],
            packets: [{ path: ['store', 'agg'], label: 'v4 Deposited 10', tone: 'data' }],
            nodeState: { agg: { tone: 'ok', badge: 'balance 80', note: 'version 4 · up to date' } },
            inspect: [
              { label: 'State after v4', content: '{ "id": 42, "owner": "Asha", "balance": 80 }' },
              { label: 'The replay logic', content: 'function apply(state, event) {\n  switch (event.type) {\n    case "AccountOpened":  return { balance: 0 };\n    case "MoneyDeposited":\n      return { balance: state.balance + event.amount };\n    case "MoneyWithdrawn":\n      return { balance: state.balance - event.amount };\n  }\n}' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Keeping the history gives you things a current-state table cannot:',
    },
    {
      kind: 'list',
      items: [
        '**A complete audit trail.** Every change is recorded with what happened and when, which is why the pattern is popular in finance, accounting and compliance-heavy domains.',
        '**Time travel.** Replay only the events up to last Friday and you see the account exactly as it was then.',
        '**Debugging.** Copy a stream into a test environment and replay it to reproduce a bug step by step.',
        '**New views of old data.** Need a report nobody thought of a year ago? Build a new projection and replay all past events into it.',
      ],
    },
    { kind: 'heading', text: 'Handling a command' },
    {
      kind: 'text',
      text: 'Writes arrive as **commands**. The service loads the current state, decides whether the command is allowed, and if so records the outcome as a new event. Here Asha withdraws 50.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A command produces an event',
        width: 800,
        height: 340,
        nodes: [client, handler, store2],
        edges: [
          { id: 'c-h', from: 'client', to: 'handler' },
          { id: 'h-s', from: 'handler', to: 'store' },
        ],
        steps: [
          {
            title: 'The app sends a command',
            caption: 'The command says what the user *wants*. It is not a fact yet: it may still be refused.',
            focus: ['client', 'handler'],
            activeEdges: ['c-h'],
            nodeState: { client: { note: 'waiting…' } },
            packets: [{ path: ['client', 'handler'], label: 'Withdraw 50' }],
            inspect: [{ label: 'Command', content: 'POST /accounts/42/withdrawals\n\n{ "amount": 50, "requestId": "r-7781" }' }],
          },
          {
            title: 'Load the account’s events',
            caption: 'The service reads stream `account-42`. The store returns four events; the latest is version 4.',
            focus: ['handler', 'store'],
            activeEdges: ['h-s'],
            nodeState: { client: { note: 'waiting…' }, store: { badge: 'v4' } },
            packets: [{ path: ['store', 'handler'], label: 'v1…v4', tone: 'data' }],
          },
          {
            title: 'Replay and check the rules',
            caption: 'Replaying gives a balance of 80. The rule "you cannot withdraw more than your balance" passes: 50 ≤ 80.',
            focus: ['handler'],
            nodeState: { client: { note: 'waiting…' }, handler: { tone: 'busy', badge: 'balance 80', note: 'rule check: 50 ≤ 80' } },
          },
          {
            title: 'Append the new event',
            caption: 'The service appends `MoneyWithdrawn { amount: 50 }`, saying it expects the stream to be at version 4. If someone else appended in the meantime, the store refuses and the service reloads and checks again. This is **optimistic concurrency**, the same idea as optimistic locking with a version column in [Transactions and ACID](lesson:transactions-and-acid).',
            focus: ['handler', 'store'],
            activeEdges: ['h-s'],
            nodeState: { client: { note: 'waiting…' } },
            packets: [{ path: ['handler', 'store'], label: 'append v5', tone: 'data' }],
            inspect: [{ label: 'Append request', content: 'stream:          account-42\nexpectedVersion: 4\nevent: {\n  "type": "MoneyWithdrawn",\n  "amount": 50,\n  "at": "2026-03-14T10:02:11Z",\n  "requestId": "r-7781"\n}' }],
          },
          {
            title: 'The event is stored',
            caption: 'The store saves it as version 5. This is the moment the withdrawal becomes a fact. The event will never change.',
            focus: ['store'],
            nodeState: { client: { note: 'waiting…' }, store: { tone: 'ok', badge: 'v5 stored' } },
            inspect: [{ label: 'Stream account-42', content: 'v1  AccountOpened   { owner: "Asha" }\nv2  MoneyDeposited  { amount: 100 }\nv3  MoneyWithdrawn  { amount: 30 }\nv4  MoneyDeposited  { amount: 10 }\nv5  MoneyWithdrawn  { amount: 50 }   <- new' }],
          },
          {
            title: 'The app gets its answer',
            caption: 'The service replies with the new balance and the new version number. The app can use the version later to know when read models have caught up.',
            focus: ['client', 'handler'],
            activeEdges: ['c-h'],
            nodeState: { client: { tone: 'ok', badge: 'done' } },
            packets: [{ path: ['handler', 'client'], label: '200, balance 30', tone: 'response' }],
            inspect: [{ label: 'Response', content: 'HTTP/1.1 200 OK\n\n{ "balance": 30, "version": 5 }' }],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'An event store can be a plain relational table. The unique constraint is what makes optimistic concurrency work: two writers cannot both create version 5.',
      code: "CREATE TABLE events (\n  stream_id   text        NOT NULL,\n  version     integer     NOT NULL,\n  type        text        NOT NULL,\n  data        jsonb       NOT NULL,\n  recorded_at timestamptz NOT NULL DEFAULT now(),\n  PRIMARY KEY (stream_id, version)\n);\n\n-- Append, expecting the stream to be at version 4:\nINSERT INTO events (stream_id, version, type, data)\nVALUES ('account-42', 5, 'MoneyWithdrawn', '{\"amount\": 50}');",
    },
    {
      kind: 'think',
      question: 'Two withdrawals of 50 arrive at the same moment. Both load version 4, both see a balance of 80, both pass the rule. What stops the account going to −20?',
      answer:
        'Both try to append version 5. The first succeeds. The second violates the `(stream_id, version)` key, so the store refuses it. The second request reloads the stream (now at version 5, balance 30), checks the rule again, and this time rejects the withdrawal because 50 is more than 30. Without the expected-version check, both events would be stored.',
    },
    { kind: 'heading', text: 'Snapshots: not replaying everything' },
    {
      kind: 'text',
      text: 'An account that is ten years old might have tens of thousands of events. Replaying all of them for every command gets slow. A **snapshot** saves the computed state at some version, say "balance 1,240 at version 10,000". To load the account, the service reads the latest snapshot and replays only the events after it. Snapshots are an optimization: they can always be deleted and recomputed, because the events remain the source of truth.',
    },
    { kind: 'heading', text: 'CQRS: separate models for writing and reading' },
    {
      kind: 'text',
      text: 'An event store is excellent for writes and terrible for most queries. "Show all accounts with a balance under 10" would mean replaying every account. **CQRS** solves this by splitting the system in two. The **write model** handles commands, as above. One or more **read models** are built from the events by **projections**, each shaped for the queries it serves.\n\nThe catch is timing. Projections run after the event is stored, usually milliseconds later but sometimes longer, so read models are [eventually consistent](lesson:consistency-models) with the write model. Watch a query that arrives too early.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A projection updates the read model',
        width: 800,
        height: 380,
        nodes: [store3, projector, readDb, queryApi, client3],
        edges: [
          { id: 's-p', from: 'store', to: 'proj' },
          { id: 'p-r', from: 'proj', to: 'readdb' },
          { id: 'c-a', from: 'client', to: 'api' },
          { id: 'a-r', from: 'api', to: 'readdb' },
        ],
        steps: [
          {
            title: 'A new event has just been stored',
            caption: 'Version 5 (`MoneyWithdrawn 50`) is in the event store. The read model was last updated at version 4, so it still says 80.',
            focus: ['store', 'readdb'],
            nodeState: { store: { tone: 'ok', badge: 'at v5' }, readdb: { tone: 'warn', badge: 'at v4', note: 'balance 80' }, proj: { note: 'checkpoint: v4' } },
          },
          {
            title: 'A query arrives',
            caption: 'Asha opens her balance screen right away. The app sends a query to the query API.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { store: { badge: 'at v5' }, readdb: { tone: 'warn', badge: 'at v4' } },
            packets: [{ path: ['client', 'api'], label: 'GET balance' }],
            inspect: [{ label: 'Query', content: 'GET /accounts/42/balance' }],
          },
          {
            title: 'The read model answers from what it has',
            caption: 'The query API does a simple lookup. The row still says 80, because the projection has not processed version 5 yet.',
            focus: ['api', 'readdb'],
            activeEdges: ['a-r'],
            nodeState: { store: { badge: 'at v5' }, readdb: { tone: 'warn', badge: 'at v4', note: 'balance 80' } },
            packets: [{ path: ['readdb', 'api'], label: 'balance 80', tone: 'data' }],
            inspect: [{ label: 'SQL on the read model', content: 'SELECT balance, version FROM balances\nWHERE account_id = 42;\n\n balance | version\n---------+--------\n      80 |       4' }],
          },
          {
            title: 'A stale answer',
            caption: 'The app shows 80. Nothing is broken: the read model is simply a moment behind. This is what eventual consistency looks like to a user.',
            focus: ['api', 'client'],
            activeEdges: ['c-a'],
            nodeState: { client: { tone: 'warn', badge: 'shows 80', note: 'stale by one event' }, readdb: { tone: 'warn', badge: 'at v4' } },
            packets: [{ path: ['api', 'client'], label: 'balance 80', tone: 'response' }],
          },
          {
            title: 'The projector reads the new event',
            caption: 'The projector, subscribed to the event store, receives every event after its checkpoint. It gets version 5.',
            focus: ['store', 'proj'],
            activeEdges: ['s-p'],
            nodeState: { readdb: { tone: 'warn', badge: 'at v4' }, proj: { tone: 'busy', note: 'checkpoint: v4' } },
            packets: [{ path: ['store', 'proj'], label: 'v5 Withdrawn 50', tone: 'event' }],
          },
          {
            title: 'The projector updates the read model',
            caption: 'It subtracts 50 from the stored balance and saves its new checkpoint in the same transaction, so a crash cannot apply the event twice or skip it.',
            focus: ['proj', 'readdb'],
            activeEdges: ['p-r'],
            nodeState: { readdb: { tone: 'ok', badge: 'at v5', note: 'balance 30' }, proj: { note: 'checkpoint: v5' } },
            packets: [{ path: ['proj', 'readdb'], label: 'UPDATE', tone: 'data' }],
            inspect: [{ label: 'Projection update', content: 'BEGIN;\nUPDATE balances\n  SET balance = balance - 50, version = 5\n  WHERE account_id = 42 AND version = 4;\nUPDATE checkpoints SET position = \'v5\'\n  WHERE projection = \'balances\';\nCOMMIT;' }],
          },
          {
            title: 'The next query sees the new balance',
            caption: 'Asha refreshes. The same simple lookup now returns 30. The read and write sides agree again, until the next event.',
            focus: ['client', 'api', 'readdb'],
            activeEdges: ['c-a', 'a-r'],
            nodeState: { readdb: { tone: 'ok', badge: 'at v5' }, client: { tone: 'ok', badge: 'shows 30' } },
            packets: [
              { path: ['client', 'api', 'readdb'], label: 'GET balance' },
              { path: ['readdb', 'api', 'client'], label: 'balance 30', tone: 'response', delay: 2 },
            ],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Asha withdraws money and the app immediately shows her old balance. Users will report that as a bug. How would you avoid it without giving up CQRS?',
      answer:
        'Give the user **read-your-own-writes**, the session guarantee from [Consistency Models](lesson:consistency-models). There are three options. Show the new balance returned by the command response instead of querying. Or have the app pass the version it got back (5), and let the query API wait briefly until the read model reaches that version. Or answer this particular user’s next read from the write model. Other users can tolerate a short delay; the person who just acted usually cannot.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Two patterns, often used together',
      text: 'Event sourcing and CQRS are independent. You can use CQRS without events: write to a normalized SQL database and keep a denormalized copy in a [search index](lesson:search-and-inverted-indexes) or cache for reads. You can, in principle, use event sourcing without separate read models, although querying gets hard quickly. They are paired so often because events are a natural way to feed read models.',
    },
    { kind: 'heading', text: 'The hard parts' },
    {
      kind: 'list',
      items: [
        '**Event versioning.** Events are stored forever, but their shape changes as the product evolves. Code must still understand a `MoneyDeposited` written three years ago. Common answers: add only optional fields, introduce a new event type (`MoneyDepositedV2`), or convert old events to the new shape as they are read (called **upcasting**).',
        '**Deleting data.** Privacy laws, such as the "right to erasure" in the EU’s GDPR, can require erasing a person’s data, but events are immutable. One technique is to encrypt personal fields with a per-person key and delete the key when asked (**crypto-shredding**); another is to keep personal data outside the event store.',
        '**Side effects during replay.** Rebuilding a projection must not send last year’s emails again. Keep side effects out of replay code.',
        '**Eventual consistency.** Every read model lags a little behind the write model, and the UI has to be designed for that.',
        '**More moving parts.** Event store, projectors, checkpoints and several read databases are a lot to operate compared with one table.',
      ],
    },
    {
      kind: 'table',
      caption: 'Use event sourcing for the parts of a system that need it, not for everything.',
      columns: ['Worth it when…', 'Overkill when…'],
      rows: [
        ['History is part of the business: ledgers, payments, orders, inventory movements', 'The app is mostly create, read, update, delete (CRUD) forms'],
        ['You need a reliable audit trail or to answer "what was true on date X?"', 'Nobody will ever ask how a value changed'],
        ['Many different read views are needed from the same data', 'One table already serves every screen'],
        ['The team is ready for eventual consistency and event versioning', 'The team is small and needs to ship simple features fast'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Event sourcing can be built on a relational table like the one above, on dedicated databases such as EventStoreDB, or with frameworks such as Axon. Many systems use the CQRS idea without calling it that: every time you keep a search index or a reporting database updated from your main database, you have a separate read model.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Netflix downloads',
      text: 'In a 2017 talk, Netflix engineers described using event sourcing to track licenses for downloaded shows, with the events stored in Cassandra. Like this lesson, they used snapshots, so loading the current state did not mean replaying every event.',
    },
  ],
  takeaways: [
    '**Event sourcing** stores every change as an immutable event; current state is derived by replaying the events in order.',
    'It gives a full audit trail, time travel and the ability to build new views from old data. **Snapshots** keep replays fast.',
    'Commands are validated against the current state and recorded as events; an **expected version** check prevents two writers from conflicting.',
    '**CQRS** separates the write model from read models that projections build from events; read models are eventually consistent.',
    'The patterns are independent but often paired. The costs are event versioning, eventual consistency and extra moving parts.',
  ],
  explainIt:
    'With event sourcing I store what happened, like deposits and withdrawals, instead of overwriting a balance, and I get the current state by replaying the events, using snapshots when streams get long. A command loads the account, checks the rules, and appends a new event with an expected version, so concurrent writers cannot both succeed. With CQRS, projections read those events and maintain read models shaped for each query, which are eventually consistent, so I design the UI for a short delay and give users read-your-own-writes. I would use it where history matters, like ledgers or orders, and avoid it for simple CRUD.',
  references: [
    {
      title: 'Event Sourcing',
      url: 'https://martinfowler.com/eaaDev/EventSourcing.html',
      source: 'martinfowler.com',
      note: 'The classic 2005 write-up of the pattern, explaining temporal queries and event replay.',
    },
    {
      title: 'CQRS',
      url: 'https://martinfowler.com/bliki/CQRS.html',
      source: 'martinfowler.com',
      note: 'A short, balanced explanation of CQRS, including a clear warning about when it adds risky complexity.',
    },
    {
      title: 'Event Sourcing Pattern - Azure Architecture Center | Microsoft Learn',
      url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing',
      source: 'Microsoft Learn',
      note: 'A thorough checklist of the hard parts: versioning, idempotent handlers, snapshots and personal data.',
    },
    {
      title: 'QCon New York 2017: Scaling Event Sourcing for Netflix Downloads',
      url: 'https://www.infoq.com/news/2017/08/event-sourcing-netflix',
      source: 'InfoQ',
      note: 'A report on Netflix’s talk about the event-sourced system behind its download feature, built on Cassandra, with snapshots.',
    },
  ],
});
