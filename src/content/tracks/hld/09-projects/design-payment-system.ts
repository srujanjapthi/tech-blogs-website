import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Architecture nodes (800 x 470)
// ---------------------------------------------------------------------------

const shopper: DiagramNode = {
  id: 'shopper',
  label: 'Shopper',
  sublabel: 'browser',
  kind: 'browser',
  x: 58,
  y: 250,
  w: 104,
  info: 'Someone buying from Lakshmi’s store on a phone or laptop. They type card or UPI details only on the provider’s page, never on ours.',
};

const store: DiagramNode = {
  id: 'store',
  label: 'Store backend',
  sublabel: 'cart, orders',
  kind: 'server',
  x: 228,
  y: 250,
  w: 146,
  info: 'The rest of the online store: products, carts and orders. It asks the payment service to collect money for an order and waits to hear that the order is paid.',
};

const payments: DiagramNode = {
  id: 'payments',
  label: 'Payment service',
  sublabel: 'our code',
  kind: 'service',
  x: 425,
  y: 250,
  w: 160,
  info: 'Owns every payment: creates it, talks to the provider, tracks its state and starts refunds. It’s the only code allowed to write payments and ledger entries.',
};

const pdb: DiagramNode = {
  id: 'pdb',
  label: 'Payments DB',
  sublabel: 'payments, ledger',
  kind: 'database',
  x: 640,
  y: 250,
  w: 152,
  info: 'A relational database holding payments, the webhook events already handled, and the ledger. Changes that belong together are written in one transaction.',
};

const provider: DiagramNode = {
  id: 'provider',
  label: 'Payment provider',
  sublabel: 'outside company',
  kind: 'internet',
  x: 425,
  y: 80,
  w: 170,
  info: 'A payment gateway: an outside company that collects money from cards, UPI and net banking, and pays it to the store later, minus its fee. It reports results by calling our webhook.',
};

const hook: DiagramNode = {
  id: 'hook',
  label: 'Webhook handler',
  sublabel: 'checks signatures',
  kind: 'gateway',
  x: 640,
  y: 80,
  w: 162,
  info: 'The endpoint the provider calls with payment results. It checks each request’s signature, ignores events it has already handled, and records the result.',
};

const queue: DiagramNode = {
  id: 'queue',
  label: 'Event queue',
  sublabel: 'payment events',
  kind: 'queue',
  x: 228,
  y: 410,
  w: 140,
  info: 'Carries "payment succeeded" and "refund done" events to the store backend ([message queues](lesson:message-queues)), so the store can pack the order without calling the payment service.',
};

const report: DiagramNode = {
  id: 'report',
  label: 'Settlement report',
  sublabel: 'from the provider',
  kind: 'file',
  x: 425,
  y: 410,
  w: 178,
  info: 'A file the provider publishes for each payout: one line per payment, refund and fee, with the amount it paid into the store’s bank. The reconciler downloads it every night.',
};

const recon: DiagramNode = {
  id: 'recon',
  label: 'Reconciler',
  sublabel: 'daily job',
  kind: 'worker',
  x: 640,
  y: 410,
  w: 130,
  info: 'Runs every night. It compares the provider’s settlement report with our ledger, line by line, and fixes or flags every difference.',
};

const archEdges: DiagramEdge[] = [
  { id: 's-store', from: 'shopper', to: 'store', both: true },
  { id: 'store-pay', from: 'store', to: 'payments', both: true },
  { id: 'pay-db', from: 'payments', to: 'pdb' },
  { id: 'pay-prov', from: 'payments', to: 'provider', both: true },
  { id: 's-prov', from: 'shopper', to: 'provider', both: true },
  { id: 'prov-hook', from: 'provider', to: 'hook' },
  { id: 'hook-db', from: 'hook', to: 'pdb' },
  { id: 'db-q', from: 'pdb', to: 'queue' },
  { id: 'q-store', from: 'queue', to: 'store' },
  { id: 'recon-db', from: 'recon', to: 'pdb' },
  { id: 'report-recon', from: 'report', to: 'recon' },
];

// ---------------------------------------------------------------------------
// Flow layout (800 x 380)
// ---------------------------------------------------------------------------

const priya: DiagramNode = {
  id: 'priya',
  label: 'Priya',
  sublabel: 'order 5521',
  kind: 'browser',
  x: 75,
  y: 90,
  w: 120,
  info: 'Priya is buying a cotton saree for ₹1,250 from Lakshmi’s store. Her order number is 5521.',
};

const fPayments: DiagramNode = { ...payments, x: 340, y: 90 };
const fDb: DiagramNode = { ...pdb, x: 640, y: 90 };
const fProvider: DiagramNode = { ...provider, x: 340, y: 290 };
const fHook: DiagramNode = { ...hook, x: 640, y: 290 };

const flowEdges: DiagramEdge[] = [
  { id: 'p-pay', from: 'priya', to: 'payments', both: true },
  { id: 'pay-db', from: 'payments', to: 'pdb' },
  { id: 'pay-prov', from: 'payments', to: 'provider', both: true },
  { id: 'p-prov', from: 'priya', to: 'provider', both: true },
  { id: 'prov-hook', from: 'provider', to: 'hook', both: true },
  { id: 'hook-db', from: 'hook', to: 'pdb' },
];

// Timeout layout (800 x 300)
const tPayments: DiagramNode = { ...payments, x: 120, y: 150 };
const tDb: DiagramNode = { ...pdb, x: 120, y: 260 };
const tProvider: DiagramNode = { ...provider, x: 560, y: 150 };

