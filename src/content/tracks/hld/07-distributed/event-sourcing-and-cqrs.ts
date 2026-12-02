import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const eventStoreInfo =
  'The **event store**: an append-only list of events, with one **stream** per entity (here, `account-42`). Events are never updated or deleted.';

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
  info: 'Asha’s account right now, rebuilt in memory from its events. Only the events are stored.',
};

// ---------- Command diagram ----------

const client: DiagramNode = { id: 'client', label: 'Banking app', kind: 'mobile', x: 110, y: 170, w: 140, info: 'Asha’s banking app. It sends **commands** (requests to change something) and **queries** (requests to read something).' };
const handler: DiagramNode = {
  id: 'handler',
  label: 'Account service',
  sublabel: 'write model',
  kind: 'service',
  x: 400,
  y: 170,
  w: 160,
  info: 'The **write model**, like the clerk at the counter. It loads the events, checks the rules, and appends a new event if the command is allowed.',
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
  info: 'A **projection**: a process that reads new events in order and updates a read model. Its checkpoint (the last event it handled) lets it carry on after a restart.',
};
const readDb: DiagramNode = {
  id: 'readdb',
  label: 'Read model',
  sublabel: 'balances table',
  kind: 'database',
  x: 680,
  y: 190,
  w: 150,
  info: 'A **read model**: data shaped for one screen or question. You can throw it away and rebuild it from the events at any time.',
};
const queryApi: DiagramNode = { id: 'api', label: 'Query API', sublabel: 'read side', kind: 'server', x: 410, y: 300, w: 140, info: 'Answers reads straight from the read model. No replaying and no business rules, just a simple lookup.' };
const client3: DiagramNode = { ...client, x: 120, y: 300 };

// ---------- Race diagram (two withdrawals at once) ----------

