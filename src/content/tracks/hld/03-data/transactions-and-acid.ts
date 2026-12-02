import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const app: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'transfer code',
  kind: 'server',
  x: 110,
  y: 150,
  w: 140,
  info: 'The bank’s application. It runs the transfer by sending SQL statements to the database over one connection.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'PostgreSQL',
  kind: 'database',
  x: 400,
  y: 150,
  w: 140,
  info: 'The database server. It tracks each open transaction and decides which changes other sessions can see.',
};

const accounts: DiagramNode = {
  id: 'accounts',
  label: 'accounts',
  sublabel: 'table',
  kind: 'file',
  x: 670,
  y: 150,
  info: 'The table being changed: Asha (id 1) and Rohan (id 2) and their balances.',
};

const walApp: DiagramNode = { ...app, y: 170 };
const walDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'pages in memory',
  kind: 'database',
  x: 380,
  y: 170,
  w: 150,
  info: 'The database works on copies of table pages kept in memory. Changing them is fast, but memory is wiped if the machine crashes or loses power.',
};
const wal: DiagramNode = {
  id: 'wal',
  label: 'Write-ahead log',
  sublabel: 'append-only, disk',
  kind: 'file',
  x: 650,
  y: 80,
  w: 170,
  info: 'An append-only file on disk, like a passbook. Every change is recorded here, and flushed to disk, before the commit is confirmed.',
};
const dataFiles: DiagramNode = {
  id: 'data',
  label: 'Data files',
  sublabel: 'tables on disk',
  kind: 'storage',
  x: 650,
  y: 260,
  w: 170,
  info: 'The table and index files on disk. They’re updated later, in the background, from the pages in memory.',
};