// Reconciliation layout (800 x 320)
const rRecon: DiagramNode = { ...recon, x: 400, y: 160 };
const rProvider: DiagramNode = { ...provider, x: 120, y: 160 };
const rDb: DiagramNode = { ...pdb, x: 680, y: 160 };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Lakshmi sells handloom sarees online. On the night of her Diwali sale, Priya buys a cotton saree for ₹1,250 and pays with UPI. Her bank app says the money has gone. The store’s page says "Payment failed. Please try again." So she pays again. Now she’s paid ₹2,500 for one saree, and she’s writing an angry review.\n\nAt the end of the month, Lakshmi’s accountant has a different problem. The payment company’s report says the week’s sales, after refunds, came to ₹4,12,300. The store’s own records say ₹4,13,550. Somewhere, ₹1,250 went missing, and nobody can say where.\n\nNeither problem is a bug in one line of code. Both come from how money moves between systems that can fail halfway. Let’s design a payment system that gets this right, using the [nine-step framework](lesson:system-design-framework).',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The shop counter and the account book',
      text: 'Think of a busy shop that takes cards through a machine the bank gives it. Every bill gets a number. The customer taps their card on the bank’s machine, so the shopkeeper never sees the card or the PIN, and the machine prints a slip saying "approved".\n\nAt night the shopkeeper writes the day’s sales in an account book, every amount twice: once where the money came from and once where it went. A refund is a new line, never an erased one. At the end of the month, she ticks the bank statement off against her book, line by line, until every rupee matches.',
    },
    {
      kind: 'table',
      caption: 'Each part of the shop has a partner in the design.',
      columns: ['At the shop', 'In the payment system'],
      rows: [
        ['The number on every bill', 'An idempotency key, so the same payment is never taken twice'],
        ['The bank’s card machine', 'The payment provider’s page: card details never reach us'],
        ['The "approved" slip', 'A signed webhook from the provider'],
        ['The account book, every amount written twice', 'A double-entry ledger'],
        ['A refund written as a new line', 'Refunds as new ledger entries; nothing is edited or deleted'],
        ['Ticking off the bank statement', 'Reconciliation against the provider’s settlement report'],
      ],
    },
    {
      kind: 'text',
      text: '**Number every payment, write every rupee twice, and tick off the statement.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Payment provider', meaning: 'An outside company, often called a payment gateway, that collects money from cards, UPI and net banking for a business.' },
        { term: 'Webhook', meaning: 'A request the provider sends to our server to tell us something happened, such as "payment succeeded".' },
        { term: 'Ledger', meaning: 'An append-only record of every movement of money. Lines are added, never changed.' },
        { term: 'Double-entry', meaning: 'Recording each movement as two or more lines that add up to zero: what left one account arrived in another.' },
        { term: 'Settlement', meaning: 'The provider paying the money it collected into the business’s bank account, often a day or two later, minus its fees.' },
        { term: 'Reconciliation', meaning: 'Comparing our records with the provider’s, line by line, and explaining every difference.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Out of scope: subscriptions, payouts to sellers in a marketplace, fraud scoring and tax.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', 'Collect payment for an order through a **payment provider**: card, UPI or net banking on the provider’s page.'],
        ['Functional', 'Show the order as paid only when the provider has **confirmed** the payment.'],
        ['Functional', '**Refund** an order in full or in part.'],
        ['Functional', '**Reconcile** every day against the provider’s settlement report.'],
        ['Correctness', 'A shopper is **never charged twice** for one payment, and no rupee is lost or invented in our records.'],
        ['Auditability', 'Every movement of money is in an **append-only ledger**; nothing is edited or deleted.'],
        ['Security', 'Card numbers **never** reach our servers or our database.'],
        ['Availability', 'Checkout at 99.95%. A slow provider must not take down the rest of the store.'],
        ['Money', 'Amounts are **whole numbers of paise** (₹1,250 is `125000`), never decimals.'],
      ],
    },
    {
      kind: 'think',
      question: 'Why store ₹1,250 as the integer 125000 instead of 1250.00?',
      answer:
        'Because most decimal fractions have no exact binary floating-point form. In JavaScript, `0.1 + 0.2` is `0.30000000000000004`. Add up a few lakh payments in floating point and the total drifts by a paisa here and there, which is exactly the kind of difference reconciliation can never explain. Whole paise are exact: adding integers never rounds. Many payment providers work the same way and take amounts in the smallest unit of the currency.',
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'These numbers are assumptions for this exercise, not facts about any real store or provider. The method comes from [back-of-the-envelope estimation](lesson:back-of-the-envelope).',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Assumptions first, then the arithmetic. All results are rounded.',
      code: `Assumptions
  Orders          2 lakh (200,000) a day on a normal day
  Attempts        1.2 payments per order (some fail, then retry)
  Sale day        10× normal, 80% of it in 4 hours
  Webhooks        ~3 events per payment
  Stored          ~1 KB per payment (row, events, ledger lines)

Payments   200,000 × 1.2 = 240,000 a day ÷ 86,400 ≈ 3 a second
Sale day   2.4M × 80% ÷ (4 × 3,600 s) ≈ 130 a second at peak
Webhooks   3 × 130 ≈ 400 a second at peak
Storage    240,000 × 1 KB ≈ 240 MB a normal day
           240 MB × 365 ≈ 90 GB a year (sale days add a little)`,
    },
    {
      kind: 'text',
      text: 'Compare that with the 100,000 reads a second of a seat map in the [ticket booking](lesson:design-ticket-booking) project. A few hundred writes a second fits comfortably on one relational database primary with a standby. Nothing here needs sharding or caching.\n\nWhat this system needs is care. Every one of those 130 payments a second is someone’s money, and a single double charge or lost rupee is a real problem for a real person.\n\n**A payment system is small in traffic and large in consequences. Spend the effort on correctness, not scale.**',
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'table',
      columns: ['Endpoint', 'Purpose'],
      rows: [
        ['`POST /v1/orders/{orderId}/payments`', 'Start paying for an order. Needs an `Idempotency-Key`. Returns the payment and the provider’s page URL.'],
        ['`GET /v1/payments/{paymentId}`', 'The payment’s current state. The browser asks this after coming back from the provider.'],
        ['`POST /v1/payments/{paymentId}/refunds`', 'Refund all or part of a payment. Needs an `Idempotency-Key`.'],
        ['`POST /v1/webhooks/provider`', 'Called only by the provider. Every request is signed.'],
      ],
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'Starting a payment. The amount is not in the request: the server reads it from the order.',
      code: `POST /v1/orders/5521/payments HTTP/1.1
Host: api.lakshmihandlooms.example
Authorization: Bearer <session>
Idempotency-Key: 9c1d7e2a-4b6f-4f3a-8e5d-2a7b9c0d1e3f

HTTP/1.1 201 Created
Content-Type: application/json

{ "paymentId": "p_3001", "status": "PENDING",
  "amountPaise": 125000, "currency": "INR",
  "redirectUrl": "https://pay.provider.example/c/cs_8Hq2" }`,
    },
    {
      kind: 'text',
      text: 'Two things are deliberately missing from the request: the amount and any card details. The server works out ₹1,250 from order 5521, so a tampered browser can’t pay ₹1 for a saree. And the shopper types card or UPI details on the provider’s page at `redirectUrl`, not on ours.\n\nThe `Idempotency-Key` comes from the browser, made once when Priya taps Pay. If the response is lost and the page retries, the server returns the same payment instead of starting a second one. [Delivery guarantees and idempotency](lesson:delivery-guarantees-and-idempotency) shows how a server stores keys and replays responses.',
    },
    { kind: 'heading', text: 'Payment states' },
    {
      kind: 'text',
      text: 'A payment isn’t just "paid" or "not paid". It moves through states, and most bugs come from a move that should never happen, like a paid payment turning failed, or a refunded one turning paid again. So write the allowed moves down, and refuse everything else.',
    },
    {
      kind: 'table',
      columns: ['State', 'Meaning', 'Can move to'],
      rows: [
        ['`CREATED`', 'We’ve recorded it; the provider hasn’t been called yet.', '`PENDING`, `FAILED`'],
        ['`PENDING`', 'The provider has it; the shopper is paying or the bank is deciding.', '`SUCCEEDED`, `FAILED`, `EXPIRED`'],
        ['`SUCCEEDED`', 'The provider confirmed the money was collected.', '`PARTIALLY_REFUNDED`, `REFUNDED`'],
        ['`FAILED`', 'Declined or abandoned. As far as we know, no money moved.', '`SUCCEEDED` only if the provider later reports the money collected'],
        ['`EXPIRED`', 'We gave up waiting and the provider confirmed it wasn’t paid.', '`SUCCEEDED` only for a late payment, which then starts a refund'],
        ['`PARTIALLY_REFUNDED`', 'Some money went back.', '`PARTIALLY_REFUNDED`, `REFUNDED`'],
        ['`REFUNDED`', 'All of it went back.', 'nothing (final)'],
      ],
    },
    {
      kind: 'text',
      text: 'The table becomes code in the simplest way: every state change is an `UPDATE` whose `WHERE` clause names the state it expects. `UPDATE payments SET status = \'SUCCEEDED\' WHERE payment_id = \'p_3001\' AND status = \'PENDING\'` changes one row the first time and zero rows ever after. A stale or repeated event can’t drag the payment backwards.\n\n**Money only moves forward. Name the state you expect in every update.**',
    },
    { kind: 'heading', text: 'Data model' },
    {
      kind: 'code',
      language: 'sql',
      caption: 'PostgreSQL. Payments, the webhook events already handled, and the ledger.',
      code: `CREATE TABLE payments (
  payment_id          TEXT PRIMARY KEY,         -- 'p_3001'
  order_id            BIGINT      NOT NULL,
  amount_paise        BIGINT      NOT NULL CHECK (amount_paise > 0),
  refunded_paise      BIGINT      NOT NULL DEFAULT 0,
  currency            CHAR(3)     NOT NULL DEFAULT 'INR',
  status              TEXT        NOT NULL,
  idempotency_key     TEXT        UNIQUE NOT NULL,
  provider_payment_id TEXT        UNIQUE,       -- set once created
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE provider_events (       -- every webhook we have handled
  event_id     TEXT PRIMARY KEY,     -- the provider's id, 'evt_201'
  payment_id   TEXT NOT NULL,
  type         TEXT NOT NULL,
  received_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE refunds (
  refund_id    TEXT PRIMARY KEY,     -- also its idempotency key
  payment_id   TEXT   NOT NULL REFERENCES payments,
  amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
  status       TEXT   NOT NULL       -- PENDING, SUCCEEDED, FAILED
);

CREATE TABLE ledger_entries (        -- append-only: no UPDATE, no DELETE
  entry_id     BIGSERIAL PRIMARY KEY,
  txn_id       TEXT   NOT NULL,      -- lines of one movement share it
  account      TEXT   NOT NULL,      -- 'provider_owes_us', 'sales', ...
  amount_paise BIGINT NOT NULL,      -- plus or minus; a txn sums to 0
  payment_id   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);`,
    },
    {
      kind: 'text',
      text: 'Notice what isn’t here: no card number, no expiry date, no CVV. The provider keeps those. We keep its id for the payment, `provider_payment_id`, which is all we ever need to ask about it or refund it.\n\nThe `provider_events` table is the shop’s register of slips already filed. Its primary key is the provider’s event id, so the same webhook can be recorded only once. And the ledger has no column that ever changes. To fix a mistake, you add lines that cancel it.',
    },
    { kind: 'heading', text: 'The ledger: every rupee written twice' },
    {
      kind: 'text',
      text: 'Why not just keep a `paid` flag on each order and add them up? Because a flag can’t answer the accountant’s questions. Where is the money right now: with the provider, in the bank, or back with the customer? How much did the provider keep as fees? A flag only says yes or no.\n\nA double-entry ledger answers all of them. Every movement of money is written as lines that add up to zero. Here’s Priya’s ₹1,250 over its life, with a provider fee of 2% (a made-up figure for this example).',
    },
    {
      kind: 'table',
      columns: ['When', 'Account', 'Amount (paise)'],
      rows: [
        ['Payment succeeds', '`provider_owes_us`', '+125000'],
        ['', '`sales`', '−125000'],
        ['Provider settles, two days later', '`bank`', '+122500'],
        ['', '`provider_fees`', '+2500'],
        ['', '`provider_owes_us`', '−125000'],
      ],
    },
    {
      kind: 'text',
      text: 'Read it as a story. When Priya pays, the money isn’t in Lakshmi’s bank yet: the provider owes it to her, and the sale is recorded. Two days later the provider pays ₹1,225 into the bank and keeps ₹25. Now `provider_owes_us` is back to zero for this payment, which is exactly what reconciliation will check.\n\nThe signs are a convention, not good or bad news. What matters is that each movement adds up to zero, so money is never created or lost in our books. The [Digital Wallet](lesson:low-level-design/project-digital-wallet) project builds the same idea in code, with balances you can always rebuild from the lines.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'The two lines for Priya’s payment, and the check that should always return nothing.',
      code: `INSERT INTO ledger_entries (txn_id, account, amount_paise, payment_id)
VALUES ('cap_p_3001', 'provider_owes_us',  125000, 'p_3001'),
       ('cap_p_3001', 'sales',            -125000, 'p_3001');

-- Any movement that doesn't add up to zero is a bug.
SELECT txn_id, SUM(amount_paise)
FROM ledger_entries
GROUP BY txn_id
HAVING SUM(amount_paise) <> 0;
-- (0 rows)`,
    },
    {
      kind: 'text',
      text: 'Both lines go in one `INSERT`, inside the same transaction that marks the payment `SUCCEEDED`, so nobody ever sees one line without the other. A balance is just a sum: `SELECT SUM(amount_paise) FROM ledger_entries WHERE account = \'provider_owes_us\'` is what the provider owes the store right now.\n\nAn append-only log that you sum to get the current state is the idea behind [event sourcing](lesson:event-sourcing-and-cqrs). Busy ledgers also store running balances for speed, and check them against the lines.\n\n**A balance is a summary. The ledger is the truth.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Stripe described its internal ledger on its engineering blog in [February 2024](https://stripe.dev/blog/ledger-stripe-system-for-tracking-and-validating-money-movement). It wrote that "Ledger is based on double-entry bookkeeping". It also wrote: "At its core, Ledger is an immutable log of events."',
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'text',
      text: 'We start with the smallest design that takes a payment, then add one piece at a time. Each piece answers a requirement from the table.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the payment system',
        width: 800,
        height: 470,
        nodes: [
          shopper,
          store,
          payments,
          pdb,
          provider,
          { ...hook, hidden: true },
          { ...queue, hidden: true },
          { ...report, hidden: true },
          { ...recon, hidden: true },
        ],
        edges: archEdges,
        steps: [
          {
            title: 'Start with the minimum',
            caption:
              'The store backend asks a payment service to collect money for an order. The payment service records the payment in its own database, then asks the provider to create it.',
            focus: ['shopper', 'store', 'payments', 'pdb', 'provider'],
            activeEdges: ['s-store', 'store-pay', 'pay-db', 'pay-prov'],
          },
          {
            title: 'The shopper pays on the provider’s page',
            caption:
              'The shopper is sent to the provider’s page and types card or UPI details there. Card numbers never touch our servers, which keeps most of the card-security rules off our plate.',
            focus: ['shopper', 'provider'],
            activeEdges: ['s-prov'],
          },
          {
            title: 'Add a webhook handler',
            caption:
              'The provider tells us the result by calling a webhook. The handler checks the signature, records the event once, and updates the payment and the ledger in one transaction.',
            show: ['hook'],
            focus: ['provider', 'hook', 'pdb'],
            activeEdges: ['prov-hook', 'hook-db'],
          },
          {
            title: 'Tell the store through a queue',
            caption:
              'The store must pack the saree only once the payment is confirmed. The handler writes a "payment succeeded" event into an outbox table in the same transaction. A relay reads that table and publishes each event to a queue the store reads.',
            show: ['queue'],
            focus: ['pdb', 'queue', 'store'],
            activeEdges: ['db-q', 'q-store'],
          },
          {
            title: 'Add a nightly reconciler',
            caption:
              'Every night a job downloads the provider’s settlement report and matches it against our ledger. Anything that doesn’t match is fixed or flagged for a person.',
            show: ['recon', 'report'],
            focus: ['recon', 'report', 'pdb'],
            activeEdges: ['report-recon', 'recon-db'],
          },
          {
            title: 'The complete design',
            caption:
              'One service owns payments, one database holds payments and the ledger, signed webhooks bring results in, a queue tells the store, and reconciliation checks it all every night.',
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The outbox is worth a second look. Writing to the database and publishing to a queue are two separate systems, and a crash between them would lose the event. Writing the event into an `outbox` table in the same transaction, and publishing it from there, avoids that ([sagas and the outbox](lesson:distributed-transactions-and-sagas)).\n\n**One owner for payments, one database for the money, and results arrive only by signed webhook.**',
    },
    { kind: 'heading', text: 'Key flow: Priya pays' },
    {
      kind: 'text',
      text: 'Let’s follow Priya’s ₹1,250 from her tap on Pay to the moment her order shows as paid. Watch for two things: the same idempotency idea at every hop, and the fact that only the signed webhook can mark the payment paid. The provider here is a made-up, generic one: real providers name their endpoints, headers and fields differently, but the steps are the same.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From Pay to paid',
        width: 800,
        height: 380,
        nodes: [priya, fPayments, fDb, fProvider, fHook],
        edges: flowEdges,
        steps: [
          {
            title: 'Priya taps Pay',
            caption: 'The browser makes a fresh idempotency key for this tap and asks the payment service to start paying for order 5521.',
            focus: ['priya', 'payments'],
            activeEdges: ['p-pay'],
            nodeState: { priya: { tone: 'busy', badge: 'paying…' } },
            packets: [{ path: ['priya', 'payments'], label: 'POST /payments' }],
            inspect: [{ label: 'HTTP request', content: 'POST /v1/orders/5521/payments HTTP/1.1\nIdempotency-Key: 9c1d7e2a-4b6f-4f3a-8e5d-2a7b9c0d1e3f' }],
          },
          {
            title: 'Record the payment first',
            caption: 'Before calling anyone, the service reads ₹1,250 from the order and inserts the payment as `CREATED`. The key is `UNIQUE`, so a retried tap finds this row instead of making a new one.',
            focus: ['payments', 'pdb'],
            activeEdges: ['pay-db'],
            nodeState: { pdb: { badge: 'p_3001 CREATED' } },
            packets: [
              { path: ['payments', 'pdb'], label: 'INSERT payment', tone: 'data' },
              { path: ['pdb', 'payments'], label: 'INSERT 0 1', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'INSERT INTO payments (payment_id, order_id,',
                  '  amount_paise, status, idempotency_key)',
                  "VALUES ('p_3001', 5521, 125000, 'CREATED',",
                  "        '9c1d7e2a-…')",
                  'ON CONFLICT (idempotency_key) DO NOTHING;',
                ),
              },
            ],
          },
          {
            title: 'Create it at the provider',
            caption: 'The service asks the provider to create a payment for 125000 paise. Its own idempotency key is our payment id, `p_3001`, so a retry of this call can never create a second payment at the provider.',
            focus: ['payments', 'provider'],
            activeEdges: ['pay-prov'],
            packets: [
              { path: ['payments', 'provider'], label: 'create payment' },
              { path: ['provider', 'payments'], label: 'prov_Lk2 + URL', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'HTTP request (simplified)',
                content: lines(
                  'POST /v1/payments HTTP/1.1',
                  'Host: api.provider.example',
                  'Authorization: Bearer <secret key>',
                  'Idempotency-Key: p_3001',
                  '',
                  '{ "amount": 125000, "currency": "INR",',
                  '  "reference": "p_3001",',
                  '  "returnUrl": "https://lakshmihandlooms.example/o/5521" }',
                ),
              },
            ],
          },
          {
            title: 'Now it’s PENDING',
            caption: 'The service saves the provider’s id for this payment and moves it to `PENDING`, but only if it’s still `CREATED`.',
            focus: ['payments', 'pdb'],
            activeEdges: ['pay-db'],
            nodeState: { pdb: { badge: 'p_3001 PENDING' } },
            packets: [{ path: ['payments', 'pdb'], label: 'UPDATE', tone: 'data' }],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  "UPDATE payments SET status = 'PENDING',",
                  "  provider_payment_id = 'prov_Lk2'",
                  "WHERE payment_id = 'p_3001' AND status = 'CREATED';",
                ),
              },
            ],
          },
          {
            title: 'Send Priya to the provider',
            caption: 'The service answers `201` with the provider’s page URL, and Priya’s browser goes there.',
            focus: ['payments', 'priya'],
            activeEdges: ['p-pay'],
            nodeState: { priya: { tone: 'busy', badge: 'on pay page' } },
            packets: [{ path: ['payments', 'priya'], label: '201 redirectUrl', tone: 'response' }],
          },
          {
            title: 'Priya pays with UPI',
            caption: 'She approves ₹1,250 in her UPI app. The provider collects it and shows her a success page. We haven’t heard anything yet.',
            focus: ['priya', 'provider'],
            activeEdges: ['p-prov'],
            nodeState: { provider: { tone: 'ok', badge: 'collected' } },
            packets: [
              { path: ['priya', 'provider'], label: 'approve ₹1,250' },
              { path: ['provider', 'priya'], label: 'success page', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The provider calls our webhook',
            caption: 'The provider sends `payment.succeeded`, signed with a secret only it and we know. The handler checks the signature over the exact body, and that the timestamp is recent.',
            focus: ['provider', 'hook'],
            activeEdges: ['prov-hook'],
            packets: [{ path: ['provider', 'hook'], label: 'payment.succeeded', tone: 'event' }],
            inspect: [
              {
                label: 'Webhook (simplified)',
                content: lines(
                  'POST /v1/webhooks/provider HTTP/1.1',
                  'Content-Type: application/json',
                  'X-Signature: t=1792569600,v1=5257a869e7ec…',
                  '',
                  '{ "id": "evt_201", "type": "payment.succeeded",',
                  '  "data": { "payment": "prov_Lk2",',
                  '            "reference": "p_3001",',
                  '            "amount": 125000, "currency": "INR" } }',
                ),
              },
            ],
          },
          {
            title: 'Record everything in one transaction',
            caption: 'The handler files the event id, moves the payment to `SUCCEEDED`, writes the two ledger lines and an outbox event for the store. All of it commits together, or none of it does.',
            focus: ['hook', 'pdb'],
            activeEdges: ['hook-db'],
            nodeState: { pdb: { tone: 'ok', badge: 'p_3001 SUCCEEDED' } },
            packets: [
              { path: ['hook', 'pdb'], label: 'one transaction', tone: 'data' },
              { path: ['pdb', 'hook'], label: 'COMMIT', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'BEGIN;',
                  'INSERT INTO provider_events (event_id, payment_id, type)',
                  "VALUES ('evt_201', 'p_3001', 'payment.succeeded')",
                  'ON CONFLICT (event_id) DO NOTHING;  -- INSERT 0 1',
                  "UPDATE payments SET status = 'SUCCEEDED'",
                  "WHERE payment_id = 'p_3001' AND status = 'PENDING';",
                  'INSERT INTO ledger_entries ... -- the two lines',
                  "INSERT INTO outbox ... -- 'payment_succeeded' 5521",
                  'COMMIT;',
                ),
              },
            ],
          },
          {
            title: 'Acknowledge',
            caption: 'Only after the commit does the handler answer `200`. If it crashed before this, the provider would send the event again, and the event id would make the repeat harmless.',
            focus: ['hook', 'provider'],
            activeEdges: ['prov-hook'],
            packets: [{ path: ['hook', 'provider'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'Priya sees "Paid"',
            caption: 'The provider’s page sends Priya back to the store, which asks for the payment’s state and gets `SUCCEEDED`. One tap, one charge, two ledger lines.',
            focus: ['priya', 'payments'],
            activeEdges: ['p-pay'],
            nodeState: { priya: { tone: 'ok', badge: 'Paid' } },
            packets: [
              { path: ['priya', 'payments'], label: 'GET p_3001' },
              { path: ['payments', 'priya'], label: 'SUCCEEDED', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'What if Priya’s browser comes back before the webhook arrives? The payment is still `PENDING`, so the page must say "Confirming your payment…" and check again in a couple of seconds. It must never say "failed" just because it hasn’t heard yet. That’s exactly the mistake in our opening scene, and it’s why Priya paid twice.\n\n**The return page is a courtesy. The signed webhook is the proof.**',
    },
    { kind: 'heading', text: 'Key flow: a timeout on the call to the provider' },
    {
      kind: 'text',
      text: 'Our own call to the provider can fail too. When it times out, we don’t know if the payment was created. Retrying blindly could create two, and giving up could leave Priya stuck. Because the call carries an idempotency key, retrying is safe. We wait a little longer before each try, with some randomness, so a provider having a bad minute isn’t buried under everyone’s retries ([timeouts, retries and backoff](lesson:timeouts-retries-and-backoff)).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Retry with the same key',
        width: 800,
        height: 310,
        nodes: [tPayments, tDb, tProvider],
        edges: [
          { id: 'pay-prov', from: 'payments', to: 'provider', both: true },
          { id: 'pay-db', from: 'payments', to: 'pdb' },
        ],
        steps: [
          {
            title: 'Create the payment',
            caption: 'For Ravi’s order, payment `p_3002`, the service calls the provider with idempotency key `p_3002`. It will wait at most 5 seconds.',
            focus: ['payments', 'provider'],
            activeEdges: ['pay-prov'],
            nodeState: { pdb: { badge: 'p_3002 CREATED' } },
            packets: [{ path: ['payments', 'provider'], label: 'create (try 1)' }],
          },
          {
            title: 'No answer: a timeout',
            caption: 'Five seconds pass with no reply. The provider may have created the payment and the answer got lost, or it may never have seen the request. From here, we can’t tell which.',
            focus: ['payments', 'provider'],
            activeEdges: ['pay-prov'],
            nodeState: { payments: { tone: 'warn', badge: 'timed out' }, provider: { badge: 'created?' } },
            packets: [{ path: ['provider', 'payments'], label: 'reply lost', tone: 'error' }],
          },
          {
            title: 'Wait, then try again with the same key',
            caption: 'The service waits about a second, plus a random fraction, then sends the identical request with the identical key. The next wait would be about two seconds, then four, up to a limit.',
            focus: ['payments', 'provider'],
            activeEdges: ['pay-prov'],
            nodeState: { payments: { tone: 'busy', badge: 'retry 1' } },
            packets: [{ path: ['payments', 'provider'], label: 'create (try 2)' }],
            inspect: [
              {
                label: 'Retry schedule',
                content: lines(
                  'try 1   now                   timed out',
                  'try 2   after ~1 s + jitter   same key p_3002',
                  'try 3   after ~2 s + jitter   (if needed)',
                  'try 4   after ~4 s + jitter   then give up',
                ),
              },
            ],
          },
          {
            title: 'The provider recognizes the key',
            caption: 'The first request had in fact created the payment. The provider sees key `p_3002` again and returns the same payment, `prov_Mn4`, instead of creating a second one.',
            focus: ['payments', 'provider'],
            activeEdges: ['pay-prov'],
            nodeState: { provider: { tone: 'ok', badge: 'one payment' } },
            packets: [{ path: ['provider', 'payments'], label: 'prov_Mn4 (same)', tone: 'response' }],
          },
          {
            title: 'Carry on as normal',
            caption: 'The service saves `prov_Mn4` and moves `p_3002` to `PENDING`. A timeout cost Ravi about a second. Without the key, it could have cost him a second payment.',
            focus: ['payments', 'pdb'],
            activeEdges: ['pay-db'],
            nodeState: { pdb: { tone: 'ok', badge: 'p_3002 PENDING' } },
            packets: [{ path: ['payments', 'pdb'], label: 'UPDATE', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'If all four tries fail, the service gives up for now and marks nothing as failed. Ravi sees "We couldn’t reach the payment provider. Try again," and when he taps again, the service reuses payment `p_3002` for his order, so the provider’s key still protects him. Errors that will never succeed, such as `400 Bad Request` for an invalid amount, are not retried at all.\n\n**Retry only what is safe to repeat, and make it safe with a key.**',
    },
    { kind: 'heading', text: 'Key flow: duplicate, stale and late webhooks' },
    {
      kind: 'text',
      text: 'Webhooks are delivered at least once, not exactly once, and not always in order. Stripe’s documentation, for example, says endpoints "might occasionally receive the same event more than once", and that Stripe "doesn’t guarantee the delivery of events in the order that they’re generated". So the handler must cope with three surprises: the same event twice, an old event after a newer one, and money that arrives after we’d given up on it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Three webhooks that could go wrong',
        width: 800,
        height: 380,
        nodes: [fPayments, fDb, fProvider, fHook],
        edges: flowEdges.filter((e) => ['pay-db', 'pay-prov', 'prov-hook', 'hook-db'].includes(e.id)),
        steps: [
          {
            title: 'The same event, again',
            caption: 'A minute after Priya’s payment, the provider delivers `evt_201` a second time. Maybe our `200` was lost on the way back.',
            focus: ['provider', 'hook'],
            activeEdges: ['prov-hook'],
            nodeState: { pdb: { badge: 'p_3001 SUCCEEDED' } },
            packets: [{ path: ['provider', 'hook'], label: 'evt_201 (again)', tone: 'event' }],
          },
          {
            title: 'Already filed',
            caption: 'The handler tries to file the event id first. The id is already in `provider_events`, so zero rows are inserted, and the handler stops right there: no second ledger lines, no second "paid" event for the store.',
            focus: ['hook', 'pdb'],
            activeEdges: ['hook-db'],
            packets: [
              { path: ['hook', 'pdb'], label: 'INSERT event', tone: 'data' },
              { path: ['pdb', 'hook'], label: 'INSERT 0 0', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'INSERT INTO provider_events (event_id, payment_id, type)',
                  "VALUES ('evt_201', 'p_3001', 'payment.succeeded')",
                  'ON CONFLICT (event_id) DO NOTHING;',
                  '-- INSERT 0 0: seen before, so do nothing else',
                ),
              },
            ],
          },
          {
            title: 'Say 200 anyway',
            caption: 'The handler answers `200`. A duplicate isn’t an error. It just means "we already have this", and the provider can stop sending it.',
            focus: ['hook', 'provider'],
            activeEdges: ['prov-hook'],
            packets: [{ path: ['hook', 'provider'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'An old event arrives late',
            caption: 'Before UPI, Priya first tried a card that was declined. That `payment.failed` event, `evt_199`, was delayed and only arrives now, after the success.',
            focus: ['provider', 'hook'],
            activeEdges: ['prov-hook'],
            packets: [{ path: ['provider', 'hook'], label: 'evt_199 failed', tone: 'event' }],
          },
          {
            title: 'The state machine says no',
            caption: 'The handler files `evt_199` and tries to move the payment to `FAILED`, but only `WHERE status = \'PENDING\'`. It’s `SUCCEEDED`, so zero rows change. Priya’s paid order stays paid.',
            focus: ['hook', 'pdb'],
            activeEdges: ['hook-db'],
            nodeState: { pdb: { tone: 'ok', badge: 'still SUCCEEDED' } },
            packets: [
              { path: ['hook', 'pdb'], label: 'UPDATE … PENDING', tone: 'data' },
              { path: ['pdb', 'hook'], label: 'UPDATE 0', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  "UPDATE payments SET status = 'FAILED'",
                  "WHERE payment_id = 'p_3001' AND status = 'PENDING';",
                  '-- UPDATE 0: it already succeeded; ignore the event',
                ),
              },
            ],
          },
          {
            title: 'Acknowledge it',
            caption: 'The handler answers `200`. The event was handled correctly, by changing nothing.',
            focus: ['hook', 'provider'],
            activeEdges: ['prov-hook'],
            packets: [{ path: ['hook', 'provider'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'Money after we gave up',
            caption: 'Arjun’s ₹899 payment `p_3010` sat in `PENDING` for 30 minutes. The provider said it wasn’t paid, so we marked it `EXPIRED` and cancelled his order. Now his bank confirms it after all, and `payment.succeeded` arrives.',
            focus: ['provider', 'hook'],
            activeEdges: ['prov-hook'],
            nodeState: { pdb: { badge: 'p_3010 EXPIRED' }, provider: { tone: 'warn', badge: 'paid late' } },
            packets: [{ path: ['provider', 'hook'], label: 'evt_240 succeeded', tone: 'event' }],
          },
          {
            title: 'Never ignore real money',
            caption: 'The provider is the truth about money: Arjun has paid. The handler moves `p_3010` from `EXPIRED` to `SUCCEEDED`, writes the ledger lines, and adds an outbox event saying the order needs a refund.',
            focus: ['hook', 'pdb'],
            activeEdges: ['hook-db'],
            nodeState: { pdb: { tone: 'warn', badge: 'refund needed' } },
            packets: [
              { path: ['hook', 'pdb'], label: 'one transaction', tone: 'data' },
              { path: ['pdb', 'hook'], label: 'COMMIT', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Acknowledge the late event',
            caption: 'With everything committed, the handler answers `200`.',
            focus: ['hook', 'provider'],
            activeEdges: ['prov-hook'],
            packets: [{ path: ['hook', 'provider'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'Give it back',
            caption: 'The payment service picks up the outbox event and refunds 89900 paise, with the idempotency key `refund-p_3010-1`. Arjun is told his order was cancelled and his ₹899 is on its way back.',
            focus: ['payments', 'provider'],
            activeEdges: ['pay-prov'],
            nodeState: { provider: { tone: 'ok', badge: 'refunding' } },
            packets: [
              { path: ['payments', 'provider'], label: 'refund 89900' },
              { path: ['provider', 'payments'], label: 'refund pending', tone: 'data', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Each surprise had a one-line answer. A unique event id makes a duplicate a no-op. A `WHERE status = …` guard makes a stale event a no-op. And late money is always recorded, then returned if the order is gone.\n\nWhat if Priya’s two events had arrived in order? Then the payment goes `PENDING` to `FAILED`, then `FAILED` to `SUCCEEDED`. The table allows real money to overtake a failure, never the other way round.\n\nIn a real handler, the first two checks happen inside the same transaction as the change, so a crash halfway leaves nothing behind. Signature checks come before all of this: an event that isn’t signed correctly gets a `400` and is never processed.\n\n**At least once, in any order: file the id, guard the state, and never drop money.**',
    },
    {
      kind: 'think',
      question: 'Why not have the handler do all the work, like emailing Priya and telling the warehouse, before it answers 200?',
      answer:
        'Because the provider is waiting, and a slow or failing step would turn into a timeout and a retry storm. Stripe’s documentation says an endpoint must "quickly return a successful status code (`2xx`) before any complex logic that could cause a timeout". So the handler does only what must be atomic: file the event, change the state, write the ledger and the outbox row. Emails and packing happen later, from the queue.',
    },
    { kind: 'heading', text: 'Refunds' },
    {
      kind: 'text',
      text: 'Priya’s saree arrives with a small flaw near the border, and Lakshmi offers ₹250 back. A refund is a new movement of money, not an undo. The payment stays `SUCCEEDED` in history and moves to `PARTIALLY_REFUNDED`, and new ledger lines record money going back.\n\nTwo rules keep refunds safe. First, never refund more than was paid, even if two staff members click Refund at the same moment. Second, a retried refund must not pay out twice, so each refund has its own id, used as its idempotency key at the provider.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Claim the refund amount with one conditional update, then record the refund.',
      code: `BEGIN;
UPDATE payments
SET refunded_paise = refunded_paise + 25000,
    status = CASE WHEN refunded_paise + 25000 = amount_paise
                  THEN 'REFUNDED' ELSE 'PARTIALLY_REFUNDED' END
WHERE payment_id = 'p_3001'
  AND status IN ('SUCCEEDED', 'PARTIALLY_REFUNDED')
  AND refunded_paise + 25000 <= amount_paise;
-- UPDATE 1: allowed.  UPDATE 0: too much, or not refundable.

INSERT INTO refunds (refund_id, payment_id, amount_paise, status)
VALUES ('rf_p_3001_1', 'p_3001', 25000, 'PENDING');
COMMIT;
-- then: POST the refund to the provider
--       with Idempotency-Key: rf_p_3001_1`,
    },
    {
      kind: 'text',
      text: 'The `WHERE` clause does the "not more than was paid" check in the same statement as the change, so two clicks can’t both slip under the limit: the second one sees the first one’s total. Like payments, refunds finish asynchronously. The provider sends a refund webhook, and only then does the handler write the ledger lines: `refunds` +25000 and `provider_owes_us` −25000. The provider takes the ₹250 out of its next settlement. If the provider rejects a refund instead, the refund row is marked `FAILED` and goes to a person, who decides whether to retry it with the same key.\n\n**A refund is a new line in the book, never an eraser.**',
    },
    { kind: 'heading', text: 'Key flow: reconciliation' },
    {
      kind: 'text',
      text: 'Webhooks can be missed for longer than a provider retries. Staff can refund from the provider’s own dashboard. Fees can change. Reconciliation is the safety net under all of it: every night, compare what the provider says happened with what our ledger says, and explain every difference.\n\nThe provider’s side comes as a **settlement report**: one line per payment, refund and fee in each payout. Here’s the night after Lakshmi’s sale.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Ticking off the statement',
        width: 800,
        height: 320,
        nodes: [rProvider, rRecon, rDb],
        edges: [
          { id: 'recon-prov', from: 'recon', to: 'provider', both: true },
          { id: 'recon-db', from: 'recon', to: 'pdb', both: true },
        ],
        steps: [
          {
            title: 'Download the settlement report',
            caption: 'At 2 am the reconciler downloads the report for the payout that reached Lakshmi’s bank today. It lists 3,481 lines.',
            focus: ['recon', 'provider'],
            activeEdges: ['recon-prov'],
            packets: [
              { path: ['recon', 'provider'], label: 'get report' },
              { path: ['provider', 'recon'], label: '3,481 lines', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Settlement report (simplified)',
                content: lines(
                  'payment,type,amount,fee,net',
                  'prov_Lk2,payment,125000,2500,122500',
                  'prov_Mn4,payment,64900,1298,63602',
                  'prov_Q19,payment,79900,1598,78302',
                  'prov_Lk9,refund,-125000,0,-125000',
                  '...',
                ),
              },
            ],
          },
          {
            title: 'Load our side',
            caption: 'It reads our payments and ledger lines for the same payments, matched by `provider_payment_id`.',
            focus: ['recon', 'pdb'],
            activeEdges: ['recon-db'],
            packets: [
              { path: ['recon', 'pdb'], label: 'SELECT …', tone: 'data' },
              { path: ['pdb', 'recon'], label: 'our records', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Match line by line',
            caption: 'For each line it checks that the payment exists, that our state agrees, and that the amounts are equal to the paisa. 3,479 lines match exactly. Two don’t.',
            focus: ['recon'],
            nodeState: { recon: { tone: 'busy', badge: '3,479 of 3,481' } },
            inspect: [
              {
                label: 'Result',
                content: lines(
                  'matched                         3,479',
                  'prov_Q19  ours: PENDING         theirs: payment 79900',
                  'prov_Lk9  ours: (no refund)     theirs: refund -125000',
                ),
              },
            ],
          },
          {
            title: 'A webhook we never got',
            caption: 'For `prov_Q19` the provider says paid, but ours is still `PENDING`: its webhook never arrived. The reconciler asks the provider for that payment directly, and it confirms `succeeded`.',
            focus: ['recon', 'provider'],
            activeEdges: ['recon-prov'],
            packets: [
              { path: ['recon', 'provider'], label: 'GET prov_Q19' },
              { path: ['provider', 'recon'], label: 'succeeded', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Apply it the normal way',
            caption: 'The reconciler applies the success exactly as the webhook handler would: same guarded update, same ledger lines, same outbox event. The store finally packs that order.',
            focus: ['recon', 'pdb'],
            activeEdges: ['recon-db'],
            nodeState: { pdb: { tone: 'ok', badge: 'prov_Q19 fixed' } },
            packets: [
              { path: ['recon', 'pdb'], label: 'apply success', tone: 'data' },
              { path: ['pdb', 'recon'], label: 'COMMIT', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'A refund made outside our system',
            caption: 'The ₹1,250 refund on `prov_Lk9` has no match at all: someone refunded it from the provider’s dashboard. The reconciler can’t guess why, so it opens a case for Joseph in accounts instead of inventing ledger lines.',
            focus: ['recon'],
            nodeState: { recon: { tone: 'warn', badge: '1 case to review' } },
          },
          {
            title: 'Record the payout',
            caption: 'For everything that matched, the reconciler writes the settlement lines: money into `bank`, the provider’s fee into `provider_fees`, and the same total out of `provider_owes_us`.',
            focus: ['recon', 'pdb'],
            activeEdges: ['recon-db'],
            packets: [
              { path: ['recon', 'pdb'], label: 'settlement lines', tone: 'data' },
              { path: ['pdb', 'recon'], label: 'COMMIT', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Every rupee explained',
            caption: 'One payment was fixed and one difference has a name and an owner. A refund like this ₹1,250 one is exactly the kind of gap from the accountant’s opening complaint, found the next morning instead of at month end.',
            focus: ['recon', 'pdb', 'provider'],
            nodeState: { recon: { tone: 'ok', badge: 'done' }, pdb: { tone: 'ok', badge: 'books balance' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Real reports differ by provider and have many more columns, but the job is always the same: match on the provider’s id, compare amounts in paise, fix what can be fixed safely, and hand the rest to a person. The ledger makes the last check easy. Once a payout is recorded, the `provider_owes_us` lines for those payments add up to zero.\n\n**Webhooks are fast but can be missed. Reconciliation is slow but misses nothing.**',
    },
    {
      kind: 'think',
      question: 'Why does the reconciler ask the provider about `prov_Q19` instead of just trusting the settlement report?',
      answer:
        'Because it’s about to change state and write ledger lines, and a report line is a summary built for accountants. Asking for the payment itself gets the provider’s current, authoritative view through the same API the rest of the system uses, and the fix then goes through the same guarded update as a webhook. If the payment had been refunded since, that would show up too.',
    },
    { kind: 'heading', text: 'Security basics' },
    {
      kind: 'list',
      items: [
        '**Never store card numbers.** Not in the database, not in logs, not in error reports. The shopper types them on the provider’s page or in fields the provider’s script draws inside ours, and they go straight to the provider.',
        '**Use tokens for returning customers.** When Priya chooses to save her card, the provider keeps it and gives us a token, an id that stands for the card. We charge the token later. With most providers a token works only together with the store’s secret API key, so a leaked token alone can’t charge anyone.',
        '**Know your PCI DSS scope.** PCI DSS is the card industry’s security standard, and it applies to anyone who stores, processes or transmits card data. Keeping card data off your servers shrinks what you must do. Stripe’s guide warns that handling raw card numbers yourself means you "might be required to meet more than 300 security controls in PCI DSS".',
        '**But scope never reaches zero.** The same guide says "PCI compliance is a shared responsibility", and a business accepting payments must still attest to its compliance every year.',
        '**Verify every webhook.** Check the signature with the shared secret over the exact raw body, compare in constant time, and reject old timestamps so a captured request can’t be replayed. Stripe signs with HMAC-SHA256 over the timestamp and the body, and its libraries allow 5 minutes by default.',
        '**Trust the server, not the browser.** The amount comes from the order on the server. The return URL only says "check now"; it never marks anything paid.',
      ],
    },
    {
      kind: 'text',
      text: '**The safest card number is the one you never had.**',
    },
    { kind: 'heading', text: 'Bottlenecks and failure modes' },
    {
      kind: 'list',
      items: [
        '**The provider has an outage.** Put a timeout and a [circuit breaker](lesson:circuit-breakers-and-bulkheads) around provider calls, so checkout fails fast with "try again in a few minutes" instead of tying up every server. Large stores sometimes keep a second provider ready.',
        '**A webhook flood on sale day.** At about 400 events a second, the handler only files, guards and commits, then answers. Anything slow goes through the queue afterwards.',
        '**Database failover.** During the few seconds a standby takes over, webhooks get `500` and the provider retries them later. Nothing is lost, because nothing was acknowledged.',
        '**Ledger growth.** About 90 GB a year is easy for one database, but old months can be [partitioned](lesson:sharding) off, and running balances per account can be stored and checked against the lines.',
        '**Stuck `PENDING` payments.** A sweeper asks the provider about anything pending for more than 30 minutes, so nothing waits only for a webhook that may never come.',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Collecting card details', 'Provider’s hosted page or fields', 'Our own card form', 'Card data never touches us, which shrinks PCI DSS work. Less control over the look of checkout.'],
        ['Source of truth for "paid"', 'Signed webhook, checked by reconciliation', 'The browser’s return page', 'Can’t be faked by a shopper. The order shows "Confirming…" for a few seconds.'],
        ['Duplicates', 'Idempotency keys and unique event ids', 'Hope retries are rare', 'Retries become harmless at every hop. Keys and events must be stored.'],
        ['Records', 'Append-only double-entry ledger', 'A `paid` flag and a balance column', 'Every rupee can be traced and the books always add up. More rows, and fixes are new lines.'],
        ['Database', 'One relational primary with a standby', 'A sharded NoSQL store', 'Transactions across payment, events and ledger. A few hundred writes a second is well within one machine.'],
        ['Checking', 'Nightly reconciliation', 'Trust webhooks alone', 'Catches missed events and outside changes. A difference can take up to a day to surface.'],
      ],
    },
  ],
  takeaways: [
    'A payment system is small in traffic and large in consequences: a few hundred writes a second, where one double charge matters.',
    'Use idempotency keys at every hop: the browser’s key for our API, our payment id as the key at the provider, and a refund id for each refund.',
    'Only a signed webhook marks a payment paid. File each event id once, guard every state change with `WHERE status = …`, and answer `200` only after the commit.',
    'Keep a double-entry ledger in paise. Every movement adds up to zero, nothing is edited, and a refund is a new line.',
    'Reconcile every night against the provider’s settlement report, fix what is safe, and give the rest a name and an owner.',
    'Never let card numbers reach your servers. Use the provider’s page and tokens, and remember PCI DSS still applies to you.',
  ],
  explainIt:
    'The store’s payment service records each payment in its own database before calling the provider, using the browser’s idempotency key, and calls the provider with our payment id as its key, so retries never charge twice. The shopper pays on the provider’s page, so card numbers never reach us. Only the provider’s signed webhook marks a payment paid. The handler files the event id once and makes a guarded state change, writing double-entry ledger lines in paise and an outbox event in one transaction, then answers 200. Duplicate and stale webhooks change nothing, and late money is recorded and refunded. Refunds are new ledger lines guarded so they never exceed the payment. Every night, reconciliation matches the ledger against the provider’s settlement report.',
  references: [
    {
      title: 'Receive Stripe events in your webhook endpoint',
      url: 'https://docs.stripe.com/webhooks',
      source: 'Stripe Docs',
      note: 'Signing, retries for up to three days, duplicates and ordering, from a real provider. Intermediate.',
    },
    {
      title: 'Idempotent requests',
      url: 'https://docs.stripe.com/api/idempotent_requests',
      source: 'Stripe API reference',
      note: 'What a provider saves under an idempotency key and how long it keeps it. Intermediate.',
    },
    {
      title: 'Integration security guide',
      url: 'https://docs.stripe.com/security/guide',
      source: 'Stripe Docs',
      note: 'PCI DSS as a shared responsibility, and why low-risk integrations shrink your scope. Beginner.',
    },
    {
      title: 'Ledger: Stripe’s system for tracking and validating money movement',
      url: 'https://stripe.dev/blog/ledger-stripe-system-for-tracking-and-validating-money-movement',
      source: 'Stripe engineering blog',
      note: 'A double-entry, append-only ledger at very large scale (2024). Advanced.',
    },
  ],
});