const atm: DiagramNode = { id: 'atm', label: 'ATM', kind: 'generic', x: 100, y: 80, info: 'A cash machine. Asha uses it to withdraw ₹500, and it sends a `Withdraw 500` command for account 42.' };
const app2: DiagramNode = { ...client, x: 100, y: 300, info: 'Asha’s banking app. At the same moment as the ATM, it sends another `Withdraw 500` command for the same account.' };
const svcA: DiagramNode = {
  id: 'svca',
  label: 'Account svc A',
  sublabel: 'write model',
  kind: 'service',
  x: 400,
  y: 80,
  w: 160,
  info: 'One copy of the account service. Busy services run several identical copies, so two commands for the same account can be handled at the same moment.',
};
const svcB: DiagramNode = { ...svcA, id: 'svcb', label: 'Account svc B', y: 300, info: 'A second copy of the same account service. It knows nothing about what copy A is doing. Only the event store sees both writes.' };
const store4: DiagramNode = { ...store, x: 690, y: 190 };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s the 1st of the month and Asha opens her banking app. Her balance says ₹800. She was sure it was more. Did a refund come in? Did a bug count a deposit twice last Tuesday? She calls the bank, and the support agent looks up account 42. It’s one row in an `accounts` table: `balance = 800`.\n\nThat’s all the agent can see. Every deposit and withdrawal overwrote the number before it, so the database knows where the balance is now, but not how it got there. Most applications work this way. They store **current state**, and each old value is gone the moment it changes.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The bank passbook',
      text: 'Think of a bank passbook. The bank never rubs out your old balance. It prints one line for every deposit and withdrawal, and only ever adds lines. A mistake isn’t erased: a correcting line goes in below it. So your balance can always be worked out again from the lines.\n\nA new passbook starts with one line, the balance brought forward, so nobody digs out the old book. And for a quick look you don’t open the passbook at all: you read the balance SMS that arrives a few seconds after each transaction.',
    },
    {
      kind: 'table',
      caption: 'Each part of the passbook has a partner in the design.',
      columns: ['At the bank', 'In this lesson'],
      rows: [
        ['A withdrawal slip, which the clerk can refuse', 'A **command**'],
        ['One printed line, such as "₹1,000 deposited"', 'An **event**'],
        ['The passbook, where lines are only added', 'The **event store**, with one **stream** per account'],
        ['Working out the balance from the lines', '**Replay**'],
        ['The balance brought forward in a new passbook', 'A **snapshot**'],
        ['The balance SMS, for a quick look', 'A **read model**, kept up to date by a **projection**'],
      ],
    },
    {
      kind: 'text',
      text: 'So here’s the idea: store the lines, not the total. Instead of a balance column, keep every **event**, a fact about something that happened, like `MoneyDeposited` or `MoneyWithdrawn`. The balance isn’t stored anywhere. When you need it, you work it out from the events. This idea is called **event sourcing**.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Event', meaning: 'A record of something that happened, named in the past tense, that never changes once written: `MoneyDeposited { amount: 1000 }`.' },
        { term: 'Event store', meaning: 'An append-only database of events, grouped into **streams** (one per entity, such as `account-42`). Each event in a stream gets the next version number.' },
        { term: 'Command', meaning: 'A request to change something, like `Withdraw 500`. Unlike an event, a command can be refused.' },
        { term: 'Replay', meaning: 'Rebuilding state by applying a stream’s events in order, starting from nothing.' },
        { term: 'CQRS', meaning: 'Command Query Responsibility Segregation: one model handles writes, and separate models, shaped for reading, answer queries.' },
        { term: 'Projection (read model)', meaning: 'A view built from events for one kind of question, such as "current balance of each account" or "monthly statement".' },
      ],
    },
    { kind: 'heading', text: 'Rebuilding the balance from events' },
    {
      kind: 'text',
      text: 'Account 42 has four events in its stream. To find the balance, the service starts with a blank account and applies each event in order.',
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
            caption: 'The service asks the event store for every event in stream `account-42`, oldest first. In memory, it starts with a blank account. Then it applies the events one at a time.',
            focus: ['store', 'agg'],
            activeEdges: ['s-a'],
            packets: [{ path: ['agg', 'store'], label: 'read account-42', tone: 'request' }],
            nodeState: { store: { badge: '4 events' }, agg: { badge: 'empty' } },
            inspect: [{ label: 'Stream account-42', content: 'v1  AccountOpened   { owner: "Asha" }\nv2  MoneyDeposited  { amount: 1000 }\nv3  MoneyWithdrawn  { amount: 300 }\nv4  MoneyDeposited  { amount: 100 }' }],
          },
          {
            title: 'Apply v1: AccountOpened',
            caption: 'The first line of the passbook: the account is opened, with a balance of ₹0.',
            activeEdges: ['s-a'],
            packets: [{ path: ['store', 'agg'], label: 'v1 AccountOpened', tone: 'data' }],
            nodeState: { agg: { tone: 'ok', badge: 'balance 0', note: 'version 1' } },
            inspect: [{ label: 'State after v1', content: '{ "id": 42, "owner": "Asha", "balance": 0 }' }],
          },
          {
            title: 'Apply v2: MoneyDeposited 1000',
            caption: 'Asha deposits ₹1,000: ₹0 + ₹1,000 = ₹1,000.',
            activeEdges: ['s-a'],
            packets: [{ path: ['store', 'agg'], label: 'v2 Deposited 1000', tone: 'data' }],
            nodeState: { agg: { tone: 'ok', badge: 'balance 1000', note: 'version 2' } },
            inspect: [{ label: 'State after v2', content: '{ "id": 42, "owner": "Asha", "balance": 1000 }' }],
          },
          {
            title: 'Apply v3: MoneyWithdrawn 300',
            caption: 'She withdraws ₹300: ₹1,000 − ₹300 = ₹700.',
            activeEdges: ['s-a'],
            packets: [{ path: ['store', 'agg'], label: 'v3 Withdrawn 300', tone: 'data' }],
            nodeState: { agg: { tone: 'ok', badge: 'balance 700', note: 'version 3' } },
            inspect: [{ label: 'State after v3', content: '{ "id": 42, "owner": "Asha", "balance": 700 }' }],
          },
          {
            title: 'Apply v4: MoneyDeposited 100',
            caption: 'A ₹100 deposit: ₹700 + ₹100 = **₹800**. It’s the number the support agent saw, but this time nobody stored it. It comes from the history, and the history explains it.',
            activeEdges: ['s-a'],
            packets: [{ path: ['store', 'agg'], label: 'v4 Deposited 100', tone: 'data' }],
            nodeState: { agg: { tone: 'ok', badge: 'balance 800', note: 'version 4 · up to date' } },
            inspect: [
              { label: 'State after v4', content: '{ "id": 42, "owner": "Asha", "balance": 800 }' },
              { label: 'The replay logic', content: 'function apply(state, event) {\n  switch (event.type) {\n    case "AccountOpened":  return { balance: 0 };\n    case "MoneyDeposited":\n      return { balance: state.balance + event.amount };\n    case "MoneyWithdrawn":\n      return { balance: state.balance - event.amount };\n  }\n}' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Back to Asha’s call: now the agent can read her the lines. ₹1,000 in, ₹300 out, ₹100 in. Keeping the history gives you things a current-state table never could:',
    },
    {
      kind: 'list',
      items: [
        '**A complete audit trail.** Every change is recorded: what happened and when. That’s why the pattern is popular in finance, accounting and other fields where auditors ask questions.',
        '**Time travel.** Replay only the events up to last Friday, and you see the account exactly as it was then.',
        '**Debugging.** Copy a stream into a test environment and replay it to watch a bug happen, one event at a time.',
        '**New views of old data.** Need a report nobody thought of a year ago? Build a new projection and replay every past event into it.',
      ],
    },
    {
      kind: 'text',
      text: '**A table remembers where you are. An event stream remembers how you got there.**',
    },
    { kind: 'heading', text: 'Handling a command' },
    {
      kind: 'text',
      text: 'How does a new line get into the passbook? At the bank, you hand the clerk a withdrawal slip. The slip is a request, not a fact: the clerk checks your balance and can refuse. Only then is a line printed.\n\nWrites work the same way. They arrive as **commands**. The service loads the account, checks the rules and, if allowed, records the outcome as a new event. Let’s follow Asha as she withdraws ₹500.',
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
            caption: 'Asha taps Withdraw ₹500. The command says what she *wants*. It isn’t a fact yet, and it can still be refused.',
            focus: ['client', 'handler'],
            activeEdges: ['c-h'],
            nodeState: { client: { note: 'waiting…' } },
            packets: [{ path: ['client', 'handler'], label: 'Withdraw 500' }],
            inspect: [{ label: 'Command', content: 'POST /accounts/42/withdrawals\n\n{ "amount": 500, "requestId": "r-7781" }' }],
          },
          {
            title: 'Load the account’s events',
            caption: 'The service reads stream `account-42`. The store returns four events, and the latest is version 4.',
            focus: ['handler', 'store'],
            activeEdges: ['h-s'],
            nodeState: { client: { note: 'waiting…' }, store: { badge: 'v4' } },
            packets: [
              { path: ['handler', 'store'], label: 'read account-42', tone: 'request' },
              { path: ['store', 'handler'], label: 'v1…v4', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Replay and check the rules',
            caption: 'Replaying gives a balance of ₹800. The rule is "you can’t withdraw more than your balance", and ₹500 ≤ ₹800, so the withdrawal is allowed.',
            focus: ['handler'],
            nodeState: { client: { note: 'waiting…' }, handler: { tone: 'busy', badge: 'balance 800', note: 'rule check: 500 ≤ 800' } },
          },
          {
            title: 'Append the new event',
            caption: 'The service appends `MoneyWithdrawn { amount: 500 }` with a condition: the stream must still be at version 4. If someone else appended in the meantime, the store refuses, and the service reloads and checks again. This is **optimistic concurrency**, the same idea as optimistic locking with a version column in [Transactions and ACID](lesson:transactions-and-acid).',
            focus: ['handler', 'store'],
            activeEdges: ['h-s'],
            nodeState: { client: { note: 'waiting…' } },
            packets: [{ path: ['handler', 'store'], label: 'append v5', tone: 'request' }],
            inspect: [{ label: 'Append request', content: 'stream:          account-42\nexpectedVersion: 4\nevent: {\n  "type": "MoneyWithdrawn",\n  "amount": 500,\n  "at": "2026-03-14T10:02:11Z",\n  "requestId": "r-7781"\n}' }],
          },
          {
            title: 'The event is stored',
            caption: 'The store saves it as version 5 and confirms. This is the moment the withdrawal becomes a fact, like a line printed in the passbook. It will never change.',
            focus: ['store', 'handler'],
            activeEdges: ['h-s'],
            packets: [{ path: ['store', 'handler'], label: 'ok, v5', tone: 'response' }],
            nodeState: { client: { note: 'waiting…' }, store: { tone: 'ok', badge: 'v5 stored' } },
            inspect: [{ label: 'Stream account-42', content: 'v1  AccountOpened   { owner: "Asha" }\nv2  MoneyDeposited  { amount: 1000 }\nv3  MoneyWithdrawn  { amount: 300 }\nv4  MoneyDeposited  { amount: 100 }\nv5  MoneyWithdrawn  { amount: 500 }   <- new' }],
          },
          {
            title: 'The app gets its answer',
            caption: 'The service replies with the new balance, ₹300, and the new version, 5. The app can use that version later to tell when the read models have caught up.',
            focus: ['client', 'handler'],
            activeEdges: ['c-h'],
            nodeState: { client: { tone: 'ok', badge: 'done' } },
            packets: [{ path: ['handler', 'client'], label: '200, balance 300', tone: 'response' }],
            inspect: [{ label: 'Response', content: 'HTTP/1.1 200 OK\n\n{ "balance": 300, "version": 5 }' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'An event store doesn’t need special software. A plain relational table will do.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'An event store as a relational table, and the append from the diagram.',
      code: "CREATE TABLE events (\n  stream_id   text        NOT NULL,\n  version     integer     NOT NULL,\n  type        text        NOT NULL,\n  data        jsonb       NOT NULL,\n  recorded_at timestamptz NOT NULL DEFAULT now(),\n  PRIMARY KEY (stream_id, version)\n);\n\n-- Append, expecting the stream to be at version 4:\nINSERT INTO events (stream_id, version, type, data)\nVALUES ('account-42', 5, 'MoneyWithdrawn', '{\"amount\": 500}');",
    },
    {
      kind: 'text',
      text: 'Look at the primary key, `(stream_id, version)`. If two writers both try to insert version 5 of `account-42`, the database accepts only one. That unique key is all optimistic concurrency needs.',
    },
    {
      kind: 'think',
      question: 'Two withdrawals of ₹500 arrive at the same moment. Both load version 4, both see a balance of ₹800, both pass the rule. What stops the account going to −₹200?',
      answer:
        'Both try to append version 5. The first succeeds. The second breaks the `(stream_id, version)` key, so the store refuses it. That request reloads the stream (now version 5, balance ₹300), checks the rule again, and refuses the withdrawal: ₹500 is more than ₹300. Without the expected-version check, both events would be stored.',
    },
    {
      kind: 'text',
      text: 'Here’s that race, step by step. One withdrawal comes from an ATM and one from the app, and two copies of the account service handle them.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two withdrawals race for version 5',
        width: 800,
        height: 380,
        nodes: [atm, app2, svcA, svcB, store4],
        edges: [
          { id: 'atm-a', from: 'atm', to: 'svca' },
          { id: 'app-b', from: 'client', to: 'svcb' },
          { id: 'a-s', from: 'svca', to: 'store' },
          { id: 'b-s', from: 'svcb', to: 'store' },
        ],
        steps: [
          {
            title: 'Two withdrawals at once',
            caption: 'Account 42 holds ₹800, at version 4. Asha’s ATM withdrawal and a withdrawal from her app arrive at the same moment, each asking for ₹500. Copy A takes one, copy B the other.',
            focus: ['atm', 'client', 'svca', 'svcb'],
            activeEdges: ['atm-a', 'app-b'],
            nodeState: { store: { badge: 'at v4' } },
            packets: [
              { path: ['atm', 'svca'], label: 'Withdraw 500', tone: 'request' },
              { path: ['client', 'svcb'], label: 'Withdraw 500', tone: 'request' },
            ],
          },
          {
            title: 'Both load version 4',
            caption: 'Each copy reads stream `account-42` and replays it. Both get the same four events and the same balance: ₹800.',
            focus: ['svca', 'svcb', 'store'],
            activeEdges: ['a-s', 'b-s'],
            nodeState: { store: { badge: 'at v4' }, svca: { badge: 'balance 800' }, svcb: { badge: 'balance 800' } },
            packets: [
              { path: ['svca', 'store'], label: 'read', tone: 'request' },
              { path: ['svcb', 'store'], label: 'read', tone: 'request' },
              { path: ['store', 'svca'], label: 'v1…v4', tone: 'data', delay: 1 },
              { path: ['store', 'svcb'], label: 'v1…v4', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Both pass the rule',
            caption: '₹500 is less than ₹800, so each copy decides the withdrawal is allowed. Neither knows about the other. If both events were stored, the balance would end at −₹200.',
            focus: ['svca', 'svcb'],
            nodeState: { store: { badge: 'at v4' }, svca: { tone: 'busy', badge: '500 ≤ 800' }, svcb: { tone: 'busy', badge: '500 ≤ 800' } },
          },
          {
            title: 'A appends version 5 first',
            caption: 'Copy A appends `MoneyWithdrawn 500`, expecting the stream to be at version 4. It is, so the store saves the event as version 5.',
            focus: ['svca', 'store'],
            activeEdges: ['a-s'],
            nodeState: { store: { tone: 'ok', badge: 'at v5' }, svca: { tone: 'ok', badge: 'v5 stored' }, svcb: { tone: 'busy', badge: '500 ≤ 800' } },
            packets: [
              { path: ['svca', 'store'], label: 'append v5', tone: 'request' },
              { path: ['store', 'svca'], label: 'ok, v5', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Append from copy A', content: "INSERT INTO events (stream_id, version, type, data)\nVALUES ('account-42', 5, 'MoneyWithdrawn',\n        '{\"amount\": 500}');\n-- INSERT 0 1" }],
          },
          {
            title: 'The ATM pays out',
            caption: 'Copy A tells the ATM the withdrawal worked. Asha takes her ₹500, and the account now holds ₹300.',
            focus: ['svca', 'atm'],
            activeEdges: ['atm-a'],
            nodeState: { store: { badge: 'at v5' }, atm: { tone: 'ok', badge: 'paid ₹500' }, svcb: { tone: 'busy', badge: '500 ≤ 800' } },
            packets: [{ path: ['svca', 'atm'], label: 'ok, balance 300', tone: 'response' }],
          },
          {
            title: 'B’s append is refused',
            caption: 'Copy B also tries to append version 5, still expecting version 4. That key already exists, so the store refuses. Nothing is written.',
            focus: ['svcb', 'store'],
            activeEdges: ['b-s'],
            nodeState: { store: { badge: 'at v5' }, svcb: { tone: 'error', badge: 'conflict' } },
            packets: [
              { path: ['svcb', 'store'], label: 'append v5', tone: 'request' },
              { path: ['store', 'svcb'], label: 'already at v5', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Append from copy B', content: "INSERT INTO events (stream_id, version, type, data)\nVALUES ('account-42', 5, 'MoneyWithdrawn',\n        '{\"amount\": 500}');\nERROR: duplicate key value violates unique\n       constraint \"events_pkey\"" }],
          },
          {
            title: 'B reloads and checks again',
            caption: 'Copy B reads the stream again. Now it gets five events, and replaying them gives ₹300. ₹500 is more than ₹300, so the rule fails this time.',
            focus: ['svcb', 'store'],
            activeEdges: ['b-s'],
            nodeState: { store: { badge: 'at v5' }, svcb: { tone: 'warn', badge: 'balance 300', note: 'rule check: 500 > 300' } },
            packets: [
              { path: ['svcb', 'store'], label: 'read', tone: 'request' },
              { path: ['store', 'svcb'], label: 'v1…v5', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The second withdrawal is refused',
            caption: 'Copy B tells the app no. One withdrawal went through and one was refused, and the balance never dropped below zero. A version number did the work, with no locks held while the rules ran.',
            focus: ['svcb', 'client'],
            activeEdges: ['app-b'],
            nodeState: { store: { tone: 'ok', badge: 'at v5' }, client: { tone: 'error', badge: 'refused' }, atm: { tone: 'ok', badge: 'paid ₹500' } },
            packets: [{ path: ['svcb', 'client'], label: 'not enough funds', tone: 'error' }],
            inspect: [{ label: 'Response to the app', content: 'HTTP/1.1 422 Unprocessable Content\n\n{ "error": "insufficient_funds",\n  "balance": 300 }' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Snapshots: not replaying everything' },
    {
      kind: 'text',
      text: 'A ten-year-old account might have tens of thousands of events. Replaying all of them for every withdrawal gets slow. The bank’s answer is the balance brought forward, and ours is a **snapshot**: the computed state saved at some version, say "balance ₹12,400 at version 10,000". To load the account, the service reads the latest snapshot and replays only the events after it.\n\nA snapshot is only a shortcut. You can delete it and compute it again at any time, because the events are still the source of truth.',
    },
    { kind: 'heading', text: 'CQRS: separate models for writing and reading' },
    {
      kind: 'text',
      text: 'The event store is great at adding events and reading one account’s stream. Now ask it "which accounts have a balance under ₹100?" It would have to replay every account in the bank, like flipping through every customer’s passbook to answer one question.\n\nSo we keep separate copies shaped for reading, the way the bank sends a balance SMS. The **write model** handles commands, as above. One or more **read models** are built from the events by **projections**, each shaped for the questions it answers. Splitting the two sides like this is called **CQRS**.\n\nThe catch is timing. A projection runs *after* the event is stored, usually milliseconds later but sometimes longer. So read models are [eventually consistent](lesson:consistency-models) with the write model: they catch up, but not instantly. Watch what happens when Asha checks her balance too soon.',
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
            caption: 'Version 5 (`MoneyWithdrawn 500`) is in the event store. The read model was last updated at version 4, so it still says ₹800.',
            focus: ['store', 'readdb'],
            nodeState: { store: { tone: 'ok', badge: 'at v5' }, readdb: { tone: 'warn', badge: 'at v4', note: 'balance 800' }, proj: { note: 'checkpoint: v4' } },
          },
          {
            title: 'A query arrives',
            caption: 'Asha opens her balance screen straight away. The app sends a query to the query API.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { store: { badge: 'at v5' }, readdb: { tone: 'warn', badge: 'at v4' } },
            packets: [{ path: ['client', 'api'], label: 'GET balance' }],
            inspect: [{ label: 'Query', content: 'GET /accounts/42/balance' }],
          },
          {
            title: 'The read model answers from what it has',
            caption: 'The query API does a simple lookup. The row still says ₹800, because the projection hasn’t handled version 5 yet.',
            focus: ['api', 'readdb'],
            activeEdges: ['a-r'],
            nodeState: { store: { badge: 'at v5' }, readdb: { tone: 'warn', badge: 'at v4', note: 'balance 800' } },
            packets: [
              { path: ['api', 'readdb'], label: 'SELECT balance', tone: 'request' },
              { path: ['readdb', 'api'], label: 'balance 800', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL on the read model', content: 'SELECT balance, version FROM balances\nWHERE account_id = 42;\n\n balance | version\n---------+--------\n     800 |       4' }],
          },
          {
            title: 'A stale answer',
            caption: 'The app shows ₹800. Nothing is broken: the read model is just a moment behind, like a balance SMS that hasn’t arrived yet. This is what eventual consistency looks like to a user.',
            focus: ['api', 'client'],
            activeEdges: ['c-a'],
            nodeState: { client: { tone: 'warn', badge: 'shows ₹800', note: 'stale by one event' }, readdb: { tone: 'warn', badge: 'at v4' } },
            packets: [{ path: ['api', 'client'], label: 'balance 800', tone: 'response' }],
          },
          {
            title: 'The projector reads the new event',
            caption: 'The projector is subscribed to the event store and receives every event after its checkpoint. Now it gets version 5.',
            focus: ['store', 'proj'],
            activeEdges: ['s-p'],
            nodeState: { readdb: { tone: 'warn', badge: 'at v4' }, proj: { tone: 'busy', note: 'checkpoint: v4' } },
            packets: [{ path: ['store', 'proj'], label: 'v5 Withdrawn 500', tone: 'event' }],
          },
          {
            title: 'The projector updates the read model',
            caption: 'It subtracts ₹500 from the stored balance and saves its new checkpoint in the same transaction, so a crash can’t make it apply the event twice or skip it.',
            focus: ['proj', 'readdb'],
            activeEdges: ['p-r'],
            nodeState: { readdb: { tone: 'ok', badge: 'at v5', note: 'balance 300' }, proj: { note: 'checkpoint: v5' } },
            packets: [{ path: ['proj', 'readdb'], label: 'UPDATE', tone: 'data' }],
            inspect: [{ label: 'Projection update', content: 'BEGIN;\nUPDATE balances\n  SET balance = balance - 500, version = 5\n  WHERE account_id = 42 AND version = 4;\nUPDATE checkpoints SET position = \'v5\'\n  WHERE projection = \'balances\';\nCOMMIT;' }],
          },
          {
            title: 'The next query sees the new balance',
            caption: 'Asha refreshes. The same simple lookup now returns ₹300. The read and write sides agree again, until the next event.',
            focus: ['client', 'api', 'readdb'],
            activeEdges: ['c-a', 'a-r'],
            nodeState: { readdb: { tone: 'ok', badge: 'at v5' }, client: { tone: 'ok', badge: 'shows ₹300' } },
            packets: [
              { path: ['client', 'api', 'readdb'], label: 'GET balance' },
              { path: ['readdb', 'api', 'client'], label: 'balance 300', tone: 'response', delay: 2 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Write once to the history. Read from copies shaped for each question, and accept that they run a moment behind.**',
    },
    {
      kind: 'think',
      question: 'Asha withdraws money and the app immediately shows her old balance. Users will report that as a bug. How would you avoid it without giving up CQRS?',
      answer:
        'Give the user **read-your-own-writes**, the session guarantee from [Consistency Models](lesson:consistency-models). Three options: show the new balance from the command response instead of querying. Or have the app pass the version it got back (5), and let the query API wait briefly until the read model reaches it. Or answer this user’s next read from the write model. Other users can live with a short delay. The person who just acted usually can’t.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Two patterns, often used together',
      text: 'Event sourcing and CQRS are separate ideas. You can use CQRS without events: write to a normalized SQL database and keep a denormalized copy in a [search index](lesson:search-and-inverted-indexes) or cache for reads. You can, in principle, use event sourcing without read models, though querying gets hard fast. They’re paired so often because events are a natural way to feed read models.',
    },
    { kind: 'heading', text: 'The hard parts' },
    {
      kind: 'list',
      items: [
        '**Event versioning.** Events are kept forever, but their shape changes as the product grows. Code must still read a `MoneyDeposited` written three years ago. Common answers: add only optional fields, add a new event type (`MoneyDepositedV2`), or convert old events to the new shape as they are read (**upcasting**).',
        '**Deleting data.** Privacy laws, such as the "right to erasure" in the EU’s GDPR, can require erasing a person’s data, but events never change. One fix is to encrypt personal fields with a key per person and delete the key when asked (**crypto-shredding**). Another is to keep personal data outside the event store.',
        '**Side effects during replay.** Rebuilding a projection must not send last year’s emails again. Keep side effects out of replay code.',
        '**Eventual consistency.** Every read model lags a little behind the write model, and the UI has to be designed for that.',
        '**More moving parts.** An event store, projectors, checkpoints and several read databases are a lot to run compared with one table.',
      ],
    },
    {
      kind: 'table',
      caption: 'Use event sourcing for the parts of a system that need it, not for everything.',
      columns: ['Worth it when…', 'Overkill when…'],
      rows: [
        ['History is part of the business: ledgers, payments, orders, stock movements', 'The app is mostly create, read, update, delete (CRUD) forms'],
        ['You need a reliable audit trail, or to answer "what was true on date X?"', 'Nobody will ever ask how a value changed'],
        ['Many different read views are needed from the same data', 'One table already serves every screen'],
        ['The team is ready for eventual consistency and event versioning', 'The team is small and needs to ship simple features fast'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Event sourcing can be built on a relational table like the one above, on dedicated databases such as KurrentDB (formerly EventStoreDB), or with frameworks such as Axon. Many systems use the CQRS idea without calling it that. Every time you keep a search index or a reporting database updated from your main database, you have a separate read model.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Netflix downloads',
      text: 'In a 2017 talk, Netflix engineers described using event sourcing to track licenses for downloaded shows, with the events stored in Cassandra. Like this lesson, they used snapshots, so loading the current state didn’t mean replaying every event.',
    },
  ],
  takeaways: [
    '**Event sourcing** stores every change as an event, like lines in a passbook. Current state comes from replaying the events in order.',
    'The history gives you an audit trail, time travel and new views of old data. **Snapshots** keep replays fast.',
    'A command is checked against the current state and recorded as an event. An **expected version** check stops two writers from both succeeding.',
    '**CQRS** splits the write model from read models built by projections. Read models run a moment behind, so give users read-your-own-writes.',
    'The two patterns are separate but often paired. They cost event versioning, eventual consistency and more moving parts.',
  ],
  explainIt:
    'With event sourcing I store what happened, like deposits and withdrawals, instead of overwriting a balance. I get the current state by replaying the events, with snapshots when streams get long. A command loads the account, checks the rules, and appends an event with an expected version, so two concurrent writers can’t both succeed. With CQRS, projections turn those events into read models shaped for each query. They’re eventually consistent, so I design the UI for a short delay and give users read-your-own-writes. I’d use it where history matters, like ledgers or orders, not for simple CRUD.',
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