const reqA: DiagramNode = {
  id: 'ta',
  label: 'Request A',
  sublabel: 'withdraw ₹100',
  kind: 'server',
  x: 120,
  y: 80,
  w: 150,
  info: 'One request handling a ₹100 withdrawal from account 1, running in its own transaction.',
};
const reqB: DiagramNode = {
  id: 'tb',
  label: 'Request B',
  sublabel: 'withdraw ₹100',
  kind: 'server',
  x: 120,
  y: 260,
  w: 150,
  info: 'Another request, at the same moment, also withdrawing ₹100 from account 1 in its own transaction.',
};
const acct: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'account 1',
  kind: 'database',
  x: 560,
  y: 170,
  w: 150,
  info: 'Holds account 1, Asha’s, which starts with a balance of ₹1,000. Both withdrawals should leave ₹800.',
};
const raceEdges = [
  { id: 'a-db', from: 'ta', to: 'db' },
  { id: 'b-db', from: 'tb', to: 'db' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s the last morning of a Goa trip, and Asha owes Rohan ₹1,000 for her share of the hotel. She opens her UPI app, types the amount, enters her PIN, and her phone dies. On the way to a charger, one question bothers her: did the money go?\n\nShe’d accept two answers: it went, or it didn’t. The one she’d never accept is the third: ₹1,000 gone from her account and never reaching Rohan’s.\n\nSay they both have accounts at the same bank. Inside that bank’s database, the transfer is two changes: subtract 1,000 from Asha’s balance, add 1,000 to Rohan’s. What if the server crashes after the first change and before the second? ₹1,000 has vanished. And what if two transfers from Asha’s account run at the same moment, both reading the same starting balance?\n\nWhat we need is a way to tell the database: these changes belong together. Do all of them or none of them, and don’t let anyone see them half done. That’s a **transaction**, and the guarantees it gives are summed up as **ACID**.',
    },
    {
      kind: 'table',
      caption: 'Asha’s payment and the database, side by side.',
      columns: ['Asha’s payment', 'In the database'],
      rows: [
        ['Entering the PIN and tapping Pay', '`BEGIN`, then the two `UPDATE` statements'],
        ['"Paid": both balances changed', '`COMMIT`: every change becomes permanent and visible at once'],
        ['"Failed": no money moved', '`ROLLBACK`: every change is undone'],
        ['The phone dying halfway', 'The app server crashing before `COMMIT`'],
        ['Money gone from Asha, never reaching Rohan', 'The half-done state a transaction never allows'],
      ],
    },
    {
      kind: 'text',
      text: 'A payment between two different banks crosses two databases and needs more than one transaction ([Distributed Transactions and Sagas](lesson:distributed-transactions-and-sagas)). Here, everything happens inside one bank.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Transaction', meaning: 'A group of reads and writes that the database treats as one unit, started with `BEGIN` and ended with `COMMIT` or `ROLLBACK`.' },
        { term: 'Commit', meaning: 'Make all of the transaction’s changes permanent and visible to others, all at once.' },
        { term: 'Rollback', meaning: 'Undo all of the transaction’s changes, as if it never ran.' },
        { term: 'ACID', meaning: 'Atomicity, Consistency, Isolation, Durability: the four guarantees of a database transaction.' },
        { term: 'Isolation level', meaning: 'How much a transaction is shielded from others running at the same time. More protection costs speed.' },
        { term: 'Write-ahead log (WAL)', meaning: 'An append-only file where the database records every change before applying it, so committed work survives a crash.' },
      ],
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'A transfer as one transaction. Either both updates happen, or neither does.',
      code: `BEGIN;
UPDATE accounts SET balance = balance - 1000 WHERE id = 1;  -- Asha
UPDATE accounts SET balance = balance + 1000 WHERE id = 2;  -- Rohan
COMMIT;`,
    },
    {
      kind: 'text',
      text: 'Everything between `BEGIN` and `COMMIT` is one unit: both updates land together, or neither does. Let’s take the four letters of ACID one at a time.',
    },
    { kind: 'heading', text: 'Atomicity: all or nothing' },
    {
      kind: 'text',
      text: '**Atomicity** means a transaction’s changes are applied completely or not at all. If anything goes wrong before `COMMIT` (an error, a crash, a lost connection, or an explicit `ROLLBACK`), the database undoes every change the transaction made. Here’s the transfer again, and this time the app server dies halfway, just like Asha’s phone.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A transfer that fails halfway',
        width: 800,
        height: 300,
        nodes: [app, db, accounts],
        edges: [
          { id: 'a-d', from: 'app', to: 'db' },
          { id: 'd-t', from: 'db', to: 'accounts' },
        ],
        steps: [
          {
            title: 'Start a transaction',
            caption: 'Asha is sending Rohan ₹1,000. Right now she has ₹5,000 and he has ₹2,000. The app opens a transaction with `BEGIN`; call it transaction 77. From now on, its changes are provisional until it commits.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { badge: 'tx 77 open' } },
            packets: [
              { path: ['app', 'db'], label: 'BEGIN' },
              { path: ['db', 'app'], label: 'BEGIN', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'accounts (committed)', content: 'id | owner | balance\n---+-------+--------\n 1 | Asha  |  5000\n 2 | Rohan |  2000' }],
          },
          {
            title: 'Debit Asha',
            caption: 'The first update subtracts 1,000 from Asha. Inside transaction 77 her balance is now 4,000, but the change isn’t committed: other connections normally still see 5,000 (the Isolation section below explains why).',
            focus: ['app', 'db', 'accounts'],
            activeEdges: ['a-d', 'd-t'],
            nodeState: { db: { badge: 'tx 77 open' }, accounts: { tone: 'busy', badge: 'uncommitted' } },
            packets: [
              { path: ['app', 'db', 'accounts'], label: 'UPDATE id = 1' },
              { path: ['db', 'app'], label: 'UPDATE 1', tone: 'response', delay: 2 },
            ],
            inspect: [
              { label: 'SQL', content: 'UPDATE accounts SET balance = balance - 1000\nWHERE id = 1;\n-- UPDATE 1' },
              { label: 'As seen inside tx 77', content: 'id | owner | balance\n---+-------+--------\n 1 | Asha  |  4000   (not committed)\n 2 | Rohan |  2000' },
            ],
          },
          {
            title: 'The app server crashes',
            caption: 'Before it can send the second update, the app server process dies (a bug, running out of memory, a bad deploy). Its connection to the database drops. Rohan hasn’t been credited.',
            focus: ['app', 'db'],
            nodeState: { app: { tone: 'error', badge: 'crashed' }, db: { badge: 'tx 77 open' }, accounts: { tone: 'busy', badge: 'uncommitted' } },
          },
          {
            title: 'The database rolls back',
            caption: 'The database sees that the connection is gone while transaction 77 was still open. It never received `COMMIT`, so it **rolls back**: the debit is undone.',
            focus: ['db', 'accounts'],
            activeEdges: ['d-t'],
            nodeState: { app: { tone: 'error', badge: 'crashed' }, db: { tone: 'warn', badge: 'ROLLBACK' } },
            packets: [{ path: ['db', 'accounts'], label: 'undo tx 77', tone: 'error' }],
          },
          {
            title: 'As if nothing happened',
            caption: 'Asha has ₹5,000 and Rohan has ₹2,000, exactly as before. No money vanished. The transfer failed cleanly, which is far easier to deal with than a half-finished one.',
            focus: ['accounts'],
            nodeState: { accounts: { tone: 'ok', badge: 'unchanged' } },
            inspect: [{ label: 'accounts (committed)', content: 'id | owner | balance\n---+-------+--------\n 1 | Asha  |  5000\n 2 | Rohan |  2000' }],
          },
          {
            title: 'The retry, from the start',
            caption: 'After restarting, the app runs the whole transfer again in a new transaction, 78. It repeats `BEGIN` and the debit, and this time the credit to Rohan goes through as well. Nothing is committed yet.',
            focus: ['app', 'db', 'accounts'],
            activeEdges: ['a-d', 'd-t'],
            nodeState: { app: { tone: 'ok', badge: 'retrying' }, db: { badge: 'tx 78 open' }, accounts: { tone: 'busy', badge: 'uncommitted' } },
            packets: [
              { path: ['app', 'db', 'accounts'], label: 'UPDATE id = 2' },
              { path: ['db', 'app'], label: 'UPDATE 1', tone: 'response', delay: 2 },
            ],
            inspect: [
              { label: 'SQL (tx 78)', content: 'BEGIN;\nUPDATE accounts SET balance = balance - 1000 WHERE id = 1;\nUPDATE accounts SET balance = balance + 1000 WHERE id = 2;' },
              { label: 'As seen inside tx 78', content: 'id | owner | balance\n---+-------+--------\n 1 | Asha  |  4000   (not committed)\n 2 | Rohan |  3000   (not committed)' },
            ],
          },
          {
            title: 'COMMIT: both changes at once',
            caption: 'The app sends `COMMIT`, and the database confirms. Both changes become visible to everyone at the same instant. The transfer could only ever end two ways: nothing happened, or everything did.',
            focus: ['app', 'db', 'accounts'],
            activeEdges: ['a-d'],
            nodeState: { app: { tone: 'ok', badge: 'done' }, db: { tone: 'ok', badge: 'tx 78 committed' }, accounts: { tone: 'ok', badge: 'both changed' } },
            packets: [
              { path: ['app', 'db'], label: 'COMMIT' },
              { path: ['db', 'app'], label: 'COMMIT', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'accounts (committed)', content: 'id | owner | balance\n---+-------+--------\n 1 | Asha  |  4000\n 2 | Rohan |  3000' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A transaction lands whole or not at all. There’s no such thing as half paid.**',
    },
    { kind: 'heading', text: 'Consistency: the rules still hold' },
    {
      kind: 'text',
      text: '**Consistency** means a transaction takes the database from one valid state to another. Rules you declare, such as `NOT NULL`, `UNIQUE`, foreign keys and `CHECK` constraints, are enforced: a transaction that would break one fails, and is rolled back.\n\nThe database can only enforce the rules it knows about. An **invariant** is a rule that must always be true, like "transfers never create or destroy money". Your code keeps it by writing correct transactions. Atomicity and isolation make that possible, but the database can’t guess the rule. Don’t confuse this "C" with the "C" in the CAP theorem, which means something different ([CAP Theorem and PACELC](lesson:cap-theorem-and-pacelc)).',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'PostgreSQL rejects the overdraft and the transaction is aborted.',
      code: `ALTER TABLE accounts
  ADD CONSTRAINT balance_non_negative CHECK (balance >= 0);

BEGIN;
UPDATE accounts SET balance = balance - 9000 WHERE id = 1;
-- ERROR:  new row for relation "accounts" violates check
--         constraint "balance_non_negative"
ROLLBACK;`,
    },
    {
      kind: 'text',
      text: 'After the transfer, Asha has ₹4,000. Taking ₹9,000 would leave her at −₹5,000, so the `CHECK` refuses the update, the transaction is aborted, and her balance stays at ₹4,000.\n\n**The database guards the rules you write down. The rules you don’t write down are your job.**',
    },
    { kind: 'heading', text: 'Durability: committed means committed' },
    {
      kind: 'text',
      text: '**Durability** means that once the database says a transaction is committed, its changes survive a crash or power loss. When Asha’s app shows "Paid", that must stay true even if the bank’s server loses power a second later.\n\nThis is harder than it sounds. For speed, the database changes table **pages** in memory. (Pages are the fixed-size blocks from [Database Indexes](lesson:database-indexes).) Memory is wiped when the power goes. But writing every changed page to disk at each commit would be slow, because the pages are scattered across the data files.\n\nThe usual fix is the **write-ahead log**. A **log** is a file you only ever add to at the end, like a bank passbook where new entries always go at the bottom. The database writes each change to this log on disk first, and updates the table files later. PostgreSQL calls this the WAL; MySQL’s InnoDB calls it the redo log.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'How a commit survives a crash',
        width: 800,
        height: 340,
        nodes: [walApp, walDb, wal, dataFiles],
        edges: [
          { id: 'a-d', from: 'app', to: 'db' },
          { id: 'd-w', from: 'db', to: 'wal' },
          { id: 'd-f', from: 'db', to: 'data' },
        ],
        steps: [
          {
            title: 'The app commits',
            caption: 'This is the retried transfer, transaction 78. Its two updates have changed table pages in the database’s memory, and nothing has reached the disk yet. Now the app sends `COMMIT`.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'busy', badge: '2 pages changed' } },
            packets: [{ path: ['app', 'db'], label: 'COMMIT' }],
          },
          {
            title: 'Append to the log and flush',
            caption: 'The database appends records describing the changes, plus a commit record, to the write-ahead log. The operating system usually holds new data in memory for a moment before writing it to disk. So the database calls `fsync`, which waits until the data is really on disk. Each record has a position in the log, its **log sequence number** (LSN).',
            focus: ['db', 'wal'],
            activeEdges: ['d-w'],
            nodeState: { wal: { tone: 'ok', badge: 'flushed' } },
            packets: [{ path: ['db', 'wal'], label: '3 log records', tone: 'data' }],
            inspect: [
              {
                label: 'WAL records (simplified)',
                content: 'LSN 1041  tx 78  accounts id=1  balance 5000 -> 4000\nLSN 1042  tx 78  accounts id=2  balance 2000 -> 3000\nLSN 1043  tx 78  COMMIT',
              },
            ],
          },
          {
            title: 'Only now: "committed"',
            caption: 'Once the log records are safely on disk, the database tells the app the commit succeeded. Appending to one log file is much faster than rewriting pages scattered all over the data files, which is why the log comes first.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { wal: { tone: 'ok', badge: 'flushed' } },
            packets: [{ path: ['db', 'app'], label: 'COMMIT OK', tone: 'response' }],
          },
          {
            title: 'Data files are updated later',
            caption: 'The changed pages are still only in memory. The database writes them to the data files later, in the background (during a **checkpoint**). For now, the data files still say 5,000 and 2,000.',
            focus: ['db', 'data'],
            nodeState: { db: { tone: 'busy', badge: '2 pages pending' }, data: { tone: 'warn', badge: 'outdated' } },
          },
          {
            title: 'Power failure',
            caption: 'The machine loses power. Everything in memory is gone, including the changed pages. The data files on disk are out of date, but the log on disk is intact.',
            focus: ['db', 'wal', 'data'],
            nodeState: { db: { tone: 'error', badge: 'crashed' }, data: { tone: 'warn', badge: 'outdated' }, wal: { tone: 'ok', badge: 'intact' } },
          },
          {
            title: 'Recovery reads the log',
            caption: 'On restart, the database reads the log from the last checkpoint. It finds the two changes of transaction 78 and, after them, its commit record. Changes from transactions with no commit record aren’t kept.',
            focus: ['db', 'wal'],
            activeEdges: ['d-w'],
            nodeState: { db: { tone: 'busy', badge: 'recovering' }, wal: { tone: 'ok', badge: 'intact' }, data: { tone: 'warn', badge: 'outdated' } },
            packets: [{ path: ['wal', 'db'], label: 'replay 1041–1043', tone: 'data' }],
            inspect: [
              {
                label: 'Log records replayed',
                content: 'LSN 1041  tx 78  accounts id=1  balance 5000 -> 4000\nLSN 1042  tx 78  accounts id=2  balance 2000 -> 3000\nLSN 1043  tx 78  COMMIT   <- committed, so keep both',
              },
            ],
          },
          {
            title: 'The pages are rebuilt',
            caption: 'The database reapplies those committed changes to the table pages and writes them to the data files. Asha has ₹4,000 and Rohan has ₹3,000, as promised. The "committed" answer the app got was true, even though the data files had missed the change when the power went.',
            focus: ['db', 'data'],
            activeEdges: ['d-f'],
            nodeState: { db: { tone: 'ok', badge: 'recovered' }, data: { tone: 'ok', badge: 'up to date' } },
            packets: [{ path: ['db', 'data'], label: 'write pages', tone: 'data' }],
            inspect: [{ label: 'accounts (on disk)', content: 'id | owner | balance\n---+-------+--------\n 1 | Asha  |  4000\n 2 | Rohan |  3000' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Write it in the log, flush, and only then say "committed". The tables can catch up later.**',
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'Durability has limits. It assumes the disk really keeps data it reports as flushed. Some databases let you relax it for speed: PostgreSQL’s `synchronous_commit = off`, for example, can lose the last few transactions confirmed just before a crash (without corrupting the database). And a committed write on one machine is gone if that machine’s disk dies, which is one reason for [Database Replication](lesson:database-replication).',
    },
    { kind: 'heading', text: 'Isolation: transactions running at the same time' },
    {
      kind: 'text',
      text: 'A busy database runs many transactions at once. **Isolation** is about how much they can see of, and interfere with, each other. The strongest level, **serializable**, guarantees the result is the same as if the transactions had run one after another. That protection costs throughput, so databases also offer weaker levels that allow some **anomalies**: odd results that couldn’t happen if transactions ran one at a time.',
    },
    {
      kind: 'table',
      caption: 'The four classic anomalies.',
      columns: ['Anomaly', 'What happens', 'Example'],
      rows: [
        ['Dirty read', 'A transaction reads another transaction’s changes before they’re committed', 'You see Asha’s balance as ₹4,000 mid-transfer; then the transfer rolls back'],
        ['Non-repeatable read', 'Reading the same row twice in one transaction gives different values, because another transaction committed a change in between', 'A report reads Asha’s balance as ₹5,000, then later as ₹4,000'],
        ['Phantom read', 'Re-running a query with the same condition returns a different set of rows, because another transaction inserted or deleted matching rows', '`COUNT(*) WHERE balance > 10000` returns 3, then 4'],
        ['Lost update', 'Two transactions read the same value, both change it, and the second write overwrites the first', 'Two ₹100 withdrawals from ₹1,000 leave ₹900 instead of ₹800'],
      ],
    },
    {
      kind: 'table',
      caption: 'What the SQL standard requires each level to prevent. Real databases often prevent more than the minimum.',
      columns: ['Isolation level', 'Dirty read', 'Non-repeatable read', 'Phantom read'],
      rows: [
        ['Read uncommitted', 'Possible', 'Possible', 'Possible'],
        ['Read committed', 'Prevented', 'Possible', 'Possible'],
        ['Repeatable read', 'Prevented', 'Prevented', 'Possible'],
        ['Serializable', 'Prevented', 'Prevented', 'Prevented'],
      ],
    },
    {
      kind: 'text',
      text: '**Lost update** isn’t one of the three phenomena the standard’s table names, and engines handle it differently. Read committed allows it. At repeatable read, PostgreSQL aborts one of the two conflicting transactions with a serialization error, while MySQL’s InnoDB doesn’t prevent it when you read with a plain `SELECT` and then write. Serializable prevents it.\n\nDefaults and details differ too. **PostgreSQL** defaults to read committed; it treats read uncommitted as read committed, and its repeatable read also prevents phantom reads. **MySQL’s InnoDB** defaults to repeatable read. At serializable, a database may abort a transaction it can’t safely order, so the application must be ready to retry.\n\n**Every level below serializable lets something through. Know which anomalies yours allows.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Giving up transactions, then adding them back',
      text: 'Amazon’s 2007 Dynamo paper says Dynamo gave up isolation and let each write change only one key, to stay available ([Amazon’s Dynamo](https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html)). Amazon DynamoDB, a later AWS service, added ACID transactions across multiple items in November 2018 ([announcement](https://aws.amazon.com/about-aws/whats-new/2018/11/announcing-amazon-dynamodb-support-for-transactions/)).',
    },
    { kind: 'heading', text: 'A lost update, step by step' },
    {
      kind: 'text',
      text: 'The most common concurrency bug in application code is a **read-modify-write** cycle: read a value, change it in your code, write it back. A week after the trip, Asha’s balance is down to ₹1,000, and two ₹100 withdrawals hit her account at the same moment. The database runs at PostgreSQL’s default level, read committed.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two withdrawals, one lost',
        width: 800,
        height: 340,
        nodes: [reqA, reqB, acct],
        edges: raceEdges,
        steps: [
          {
            title: 'A reads the balance',
            caption: 'Two ₹100 withdrawals hit Asha’s account at once, each in its own transaction. Request A reads the current balance: 1,000. It plans to subtract 100 in application code.',
            focus: ['ta', 'db'],
            activeEdges: ['a-db'],
            nodeState: { db: { badge: 'balance 1000' } },
            packets: [
              { path: ['ta', 'db'], label: 'SELECT balance' },
              { path: ['db', 'ta'], label: '1000', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Request A', content: 'BEGIN;\nSELECT balance FROM accounts WHERE id = 1;\n-- 1000' }],
          },
          {
            title: 'B reads the same balance',
            caption: 'Before A writes anything, request B reads the same row. It also gets 1,000. Nothing is wrong yet: reading doesn’t block anyone at this level.',
            focus: ['tb', 'db'],
            activeEdges: ['b-db'],
            nodeState: { db: { badge: 'balance 1000' }, ta: { note: 'holds 1000' } },
            packets: [
              { path: ['tb', 'db'], label: 'SELECT balance' },
              { path: ['db', 'tb'], label: '1000', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Request B', content: 'BEGIN;\nSELECT balance FROM accounts WHERE id = 1;\n-- 1000' }],
          },
          {
            title: 'A writes 900 and commits',
            caption: 'A computes 1,000 − 100 = 900 and writes that number back, then commits. The balance is now 900, which is correct so far.',
            focus: ['ta', 'db'],
            activeEdges: ['a-db'],
            nodeState: { db: { tone: 'ok', badge: 'balance 900' }, tb: { note: 'still holds 1000' } },
            packets: [
              { path: ['ta', 'db'], label: 'SET balance = 900' },
              { path: ['db', 'ta'], label: 'COMMIT', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Request A', content: 'UPDATE accounts SET balance = 900 WHERE id = 1;\nCOMMIT;' }],
          },
          {
            title: 'B writes 900 too',
            caption: 'B still holds the 1,000 it read earlier. It computes 1,000 − 100 = 900 and writes 900, overwriting A’s result. At read committed nothing stops this: B’s update simply replaces the committed value.',
            focus: ['tb', 'db'],
            activeEdges: ['b-db'],
            nodeState: { db: { tone: 'warn', badge: 'balance 900' } },
            packets: [
              { path: ['tb', 'db'], label: 'SET balance = 900' },
              { path: ['db', 'tb'], label: 'COMMIT', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Request B', content: 'UPDATE accounts SET balance = 900 WHERE id = 1;\nCOMMIT;' }],
          },
          {
            title: 'One withdrawal vanished',
            caption: 'Two withdrawals of ₹100 succeeded, yet the balance dropped by only ₹100. The bank paid out ₹200 and recorded ₹100. A’s update was **lost**, and no error was raised anywhere, which is what makes this bug so hard to spot.',
            focus: ['db', 'ta', 'tb'],
            nodeState: { db: { tone: 'error', badge: 'should be 800' }, ta: { tone: 'ok', badge: 'success' }, tb: { tone: 'ok', badge: 'success' } },
            inspect: [{ label: 'The books', content: 'paid out:        2 × ₹100 = ₹200\nbalance now:     ₹900\nbalance should be: ₹1,000 − ₹200 = ₹800' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Read, change in code, write back: the gap in the middle is where updates go missing.**',
    },
    { kind: 'heading', text: 'Three ways to prevent it' },
    {
      kind: 'text',
      text: 'The first two fixes rely on a **lock**. A lock is a marker on a row that says "transaction A is changing this row". Any other transaction that wants to change it must wait until A commits or rolls back. It works like the "occupied" sign on a fitting-room door.\n\n**1. Let the database do the arithmetic.** An atomic update reads and writes the row in one statement while holding a lock on it. A second update of the same row waits, then applies its change to the new value.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Atomic update. The second withdrawal waits for the first, then sees 900 and writes 800.',
      code: `UPDATE accounts
SET balance = balance - 100
WHERE id = 1 AND balance >= 100;
-- "0 rows updated" means there was not enough money.`,
    },
    {
      kind: 'text',
      text: 'There’s no gap for another request to slip into, and `balance >= 100` does the "enough money?" check in the same step.\n\n**2. Lock the row when you read it.** If your code must read a value and decide in the application, `SELECT … FOR UPDATE` locks the row until your transaction ends. Anyone else who tries to lock it waits.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same withdrawals with SELECT … FOR UPDATE',
        width: 800,
        height: 340,
        nodes: [reqA, reqB, acct],
        edges: raceEdges,
        steps: [
          {
            title: 'A reads and locks the row',
            caption: 'A reads the balance with `FOR UPDATE`. It gets 1,000, and the database locks the row for A until A commits or rolls back.',
            focus: ['ta', 'db'],
            activeEdges: ['a-db'],
            nodeState: { db: { tone: 'busy', badge: 'locked by A' } },
            packets: [
              { path: ['ta', 'db'], label: 'FOR UPDATE' },
              { path: ['db', 'ta'], label: '1000', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Request A', content: 'BEGIN;\nSELECT balance FROM accounts\nWHERE id = 1 FOR UPDATE;\n-- 1000 (row now locked)' }],
          },
          {
            title: 'B has to wait',
            caption: 'B asks for the same row with `FOR UPDATE`. The row is locked by A, so B’s query blocks. It gets no answer yet.',
            focus: ['tb', 'db'],
            activeEdges: ['b-db'],
            nodeState: { db: { tone: 'busy', badge: 'locked by A' }, tb: { tone: 'warn', badge: 'waiting', note: 'blocked on the row lock' } },
            packets: [{ path: ['tb', 'db'], label: 'FOR UPDATE' }],
          },
          {
            title: 'A writes 900 and commits',
            caption: 'A writes 900 and commits. Committing releases A’s lock.',
            focus: ['ta', 'db'],
            activeEdges: ['a-db'],
            nodeState: { db: { tone: 'ok', badge: 'balance 900' }, tb: { tone: 'warn', badge: 'waiting', note: 'blocked on the row lock' } },
            packets: [
              { path: ['ta', 'db'], label: 'SET 900, COMMIT' },
              { path: ['db', 'ta'], label: 'COMMIT', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Request A', content: 'UPDATE accounts SET balance = 900 WHERE id = 1;\nCOMMIT;  -- releases the row lock' }],
          },
          {
            title: 'B finally reads: 900',
            caption: 'With the lock free, B’s query completes and returns the latest committed value, 900, not the 1,000 it would have seen earlier. B now holds the lock.',
            focus: ['tb', 'db'],
            activeEdges: ['b-db'],
            nodeState: { db: { tone: 'busy', badge: 'locked by B' } },
            packets: [{ path: ['db', 'tb'], label: '900', tone: 'response' }],
            inspect: [{ label: 'Request B', content: 'BEGIN;\nSELECT balance FROM accounts\nWHERE id = 1 FOR UPDATE;\n-- 900 (after waiting; row now locked by B)' }],
          },
          {
            title: 'B writes 800',
            caption: 'B computes 900 − 100 = 800, writes it and commits. Its commit releases the lock.',
            focus: ['tb', 'db'],
            activeEdges: ['b-db'],
            nodeState: { db: { tone: 'ok', badge: 'balance 800' } },
            packets: [
              { path: ['tb', 'db'], label: 'SET 800, COMMIT' },
              { path: ['db', 'tb'], label: 'COMMIT', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Request B', content: 'UPDATE accounts SET balance = 800 WHERE id = 1;\nCOMMIT;' }],
          },
          {
            title: 'Both withdrawals counted',
            caption: '₹1,000 − ₹100 − ₹100 = ₹800, as it should be. The cost: B spent time waiting. And code that locks several rows in different orders can **deadlock**: A holds row 1 and waits for row 2, while B holds row 2 and waits for row 1. The database detects this and aborts one of them.',
            focus: ['ta', 'tb', 'db'],
            nodeState: { db: { tone: 'ok', badge: 'balance 800' }, ta: { tone: 'ok', badge: 'success' }, tb: { tone: 'ok', badge: 'success' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**3. Optimistic locking with a version column.** Don’t lock at all. Read the row along with a version number, and make the write conditional on the version being unchanged. If someone else wrote in between, your update matches zero rows and you retry. This also works when the read and the write happen in different requests, such as a form a user keeps open for minutes.',
    },
    {
      kind: 'code',
      language: 'sql',
      code: `-- Read the row and remember its version
SELECT balance, version FROM accounts WHERE id = 1;
-- balance = 1000, version = 7

-- Write only if nobody changed it since
UPDATE accounts
SET balance = 900, version = version + 1
WHERE id = 1 AND version = 7;
-- 1 row updated:  success
-- 0 rows updated: someone else got there first; re-read and retry`,
    },
    {
      kind: 'text',
      text: 'If request B tries the same update a moment later, its `version = 7` no longer matches: A has moved the row to version 8. B re-reads the row (900, version 8) and retries. Here’s the same pair of withdrawals once more, with a version column this time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same withdrawals with a version column',
        width: 800,
        height: 340,
        nodes: [reqA, reqB, acct],
        edges: raceEdges,
        steps: [
          {
            title: 'A reads the balance and version',
            caption: 'Asha’s account is back at ₹1,000, and the row is at version 7. Request A reads both. No lock is taken.',
            focus: ['ta', 'db'],
            activeEdges: ['a-db'],
            nodeState: { db: { badge: '1000, v7' } },
            packets: [
              { path: ['ta', 'db'], label: 'SELECT …' },
              { path: ['db', 'ta'], label: '1000, v7', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Request A', content: 'SELECT balance, version FROM accounts WHERE id = 1;\n-- balance = 1000, version = 7' }],
          },
          {
            title: 'B reads the same row',
            caption: 'Request B reads the same row a moment later and gets the same answer: 1,000, version 7.',
            focus: ['tb', 'db'],
            activeEdges: ['b-db'],
            nodeState: { db: { badge: '1000, v7' }, ta: { note: 'holds 1000, v7' } },
            packets: [
              { path: ['tb', 'db'], label: 'SELECT …' },
              { path: ['db', 'tb'], label: '1000, v7', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'A writes, if still version 7',
            caption: 'A writes 900, but only if the row is still at version 7. It is, so one row changes and the version moves to 8.',
            focus: ['ta', 'db'],
            activeEdges: ['a-db'],
            nodeState: { db: { tone: 'ok', badge: '900, v8' }, tb: { note: 'still holds 1000, v7' } },
            packets: [
              { path: ['ta', 'db'], label: 'SET 900 IF v7' },
              { path: ['db', 'ta'], label: 'UPDATE 1', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Request A', content: 'UPDATE accounts\nSET balance = 900, version = version + 1\nWHERE id = 1 AND version = 7;\n-- UPDATE 1' }],
          },
          {
            title: 'B’s write matches nothing',
            caption: 'B sends the same kind of update, still expecting version 7. The row is at version 8 now, so the `WHERE` matches no row and nothing changes. B’s stale 1,000 can’t overwrite A’s work.',
            focus: ['tb', 'db'],
            activeEdges: ['b-db'],
            nodeState: { db: { badge: '900, v8' }, tb: { tone: 'warn', badge: 'conflict' } },
            packets: [
              { path: ['tb', 'db'], label: 'SET 900 IF v7' },
              { path: ['db', 'tb'], label: 'UPDATE 0', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Request B', content: 'UPDATE accounts\nSET balance = 900, version = version + 1\nWHERE id = 1 AND version = 7;\n-- UPDATE 0  (no row has version 7 any more)' }],
          },
          {
            title: 'B reads again',
            caption: 'Zero rows changed tells B that someone got there first. It reads the row again and gets the fresh values: 900, version 8.',
            focus: ['tb', 'db'],
            activeEdges: ['b-db'],
            nodeState: { db: { badge: '900, v8' }, tb: { tone: 'busy', badge: 'retrying' } },
            packets: [
              { path: ['tb', 'db'], label: 'SELECT …' },
              { path: ['db', 'tb'], label: '900, v8', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'B retries and succeeds',
            caption: 'B computes 900 − 100 = 800 and writes it, this time expecting version 8. The row matches, so the update goes through and the version moves to 9.',
            focus: ['tb', 'db'],
            activeEdges: ['b-db'],
            nodeState: { db: { tone: 'ok', badge: '800, v9' } },
            packets: [
              { path: ['tb', 'db'], label: 'SET 800 IF v8' },
              { path: ['db', 'tb'], label: 'UPDATE 1', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Request B', content: 'UPDATE accounts\nSET balance = 800, version = version + 1\nWHERE id = 1 AND version = 8;\n-- UPDATE 1' }],
          },
          {
            title: 'Both counted, and nobody waited',
            caption: '₹1,000 − ₹100 − ₹100 = ₹800 again. Neither request held the row locked while it worked. The price was one failed write and a retry in B’s code: cheap when conflicts are rare, wasteful when every request fights over the same row.',
            focus: ['ta', 'tb', 'db'],
            nodeState: { db: { tone: 'ok', badge: '800, v9' }, ta: { tone: 'ok', badge: 'success' }, tb: { tone: 'ok', badge: 'success, 1 retry' } },
          },
        ],
      },
    },
    {
      kind: 'table',
      columns: ['Fix', 'Good when', 'Cost'],
      rows: [
        ['Atomic `UPDATE … SET balance = balance - 100`', 'The change can be written as a single SQL expression (counters, balances, stock)', 'Not possible when real application logic must run between the read and the write'],
        ['`SELECT … FOR UPDATE` (pessimistic)', 'Conflicts are frequent and transactions are short', 'Others wait; possible deadlocks; locks held across slow work hurt throughput'],
        ['Version column (optimistic)', 'Conflicts are rare, or the read and write are far apart in time', 'The application must detect the conflict and retry'],
        ['`SERIALIZABLE` isolation', 'You want the database to catch every such conflict for you', 'Some transactions are aborted and must be retried; usually lower throughput'],
      ],
    },
    {
      kind: 'think',
      question: 'One ticket is left for a cricket match. Two fans tap "Buy" at the same instant, and your code does `SELECT sold, capacity`, checks `sold < capacity` and then runs `UPDATE tickets SET sold = sold + 1`. Can both fans get the ticket?',
      answer:
        'Yes, at read committed. Both transactions can read `sold = 99, capacity = 100`, both pass the check in application code, and both increment, leaving `sold = 101`. Wrapping the code in a transaction isn’t enough on its own. There are three fixes. Put the check in the update itself (`UPDATE tickets SET sold = sold + 1 WHERE id = 5 AND sold < capacity` and confirm that one row changed), lock the row with `SELECT … FOR UPDATE` before checking, or run the transaction at serializable and retry when it’s aborted.',
    },
  ],
  takeaways: [
    'A **transaction** groups changes into one unit: `BEGIN`, then `COMMIT` to keep them or `ROLLBACK` to discard them. Like a payment, it ends "Paid" or "Failed", never half done.',
    '**Atomicity**: all or nothing. **Consistency**: declared rules hold. **Isolation**: transactions running at once don’t trample each other. **Durability**: committed data survives crashes.',
    'Durability usually comes from a **write-ahead log** that is flushed to disk before the commit is confirmed and replayed after a crash.',
    'Isolation levels trade safety for speed. The standard defines what each must prevent, but engines differ: PostgreSQL defaults to **read committed**, MySQL InnoDB to **repeatable read**.',
    'Read-modify-write code can **lose updates**. Fix it with an atomic `UPDATE`, `SELECT … FOR UPDATE`, a version column, or serializable isolation with retries.',
  ],
  explainIt:
    'A transaction groups several reads and writes so the database treats them as one unit with the ACID guarantees. Atomicity means all or nothing: if the app crashes halfway through a transfer, the database rolls back the debit. Consistency means declared rules like CHECK constraints still hold. Durability means a committed change survives a crash, because it was flushed to a write-ahead log first. Isolation controls how transactions running at the same time interact. Weaker isolation levels like read committed, the PostgreSQL default, allow anomalies such as lost updates. So for something like a balance I use an atomic UPDATE, a SELECT FOR UPDATE lock, or optimistic locking with a version column.',
  references: [
    {
      title: '13.2. Transaction Isolation',
      url: 'https://www.postgresql.org/docs/current/transaction-iso.html',
      source: 'PostgreSQL documentation',
      note: 'The isolation levels, the anomalies each allows, and exactly how PostgreSQL differs from the SQL standard.',
    },
    {
      title: '13.3. Explicit Locking',
      url: 'https://www.postgresql.org/docs/current/explicit-locking.html',
      source: 'PostgreSQL documentation',
      note: 'Row locks such as SELECT ... FOR UPDATE, and how deadlocks arise and are detected. Intermediate.',
    },
    {
      title: '28.3. Write-Ahead Logging (WAL)',
      url: 'https://www.postgresql.org/docs/current/wal-intro.html',
      source: 'PostgreSQL documentation',
      note: 'A short, clear explanation of why logging changes first makes commits both safe and fast.',
    },
    {
      title: 'Announcing Amazon DynamoDB Support for Transactions',
      url: 'https://aws.amazon.com/about-aws/whats-new/2018/11/announcing-amazon-dynamodb-support-for-transactions/',
      source: 'AWS',
      note: 'The 2018 announcement of ACID transactions in a NoSQL database built for scale.',
    },
  ],
});
